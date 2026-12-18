import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getArticle, getSite } from '@/lib/api';
import { applyTemplate, pageMetadata, siteName } from '@/lib/seo';
import { TrackMarker } from '@/components/TrackMarker';
import { ArticleSidebar } from './ArticleSidebar';
import type { TocItem } from './types';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [site, article] = await Promise.all([
    getSite(),
    getArticle(slug).catch(() => null),
  ]);

  if (!article) return { title: 'Article Not Found' };

  return pageMetadata(site, {
    title: applyTemplate(site, article.title),
    description: article.excerpt || article.title,
    path: `/blog/${article.slug}`,
    image: article.cover_image_url || undefined,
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
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeHref(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (/^(https?:\/\/|\/|#)/i.test(trimmed)) {
    return escapeHtml(trimmed);
  }
  return '#';
}

function formatInline(str: string): string {
  return escapeHtml(str)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.+?)__/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/_(.+?)_/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code style="background:rgba(255,255,255,0.08);padding:2px 6px;border-radius:4px;font-family:monospace;font-size:0.9em;color:#e2e8f0;">$1</code>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label, url) => `<a href="${safeHref(url)}" target="_blank" rel="noopener noreferrer" style="color:#38bdf8;text-decoration:underline;text-underline-offset:3px;">${label}</a>`);
}

function parseMarkdownWithToc(raw?: string | null): { html: string; toc: TocItem[] } {
  if (!raw) return { html: '', toc: [] };
  const text = raw.replace(/\\r\\n/g, '\n').replace(/\\n/g, '\n').replace(/\r\n/g, '\n');
  const blocks = text.split(/\n\s*\n/);
  const htmlBlocks: string[] = [];
  const toc: TocItem[] = [];
  const seenIds = new Set<string>();

  function makeSlug(str: string): string {
    let s = str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    if (!s) s = 'section';
    let unique = s;
    let counter = 1;
    while (seenIds.has(unique)) {
      unique = `${s}-${counter++}`;
    }
    seenIds.add(unique);
    return unique;
  }

  for (const block of blocks) {
    const trimmed = block.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith('### ')) {
      const headingText = trimmed.slice(4).trim();
      const id = makeSlug(headingText);
      toc.push({ id, text: headingText, level: 3 });
      htmlBlocks.push(
        `<h3 id="${id}" style="font-size:1.35rem;font-weight:700;margin:2rem 0 0.85rem;line-height:1.4;color:#f8fafc;scroll-margin-top:100px;">${formatInline(headingText)}</h3>`
      );
    } else if (trimmed.startsWith('## ')) {
      const headingText = trimmed.slice(3).trim();
      const id = makeSlug(headingText);
      toc.push({ id, text: headingText, level: 2 });
      htmlBlocks.push(
        `<h2 id="${id}" style="font-size:1.75rem;font-weight:700;margin:2.75rem 0 1rem;line-height:1.35;color:#ffffff;border-bottom:1px solid rgba(255,255,255,0.08);padding-bottom:10px;scroll-margin-top:100px;">${formatInline(headingText)}</h2>`
      );
    } else if (trimmed.startsWith('# ')) {
      const headingText = trimmed.slice(2).trim();
      const id = makeSlug(headingText);
      htmlBlocks.push(
        `<h1 id="${id}" style="font-size:2.2rem;font-weight:800;margin:2.75rem 0 1.25rem;line-height:1.3;color:#ffffff;scroll-margin-top:100px;">${formatInline(headingText)}</h1>`
      );
    } else if (trimmed.startsWith('> ')) {
      const quoteText = trimmed.split('\n').map((l) => l.replace(/^>\s*/, '')).join(' ');
      htmlBlocks.push(
        `<blockquote style="border-left:4px solid #38bdf8;padding:14px 20px;margin:1.75rem 0;background:rgba(56,189,248,0.04);border-radius:0 10px 10px 0;font-style:italic;color:#e2e8f0;line-height:1.75;">${formatInline(quoteText)}</blockquote>`
      );
    } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const items = trimmed.split('\n').filter((l) => l.trim().match(/^[-*]\s+/));
      const lis = items.map((l) => `<li style="margin-bottom:10px;line-height:1.75;color:#cbd5e1;">${formatInline(l.replace(/^[-*]\s+/, ''))}</li>`).join('');
      htmlBlocks.push(`<ul style="padding-left:24px;margin:1.25rem 0 1.75rem;list-style-type:disc;">${lis}</ul>`);
    } else if (/^\d+\.\s+/.test(trimmed)) {
      const items = trimmed.split('\n').filter((l) => l.trim().match(/^\d+\.\s+/));
      const lis = items.map((l) => `<li style="margin-bottom:10px;line-height:1.75;color:#cbd5e1;">${formatInline(l.replace(/^\d+\.\s+/, ''))}</li>`).join('');
      htmlBlocks.push(`<ol style="padding-left:24px;margin:1.25rem 0 1.75rem;list-style-type:decimal;">${lis}</ol>`);
    } else {
      const p = trimmed.split('\n').map((l) => formatInline(l)).join('<br/>');
      htmlBlocks.push(`<p style="margin:0 0 1.5rem;line-height:1.8;color:#cbd5e1;font-size:1.06rem;">${p}</p>`);
    }
  }

  return { html: htmlBlocks.join('\n'), toc };
}

