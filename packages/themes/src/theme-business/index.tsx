// Theme 08 — Business (PRD §41): professional, clean, corporate typography, blue/neutral
// defaults and featured industry topics. White top navigation, SaaS-style split hero with
// KPI stats, bordered cards and table-like episode lists, report-style episode pages and a
// floating, centred player dock.
import type { Theme, EpisodeCardProps, EpisodePageProps, HomeProps, LayoutProps, PodcastCardProps, PodcastPageProps } from '../contract';
import type { CategorySummary, Episode, HomeData, HomepageSection, HostRef, NavItem, Podcast, Site } from '@podcast/types';
import {
  Artwork, Citations, DownloadLink, EpisodePlayButton, FAQ, KeyTopics, ListenOnButtons, NavToggle, Prose, SearchBox, ShareButtons,
  SocialLinks, SubscribeButton, TagList, Transcript, episodeHref, episodeLabel, formatDate, formatDuration, hostHref, plural, podcastHref,
  categoryHref, collectionHref,
} from '@podcast/ui';
import { enabledSections, footerText, navItems, sectionEpisodes, sectionPodcasts, sectionTitle, siteName } from '../shared';
import { BusinessPlayer } from './Player';

/* ------------------------------------------------------------------ helpers */

function languageName(code: string | undefined, uiLang: string): string {
  if (!code) return '';
  try {
    const dn = new Intl.DisplayNames([uiLang || 'en'], { type: 'language' });
    return dn.of(code) ?? code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

function extLink(external?: boolean) {
  return external ? { target: '_blank', rel: 'noopener noreferrer' } : {};
}

function Arrow() {
  return <span className="tb-arrow" aria-hidden="true">→</span>;
}

function SectionHead({ title, subtitle, href, linkLabel = 'View all', id }: { title: string; subtitle?: string; href?: string; linkLabel?: string; id?: string }) {
  return (
    <div className="tb-sechead">
      <div>
        <h2 className="tb-h2" id={id}>{title}</h2>
        {subtitle && <p className="tb-sechead__sub">{subtitle}</p>}
      </div>
      {href && <a className="tb-textlink" href={href}>{linkLabel} <Arrow /></a>}
    </div>
  );
}

function HostList({ hosts }: { hosts: HostRef[] }) {
  return (
    <ul className="tb-people">
      {hosts.map((h) => (
        <li key={h.id}>
          <a href={hostHref(h.slug)}>
            <Artwork src={h.photo_url} alt={h.name} rounded size={40} />
            <span>
              <strong>{h.name}</strong>
              {h.role && <small>{h.role}</small>}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ layout */

function Layout({ site, children }: LayoutProps) {
  const name = siteName(site);
  const isSaaS = site.tenant?.slug === 'podcastdistribution' || (site.primary_domain && site.primary_domain.includes('podcastdistribution')) || site.tenant?.name?.includes('Podcast Engine');
  const nav: NavItem[] = isSaaS
    ? [
        { label: 'Features', href: '/#features', type: 'custom', enabled: true },
        { label: 'Platforms', href: '/#platforms', type: 'custom', enabled: true },
        { label: 'How It Works', href: '/#how-it-works', type: 'custom', enabled: true },
        { label: 'Live Shows', href: '/#live-shows', type: 'custom', enabled: true },
        { label: 'Pricing', href: '/#pricing', type: 'custom', enabled: true },
        { label: 'FAQ', href: '/#faq', type: 'custom', enabled: true },
      ]
    : navItems(site);
  return (
    <div className="tb-shell">
      <header className="tb-header" data-nav>
        <div className="tb-header__inner">
          <a href="/" className="tb-brand" aria-label={`${name} home`}>
            {site.branding.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={site.branding.logo_url} alt={name} className="tb-brand__logo" />
            ) : site.branding.icon_url ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={site.branding.icon_url} alt="" className="tb-brand__icon" />
                <span className="tb-brand__name">{name}</span>
              </>
            ) : (
              <>
                <span className="tb-brand__mark" aria-hidden="true">{name.slice(0, 1)}</span>
                <span className="tb-brand__name">{name}</span>
              </>
            )}
          </a>
          <nav aria-label="Main" className="tb-nav">
            <ul>
              {nav.map((n) => (
                <li key={n.href + n.label}>
                  <a href={n.href} {...extLink(n.external)}>{n.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="tb-header__actions">
            {isSaaS ? (
              <>
                <a className="tb-btn tb-btn--sm tb-btn--ghost" href="https://admin.podcastdistribution.net">Sign in</a>
                <a className="tb-btn tb-btn--sm tb-btn--primary tb-header__cta" href="https://admin.podcastdistribution.net">Start free trial</a>
              </>
            ) : (
              <>
                <SearchBox className="tb-search" placeholder="Search podcasts, episodes…" />
                <a className="tb-btn tb-btn--primary tb-header__cta" href="/podcasts">Browse podcasts</a>
              </>
            )}
          </div>
          <NavToggle className="tb-navtoggle" />
        </div>
      </header>

      <main id="main" className="tb-main">{children}</main>

      <footer className="tb-footer">
        <div className="tb-footer__inner">
          <div className="tb-footer__brand">
            <p className="tb-footer__name">{name}</p>
            {site.branding.tagline && <p className="tb-muted">{site.branding.tagline}</p>}
            <SocialLinks links={site.branding.social_links} className="tb-footer__social" />
          </div>
          <nav aria-label="Footer" className="tb-footer__nav">
            <p className="tb-footer__label">Explore</p>
            <ul>
              {nav.map((n) => (
                <li key={n.href + n.label}><a href={n.href} {...extLink(n.external)}>{n.label}</a></li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="tb-footer__bar">
          <p>{footerText(site)}</p>
        </div>
      </footer>

      <BusinessPlayer site={site} />
    </div>
  );
}

/* ------------------------------------------------------------------ cards */

function PodcastCard({ podcast }: PodcastCardProps) {
  return (
    <article className="tb-card">
      <a href={podcastHref(podcast)} className="tb-card__link">
        <div className="tb-card__art">
          <Artwork src={podcast.artwork_url} alt={`${podcast.title} artwork`} />
        </div>
        <div className="tb-card__body">
          {podcast.category && <span className="tb-badge">{podcast.category.name}</span>}
          <h3 className="tb-card__title">{podcast.title}</h3>
          {podcast.author && <p className="tb-card__author">{podcast.author}</p>}
          {podcast.short_description && <p className="tb-card__desc">{podcast.short_description}</p>}
          <p className="tb-card__foot">
            <span>{plural(podcast.episode_count, 'episode')}</span>
            {podcast.explicit && <span className="tb-tag-e" title="Explicit">Explicit</span>}
          </p>
        </div>
      </a>
    </article>
  );
}

function EpisodeCard({ episode, showPodcast = true }: EpisodeCardProps) {
  const label = episodeLabel(episode);
  const date = formatDate(episode.published_at, 'en', 'numeric');
  const dur = formatDuration(episode.duration);
  return (
    <article className={`tb-ep ${showPodcast ? '' : 'tb-ep--noshow'}`}>
      <Artwork src={episode.artwork_url || episode.podcast_artwork_url} alt="" className="tb-ep__art" size={48} />
      <div className="tb-ep__main">
        <a href={episodeHref(episode)} className="tb-ep__title">{episode.title}</a>
        <p className="tb-ep__sub">
          {label && <span className="tb-ep__label">{label}</span>}
          {episode.explicit && <span className="tb-tag-e" title="Explicit">E</span>}
          {showPodcast && <a href={podcastHref(episode.podcast_slug)} className="tb-ep__show-inline">{episode.podcast_title}</a>}
          <span className="tb-ep__meta-inline">{[date, dur].filter(Boolean).join(' · ')}</span>
        </p>
      </div>
      {showPodcast && (
        <a href={podcastHref(episode.podcast_slug)} className="tb-ep__show">{episode.podcast_title}</a>
      )}
      <span className="tb-ep__date">
        {episode.published_at ? <time dateTime={episode.published_at}>{date}</time> : '—'}
      </span>
      <span className="tb-ep__dur">{dur || '—'}</span>
      <EpisodePlayButton episode={episode} className="tb-ep__play" />
    </article>
  );
}

function EpisodeTable({ episodes, showPodcast = true, caption }: { episodes: Episode[]; showPodcast?: boolean; caption?: string }) {
  return (
    <div className="tb-eplist" role="group" aria-label={caption}>
      <div className={`tb-eplist__head ${showPodcast ? '' : 'tb-ep--noshow'}`} aria-hidden="true">
        <span />
        <span>Episode</span>
        {showPodcast && <span>Show</span>}
        <span>Published</span>
        <span>Length</span>
        <span />
      </div>
      {episodes.map((e) => <EpisodeCard key={e.id} episode={e} showPodcast={showPodcast} />)}
    </div>
  );
}

function PodcastGrid({ podcasts }: { podcasts: Podcast[] }) {
  return <div className="tb-grid">{podcasts.map((p, i) => <PodcastCard key={p.id} podcast={p} index={i} />)}</div>;
}

/** Ranked "leaderboard" table for popular / trending shows. */
function RankList({ podcasts }: { podcasts: Podcast[] }) {
  return (
    <ol className="tb-rank">
      {podcasts.map((p, i) => (
        <li key={p.id}>
          <span className="tb-rank__n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
          <Artwork src={p.artwork_url} alt="" size={52} className="tb-rank__art" />
          <div className="tb-rank__body">
            <a href={podcastHref(p)} className="tb-rank__title">{p.title}</a>
            <span className="tb-rank__by">{p.author}</span>
          </div>
          {p.category && <span className="tb-badge tb-rank__cat">{p.category.name}</span>}
          <span className="tb-rank__eps">{plural(p.episode_count, 'episode')}</span>
        </li>
      ))}
    </ol>
  );
}

function TopicTiles({ categories, compact }: { categories: CategorySummary[]; compact?: boolean }) {
  return (
    <ul className={`tb-topics ${compact ? 'tb-topics--compact' : ''}`}>
      {categories.map((c) => (
        <li key={c.id}>
          <a href={categoryHref(c.slug)}>
            <span className="tb-topics__icon" aria-hidden="true">{c.name.slice(0, 1).toUpperCase()}</span>
            <span className="tb-topics__text">
              <strong>{c.name}</strong>
              <small>{plural(c.podcast_count, 'podcast')}</small>
            </span>
            <Arrow />
          </a>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ home */

function Hero({ site, home }: { site: Site; home: HomeData }) {
  const name = siteName(site);
  const tagline = site.branding.tagline;
  const lead = site.seo.meta_description || tagline || `Expert conversations on business, strategy and leadership from ${name}.`;
  const p = home.featured[0] ?? home.editors_picks[0] ?? home.popular[0] ?? home.new_podcasts[0];
  const latest = p ? home.latest_episodes.find((e) => e.podcast_id === p.id) : undefined;
  const briefs = home.latest_episodes.filter((e) => e.id !== latest?.id).slice(0, 2);
  const stats = [
    { n: home.stats.podcasts, l: 'Podcasts' },
    { n: home.stats.episodes, l: 'Episodes' },
    { n: home.categories.length, l: 'Topics' },
  ];
  return (
    <section className="tb-hero tb-band" aria-labelledby="tb-hero-title">
      <div className="tb-hero__grid">
        <div className="tb-hero__copy">
          <p className="tb-kicker">{name}</p>
          <h1 className="tb-hero__title" id="tb-hero-title">
            {tagline ? tagline : <>Insights for <span className="tb-hl">{name}</span></>}
          </h1>
          <p className="tb-hero__lead">{lead}</p>
          <div className="tb-actions">
            <a className="tb-btn tb-btn--primary tb-btn--lg" href="/podcasts">Browse podcasts</a>
            <a className="tb-btn tb-btn--lg" href="/episodes">Latest episodes</a>
          </div>
          <dl className="tb-kpis">
            {stats.map((s) => (
              <div key={s.l}>
                <dt>{s.l}</dt>
                <dd>{s.n.toLocaleString('en')}</dd>
              </div>
            ))}
          </dl>
        </div>
        {p && (
          <div className="tb-hero__stack">
            <div className="tb-feature">
              <div className="tb-feature__top">
                <Artwork src={p.artwork_url} alt={`${p.title} artwork`} className="tb-feature__art" priority />
                <div className="tb-feature__info">
                  <p className="tb-kicker tb-kicker--sm">Featured podcast</p>
                  <h2 className="tb-feature__title"><a href={podcastHref(p)}>{p.title}</a></h2>
                  <p className="tb-muted tb-feature__by">{p.author}</p>
                  {p.category && <span className="tb-badge">{p.category.name}</span>}
                </div>
              </div>
              {p.short_description && <p className="tb-feature__desc">{p.short_description}</p>}
              <div className="tb-feature__actions">
                {latest
                  ? <EpisodePlayButton episode={latest} variant="pill" label="Play latest" className="tb-playpill" />
                  : <a className="tb-btn tb-btn--primary" href={podcastHref(p)}>View podcast</a>}
                <span className="tb-muted tb-feature__count">{plural(p.episode_count, 'episode')}</span>
              </div>
            </div>
            {briefs.length > 0 && (
              <div className="tb-brief" aria-label="Latest briefings">
                <p className="tb-kicker tb-kicker--sm">Latest briefings</p>
                <ul>
                  {briefs.map((e) => (
                    <li key={e.id}>
                      <EpisodePlayButton episode={e} className="tb-brief__play" />
                      <span className="tb-brief__text">
                        <a href={episodeHref(e)}>{e.title}</a>
                        <small>{[e.podcast_title, formatDuration(e.duration)].filter(Boolean).join(' · ')}</small>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
      {home.categories.length > 0 && (
        <div className="tb-hero__topics">
          <h2 className="tb-h3">Featured industry topics</h2>
          <TopicTiles categories={home.categories.slice(0, 6)} compact />
        </div>
      )}
    </section>
  );
}

function HomeSection({ s, site, home }: { s: HomepageSection } & HomeProps) {
  switch (s.type) {
    case 'hero':
      return <Hero site={site} home={home} />;
    case 'popular': case 'trending': {
      const list = sectionPodcasts(home, s.type, s.limit || 8);
      if (list.length === 0) return null;
      return (
        <section className="tb-section" aria-label={sectionTitle(s)}>
          <SectionHead title={sectionTitle(s)} subtitle={s.subtitle} href="/podcasts" />
          <RankList podcasts={list} />
        </section>
      );
    }
    case 'featured': case 'editors_picks': case 'new_podcasts': {
      const list = sectionPodcasts(home, s.type, s.limit);
      if (list.length === 0) return null;
      return (
        <section className="tb-section" aria-label={sectionTitle(s)}>
          <SectionHead title={sectionTitle(s)} subtitle={s.subtitle} href="/podcasts" />
          <PodcastGrid podcasts={list} />
        </section>
      );
    }
    case 'latest_episodes': {
      const eps = sectionEpisodes(home, s.limit);
      if (eps.length === 0) return null;
      return (
        <section className="tb-section" aria-label={sectionTitle(s)}>
          <SectionHead title={sectionTitle(s)} subtitle={s.subtitle} href="/episodes" />
          <EpisodeTable episodes={eps} caption={sectionTitle(s)} />
        </section>
      );
    }
    case 'categories':
      if (home.categories.length === 0) return null;
      return (
        <section className="tb-section" aria-label={sectionTitle(s)}>
          <SectionHead title={sectionTitle(s)} subtitle={s.subtitle || 'Explore shows by industry and discipline.'} href="/categories" />
          <TopicTiles categories={home.categories.slice(0, s.limit || 12)} />
        </section>
      );
    case 'collections':
      if (home.collections.length === 0) return null;
      return (
        <>
          {home.collections.filter((c) => c.podcasts.length > 0).map((c) => (
            <section key={c.id} className="tb-section" aria-label={c.title}>
              <SectionHead title={c.title} subtitle={c.description} href={collectionHref(c.slug)} linkLabel="View collection" />
              <PodcastGrid podcasts={c.podcasts.slice(0, s.limit || 8)} />
            </section>
          ))}
        </>
      );
    case 'newsletter':
      return (
        <section className="tb-section tb-follow" aria-label={sectionTitle(s)}>
          <div>
            <p className="tb-kicker tb-kicker--sm">Stay informed</p>
            <h2 className="tb-h2">{sectionTitle(s)}</h2>
            <p className="tb-muted">{s.subtitle || `Follow ${siteName(site)} for every new episode and industry briefing.`}</p>
          </div>
          <SocialLinks links={site.branding.social_links} className="tb-follow__links" />
        </section>
      );
    case 'cta':
      return (
        <section className="tb-section tb-cta" aria-label="Call to action">
          <div>
            <h2 className="tb-cta__title">{s.title || 'Stay ahead of your industry'}</h2>
            {s.subtitle && <p>{s.subtitle}</p>}
          </div>
          <a className="tb-btn tb-btn--invert tb-btn--lg" href={s.button_href || '/podcasts'}>{s.button_label || 'Browse podcasts'}</a>
        </section>
      );
    default:
      return null;
  }
}

/** Podcast ids a podcast-list section would render (used to skip sections that repeat an earlier one). */
function sectionSignature(s: HomepageSection, home: HomeData): string | null {
  if (s.type === 'popular' || s.type === 'trending') return sectionPodcasts(home, s.type, s.limit || 8).map((p) => p.id).join(',');
  if (s.type === 'featured' || s.type === 'editors_picks' || s.type === 'new_podcasts') return sectionPodcasts(home, s.type, s.limit).map((p) => p.id).join(',');
  return null;
}

/* ------------------------------------------------------------------ SaaS-Ready Experience */

const DIRECTORY_PLATFORMS = [
  { name: 'Spotify', status: 'LIVE', url: 'https://open.spotify.com/show/4lkTeSN7xieMwrJ1MKgJa9', color: '#1db954' },
  { name: 'Amazon Music', status: 'LIVE', url: 'https://music.amazon.com/podcasts/16653a74-fe37-4b0e-9457-8d56aa910a02', color: '#00a8e1' },
  { name: 'Podcast Addict', status: 'LIVE', url: 'https://podcastaddict.com/podcast/best-remodeling-company-in-new-braunfels-for-2026/7319858', color: '#f48420' },
  { name: 'Pocket Casts', status: 'LIVE', url: 'https://pca.st/pf5aswua', color: '#f43e37' },
  { name: 'Castbox', status: 'LIVE', url: 'https://castbox.fm/channel/id7460237', color: '#f55b23' },
  { name: 'Deezer', status: 'LIVE', url: 'https://www.deezer.com/en/show/1003682752', color: '#a238ff' },
  { name: 'Player FM', status: 'LIVE', url: 'https://player.fm/series/best-remodeling-company-in-new-braunfels-for-2026', color: '#c73834' },
  { name: 'Podchaser', status: 'LIVE', url: 'https://www.podchaser.com/podcasts/best-remodeling-company-in-new-6647949', color: '#2ecc71' },
  { name: 'Apple Podcasts', status: 'IN REVIEW', color: '#b150e2' },
  { name: 'YouTube Music', status: 'VERIFYING', color: '#ff0000' },
  { name: 'Listen Notes', status: 'SUBMITTED', color: '#245973' },
  { name: 'Overcast', status: 'AUTO-SYNC', color: '#fc7e0f' },
];

function SaaSHero({ site, home }: HomeProps) {
  const p = home.featured[0] ?? home.editors_picks[0] ?? home.popular[0] ?? home.new_podcasts[0];
  const latest = p ? home.latest_episodes.find((e) => e.podcast_id === p.id) : undefined;
  return (
    <section className="tb-hero tb-saas-hero tb-band" aria-labelledby="tb-saas-title">
      <div className="tb-saas-hero__top">
        <span className="tb-saas-badge">
          <span className="tb-pulse-dot" aria-hidden="true" />
          MULTI-PLATFORM PODCAST DISTRIBUTION &amp; SYNDICATION
        </span>
        <h1 className="tb-saas-hero__title" id="tb-saas-title">
          Distribute Everywhere.<br />
          <span className="tb-hl">Publish in One Click.</span>
        </h1>
        <p className="tb-saas-hero__lead">
          Stop wasting hours uploading episodes manually to a dozen dashboards. Publish once, and Podcast Engine automatically syncs your audio across Spotify, Apple Podcasts, Amazon Music, YouTube, and 10+ directories — complete with white-label custom domain websites and real-time listing health.
        </p>
        <div className="tb-saas-hero__actions">
          <a className="tb-btn tb-btn--primary tb-btn--lg" href="https://admin.podcastdistribution.net">Start 14-day free trial</a>
          <a className="tb-btn tb-btn--lg tb-btn--ghost-hero" href="#live-shows">Explore live shows ↓</a>
        </div>
        <ul className="tb-saas-trust" aria-label="Platform guarantees">
          <li><span className="tb-trust-check">✓</span> 12 Platforms Synced</li>
          <li><span className="tb-trust-check">✓</span> 100% RSS Health</li>
          <li><span className="tb-trust-check">✓</span> Automated Custom Domain SSL</li>
          <li><span className="tb-trust-check">✓</span> 100% Content Ownership (0% Cut)</li>
        </ul>
      </div>

      <div className="tb-cockpit" aria-label="Distribution Manager Cockpit Preview">
        <div className="tb-cockpit__bar">
          <div className="tb-cockpit__dots" aria-hidden="true">
            <span className="tb-dot tb-dot--red" />
            <span className="tb-dot tb-dot--yellow" />
            <span className="tb-dot tb-dot--green" />
          </div>
          <span className="tb-cockpit__url">podcastdistribution.net/admin/distribution · LIVE COCKPIT</span>
          <span className="tb-cockpit__pill">
            <span className="tb-pulse-dot" aria-hidden="true" /> 100% HEALTHY
          </span>
        </div>

        <div className="tb-cockpit__body">
          <div className="tb-cockpit__meta">
            <div>
              <p className="tb-kicker tb-kicker--sm">Active Show Syndicate</p>
              <h3 className="tb-cockpit__showtitle">{p ? p.title : 'Best Remodeling Company in New Braunfels for 2026'}</h3>
              <p className="tb-muted tb-small">{p ? p.author : 'Calderstone Research'} · 1 RSS Feed · 12 Active Targets</p>
            </div>
            {latest && (
              <div className="tb-cockpit__player">
                <EpisodePlayButton episode={latest} variant="pill" label="Play Episode Preview" className="tb-playpill" />
              </div>
            )}
          </div>

          <div className="tb-cockpit__matrix">
            {DIRECTORY_PLATFORMS.map((d) => (
              <div key={d.name} className="tb-matrix-cell">
                <div className="tb-matrix-cell__head">
                  <span className="tb-matrix-cell__dot" style={{ background: d.color }} aria-hidden="true" />
                  <strong>{d.name}</strong>
                </div>
                <div className="tb-matrix-cell__foot">
                  <span className={`tb-status-tag tb-status-tag--${d.status.toLowerCase().replace(/\s+/g, '-')}`}>
                    ● {d.status}
                  </span>
                  {d.url ? (
                    <a href={d.url} target="_blank" rel="noopener noreferrer" className="tb-matrix-cell__link" title={`View show on ${d.name}`}>
                      View listing ↗
                    </a>
                  ) : (
                    <span className="tb-matrix-cell__muted">Auto-Sync</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="tb-cockpit__feedbar">
            <span className="tb-feedbar__label">CANONICAL RSS FEED</span>
            <code className="tb-feedbar__url">https://podcastdistribution.net/feed/best-remodeling-company-new-braunfels-2026.xml</code>
            <span className="tb-feedbar__tag">XML 2.0 &amp; Apple Podcasts Validated</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function PlatformMarquee() {
  return (
    <section className="tb-section tb-platforms-section" id="platforms" aria-labelledby="tb-plat-head">
      <div className="tb-section-center">
        <p className="tb-kicker">GLOBAL DISTRIBUTION NETWORK</p>
        <h2 className="tb-h2" id="tb-plat-head">Broadcast to Every Major Podcast App</h2>
        <p className="tb-section-lead">Publish your episode once. Our automated syndication engine instantly delivers your RSS feed and enclosure audio to listeners everywhere.</p>
      </div>

      <div className="tb-platform-grid">
        {DIRECTORY_PLATFORMS.map((d) => (
          <div key={d.name} className="tb-platform-card">
            <span className="tb-platform-card__dot" style={{ background: d.color }} aria-hidden="true" />
            <div className="tb-platform-card__info">
              <strong>{d.name}</strong>
              <small>Automated Feed Delivery</small>
            </div>
            <span className={`tb-status-tag tb-status-tag--${d.status.toLowerCase().replace(/\s+/g, '-')}`}>
              {d.status}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

function BentoFeatures() {
  return (
    <section className="tb-section tb-bento-section" id="features" aria-labelledby="tb-bento-head">
      <div className="tb-section-center">
        <p className="tb-kicker">CORE CAPABILITIES</p>
        <h2 className="tb-h2" id="tb-bento-head">Engineered for Podcasters, Networks &amp; Agencies</h2>
        <p className="tb-section-lead">Everything you need to publish episodes, distribute to global audio networks, and operate professional branded show websites.</p>
      </div>

      <div className="tb-bento-grid">
        <div className="tb-bento-card tb-bento-card--wide">
          <div className="tb-bento-card__badge">FEATURE 01</div>
          <h3 className="tb-bento-card__title">1-Click Multi-Directory Syndication</h3>
          <p className="tb-bento-card__desc">
            Bulletproof RSS feed generation fully compliant with Apple Podcasts, Spotify, and Podcasting 2.0 namespace standards. Push instant refresh signals to directories as soon as an episode is published.
          </p>
          <div className="tb-bento-feature-pills">
            <span>✓ Apple Podcasts RSS</span>
            <span>✓ Spotify Passthrough</span>
            <span>✓ Instant WebSub Pings</span>
            <span>✓ Byte-Range Audio Streaming</span>
          </div>
        </div>

        <div className="tb-bento-card">
          <div className="tb-bento-card__badge">FEATURE 02</div>
          <h3 className="tb-bento-card__title">White-Label Show Websites</h3>
          <p className="tb-bento-card__desc">
            Turn each podcast into an SEO-optimized standalone web portal on your own custom domain with automated zero-touch SSL via Caddy.
          </p>
          <div className="tb-bento-feature-pills">
            <span>✓ Free Auto-SSL</span>
            <span>✓ Custom Domains</span>
            <span>✓ 10 Visual Themes</span>
          </div>
        </div>

        <div className="tb-bento-card">
          <div className="tb-bento-card__badge">FEATURE 03</div>
          <h3 className="tb-bento-card__title">Centralized Distribution Monitor</h3>
          <p className="tb-bento-card__desc">
            Track verification tokens, approval milestones, and direct public listing links across all 12 directories from one single cockpit.
          </p>
          <div className="tb-bento-feature-pills">
            <span>✓ Live Link Tracker</span>
            <span>✓ Token Verification</span>
            <span>✓ Error Auditing</span>
          </div>
        </div>

        <div className="tb-bento-card">
          <div className="tb-bento-card__badge">FEATURE 04</div>
          <h3 className="tb-bento-card__title">IAB-Compliant Audience Analytics</h3>
          <p className="tb-bento-card__desc">
            Real-time listener metrics, stream counts, completion rates, and geographic reach without tracking or compromising listener privacy.
          </p>
          <div className="tb-bento-feature-pills">
            <span>✓ Geo Heatmaps</span>
            <span>✓ App Breakdowns</span>
            <span>✓ Privacy-First</span>
          </div>
        </div>

        <div className="tb-bento-card tb-bento-card--wide">
          <div className="tb-bento-card__badge">FEATURE 05</div>
          <h3 className="tb-bento-card__title">AI-Ready Show Notes &amp; Automated Transcripts</h3>
          <p className="tb-bento-card__desc">
            Generate clean, searchable episode transcripts, key takeaways, SEO meta tags, and structured show notes so your content ranks higher on Google and podcast search engines.
          </p>
          <div className="tb-bento-feature-pills">
            <span>✓ Searchable Transcripts</span>
            <span>✓ Key Takeaways Extraction</span>
            <span>✓ Episode Schema Markup</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function WorkflowSteps() {
  const steps = [
    { n: '01', title: 'Upload & Author', desc: 'Upload lossless audio (MP3/WAV). Add show notes, tags, chapter markers, and episode artwork in seconds.' },
    { n: '02', title: 'One-Click Syndication', desc: 'Podcast Engine builds your standard-compliant RSS feed, validates enclosures, and syncs across 12+ audio directories.' },
    { n: '03', title: 'Scale, Track & Monetize', desc: 'Monitor stream counts, custom domain visitors, and live directory listings from a unified control dashboard.' },
  ];
  return (
    <section className="tb-section tb-workflow-section" id="how-it-works" aria-labelledby="tb-flow-head">
      <div className="tb-section-center">
        <p className="tb-kicker">SIMPLE 3-STEP PROCESS</p>
        <h2 className="tb-h2" id="tb-flow-head">How Podcast Engine Works</h2>
        <p className="tb-section-lead">From raw recording to millions of potential listeners across every audio platform.</p>
      </div>

      <div className="tb-workflow-grid">
        {steps.map((st) => (
          <div key={st.n} className="tb-workflow-card">
            <span className="tb-workflow-num" aria-hidden="true">{st.n}</span>
            <h3 className="tb-workflow-title">{st.title}</h3>
            <p className="tb-workflow-desc">{st.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function LiveShowsShowcase({ home }: { home: HomeData }) {
  const shows = (home.featured.length ? home.featured : home.popular).slice(0, 4);
  const eps = home.latest_episodes.slice(0, 4);
  return (
    <section className="tb-section tb-shows-showcase" id="live-shows" aria-labelledby="tb-shows-head">
      <div className="tb-sechead">
        <div>
          <p className="tb-kicker">LIVE ON THE PLATFORM</p>
          <h2 className="tb-h2" id="tb-shows-head">Shows Powered by Podcast Engine</h2>
          <p className="tb-sechead__sub">Explore real podcasts currently hosted and distributed across global audio networks by our engine.</p>
        </div>
        <a className="tb-textlink" href="/podcasts">Browse all shows <Arrow /></a>
      </div>

      {shows.length > 0 && <PodcastGrid podcasts={shows} />}
      {eps.length > 0 && (
        <div style={{ marginTop: 28 }}>
          <h3 className="tb-h3">Latest Broadcast Episodes</h3>
          <EpisodeTable episodes={eps} showPodcast caption="Latest Broadcast Episodes" />
        </div>
      )}
    </section>
  );
}

function PricingTable() {
  const plans = [
    {
      name: 'Starter', price: '$19', period: '/month', badge: '',
      desc: 'Perfect for solo creators, emerging podcasters, and new independent shows.',
      cta: 'Get Started Free', href: 'https://admin.podcastdistribution.net', primary: false,
      features: [
        '1 Podcast Show',
        'Unlimited Episodes & Audio Storage',
        '12 Directory Syndication',
        'Standard Compliant RSS Feed',
        'Basic Stream & Download Stats',
        'Standard Web Player Widget',
        'Community & Email Support',
      ],
    },
    {
      name: 'Growth / Pro', price: '$49', period: '/month', badge: 'MOST POPULAR',
      desc: 'For professional podcasters, businesses, and growing shows needing custom domains.',
      cta: 'Start 14-Day Free Trial', href: 'https://admin.podcastdistribution.net', primary: true,
      features: [
        '5 Podcast Shows Included',
        'Unlimited Episodes & Audio Storage',
        '12 Directory Syndication with Live Tracker',
        'Custom Domains with Automatic Free SSL',
        '100% White-Label Show Website & Player',
        'Automated RSS Health Validator & Monitoring',
        'Searchable Transcripts & AI Show Notes',
        'Advanced IAB & Geographic Analytics',
        '3 Team Collaborators',
        'Priority 24h Support',
      ],
    },
    {
      name: 'Enterprise / Network', price: '$149', period: '/month', badge: 'FOR AGENCIES',
      desc: 'Built for podcast networks, media publishers, and agencies managing client shows.',
      cta: 'Contact Sales', href: 'https://admin.podcastdistribution.net', primary: false,
      features: [
        'Unlimited Podcast Shows',
        'Unlimited Episodes & Bandwidth',
        'Multi-Tenant Team RBAC (Roles & Permissions)',
        'Full Agency White-Labeling & Reseller Ready',
        'Dedicated IP & High-Priority Feed Queue',
        'REST API & Webhooks Access',
        'Automated 301 Redirect Migrations',
        'Dedicated Account Manager & 99.99% SLA',
      ],
    },
  ];

  return (
    <section className="tb-section tb-pricing-section" id="pricing" aria-labelledby="tb-pricing-head">
      <div className="tb-section-center">
        <p className="tb-kicker">TRANSPARENT SAAS PRICING</p>
        <h2 className="tb-h2" id="tb-pricing-head">Simple, Predictable Plans for Every Creator</h2>
        <p className="tb-section-lead">Start free with our 14-day trial. No credit card required. Cancel or upgrade anytime.</p>
        <div className="tb-pricing-pill">
          <span>Monthly Billing</span>
          <span className="tb-pricing-discount">Yearly: 2 Months Free (Save 20%)</span>
        </div>
      </div>

      <div className="tb-pricing-grid">
        {plans.map((pl) => (
          <div key={pl.name} className={`tb-pricing-card ${pl.primary ? 'tb-pricing-card--popular' : ''}`}>
            {pl.badge && <span className="tb-pricing-badge">{pl.badge}</span>}
            <h3 className="tb-pricing-title">{pl.name}</h3>
            <p className="tb-pricing-desc">{pl.desc}</p>
            <div className="tb-pricing-rate">
              <span className="tb-pricing-num">{pl.price}</span>
              <span className="tb-pricing-period">{pl.period}</span>
            </div>
            <a className={`tb-btn ${pl.primary ? 'tb-btn--primary' : ''} tb-btn--lg tb-pricing-cta`} href={pl.href}>
              {pl.cta}
            </a>
            <ul className="tb-pricing-features" aria-label={`${pl.name} plan features`}>
              {pl.features.map((f) => (
                <li key={f}><span className="tb-trust-check" aria-hidden="true">✓</span> {f}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function PlatformMetrics() {
  const metrics = [
    { n: '99.99%', l: 'RSS Feed Uptime', sub: 'Redundant Caddy & CDN edge' },
    { n: '12+', l: 'Major Audio Platforms', sub: 'Spotify, Apple, Amazon & more' },
    { n: '0%', l: 'Revenue Cut', sub: 'Keep 100% of your sponsorships' },
    { n: '< 30s', l: 'Feed Propagation', sub: 'Instant WebSub delivery' },
  ];
  return (
    <section className="tb-section tb-metrics-section" aria-label="Platform Reliability Metrics">
      <div className="tb-metrics-grid">
        {metrics.map((m) => (
          <div key={m.l} className="tb-metric-card">
            <span className="tb-metric-num">{m.n}</span>
            <strong className="tb-metric-label">{m.l}</strong>
            <small className="tb-muted">{m.sub}</small>
          </div>
        ))}
      </div>
    </section>
  );
}

function FAQSection() {
  const faqs = [
    {
      q: 'How fast do my podcast episodes appear on Spotify and Apple Podcasts?',
      a: 'As soon as you publish an episode in Podcast Engine, your RSS feed updates immediately with standard enclosures. Spotify typically updates within 15 to 45 minutes via automated polling. Apple Podcasts usually reflects new episodes within 30 to 60 minutes.',
    },
    {
      q: 'Can I transfer an existing podcast from another host without losing subscribers?',
      a: 'Yes, seamlessly. Simply import your existing RSS feed into Podcast Engine, and set a standard 301 redirect on your old host. All your subscribers, historical reviews, and ratings on Apple Podcasts, Spotify, and other directories remain 100% intact.',
    },
    {
      q: 'Do you take any cut of my podcast sponsorships, ads, or listener donations?',
      a: 'Zero percent. Podcast Engine is an infrastructure and distribution SaaS. You maintain 100% ownership of your audio intellectual property, listener relationships, and advertising revenue.',
    },
    {
      q: 'How do custom domains and SSL certificates work?',
      a: 'You can connect any domain you own (e.g., yourpodcast.com) via a simple CNAME or A record. Our built-in automated TLS engine provisions and renews SSL certificates on-demand with zero manual configuration.',
    },
    {
      q: 'Can I manage multiple distinct podcast shows under one account?',
      a: 'Yes! The Growth / Pro plan supports up to 5 distinct podcast shows with their own feeds and domains, and the Enterprise plan supports unlimited shows with role-based team access.',
    },
  ];
  return (
    <section className="tb-section tb-faq-section" id="faq" aria-labelledby="tb-faq-head">
      <div className="tb-section-center">
        <p className="tb-kicker">FREQUENTLY ASKED QUESTIONS</p>
        <h2 className="tb-h2" id="tb-faq-head">Everything You Need to Know</h2>
        <p className="tb-section-lead">Got questions about podcast distribution, RSS feeds, or migrating your existing show?</p>
      </div>

      <div className="tb-faq-container">
        {faqs.map((f, i) => (
          <details key={f.q} className="tb-faq-item" open={i === 0}>
            <summary className="tb-faq-question">{f.q}</summary>
            <p className="tb-faq-answer">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function FinalCTABanner() {
  return (
    <section className="tb-section tb-saas-banner" aria-labelledby="tb-banner-title">
      <div className="tb-saas-banner__inner">
        <h2 className="tb-saas-banner__title" id="tb-banner-title">
          Ready to broadcast your podcast to millions across every audio app?
        </h2>
        <p className="tb-saas-banner__lead">
          Join hundreds of creators and audio networks who publish once and distribute everywhere with Podcast Engine. Start your 14-day free trial today.
        </p>
        <div className="tb-saas-banner__actions">
          <a className="tb-btn tb-btn--primary tb-btn--lg" href="https://admin.podcastdistribution.net">
            Start your free trial now →
          </a>
          <a className="tb-btn tb-btn--invert tb-btn--lg" href="https://admin.podcastdistribution.net">
            Sign in to dashboard
          </a>
        </div>
        <p className="tb-saas-banner__sub">No credit card required · Instant setup in under 2 minutes · Cancel anytime</p>
      </div>
    </section>
  );
}

function SaaSHome(props: HomeProps) {
  return (
    <div className="tb-saas-home">
      <SaaSHero {...props} />
      <PlatformMarquee />
      <BentoFeatures />
      <WorkflowSteps />
      <LiveShowsShowcase {...props} />
      <PricingTable />
      <PlatformMetrics />
      <FAQSection />
      <FinalCTABanner />
    </div>
  );
}

function Home(props: HomeProps) {
  const isSaaS = props.site.tenant?.slug === 'podcastdistribution' || (props.site.primary_domain && props.site.primary_domain.includes('podcastdistribution')) || props.site.tenant?.name?.includes('Podcast Engine');
  if (isSaaS) {
    return <SaaSHome {...props} />;
  }

  const seen = new Set<string>();
  const sections = enabledSections(props.site).filter((s) => {
    const sig = sectionSignature(s, props.home);
    if (!sig) return true;
    if (seen.has(sig)) return false;
    seen.add(sig);
    return true;
  });
  return (
    <div className="tb-home">
      {sections.map((s, i) => <HomeSection key={s.type + i} s={s} {...props} />)}
    </div>
  );
}

/* ------------------------------------------------------------------ podcast page */

function PodcastPage({ site, page }: PodcastPageProps) {
  const p = page.podcast;
  const lang = site.tenant.language;
  const latestDate = page.latest_episode?.published_at ?? p.latest_episode_at;
  const cats = p.categories.length ? p.categories : p.category ? [p.category] : [];
  return (
    <article className="tb-show">
      <header className="tb-band tb-showhead">
        <nav aria-label="Breadcrumb" className="tb-crumbs">
          <ol>
            <li><a href="/">Home</a></li>
            <li><a href="/podcasts">Podcasts</a></li>
            <li><span aria-current="page">{p.title}</span></li>
          </ol>
        </nav>
        <div className="tb-showhead__grid">
          <Artwork src={p.artwork_url} alt={`${p.title} artwork`} className="tb-showhead__art" priority />
          <div className="tb-showhead__info">
            {cats.length > 0 && (
              <p className="tb-badges">
                {cats.map((c) => <a key={c.id} className="tb-badge" href={categoryHref(c.slug)}>{c.name}</a>)}
                {p.explicit && <span className="tb-tag-e" title="Explicit">Explicit</span>}
              </p>
            )}
            <h1 className="tb-showhead__title">{p.title}</h1>
            <p className="tb-showhead__by">
              {p.hosts.length > 0
                ? <>Hosted by {p.hosts.map((h, i) => <span key={h.id}>{i > 0 && (i === p.hosts.length - 1 ? ' and ' : ', ')}<a href={hostHref(h.slug)}>{h.name}</a></span>)}</>
                : p.author}
            </p>
            {p.short_description && <p className="tb-showhead__desc">{p.short_description}</p>}
            <div className="tb-actions">
              {page.latest_episode && <EpisodePlayButton episode={page.latest_episode} variant="pill" label="Play latest episode" className="tb-playpill" />}
              <SubscribeButton feedUrl={page.feed_url} className="tb-subscribe">Follow podcast</SubscribeButton>
            </div>
          </div>
          <dl className="tb-facts">
            <div><dt>Episodes</dt><dd>{page.episodes_total.toLocaleString('en')}</dd></div>
            {p.language && <div><dt>Language</dt><dd>{languageName(p.language, lang)}</dd></div>}
            {latestDate && <div><dt>Latest episode</dt><dd><time dateTime={latestDate}>{formatDate(latestDate, lang)}</time></dd></div>}
            <div><dt>Format</dt><dd>{p.podcast_type === 'serial' ? 'Serial' : 'Episodic'}</dd></div>
            {p.author && <div><dt>Publisher</dt><dd>{p.author}</dd></div>}
          </dl>
        </div>
      </header>

      <div className="tb-layout">
        <section className="tb-layout__main" aria-labelledby="tb-eps">
          <div className="tb-sechead">
            <div>
              <h2 id="tb-eps" className="tb-h2">Episodes</h2>
              <p className="tb-sechead__sub">
                {plural(page.episodes_total, 'episode')}
                {page.seasons.length > 1 && ` · Seasons ${page.seasons.join(', ')}`}
              </p>
            </div>
          </div>
          {page.episodes.length > 0
            ? <EpisodeTable episodes={page.episodes} showPodcast={false} caption="Episodes" />
            : <p className="tb-muted">No episodes published yet.</p>}
          {page.episodes_total > page.episodes.length && (
            <p className="tb-more">
              <a className="tb-btn" href={`/episodes?podcast=${p.slug}`}>See all {page.episodes_total.toLocaleString('en')} episodes <Arrow /></a>
            </p>
          )}
        </section>

        <aside className="tb-layout__aside" aria-label="Podcast details">
          <section className="tb-panel" aria-labelledby="tb-about">
            <h2 id="tb-about" className="tb-panel__title">About</h2>
            <Prose html={p.description || p.short_description} />
            <TagList tags={p.tags} />
          </section>
          <ListenOnButtons items={page.listen_on} feedUrl={page.feed_url} className="tb-panel" />
          <section className="tb-panel" aria-labelledby="tb-sub">
            <h2 id="tb-sub" className="tb-panel__title">Subscribe</h2>
            <p className="tb-muted tb-small">Get every new episode in your podcast app via RSS.</p>
            <SubscribeButton feedUrl={page.feed_url} className="tb-subscribe">Copy RSS feed</SubscribeButton>
          </section>
          <section className="tb-panel" aria-labelledby="tb-share">
            <h2 id="tb-share" className="tb-panel__title">Share</h2>
            <ShareButtons url={page.canonical_url} title={p.title} />
          </section>
          {p.hosts.length > 0 && (
            <section className="tb-panel" aria-labelledby="tb-hosts">
              <h2 id="tb-hosts" className="tb-panel__title">Hosts</h2>
              <HostList hosts={p.hosts} />
            </section>
          )}
        </aside>
      </div>

      {page.related.length > 0 && (
        <section className="tb-section" aria-labelledby="tb-related">
          <SectionHead title="Related podcasts" id="tb-related" href="/podcasts" />
          <PodcastGrid podcasts={page.related} />
        </section>
      )}
    </article>
  );
}

/* ------------------------------------------------------------------ episode page */

function EpisodePage({ site, page }: EpisodePageProps) {
  const e = page.episode;
  const p = page.podcast;
  const lang = site.tenant.language;
  const label = episodeLabel(e);
  const people = [...e.hosts, ...p.hosts.filter((h) => !e.hosts.some((x) => x.id === h.id))];
  return (
    <article className="tb-episode">
      <header className="tb-band tb-ephead">
        <nav aria-label="Breadcrumb" className="tb-crumbs">
          <ol>
            <li><a href="/podcasts">Podcasts</a></li>
            {p.category && <li><a href={categoryHref(p.category.slug)}>{p.category.name}</a></li>}
            <li><a href={podcastHref(p)}>{p.title}</a></li>
            <li><span aria-current="page">{label || 'Episode'}</span></li>
          </ol>
        </nav>
        <p className="tb-kicker">Episode briefing{label && ` · ${label}`}</p>
        <h1 className="tb-ephead__title">{e.title}</h1>
        <ul className="tb-metarow">
          <li><span className="tb-metarow__k">Podcast</span> <a href={podcastHref(p)}>{p.title}</a></li>
          {e.published_at && <li><span className="tb-metarow__k">Published</span> <time dateTime={e.published_at}>{formatDate(e.published_at, lang)}</time></li>}
          {e.duration > 0 && <li><span className="tb-metarow__k">Length</span> {formatDuration(e.duration)}</li>}
          {e.explicit && <li><span className="tb-tag-e" title="Explicit">Explicit</span></li>}
        </ul>
        <div className="tb-actions">
          <EpisodePlayButton episode={e} variant="pill" className="tb-playpill" />
          <DownloadLink episode={e} className="tb-btn">Download MP3</DownloadLink>
          <ShareButtons url={page.canonical_url} title={`${e.title} – ${p.title}`} className="tb-share" />
        </div>
      </header>

      <div className="tb-layout">
        <div className="tb-layout__main tb-report">
          <section className="tb-panel tb-panel--lg" aria-labelledby="tb-about-ep">
            <h2 id="tb-about-ep" className="tb-h2">About this episode</h2>
            <Prose html={e.description || e.short_description} />
            {e.show_notes && (
              <div className="tb-notes">
                <h3 className="tb-h3">Show notes</h3>
                <Prose html={e.show_notes} />
              </div>
            )}
            <TagList tags={e.tags} />
          </section>
          <div className="tb-takeaways"><KeyTopics topics={e.key_topics} /></div>
          {people.length > 0 && (
            <section className="tb-panel" aria-labelledby="tb-people">
              <h2 id="tb-people" className="tb-h3">Hosts &amp; guests</h2>
              <HostList hosts={people} />
            </section>
          )}
          <Transcript episode={e} className="tb-panel" />
          <div className="tb-faq"><FAQ items={e.faq} /></div>
          <div className="tb-sources"><Citations items={e.citations} title="Sources" /></div>
          {(page.previous || page.next) && (
            <nav className="tb-prevnext" aria-label="Previous and next episode">
              {page.previous
                ? <a href={episodeHref(page.previous)} className="tb-prevnext__prev"><small>← Previous</small><span>{page.previous.title}</span></a>
                : <span />}
              {page.next && <a href={episodeHref(page.next)} className="tb-prevnext__next"><small>Next →</small><span>{page.next.title}</span></a>}
            </nav>
          )}
        </div>

        <aside className="tb-layout__aside" aria-label="About the show">
          <section className="tb-panel tb-showcard" aria-labelledby="tb-showcard">
            <div className="tb-showcard__top">
              <Artwork src={p.artwork_url} alt={`${p.title} artwork`} size={64} />
              <div>
                <h2 id="tb-showcard" className="tb-showcard__title"><a href={podcastHref(p)}>{p.title}</a></h2>
                <p className="tb-muted tb-small">{p.author}</p>
              </div>
            </div>
            {p.short_description && <p className="tb-small">{p.short_description}</p>}
            <div className="tb-showcard__actions">
              <a className="tb-btn tb-btn--sm" href={podcastHref(p)}>View podcast</a>
              <SubscribeButton feedUrl={page.feed_url} className="tb-subscribe tb-subscribe--sm">Follow</SubscribeButton>
            </div>
          </section>
          <ListenOnButtons items={page.listen_on} feedUrl={page.feed_url} className="tb-panel" />
          {page.more.length > 0 && (
            <section className="tb-panel" aria-labelledby="tb-moreeps">
              <h2 id="tb-moreeps" className="tb-panel__title">More episodes</h2>
              <ul className="tb-minilist">
                {page.more.map((m) => (
                  <li key={m.id}>
                    <a href={episodeHref(m)}>{m.title}</a>
                    <small>
                      {m.published_at && <time dateTime={m.published_at}>{formatDate(m.published_at, lang, 'short')}</time>}
                      {m.duration > 0 && ` · ${formatDuration(m.duration)}`}
                    </small>
                  </li>
                ))}
              </ul>
              <a className="tb-textlink" href={podcastHref(p)}>All episodes <Arrow /></a>
            </section>
          )}
        </aside>
      </div>
    </article>
  );
}

export const businessTheme: Theme = {
  key: 'business',
  name: 'Business',
  Layout,
  Player: BusinessPlayer,
  Home,
  PodcastCard,
  EpisodeCard,
  PodcastPage,
  EpisodePage,
  podcastGridClass: 'tb-grid',
  episodeListClass: 'tb-eplist',
};
