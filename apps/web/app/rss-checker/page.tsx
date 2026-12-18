import type { Metadata } from 'next';
import { getSite } from '@/lib/api';
import { applyTemplate, pageMetadata } from '@/lib/seo';
import { PageShell } from '@/components/Listing';
import { TrackMarker } from '@/components/TrackMarker';
import { RssCheckerClient } from './RssCheckerClient';

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return pageMetadata(site, {
    title: applyTemplate(site, 'Free Podcast RSS Feed Health Checker'),
    description:
      'Validate your podcast RSS 2.0 feed for Spotify, Apple Podcasts, YouTube Music, Amazon Music, and Podcast Index readiness in seconds.',
    path: '/rss-checker',
  });
}

export default async function RssCheckerPage() {
  const site = await getSite();

  const webAppJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Podcast Engine Free RSS Feed Health Checker',
    url: `${site.base_url}/rss-checker`,
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description:
      'Free online podcast RSS 2.0 feed validator for Apple Podcasts, Spotify, YouTube Music, Amazon Music, and Podcast Index.',
  };

  return (
    <PageShell
      eyebrow="Free Diagnostic Tool"
      title="Free Podcast RSS Health Checker"
      lead="Paste your RSS feed URL to audit Apple Podcasts, Spotify, YouTube Music, and Amazon Music compliance in seconds."
    >
      <TrackMarker />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd).replace(/</g, '\\u003c') }}
      />
      <div style={{ width: '100%' }}>
        <RssCheckerClient />
        <p style={{ marginTop: 20, fontSize: '0.84rem', color: '#64748b' }}>
          Powered by {site.tenant.name} · Automated RSS 2.0 validation &amp; multi-directory syndication.
        </p>
      </div>
    </PageShell>
  );
}
