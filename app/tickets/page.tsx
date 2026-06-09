'use client';
import { useState } from 'react';
import { retrieveTickets } from '@/lib/api';
import { Ticket } from '@/lib/types';
import TicketList from '@/components/TicketList';

export default function GetTicketsPage() {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [tickets, setTickets] = useState<Ticket[] | null>(null);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const fieldStyle = (err: boolean): React.CSSProperties => ({
    background: '#1A1A1A',
    border: `1px solid ${err ? '#E57373' : 'rgba(201,168,76,0.25)'}`,
    color: '#F7F3EC',
    padding: '10px 14px',
    borderRadius: 3,
    fontSize: 14,
    width: '100%',
  });

  const handleSubmit = async () => {
    const errs: Record<string, boolean> = {};
    if (!name.trim()) errs.name = true;
    if (!code.trim()) errs.code = true;
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    setApiError('');
    try {
      const result = await retrieveTickets(code.trim(), name.trim());
      setTickets(result);
    } catch (e: unknown) {
      setApiError(e instanceof Error ? e.message : 'Could not find tickets with these details.');
    } finally {
      setLoading(false);
    }
  };

  if (tickets) {
    return <TicketList tickets={tickets} />;
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-14">
      <p style={{ color: '#C9A84C', fontSize: 12, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8 }}>
        Your tickets
      </p>
      <h1 className="font-display" style={{ fontSize: 'clamp(24px, 4vw, 38px)', fontWeight: 700, color: '#F7F3EC', marginBottom: 32 }}>
        Retrieve your tickets.
      </h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div>
          <label htmlFor="ticket-name" style={{ display: 'block', color: '#8B6E2F', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>
            Name
          </label>
          <input
            id="ticket-name"
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: false })); }}
            style={fieldStyle(!!errors.name)}
          />
          {errors.name && <p style={{ color: '#E57373', fontSize: 12, marginTop: 4 }}>Name is required.</p>}
        </div>
        <div>
          <label htmlFor="ticket-code" style={{ display: 'block', color: '#8B6E2F', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>
            Ticket Code
          </label>
          <input
            id="ticket-code"
            type="text"
            value={code}
            onChange={(e) => { setCode(e.target.value); setErrors((p) => ({ ...p, code: false })); }}
            style={fieldStyle(!!errors.code)}
          />
          {errors.code && <p style={{ color: '#E57373', fontSize: 12, marginTop: 4 }}>Ticket code is required.</p>}
        </div>

        {apiError && (
          <p style={{ color: '#E57373', fontSize: 14 }}>{apiError}</p>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{
            background: '#C9A84C',
            color: '#0D0D0D',
            border: 'none',
            padding: '12px 32px',
            borderRadius: 3,
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
            alignSelf: 'flex-start',
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? 'Searching…' : 'Get Tickets'}
        </button>
      </div>
    </div>
  );
}
