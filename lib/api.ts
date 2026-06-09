import { API_BASE, Concert, SeatingRow, ReservationResponse, Ticket } from './types';

export async function fetchConcerts(): Promise<Concert[]> {
  const res = await fetch(`${API_BASE}/concerts`);
  if (!res.ok) throw new Error('Failed to fetch concerts');
  const data = await res.json();
  return data.concerts;
}

export async function fetchSeating(concertId: number, showId: number): Promise<SeatingRow[]> {
  const res = await fetch(`${API_BASE}/concerts/${concertId}/shows/${showId}/seating`);
  if (!res.ok) throw new Error('Failed to fetch seating');
  const data = await res.json();
  return data.rows;
}

export async function postReservation(
  concertId: number,
  showId: number,
  reservations: { row: number; seat: number }[],
  reservationToken?: string
): Promise<ReservationResponse> {
  const body: Record<string, unknown> = {
    reservations,
    duration: 300,
  };
  if (reservationToken) body.reservation_token = reservationToken;

  const res = await fetch(`${API_BASE}/concerts/${concertId}/shows/${showId}/reservation`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Reservation failed');
  }
  return res.json();
}

export async function postBooking(
  concertId: number,
  showId: number,
  data: {
    reservation_token: string;
    name: string;
    address: string;
    city: string;
    zip: string;
    country: string;
  }
): Promise<Ticket[]> {
  const res = await fetch(`${API_BASE}/concerts/${concertId}/shows/${showId}/booking`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Booking failed');
  }
  const result = await res.json();
  return result.tickets;
}

export async function retrieveTickets(code: string, name: string): Promise<Ticket[]> {
  const res = await fetch(`${API_BASE}/tickets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, name }),
  });
  if (res.status === 401) throw new Error('Could not find tickets with these details.');
  if (!res.ok) throw new Error('Failed to retrieve tickets');
  const data = await res.json();
  return data.tickets;
}

export async function cancelTicket(ticketId: number, code: string, name: string): Promise<void> {
  const res = await fetch(`${API_BASE}/tickets/${ticketId}/cancel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, name }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Cancel failed');
  }
}
