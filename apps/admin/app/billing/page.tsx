'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { Badge, Button, Card, PageHeader } from '@/components/ui';

interface PlanInfo {
  tier: 'Starter' | 'Growth' | 'Enterprise';
  price: string;
  period: string;
  status: 'ACTIVE' | 'TRIALING' | 'CANCELLED';
  currentPeriodEnd: string;
  features: string[];
}

export default function BillingPage() {
  const { user, tenants, scopeTenantId } = useAuth();
  const [selectedTier, setSelectedTier] = useState<'Starter' | 'Growth' | 'Enterprise'>('Growth');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const myTenant = tenants.find((t) => t.id === (scopeTenantId ?? user?.tenant_id));

  const planInfo: PlanInfo = {
    tier: 'Growth',
    price: '$49',
    period: 'month',
    status: 'ACTIVE',
    currentPeriodEnd: new Date(Date.now() + 24 * 3600 * 1000 * 25).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    features: [
      'Up to 5 active shows & podcasts',
      'Syndication across 10+ major directories',
      'Automated RSS Health validation & feed sync',
      'Custom domain support with automated SSL',
      'IAB-compliant listener analytics & geolocations',
      'Priority creator support',
    ],
  };

  const TIERS = [
    {
      name: 'Starter' as const,
      price: '$19',
      period: '/mo',
      desc: 'Ideal for independent creators & single shows',
      limits: '1 Show · Basic Analytics',
      checkoutUrl: 'https://checkout.dodopayments.com/buy/pdt_0NrDQg6KvGSVuaZBRcRog',
    },
    {
      name: 'Growth' as const,
      price: '$49',
      period: '/mo',
      desc: 'For professional podcasters & growing networks',
      limits: 'Up to 5 Shows · Custom Domain · IAB Stats',
      isCurrent: true,
      checkoutUrl: 'https://checkout.dodopayments.com/buy/pdt_0NrDQm1j9QWJOVAStG76Q',
    },
    {
      name: 'Enterprise' as const,
      price: '$149',
      period: '/mo',
      desc: 'For media studios, PR agencies & high-volume networks',
      limits: 'Unlimited Shows · Dedicated SLA & SSL',
      checkoutUrl: 'https://checkout.dodopayments.com/buy/pdt_0NrDQm4y7UJ6a18mhE4k0',
    },
  ];

  return (
    <>
      <PageHeader
        title="Billing & Subscription"
        subtitle="Manage your Podcast Engine plan, payment methods, and billing portal"
        actions={
          <a
            className="btn btn--primary"
            href="https://customer.dodopayments.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open Dodo Customer Portal ↗
          </a>
        }
      />

      <div className="grid-2" style={{ marginBottom: 20 }}>
        <Card title="Current Subscription">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div>
              <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--brand, #2563eb)' }}>
                {planInfo.tier} Plan
              </span>
              <span className="muted" style={{ marginLeft: 8, fontSize: 14 }}>
                ({planInfo.price}/{planInfo.period})
              </span>
            </div>
            <Badge status={planInfo.status} />
          </div>

          <p style={{ margin: '0 0 16px', fontSize: 14, color: 'var(--muted, #64748b)' }}>
            Next billing renewal date: <strong>{planInfo.currentPeriodEnd}</strong> via Dodo Payments.
          </p>

          <div style={{ borderTop: '1px solid var(--line, #e2e8f0)', paddingTop: 14 }}>
            <p style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--muted, #64748b)', margin: '0 0 8px' }}>
              Included in your plan:
            </p>
            <ul className="checklist" style={{ margin: 0, padding: 0 }}>
              {planInfo.features.map((feat, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginBottom: 4 }}>
                  <span style={{ color: 'var(--emerald, #10b981)', fontWeight: 700 }}>✓</span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        <Card title="Payment & Invoices">
          <div className="stack" style={{ gap: 14 }}>
            <div style={{ background: 'var(--surface-2, #f8fafc)', border: '1px solid var(--line, #e2e8f0)', borderRadius: 10, padding: '14px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#0284c7' }}>
                  <rect x="2" y="5" width="20" height="14" rx="2" />
                  <line x1="2" y1="10" x2="22" y2="10" />
                </svg>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>Payment Gateway: Dodo Payments</div>
                  <div className="small muted">Secured 256-bit SSL merchant transactions</div>
                </div>
              </div>
            </div>

            <p className="small muted" style={{ margin: 0 }}>
              Need to update your credit card details, VAT number, or download past invoice receipts? You can access your full billing history in the self-serve customer portal.
            </p>

            <div>
              <a
                className="btn btn--sm"
                href="https://customer.dodopayments.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                Manage Invoices &amp; Cards ↗
              </a>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Available Subscription Tiers">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              style={{
                border: tier.isCurrent ? '2px solid var(--brand, #2563eb)' : '1px solid var(--line, #e2e8f0)',
                borderRadius: 12,
                padding: '20px 18px',
                background: tier.isCurrent ? 'color-mix(in srgb, var(--brand, #2563eb) 4%, transparent)' : 'var(--panel, #ffffff)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <h3 style={{ margin: 0, fontSize: 18 }}>{tier.name}</h3>
                  {tier.isCurrent && <span className="badge badge--blue">Current Plan</span>}
                </div>
                <div style={{ margin: '8px 0 12px' }}>
                  <span style={{ fontSize: 28, fontWeight: 800 }}>{tier.price}</span>
                  <span className="muted" style={{ fontSize: 13 }}>{tier.period}</span>
                </div>
                <p className="small muted" style={{ marginBottom: 12 }}>{tier.desc}</p>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2, #334155)', marginBottom: 16 }}>
                  {tier.limits}
                </div>
              </div>

              <div>
                {tier.isCurrent ? (
                  <Button disabled className="w100">
                    Active on this Workspace
                  </Button>
                ) : (
                  <a
                    className="btn btn--primary w100"
                    href={tier.checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ textAlign: 'center', display: 'block' }}
                  >
                    Upgrade to {tier.name} →
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

