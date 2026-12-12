import { useState, type FormEvent } from 'react';
import { LoaderCircle } from 'lucide-react';
import type { SupabaseClient } from '@supabase/supabase-js';

type Props = {
  client: SupabaseClient;
};

export function AdminLogin({ client }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { error: authError } = await client.auth.signInWithPassword({ email, password });
      if (authError) setError('Email or password is incorrect, or the user doesnt exist.');
    } catch {
      setError('Could not sign in. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="admin-login-screen">
      <section className="admin-login-panel" aria-labelledby="admin-login-title">
        <p className="admin-kicker">RABBONI'S GUEST HOUSE</p>
        <h1 id="admin-login-title">Staff sign in</h1>
        <form onSubmit={handleSubmit} className="admin-login-form">
          <label htmlFor="admin-email">Email</label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <label htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          {error && <p className="admin-form-error" role="alert">{error}</p>}
          <button className="admin-primary-button" type="submit" disabled={submitting}>
            {submitting && <LoaderCircle size={16} className="admin-spinner" />}
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  );
}
