'use client';

import React, { useState, useEffect, useId } from 'react';
import { PodcastEngineLogo } from './PodcastEngineLogo';
import { CheckIcon, LockIcon, CreditCardIcon, BoltIcon, MicIcon, SparklesIcon } from './Icons';


type PlanTier = 'Starter' | 'Growth' | 'Enterprise';

interface PlanDetails {
  name: PlanTier;
  price: string;
  popular?: boolean;
  tagline: string;
}

const PLANS: Record<PlanTier, PlanDetails> = {
  Starter: {
    name: 'Starter',
    price: '$19/mo',
    tagline: 'Ideal for indie podcasters and single-show creators.',
  },
  Growth: {
    name: 'Growth',
    price: '$49/mo',
    popular: true,
    tagline: 'Best for growing shows, full analytics & major platform syndication.',
  },
  Enterprise: {
    name: 'Enterprise',
    price: '$149/mo',
    tagline: 'For production studios, networks & dedicated support.',
  },
};

export function TrialModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanTier>('Growth');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [podcastName, setPodcastName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const nameInputId = useId();
  const emailInputId = useId();
  const podcastInputId = useId();

  // Generate safe preview slug from podcast title
  const cleanSlug = podcastName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'your-show';

  const previewSubdomain = `${cleanSlug}.podcastdistribution.net`;
  const previewRssUrl = `https://${previewSubdomain}/rss`;

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      const target = (e.target as HTMLElement).closest('[data-open-trial="true"], [data-plan]');
      if (target) {
        e.preventDefault();
        const plan = target.getAttribute('data-plan') as PlanTier | null;
        if (plan && ['Starter', 'Growth', 'Enterprise'].includes(plan)) {
          setSelectedPlan(plan);
        }
        setSubmitted(false);
        setIsOpen(true);
      }
    }

    function handleHash() {
      if (window.location.hash === '#get-started') {
        setSubmitted(false);
        setIsOpen(true);
      }
    }

    try {
      const sp = new URLSearchParams(window.location.search);
      const src = sp.get('utm_source');
      const med = sp.get('utm_medium');
      const cmp = sp.get('utm_campaign');
      if (src || med || cmp) {
        sessionStorage.setItem(
          'pe_utm',
          JSON.stringify({
            utm_source: src || '',
            utm_medium: med || '',
            utm_campaign: cmp || '',
            landing_page: window.location.pathname,
          }),
        );
      }
    } catch {
      // ignore storage restrictions
    }

    window.addEventListener('click', handleClick);
    window.addEventListener('hashchange', handleHash);
    if (window.location.hash === '#get-started') {
      setIsOpen(true);
    }

    return () => {
      window.removeEventListener('click', handleClick);
      window.removeEventListener('hashchange', handleHash);
    };
  }, []);

  function handleClose() {
    setIsOpen(false);
    if (window.location.hash === '#get-started') {
      history.replaceState(null, '', window.location.pathname);
    }
  }

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setIsOpen(false);
        if (window.location.hash === '#get-started') {
          history.replaceState(null, '', window.location.pathname);
        }
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const params = new URLSearchParams(window.location.search);
      let storedUtm: Record<string, string> = {};
      try {
        storedUtm = JSON.parse(sessionStorage.getItem('pe_utm') || '{}') || {};
      } catch {
        storedUtm = {};
      }
      // Generate Dodo Payments checkout session & record lead
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          podcast_name: podcastName,
          plan: selectedPlan,
          subdomain: previewSubdomain,
          utm_source: params.get('utm_source') || storedUtm.utm_source || '',
          utm_medium: params.get('utm_medium') || storedUtm.utm_medium || '',
          utm_campaign: params.get('utm_campaign') || storedUtm.utm_campaign || '',
          source_page: window.location.pathname,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSubmitError(data?.error || 'Could not initialize checkout. Please try again.');
        return;
      }

      if (typeof window !== 'undefined') {
        const w = window as unknown as { dataLayer?: Record<string, unknown>[] };
        w.dataLayer = w.dataLayer || [];
        w.dataLayer.push({
          event: 'pe_trial_lead_submitted',
          plan: selectedPlan,
          mode: data.checkout_url ? 'dodo_checkout' : 'trial_lead',
          utm_source: params.get('utm_source') || storedUtm.utm_source || '',
          source_page: window.location.pathname,
        });
      }

      if (data.checkout_url) {
        setCheckoutUrl(data.checkout_url);
        setSubmitted(true);
        // Redirect directly to Dodo Payments checkout
        window.location.href = data.checkout_url;
        return;
      }
      if (data.mode === 'trial_lead' || data.success) {
        setCheckoutUrl(null);
        setSubmitted(true);
        return;
      }
      setSubmitError('Payment provider did not return a checkout link. Please try again.');
    } catch (err) {
      console.warn('Checkout error:', err);
      setSubmitError('Network error while starting checkout. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleGoToLiveShows() {
    handleClose();
    const el = document.getElementById('live-shows');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function copySubdomain() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`https://${previewSubdomain}`);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  }

  if (!isOpen) return null;

  const currentPlan = PLANS[selectedPlan];

  return (
    <div
      className="tb-trial-overlay"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tb-trial-modal-title"
    >
      <div className="tb-trial-modal-wrapper" onClick={(e) => e.stopPropagation()}>
        {/* Close button */}
        <button
          type="button"
          className="tb-trial-modal-close"
          onClick={handleClose}
          aria-label="Close dialog"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {!submitted ? (
          <div className="tb-trial-split">
            {/* LEFT COLUMN: Brand, Benefits & Trust */}
            <div className="tb-trial-split__left">
              <div className="tb-trial-left__top">
                <PodcastEngineLogo size="md" />
                <span className="tb-trial-badge">
                  <SparklesIcon size={12} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: 4 }} />
                  14-DAY FULL ACCESS TRIAL
                </span>
              </div>

              {/* Dynamic plan price summary */}
              <div className="tb-trial-plan-summary">
                <div className="tb-trial-plan-summary__label">SELECTED TIER</div>
                <div className="tb-trial-plan-summary__row">
                  <span className="tb-trial-plan-summary__title">{currentPlan.name} Plan</span>
                  <span className="tb-trial-plan-summary__cost">$0.00 today</span>
                </div>
                <p className="tb-trial-plan-summary__note">
                  Then {currentPlan.price} after 14 days. Cancel anytime with 1 click.
                </p>
              </div>

              {/* High value highlights */}
              <div className="tb-trial-highlights">
                <div className="tb-trial-hl-item">
                  <span className="tb-trial-hl-icon"><CheckIcon size={11} /></span>
                  <div>
                    <strong>Distribute to Major Platforms</strong>
                    <span>Spotify, Apple Podcasts, YouTube, Amazon Music & more.</span>
                  </div>
                </div>
                <div className="tb-trial-hl-item">
                  <span className="tb-trial-hl-icon"><CheckIcon size={11} /></span>
                  <div>
                    <strong>Free Subdomain & Automatic SSL</strong>
                    <span>Get <code>{previewSubdomain}</code> ready right away.</span>
                  </div>
                </div>
                <div className="tb-trial-hl-item">
                  <span className="tb-trial-hl-icon"><CheckIcon size={11} /></span>
                  <div>
                    <strong>0% Platform Revenue Cut</strong>
                    <span>Keep 100% of your sponsorships, listener tips & ads.</span>
                  </div>
                </div>
                <div className="tb-trial-hl-item">
                  <span className="tb-trial-hl-icon"><CheckIcon size={11} /></span>
                  <div>
                    <strong>IAB v2 Listener Analytics</strong>
                    <span>Real-time audience retention, geographics, & episode metrics.</span>
                  </div>
                </div>
              </div>

              {/* Social Proof / Creator Endorsement */}
              <div className="tb-trial-quote-box">
                <p className="tb-trial-quote-text">
                  &ldquo;Migrated our 40-episode back catalog in under 3 minutes. The syndication speed is unparalleled.&rdquo;
                </p>
                <div className="tb-trial-quote-author">
                  <span className="tb-trial-avatar"><MicIcon size={15} /></span>
                  <div>
                    <span className="tb-trial-author-name">Alex Rivera</span>
                    <span className="tb-trial-author-role">Host, Tech &amp; Tomorrow</span>
                  </div>
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN: Interactive Form & Subdomain Generator */}
            <div className="tb-trial-split__right">
              <div className="tb-trial-right__header">
                <h2 className="tb-trial-modal-title" id="tb-trial-modal-title">
                  Launch Your Workspace
                </h2>
                <p className="tb-trial-modal-sub">
                  Set up your distribution hub and custom show website in 60 seconds.
                </p>
              </div>

              {/* Interactive Plan Selector Cards */}
              <div className="tb-trial-tier-cards">
                {(['Starter', 'Growth', 'Enterprise'] as PlanTier[]).map((tierKey) => {
                  const p = PLANS[tierKey];
                  const isActive = selectedPlan === tierKey;
                  return (
                    <button
                      key={tierKey}
                      type="button"
                      className={`tb-trial-tier-card ${isActive ? 'is-selected' : ''}`}
                      onClick={() => setSelectedPlan(tierKey)}
                    >
                      {p.popular && <span className="tb-tier-popular-pill">POPULAR</span>}
                      <span className="tb-tier-card-check">{isActive ? '●' : '○'}</span>
                      <strong className="tb-tier-card-name">{p.name}</strong>
                      <span className="tb-tier-card-price">{p.price}</span>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleSubmit} className="tb-trial-actual-form">
                {/* Full Name */}
                <div className="tb-trial-input-group">
                  <label htmlFor={nameInputId} className="tb-trial-input-label">
                    Full Name
                  </label>
                  <div className="tb-trial-input-wrap">
                    <span className="tb-input-icon" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                    </span>
                    <input
                      id={nameInputId}
                      type="text"
                      required
                      placeholder="e.g. Alex Rivera"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="tb-trial-field-input"
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div className="tb-trial-input-group">
                  <label htmlFor={emailInputId} className="tb-trial-input-label">
                    Work / Creator Email
                  </label>
                  <div className="tb-trial-input-wrap">
                    <span className="tb-input-icon" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                        <polyline points="22,6 12,13 2,6" />
                      </svg>
                    </span>
                    <input
                      id={emailInputId}
                      type="email"
                      required
                      placeholder="alex@yourshow.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="tb-trial-field-input"
                    />
                  </div>
                </div>

                {/* Podcast Show Name */}
                <div className="tb-trial-input-group">
                  <label htmlFor={podcastInputId} className="tb-trial-input-label">
                    Podcast Name or Show Title <span className="tb-optional-tag">(Optional)</span>
                  </label>
                  <div className="tb-trial-input-wrap">
                    <span className="tb-input-icon" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                        <line x1="12" y1="19" x2="12" y2="23" />
                        <line x1="8" y1="23" x2="16" y2="23" />
                      </svg>
                    </span>
                    <input
                      id={podcastInputId}
                      type="text"
                      placeholder="e.g. The Weekly Pulse or Tech & Tomorrow"
                      value={podcastName}
                      onChange={(e) => setPodcastName(e.target.value)}
                      className="tb-trial-field-input"
                    />
                  </div>
                </div>

                {/* REAL-TIME SUBDOMAIN GENERATOR PREVIEW */}
                <div className="tb-subdomain-live-card">
                  <div className="tb-subdomain-live-card__header">
                    <span className="tb-subdomain-live-title">RESERVED SHOW NAMESPACE</span>
                    <span className="tb-subdomain-live-status">
                      <span className="tb-pulse-dot" /> RESERVED
                    </span>
                  </div>
                  <div className="tb-subdomain-live-url">
                    <span className="tb-url-highlight">{cleanSlug}</span>
                    <span className="tb-url-domain">.podcastdistribution.net</span>
                  </div>
                  <p className="tb-subdomain-live-hint">
                    This domain namespace is reserved for your podcast show upon activation.
                  </p>
                </div>

                {/* Error banner */}
                {submitError && (
                  <p role="alert" style={{ margin: '0 0 12px', padding: '10px 12px', borderRadius: 8, background: 'rgba(239, 68, 68, 0.14)', border: '1px solid rgba(239, 68, 68, 0.35)', color: '#fca5a5', fontSize: '0.85rem', lineHeight: 1.45 }}>
                    {submitError}
                  </p>
                )}

                {/* Primary Launch Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="tb-trial-submit-cta"
                >
                  {isSubmitting ? (
                    <span className="tb-cta-loader">
                      <span className="tb-spinner-micro" /> Initializing Workspace…
                    </span>
                  ) : (
                    <span>Start 14-Day {selectedPlan} Trial →</span>
                  )}
                </button>

                {/* Trust Footer Badges */}
                <div className="tb-trial-trust-row">
                  <span className="tb-trust-pill">
                    <LockIcon size={13} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: 4 }} />
                    256-Bit TLS
                  </span>
                  <span>•</span>
                  <span className="tb-trust-pill">
                    <CheckIcon size={13} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: 4 }} />
                    Cancel Anytime
                  </span>
                  <span>•</span>
                  <span className="tb-trust-pill">
                    <BoltIcon size={13} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: 4 }} />
                    Instant Setup
                  </span>
                </div>
              </form>
            </div>
          </div>
        ) : (
          /* SUCCESS SCREEN: CELEBRATION & PROVISIONED WORKSPACE ASSETS */
          <div className="tb-trial-success-view">
            <div className="tb-success-hero-icon">
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <h2 className="tb-success-title">Workspace Initialized!</h2>
            <p className="tb-success-desc">
              Welcome <strong>{name || 'Creator'}</strong>! Your 14-day trial for the <strong>{selectedPlan}</strong> tier ({currentPlan.price}) is ready to activate.
            </p>

            <div className="tb-success-assets-card">
              <div className="tb-success-asset-row">
                <span className="tb-asset-label">Reserved Namespace</span>
                <div className="tb-asset-value-wrap">
                  <code className="tb-asset-code">{cleanSlug}.podcastdistribution.net</code>
                  <span className="tb-rss-verified">Reserved <CheckIcon size={11} style={{ display: 'inline-block', verticalAlign: 'middle', marginLeft: 2 }} /></span>
                </div>
              </div>


              <div className="tb-success-asset-row">
                <span className="tb-asset-label">Distribution Pipeline</span>
                <div className="tb-asset-value-wrap">
                  <span className="tb-asset-status">Major Networks (Spotify, Apple, Amazon, YouTube)</span>
                </div>
              </div>

              <div className="tb-success-asset-row">
                <span className="tb-asset-label">Subscription Tier</span>
                <span className="tb-asset-status">{currentPlan.name} · {currentPlan.price}</span>
              </div>
            </div>

            <div className="tb-success-next-steps">
              <div className="tb-step-item">
                <span className="tb-step-num">1</span>
                <div>
                  {checkoutUrl ? (
                    <>
                      <strong>Complete Subscription via Dodo Payments</strong>
                      <p>Activate your plan securely through Dodo Payments to start distributing episodes immediately.</p>
                    </>
                  ) : (
                    <>
                      <strong>Workspace Activation in Progress</strong>
                      <p>Your trial request is registered! Check <strong>{email}</strong> for your instant admin login credentials.</p>
                    </>
                  )}
                </div>
              </div>
              <div className="tb-step-item">
                <span className="tb-step-num">2</span>
                <div>
                  <strong>Explore Audio Player &amp; Dashboard</strong>
                  <p>You can preview audio playback, scrubber controls, and distribution status directly on this page.</p>
                </div>
              </div>
            </div>

            <div className="tb-success-actions">
              {checkoutUrl ? (
                <a
                  href={checkoutUrl}
                  className="tb-btn tb-btn--primary-saas tb-success-primary-cta"
                  style={{ textDecoration: 'none' }}
                >
                  Pay with Dodo Payments ({currentPlan.price}) →
                </a>
              ) : (
                <button
                  type="button"
                  className="tb-btn tb-btn--primary-saas tb-success-primary-cta"
                  onClick={handleGoToLiveShows}
                >
                  Explore Live Demo &amp; Distribution ↓
                </button>
              )}
              <button
                type="button"
                className="tb-btn tb-btn--ghost-saas"
                onClick={handleClose}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

