'use client';
import { useEffect, useState, useMemo } from 'react';
import { useConcertStore } from '@/store/useConcertStore';
import { fetchConcerts } from '@/lib/api';
import { Concert, Show } from '@/lib/types';
import { formatDate, formatTime } from '@/lib/format';
import Link from 'next/link';

interface FlatShow {
  concert: Concert;
  show: Show;
}

export default function HomePage() {
  const { concerts, setConcerts } = useConcertStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [filterLocation, setFilterLocation] = useState('');
  const [filterArtist, setFilterArtist] = useState('');
  const [filterDate, setFilterDate] = useState('');

  useEffect(() => {
    if (concerts !== null) return;
    setLoading(true);
    fetchConcerts()
      .then(setConcerts)
      .catch(() => setError('Failed to load concerts. Please try again.'))
      .finally(() => setLoading(false));
  }, [concerts, setConcerts]);

  const allShows: FlatShow[] = useMemo(() => {
    if (!concerts) return [];
    return concerts.flatMap((c) => c.shows.map((s) => ({ concert: c, show: s })));
  }, [concerts]);

  const locations = useMemo(() => {
    const set = new Set(allShows.map((s) => s.concert.location.name));
    return Array.from(set).sort();
  }, [allShows]);

  const artists = useMemo(() => {
    const set = new Set(allShows.map((s) => s.concert.artist));
    return Array.from(set).sort();
  }, [allShows]);

  const filteredShows = useMemo(() => {
    return allShows.filter(({ concert, show }) => {
      if (filterLocation && concert.location.name !== filterLocation) return false;
      if (filterArtist && concert.artist !== filterArtist) return false;
      if (filterDate) {
        const showDate = show.start.slice(0, 10);
        if (showDate !== filterDate) return false;
      }
      return true;
    });
  }, [allShows, filterLocation, filterArtist, filterDate]);

  const isFiltered = filterLocation || filterArtist || filterDate;

  const clearFilters = () => {
    setFilterLocation('');
    setFilterArtist('');
    setFilterDate('');
  };

  const inputStyle: React.CSSProperties = {
    background: '#1A1A1A',
    border: '1px solid rgba(201,168,76,0.25)',
    color: '#F7F3EC',
    padding: '9px 14px',
    borderRadius: 3,
    fontSize: 14,
    width: '100%',
    cursor: 'pointer',
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div style={{ marginBottom: 40 }}>
        <p style={{ color: '#C9A84C', fontSize: 12, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8 }}>
          Discover
        </p>
        <h1
          className="font-display"
          style={{ fontSize: 'clamp(28px, 5vw, 48px)', fontWeight: 700, color: '#F7F3EC', lineHeight: 1.2 }}
        >
          Checkout these amazing<br />
          <span style={{ color: '#C9A84C' }}>concerts in Graz.</span>
        </h1>
      </div>

      <div
        style={{
          background: '#141412',
          border: '1px solid rgba(201,168,76,0.15)',
          borderRadius: 6,
          padding: '20px 24px',
          marginBottom: 36,
          display: 'flex',
          gap: 16,
          flexWrap: 'wrap',
          alignItems: 'flex-end',
        }}
      >
        <div style={{ flex: '1 1 180px', minWidth: 0 }}>
          <label htmlFor="loc-filter" style={{ display: 'block', color: '#8B6E2F', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>
            Location
          </label>
          <select id="loc-filter" value={filterLocation} onChange={(e) => setFilterLocation(e.target.value)} style={inputStyle}>
            <option value="">All Locations</option>
            {locations.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
        <div style={{ flex: '1 1 180px', minWidth: 0 }}>
          <label htmlFor="artist-filter" style={{ display: 'block', color: '#8B6E2F', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>
            Artist
          </label>
          <select id="artist-filter" value={filterArtist} onChange={(e) => setFilterArtist(e.target.value)} style={inputStyle}>
            <option value="">All Artists</option>
            {artists.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        <div style={{ flex: '1 1 180px', minWidth: 0 }}>
          <label htmlFor="date-filter" style={{ display: 'block', color: '#8B6E2F', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>
            Date
          </label>
          <input
            id="date-filter"
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            style={{ ...inputStyle, colorScheme: 'dark' }}
          />
        </div>
        {isFiltered && (
          <button
            onClick={clearFilters}
            style={{
              background: 'transparent',
              border: '1px solid #3A3632',
              color: '#666260',
              padding: '9px 20px',
              borderRadius: 3,
              fontSize: 13,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            Clear filters
          </button>
        )}
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#666260' }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>♪</div>
          <p>Loading concerts…</p>
        </div>
      )}
      {error && <p style={{ color: '#E57373', textAlign: 'center', padding: '40px 0' }}>{error}</p>}
      {!loading && !error && filteredShows.length === 0 && concerts !== null && (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#666260' }}>
          <p style={{ fontSize: 16 }}>No shows are matching the current filter criteria.</p>
        </div>
      )}

      {!loading && !error && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 20,
          }}
        >
          {filteredShows.map(({ concert, show }) => (
            <ShowCard key={`${concert.id}-${show.id}`} concert={concert} show={show} />
          ))}
        </div>
      )}
    </div>
  );
}

function ShowCard({ concert, show }: { concert: Concert; show: Show }) {
  const [hovered, setHovered] = useState(false);

  return (
    <Link
      href={`/concerts/${concert.id}/shows/${show.id}`}
      style={{ textDecoration: 'none' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        style={{
          background: hovered ? '#1F1D18' : '#161410',
          border: `1px solid ${hovered ? 'rgba(201,168,76,0.5)' : 'rgba(201,168,76,0.15)'}`,
          borderRadius: 6,
          padding: '22px 20px',
          cursor: 'pointer',
          transition: 'all 0.2s',
          transform: hovered ? 'translateY(-2px)' : 'none',
          height: '100%',
        }}
      >
        <div style={{ marginBottom: 14 }}>
          <span
            style={{
              background: 'rgba(201,168,76,0.1)',
              color: '#C9A84C',
              fontSize: 12,
              padding: '3px 10px',
              borderRadius: 2,
              fontWeight: 500,
            }}
          >
            {formatDate(show.start)}
          </span>
        </div>

        <h3
          className="font-display"
          style={{ fontSize: 22, fontWeight: 700, color: '#F7F3EC', marginBottom: 8, lineHeight: 1.2 }}
        >
          {concert.artist}
        </h3>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14 }}>
          <span style={{ color: '#C9A84C', fontSize: 14 }}>◈</span>
          <span style={{ color: '#AAA09A', fontSize: 14 }}>{concert.location.name}</span>
        </div>

        <div
          style={{
            borderTop: '1px solid rgba(201,168,76,0.1)',
            paddingTop: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ color: '#666260', fontSize: 13 }}>
            {formatTime(show.start)} – {formatTime(show.end)}
          </span>
          <span style={{ color: hovered ? '#C9A84C' : '#3A3632', fontSize: 18, transition: 'color 0.2s' }}>→</span>
        </div>
      </div>
    </Link>
  );
}
