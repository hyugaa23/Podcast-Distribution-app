import type { Metadata } from 'next';
import Link from 'next/link';
import { EmptyState } from '@podcast/ui';
import { getSite, listArticles } from '@/lib/api';
import { applyTemplate, pageMetadata } from '@/lib/seo';
import { PageShell } from '@/components/Listing';
import { TrackMarker } from '@/components/TrackMarker';

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return pageMetadata(site, {
    title: applyTemplate(site, 'Blog & Guides'),
    description: `Latest insights, growth strategies, and podcast distribution guides from ${site.tenant.name}.`,
    path: '/blog',
  });
}

function calcReadTime(text: string) {
  const words = text.trim().split(/\s+/).length;
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} min read`;
}

function formatDate(iso?: string | null) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default async function BlogIndexPage({ searchParams }: { searchParams: Promise<{ tag?: string }> }) {
  const { tag } = await searchParams;
  const [site, articles] = await Promise.all([getSite(), listArticles(tag)]);

  const featured = !tag && articles.find((a) => a.featured) ? articles.find((a) => a.featured) : null;
  const remaining = featured ? articles.filter((a) => a.id !== featured.id) : articles;

  // Extract all unique tags
  const allTags = Array.from(new Set(articles.flatMap((a) => a.tags || []))).slice(0, 10);

  return (
    <PageShell
      title="Blog & Insights"
      lead={`Distribution strategies, podcasting tips, and news from ${site.tenant.name}.`}
      eyebrow="Knowledge Base"
    >
      <TrackMarker />

      {/* Tag filtering pills */}
      {allTags.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 32, alignItems: 'center' }}>
          <Link
            href="/blog"
            style={{
              padding: '6px 14px',
              borderRadius: 20,
              fontSize: '0.85rem',
              fontWeight: 600,
              textDecoration: 'none',
              background: !tag ? 'var(--pe-accent, #6366f1)' : 'rgba(255,255,255,0.06)',
              color: !tag ? '#fff' : 'inherit',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            All Articles
          </Link>
          {allTags.map((t) => (
            <Link
              key={t}
              href={`/blog?tag=${encodeURIComponent(t)}`}
              style={{
                padding: '6px 14px',
                borderRadius: 20,
                fontSize: '0.85rem',
                fontWeight: 600,
                textDecoration: 'none',
                background: tag === t ? 'var(--pe-accent, #6366f1)' : 'rgba(255,255,255,0.06)',
                color: tag === t ? '#fff' : 'inherit',
                border: '1px solid rgba(255,255,255,0.1)',
              }}
            >
              #{t}
            </Link>
          ))}
        </div>
      )}

      {articles.length === 0 ? (
        <EmptyState>No articles published yet. Check back soon!</EmptyState>
      ) : (
        <>
          {/* Featured Article Banner */}
          {featured && (
            <article
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: 28,
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 16,
                padding: 24,
                marginBottom: 40,
                alignItems: 'center',
              }}
            >
              {featured.cover_image_url && (
                <Link href={`/blog/${featured.slug}`} style={{ overflow: 'hidden', borderRadius: 12 }}>
                  <img
                    src={featured.cover_image_url}
                    alt={featured.title}
                    style={{
                      width: '100%',
                      height: 280,
                      objectFit: 'cover',
                      borderRadius: 12,
                      transition: 'transform 0.3s ease',
                    }}
                  />
                </Link>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      background: 'rgba(99, 102, 241, 0.15)',
                      color: 'var(--pe-accent, #818cf8)',
                      padding: '3px 8px',
                      borderRadius: 6,
                    }}
                  >
                    Featured
                  </span>
                  <span style={{ fontSize: '0.85rem', opacity: 0.6 }}>
                    {formatDate(featured.published_at)} • {calcReadTime(featured.content || featured.excerpt)}
                  </span>
                </div>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 800, lineHeight: 1.25, margin: 0 }}>
                  <Link href={`/blog/${featured.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    {featured.title}
                  </Link>
                </h2>
                <p style={{ opacity: 0.8, fontSize: '1rem', lineHeight: 1.6, margin: 0 }}>{featured.excerpt}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                  <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>By {featured.author_name}</span>
                  <Link
                    href={`/blog/${featured.slug}`}
                    style={{
                      fontWeight: 700,
                      color: 'var(--pe-accent, #818cf8)',
                      textDecoration: 'none',
                    }}
                  >
                    Read Story →
                  </Link>
                </div>
              </div>
            </article>
          )}

          {/* Grid of articles */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: 24,
            }}
          >
            {remaining.map((a) => (
              <article
                key={a.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 14,
                  overflow: 'hidden',
                  transition: 'border-color 0.2s, transform 0.2s',
                }}
              >
                {a.cover_image_url ? (
                  <Link href={`/blog/${a.slug}`}>
                    <img
                      src={a.cover_image_url}
                      alt={a.title}
                      style={{ width: '100%', height: 180, objectFit: 'cover' }}
                    />
                  </Link>
                ) : (
                  <div
                    style={{
                      width: '100%',
                      height: 140,
                      background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(168,85,247,0.2))',
                    }}
                  />
                )}
                <div style={{ padding: 20, display: 'flex', flexDirection: 'column', flex: 1, gap: 10 }}>
                  <div style={{ fontSize: '0.8rem', opacity: 0.6 }}>
                    {formatDate(a.published_at)} • {calcReadTime(a.content || a.excerpt)}
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, lineHeight: 1.35 }}>
                    <Link href={`/blog/${a.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                      {a.title}
                    </Link>
                  </h3>
                  {a.excerpt && (
                    <p
                      style={{
                        fontSize: '0.92rem',
                        opacity: 0.75,
                        lineHeight: 1.5,
                        margin: 0,
                        flex: 1,
                      }}
                    >
                      {a.excerpt}
                    </p>
                  )}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: 12,
                      paddingTop: 12,
                      borderTop: '1px solid rgba(255,255,255,0.06)',
                    }}
                  >
                    <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{a.author_name}</span>
                    <Link
                      href={`/blog/${a.slug}`}
                      style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--pe-accent, #818cf8)', textDecoration: 'none' }}
                    >
                      Read →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </PageShell>
  );
}
