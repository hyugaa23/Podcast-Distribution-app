'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { RssCheckResult } from '@/app/api/rss-check/route';

const EXAMPLE_FEED =
  'https://podcastdistribution.net/podcast/best-remodeling-company-new-braunfels-2026/feed.xml';

export function RssCheckerClient() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RssCheckResult | null>(null);
  const [copiedBadge, setCopiedBadge] = useState(false);
  const [artBroken, setArtBroken] = useState(false);

  async function runCheck(targetUrl: string) {
    const trimmed = targetUrl.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    setArtBroken(false);

    try {
      const res = await fetch('/api/rss-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmed }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setResult(null);
        setError(payload?.error || 'Could not validate this RSS feed.');
        return;
      }
      const checkData = payload.data as RssCheckResult;
      setResult(checkData);
      if (typeof window !== 'undefined') {
        const w = window as unknown as { dataLayer?: Record<string, unknown>[] };
        w.dataLayer = w.dataLayer || [];
        w.dataLayer.push({
          event: 'pe_rss_check_completed',
          score: checkData.score,
          episode_count: checkData.show.episode_count,
        });
      }
    } catch {
      setResult(null);
      setError('Network error while checking feed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    runCheck(url);
  }

  function handleUseExample() {
    setUrl(EXAMPLE_FEED);
    runCheck(EXAMPLE_FEED);
  }

  const scoreColor =
    !result ? '#38bdf8' : result.score >= 85 ? '#22c55e' : result.score >= 60 ? '#f59e0b' : '#ef4444';

  return (
    <div style={{ display: 'grid', gap: 28 }}>
      {/* Input Card */}
      <div
        style={{
          background: 'rgba(15, 23, 42, 0.85)',
          border: '1px solid rgba(255, 255, 255, 0.09)',
          borderRadius: 18,
          padding: '28px 24px',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.35)',
        }}
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <input
            type="url"
            required
            aria-label="Podcast RSS feed URL"
            placeholder="https://yourshow.com/feed.xml"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            style={{
              flex: '1 1 320px',
              padding: '14px 16px',
              borderRadius: 12,
              border: '1px solid rgba(148, 163, 184, 0.25)',
              background: '#090d16',
              color: '#f8fafc',
              fontSize: '0.96rem',
              outline: 'none',
            }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '14px 24px',
              borderRadius: 12,
              border: 0,
              background: 'linear-gradient(135deg, #0ea5e9, #2563eb)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.95rem',
              cursor: loading ? 'wait' : 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {loading ? 'Validating Feed…' : 'Check RSS Health →'}
          </button>
        </form>

        <div
          style={{
            marginTop: 14,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            fontSize: '0.84rem',
            color: '#94a3b8',
          }}
        >
          <span>Checks Apple Podcasts, Spotify, YouTube Music, Amazon Music &amp; Podcast Index tags.</span>
          <button
            type="button"
            onClick={handleUseExample}
            disabled={loading}
            style={{
              background: 'rgba(56, 189, 248, 0.1)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              color: '#38bdf8',
              borderRadius: 999,
              padding: '5px 12px',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Try with Live Demo Feed
          </button>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              marginTop: 16,
              padding: '12px 16px',
              borderRadius: 10,
              background: 'rgba(239, 68, 68, 0.14)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              color: '#fca5a5',
              fontSize: '0.9rem',
            }}
          >
            {error}
          </div>
        )}
      </div>

      {/* Results */}
      {result && (
        <div style={{ display: 'grid', gap: 22 }}>
          {/* Score & Show Summary */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 20,
              background: 'rgba(15, 23, 42, 0.85)',
              border: '1px solid rgba(255, 255, 255, 0.09)',
              borderRadius: 18,
              padding: 24,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              {result.show.artwork && !artBroken ? (
                <img
                  src={result.show.artwork}
                  alt={result.show.title || 'Podcast artwork'}
                  onError={() => setArtBroken(true)}
                  style={{
                    width: 84,
                    height: 84,
                    borderRadius: 14,
                    objectFit: 'cover',
                    background: 'linear-gradient(135deg, #1e3a8a, #0f172a)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    flexShrink: 0,
                  }}
                />
              ) : (
                <div
                  style={{
                    width: 84,
                    height: 84,
                    borderRadius: 14,
                    background: 'linear-gradient(135deg, #0ea5e9, #1e3a8a)',
                    display: 'grid',
                    placeItems: 'center',
                    color: '#ffffff',
                    fontWeight: 800,
                    fontSize: '1.6rem',
                    flexShrink: 0,
                  }}
                >
                  {(result.show.title || 'P').slice(0, 1).toUpperCase()}
                </div>
              )}
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#38bdf8', fontWeight: 700 }}>
                  {result.show.category || 'Podcast Feed'} · {result.show.episode_count} Episodes
                </div>
                <h2 style={{ margin: '4px 0 6px', fontSize: '1.25rem', color: '#ffffff', lineHeight: 1.3 }}>
                  {result.show.title || 'Untitled Show'}
                </h2>
                <p style={{ margin: 0, fontSize: '0.86rem', color: '#94a3b8' }}>
                  {result.show.author ? `By ${result.show.author}` : 'No <itunes:author>'} · {result.show.language || 'No language'}
                </p>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'flex-end',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <span style={{ fontSize: '2.5rem', fontWeight: 800, color: scoreColor, lineHeight: 1 }}>
                  {result.score}
                </span>
                <span style={{ fontSize: '0.95rem', color: '#94a3b8' }}>/ 100 Readiness</span>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                {(
                  [
                    ['Spotify', result.directories.spotify],
                    ['Apple Podcasts', result.directories.apple],
                    ['YouTube', result.directories.youtube],
                    ['Amazon', result.directories.amazon],
                    ['Podcast Index', result.directories.podcast_index],
                  ] as const
                ).map(([name, ok]) => (
                  <span
                    key={name}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      background: ok ? 'rgba(34, 197, 94, 0.14)' : 'rgba(239, 68, 68, 0.12)',
                      border: `1px solid ${ok ? 'rgba(34, 197, 94, 0.35)' : 'rgba(239, 68, 68, 0.3)'}`,
                      color: ok ? '#86efac' : '#fca5a5',
                    }}
                  >
                    {ok ? '✓' : '✕'} {name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Detailed Checks */}
          <div
            style={{
              background: 'rgba(15, 23, 42, 0.85)',
              border: '1px solid rgba(255, 255, 255, 0.09)',
              borderRadius: 18,
              padding: 24,
              display: 'grid',
              gap: 12,
            }}
          >
            <h3 style={{ margin: '0 0 4px', fontSize: '1.05rem', color: '#f8fafc' }}>
              Detailed RSS 2.0 Audit
            </h3>
            {result.checks.map((c) => {
              const badgeColor =
                c.status === 'pass' ? '#22c55e' : c.status === 'warn' ? '#f59e0b' : '#ef4444';
              const badgeBg =
                c.status === 'pass'
                  ? 'rgba(34, 197, 94, 0.14)'
                  : c.status === 'warn'
                    ? 'rgba(245, 158, 11, 0.14)'
                    : 'rgba(239, 68, 68, 0.14)';
              return (
                <div
                  key={c.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 16,
                    padding: '12px 14px',
                    borderRadius: 12,
                    background: '#090d16',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, color: '#f1f5f9', fontSize: '0.94rem' }}>{c.label}</div>
                    <div style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: 3, lineHeight: 1.5 }}>
                      {c.detail}
                    </div>
                  </div>
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      background: badgeBg,
                      color: badgeColor,
                      flexShrink: 0,
                    }}
                  >
                    {c.status}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Embeddable Backlink Badge for Passing Feeds */}
          {result.score >= 70 && (
            <div
              style={{
                background: 'rgba(15, 23, 42, 0.85)',
                border: '1px solid rgba(34, 197, 94, 0.25)',
                borderRadius: 18,
                padding: '20px 24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ maxWidth: 560 }}>
                <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#86efac', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  Verified Show Badge
                </div>
                <strong style={{ color: '#f8fafc', fontSize: '1rem', display: 'block', margin: '3px 0' }}>
                  Share your {result.score}/100 RSS Readiness score on your website
                </strong>
                <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
                  Embed a lightweight verification badge showing listeners &amp; sponsors your feed meets Apple &amp; Spotify standards.
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const snippet = `<a href="https://podcastdistribution.net/rss-checker?utm_source=rss_badge&utm_medium=embed" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:#0f172a;color:#38bdf8;font:600 12px/1 system-ui,sans-serif;text-decoration:none;border:1px solid rgba(56,189,248,.35)">✓ RSS ${result.score}/100 Verified by Podcast Engine™</a>`;
                  navigator.clipboard?.writeText(snippet);
                  setCopiedBadge(true);
                  setTimeout(() => setCopiedBadge(false), 2200);
                }}
                style={{
                  padding: '10px 16px',
                  borderRadius: 10,
                  border: '1px solid rgba(34, 197, 94, 0.4)',
                  background: 'rgba(34, 197, 94, 0.14)',
                  color: '#86efac',
                  fontWeight: 700,
                  fontSize: '0.86rem',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {copiedBadge ? '✓ Embed HTML Copied!' : 'Copy Verified Badge HTML'}
              </button>
            </div>
          )}

          {/* GTM Conversion Banner */}
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.16), rgba(37, 99, 235, 0.12))',
              border: '1px solid rgba(56, 189, 248, 0.35)',
              borderRadius: 18,
              padding: '26px 24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 20,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ maxWidth: 620 }}>
              <h3 style={{ margin: '0 0 6px', fontSize: '1.2rem', color: '#ffffff' }}>
                Ready to distribute to 30+ platforms without manual RSS headaches?
              </h3>
              <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.92rem', lineHeight: 1.55 }}>
                Import this feed into Podcast Engine™ in one click. Get automated RSS 2.0 compliance, custom domain SSL, and centralized distribution tracking.
              </p>
            </div>
            <Link
              href="/#get-started"
              data-open-trial="true"
              data-plan="Growth"
              style={{
                padding: '13px 22px',
                borderRadius: 12,
                background: '#38bdf8',
                color: '#080c16',
                fontWeight: 800,
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                fontSize: '0.95rem',
              }}
            >
              Start 14-Day Free Trial →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
