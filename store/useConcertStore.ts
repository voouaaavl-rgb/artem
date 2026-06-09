import { create } from 'zustand';
import { Concert, Ticket, SelectedSeat } from '@/lib/types';

interface ConcertStore {
  concerts: Concert[] | null;
  setConcerts: (concerts: Concert[]) => void;

  // Booking flow state
  lastTickets: Ticket[] | null;
  setLastTickets: (tickets: Ticket[]) => void;

  // Reservation state (per show)
  reservationToken: string | null;
  reservedUntil: string | null;
  selectedSeats: SelectedSeat[];
  setReservation: (token: string, until: string) => void;
  setSelectedSeats: (seats: SelectedSeat[]) => void;
  clearReservation: () => void;
}

export const useConcertStore = create<ConcertStore>((set) => ({
  concerts: null,
  setConcerts: (concerts) => set({ concerts }),

  lastTickets: null,
  setLastTickets: (tickets) => set({ lastTickets: tickets }),

  reservationToken: null,
  reservedUntil: null,
  selectedSeats: [],
  setReservation: (token, until) => set({ reservationToken: token, reservedUntil: until }),
  setSelectedSeats: (seats) => set({ selectedSeats: seats }),
  clearReservation: () => set({ reservationToken: null, reservedUntil: null, selectedSeats: [] }),
}));
