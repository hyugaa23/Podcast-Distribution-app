import type { Metadata } from 'next';
import Link from 'next/link';
import { getSite } from '@/lib/api';
import { applyTemplate, pageMetadata } from '@/lib/seo';
import { PageShell } from '@/components/Listing';
import { TrackMarker } from '@/components/TrackMarker';

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return pageMetadata(site, {
    title: applyTemplate(site, 'Podcast Hosting & Distribution for Agencies & Networks'),
    description:
      'Launch custom-domain client podcast websites with 10 instant themes, automated SSL, and centralized 30+ directory distribution from one dashboard.',
    path: '/for-agencies',
  });
}

const PILLARS = [
  {
    badge: 'MULTI-TENANT ENGINE',
    title: 'One Dashboard, Unlimited Client Domains',
    desc: 'Connect custom domains for every client show with automated TLS/SSL provisioning. Switch between 10 publication-grade themes in one click without touching code.',
  },
  {
    badge: 'CENTRALIZED SYNDICATION',
    title: '30+ Directory Readiness & Live Tracking',
    desc: 'Track Spotify, Apple Podcasts, YouTube Music, Amazon Music, iHeartRadio, and Podcast Index statuses across your entire client roster from a single matrix.',
  },
  {
    badge: 'AGENCY MARGINS',
    title: '0% Revenue Cut + Role-Based Client Access',
    desc: 'Keep 100% of your retainer and sponsorship revenue. Assign Tenant Admin, Editor, or Viewer roles so clients can review analytics without breaking RSS settings.',
  },
];

const COMPARISON = [
  { feature: 'Custom domain + automated SSL per show', legacy: '$15–$29/mo extra per show', engine: 'Included' },
  { feature: '10 dedicated podcast website themes', legacy: 'Custom WordPress build required', engine: 'Instant 1-click switch' },
  { feature: 'Cross-site show syndication (no duplicate uploads)', legacy: 'Manual re-uploading', engine: 'Built-in canonical sync' },
  { feature: '30+ directory status & RSS health monitoring', legacy: 'Spreadsheets & manual checks', engine: 'Centralized dashboard' },
  { feature: 'Platform cut on sponsorships / ad revenue', legacy: 'Up to 5–15%', engine: '0% forever' },
];

export default async function ForAgenciesPage() {
  await getSite();

  return (
    <PageShell
      eyebrow="For Agencies & Podcast Networks"
      title="Built for Podcast Agencies, Studios & Media Networks"
      lead="Stop juggling separate hosting logins and fragile WordPress plugins for every client. Run 5 to 50+ branded podcast websites and RSS feeds from a single multi-tenant engine."
    >
      <TrackMarker />
      <div style={{ display: 'grid', gap: 36, width: '100%' }}>
        {/* Top Hero CTAs */}
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
          <a
            href="/#get-started"
            data-open-trial="true"
            data-plan="Enterprise"
            style={{
              padding: '14px 24px',
              borderRadius: 12,
              background: 'linear-gradient(135deg, #0ea5e9, #2563eb)',
              color: '#ffffff',
              fontWeight: 800,
              fontSize: '0.96rem',
              textDecoration: 'none',
            }}
          >
            Start 14-Day Agency Trial ($0 Today) →
          </a>
          <Link
            href="/rss-checker"
            style={{
              padding: '14px 20px',
              borderRadius: 12,
              border: '1px solid rgba(56, 189, 248, 0.3)',
              background: 'rgba(56, 189, 248, 0.08)',
              color: '#38bdf8',
              fontWeight: 700,
              fontSize: '0.94rem',
              textDecoration: 'none',
            }}
          >
            Audit a Client RSS Feed Free
          </Link>
        </div>

        {/* 3 Core Pillars */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 20,
          }}
        >
          {PILLARS.map((p) => (
            <div
              key={p.title}
              style={{
                background: 'rgba(15, 23, 42, 0.85)',
                border: '1px solid rgba(255, 255, 255, 0.09)',
                borderRadius: 18,
                padding: 24,
                display: 'grid',
                gap: 10,
                alignContent: 'start',
              }}
            >
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  color: '#38bdf8',
                }}
              >
                {p.badge}
              </span>
              <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#ffffff', lineHeight: 1.35 }}>
                {p.title}
              </h2>
              <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.92rem', lineHeight: 1.6 }}>
                {p.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Comparison Table */}
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(255, 255, 255, 0.09)',
            borderRadius: 18,
            padding: 24,
            overflowX: 'auto',
          }}
        >
          <h2 style={{ margin: '0 0 16px', fontSize: '1.25rem', color: '#ffffff' }}>
            Why Agencies Consolidate onto Podcast Engine™
          </h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 560 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                <th style={{ padding: '10px 12px', color: '#94a3b8', fontSize: '0.82rem', textTransform: 'uppercase' }}>
                  Capability
                </th>
                <th style={{ padding: '10px 12px', color: '#94a3b8', fontSize: '0.82rem', textTransform: 'uppercase' }}>
                  Legacy Per-Show Hosts
                </th>
                <th style={{ padding: '10px 12px', color: '#38bdf8', fontSize: '0.82rem', textTransform: 'uppercase' }}>
                  Podcast Engine™
                </th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map((row) => (
                <tr key={row.feature} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <td style={{ padding: '13px 12px', color: '#f1f5f9', fontWeight: 600, fontSize: '0.92rem' }}>
                    {row.feature}
                  </td>
                  <td style={{ padding: '13px 12px', color: '#94a3b8', fontSize: '0.9rem' }}>
                    {row.legacy}
                  </td>
                  <td style={{ padding: '13px 12px', color: '#86efac', fontWeight: 700, fontSize: '0.9rem' }}>
                    ✓ {row.engine}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Bottom CTA */}
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.16), rgba(37, 99, 235, 0.12))',
            border: '1px solid rgba(56, 189, 248, 0.35)',
            borderRadius: 18,
            padding: '28px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ maxWidth: 620 }}>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.28rem', color: '#ffffff' }}>
              Launch your next client show in under 5 minutes
            </h2>
            <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.93rem', lineHeight: 1.55 }}>
              Start with Growth ($49/mo for up to 5 shows) or Enterprise ($149/mo for unlimited shows &amp; dedicated SLA). 14-day free trial included.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <a
              href="/#get-started"
              data-open-trial="true"
              data-plan="Growth"
              style={{
                padding: '12px 18px',
                borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#f8fafc',
                fontWeight: 700,
                textDecoration: 'none',
                fontSize: '0.9rem',
              }}
            >
              Try Growth ($49/mo)
            </a>
            <a
              href="/#get-started"
              data-open-trial="true"
              data-plan="Enterprise"
              style={{
                padding: '12px 20px',
                borderRadius: 12,
                background: '#38bdf8',
                color: '#080c16',
                fontWeight: 800,
                textDecoration: 'none',
                fontSize: '0.9rem',
              }}
            >
              Try Enterprise ($149/mo) →
            </a>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
