import type { Metadata } from 'next';
import { getSite } from '@/lib/api';
import { applyTemplate, pageMetadata } from '@/lib/seo';
import { PageShell } from '@/components/Listing';
import { TrackMarker } from '@/components/TrackMarker';
import { CompareClient } from './CompareClient';

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return pageMetadata(site, {
    title: applyTemplate(site, 'Podcast Engine vs Transistor, Buzzsprout & Captivate'),
    description:
      'Compare multi-domain podcast hosting, 10 custom website themes, cross-site syndication, and pricing against Transistor.fm, Buzzsprout, and Captivate.',
    path: '/compare',
  });
}

export default async function ComparePage() {
  await getSite();

  return (
    <PageShell
      eyebrow="Platform Comparison & ROI"
      title="Podcast Engine™ vs Legacy Podcast Hosts"
      lead="See why multi-show creators, B2B brands, and agencies switch from single-site podcast hosts to a unified multi-domain publishing engine."
    >
      <TrackMarker />
      <div style={{ width: '100%' }}>
        <CompareClient />
      </div>
    </PageShell>
  );
}