export default async function SingleArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [site, article] = await Promise.all([
    getSite(),
    getArticle(slug).catch(() => null),
  ]);

  if (!article) notFound();

  const { html, toc } = parseMarkdownWithToc(article.content);
  const readTime = calcReadTime(article.content || article.excerpt);
  const publishedDate = formatDate(article.published_at);
  const primaryCategory = (article.tags && article.tags[0]) || 'Guides';
  const articleUrl = `${site.base_url}/blog/${article.slug}`;
  const authorName = article.author_name || 'Podcast Distribution Team';
  const authorRole = 'Audio Syndication & Growth Specialist';
  const authorInitials = authorName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('') || 'PD';

  // Schema.org Structured Data
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: site.base_url,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: `${site.base_url}/blog`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: primaryCategory.toUpperCase(),
        item: `${site.base_url}/blog?tag=${encodeURIComponent(primaryCategory.toLowerCase())}`,
      },
    ],
  };

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.excerpt,
    image: article.cover_image_url || undefined,
    datePublished: article.published_at,
    dateModified: article.updated_at || article.published_at,
    author: {
      '@type': 'Person',
      name: authorName,
      jobTitle: authorRole,
    },
    publisher: {
      '@type': 'Organization',
      name: siteName(site),
      logo: site.branding.logo_url
        ? {
            '@type': 'ImageObject',
            url: site.branding.logo_url,
          }
        : undefined,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
  };

  return (
    <div style={{ maxWidth: 1160, margin: '0 auto', padding: '36px 20px 80px' }}>
      <TrackMarker />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, '\\u003c') }}
      />

      {/* Responsive layout styles for Blog page */}
      <style>{`
        .tb-blog-grid {
          display: grid;
          grid-template-columns: 260px minmax(0, 1fr);
          gap: 48px;
          align-items: start;
        }
        @media (max-width: 1023px) {
          .tb-blog-grid {
            grid-template-columns: 1fr !important;
            gap: 24px !important;
          }
          .tb-blog-sidebar {
            display: none !important;
          }
          .tb-mobile-toc-bar {
            display: block !important;
          }
        }
      `}</style>

      {/* SEO-Optimized Shallow Breadcrumb (seotool.im style) */}
      <nav
        aria-label="Breadcrumb"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: '11px',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          marginBottom: 18,
        }}
      >
        <Link
          href="/blog"
          style={{
            textDecoration: 'none',
            color: '#64748b',
            transition: 'color 0.15s ease',
          }}
        >
          BLOGS
        </Link>
        <span style={{ color: '#475569', fontSize: '9px' }}>›</span>
        <Link
          href={`/blog?tag=${encodeURIComponent(primaryCategory.toLowerCase())}`}
          style={{
            textDecoration: 'none',
            color: '#38bdf8',
            fontWeight: 700,
          }}
        >
          {primaryCategory.toUpperCase()}
        </Link>
      </nav>

      {/* Article Header (Title, Excerpt, Metadata) */}
      <header style={{ marginBottom: 32 }}>
        <h1
          style={{
            fontSize: 'clamp(2rem, 4vw, 2.75rem)',
            fontWeight: 800,
            lineHeight: 1.22,
            letterSpacing: '-0.025em',
            color: '#ffffff',
            margin: '0 0 16px',
          }}
        >
          {article.title}
        </h1>

        {article.excerpt && (
          <p
            style={{
              fontSize: '1.18rem',
              lineHeight: 1.6,
              color: '#94a3b8',
              margin: '0 0 20px',
              maxWidth: 820,
            }}
          >
            {article.excerpt}
          </p>
        )}

        {/* Metadata Row (Published Date & Read Time with Icons) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            fontSize: '0.85rem',
            color: '#94a3b8',
            flexWrap: 'wrap',
          }}
        >
          {publishedDate && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span>Published: {publishedDate}</span>
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span>Read Time: {readTime}</span>
          </div>
        </div>
      </header>

      {/* Cover Image */}
      {article.cover_image_url && (
        <div
          style={{
            marginBottom: 40,
            borderRadius: 16,
            overflow: 'hidden',
            border: '1px solid rgba(255,255,255,0.08)',
            background: '#090e1a',
          }}
        >
          <img
            src={article.cover_image_url}
            alt={article.title}
            style={{
              width: '100%',
              maxHeight: 480,
              objectFit: 'cover',
              display: 'block',
            }}
          />
        </div>
      )}

      {/* Two-Column Layout (Sidebar + Article Body) */}
      <div className="tb-blog-grid">
        {/* Sticky Sidebar (Written by, Share, Table of Contents) */}
        <ArticleSidebar
          toc={toc}
          authorName={authorName}
          authorRole={authorRole}
          articleUrl={articleUrl}
          articleTitle={article.title}
        />

        {/* Main Content Column */}
        <main style={{ minWidth: 0 }}>
          {/* Article Markdown Prose */}
          <div
            className="pe-prose"
            dangerouslySetInnerHTML={{ __html: html }}
          />

          {/* Tags Footer */}
          {article.tags && article.tags.length > 0 && (
            <div
              style={{
                display: 'flex',
                gap: 8,
                flexWrap: 'wrap',
                marginTop: 36,
                paddingTop: 24,
                borderTop: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              {article.tags.map((t) => (
                <Link
                  key={t}
                  href={`/blog?tag=${encodeURIComponent(t)}`}
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    background: 'rgba(56,189,248,0.1)',
                    color: '#38bdf8',
                    padding: '3px 12px',
                    borderRadius: 999,
                    textDecoration: 'none',
                    border: '1px solid rgba(56,189,248,0.2)',
                  }}
                >
                  #{t}
                </Link>
              ))}
            </div>
          )}

          {/* About the Author Box (seotool.im style) */}
          <section
            style={{
              marginTop: 48,
              borderRadius: 16,
              border: '1px solid rgba(255,255,255,0.08)',
              background: '#0d1527',
              padding: '28px 24px',
            }}
          >
            <h3
              style={{
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: '#64748b',
                margin: '0 0 16px',
              }}
            >
              ABOUT THE AUTHOR
            </h3>
            <div
              style={{
                display: 'flex',
                gap: 20,
                alignItems: 'flex-start',
                flexWrap: 'wrap',
              }}
            >
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.4rem',
                  fontWeight: 800,
                  color: '#fff',
                  flexShrink: 0,
                  border: '2px solid rgba(56,189,248,0.3)',
                }}
              >
                {authorInitials}
              </div>
              <div style={{ flex: 1, minWidth: 260 }}>
                <h4
                  style={{
                    fontSize: '1.2rem',
                    fontWeight: 700,
                    color: '#ffffff',
                    margin: '0 0 4px',
                  }}
                >
                  {authorName}
                </h4>
                <p
                  style={{
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    color: '#38bdf8',
                    margin: '0 0 10px',
                  }}
                >
                  {authorRole}
                </p>
                <p
                  style={{
                    fontSize: '0.92rem',
                    lineHeight: 1.65,
                    color: '#cbd5e1',
                    margin: '0 0 14px',
                  }}
                >
                  Helping podcast creators, independent publishers, and audio networks distribute,
                  syndicate, and scale their reach across 30+ verified global podcast directories
                  with automated RSS pipelines and analytics.
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: '0.82rem' }}>
                  <a
                    href="https://x.com"
                    target="_blank"
                    rel="noreferrer noopener"
                    style={{ color: '#38bdf8', textDecoration: 'none', fontWeight: 600 }}
                  >
                    Follow on X →
                  </a>
                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noreferrer noopener"
                    style={{ color: '#38bdf8', textDecoration: 'none', fontWeight: 600 }}
                  >
                    LinkedIn Profile →
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* CTA Box */}
          <div
            style={{
              marginTop: 40,
              padding: '32px 24px',
              background: 'linear-gradient(135deg, rgba(37,99,235,0.12), rgba(14,165,233,0.1))',
              borderRadius: 16,
              border: '1px solid rgba(56,189,248,0.2)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: 14,
            }}
          >
            <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800, color: '#ffffff' }}>
              Ready to distribute your podcast everywhere?
            </h3>
            <p style={{ margin: 0, color: '#94a3b8', maxWidth: 560, fontSize: '0.95rem', lineHeight: 1.6 }}>
              Syndicate your podcast feed to Spotify, Apple Podcasts, Amazon Music, YouTube Music, and 30+ verified directories with automatic validation.
            </p>
            <Link
              href="/"
              style={{
                marginTop: 6,
                padding: '12px 24px',
                background: '#2563eb',
                color: '#fff',
                borderRadius: 8,
                fontWeight: 700,
                fontSize: '0.92rem',
                textDecoration: 'none',
                boxShadow: '0 4px 14px rgba(37, 99, 235, 0.4)',
              }}
            >
              Explore All Podcasts & Distribution →
            </Link>
          </div>

          {/* Back to Blog */}
          <div style={{ marginTop: 32, textAlign: 'center' }}>
            <Link
              href="/blog"
              style={{
                textDecoration: 'none',
                color: '#38bdf8',
                fontWeight: 600,
                fontSize: '0.92rem',
              }}
            >
              ← Back to all articles
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}
