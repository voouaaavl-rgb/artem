'use client';
import Link from 'next/link';

export default function Header() {
  return (
    <header
      style={{
        background: 'linear-gradient(90deg, #0D0D0D 0%, #1A1710 100%)',
        borderBottom: '1px solid rgba(201,168,76,0.25)',
      }}
      className="sticky top-0 z-50"
    >
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div
            style={{
              width: 36,
              height: 36,
              background: 'linear-gradient(135deg, #C9A84C, #8B6E2F)',
              borderRadius: 4,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span style={{ color: '#0D0D0D', fontWeight: 900, fontSize: 16, fontFamily: 'serif' }}>♪</span>
          </div>
          <span
            className="font-display text-xl font-bold tracking-wide"
            style={{ color: '#C9A84C', letterSpacing: '0.04em' }}
          >
            EuroSkills Concerts
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <span style={{ color: '#666260', fontSize: 13 }}>Already booked?</span>
          <Link
            href="/tickets"
            style={{
              background: 'transparent',
              border: '1px solid #C9A84C',
              color: '#C9A84C',
              padding: '7px 18px',
              borderRadius: 3,
              fontSize: 13,
              fontWeight: 500,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              transition: 'all 0.2s',
              textDecoration: 'none',
              display: 'inline-block',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.background = '#C9A84C';
              (e.currentTarget as HTMLAnchorElement).style.color = '#0D0D0D';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.background = 'transparent';
              (e.currentTarget as HTMLAnchorElement).style.color = '#C9A84C';
            }}
          >
            Get Tickets
          </Link>
        </div>
      </div>
    </header>
  );
}
