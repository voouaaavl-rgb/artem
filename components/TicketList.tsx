'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Ticket } from '@/lib/types';
import { cancelTicket } from '@/lib/api';
import { formatDate, formatTime } from '@/lib/format';

export default function TicketList({ tickets: initialTickets }: { tickets: Ticket[] }) {
  const router = useRouter();
  const [tickets, setTickets] = useState<Ticket[]>(initialTickets);

  const name = tickets[0]?.name ?? '';
  const bookedOn = tickets[0]?.created_at ? formatDate(tickets[0].created_at) : '';

  const handleCancel = async (ticket: Ticket) => {
    if (!confirm(`Cancel ticket for Row: ${ticket.row.name}, Seat: ${ticket.seat}?`)) return;
    try {
      await cancelTicket(ticket.id, ticket.code, ticket.name);
      const updated = tickets.filter((t) => t.id !== ticket.id);
      if (updated.length === 0) {
        router.push('/');
      } else {
        setTickets(updated);
      }
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : 'Could not cancel ticket.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <p style={{ color: '#C9A84C', fontSize: 12, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8 }}>
        Confirmed
      </p>
      <h1 className="font-display" style={{ fontSize: 'clamp(24px, 4vw, 40px)', fontWeight: 700, color: '#F7F3EC', marginBottom: 28 }}>
        Your Tickets are ready!
      </h1>

      {/* Booking details */}
      <div
        style={{
          background: '#141412',
          border: '1px solid rgba(201,168,76,0.2)',
          borderRadius: 6,
          padding: '18px 22px',
          marginBottom: 28,
          display: 'flex',
          gap: 32,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <p style={{ color: '#8B6E2F', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>Name</p>
          <p style={{ color: '#F7F3EC', fontSize: 15, fontWeight: 500 }}>{name}</p>
        </div>
        <div>
          <p style={{ color: '#8B6E2F', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>Booked On</p>
          <p style={{ color: '#F7F3EC', fontSize: 15, fontWeight: 500 }}>{bookedOn}</p>
        </div>
      </div>

      {/* Individual tickets */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {tickets.map((ticket) => (
          <div
            key={ticket.id}
            style={{
              background: '#161410',
              border: '1px solid rgba(201,168,76,0.15)',
              borderRadius: 6,
              padding: '18px 22px',
              display: 'grid',
              gridTemplateColumns: '1fr auto',
              gap: 12,
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px 28px' }}>
              <Info label="Row / Seat" value={`${ticket.row.name} / ${ticket.seat}`} />
              <Info label="Code" value={ticket.code} mono />
              <Info label="Artist" value={ticket.show.concert.artist} />
              <Info label="Location" value={ticket.show.concert.location.name} />
              <Info label="Time" value={`${formatTime(ticket.show.start)} – ${formatTime(ticket.show.end)}`} />
            </div>
            <button
              onClick={() => handleCancel(ticket)}
              style={{
                background: 'transparent',
                border: '1px solid #3A3632',
                color: '#666260',
                padding: '7px 14px',
                borderRadius: 3,
                fontSize: 12,
                cursor: 'pointer',
                flexShrink: 0,
                transition: 'color 0.2s, border-color 0.2s',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.color = '#E57373';
                (e.currentTarget as HTMLButtonElement).style.borderColor = '#E57373';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.color = '#666260';
                (e.currentTarget as HTMLButtonElement).style.borderColor = '#3A3632';
              }}
            >
              Cancel
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Info({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <p style={{ color: '#8B6E2F', fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 2 }}>{label}</p>
      <p style={{ color: '#F7F3EC', fontSize: 14, fontFamily: mono ? 'monospace' : undefined, fontWeight: mono ? 600 : 400 }}>{value}</p>
    </div>
  );
}
