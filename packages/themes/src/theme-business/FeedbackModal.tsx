'use client';
import { useEffect, useState } from 'react';

export function FeedbackModal() {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<'bug_report' | 'feature_request'>('bug_report');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      const t = e.target as HTMLElement | null;
      if (t?.closest('[data-open-feedback]')) {
        e.preventDefault();
        setDone(false);
        setError(null);
        setOpen(true);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && open) setOpen(false);
    }
    document.addEventListener('click', onClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!open) return null;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind,
          title,
          description,
          name,
          email,
          page_url: window.location.href,
          source: 'web',
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.error?.message || 'Submission failed');
      }
      setDone(true);
      setTitle('');
      setDescription('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to send feedback');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Report Bug or Request Feature"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(2, 6, 23, 0.78)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 500,
          background: '#0f172a',
          border: '1px solid #334155',
          borderRadius: 16,
          padding: 24,
          color: '#f8fafc',
          boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Bug Report / Feature Request</h3>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close modal"
            style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: 22, cursor: 'pointer', lineHeight: 1 }}
          >
            ×
          </button>
        </div>

        {done ? (
          <div style={{ padding: '14px 0' }}>
            <p style={{ color: '#34d399', fontWeight: 700, margin: '0 0 8px' }}>
              Submitted! Thank you for your feedback.
            </p>
            <p style={{ color: '#cbd5e1', fontSize: 14, margin: '0 0 18px' }}>
              Thank you for helping improve Podcast Engine. Our team has logged your report.
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="tb-btn tb-btn--primary-saas"
              style={{ width: '100%' }}
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {[
                { id: 'bug_report', label: 'Report a Bug' },
                { id: 'feature_request', label: 'Request Feature' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setKind(opt.id as 'bug_report' | 'feature_request')}
                  style={{
                    padding: '9px 12px',
                    borderRadius: 8,
                    border: kind === opt.id ? '1.5px solid #38bdf8' : '1px solid #334155',
                    background: kind === opt.id ? 'rgba(56, 189, 248, 0.14)' : '#1e293b',
                    color: '#f8fafc',
                    fontWeight: 600,
                    fontSize: 13,
                    cursor: 'pointer',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <input
              type="text"
              required
              minLength={3}
              placeholder={kind === 'bug_report' ? 'Bug summary (e.g. Audio player paused on iOS)' : 'Feature idea (e.g. Auto chapter markers)'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{ padding: '10px 12px', borderRadius: 8, border: '1px solid #334155', background: '#020617', color: '#f8fafc', fontSize: 14 }}
            />

            <textarea
              required
              minLength={10}
              rows={4}
              placeholder="Describe the issue or feature request in detail..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{ padding: '10px 12px', borderRadius: 8, border: '1px solid #334155', background: '#020617', color: '#f8fafc', fontSize: 14, resize: 'vertical' }}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <input
                type="text"
                placeholder="Your name (optional)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid #334155', background: '#020617', color: '#f8fafc', fontSize: 13 }}
              />
              <input
                type="email"
                placeholder="Your email (optional)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid #334155', background: '#020617', color: '#f8fafc', fontSize: 13 }}
              />
            </div>

            {error && <div style={{ color: '#f87171', fontSize: 13 }}>{error}</div>}

            <button type="submit" disabled={submitting} className="tb-btn tb-btn--primary-saas" style={{ marginTop: 4 }}>
              {submitting ? 'Submitting...' : 'Submit'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
