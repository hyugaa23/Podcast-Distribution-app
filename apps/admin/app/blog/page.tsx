'use client';

import { useState } from 'react';
import Link from 'next/link';
import { del, get, post, put } from '@/lib/api';
import { useAuth, useTenantQuery } from '@/lib/auth';
import type { Article } from '@/lib/types';
import {
  Badge,
  Button,
  ConfirmButton,
  Empty,
  ErrorBox,
  Input,
  LinkButton,
  PageHeader,
  Select,
  Spinner,
  fmtDate,
  useAction,
  useAsync,
} from '@/components/ui';
import { Icon } from '@/components/icons';

export default function BlogAdminPage() {
  const { can, scopeTenantId, tenants } = useAuth();
  const tq = useTenantQuery();
  const isSuper = can('SUPER_ADMIN');
  const canEdit = can('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR');

  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const queryParams = {
    ...tq,
    ...(q.trim() ? { q: q.trim() } : {}),
    ...(statusFilter ? { status: statusFilter } : {}),
  };

  const { data, error, loading, reload } = useAsync(() => get<Article[]>('/articles', queryParams), [
    scopeTenantId,
    q,
    statusFilter,
  ]);
  const { run, busy } = useAction();

  const tenantName = (id: number) => tenants.find((t) => t.id === id)?.name ?? `#${id}`;

  const remove = async (a: Article) => {
    const ok = await run(async () => {
      await del(`/articles/${a.id}`);
      return true;
    }, 'Article deleted');
    if (ok) reload();
  };

  const publishQuick = async (a: Article) => {
    const ok = await run(async () => {
      await post(`/articles/${a.id}/publish`, {});
      return true;
    }, 'Article published');
    if (ok) reload();
  };

  const rows = data ?? [];

  return (
    <>
      <PageHeader
        title="Blog / Articles"
        subtitle="Manage articles, distribution guides, tips, and blog posts published to your website"
        actions={
          canEdit && (
            <LinkButton href="/blog/new" variant="primary">
              + New Article
            </LinkButton>
          )
        }
      />

      <div className="card" style={{ marginBottom: 18, padding: '14px 18px' }}>
        <div className="row" style={{ gap: 14, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 220 }}>
            <Input
              label="Search articles"
              placeholder="Search by title or excerpt..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <div style={{ width: 180 }}>
            <Select
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: '', label: 'All Statuses' },
                { value: 'PUBLISHED', label: 'Published' },
                { value: 'DRAFT', label: 'Draft' },
              ]}
            />
          </div>
        </div>
      </div>

      {error ? (
        <ErrorBox error={error} onRetry={reload} />
      ) : loading && !data ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <Empty>
          No articles found.
          {canEdit && (
            <p>
              <Link href="/blog/new" className="link">
                Write your first article →
              </Link>
            </p>
          )}
        </Empty>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: 64 }}>
                  <span className="sr-only">Cover</span>
                </th>
                <th>Article</th>
                {isSuper && <th>Website</th>}
                <th>Author</th>
                <th>Status</th>
                <th>Published</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id}>
                  <td>
                    {a.cover_image_url ? (
                      <img src={a.cover_image_url} alt="" className="thumb" style={{ objectFit: 'cover' }} />
                    ) : (
                      <span className="thumb c-thumb--empty" aria-hidden="true">
                        <Icon name="blog" />
                      </span>
                    )}
                  </td>
                  <td>
                    {canEdit ? (
                      <Link href={`/blog/${a.id}`} className="link cell-title">
                        {a.title}
                      </Link>
                    ) : (
                      <strong>{a.title}</strong>
                    )}
                    <div className="muted small">/blog/{a.slug}</div>
                    {a.featured && (
                      <span style={{ fontSize: '0.72rem', background: 'var(--amber-surface, #fffbeb)', color: '#d97706', padding: '1px 6px', borderRadius: 4, fontWeight: 600, display: 'inline-block', marginTop: 4 }}>
                        ★ Featured
                      </span>
                    )}
                  </td>
                  {isSuper && <td className="small">{tenantName(a.tenant_id)}</td>}
                  <td className="small">{a.author_name || 'Editorial Team'}</td>
                  <td>
                    <Badge status={a.status} />
                  </td>
                  <td className="small muted">
                    {a.published_at ? fmtDate(a.published_at) : 'Not published'}
                  </td>
                  <td>
                    {canEdit && (
                      <div className="row" style={{ justifyContent: 'flex-end', gap: 6 }}>
                        {a.status !== 'PUBLISHED' && (
                          <Button size="sm" onClick={() => publishQuick(a)}>
                            Publish
                          </Button>
                        )}
                        <LinkButton size="sm" href={`/blog/${a.id}`}>
                          Edit
                        </LinkButton>
                        <ConfirmButton
                          size="sm"
                          variant="danger"
                          confirm={`Delete article “${a.title}”?`}
                          onConfirm={() => remove(a)}
                        >
                          Delete
                        </ConfirmButton>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
