import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowRight, BedDouble, CalendarDays, CalendarPlus, Check, ChevronDown,
  CircleUserRound, DoorOpen, Download, LayoutDashboard, Pencil, Plus, RefreshCw, Search, Settings2,
  Users, X,
} from 'lucide-react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { BookingDialog } from './BookingDialog';
import type { AdminView, Booking, BookingDraft, BookingStatus, Room } from './admin.types';

type Props = {
  client: SupabaseClient;
  userId: string;
};

type DashboardData = { rooms: Room[]; bookings: Booking[] };

const views: { id: AdminView; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'calendar', label: 'Room calendar', icon: CalendarDays },
  { id: 'bookings', label: 'Reservations', icon: CircleUserRound },
  { id: 'rooms', label: 'Rooms', icon: BedDouble },
];

const statusLabels: Record<BookingStatus, string> = {
  reserved: 'Reserved',
  confirmed: 'Confirmed',
  checked_in: 'Checked in',
  checked_out: 'Checked out',
  cancelled: 'Cancelled',
};

function localISODate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function parseISODate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function readableDate(value: string, options?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('en-ZA', options ?? { day: 'numeric', month: 'short', year: 'numeric' }).format(parseISODate(value));
}

function shiftISODate(value: string, days: number) {
  const date = parseISODate(value);
  date.setDate(date.getDate() + days);
  return localISODate(date);
}

async function loadDashboard(client: SupabaseClient): Promise<DashboardData> {
  const [roomResult, bookingResult] = await Promise.all([
    client.from('rooms').select('id,name,display_order,is_active').order('display_order'),
    client.from('room_bookings').select('id,room_id,guest_name,guest_email,guest_phone,check_in,check_out,status,source,notes,created_at').order('check_in', { ascending: false }).limit(500),
  ]);
  if (roomResult.error) throw roomResult.error;
  if (bookingResult.error) throw bookingResult.error;
  return { rooms: roomResult.data ?? [], bookings: bookingResult.data ?? [] };
}

function getStatusClass(status: BookingStatus) {
  return `admin-status admin-status-${status.replace('_', '-')}`;
}

function isOccupying(booking: Booking) {
  return booking.status === 'reserved' || booking.status === 'confirmed' || booking.status === 'checked_in';
}

