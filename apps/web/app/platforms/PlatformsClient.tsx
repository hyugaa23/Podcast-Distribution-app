'use client';
import { useMemo, useState } from 'react';

export interface PublicPlatform {
  id: number;
  key: string;
  name: string;
  website_url: string;
  submit_url: string;
  icon: string;
  color: string;
  submission_type: string;
  auto_discovery: boolean;
  is_default: boolean;
  live_count: number;
}

const BRAND_COLORS: Record<string, string> = {
  spotify: '#1DB954',
  apple: '#9333EA',
  'apple-podcasts': '#9333EA',
  amazon: '#00A8E1',
  'amazon-music': '#00A8E1',
  audible: '#F7991C',
  youtube: '#FF0000',
  tunein: '#14D8CC',
  deezer: '#A238FF',
  pandora: '#224099',
  'pocket-casts': '#F43E37',
  pocketcasts: '#F43E37',
  castbox: '#F55B23',
  'player-fm': '#E74C3C',
  playerfm: '#E74C3C',
  'podcast-addict': '#F4842D',
  'podcast-republic': '#3B82F6',
  'podcast-guru': '#6366F1',
  overcast: '#FC7E0F',
  castro: '#00B265',
  podchaser: '#2E6DF6',
  podlp: '#0EA5E9',
  podurama: '#7C3AED',
  parasocial: '#EC4899',
  podfollow: '#06B6D4',
  podnews: '#D97706',
  rephonic: '#4F46E5',
  spreaker: '#F5C400',
  stitcher: '#EC4899',
  hubhopper: '#6366F1',
  substack: '#FF6719',
  rsscom: '#F97316',
  'rss-com': '#F97316',
  audiomack: '#FFA200',
  mixcloud: '#5000FF',
  'internet-archive': '#334155',
};

function getHostname(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
}

