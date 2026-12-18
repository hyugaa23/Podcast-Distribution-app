'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export function CompareClient() {
  const [shows, setShows] = useState(4);
  const [customDomains, setCustomDomains] = useState(true);

  const recommendedPlan: 'Starter' | 'Growth' | 'Enterprise' =
    shows <= 1 && !customDomains ? 'Starter' : shows <= 5 ? 'Growth' : 'Enterprise';

  const engineMonthly =
    recommendedPlan === 'Starter' ? 19 : recommendedPlan === 'Growth' ? 49 : 149;

  // Typical per-show / multi-show competitor costs when running N independent branded websites + custom domains
  const buzzsproutMonthly = shows * (24 + (customDomains ? 0 : 0)); // $24/mo per separate show workspace
  const transistorMonthly = shows <= 3 ? 49 : shows <= 10 ? 99 : 199 + Math.max(0, shows - 15) * 15;
  const externalWebHosting = customDomains ? shows * 12 : 0; // typical external custom website/CMS per show when only 1 basic template is included
  const legacyTotalMonthly = Math.max(buzzsproutMonthly, transistorMonthly + Math.round(externalWebHosting * 0.5));
  const annualSavings = Math.max(0, (legacyTotalMonthly - engineMonthly) * 12);

  return (
    <div style={{ display: 'grid', gap: 32 }}>
      {/* Interactive Multi-Show Cost & ROI Calculator */}
      <div
        style={{
          background: 'rgba(15, 23, 42, 0.85)',
          border: '1px solid rgba(56, 189, 248, 0.28)',
          borderRadius: 18,
          padding: '28px 24px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 28,
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'grid', gap: 16 }}>
          <div>
            <span
              style={{
                fontSize: '0.73rem',
                fontWeight: 800,
                letterSpacing: '0.08em',
                color: '#38bdf8',
                textTransform: 'uppercase',
              }}
            >
              Interactive Savings Calculator
            </span>
            <h2 style={{ margin: '6px 0 6px', fontSize: '1.35rem', color: '#ffffff' }}>
              How many podcast shows do you manage?
            </h2>
            <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.5 }}>
              Compare paying per-show hosting + separate custom website builders against one unified multi-domain engine.
            </p>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <label htmlFor="pe-show-slider" style={{ color: '#e2e8f0', fontWeight: 600, fontSize: '0.92rem' }}>
                Active Podcast Shows
              </label>
              <strong style={{ color: '#38bdf8', fontSize: '1.05rem' }}>
                {shows} {shows === 1 ? 'Show' : 'Shows'}
              </strong>
            </div>
            <input
              id="pe-show-slider"
              type="range"
              min={1}
              max={25}
              value={shows}
              onChange={(e) => setShows(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#38bdf8', cursor: 'pointer' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: '#64748b', marginTop: 4 }}>
              <span>1 Show</span>
              <span>5 Shows</span>
              <span>15 Shows</span>
              <span>25 Shows</span>
            </div>
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              color: '#cbd5e1',
              fontSize: '0.9rem',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={customDomains}
              onChange={(e) => setCustomDomains(e.target.checked)}
              style={{ accentColor: '#38bdf8', width: 16, height: 16 }}
            />
            Need dedicated custom domain + SSL website per show
          </label>
        </div>

        <div
          style={{
            background: '#090d16',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: 16,
            padding: 24,
            display: 'grid',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ color: '#94a3b8', fontSize: '0.88rem' }}>Typical Per-Show Stack</span>
            <span style={{ color: '#94a3b8', textDecoration: 'line-through', fontSize: '1.05rem', fontWeight: 600 }}>
              ${legacyTotalMonthly}/mo
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ color: '#f8fafc', fontWeight: 700, fontSize: '0.96rem' }}>
              Podcast Engine™ ({recommendedPlan})
            </span>
            <span style={{ color: '#38bdf8', fontSize: '1.65rem', fontWeight: 800 }}>
              ${engineMonthly}/mo
            </span>
          </div>

          <div
            style={{
              padding: '10px 14px',
              borderRadius: 10,
              background: 'rgba(34, 197, 94, 0.12)',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              color: '#86efac',
              fontSize: '0.9rem',
              fontWeight: 700,
              textAlign: 'center',
            }}
          >
            Estimated Savings: ${annualSavings.toLocaleString()}/year
          </div>

          <a
            href="/#get-started"
            data-open-trial="true"
            data-plan={recommendedPlan}
            style={{
              display: 'block',
              textAlign: 'center',
              padding: '13px 20px',
              borderRadius: 12,
              background: 'linear-gradient(135deg, #0ea5e9, #2563eb)',
              color: '#ffffff',
              fontWeight: 800,
              textDecoration: 'none',
              fontSize: '0.95rem',
            }}
          >
            Start 14-Day {recommendedPlan} Trial →
          </a>
        </div>
      </div>

      {/* Head-to-Head Matrix */}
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
          Feature-by-Feature Comparison
        </h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 680 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
              <th style={{ padding: '12px', color: '#94a3b8', fontSize: '0.8rem', textTransform: 'uppercase' }}>Feature</th>
              <th style={{ padding: '12px', color: '#38bdf8', fontSize: '0.85rem', fontWeight: 800 }}>Podcast Engine™</th>
              <th style={{ padding: '12px', color: '#94a3b8', fontSize: '0.8rem', textTransform: 'uppercase' }}>Transistor.fm</th>
              <th style={{ padding: '12px', color: '#94a3b8', fontSize: '0.8rem', textTransform: 'uppercase' }}>Buzzsprout</th>
              <th style={{ padding: '12px', color: '#94a3b8', fontSize: '0.8rem', textTransform: 'uppercase' }}>Captivate</th>
            </tr>
          </thead>
          <tbody>
            {[
              ['Multi-domain independent websites', '✓ Unlimited on Enterprise', 'Basic per-show site', '1 site per paid show', 'Basic site templates'],
              ['Built-in publication themes + CMS blog', '✓ 10 Themes + Full Blog', '3 basic templates', '1 mini-site', '3 templates'],
              ['Cross-site show syndication (canonical)', '✓ Native (0 duplicate audio)', '✕ Not supported', '✕ Not supported', '✕ Not supported'],
              ['30+ Directory readiness & status matrix', '✓ Built-in live matrix', 'Manual links', 'Directory list', 'Directory links'],
              ['Automated Caddy SSL on custom domains', '✓ Instant auto-TLS', '✓ Supported', 'Paid add-on / CNAME', '✓ Supported'],
              ['Platform cut on sponsorships / ads', '0% Revenue Cut', '0%', 'Dynamic ad share', '0%'],
            ].map(([feat, pe, tr, bz, cp]) => (
              <tr key={feat} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <td style={{ padding: '13px 12px', color: '#f1f5f9', fontWeight: 600, fontSize: '0.9rem' }}>{feat}</td>
                <td style={{ padding: '13px 12px', color: '#86efac', fontWeight: 700, fontSize: '0.9rem' }}>{pe}</td>
                <td style={{ padding: '13px 12px', color: '#94a3b8', fontSize: '0.88rem' }}>{tr}</td>
                <td style={{ padding: '13px 12px', color: '#94a3b8', fontSize: '0.88rem' }}>{bz}</td>
                <td style={{ padding: '13px 12px', color: '#94a3b8', fontSize: '0.88rem' }}>{cp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Migration Hook */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          padding: '22px 24px',
          borderRadius: 16,
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <div>
          <strong style={{ color: '#ffffff', fontSize: '1.05rem', display: 'block', marginBottom: 4 }}>
            Already hosting on Buzzsprout, Transistor, Anchor, or Libsyn?
          </strong>
          <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
            Test your existing RSS feed readiness right now before importing your back catalog in 1 click.
          </span>
        </div>
        <Link
          href="/rss-checker"
          style={{
            padding: '11px 18px',
            borderRadius: 10,
            border: '1px solid rgba(56, 189, 248, 0.35)',
            background: 'rgba(56, 189, 248, 0.1)',
            color: '#38bdf8',
            fontWeight: 700,
            fontSize: '0.9rem',
            textDecoration: 'none',
          }}
        >
          Check Existing RSS Feed →
        </Link>
      </div>
    </div>
  );
}
