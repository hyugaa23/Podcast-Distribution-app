'use client';

import React, { useState, useEffect } from 'react';

export function TrialModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'Starter' | 'Growth' | 'Enterprise'>('Growth');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [podcastName, setPodcastName] = useState('');
  const [rssFeed, setRssFeed] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      const target = (e.target as HTMLElement).closest('[data-open-trial="true"], [data-plan]');
      if (target) {
        e.preventDefault();
        const plan = target.getAttribute('data-plan') as 'Starter' | 'Growth' | 'Enterprise' | null;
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

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setIsSubmitting(true);
    // Simulate instantaneous trial provision
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
    }, 600);
  }

  function handleGoToLiveShows() {
    handleClose();
    const el = document.getElementById('live-shows');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  if (!isOpen) return null;

  return (
    <div className="tb-trial-overlay" onClick={handleClose} role="dialog" aria-modal="true" aria-labelledby="tb-trial-modal-title">
      <div className="tb-trial-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="tb-trial-close"
          onClick={handleClose}
          aria-label="Close modal"
        >
          ✕
        </button>

        {!submitted ? (
          <div>
            <div className="tb-trial-header">
              <span className="tb-trial-pill">14-DAY FULL FEATURE TRIAL</span>
              <h2 className="tb-trial-title" id="tb-trial-modal-title">Start Your Free Trial</h2>
              <p className="tb-trial-sub">
                No credit card required. Distribute to 10+ directories and get your custom domain in minutes.
              </p>
            </div>

            {/* Plan Selector */}
            <div className="tb-trial-plans">
              <button
                type="button"
                className={`tb-trial-plan-tab ${selectedPlan === 'Starter' ? 'is-active' : ''}`}
                onClick={() => setSelectedPlan('Starter')}
              >
                <strong>Starter</strong>
                <span>$19/mo</span>
              </button>
              <button
                type="button"
                className={`tb-trial-plan-tab ${selectedPlan === 'Growth' ? 'is-active' : ''}`}
                onClick={() => setSelectedPlan('Growth')}
              >
                <span className="tb-trial-plan-badge">POPULAR</span>
                <strong>Growth</strong>
                <span>$49/mo</span>
              </button>
              <button
                type="button"
                className={`tb-trial-plan-tab ${selectedPlan === 'Enterprise' ? 'is-active' : ''}`}
                onClick={() => setSelectedPlan('Enterprise')}
              >
                <strong>Enterprise</strong>
                <span>$149/mo</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="tb-trial-form">
              <div className="tb-trial-field">
                <label htmlFor="trial-name">Full Name</label>
                <input
                  id="trial-name"
                  type="text"
                  required
                  placeholder="e.g. Alex Rivera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="tb-trial-field">
                <label htmlFor="trial-email">Creator / Work Email</label>
                <input
                  id="trial-email"
                  type="email"
                  required
                  placeholder="alex@yourshow.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="tb-trial-field">
                <label htmlFor="trial-podcast">Podcast Name or Existing RSS Feed (Optional)</label>
                <input
                  id="trial-podcast"
                  type="text"
                  placeholder="e.g. Tech & Tomorrow or https://feeds.acast.com/..."
                  value={podcastName}
                  onChange={(e) => setPodcastName(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="tb-btn tb-btn--primary-saas tb-trial-submit-btn"
              >
                {isSubmitting ? 'Activating Workspace…' : `Start 14-Day ${selectedPlan} Trial →`}
              </button>

              <div className="tb-trial-footer-micro">
                <span>🔒 Secure 256-bit setup</span>
                <span>•</span>
                <span>Cancel anytime</span>
                <span>•</span>
                <span>Zero credit card required</span>
              </div>
            </form>
          </div>
        ) : (
          <div className="tb-trial-success">
            <div className="tb-trial-success__icon">🎉</div>
            <h2 className="tb-trial-title">Welcome to Podcast Engine!</h2>
            <p className="tb-trial-sub">
              Your 14-day trial for the <strong>{selectedPlan} Plan</strong> has been registered.
            </p>

            <div className="tb-trial-success-box">
              <div className="tb-trial-success-step">
                <span className="tb-success-num">1</span>
                <div>
                  <strong>Check your inbox</strong>
                  <p>We've sent an onboarding magic link to <code>{email}</code> to configure your show credentials.</p>
                </div>
              </div>
              <div className="tb-trial-success-step">
                <span className="tb-success-num">2</span>
                <div>
                  <strong>Preview Live Syndication</strong>
                  <p>See how live podcast episodes and RSS health checkups run in real-time below.</p>
                </div>
              </div>
            </div>

            <div className="tb-trial-success-actions">
              <button
                type="button"
                className="tb-btn tb-btn--primary-saas"
                onClick={handleGoToLiveShows}
              >
                Explore Live Show Player ↓
              </button>
              <button
                type="button"
                className="tb-btn tb-btn--ghost-saas"
                onClick={handleClose}
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