export function AdminDashboard({ client, userId }: Props) {
  const [view, setView] = useState<AdminView>('overview');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [calendarPreset, setCalendarPreset] = useState<{ roomId: string; date: string } | null>(null);
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [notice, setNotice] = useState('');
  const [roomSavingId, setRoomSavingId] = useState('');
  const [roomDeletingId, setRoomDeletingId] = useState('');
  const [roomCreating, setRoomCreating] = useState(false);
  const [roomActionError, setRoomActionError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    loadDashboard(client)
      .then((data) => {
        if (!active) return;
        setRooms(data.rooms);
        setBookings(data.bookings);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Could not load rooms and reservations.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [client, refreshKey]);

  const today = localISODate(new Date());
  const roomNames = useMemo(() => new Map(rooms.map((room) => [room.id, room.name])), [rooms]);
  const arrivalsToday = bookings.filter((booking) => booking.check_in === today && (booking.status === 'reserved' || booking.status === 'confirmed'));
  const occupiedToday = bookings.filter((booking) => isOccupying(booking) && booking.check_in <= today && booking.check_out > today);
  const freeRoomsToday = rooms.filter((room) => room.is_active && !occupiedToday.some((booking) => booking.room_id === room.id));
  const activeRoomCount = rooms.filter((room) => room.is_active).length;
  const nextWeek = shiftISODate(today, 7);
  const upcomingArrivals = bookings
    .filter((booking) => (booking.status === 'reserved' || booking.status === 'confirmed') && booking.check_in >= today && booking.check_in <= nextWeek)
    .sort((left, right) => left.check_in.localeCompare(right.check_in))
    .slice(0, 8);
  const currentMonthLabel = new Intl.DateTimeFormat('en-ZA', { month: 'long', year: 'numeric' }).format(month);
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const calendarDays = Array.from({ length: daysInMonth }, (_, index) => {
    const date = new Date(month.getFullYear(), month.getMonth(), index + 1);
    return { date: localISODate(date), day: index + 1, weekday: new Intl.DateTimeFormat('en-ZA', { weekday: 'narrow' }).format(date) };
  });
  const filteredBookings = bookings.filter((booking) => {
    const term = searchText.trim().toLowerCase();
    const matchesSearch = !term || [booking.guest_name, booking.guest_email ?? '', booking.guest_phone ?? '', roomNames.get(booking.room_id) ?? ''].some((value) => value.toLowerCase().includes(term));
    return matchesSearch && (statusFilter === 'all' || booking.status === statusFilter);
  });

  function openNewBooking(preset?: { roomId: string; date: string }) {
    setSelectedBooking(null);
    setCalendarPreset(preset ?? null);
    setDialogOpen(true);
  }

  function openExistingBooking(booking: Booking) {
    setCalendarPreset(null);
    setSelectedBooking(booking);
    setDialogOpen(true);
  }

  async function saveBooking(draft: BookingDraft) {
    const payload = {
      room_id: draft.room_id,
      guest_name: draft.guest_name.trim(),
      guest_email: draft.guest_email.trim() || null,
      guest_phone: draft.guest_phone.trim() || null,
      check_in: draft.check_in,
      check_out: draft.check_out,
      status: draft.status,
      source: draft.source,
      notes: draft.notes.trim() || null,
      updated_at: new Date().toISOString(),
    };
    const result = draft.id
      ? await client.from('room_bookings').update(payload).eq('id', draft.id)
      : await client.from('room_bookings').insert({ ...payload, created_by: userId });
    if (result.error) {
      if (result.error.code === '23P01') throw new Error('Those dates overlap another active booking for this room.');
      if (result.error.code === '23503') throw new Error('That room is no longer available. Refresh and choose another room.');
      throw new Error(result.error.message || 'The reservation could not be saved.');
    }
    setNotice(draft.id ? 'Reservation updated.' : 'Reservation created.');
    setRefreshKey((key) => key + 1);
  }

  async function deleteBooking(bookingId: string) {
    const { error } = await client.from('room_bookings').delete().eq('id', bookingId);
    if (error) throw new Error(error.message || 'The reservation could not be deleted.');
    setNotice('Reservation deleted.');
    setRefreshKey((key) => key + 1);
  }

  async function saveRoom(room: Room) {
    setRoomSavingId(room.id);
    setNotice('');
    try {
      const { error } = await client.from('rooms').update({ name: room.name.trim(), is_active: room.is_active }).eq('id', room.id);
      if (error) {
        setLoadError(error.message || 'Room settings could not be saved.');
        return;
      }
      setNotice(`${room.name} saved.`);
      setRefreshKey((key) => key + 1);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Room settings could not be saved.');
    } finally {
      setRoomSavingId('');
    }
  }

  async function addRoom() {
    setRoomCreating(true);
    setRoomActionError('');
    setNotice('');
    const displayOrder = Math.max(0, ...rooms.map((room) => room.display_order)) + 1;
    const existingNames = new Set(rooms.map((room) => room.name.toLowerCase()));
    let nameIndex = 1;
    while (existingNames.has(`room ${nameIndex}`)) nameIndex += 1;
    const name = `Room ${nameIndex}`;
    try {
      const { error } = await client.from('rooms').insert({ name, display_order: displayOrder, is_active: true });
      if (error) throw error;
      setNotice(`${name} added.`);
      setRefreshKey((key) => key + 1);
    } catch (error) {
      setRoomActionError(error instanceof Error ? error.message : 'The room could not be added.');
    } finally {
      setRoomCreating(false);
    }
  }

  async function deleteRoom(room: Room) {
    if (!window.confirm(`Delete ${room.name}? This cannot be undone.`)) return;
    setRoomDeletingId(room.id);
    setRoomActionError('');
    setNotice('');
    try {
      const { error } = await client.from('rooms').delete().eq('id', room.id);
      if (error) {
        if (error.code === '23503') throw new Error('This room has reservations and cannot be deleted. Remove its reservations first.');
        throw error;
      }
      setNotice(`${room.name} deleted.`);
      setRefreshKey((key) => key + 1);
    } catch (error) {
      setRoomActionError(error instanceof Error ? error.message : 'The room could not be deleted.');
    } finally {
      setRoomDeletingId('');
    }
  }

  function changeMonth(amount: number) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  }

  function exportReservations() {
    const headers = ['Guest', 'Email', 'Phone', 'Room', 'Check-in', 'Check-out', 'Status', 'Source', 'Notes'];
    const rows = filteredBookings.map((booking) => [
      booking.guest_name,
      booking.guest_email ?? '',
      booking.guest_phone ?? '',
      roomNames.get(booking.room_id) ?? '',
      booking.check_in,
      booking.check_out,
      booking.status,
      booking.source,
      booking.notes ?? '',
    ]);
    const escapeCSV = (value: string) => {
      const safeValue = /^[=+\-@\t\r\n]/.test(value) ? `'${value}` : value;
      return `"${safeValue.replaceAll('"', '""')}"`;
    };
    const csv = [headers, ...rows].map((row) => row.map(escapeCSV).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `rabbonis-reservations-${today}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="admin-app-shell">
      <div className="admin-workspace">
        <aside className="admin-sidebar" aria-label="Admin navigation">
          <p className="admin-sidebar-caption">WORKSPACE</p>
          <nav>
            {views.map(({ id, label, icon: Icon }) => (
              <button key={id} type="button" className={`admin-nav-item${view === id ? ' is-active' : ''}`} onClick={() => setView(id)}>
                <Icon size={18} /> <span>{label}</span>{view === id && <ArrowRight size={15} className="admin-nav-arrow" />}
              </button>
            ))}
          </nav>
          <div className="admin-sidebar-bottom">
            <div className="admin-secure-indicator"><span /> Database secured</div>
            <a href="/" className="admin-sidebar-site-link"><ArrowLeft size={15} /> View guest website</a>
          </div>
        </aside>

        <main className="admin-main-content">
          <div className="admin-page-heading">
            <div>
              <p className="admin-kicker">GUEST HOUSE MANAGEMENT</p>
              <h1>{views.find((item) => item.id === view)?.label}</h1>
            </div>
            <div className="admin-heading-actions">
              <button className="admin-icon-button" type="button" aria-label="Refresh room and reservation data" title="Refresh data" onClick={() => setRefreshKey((key) => key + 1)}><RefreshCw size={16} /></button>
              <button className="admin-primary-button" type="button" aria-label="Add reservation" onClick={() => openNewBooking()}><Plus size={17} /> Add reservation</button>
            </div>
          </div>

          {notice && <div className="admin-notice" role="status"><Check size={16} />{notice}<button type="button" aria-label="Dismiss notice" onClick={() => setNotice('')}><X size={15} /></button></div>}
          {loadError && <div className="admin-alert" role="alert">{loadError}<button type="button" aria-label="Retry loading rooms and reservations" onClick={() => { setLoadError(''); setRefreshKey((key) => key + 1); }}><RefreshCw size={15} /> Retry</button></div>}
          {loading && <div className="admin-inline-loading"><span className="admin-spinner" /> Syncing with booking database</div>}

          {!loading && !loadError && view === 'overview' && (
            <section className="admin-view-content" aria-label="Booking overview">
              <div className="admin-stat-grid">
                <article className="admin-stat-card"><span className="admin-stat-icon"><BedDouble size={19} /></span><span className="admin-stat-label">Active rooms</span><strong>{rooms.filter((room) => room.is_active).length}<small> / {rooms.length}</small></strong><span className="admin-stat-foot">Ready to host guests</span></article>
                <article className="admin-stat-card"><span className="admin-stat-icon"><DoorOpen size={19} /></span><span className="admin-stat-label">Available today</span><strong>{freeRoomsToday.length}<small> rooms</small></strong><span className="admin-stat-foot">{occupiedToday.length} currently occupied</span></article>
                <article className="admin-stat-card"><span className="admin-stat-icon"><CalendarDays size={19} /></span><span className="admin-stat-label">Arrivals today</span><strong>{arrivalsToday.length}<small> guests</small></strong><span className="admin-stat-foot">Reserved and confirmed arrivals</span></article>
                <article className="admin-stat-card"><span className="admin-stat-icon"><Users size={19} /></span><span className="admin-stat-label">Upcoming reservations</span><strong>{bookings.filter((booking) => (booking.status === 'reserved' || booking.status === 'confirmed') && booking.check_out >= today).length}<small> stays</small></strong><span className="admin-stat-foot">Reserved and confirmed stays</span></article>
              </div>

              <div className="admin-overview-grid">
                <section className="admin-panel admin-arrivals-panel">
                  <div className="admin-panel-heading"><div><p className="admin-kicker">NEXT SEVEN DAYS</p><h2>Upcoming arrivals</h2></div><button type="button" className="admin-text-button" onClick={() => setView('bookings')}>All reservations <ArrowRight size={15} /></button></div>
                  {upcomingArrivals.length ? (
                    <div className="admin-arrival-list">
                      {upcomingArrivals.map((booking) => (
                        <button key={booking.id} type="button" className="admin-arrival-row" onClick={() => openExistingBooking(booking)}>
                          <span className="admin-arrival-date">{readableDate(booking.check_in, { day: '2-digit', month: 'short' })}</span>
                          <span className="admin-arrival-name"><strong>{booking.guest_name}</strong><small>{roomNames.get(booking.room_id) ?? 'Room'}</small></span>
                          <span className={getStatusClass(booking.status)}>{statusLabels[booking.status]}</span>
                          <ArrowRight size={16} className="admin-arrival-arrow" />
                        </button>
                      ))}
                    </div>
                  ) : <div className="admin-empty-state"><CalendarDays size={22} /><p>No arrivals in the next seven days.</p></div>}
                </section>

                <section className="admin-panel admin-availability-panel">
                  <div className="admin-panel-heading"><div><p className="admin-kicker">TODAY · {readableDate(today)}</p><h2>Room availability</h2></div><button className="admin-icon-button" type="button" aria-label="Open room calendar" onClick={() => setView('calendar')}><ArrowRight size={17} /></button></div>
                  <div className="admin-availability-number"><strong>{freeRoomsToday.length}</strong><span>of {activeRoomCount} rooms free</span></div>
                  <div className="admin-availability-track" aria-label={`${freeRoomsToday.length} rooms available today`}><span style={{ width: `${activeRoomCount ? freeRoomsToday.length / activeRoomCount * 100 : 0}%` }} /></div>
                  <div className="admin-room-chips">{rooms.filter((room) => room.is_active).map((room) => {
                    const occupied = occupiedToday.some((booking) => booking.room_id === room.id);
                    return <span key={room.id} className={`admin-room-chip${occupied ? ' is-occupied' : ''}`}>{room.name}</span>;
                  })}</div>
                </section>
              </div>
            </section>
          )}

          {!loading && !loadError && view === 'calendar' && (
            <section className="admin-view-content admin-calendar-view" aria-label="Monthly room calendar">
              <div className="admin-panel calendar-panel">
                <div className="admin-calendar-toolbar">
                  <div><p className="admin-kicker">ROOM OCCUPANCY</p><h2>{currentMonthLabel}</h2></div>
                  <div className="admin-calendar-controls">
                    <button className="admin-quiet-button" type="button" onClick={() => setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>Today</button>
                    <button className="admin-icon-button" type="button" aria-label="Previous month" onClick={() => changeMonth(-1)}><ArrowLeft size={17} /></button>
                    <button className="admin-icon-button" type="button" aria-label="Next month" onClick={() => changeMonth(1)}><ArrowRight size={17} /></button>
                  </div>
                </div>
                <div className="admin-calendar-legend"><span><i className="legend-reserved" /> Reserved</span><span><i className="legend-confirmed" /> Confirmed</span><span><i className="legend-checked-in" /> Checked in</span><span><i className="legend-free" /> Available · select to book</span></div>
                <div className="admin-calendar-scroll">
                  <table className="admin-calendar-table" style={{ minWidth: `${190 + calendarDays.length * 42}px` }}>
                    <thead>
                      <tr><th scope="col" className="admin-room-sticky">Room</th>{calendarDays.map((day) => <th key={day.date} className={day.date === today ? 'is-today' : ''} scope="col"><span>{day.weekday}</span><strong>{String(day.day).padStart(2, '0')}</strong></th>)}</tr>
                    </thead>
                    <tbody>
                      {rooms.map((room) => (
                        <tr key={room.id} className={!room.is_active ? 'room-is-inactive' : ''}>
                          <th scope="row" className="admin-room-sticky"><span>{room.name}</span>{!room.is_active && <small>Inactive</small>}</th>
                          {calendarDays.map((day) => {
                            const booking = bookings.find((item) => item.room_id === room.id && isOccupying(item) && item.check_in <= day.date && item.check_out > day.date);
                            const isToday = day.date === today;
                            return (
                              <td key={day.date} className={isToday ? 'is-today' : ''}>
                                <button
                                  type="button"
                                  disabled={!room.is_active}
                                  className={`admin-calendar-cell${booking ? ` is-${booking.status.replace('_', '-')}` : ''}${!booking && room.is_active ? ' is-free' : ''}`}
                                  aria-label={booking ? `${room.name}, ${readableDate(day.date)}: ${booking.guest_name}, ${statusLabels[booking.status]}` : `${room.name}, ${readableDate(day.date)}: ${room.is_active ? 'available, create booking' : 'inactive room'}`}
                                  title={booking ? `${booking.guest_name} · ${statusLabels[booking.status]} · ${booking.check_in} to ${booking.check_out}` : room.is_active ? 'Select to add a booking' : 'Inactive room'}
                                  onClick={() => booking ? openExistingBooking(booking) : openNewBooking({ roomId: room.id, date: day.date })}
                                >{booking && day.date === booking.check_in ? <span>{booking.guest_name.split(' ')[0]}</span> : null}</button>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="admin-calendar-help">Check-out dates are exclusive. Select an occupied date to edit the reservation or an empty date to start a new booking.</p>
              </div>
            </section>
          )}

          {!loading && !loadError && view === 'bookings' && (
            <section className="admin-view-content" aria-label="Reservations">
              <div className="admin-panel admin-bookings-panel">
                <div className="admin-panel-heading admin-bookings-toolbar"><div><p className="admin-kicker">GUEST STAYS</p><h2>{filteredBookings.length} reservations</h2></div><div className="admin-heading-actions"><button className="admin-quiet-button" type="button" onClick={exportReservations}><Download size={16} /> Export CSV</button><button className="admin-primary-button" type="button" onClick={() => openNewBooking()}><CalendarPlus size={17} /> New reservation</button></div></div>
                <div className="admin-filter-row">
                  <label className="admin-search-field"><Search size={17} /><input type="search" placeholder="Search guest, room, phone or email" value={searchText} onChange={(event) => setSearchText(event.target.value)} /></label>
                  <label className="admin-status-filter"><span>Status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="all">All statuses</option>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><ChevronDown size={15} /></label>
                </div>
                <div className="admin-table-scroll">
                  <table className="admin-bookings-table">
                    <thead><tr><th>Guest</th><th>Room</th><th>Stay dates</th><th>Source</th><th>Status</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
                    <tbody>{filteredBookings.map((booking) => (
                      <tr key={booking.id}>
                        <td><strong>{booking.guest_name}</strong><small>{booking.guest_email || booking.guest_phone || 'No contact details'}</small></td>
                        <td>{roomNames.get(booking.room_id) ?? 'Unavailable room'}</td>
                        <td>{readableDate(booking.check_in)} <span className="admin-date-arrow">→</span> {readableDate(booking.check_out)}</td>
                        <td className="admin-source-label">{booking.source.replace('_', ' ')}</td>
                        <td><span className={getStatusClass(booking.status)}>{statusLabels[booking.status]}</span></td>
                        <td><button className="admin-icon-button" type="button" aria-label={`Edit ${booking.guest_name}'s booking`} onClick={() => openExistingBooking(booking)}><Pencil size={16} /></button></td>
                      </tr>
                    ))}</tbody>
                  </table>
                  {!filteredBookings.length && <div className="admin-empty-state"><Search size={22} /><p>No reservations match your filters.</p></div>}
                </div>
              </div>
            </section>
          )}

          {!loading && !loadError && view === 'rooms' && (
            <section className="admin-view-content" aria-label="Manage rooms">
              <div className="admin-panel-heading admin-rooms-toolbar">
                <div><p className="admin-kicker">ACCOMMODATION</p><h2>{rooms.length} rooms</h2></div>
                <button className="admin-primary-button" type="button" disabled={roomCreating || Boolean(roomSavingId) || Boolean(roomDeletingId)} onClick={() => void addRoom()}>{roomCreating ? <span className="admin-spinner" /> : <Plus size={17} />}{roomCreating ? 'Adding room' : 'Add room'}</button>
              </div>
              {roomActionError && <div className="admin-alert" role="alert">{roomActionError}<button type="button" aria-label="Dismiss room error" onClick={() => setRoomActionError('')}><X size={15} /></button></div>}
              <div className="admin-rooms-grid">
                {rooms.map((room) => {
                  const occupied = bookings.some((booking) => booking.room_id === room.id && isOccupying(booking) && booking.check_in <= today && booking.check_out > today);
                  return <RoomSettingsCard key={room.id} room={room} isOccupied={occupied} saving={roomSavingId === room.id} deleting={roomDeletingId === room.id} onSave={saveRoom} onDelete={deleteRoom} onRoomChange={(updated) => setRooms((current) => current.map((item) => item.id === updated.id ? updated : item))} />;
                })}
              </div>
              <div className="admin-tip"><Settings2 size={17} /><span>Room changes save to the shared database and are immediately visible to other authorized staff.</span></div>
            </section>
          )}
        </main>
      </div>

      <footer className="admin-footer"><span>Rabboni's Guest House · Staff workspace</span><a href="/" className="admin-footer-link"><ArrowLeft size={14} /> Public website</a></footer>

      <BookingDialog
        open={dialogOpen}
        rooms={rooms}
        booking={selectedBooking}
        preset={calendarPreset}
        onClose={() => setDialogOpen(false)}
        onSave={saveBooking}
        onDelete={deleteBooking}
      />
    </div>
  );
}