function BrandGlyph({ pl }: { pl: PublicPlatform }) {
  const k = pl.key.toLowerCase();
  const n = pl.name.toLowerCase();
  const [imgErr, setImgErr] = useState(false);

  if (k.includes('spotify') || n === 'spotify') {
    return (
      <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
        <circle cx="12" cy="12" r="11" fill="#1DB954" />
        <path d="M16.8 15.3c-.2.3-.5.4-.8.2-2.3-1.4-5.2-1.7-8.6-.9-.3.1-.7-.1-.8-.5-.1-.4.1-.7.5-.8 3.8-.9 7-.5 9.5 1.1.3.2.4.6.2.9zm1.1-2.5c-.3.4-.8.5-1.1.3-2.6-1.6-6.6-2.1-9.7-1.1-.4.1-.9-.1-1-.5-.1-.4.1-.9.5-1 3.6-1.1 8-.6 11 1.2.4.3.5.8.3 1.1zm.1-2.6c-3.1-1.9-8.3-2-11.4-1.1-.5.1-1.1-.2-1.2-.7-.1-.5.2-1.1.7-1.2 3.6-1.1 9.3-.9 13 1.3.5.3.6.9.3 1.4-.3.5-.9.6-1.4.3z" fill="#fff" />
      </svg>
    );
  }

  if (k.includes('apple') || n.includes('apple')) {
    return (
      <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
        <rect width="24" height="24" rx="6" fill="#8B3DFF" />
        <path d="M12 4.5a7.5 7.5 0 0 0-7.5 7.5c0 3.2 2 6 4.8 7v-2.1c-1.7-.9-2.8-2.6-2.8-4.9a5.5 5.5 0 1 1 11 0c0 2.3-1.1 4-2.8 4.9V19c2.8-1 4.8-3.8 4.8-7a7.5 7.5 0 0 0-7.5-7.5z" fill="#fff" />
        <circle cx="12" cy="12" r="1.6" fill="#fff" />
        <rect x="11.2" y="13.5" width="1.6" height="6.2" rx="0.8" fill="#fff" />
      </svg>
    );
  }

  if (k.includes('youtube') || n.includes('youtube')) {
    return (
      <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
        <rect x="1" y="4" width="22" height="16" rx="4.5" fill="#FF0000" />
        <polygon points="10,8.5 16.5,12 10,15.5" fill="#fff" />
      </svg>
    );
  }

  if (k.includes('pocket') || n.includes('pocket')) {
    return (
      <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
        <circle cx="12" cy="12" r="11" fill="#F43E37" />
        <path d="M12 16a4 4 0 1 1 0-8v2a2 2 0 1 0 0 4v2z" fill="#fff" />
        <path d="M12 19a7 7 0 1 1 0-14v2.2a4.8 4.8 0 1 0 0 9.6V19z" fill="#fff" opacity="0.85" />
      </svg>
    );
  }

  if (k.includes('overcast') || n === 'overcast') {
    return (
      <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
        <rect width="24" height="24" rx="6" fill="#FC7E0F" />
        <circle cx="12" cy="12" r="2.2" fill="#fff" />
        <path d="M12 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zm0 9a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" fill="#fff" />
      </svg>
    );
  }

  if (k.includes('substack') || n === 'substack') {
    return (
      <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
        <rect width="24" height="24" rx="6" fill="#FF6719" />
        <path d="M6 6h12v2H6V6zm0 4h12v2H6v-2zm0 4h12v6l-6-3.2L6 20v-6z" fill="#fff" />
      </svg>
    );
  }

  const host = getHostname(pl.website_url || pl.submit_url);
  if (host && !imgErr) {
    return (
      <span
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          background: '#ffffff',
          border: '1px solid #334155',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          flexShrink: 0,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`}
          alt={`${pl.name} icon`}
          width={22}
          height={22}
          style={{ objectFit: 'contain' }}
          onError={() => setImgErr(true)}
        />
      </span>
    );
  }

  const accent = BRAND_COLORS[k] || pl.color || '#2563eb';
  return (
    <span
      style={{
        width: 32,
        height: 32,
        borderRadius: 8,
        background: accent,
        color: '#ffffff',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 800,
        fontSize: 14,
        flexShrink: 0,
      }}
    >
      {pl.name.slice(0, 1).toUpperCase()}
    </span>
  );
}

export default function PlatformsClient({ initialPlatforms }: { initialPlatforms: PublicPlatform[] }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'auto' | 'manual'>('all');

  // Show only live distributed directories as requested
  const liveOnly = useMemo(
    () => initialPlatforms.filter((p) => p.live_count > 0),
    [initialPlatforms],
  );

  const counts = useMemo(() => {
    const auto = liveOnly.filter((p) => p.auto_discovery).length;
    const manual = liveOnly.filter((p) => !p.auto_discovery).length;
    return { total: liveOnly.length, auto, manual };
  }, [liveOnly]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return liveOnly.filter((p) => {
      if (filter === 'auto' && !p.auto_discovery) return false;
      if (filter === 'manual' && p.auto_discovery) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.key.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [liveOnly, query, filter]);

  return (
    <div style={{ background: '#060b14', color: '#f8fafc', minHeight: '75vh', padding: '48px 24px 72px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <span
            style={{
              display: 'inline-block',
              padding: '5px 14px',
              borderRadius: 999,
              background: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.35)',
              color: '#34d399',
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              marginBottom: 14,
            }}
          >
            Live Distribution Network
          </span>
          <h1 style={{ fontSize: 'clamp(1.9rem, 3.4vw, 2.8rem)', fontWeight: 800, margin: '0 0 12px', letterSpacing: '-0.02em' }}>
            {counts.total} Live Podcast Distribution Sites
          </h1>
          <p style={{ color: '#94a3b8', maxWidth: 680, margin: '0 auto', fontSize: 16, lineHeight: 1.6 }}>
            Directories and listening platforms where our podcasts are actively published and live right now.
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 26,
            background: '#0d1526',
            border: '1px solid #1e293b',
            borderRadius: 14,
            padding: 14,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {[
              { id: 'all', label: `All Live (${counts.total})` },
              { id: 'manual', label: `Direct Submit (${counts.manual})` },
              { id: 'auto', label: `Auto-Sync (${counts.auto})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as typeof filter)}
                style={{
                  padding: '8px 14px',
                  borderRadius: 8,
                  border: filter === tab.id ? '1px solid #3b82f6' : '1px solid #1e293b',
                  background: filter === tab.id ? '#2563eb' : '#111827',
                  color: '#f8fafc',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search live site (e.g. Spotify, Apple, Castbox)..."
            style={{
              minWidth: 260,
              flex: '1 1 260px',
              maxWidth: 340,
              padding: '9px 14px',
              borderRadius: 8,
              border: '1px solid #334155',
              background: '#060b14',
              color: '#f8fafc',
              fontSize: 14,
            }}
          />
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
            gap: 14,
          }}
        >
          {filtered.map((pl) => {
            const href = pl.website_url || pl.submit_url || '#';
            return (
              <div
                key={pl.id}
                style={{
                  background: '#0d1526',
                  border: '1px solid #1e293b',
                  borderRadius: 12,
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <BrandGlyph pl={pl} />
                      <strong style={{ fontSize: 15, color: '#f8fafc' }}>{pl.name}</strong>
                    </div>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: 999,
                        background: 'rgba(16, 185, 129, 0.16)',
                        color: '#34d399',
                        border: '1px solid rgba(16, 185, 129, 0.35)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      Live
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: 11.5, color: '#94a3b8' }}>
                    <span style={{ background: '#111827', border: '1px solid #1e293b', padding: '2px 7px', borderRadius: 6 }}>
                      {pl.auto_discovery ? 'Auto-Sync' : (pl.submission_type || 'RSS Submit')}
                    </span>
                    <span style={{ background: '#111827', border: '1px solid #1e293b', padding: '2px 7px', borderRadius: 6, color: '#cbd5e1' }}>
                      {pl.live_count} {pl.live_count === 1 ? 'Show' : 'Shows'}
                    </span>
                  </div>
                </div>

                {href !== '#' && (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontSize: 12.5,
                      fontWeight: 600,
                      color: '#60a5fa',
                      textDecoration: 'none',
                    }}
                  >
                    Visit Directory →
                  </a>
                )}
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: 48, color: '#94a3b8' }}>
            No matching live directories found for &ldquo;{query}&rdquo;.
          </div>
        )}
      </div>
    </div>
  );
}
