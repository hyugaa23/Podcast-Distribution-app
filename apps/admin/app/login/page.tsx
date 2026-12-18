'use client';

import { Suspense, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { Button, errMsg } from '@/components/ui';
import { BrandMark } from '@/components/icons';

export default function LoginPage() {
  return <Suspense fallback={null}><LoginForm /></Suspense>;
}

function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPw, setShowPw] = useState(false);

  // Self-serve registration modal
  const [showRegister, setShowRegister] = useState(false);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPodcast, setRegPodcast] = useState('');
  const [regBusy, setRegBusy] = useState(false);
  const [regSuccess, setRegSuccess] = useState(false);
  const [regError, setRegError] = useState('');

  const submitRegister = async (e: FormEvent) => {
    e.preventDefault();
    setRegBusy(true);
    setRegError('');
    try {
      const res = await fetch('/api/public/trial-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          podcast_name: regPodcast,
          plan: 'Growth',
        }),
      });
      if (!res.ok) {
        throw new Error('Registration request could not be completed.');
      }
      setRegSuccess(true);
    } catch (err: any) {
      setRegError(err?.message || 'Failed to submit registration');
    } finally {
      setRegBusy(false);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email, password);
      const next = params.get('next');
      router.replace(next && next.startsWith('/') && !next.startsWith('//') ? next : '/');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="login-split">
      <div className="login-split__hero">
        <div className="login-split__hero-content">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="https://api.podcastdistribution.net/media/images/icon-podcast-engine.png" alt="" style={{ height: 48, width: 'auto' }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="https://api.podcastdistribution.net/media/images/wordmark-podcast-engine-white.png" alt="Podcast Engine" style={{ height: 32, width: 'auto' }} />
          </div>
          <p>Manage, distribute, and analyze your podcasts from a single dashboard.</p>
          <div className="login-split__features">
            <div className="login-split__feat">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="2" /><path d="M16.2 7.8a6 6 0 0 1 0 8.4" /><path d="M7.8 16.2a6 6 0 0 1 0-8.4" /></svg>
              <span>Distribute to 30+ verified platforms</span>
            </div>
            <div className="login-split__feat">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18" /><path d="m7 15 4-4 3 3 5-6" /></svg>
              <span>Listener analytics</span>
            </div>
            <div className="login-split__feat">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a14 14 0 0 1 0 18" /><path d="M12 3a14 14 0 0 0 0 18" /><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /></svg>
              <span>Automatic RSS feeds</span>
            </div>
          </div>
        </div>
        <div className="login-split__hero-decor">
          <div className="login-split__wave login-split__wave--1" />
          <div className="login-split__wave login-split__wave--2" />
          <div className="login-split__wave login-split__wave--3" />
        </div>
      </div>

      <div className="login-split__form-side">
        <form className="login-split__card" onSubmit={submit} aria-labelledby="login-title">
          <div className="login-split__card-head">
            <h1 id="login-title">Welcome back</h1>
            <p>Sign in to admin dashboard</p>
          </div>

          {/* Beta Demo Quick Fill */}
          <div style={{ background: 'color-mix(in srgb, var(--brand, #2563eb) 6%, transparent)', border: '1px solid color-mix(in srgb, var(--brand, #2563eb) 20%, transparent)', borderRadius: 8, padding: '10px 12px', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontWeight: 700, fontSize: 11, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--brand, #2563eb)' }}>
                ⚡ Beta Demo 1-Click Fill
              </span>
              <span style={{ fontSize: 10, color: 'var(--muted, #64748b)' }}>password prefilled</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
              <button
                type="button"
                className="btn btn--sm"
                style={{ fontSize: 11, padding: '5px 4px', background: 'var(--panel, #ffffff)', border: '1px solid var(--line, #e2e8f0)', cursor: 'pointer' }}
                onClick={() => { setEmail('admin@podcast.local'); setPassword('ChangeMe123!'); setError(''); }}
                title="Super Admin: full network & system access"
              >
                Super Admin
              </button>
              <button
                type="button"
                className="btn btn--sm"
                style={{ fontSize: 11, padding: '5px 4px', background: 'var(--panel, #ffffff)', border: '1px solid var(--line, #e2e8f0)', cursor: 'pointer' }}
                onClick={() => { setEmail('admin@podcastbusiness.localhost'); setPassword('ChangeMe123!'); setError(''); }}
                title="Tenant Admin: manage podcast website & episodes"
              >
                Tenant Admin
              </button>
              <button
                type="button"
                className="btn btn--sm"
                style={{ fontSize: 11, padding: '5px 4px', background: 'var(--panel, #ffffff)', border: '1px solid var(--line, #e2e8f0)', cursor: 'pointer' }}
                onClick={() => { setEmail('editor@podcastbusiness.localhost'); setPassword('ChangeMe123!'); setError(''); }}
                title="Editor: create & publish episodes"
              >
                Editor
              </button>
            </div>
          </div>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="username" required placeholder="name@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <div className="login-split__pw-wrap">
              <input id="password" type={showPw ? 'text' : 'password'} autoComplete="current-password" required placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" className="login-split__pw-toggle" onClick={() => setShowPw(!showPw)} aria-label={showPw ? 'Hide password' : 'Show password'}>
                {showPw ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="m2 2 20 20" /><path d="M6.7 6.7C4.3 8.3 2.7 10.8 2 12c1.7 3.3 5.3 7 10 7 2 0 3.8-.7 5.3-1.7" /><path d="M14 14.2a3 3 0 0 1-4.2-4.2" /><path d="M22 12c-.7-1.2-2.3-3.7-4.7-5.3" /></svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12c1.7-3.3 5.3-7 10-7s8.3 3.7 10 7c-1.7 3.3-5.3 7-10 7s-8.3-3.7-10-7" /><circle cx="12" cy="12" r="3" /></svg>
                )}
              </button>
            </div>
          </div>

          {error && <p className="alert alert--error" role="alert">{error}</p>}

          <Button type="submit" variant="primary" loading={busy} className="w100">Sign in</Button>

          <p style={{ textAlign: 'center', marginTop: 12 }}><a href="/forgot-password" className="link small">Forgot password?</a></p>

          <div style={{ textAlign: 'center', marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--line)' }}>
            <p className="small muted" style={{ marginBottom: 6 }}>Don&apos;t have an admin workspace?</p>
            <button
              type="button"
              className="link small"
              style={{ fontWeight: 600, color: 'var(--brand)', background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => { setShowRegister(true); setRegSuccess(false); setRegError(''); }}
            >
              Request Beta Access / Sign Up &rarr;
            </button>
          </div>

          <p className="login-split__footer">Podcast Engine &copy; {new Date().getFullYear()}</p>
        </form>

        {showRegister && (
          <div
            style={{
              position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.65)',
              backdropFilter: 'blur(4px)', display: 'grid', placeItems: 'center', padding: 16,
            }}
            onClick={() => setShowRegister(false)}
          >
            <div
              style={{
                background: 'var(--panel)', border: '1px solid var(--line)', borderRadius: 12,
                width: 'min(440px, 100%)', padding: 24, boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
                position: 'relative',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>Request Beta Workspace</h2>
                <button
                  type="button"
                  onClick={() => setShowRegister(false)}
                  style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: 'var(--muted)' }}
                >
                  &times;
                </button>
              </div>

              {regSuccess ? (
                <div style={{ textAlign: 'center', padding: '16px 0' }}>
                  <div style={{ fontSize: '2rem', marginBottom: 8, color: 'var(--green)' }}>✓</div>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>Workspace Request Received!</h3>
                  <p className="small muted" style={{ marginBottom: 16 }}>
                    We have recorded your details for <strong>{regPodcast || 'your podcast'}</strong>. Our team will verify and provision your beta access shortly.
                  </p>
                  <Button variant="primary" onClick={() => setShowRegister(false)}>Back to Sign In</Button>
                </div>
              ) : (
                <form onSubmit={submitRegister} className="stack" style={{ gap: 12 }}>
                  <p className="small muted" style={{ margin: 0 }}>
                    Enter your podcast details below to receive invitation credentials for the private beta.
                  </p>
                  <div className="field">
                    <label htmlFor="reg-name">Your Name</label>
                    <input
                      id="reg-name"
                      type="text"
                      required
                      placeholder="e.g. Alex Rivera"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="reg-email">Work Email</label>
                    <input
                      id="reg-email"
                      type="email"
                      required
                      placeholder="alex@podcaststudio.com"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="reg-podcast">Podcast / Network Name</label>
                    <input
                      id="reg-podcast"
                      type="text"
                      required
                      placeholder="e.g. The Deep Dive Show"
                      value={regPodcast}
                      onChange={(e) => setRegPodcast(e.target.value)}
                    />
                  </div>

                  {regError && <p className="alert alert--error small" role="alert">{regError}</p>}

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
                    <Button type="button" onClick={() => setShowRegister(false)}>Cancel</Button>
                    <Button type="submit" variant="primary" loading={regBusy}>Submit Request</Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
