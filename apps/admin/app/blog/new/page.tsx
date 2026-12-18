'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { post } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import type { Article } from '@/lib/types';
import {
  Button,
  Card,
  Checkbox,
  Field,
  Input,
  PageHeader,
  Select,
  Textarea,
  useAction,
} from '@/components/ui';

export default function NewArticlePage() {
  const router = useRouter();
  const { can, scopeTenantId, tenants, user } = useAuth();
  const isSuper = can('SUPER_ADMIN');
  const defaultTenant = isSuper ? scopeTenantId ?? (tenants[0]?.id || 1) : user?.tenant_id ?? 1;

  const [tenantId, setTenantId] = useState(defaultTenant);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [authorName, setAuthorName] = useState(user?.name || '');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [tagsStr, setTagsStr] = useState('distribution, guides');
  const [featured, setFeatured] = useState(false);
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('PUBLISHED');
  const [activeTab, setActiveTab] = useState<'write' | 'preview'>('write');

  const { run, busy } = useAction();

  const handleTitleChange = (v: string) => {
    setTitle(v);
    if (!slug || slug === title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')) {
      setSlug(v.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
    }
  };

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

    const res = await run(() => post<{ data: { id: number; slug: string } }>('/articles', body), 'Article created successfully');
    if (res) {
      router.push('/blog');
    }
  };

  return (
    <>
      <PageHeader
        title="Write New Article"
        subtitle="Create a new blog post or distribution guide"
        back={{ href: '/blog', label: 'Back to Articles' }}
        actions={
          <div className="row" style={{ gap: 8 }}>
            <Button variant="default" onClick={() => router.push('/blog')}>
              Cancel
            </Button>
            <Button variant="primary" loading={busy} onClick={save}>
              {status === 'PUBLISHED' ? 'Publish Article' : 'Save as Draft'}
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
                onChange={(e) => handleTitleChange(e.target.value)}
                required
              />

              <Input
                label="URL Slug"
                placeholder="complete-guide-to-podcast-distribution-2026"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                hint="Will be published at /blog/[slug]"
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
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
