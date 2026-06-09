'use client';
import { useEffect, useState, useCallback, use } from 'react';
import { useRouter } from 'next/navigation';
import { useConcertStore } from '@/store/useConcertStore';
import { fetchSeating, postReservation, postBooking } from '@/lib/api';
import { SeatingRow, SelectedSeat } from '@/lib/types';
import { formatDate, formatTime, formatCountdown } from '@/lib/format';
import { COUNTRIES } from '@/lib/countries';

interface PageProps {
  params: Promise<{ concertId: string; showId: string }>;
}

export default function BookingPage({ params }: PageProps) {
  const { concertId: cId, showId: sId } = use(params);
  const concertId = parseInt(cId);
  const showId = parseInt(sId);

  const router = useRouter();
  const { concerts, reservationToken, reservedUntil, selectedSeats, setReservation, setSelectedSeats, clearReservation, setLastTickets } = useConcertStore();

  const concert = concerts?.find((c) => c.id === concertId);
  const show = concert?.shows.find((s) => s.id === showId);

  const [rows, setRows] = useState<SeatingRow[]>([]);
  const [loadingSeats, setLoadingSeats] = useState(true);
  const [step, setStep] = useState<'seats' | 'form'>('seats');

  // Countdown
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  // Form
  const [form, setForm] = useState({ name: '', address: '', city: '', zip: '', country: '' });
  const [formErrors, setFormErrors] = useState<Record<string, boolean>>({});
  const [booking, setBooking] = useState(false);
  const [bookError, setBookError] = useState('');

  useEffect(() => {
    clearReservation();
    fetchSeating(concertId, showId)
      .then(setRows)
      .catch(() => {})
      .finally(() => setLoadingSeats(false));
  }, [concertId, showId, clearReservation]);

  // Countdown timer
  useEffect(() => {
    if (!reservedUntil) { setSecondsLeft(null); return; }
    const update = () => {
      const diff = Math.floor((new Date(reservedUntil).getTime() - Date.now()) / 1000);
      if (diff <= 0) {
        setSecondsLeft(0);
        clearReservation();
        alert('Your seat reservation expired. The reservation has been cancelled.');
        setStep('seats');
        fetchSeating(concertId, showId).then(setRows);
      } else {
        setSecondsLeft(diff);
      }
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [reservedUntil, clearReservation, concertId, showId]);

  const handleSeatClick = useCallback(async (rowId: number, rowName: string, seatNum: number, unavailable: boolean) => {
    if (unavailable) return;
    const alreadySelected = selectedSeats.find((s) => s.rowId === rowId && s.seat === seatNum);
    let newSeats: SelectedSeat[];
    if (alreadySelected) {
      newSeats = selectedSeats.filter((s) => !(s.rowId === rowId && s.seat === seatNum));
    } else {
      newSeats = [...selectedSeats, { rowId, rowName, seat: seatNum }];
    }
    setSelectedSeats(newSeats);

    try {
      const res = await postReservation(
        concertId,
        showId,
        newSeats.map((s) => ({ row: s.rowId, seat: s.seat })),
        reservationToken || undefined
      );
      setReservation(res.reservation_token, res.reserved_until);
      // Refresh seating
      const updated = await fetchSeating(concertId, showId);
      setRows(updated);
    } catch {
      // revert
      setSelectedSeats(selectedSeats);
    }
  }, [selectedSeats, concertId, showId, reservationToken, setReservation, setSelectedSeats]);

  const handleBook = async () => {
    const errors: Record<string, boolean> = {};
    ['name', 'address', 'city', 'zip', 'country'].forEach((f) => {
      if (!form[f as keyof typeof form].trim()) errors[f] = true;
    });
    if (Object.keys(errors).length) { setFormErrors(errors); return; }
    if (!reservationToken) return;
    setBooking(true);
    setBookError('');
    try {
      const tickets = await postBooking(concertId, showId, {
        reservation_token: reservationToken,
        ...form,
      });
      setLastTickets(tickets);
      clearReservation();
      router.push('/tickets/show');
    } catch (e: unknown) {
      setBookError(e instanceof Error ? e.message : 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  const fieldStyle = (err: boolean): React.CSSProperties => ({
    background: '#1A1A1A',
    border: `1px solid ${err ? '#E57373' : 'rgba(201,168,76,0.25)'}`,
    color: '#F7F3EC',
    padding: '10px 14px',
    borderRadius: 3,
    fontSize: 14,
    width: '100%',
  });

  const labelStyle: React.CSSProperties = { display: 'block', color: '#8B6E2F', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      {/* Page heading */}
      {concert && show && (
        <div style={{ marginBottom: 32 }}>
          <p style={{ color: '#8B6E2F', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6 }}>
            Book your seats
          </p>
          <h1 className="font-display" style={{ fontSize: 'clamp(24px, 4vw, 40px)', fontWeight: 700, color: '#F7F3EC', marginBottom: 8 }}>
            {concert.artist}
          </h1>
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            <span style={{ color: '#AAA09A', fontSize: 14 }}>◈ {concert.location.name}</span>
            <span style={{ color: '#AAA09A', fontSize: 14 }}>📅 {formatDate(show.start)}</span>
            <span style={{ color: '#AAA09A', fontSize: 14 }}>🕐 {formatTime(show.start)} – {formatTime(show.end)}</span>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: step === 'form' ? '1fr 320px' : '1fr', gap: 28, alignItems: 'start' }}>
        {/* Left: seats or form */}
        <div>
          {step === 'seats' && (
            <>
              {/* Seating chart */}
              {loadingSeats ? (
                <p style={{ color: '#666260' }}>Loading seats…</p>
              ) : (
                <>
                  <div style={{ marginBottom: 16, display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                    <Legend color="#C9A84C" label="Available" />
                    <Legend color="#3A3632" label="Taken" />
                    <Legend color="#E8C97A" label="Selected" />
                  </div>

                  {/* STAGE label */}
                  <div style={{ textAlign: 'center', marginBottom: 24 }}>
                    <div style={{ display: 'inline-block', border: '1px solid rgba(201,168,76,0.3)', color: '#C9A84C', padding: '4px 40px', fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', borderRadius: 2 }}>
                      STAGE
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {rows.map((row) => (
                      <div key={row.id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ color: '#8B6E2F', fontSize: 12, width: 64, flexShrink: 0, textAlign: 'right' }}>{row.name}</span>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', flex: 1 }}>
                          {Array.from({ length: row.seats.total }, (_, i) => i + 1).map((seatNum) => {
                            const isUnavail = row.seats.unavailable.includes(seatNum);
                            const isSel = selectedSeats.some((s) => s.rowId === row.id && s.seat === seatNum);
                            return (
                              <Seat
                                key={seatNum}
                                num={seatNum}
                                unavailable={isUnavail}
                                selected={isSel}
                                onClick={() => handleSeatClick(row.id, row.name, seatNum, isUnavail)}
                              />
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  {selectedSeats.length > 0 && (
                    <div style={{ marginTop: 28, display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        onClick={() => setStep('form')}
                        style={{
                          background: '#C9A84C',
                          color: '#0D0D0D',
                          border: 'none',
                          padding: '12px 32px',
                          borderRadius: 3,
                          fontSize: 14,
                          fontWeight: 600,
                          cursor: 'pointer',
                          letterSpacing: '0.05em',
                        }}
                      >
                        Continue to Booking →
                      </button>
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {step === 'form' && (
            <div>
              <h2 className="font-display" style={{ fontSize: 22, color: '#F7F3EC', marginBottom: 24, fontWeight: 600 }}>
                Your Details
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {[
                  { id: 'name', label: 'Name', full: true },
                  { id: 'address', label: 'Address', full: true },
                  { id: 'city', label: 'City' },
                  { id: 'zip', label: 'Zip Code' },
                ].map(({ id, label, full }) => (
                  <div key={id} style={{ gridColumn: full ? '1 / -1' : undefined }}>
                    <label htmlFor={id} style={labelStyle}>{label}</label>
                    <input
                      id={id}
                      type="text"
                      value={form[id as keyof typeof form]}
                      onChange={(e) => { setForm((f) => ({ ...f, [id]: e.target.value })); setFormErrors((f) => ({ ...f, [id]: false })); }}
                      style={fieldStyle(!!formErrors[id])}
                    />
                  </div>
                ))}
                <div>
                  <label htmlFor="country" style={labelStyle}>Country</label>
                  <select
                    id="country"
                    value={form.country}
                    onChange={(e) => { setForm((f) => ({ ...f, country: e.target.value })); setFormErrors((f) => ({ ...f, country: false })); }}
                    style={fieldStyle(!!formErrors.country)}
                  >
                    <option value="">Select country</option>
                    {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              {bookError && <p style={{ color: '#E57373', marginTop: 12, fontSize: 14 }}>{bookError}</p>}

              <div style={{ marginTop: 24, display: 'flex', gap: 12, alignItems: 'center' }}>
                <button
                  onClick={() => setStep('seats')}
                  style={{ background: 'transparent', border: '1px solid #3A3632', color: '#666260', padding: '11px 24px', borderRadius: 3, fontSize: 14, cursor: 'pointer' }}
                >
                  ← Back
                </button>
                <button
                  onClick={handleBook}
                  disabled={booking}
                  style={{ background: '#C9A84C', color: '#0D0D0D', border: 'none', padding: '12px 32px', borderRadius: 3, fontSize: 14, fontWeight: 600, cursor: 'pointer', opacity: booking ? 0.7 : 1 }}
                >
                  {booking ? 'Booking…' : 'Book'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right sidebar: selected seats + timer */}
        {(step === 'form' || selectedSeats.length > 0) && (
          <div
            style={{
              background: '#141412',
              border: '1px solid rgba(201,168,76,0.15)',
              borderRadius: 6,
              padding: '20px',
              position: 'sticky',
              top: 80,
            }}
          >
            <h3 style={{ color: '#C9A84C', fontSize: 13, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 14 }}>
              Selected Seats
            </h3>
            {selectedSeats.length === 0 ? (
              <p style={{ color: '#666260', fontSize: 13 }}>No seats selected. Click on a seat to make a reservation.</p>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {selectedSeats.map((s) => (
                  <li key={`${s.rowId}-${s.seat}`} style={{ color: '#F7F3EC', fontSize: 14, borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: 8 }}>
                    Row: <span style={{ color: '#C9A84C' }}>{s.rowName}</span>, Seat: <span style={{ color: '#C9A84C' }}>{s.seat}</span>
                  </li>
                ))}
              </ul>
            )}

            {secondsLeft !== null && secondsLeft > 0 && (
              <div style={{ marginTop: 16, padding: '10px 14px', background: 'rgba(201,168,76,0.08)', borderRadius: 3, border: '1px solid rgba(201,168,76,0.2)' }}>
                <p style={{ color: '#8B6E2F', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>Reserved for</p>
                <p style={{ color: '#C9A84C', fontSize: 24, fontFamily: 'monospace', fontWeight: 700 }}>{formatCountdown(secondsLeft)}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Seat({ num, unavailable, selected, onClick }: { num: number; unavailable: boolean; selected: boolean; onClick: () => void }) {
  const [hovered, setHovered] = useState(false);
  const bg = selected ? '#E8C97A' : unavailable ? '#2A2520' : hovered ? '#DDB95E' : '#C9A84C';
  const cursor = unavailable ? 'not-allowed' : 'pointer';
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      title={`Seat ${num}`}
      style={{
        width: 28,
        height: 28,
        background: bg,
        border: 'none',
        borderRadius: 3,
        cursor,
        fontSize: 10,
        color: unavailable ? '#555' : '#0D0D0D',
        fontWeight: 600,
        transition: 'background 0.15s',
        flexShrink: 0,
      }}
    >
      {num}
    </button>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div style={{ width: 16, height: 16, background: color, borderRadius: 2 }} />
      <span style={{ color: '#AAA09A', fontSize: 12 }}>{label}</span>
    </div>
  );
}
