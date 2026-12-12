export type Room = {
  id: string;
  name: string;
  display_order: number;
  is_active: boolean;
};

export type BookingStatus = 'reserved' | 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled';

export type Booking = {
  id: string;
  room_id: string;
  guest_name: string;
  guest_email: string | null;
  guest_phone: string | null;
  check_in: string;
  check_out: string;
  status: BookingStatus;
  source: string;
  notes: string | null;
  created_at: string;
};

export type BookingDraft = {
  id?: string;
  room_id: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  check_in: string;
  check_out: string;
  status: BookingStatus;
  source: string;
  notes: string;
};

export type AdminView = 'overview' | 'calendar' | 'bookings' | 'rooms';
