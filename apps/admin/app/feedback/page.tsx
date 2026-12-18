'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, del, get, post } from '@/lib/api';

type Feedback = {
  id: number;
  kind: 'bug_report' | 'feature_request';
  title: string;
  description: string;
  submitter_name: string;
  submitter_email: string;
  page_url: string;
  source: string;
  status: string;
  email_sent: boolean;
  email_error: string;
  created_at: string;
};

export default function FeedbackPage() {
  const [items, setItems] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [kind, setKind] = useState<'bug_report' | 'feature_request'>('bug_report');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await get<Feedback[]>('/feedback');
      setItems(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    try {
      const res = await post<{ id: number; email_sent: boolean }>('/public/feedback', {
        kind,
        title,
        description,
        email,
        name: 'Admin User',
        page_url: window.location.href,
        source: 'admin',
      });
      setTitle('');
      setDescription('');
      setMsg(res.email_sent ? 'Submitted! Thank you for your feedback.' : 'Saved!');
      load();
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : 'Failed to submit');
    }
  }

  async function setStatus(id: number, status: string) {
    await api(`/feedback/${id}`, { method: 'PATCH', body: { status } });
    load();
  }

  async function remove(id: number) {
    await del(`/feedback/${id}`);
    load();
  }

  return (
    <div style={{ maxWidth: 980 }}>
      <div className="page-head">
        <div>
          <h1>Bug Reports &amp; Feature Requests</h1>
          <p className="muted">Submit bug reports or feature requests directly to the Podcast Engine product team.</p>
        </div>
      </div>

      <form onSubmit={handleCreate} className="card" style={{ padding: 18, marginBottom: 20 }}>
        <h3 style={{ marginTop: 0 }}>Submit New Bug Report / Feature Request</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr', gap: 12, marginBottom: 12 }}>
          <label className="field">
            <span>Type</span>
            <select value={kind} onChange={(e) => setKind(e.target.value as 'bug_report' | 'feature_request')}>
              <option value="bug_report">Bug Report</option>
              <option value="feature_request">Feature Request</option>
            </select>
          </label>
          <label className="field">
            <span>Title *</span>
            <input required minLength={3} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Short summary..." />
          </label>
          <label className="field">
            <span>Your Email (optional)</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" />
          </label>
        </div>
        <label className="field" style={{ marginBottom: 12 }}>
          <span>Details *</span>
          <textarea required minLength={10} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Steps to reproduce or feature details..." />
        </label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button type="submit" className="btn btn--primary">Submit</button>
          {msg && <span style={{ fontSize: 13 }}>{msg}</span>}
        </div>
      </form>

      <div className="table-wrap">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th>Type</th>
              <th>Title &amp; Details</th>
              <th>From</th>
              <th>Email</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={6} className="muted">Loading...</td></tr>}
            {!loading && items.length === 0 && <tr><td colSpan={6} className="muted">No reports submitted yet.</td></tr>}
            {items.map((it) => (
              <tr key={it.id}>
                <td>
                  <span className={`badge ${it.kind === 'bug_report' ? 'badge-red' : 'badge-blue'}`}>
                    {it.kind === 'bug_report' ? 'Bug' : 'Feature'}
                  </span>
                </td>
                <td>
                  <strong>{it.title}</strong>
                  <div className="muted" style={{ fontSize: 12, marginTop: 3, whiteSpace: 'pre-wrap' }}>{it.description}</div>
                </td>
                <td style={{ fontSize: 12 }}>
                  {it.submitter_name || 'Anon'}
                  {it.submitter_email && <div className="muted">{it.submitter_email}</div>}
                </td>
                <td style={{ fontSize: 12 }}>
                  {it.email_sent ? <span className="badge badge-green">Sent</span> : <span className="badge">{it.email_error || 'Logged'}</span>}
                </td>
                <td>
                  <select value={it.status} onChange={(e) => setStatus(it.id, e.target.value)}>
                    <option value="NEW">NEW</option>
                    <option value="IN_REVIEW">IN_REVIEW</option>
                    <option value="PLANNED">PLANNED</option>
                    <option value="RESOLVED">RESOLVED</option>
                  </select>
                </td>
                <td>
                  <button type="button" className="btn btn--sm" onClick={() => remove(it.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
