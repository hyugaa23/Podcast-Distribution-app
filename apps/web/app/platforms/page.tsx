import type { Metadata } from 'next';
import { getSite } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';
import PlatformsClient, { type PublicPlatform } from './PlatformsClient';

export const dynamic = 'force-dynamic';

const API_BASE = (
  process.env.API_INTERNAL_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://127.0.0.1:8080'
).replace(/\/+$/, '');

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return pageMetadata(site, {
    title: 'Supported Podcast Distribution Sites (83+ Directories)',
    description:
      'Explore all 83+ podcast directories and listening apps supported by Podcast Engine, including Spotify, Apple Podcasts, Amazon Music, Audible, YouTube Music, and Pocket Casts.',
    path: '/platforms',
  });
}

async function fetchPlatforms(host: string): Promise<PublicPlatform[]> {
  try {
    const res = await fetch(`${API_BASE}/api/public/platforms`, {
      headers: { 'X-Forwarded-Host': host },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.data) ? json.data : [];
  } catch {
    return [];
  }
}

export default async function PlatformsPage() {
  const site = await getSite();
  const host = site.primary_domain || 'podcastdistribution.net';
  const platforms = await fetchPlatforms(host);

  return <PlatformsClient initialPlatforms={platforms} />;
}
