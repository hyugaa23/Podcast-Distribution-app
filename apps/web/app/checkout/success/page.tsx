import React from 'react';
import Link from 'next/link';

export const metadata = {
  title: 'Subscription Confirmed - Podcast Engine',
  description: 'Your subscription has been activated successfully via Dodo Payments.',
};

export default function CheckoutSuccessPage() {
  return (
    <div className="pe-success-page">
      <style>{`
        .pe-success-page {
          min-height: calc(100vh - 120px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 16px;
          background: #080c16;
          color: #f1f5f9;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .pe-success-card {
          width: 100%;
          max-width: 620px;
          background: #0f172a;
          border: 1px solid rgba(56, 189, 248, 0.25);
          border-radius: 20px;
          padding: 40px 32px;
          box-shadow: 0 25px 60px -15px rgba(0, 0, 0, 0.7), 0 0 40px -10px rgba(14, 165, 233, 0.2);
          text-align: center;
          position: relative;
        }
        .pe-success-icon-wrap {
          width: 68px;
          height: 68px;
          margin: 0 auto 20px;
          border-radius: 50%;
          background: rgba(14, 165, 233, 0.15);
          border: 1.5px solid rgba(56, 189, 248, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #38bdf8;
          box-shadow: 0 0 25px rgba(56, 189, 248, 0.3);
        }
        .pe-success-badge {
          display: inline-block;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #38bdf8;
          background: rgba(14, 165, 233, 0.12);
          border: 1px solid rgba(56, 189, 248, 0.3);
          padding: 4px 14px;
          border-radius: 999px;
          margin-bottom: 14px;
        }
        .pe-success-title {
          font-size: 1.85rem;
          font-weight: 800;
          letter-spacing: -0.03em;
          color: #ffffff;
          margin: 0 0 10px;
          line-height: 1.2;
        }
        .pe-success-subtitle {
          font-size: 0.95rem;
          color: #94a3b8;
          line-height: 1.55;
          margin: 0 0 28px;
        }
        .pe-success-steps-box {
          text-align: left;
          background: #090e1a;
          border: 1px solid rgba(255, 255, 255, 0.07);
          border-radius: 14px;
          padding: 22px;
          margin-bottom: 28px;
        }
        .pe-steps-header {
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #64748b;
          margin: 0 0 16px;
        }
        .pe-step-row {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          margin-bottom: 14px;
        }
        .pe-step-row:last-child {
          margin-bottom: 0;
        }
        .pe-step-num {
          flex-shrink: 0;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: rgba(14, 165, 233, 0.15);
          border: 1px solid rgba(56, 189, 248, 0.35);
          color: #38bdf8;
          font-size: 0.75rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: 2px;
        }
        .pe-step-title {
          display: block;
          font-size: 0.9rem;
          font-weight: 650;
          color: #e2e8f0;
          margin-bottom: 2px;
        }
        .pe-step-desc {
          font-size: 0.8rem;
          color: #94a3b8;
          line-height: 1.45;
          margin: 0;
        }
        .pe-success-btn-group {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          justify-content: center;
        }
        .pe-btn-primary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: linear-gradient(135deg, #0284c7 0%, #0ea5e9 100%);
          color: #ffffff;
          font-size: 0.92rem;
          font-weight: 650;
          padding: 12px 26px;
          border-radius: 10px;
          text-decoration: none;
          box-shadow: 0 4px 15px rgba(14, 165, 233, 0.35);
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .pe-btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(14, 165, 233, 0.45);
        }
        .pe-btn-secondary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: #cbd5e1;
          font-size: 0.92rem;
          font-weight: 600;
          padding: 12px 22px;
          border-radius: 10px;
          text-decoration: none;
          transition: background 0.15s ease, color 0.15s ease;
        }
        .pe-btn-secondary:hover {
          background: rgba(255, 255, 255, 0.09);
          color: #ffffff;
        }
        .pe-success-footer {
          margin-top: 24px;
          font-size: 0.78rem;
          color: #64748b;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }
      `}</style>

      <div className="pe-success-card">
        {/* Checkmark icon */}
        <div className="pe-success-icon-wrap">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>

        <span className="pe-success-badge">Payment &amp; Subscription Active</span>

        <h1 className="pe-success-title">Welcome to Podcast Engine!</h1>

        <p className="pe-success-subtitle">
          Your payment via Dodo Payments has been confirmed. Your podcast distribution hub, custom domain workspace, and automated RSS syndication are ready.
        </p>

        {/* Next Steps */}
        <div className="pe-success-steps-box">
          <div className="pe-steps-header">RECOMMENDED NEXT STEPS</div>

          <div className="pe-step-row">
            <span className="pe-step-num">1</span>
            <div>
              <span className="pe-step-title">Sign In to Admin Portal</span>
              <p className="pe-step-desc">Access your dashboard to configure shows, upload episodes, and view real-time IAB analytics.</p>
            </div>
          </div>

          <div className="pe-step-row">
            <span className="pe-step-num">2</span>
            <div>
              <span className="pe-step-title">Verify Production RSS Feed</span>
              <p className="pe-step-desc">Get your canonical RSS feed URL ready for instant submission to Apple Podcasts &amp; Spotify.</p>
            </div>
          </div>

          <div className="pe-step-row">
            <span className="pe-step-num">3</span>
            <div>
              <span className="pe-step-title">1-Click Distribution Sync</span>
              <p className="pe-step-desc">Track distribution status across Spotify, Amazon Music, Pocket Casts, and more.</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="pe-success-btn-group">
          <a href="https://admin.podcastdistribution.net/login" className="pe-btn-primary">
            Open Admin Dashboard →
          </a>
          <Link href="/" className="pe-btn-secondary">
            Back to Homepage
          </Link>
        </div>

        {/* Security badge */}
        <div className="pe-success-footer">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <span>Secured with 256-bit encryption via Dodo Payments</span>
        </div>
      </div>
    </div>
  );
}
