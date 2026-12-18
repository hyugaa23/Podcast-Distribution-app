import { NextResponse } from 'next/server';

export interface RssCheckItem {
  id: string;
  label: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
  weight: number;
}

export interface RssCheckResult {
  url: string;
  score: number;
  status_code: number;
  content_type: string;
  show: {
    title: string;
    description: string;
    author: string;
    email: string;
    language: string;
    category: string;
    explicit: string;
    artwork: string;
    link: string;
    episode_count: number;
    latest_episode_title: string;
    latest_episode_date: string;
  };
  directories: {
    spotify: boolean;
    apple: boolean;
    youtube: boolean;
    amazon: boolean;
    podcast_index: boolean;
  };
  checks: RssCheckItem[];
}

const rateLimit = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimit.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimit.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  if (entry.count >= 15) return true;
  entry.count++;
  return false;
}

function isBlockedHost(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!h || h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal')) {
    return true;
  }
  if (h === '::1' || h === '0.0.0.0' || h.startsWith('fe80:') || h.startsWith('fc') || h.startsWith('fd')) {
    return true;
  }
  const ipv4 = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const [, a, b] = ipv4.map(Number);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
  }
  return false;
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .trim();
}

function extractTag(xml: string, tagName: string): string {
  const escaped = tagName.replace(/[:]/g, '\\:');
  const re = new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)</${escaped}>`, 'i');
  const m = xml.match(re);
  return m ? decodeXmlEntities(m[1]) : '';
}

function extractAttr(xml: string, tagName: string, attrName: string): string {
  const escaped = tagName.replace(/[:]/g, '\\:');
  const re = new RegExp(`<${escaped}\\s[^>]*?\\b${attrName}=["']([^"']+)["'][^>]*?>`, 'i');
  const m = xml.match(re);
  return m ? decodeXmlEntities(m[1]) : '';
}

/**
 * POST /api/rss-check
 * Validates a public podcast RSS 2.0 feed for Spotify, Apple Podcasts, YouTube, and Amazon readiness.
 */
export async function POST(req: Request) {
  try {
    const clientIp =
      req.headers.get('x-real-ip') ||
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      'unknown';
    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        { error: 'Too many checks. Please wait a minute before trying again.' },
        { status: 429 },
      );
    }

    const body = await req.json().catch(() => ({}));
    const rawUrl = typeof body?.url === 'string' ? body.url.trim() : '';
    if (!rawUrl) {
      return NextResponse.json({ error: 'Please enter a valid RSS feed URL.' }, { status: 400 });
    }

    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return NextResponse.json({ error: 'Invalid URL format. Include https:// or http://.' }, { status: 400 });
    }

    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return NextResponse.json({ error: 'Only http:// and https:// URLs are supported.' }, { status: 400 });
    }
    if (isBlockedHost(parsed.hostname)) {
      return NextResponse.json({ error: 'Private or local network URLs are not allowed.' }, { status: 400 });
    }

    const res = await fetch(parsed.toString(), {
      method: 'GET',
      headers: {
        'User-Agent': 'PodcastEngine-RSS-Validator/1.0 (+https://podcastdistribution.net)',
        Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Feed returned HTTP ${res.status} (${res.statusText || 'Error'}). Ensure the URL is publicly accessible.` },
        { status: 422 },
      );
    }

    const resolvedUrl = res.url || parsed.toString();
    const finalHost = new URL(resolvedUrl).hostname;
    if (isBlockedHost(finalHost)) {
      return NextResponse.json({ error: 'Redirect to a private host is not allowed.' }, { status: 400 });
    }

    const contentLength = Number(res.headers.get('content-length') || '0');
    if (contentLength > 4 * 1024 * 1024) {
      return NextResponse.json({ error: 'RSS feed exceeds the 4 MB size limit.' }, { status: 422 });
    }

    const xml = await res.text();
    if (xml.length > 4 * 1024 * 1024) {
      return NextResponse.json({ error: 'RSS feed exceeds the 4 MB size limit.' }, { status: 422 });
    }

    const hasRssRoot = /<rss[\s>]/i.test(xml) && /<channel[\s>]/i.test(xml);
    if (!hasRssRoot) {
      return NextResponse.json(
        { error: 'The URL did not return a valid RSS 2.0 <rss><channel> XML document.' },
        { status: 422 },
      );
    }

    const channelHeader = xml.split(/<item[\s>]/i)[0] || xml;
    const itemMatches = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || [];

    const title = extractTag(channelHeader, 'title');
    const description = extractTag(channelHeader, 'description') || extractTag(channelHeader, 'itunes:summary');
    const author = extractTag(channelHeader, 'itunes:author') || extractTag(channelHeader, 'managingEditor');
    const ownerBlock = extractTag(channelHeader, 'itunes:owner');
    const email = extractTag(ownerBlock, 'itunes:email');
    const language = extractTag(channelHeader, 'language');
    const category = extractAttr(channelHeader, 'itunes:category', 'text');
    const explicit = extractTag(channelHeader, 'itunes:explicit');
    const artwork =
      extractAttr(channelHeader, 'itunes:image', 'href') ||
      extractTag(extractTag(channelHeader, 'image'), 'url');
    const link = extractTag(channelHeader, 'link');

    const firstItem = itemMatches[0] || '';
    const latestTitle = extractTag(firstItem, 'title');
    const latestDate = extractTag(firstItem, 'pubDate');

    let itemsWithEnclosure = 0;
    let itemsWithGuid = 0;
    let itemsWithDuration = 0;
    for (const item of itemMatches) {
      if (/<enclosure\s[^>]*url=["'][^"']+["']/i.test(item)) itemsWithEnclosure++;
      if (/<guid(?:\s[^>]*)?>[\s\S]+?<\/guid>/i.test(item)) itemsWithGuid++;
      if (/<itunes:duration>/i.test(item)) itemsWithDuration++;
    }

    const checks: RssCheckItem[] = [
      {
        id: 'https',
        label: 'HTTPS Feed Transport',
        status: resolvedUrl.startsWith('https://') ? 'pass' : 'warn',
        detail: resolvedUrl.startsWith('https://')
          ? 'Served securely over HTTPS.'
          : 'Served over HTTP. Apple Podcasts & Spotify strongly recommend HTTPS.',
        weight: 10,
      },
      {
        id: 'title_desc',
        label: 'Show Title & Description',
        status: title && description ? 'pass' : title ? 'warn' : 'fail',
        detail:
          title && description
            ? `"${title}" has both title and description.`
            : 'Missing <title> or <description> in <channel>.',
        weight: 15,
      },
      {
        id: 'artwork',
        label: 'Podcast Cover Artwork (<itunes:image>)',
        status: artwork.startsWith('https://') ? 'pass' : artwork ? 'warn' : 'fail',
        detail: artwork
          ? `Artwork found (${artwork.slice(0, 70)}${artwork.length > 70 ? '…' : ''}).`
          : 'Missing <itunes:image href="..."> required by Apple Podcasts & Spotify (1400×1400 to 3000×3000 px).',
        weight: 15,
      },
      {
        id: 'owner_email',
        label: 'Owner Verification Email (<itunes:email>)',
        status: email.includes('@') ? 'pass' : 'fail',
        detail: email.includes('@')
          ? `Owner email present (${email}) for directory ownership verification.`
          : 'Missing <itunes:owner><itunes:email>. Required by Apple Podcasts & Spotify to claim your show.',
        weight: 15,
      },
      {
        id: 'category_lang',
        label: 'Category & Language Metadata',
        status: category && language ? 'pass' : category || language ? 'warn' : 'fail',
        detail:
          category && language
            ? `Category "${category}" · Language "${language}".`
            : 'Missing <itunes:category> or <language> tag.',
        weight: 10,
      },
      {
        id: 'explicit',
        label: 'Explicit Content Tag (<itunes:explicit>)',
        status: explicit ? 'pass' : 'warn',
        detail: explicit
          ? `Set to "${explicit}".`
          : 'Missing <itunes:explicit> (true/false). Required by Apple Podcasts.',
        weight: 5,
      },
      {
        id: 'episodes',
        label: 'Published Episodes & Audio Enclosures',
        status:
          itemMatches.length > 0 && itemsWithEnclosure === itemMatches.length
            ? 'pass'
            : itemMatches.length > 0
              ? 'warn'
              : 'fail',
        detail:
          itemMatches.length === 0
            ? 'No <item> episodes found. Directories require at least 1 published episode with an audio <enclosure>.'
            : `${itemMatches.length} episode(s) found; ${itemsWithEnclosure}/${itemMatches.length} have valid audio enclosures.`,
        weight: 20,
      },
      {
        id: 'guids',
        label: 'Permanent Episode GUIDs & Durations',
        status:
          itemMatches.length > 0 && itemsWithGuid === itemMatches.length && itemsWithDuration === itemMatches.length
            ? 'pass'
            : itemMatches.length > 0 && itemsWithGuid === itemMatches.length
              ? 'warn'
              : 'fail',
        detail:
          itemMatches.length === 0
            ? 'Add at least 1 episode to validate GUIDs.'
            : `${itemsWithGuid}/${itemMatches.length} episodes have <guid>, ${itemsWithDuration}/${itemMatches.length} have <itunes:duration>.`,
        weight: 10,
      },
    ];

    let score = 0;
    for (const c of checks) {
      if (c.status === 'pass') score += c.weight;
      else if (c.status === 'warn') score += Math.round(c.weight * 0.5);
    }

    const coreReady =
      Boolean(title) &&
      Boolean(artwork) &&
      itemMatches.length > 0 &&
      itemsWithEnclosure > 0 &&
      itemsWithGuid === itemMatches.length;

    const result: RssCheckResult = {
      url: resolvedUrl,
      score,
      status_code: res.status,
      content_type: res.headers.get('content-type') || 'application/xml',
      show: {
        title,
        description: description.replace(/<[^>]+>/g, '').slice(0, 220),
        author,
        email,
        language,
        category,
        explicit,
        artwork,
        link,
        episode_count: itemMatches.length,
        latest_episode_title: latestTitle,
        latest_episode_date: latestDate,
      },
      directories: {
        spotify: coreReady && Boolean(email),
        apple: coreReady && Boolean(email) && Boolean(category) && Boolean(explicit),
        youtube: coreReady && resolvedUrl.startsWith('https://'),
        amazon: coreReady && Boolean(email),
        podcast_index: coreReady,
      },
      checks,
    };

    return NextResponse.json({ data: result });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to fetch RSS feed.';
    return NextResponse.json(
      { error: msg.includes('abort') || msg.includes('timeout') ? 'Feed request timed out after 8 seconds.' : msg },
      { status: 502 },
    );
  }
}
