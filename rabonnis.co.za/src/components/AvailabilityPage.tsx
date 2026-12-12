import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BedDouble, CalendarDays, LoaderCircle } from 'lucide-react';
import { Header } from './Header';
import { supabase } from '../lib/supabase';

type PublicRoom = {
  id: string;
  name: string;
  display_order: number;
};

type PublicBooking = {
  room_id: string;
  check_in: string;
  check_out: string;
  status: 'reserved' | 'confirmed' | 'checked_in';
};

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function parseDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' }).format(parseDate(value));
}

export function AvailabilityPage() {
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [rooms, setRooms] = useState<PublicRoom[]>([]);
  const [bookings, setBookings] = useState<PublicBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (!supabase) {
      setError('Room availability is temporarily unavailable. Please contact us directly.');
      setLoading(false);
      return;
    }

    Promise.all([
      supabase.from('rooms').select('id,name,display_order').eq('is_active', true).order('display_order'),
      supabase.from('public_room_availability').select('room_id,check_in,check_out,status').in('status', ['reserved', 'confirmed', 'checked_in']),
    ]).then(([roomResult, bookingResult]) => {
      if (!active) return;
      if (roomResult.error || bookingResult.error) {
        setError('Room availability is temporarily unavailable. Please contact us directly.');
      } else {
        setRooms(roomResult.data ?? []);
        setBookings(bookingResult.data ?? []);
      }
    }).catch(() => {
      if (active) setError('Room availability is temporarily unavailable. Please contact us directly.');
    }).finally(() => {
      if (active) setLoading(false);
    });

    return () => { active = false; };
  }, []);

  const monthLabel = new Intl.DateTimeFormat('en-ZA', { month: 'long', year: 'numeric' }).format(month);
  const days = useMemo(() => {
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return Array.from({ length: count }, (_, index) => {
      const date = new Date(month.getFullYear(), month.getMonth(), index + 1);
      return { date: dateKey(date), day: index + 1, weekday: new Intl.DateTimeFormat('en-ZA', { weekday: 'narrow' }).format(date) };
    });
  }, [month]);
  const today = dateKey(new Date());

  function shiftMonth(amount: number) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  }

  return (
    <main className="availability-page">
      <Header />
      <div className="availability-content">
        <div className="availability-intro">
          <span className="availability-icon"><CalendarDays size={20} /></span>
          <p className="availability-eyebrow">PLAN YOUR STAY</p>
          <h1>Room availability</h1>
          <p>See which rooms are booked. For prices or to reserve a room, contact us directly.</p>
        </div>

        <section className="availability-panel" aria-label="Room booking calendar">
          <div className="availability-toolbar">
            <div><span className="availability-section-label">CALENDAR</span><h2>{monthLabel}</h2></div>
            <div className="availability-controls">
              <button type="button" className="availability-today" onClick={() => setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>This month</button>
              <button type="button" className="availability-arrow" aria-label="Previous month" onClick={() => shiftMonth(-1)}><ArrowLeft size={17} /></button>
              <button type="button" className="availability-arrow" aria-label="Next month" onClick={() => shiftMonth(1)}><ArrowRight size={17} /></button>
            </div>
          </div>

          <div className="availability-legend"><span><i className="availability-reserved-key" />Reserved</span><span><i className="availability-booked-key" />Confirmed or checked in</span><span><i className="availability-open-key" />No booking shown</span></div>

          {loading && <div className="availability-state"><LoaderCircle size={21} className="availability-spinner" /> Loading availability</div>}
          {!loading && error && <div className="availability-state">{error}</div>}
          {!loading && !error && rooms.length === 0 && <div className="availability-state">Rooms are not listed yet. Please contact us directly.</div>}

          {!loading && !error && rooms.length > 0 && (
            <div className="availability-grid-scroll">
              <table className="availability-grid" style={{ minWidth: `${170 + days.length * 38}px` }}>
                <thead><tr><th className="availability-room-sticky" scope="col">Room</th>{days.map((day) => <th key={day.date} className={day.date === today ? 'is-today' : ''} scope="col"><span>{day.weekday}</span><strong>{String(day.day).padStart(2, '0')}</strong></th>)}</tr></thead>
                <tbody>{rooms.map((room) => (
                  <tr key={room.id}>
                    <th className="availability-room-sticky" scope="row"><BedDouble size={15} /><span>{room.name}</span></th>
                    {days.map((day) => {
                      const booking = bookings.find((item) => item.room_id === room.id && item.check_in <= day.date && item.check_out > day.date);
                      const status = booking?.status === 'reserved' ? 'Reserved' : booking ? 'Booked' : 'No booking shown';
                      return <td key={day.date} className={day.date === today ? 'is-today' : ''}><span className={`availability-cell${booking ? ' is-booked' : ''}${booking?.status === 'reserved' ? ' is-reserved' : ''}`} aria-label={`${room.name}, ${formatDate(day.date)}: ${status}`} title={`${room.name} · ${formatDate(day.date)} · ${status}`} /></td>;
                    })}
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
          <p className="availability-note">A blank date means no booking is currently listed; it does not guarantee availability. Contact us to confirm your dates.</p>
        </section>
        <a className="availability-contact" href="/#contact">Ask about a room <ArrowRight size={16} /></a>
      </div>
    </main>
  );
}
