import type { Metadata } from 'next';
import { getTheme } from '@podcast/themes';
import { getHome, getSite } from '@/lib/api';
import { pageMetadata, siteName } from '@/lib/seo';
import { TrackMarker } from '@/components/TrackMarker';

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return pageMetadata(site, { title: site.seo.site_title || siteName(site), path: '/' });
}

export default async function HomePage() {
  const [site, home] = await Promise.all([getSite(), getHome()]);
  const theme = getTheme(site.theme.key);
  const isSaaS =
    site.tenant?.slug === 'podcastdistribution' ||
    Boolean(site.primary_domain && site.primary_domain.includes('podcastdistribution')) ||
    Boolean(site.tenant?.name?.includes('Podcast Engine'));

  const saasJsonLd = isSaaS
    ? {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'Podcast Engine',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        url: site.base_url,
        description:
          'Multi-domain podcast publishing, automated RSS 2.0 hosting, and 30+ directory distribution platform.',
        offers: [
          { '@type': 'Offer', name: 'Starter', price: '19.00', priceCurrency: 'USD' },
          { '@type': 'Offer', name: 'Growth', price: '49.00', priceCurrency: 'USD' },
          { '@type': 'Offer', name: 'Enterprise', price: '149.00', priceCurrency: 'USD' },
        ],
      }
    : null;

  return (
    <>
      <TrackMarker />
      {saasJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(saasJsonLd).replace(/</g, '\\u003c') }}
        />
      )}
      <theme.Home site={site} home={home} />
    </>
  );
}
