'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { del, get, post, put } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import type { Article } from '@/lib/types';
import {
  Button,
  Card,
  Checkbox,
  ConfirmButton,
  ErrorBox,
  Field,
  Input,
  PageHeader,
  Select,
  Spinner,
  Textarea,
  fmtDate,
  useAction,
  useAsync,
} from '@/components/ui';

export default function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { can, tenants } = useAuth();
  const isSuper = can('SUPER_ADMIN');

  const { data: article, error, loading, reload } = useAsync(() => get<Article>(`/articles/${id}`), [id]);

  const [tenantId, setTenantId] = useState<number>(0);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [tagsStr, setTagsStr] = useState('');
  const [featured, setFeatured] = useState(false);
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('DRAFT');
  const [activeTab, setActiveTab] = useState<'write' | 'preview'>('write');

  useEffect(() => {
    if (article) {
      setTenantId(article.tenant_id);
      setTitle(article.title);
      setSlug(article.slug);
      setAuthorName(article.author_name || '');
      setExcerpt(article.excerpt || '');
      setContent(article.content || '');
      setCoverImageUrl(article.cover_image_url || '');
      setTagsStr((article.tags || []).join(', '));
      setFeatured(article.featured || false);
      setStatus(article.status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT');
    }
  }, [article]);

  const { run, busy } = useAction();

  const save = async () => {
    if (!title.trim()) {
      alert('Title is required');
      return;
    }
    const tags = tagsStr
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const body = {
      tenant_id: tenantId,
      title: title.trim(),
      slug: (slug.trim() || title.trim()).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      excerpt: excerpt.trim(),
      content: content.trim(),
      cover_image_url: coverImageUrl.trim(),
      author_name: authorName.trim(),
      tags,
      featured,
      status,
    };

    const ok = await run(() => put(`/articles/${id}`, body), 'Article saved successfully');
    if (ok) {
      reload();
    }
  };

  const remove = async () => {
    const ok = await run(async () => {
      await del(`/articles/${id}`);
      return true;
    }, 'Article deleted');
    if (ok) {
      router.push('/blog');
    }
  };

  if (loading && !article) return <Spinner />;
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!article) return <p>Article not found.</p>;

  return (
    <>
      <PageHeader
        title={`Edit: ${article.title}`}
        subtitle={`Last updated ${fmtDate(article.updated_at, true)}`}
        back={{ href: '/blog', label: 'Back to Articles' }}
        actions={
          <div className="row" style={{ gap: 8 }}>
            <ConfirmButton
              variant="danger"
              confirm={`Permanently delete “${article.title}”?`}
              onConfirm={remove}
            >
              Delete
            </ConfirmButton>
            <Button variant="primary" loading={busy} onClick={save}>
              Save Changes
            </Button>
          </div>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
        {/* Main Editor Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Card title="Article Content">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Input
                label="Article Title"
                placeholder="e.g. Complete Guide to Podcast Distribution in 2026"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <Input
                label="URL Slug"
                placeholder="complete-guide-to-podcast-distribution-2026"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                hint="Published at /blog/[slug]"
              />

              <Textarea
                label="Short Excerpt"
                placeholder="A compelling 1-2 sentence summary displayed on blog index and preview cards..."
                rows={3}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
              />

              <Field label="Content (Markdown / HTML)">
                {() => (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div className="row" style={{ gap: 8, borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>
                      <button
                        type="button"
                        className={`btn btn--sm ${activeTab === 'write' ? 'btn--primary' : 'btn--default'}`}
                        onClick={() => setActiveTab('write')}
                      >
                        Write
                      </button>
                      <button
                        type="button"
                        className={`btn btn--sm ${activeTab === 'preview' ? 'btn--primary' : 'btn--default'}`}
                        onClick={() => setActiveTab('preview')}
                      >
                        Preview
                      </button>
                    </div>

                    {activeTab === 'write' ? (
                      <textarea
                        className="input"
                        rows={16}
                        style={{ fontFamily: 'monospace', fontSize: '0.95rem', lineHeight: 1.5, resize: 'vertical' }}
                        placeholder="Write your article in Markdown or HTML..."
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                      />
                    ) : (
                      <div
                        className="prose"
                        style={{
                          minHeight: 300,
                          padding: 16,
                          border: '1px solid var(--border)',
                          borderRadius: 8,
                          background: 'var(--surface-sunken, #f9fafb)',
                          whiteSpace: 'pre-wrap',
                        }}
                      >
                        {content || <em className="muted">No content to preview yet.</em>}
                      </div>
                    )}
                  </div>
                )}
              </Field>
            </div>
          </Card>
        </div>

        {/* Sidebar Settings Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Card title="Publishing Settings">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {isSuper && (
                <Select
                  label="Target Website"
                  value={tenantId}
                  onChange={(e) => setTenantId(Number(e.target.value))}
                  options={tenants.map((t) => ({ value: t.id, label: t.name }))}
                />
              )}

              <Select
                label="Status"
                value={status}
                onChange={(e) => setStatus(e.target.value as 'DRAFT' | 'PUBLISHED')}
                options={[
                  { value: 'PUBLISHED', label: 'Published (Live)' },
                  { value: 'DRAFT', label: 'Draft (Hidden)' },
                ]}
              />

              <Input
                label="Author Name"
                placeholder="e.g. Editorial Team, John Doe"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
              />

              <Input
                label="Cover Image URL"
                placeholder="https://images.unsplash.com/..."
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
              />

              {coverImageUrl && (
                <div style={{ marginTop: -6, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' }}>
                  <img
                    src={coverImageUrl}
                    alt="Cover preview"
                    style={{ width: '100%', height: 140, objectFit: 'cover' }}
                  />
                </div>
              )}

              <Input
                label="Tags (comma-separated)"
                placeholder="distribution, tips, guide, seo"
                value={tagsStr}
                onChange={(e) => setTagsStr(e.target.value)}
              />

              <div style={{ paddingTop: 6 }}>
                <Checkbox
                  label="Featured Article"
                  checked={featured}
                  onChange={setFeatured}
                  hint="Highlight at the top of the blog directory"
                />
              </div>

              {article.published_at && (
                <div className="small muted" style={{ marginTop: 8 }}>
                  Originally published on {fmtDate(article.published_at, true)}
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