type RoomSettingsProps = {
  room: Room;
  isOccupied: boolean;
  saving: boolean;
  deleting: boolean;
  onRoomChange: (room: Room) => void;
  onSave: (room: Room) => Promise<void>;
  onDelete: (room: Room) => Promise<void>;
};

function RoomSettingsCard({ room, isOccupied, saving, deleting, onRoomChange, onSave, onDelete }: RoomSettingsProps) {
  return (
    <article className={`admin-room-card${room.is_active ? '' : ' is-inactive'}`}>
      <div className="admin-room-card-top"><span className="admin-room-icon"><BedDouble size={19} /></span><span className={`admin-room-live${isOccupied && room.is_active ? ' is-occupied' : ''}`}><i />{!room.is_active ? 'Inactive' : isOccupied ? 'Occupied' : 'Available'}</span></div>
      <label className="admin-room-name-field"><span>Room name</span><input value={room.name} maxLength={50} onChange={(event) => onRoomChange({ ...room, name: event.target.value })} /></label>
      <label className="admin-room-active-toggle"><input type="checkbox" checked={room.is_active} onChange={(event) => onRoomChange({ ...room, is_active: event.target.checked })} /><span>Available for booking</span></label>
      <div className="admin-room-actions">
        <button className="admin-quiet-button admin-room-save" type="button" disabled={saving || deleting || !room.name.trim()} onClick={() => void onSave(room)}>{saving ? <span className="admin-spinner" /> : <Check size={15} />}{saving ? 'Saving' : 'Save room'}</button>
        <button className="admin-danger-button" type="button" disabled={saving || deleting} onClick={() => void onDelete(room)}>{deleting ? <span className="admin-spinner" /> : <X size={15} />}{deleting ? 'Deleting' : 'Delete room'}</button>
      </div>
    </article>
  );
}
