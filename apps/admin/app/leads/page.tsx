'use client';

import { useMemo, useState } from 'react';
import { del, get, post } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { Badge, Button, Card, Empty, ErrorBox, Modal, PageHeader, Spinner, fmtDate, useAction, useAsync, useToast } from '@/components/ui';
import { NoAccess } from '@/components/network/common';

interface Lead {
  id: number;
  name: string;
  email: string;
  podcast_name: string;
  plan: string;
  reserved_subdomain: string;
  ip_address: string;
  status: 'PENDING' | 'CONVERTED' | 'REJECTED';
  converted_tenant_id?: number | null;
  converted_user_id?: number | null;
  created_at: string;
}

export default function LeadsPage() {
  const { can } = useAuth();
  const toast = useToast();
  const { run, busy } = useAction();
  const isSuper = can('SUPER_ADMIN');

  const { data, error, loading, reload } = useAsync(() => get<Lead[]>('/leads'), []);
  const [q, setQ] = useState('');
  const [activeConvert, setActiveConvert] = useState<{
    lead: Lead;
    result?: { tenant_id: number; user_id: number; temp_password: string; email: string };
  } | null>(null);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (data ?? []).filter((l) => !s || l.email.toLowerCase().includes(s) || l.name.toLowerCase().includes(s) || l.podcast_name.toLowerCase().includes(s));
  }, [data, q]);

  if (!isSuper) return <NoAccess what="beta leads (super admin only)" />;

  const handleConvert = async (lead: Lead) => {
    const res = await run(
      () => post<{ status: string; tenant_id: number; user_id: number; temp_password: string; email: string }>(`/leads/${lead.id}/convert`),
      `Workspace provisioned for ${lead.email}`
    );
    if (res) {
      setActiveConvert({ lead, result: res });
      reload();
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this lead record?')) return;
    const ok = await run(async () => {
      await del(`/leads/${id}`);
      return true;
    }, 'Lead deleted');
    if (ok) reload();
  };

  const pendingCount = (data ?? []).filter((l) => l.status === 'PENDING').length;

  return (
    <>
      <PageHeader
        title="Beta Leads & Trial Requests"
        subtitle="Manage prospective creators requesting beta access or signing up via homepage modals"
        actions={
          <Button onClick={reload} loading={loading}>
            Refresh
          </Button>
        }
      />

      <Card
        title={`All Requests (${rows.length})`}
        actions={
          <input
            className="input"
            type="search"
            placeholder="Search email, creator or podcast…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{ width: 280 }}
          />
        }
      >
        {pendingCount > 0 && (
          <p className="alert alert--info" style={{ marginBottom: 16 }}>
            ⚡ <strong>{pendingCount}</strong> pending request(s) awaiting review & workspace provisioning.
          </p>
        )}

        {loading && !data ? (
          <Spinner />
        ) : error ? (
          <ErrorBox error={error} onRetry={reload} />
        ) : rows.length === 0 ? (
          <Empty>{q ? 'No leads match your search.' : 'No trial or beta leads submitted yet.'}</Empty>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Creator / Email</th>
                  <th>Podcast Name</th>
                  <th>Requested Plan</th>
                  <th>Subdomain</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((lead) => (
                  <tr key={lead.id}>
                    <td>
                      <strong>{lead.name || 'Anonymous'}</strong>
                      <div className="small muted mono">{lead.email}</div>
                    </td>
                    <td>{lead.podcast_name || '—'}</td>
                    <td>
                      <span className="badge badge--blue">{lead.plan || 'Growth'}</span>
                    </td>
                    <td>
                      {lead.reserved_subdomain ? (
                        <code className="small mono">{lead.reserved_subdomain}</code>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td>
                      <Badge status={lead.status === 'CONVERTED' ? 'ACTIVE' : lead.status === 'PENDING' ? 'PENDING' : 'DISABLED'} />
                    </td>
                    <td className="small">{fmtDate(lead.created_at, true)}</td>
                    <td>
                      <div className="row" style={{ flexWrap: 'nowrap', gap: 6 }}>
                        {lead.status === 'PENDING' ? (
                          <Button
                            size="sm"
                            variant="primary"
                            loading={busy}
                            onClick={() => handleConvert(lead)}
                          >
                            Approve &amp; Provision
                          </Button>
                        ) : lead.converted_tenant_id ? (
                          <a className="btn btn--sm btn--ghost" href={`/tenants/${lead.converted_tenant_id}`}>
                            View Site →
                          </a>
                        ) : null}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(lead.id)}
                          title="Remove lead"
                        >
                          ✕
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Provision Confirmation Modal */}
      {activeConvert?.result && (
        <Modal
          title="Workspace Provisioned Successfully"
          open
          onClose={() => setActiveConvert(null)}
          footer={
            <>
              <Button onClick={() => setActiveConvert(null)}>Done</Button>
              <a
                className="btn btn--primary"
                href={`/tenants/${activeConvert.result.tenant_id}`}
              >
                Go to Workspace →
              </a>
            </>
          }
        >
          <div className="stack" style={{ gap: 14 }}>
            <p className="alert alert--success">
              ✓ Workspace and Tenant Admin account created. Welcome email with credentials has been dispatched.
            </p>
            <dl className="kv">
              <dt>Email</dt>
              <dd className="mono">{activeConvert.result.email}</dd>
              <dt>Temporary Password</dt>
              <dd className="mono" style={{ fontWeight: 700, color: 'var(--brand, #2563eb)' }}>
                {activeConvert.result.temp_password}
              </dd>
              <dt>Tenant ID</dt>
              <dd>{activeConvert.result.tenant_id}</dd>
              <dt>User ID</dt>
              <dd>{activeConvert.result.user_id}</dd>
            </dl>
            <p className="small muted">
              The user can now sign in at <code>/login</code> using the temporary password above.
            </p>
          </div>
        </Modal>
      )}
    </>
  );
}

