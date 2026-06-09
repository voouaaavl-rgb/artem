export const API_BASE = 'http://apic.polytech.edu.kz/api/v1';

export interface Location {
  id: number;
  name: string;
}

export interface Show {
  id: number;
  start: string;
  end: string;
}

export interface Concert {
  id: number;
  artist: string;
  location: Location;
  shows: Show[];
}

export interface SeatingRow {
  id: number;
  name: string;
  seats: {
    total: number;
    unavailable: number[];
  };
}

export interface ReservationResponse {
  reserved: boolean;
  reservation_token: string;
  reserved_until: string;
}

export interface Ticket {
  id: number;
  code: string;
  name: string;
  created_at: string;
  row: {
    id: number;
    name: string;
  };
  seat: number;
  show: {
    id: number;
    start: string;
    end: string;
    concert: {
      id: number;
      artist: string;
      location: Location;
    };
  };
}

export interface SelectedSeat {
  rowId: number;
  rowName: string;
  seat: number;
}
