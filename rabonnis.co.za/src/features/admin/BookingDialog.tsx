import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CalendarPlus, LoaderCircle, Trash2, X } from 'lucide-react';
import type { Booking, BookingDraft, BookingStatus, Room } from './admin.types';

type Props = {
  open: boolean;
  rooms: Room[];
  booking: Booking | null;
  preset?: { roomId: string; date: string } | null;
  onClose: () => void;
  onSave: (draft: BookingDraft) => Promise<void>;
  onDelete: (bookingId: string) => Promise<void>;
};

function shiftDate(date: string, days: number) {
  const [year, month, day] = date.split('-').map(Number);
  const shifted = new Date(year, month - 1, day + days);
  return `${shifted.getFullYear()}-${String(shifted.getMonth() + 1).padStart(2, '0')}-${String(shifted.getDate()).padStart(2, '0')}`;
}

function currentISODate() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function blankDraft(roomId: string, date: string): BookingDraft {
  return {
    room_id: roomId,
    guest_name: '',
    guest_email: '',
    guest_phone: '',
    check_in: date,
    check_out: shiftDate(date, 1),
    status: 'reserved',
    source: 'direct',
    notes: '',
  };
}

function bookingDraft(booking: Booking): BookingDraft {
  return {
    id: booking.id,
    room_id: booking.room_id,
    guest_name: booking.guest_name,
    guest_email: booking.guest_email ?? '',
    guest_phone: booking.guest_phone ?? '',
    check_in: booking.check_in,
    check_out: booking.check_out,
    status: booking.status,
    source: booking.source,
    notes: booking.notes ?? '',
  };
}

export function BookingDialog({ open, rooms, booking, preset, onClose, onSave, onDelete }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const today = currentISODate();
  const [draft, setDraft] = useState<BookingDraft>(() => blankDraft(rooms[0]?.id ?? '', today));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const selectedDate = preset?.date ?? today;
    setDraft(booking ? bookingDraft(booking) : blankDraft(preset?.roomId ?? rooms[0]?.id ?? '', selectedDate));
    setError('');
  }, [booking, open, preset, rooms, today]);

  function update<K extends keyof BookingDraft>(key: K, value: BookingDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draft.check_out <= draft.check_in) {
      setError('Check-out must be at least one day after check-in.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await onSave(draft);
      onClose();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'The booking could not be saved.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!booking || !window.confirm(`Delete the reservation for ${booking.guest_name}? This cannot be undone.`)) return;
    setSaving(true);
    setError('');
    try {
      await onDelete(booking.id);
      onClose();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'The booking could not be deleted.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="admin-booking-dialog"
      aria-labelledby="booking-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <div className="admin-dialog-heading">
        <div>
          <p className="admin-kicker">{booking ? 'RESERVATION DETAILS' : 'NEW RESERVATION'}</p>
          <h2 id="booking-dialog-title">{booking ? 'Edit booking' : 'Book a room'}</h2>
        </div>
        <button className="admin-icon-button" type="button" aria-label="Close dialog" onClick={onClose}><X size={20} /></button>
      </div>

      <form className="admin-booking-form" onSubmit={handleSubmit}>
        <label className="admin-field admin-field-wide">
          <span>Guest name</span>
          <input autoFocus type="text" value={draft.guest_name} onChange={(event) => update('guest_name', event.target.value)} required maxLength={120} />
        </label>
        <label className="admin-field">
          <span>Room</span>
          <select value={draft.room_id} onChange={(event) => update('room_id', event.target.value)} required>
            {rooms.map((room) => <option key={room.id} value={room.id} disabled={!room.is_active && room.id !== booking?.room_id}>{room.name}{room.is_active ? '' : ' · inactive'}</option>)}
          </select>
        </label>
        <label className="admin-field">
          <span>Status</span>
          <select value={draft.status} onChange={(event) => update('status', event.target.value as BookingStatus)}>
            <option value="reserved">Reserved</option>
            <option value="confirmed">Confirmed</option>
            <option value="checked_in">Checked in</option>
            <option value="checked_out">Checked out</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
        <label className="admin-field">
          <span>Check-in</span>
          <input type="date" value={draft.check_in} onChange={(event) => update('check_in', event.target.value)} required />
        </label>
        <label className="admin-field">
          <span>Check-out</span>
          <input type="date" value={draft.check_out} min={shiftDate(draft.check_in, 1)} onChange={(event) => update('check_out', event.target.value)} required />
        </label>
        <label className="admin-field">
          <span>Phone</span>
          <input type="tel" value={draft.guest_phone} onChange={(event) => update('guest_phone', event.target.value)} maxLength={40} />
        </label>
        <label className="admin-field">
          <span>Email</span>
          <input type="email" value={draft.guest_email} onChange={(event) => update('guest_email', event.target.value)} maxLength={254} />
        </label>
        <label className="admin-field admin-field-wide">
          <span>Booking source</span>
          <select value={draft.source} onChange={(event) => update('source', event.target.value)}>
            <option value="direct">Direct</option>
            <option value="phone">Phone</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="walk_in">Walk-in</option>
            <option value="partner">Partner</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label className="admin-field admin-field-wide">
          <span>Staff notes</span>
          <textarea rows={3} value={draft.notes} onChange={(event) => update('notes', event.target.value)} maxLength={1000} />
        </label>
        {error && <p className="admin-form-error admin-field-wide" role="alert">{error}</p>}
        <div className="admin-dialog-actions admin-field-wide">
          {booking && <button className="admin-danger-button" type="button" onClick={() => void handleDelete()} disabled={saving}><Trash2 size={16} /> Delete</button>}
          <span className="admin-actions-spacer" />
          <button className="admin-quiet-button" type="button" onClick={onClose} disabled={saving}>Cancel</button>
          <button className="admin-primary-button" type="submit" disabled={saving}>
            {saving ? <LoaderCircle size={16} className="admin-spinner" /> : <CalendarPlus size={16} />}
            {saving ? 'Saving' : booking ? 'Save changes' : 'Create booking'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
