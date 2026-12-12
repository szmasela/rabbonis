import { useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { ArrowLeft, CircleUserRound, LoaderCircle, LogOut } from 'lucide-react';
import { Header } from '../../components/Header';
import { supabase } from '../../lib/supabase';
import { AdminLogin } from './AdminLogin';
import { AdminDashboard } from './AdminDashboard';

export function AdminApp() {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(false);
  const [accessError, setAccessError] = useState('');

  useEffect(() => {
    if (!supabase) return;

    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setAuthReady(true);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthReady(true);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase || !authReady) return;
    if (!session) {
      setIsAdmin(false);
      setCheckingAccess(false);
      setAccessError('');
      return;
    }

    let active = true;
    setCheckingAccess(true);
    setAccessError('');
    supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', session.user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        setIsAdmin(Boolean(data));
        setAccessError(error ? 'Could not verify staff access. Please try signing in again.' : '');
        setCheckingAccess(false);
      });

    return () => {
      active = false;
    };
  }, [authReady, session]);

  async function signOut() {
    await supabase?.auth.signOut();
    window.location.assign('/admin');
  }

  const trailingActions = session && isAdmin && !checkingAccess && !accessError ? (
    <div className="admin-topbar-right">
      <span className="admin-user-email"><CircleUserRound size={16} /> {session.user.email ?? 'Staff'}</span>
      <button className="admin-quiet-button" type="button" onClick={() => void signOut()}><LogOut size={16} /> Sign out</button>
    </div>
  ) : null;

  let content: ReactNode;
  if (!supabase) {
    content = (
      <main className="admin-setup-screen">
        <section className="admin-setup-panel">
          <p className="admin-kicker">STAFF AREA</p>
          <h1>Admin sign-in is unavailable</h1>
          <p>Please contact the website administrator.</p>
          <a className="admin-primary-button admin-link-button" href="/"><ArrowLeft size={17} /> Back to website</a>
        </section>
      </main>
    );
  } else if (!authReady || checkingAccess) {
    content = <main className="admin-loading-screen" aria-live="polite"><LoaderCircle className="admin-spinner" size={26} /> Checking secure access</main>;
  } else if (!session) {
    content = <AdminLogin client={supabase} />;
  } else if (!isAdmin || accessError) {
    content = (
      <main className="admin-setup-screen">
        <section className="admin-setup-panel">
          <p className="admin-kicker">STAFF AREA</p>
          <h1>Account not approved</h1>
          <p>Please ask the website administrator to enable staff access for your account.</p>
          <button className="admin-primary-button" type="button" onClick={() => void supabase?.auth.signOut()}><ArrowLeft size={17} /> Sign out</button>
        </section>
      </main>
    );
  } else {
    content = <AdminDashboard client={supabase} userId={session.user.id} />;
  }

  return <><Header trailingActions={trailingActions} />{content}</>;
}
