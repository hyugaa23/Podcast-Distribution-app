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
import { TrialModal } from './TrialModal';
import { SearchModal } from './SearchModal';
import { FeedbackModal } from './FeedbackModal';
import { PodcastEngineLogo } from './PodcastEngineLogo';
import {
  BoltIcon, GlobeIcon, RssIcon, ChartBarIcon, DocumentTextIcon, UsersIcon,
  FolderIcon, TargetIcon, TagIcon, ShieldCheckIcon, CloudUploadIcon, BroadcastIcon,
  TrendingUpIcon, MicIcon, LinkIcon, CogIcon, CheckIcon, PlayIcon, PrevIcon,
  NextIcon, HeartIcon, AppleIcon,
} from './Icons';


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
        { label: 'Directories', href: '/platforms', type: 'custom', enabled: true },
        { label: 'Live Shows', href: '/#live-shows', type: 'custom', enabled: true },
        { label: 'Pricing', href: '/#pricing', type: 'custom', enabled: true },
        { label: 'RSS Checker', href: '/rss-checker', type: 'custom', enabled: true },
        { label: 'Blog', href: '/blog', type: 'custom', enabled: true },
        { label: 'FAQ', href: '/#faq', type: 'custom', enabled: true },
      ]
    : navItems(site);
  return (
    <div className={`tb-shell ${isSaaS ? 'tb-shell--saas' : ''}`}>
      <header className={`tb-header ${isSaaS ? 'tb-header--saas' : ''}`} data-nav>
        <div className="tb-header__inner">
          <a href="/" className="tb-brand" aria-label={`${name} home`}>
            {isSaaS ? (
              <PodcastEngineLogo size="md" />
            ) : site.branding.logo_url ? (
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
                  <a href={n.href} {...extLink(n.external)}>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="tb-header__actions">
            {isSaaS ? (
              <>
                <button
                  type="button"
                  className="tb-search-trigger"
                  data-open-search="true"
                  aria-label="Quick search"
                  title="Quick search (Ctrl+K)"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <span className="tb-search-trigger__text">Search…</span>
                  <kbd className="tb-search-trigger__kbd">Ctrl+K</kbd>
                </button>
                <a className="tb-btn tb-btn--sm tb-btn--primary-saas tb-header__cta" href="#get-started" data-open-trial="true">Start Free Trial</a>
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

      <main id="main" className={`tb-main ${isSaaS ? 'tb-main--saas' : ''}`}>{children}</main>

      {isSaaS ? (
        <SaaSFooter />
      ) : (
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
          <div className="tb-footer__bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <p>{footerText(site)}</p>
            <a
              href="https://podcastdistribution.net/?utm_source=tenant_footer&utm_medium=powered_by#get-started"
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontSize: '0.8rem', opacity: 0.72, textDecoration: 'none', color: 'inherit' }}
            >
              Powered by <strong>Podcast Engine™</strong>
            </a>
          </div>
        </footer>
      )}

      {isSaaS && <TrialModal />}
      {isSaaS && <SearchModal />}
      {isSaaS && <FeedbackModal />}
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

/* ------------------------------------------------------------------ SaaS-Ready Experience (Target: Image 2) */

function SaaSFooter() {
  return (
    <footer className="tb-saas-footer">
      <div className="tb-saas-footer__inner">
        <div className="tb-saas-footer__top">
          <a href="/" className="tb-saas-logo" aria-label="Podcast Engine home">
            <PodcastEngineLogo size="md" />
          </a>
          <nav className="tb-saas-footer__links" aria-label="Footer Nav">
            <a href="#features">Features</a>
            <a href="/platforms">83+ Directories</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#live-shows">Live Shows</a>
            <a href="#pricing">Pricing</a>
            <a href="/compare">Compare</a>
            <a href="/rss-checker">Free RSS Checker</a>
            <a href="/for-agencies">For Agencies</a>
            <a href="/blog">Blog</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="tb-saas-footer__ctas">
            <button type="button" className="tb-btn tb-btn--sm tb-btn--ghost-saas" data-open-feedback="true">
              Bug / Feature Request
            </button>
            <button type="button" className="tb-btn tb-btn--sm tb-btn--ghost-saas" data-open-search="true">
              Search
            </button>
            <a className="tb-btn tb-btn--sm tb-btn--primary-saas" href="#get-started" data-open-trial="true">Start Free Trial</a>
          </div>
        </div>
        <div className="tb-saas-footer__bottom">
          <p>© 2026 Podcast Engine. All rights reserved.</p>
          <div className="tb-saas-footer__legal">
            <a href="/about">Privacy Policy</a>
            <span>•</span>
            <a href="/about">Terms of Service</a>
            <span>•</span>
            <a href="/about">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function SaaSHero() {
  return (
    <section className="tb-saas-hero-section" aria-labelledby="tb-saas-hero-title">
      <div className="tb-saas-hero-container">
        {/* Left Column: Copy & Actions */}
        <div className="tb-saas-hero-copy">
          <div className="tb-saas-hero-proof">
            <span className="tb-saas-hero-proof__dot" aria-hidden="true" />
            <span>83+ Directories • Article &amp; Video to Podcast • 100/100 RSS Health</span>
          </div>
          <h1 className="tb-saas-hero-heading" id="tb-saas-hero-title">
            Distribute Audio &amp; Video<br />
            <span className="tb-saas-hero-heading--blue">Podcasts Everywhere.</span>
          </h1>
          <p className="tb-saas-hero-sub">
            Turn any article URL, document, YouTube video, or audio file into a broadcast-ready podcast in minutes. Publish once and syndicate automatically across Spotify, Apple Podcasts, Amazon Music, Audible, YouTube Music, and 80+ directories.
          </p>

          <div className="tb-saas-chips-grid">
            <div className="tb-saas-chip">
              <span className="tb-saas-chip__icon" aria-hidden="true">
                <BroadcastIcon size={16} />
              </span>
              <div>
                <strong>Global</strong>
                <small>Syndication</small>
              </div>
            </div>
            <div className="tb-saas-chip">
              <span className="tb-saas-chip__icon" aria-hidden="true">
                <TargetIcon size={16} />
              </span>
              <div>
                <strong>100%</strong>
                <small>RSS Health</small>
              </div>
            </div>
            <div className="tb-saas-chip">
              <span className="tb-saas-chip__icon" aria-hidden="true">
                <TagIcon size={16} />
              </span>
              <div>
                <strong>0%</strong>
                <small>Revenue Take</small>
              </div>
            </div>
            <div className="tb-saas-chip">
              <span className="tb-saas-chip__icon" aria-hidden="true">
                <ShieldCheckIcon size={16} />
              </span>
              <div>
                <strong>Automated SSL</strong>
                <small>Secure &amp; Reliable</small>
              </div>
            </div>
          </div>

          <div className="tb-saas-hero-buttons">
            <a className="tb-btn tb-btn--lg tb-btn--primary-saas" href="#get-started" data-open-trial="true">
              Start Free Trial
            </a>
            <a className="tb-btn tb-btn--lg tb-btn--ghost-saas" href="#live-shows">
              <span className="tb-play-triangle" aria-hidden="true"><PlayIcon size={11} /></span> Watch Demo
            </a>
          </div>

          <p className="tb-saas-hero-micro">No credit card required • Set up in minutes</p>
        </div>

        {/* Right Column: Interactive Dashboard & Smartphone Mockup */}
        <div className="tb-saas-hero-visual">
          <div className="tb-mockup-wrapper">
            {/* Desktop Dashboard Window */}
            <div className="tb-dash-window">
              <div className="tb-dash-window__bar">
                <div className="tb-dash-dots" aria-hidden="true">
                  <span className="tb-dot tb-dot--red" />
                  <span className="tb-dot tb-dot--yellow" />
                  <span className="tb-dot tb-dot--green" />
                </div>
                <div className="tb-dash-window__brand">
                  <svg width="14" height="14" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                    <rect x="2" y="9" width="3.5" height="10" rx="1.75" fill="#38bdf8" />
                    <rect x="8" y="5" width="3.5" height="18" rx="1.75" fill="#2563eb" />
                    <rect x="14" y="2" width="3.5" height="24" rx="1.75" fill="#38bdf8" />
                    <rect x="20" y="8" width="3.5" height="12" rx="1.75" fill="#2563eb" />
                  </svg>
                  <span>Podcast Engine™</span>
                  <span className="tb-dash-sep">/</span>
                  <span className="tb-dash-page">Dashboard</span>
                </div>
              </div>

              <div className="tb-dash-window__body">
                {/* Mini Sidebar */}
                <div className="tb-dash-sidebar">
                  <div className="tb-dash-navitem tb-dash-navitem--active">
                    <span className="tb-dash-icon"><ChartBarIcon size={13} /></span>
                    <span>Dashboard</span>
                  </div>
                  <div className="tb-dash-navitem">
                    <span className="tb-dash-icon"><MicIcon size={13} /></span>
                    <span>Episodes</span>
                  </div>
                  <div className="tb-dash-navitem">
                    <span className="tb-dash-icon"><LinkIcon size={13} /></span>
                    <span>Distribution</span>
                  </div>
                  <div className="tb-dash-navitem">
                    <span className="tb-dash-icon"><GlobeIcon size={13} /></span>
                    <span>Website</span>
                  </div>
                  <div className="tb-dash-navitem">
                    <span className="tb-dash-icon"><CogIcon size={13} /></span>
                    <span>Settings</span>
                  </div>
                </div>

                {/* Main Content Area */}
                <div className="tb-dash-main">
                  {/* Top Bar: Distribution Overview */}
                  <div className="tb-dash-section-head">
                    <div>
                      <strong className="tb-dash-title">Distribution Overview</strong>
                    </div>
                    <span className="tb-dash-sysok">
                      <span className="tb-dot-live" /> All Systems Operational
                    </span>
                  </div>

                  {/* Circular Platform Badges */}
                  <div className="tb-dash-platforms-row">
                    <div className="tb-dash-plat-circle" title="Spotify" style={{ background: '#1db954' }}>
                      <span>S</span>
                    </div>
                    <div className="tb-dash-plat-circle" title="Apple Podcasts" style={{ background: '#b150e2' }}>
                      <AppleIcon size={12} fill="#fff" />
                    </div>
                    <div className="tb-dash-plat-circle" title="YouTube Music" style={{ background: '#ff0000' }}>
                      <PlayIcon size={9} fill="#fff" />
                    </div>
                    <div className="tb-dash-plat-circle" title="Amazon Music" style={{ background: '#00a8e1' }}>
                      <span>a</span>
                    </div>
                    <div className="tb-dash-plat-circle" title="iHeartRadio" style={{ background: '#c6002b' }}>
                      <HeartIcon size={10} fill="#fff" />
                    </div>
                    <div className="tb-dash-plat-circle" title="Pocket Casts" style={{ background: '#f43e37' }}>
                      <span style={{ fontSize: '0.55rem' }}>●</span>
                    </div>
                    <div className="tb-dash-plat-circle tb-dash-plat-circle--more" title="More platforms">
                      <span>+25</span>
                    </div>
                  </div>


                  {/* 2-Column Stats in Dashboard */}
                  <div className="tb-dash-stats-grid">
                    {/* Downloads Chart */}
                    <div className="tb-dash-chart-card">
                      <span className="tb-dash-label">Total Downloads</span>
                      <div className="tb-dash-stat-row">
                        <strong className="tb-dash-stat-num">248,593</strong>
                        <span className="tb-dash-badge-gain">+12%</span>
                      </div>
                      <div className="tb-dash-svg-chart">
                        <svg viewBox="0 0 200 60" preserveAspectRatio="none" className="tb-sparkline">
                          <defs>
                            <linearGradient id="cyanSpark" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
                              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
                            </linearGradient>
                          </defs>
                          <path
                            d="M 0 45 Q 35 40 60 30 T 120 18 T 160 22 T 200 8 L 200 60 L 0 60 Z"
                            fill="url(#cyanSpark)"
                          />
                          <path
                            d="M 0 45 Q 35 40 60 30 T 120 18 T 160 22 T 200 8"
                            fill="none"
                            stroke="#38bdf8"
                            strokeWidth="2.5"
                          />
                        </svg>
                      </div>
                    </div>

                    {/* Distribution Status */}
                    <div className="tb-dash-status-card">
                      <span className="tb-dash-label">Distribution Status</span>
                      <ul className="tb-dash-status-list">
                        <li>
                          <span className="tb-dash-plat-name">Spotify</span>
                          <span className="tb-dash-tag-live">● Live</span>
                        </li>
                        <li>
                          <span className="tb-dash-plat-name">Apple Podcasts</span>
                          <span className="tb-dash-tag-live">● Live</span>
                        </li>
                        <li>
                          <span className="tb-dash-plat-name">YouTube</span>
                          <span className="tb-dash-tag-live">● Live</span>
                        </li>
                        <li>
                          <span className="tb-dash-plat-name">Amazon Music</span>
                          <span className="tb-dash-tag-live">● Live</span>
                        </li>
                        <li>
                          <span className="tb-dash-plat-name">iHeartRadio</span>
                          <span className="tb-dash-tag-live">● Live</span>
                        </li>
                      </ul>
                      <span className="tb-dash-view-link" style={{ cursor: 'default' }}>Auto-synced across platforms</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Overlapping Smartphone Mockup */}
            <div className="tb-phone-mockup" aria-hidden="true">
              <div className="tb-phone-notch" />
              <div className="tb-phone-head">Your Podcast</div>
              <div className="tb-phone-art">
                <div className="tb-phone-art-pulse" />
              </div>
              <strong className="tb-phone-title">The Daily Brief</strong>
              <span className="tb-phone-sub">Episode 48 • 32 min</span>
              <div className="tb-phone-scrubber">
                <div className="tb-phone-bar">
                  <div className="tb-phone-progress" />
                </div>
              </div>
              <div className="tb-phone-controls">
                <span><PrevIcon size={12} /></span>
                <span className="tb-phone-play"><PlayIcon size={12} /></span>
                <span><NextIcon size={12} /></span>
              </div>

            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SpotifyBrandIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="tb-brand-icon" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#1DB954" />
      <path d="M16.8 15.3c-.2.3-.5.4-.8.2-2.3-1.4-5.2-1.7-8.6-.9-.3.1-.7-.1-.8-.5-.1-.4.1-.7.5-.8 3.8-.9 7-.5 9.5 1.1.3.2.4.6.2.9zm1.1-2.5c-.3.4-.8.5-1.1.3-2.6-1.6-6.6-2.1-9.7-1.1-.4.1-.9-.1-1-.5-.1-.4.1-.9.5-1 3.6-1.1 8-.6 11 1.2.4.3.5.8.3 1.1zm.1-2.6c-3.1-1.9-8.3-2-11.4-1.1-.5.1-1.1-.2-1.2-.7-.1-.5.2-1.1.7-1.2 3.6-1.1 9.3-.9 13 1.3.5.3.6.9.3 1.4-.3.5-.9.6-1.4.3z" fill="#ffffff" />
    </svg>
  );
}

function ApplePodcastsBrandIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="tb-brand-icon" aria-hidden="true">
      <rect width="24" height="24" rx="5.5" fill="url(#applePodcastsGrad)" />
      <path d="M12 4.5a7.5 7.5 0 0 0-7.5 7.5c0 3.2 2 6 4.8 7v-2.1c-1.7-.9-2.8-2.6-2.8-4.9a5.5 5.5 0 1 1 11 0c0 2.3-1.1 4-2.8 4.9V19c2.8-1 4.8-3.8 4.8-7a7.5 7.5 0 0 0-7.5-7.5z" fill="#ffffff" />
      <path d="M12 7.8a4.2 4.2 0 0 0-4.2 4.2c0 1.7 1 3.2 2.5 3.8v-1.8c-.7-.4-1.2-1.1-1.2-2a2.9 2.9 0 0 1 5.8 0c0 .9-.5 1.6-1.2 2V15.8c1.5-.6 2.5-2.1 2.5-3.8a4.2 4.2 0 0 0-4.2-4.2z" fill="#ffffff" />
      <circle cx="12" cy="12" r="1.5" fill="#ffffff" />
      <rect x="11.2" y="13.5" width="1.6" height="6.5" rx="0.8" fill="#ffffff" />
      <defs>
        <linearGradient id="applePodcastsGrad" x1="12" y1="0" x2="12" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9C44EB" />
          <stop offset="1" stopColor="#6C1EC4" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function YouTubeBrandIcon() {
  return (
    <svg width="26" height="20" viewBox="0 0 28 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="tb-brand-icon" aria-hidden="true">
      <rect width="28" height="20" rx="5" fill="#FF0000" />
      <polygon points="11,5.5 19,10 11,14.5" fill="#ffffff" />
    </svg>
  );
}

function AmazonMusicBrandIcon() {
  return (
    <div className="tb-amazon-brand-wrap">
      <span className="tb-amazon-word">amazon</span>
      <span className="tb-amazon-music-word">music</span>
      <svg width="44" height="10" viewBox="0 0 54 12" fill="none" xmlns="http://www.w3.org/2000/svg" className="tb-amazon-smile-svg" aria-hidden="true">
        <path d="M2 3c15 6 36 5.5 48-1.5" stroke="#FF9900" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M47.5 0.5l4.5 2.5-5 2" fill="#FF9900" />
      </svg>
    </div>
  );
}

function IHeartRadioBrandIcon() {
  return (
    <svg width="24" height="22" viewBox="0 0 26 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="tb-brand-icon" aria-hidden="true">
      <path d="M13 22.5l-1.1-.9C4.8 15.1 0 11.2 0 6.3 0 2.8 2.8 0 6.3 0c2.3 0 4.4 1.1 5.7 2.8C13.3 1.1 15.4 0 17.7 0 21.2 0 24 2.8 24 6.3c0 4.9-4.8 8.8-11.9 15.3l-.9.9z" fill="#C6002B" />
      <path d="M12 5.5v11M8.5 7.5v7M5.5 9.5v3M15.5 7.5v7M18.5 9.5v3" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function PocketCastsBrandIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="tb-brand-icon" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#F43E37" />
      <path d="M12 6a6 6 0 0 1 6 6h2a8 8 0 0 0-8-8v2zm0 4a2 2 0 0 1 2 2h2a4 4 0 0 0-4-4v2zm-6 2a6 6 0 0 1 6-6V4a8 8 0 0 0-8 8h2zm4 0a2 2 0 0 1 2-2V8a4 4 0 0 0-4 4h2z" fill="#ffffff" />
    </svg>
  );
}

function DirectlyDistributeBar() {
  return (
    <section className="tb-distribute-bar" id="platforms" aria-label="Directly distribute to major networks">
      <div className="tb-distribute-bar__inner">
        <p className="tb-distribute-bar__kicker">DIRECTLY DISTRIBUTE TO</p>
        <div className="tb-distribute-bar__logos">
          <div className="tb-distribute-logo-item">
            <SpotifyBrandIcon />
            <span className="tb-distribute-logo-name">Spotify</span>
          </div>

          <div className="tb-distribute-logo-item">
            <ApplePodcastsBrandIcon />
            <span className="tb-distribute-logo-name">Apple Podcasts</span>
          </div>

          <div className="tb-distribute-logo-item">
            <YouTubeBrandIcon />
            <span className="tb-distribute-logo-name">YouTube</span>
          </div>

          <div className="tb-distribute-logo-item tb-distribute-logo-item--amazon">
            <AmazonMusicBrandIcon />
          </div>

          <div className="tb-distribute-logo-item">
            <IHeartRadioBrandIcon />
            <span className="tb-distribute-logo-name">
              iHeart<strong className="tb-brand-strong">RADIO</strong>
            </span>
          </div>

          <div className="tb-distribute-logo-item">
            <PocketCastsBrandIcon />
            <span className="tb-distribute-logo-name">Pocket Casts</span>
          </div>

          <div className="tb-distribute-logo-item tb-distribute-more">
            <a href="/platforms" className="tb-distribute-more-link">+77 more directories →</a>
          </div>
        </div>
      </div>
    </section>
  );
}

function BentoFeatures() {
  const features = [
    {
      icon: <BoltIcon size={20} />,
      title: '1-Click Syndication',
      desc: 'Publish across all major platforms with a single click. No more manual uploads.',
    },
    {
      icon: <GlobeIcon size={20} />,
      title: 'Custom Domain Websites',
      desc: 'Give your show a professional home with your own domain (e.g., show.com).',
    },
    {
      icon: <RssIcon size={20} />,
      title: 'Automated RSS Feeds',
      desc: 'Keep your feeds updated automatically, always.',
    },
    {
      icon: <ChartBarIcon size={20} />,
      title: 'IAB Analytics & Reports',
      desc: 'Get detailed audience insights with IAB-compliant statistics.',
    },
    {
      icon: <DocumentTextIcon size={20} />,
      title: 'Transcripts & Show Notes',
      desc: 'Improve SEO and accessibility with automated transcripts.',
    },
    {
      icon: <UsersIcon size={20} />,
      title: 'Multi-Tenant Management',
      desc: 'Manage multiple shows, clients, and team members from one dashboard.',
    },
  ];

  return (
    <section className="tb-saas-features-section" id="features" aria-labelledby="tb-feat-title">
      <div className="tb-saas-features-container">
        {/* Left Column: Heading & Lead */}
        <div className="tb-saas-features-copy">
          <p className="tb-saas-kicker">POWERFUL FEATURES</p>
          <h2 className="tb-saas-sec-title" id="tb-feat-title">
            Everything You Need to Grow Your Podcast
          </h2>
          <p className="tb-saas-sec-lead">
            From one-click distribution to advanced analytics, Podcast Engine gives you the tools to reach more listeners, manage multiple shows, and grow your audience.
          </p>
          <a className="tb-btn tb-btn--ghost-saas" href="#pricing">
            Explore Plans &amp; Features →
          </a>
        </div>

        {/* Right Column: 3x2 Grid */}
        <div className="tb-saas-bento-grid">
          {features.map((f) => (
            <div key={f.title} className="tb-saas-bento-card">
              <div className="tb-saas-bento-icon">{f.icon}</div>
              <h3 className="tb-saas-bento-title">{f.title}</h3>
              <p className="tb-saas-bento-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function WorkflowSteps() {
  const steps = [
    {
      num: 1,
      icon: <CloudUploadIcon size={22} />,
      title: 'Upload Your Audio',
      desc: 'Add your episode files through our simple dashboard.',
    },
    {
      num: 2,
      icon: <BroadcastIcon size={22} />,
      title: 'Generate RSS Feed',
      desc: 'We handle the technical stuff and create your optimized RSS feed.',
    },
    {
      num: 3,
      icon: <TrendingUpIcon size={22} />,
      title: 'Sync & Track',
      desc: 'Your episode goes live across all platforms and you can track performance in real-time.',
    },
  ];

  return (
    <section className="tb-saas-workflow-section" id="how-it-works" aria-labelledby="tb-work-title">
      <div className="tb-saas-workflow-container">
        {/* Left Column: Title & CTA */}
        <div className="tb-saas-workflow-copy">
          <p className="tb-saas-kicker">GET STARTED IN 3 SIMPLE STEPS</p>
          <h2 className="tb-saas-sec-title" id="tb-work-title">How It Works</h2>
          <p className="tb-saas-sec-lead">
            Getting your podcast on all major platforms is easier than you think. Follow these simple steps and start reaching more listeners today.
          </p>
          <a className="tb-btn tb-btn--ghost-saas" href="#get-started" data-open-trial="true">
            Start Free Trial →
          </a>
        </div>

        {/* Right Column: 3 Steps in a Row with Arrows */}
        <div className="tb-saas-steps-row">
          {steps.map((st, i) => (
            <div key={st.num} className="tb-saas-step-item">
              <div className="tb-saas-step-card">
                <div className="tb-saas-step-badge">{st.num}</div>
                <div className="tb-saas-step-icon">{st.icon}</div>
                <h3 className="tb-saas-step-title">{st.title}</h3>
                <p className="tb-saas-step-desc">{st.desc}</p>
              </div>
              {i < steps.length - 1 && (
                <span className="tb-saas-step-arrow" aria-hidden="true">→</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function RealAdminShowcase() {
  const shows = [
    { title: 'The Daily Brief', status: 'Live', listeners: '12,483' },
    { title: 'Tech & Tomorrow', status: 'Live', listeners: '8,732' },
    { title: 'Business Unplugged', status: 'Live', listeners: '5,421' },
    { title: 'Health & Wellness', status: 'Live', listeners: '3,908' },
  ];

  return (
    <section className="tb-saas-admin-section" aria-labelledby="tb-admin-title">
      <div className="tb-saas-admin-container">
        {/* Left: Tablet Mockup of Admin Panel */}
        <div className="tb-saas-admin-visual">
          <div className="tb-admin-tablet">
            <div className="tb-admin-tablet__sidebar">
              <div className="tb-admin-tab tb-admin-tab--active">Shows</div>
              <div className="tb-admin-tab">Episodes</div>
              <div className="tb-admin-tab">Analytics</div>
              <div className="tb-admin-tab">Distribution</div>
              <div className="tb-admin-tab">Settings</div>
            </div>
            <div className="tb-admin-tablet__main">
              <div className="tb-admin-tablet__head">
                <strong>My Shows</strong>
                <button type="button" className="tb-admin-btn-new">+ New Show</button>
              </div>
              <div className="tb-admin-show-list">
                {shows.map((s) => (
                  <div key={s.title} className="tb-admin-show-card">
                    <div className="tb-admin-show-avatar">
                      <MicIcon size={16} />
                    </div>
                    <div className="tb-admin-show-meta">

                      <strong>{s.title}</strong>
                      <span className="tb-admin-show-live">● {s.status}</span>
                    </div>
                    <span className="tb-admin-show-stat">{s.listeners}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Copy & Live Demo Link */}
        <div className="tb-saas-admin-copy">
          <p className="tb-saas-kicker">CREATOR DASHBOARD</p>
          <h2 className="tb-saas-sec-title" id="tb-admin-title">
            Powerful. Simple. Built for You.
          </h2>
          <p className="tb-saas-sec-lead">
            Manage your shows, track distribution, and monitor performance from one clean, intuitive dashboard. Designed for creators, networks, and agencies.
          </p>
          <div className="tb-saas-admin-actions">
            <a
              className="tb-btn tb-btn--ghost-saas"
              href="#live-shows"
            >
              See Live Demo ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function PricingSection() {
  const plans = [
    {
      name: 'Starter',
      target: 'For independent creators',
      price: '$19',
      period: '/month',
      isPopular: false,
      features: [
        '1 show',
        'Major platform syndication',
        'Basic analytics',
        'Email support',
      ],
      btnText: 'Start Free Trial',
      isPrimary: false,
    },
    {
      name: 'Growth',
      target: 'For growing podcasters & networks',
      price: '$49',
      period: '/month',
      isPopular: true,
      features: [
        'Up to 5 shows',
        'Major platform syndication',
        'IAB analytics',
        'Custom domain',
        'Priority support',
      ],
      btnText: 'Start Free Trial',
      isPrimary: true,
    },
    {
      name: 'Enterprise',
      target: 'For media companies & agencies',
      price: '$149',
      period: '/month',
      isPopular: false,
      features: [
        'Unlimited shows',
        'Major platform syndication',
        'Advanced analytics',
        'Multi-tenant management',
        'Dedicated support',
      ],
      btnText: 'Start Enterprise Trial',
      isPrimary: false,
    },
  ];

  return (
    <section className="tb-saas-pricing-band" id="pricing" aria-labelledby="tb-price-title">
      <div className="tb-saas-pricing-inner">
        <div className="tb-pricing-layout">
          {/* Left Column: Heading & Subtitle */}
          <div className="tb-pricing-left">
            <p className="tb-pricing-kicker">SIMPLE, TRANSPARENT PRICING</p>
            <h2 className="tb-pricing-h2" id="tb-price-title">Plans for Every Stage</h2>
            <p className="tb-pricing-lead">
              Whether you're just starting or managing multiple shows, we have a plan that fits your needs. All plans include core features and full distribution.
            </p>
          </div>

          {/* Right Column: 3 Pricing Cards */}
          <div className="tb-pricing-cards-grid">
            {plans.map((p) => (
              <div
                key={p.name}
                className={`tb-price-card ${p.isPopular ? 'tb-price-card--popular' : ''}`}
              >
                {p.isPopular && <span className="tb-price-popular-badge">Most Popular</span>}
                <h3 className="tb-price-card__name">{p.name}</h3>
                <p className="tb-price-card__target">{p.target}</p>
                <div className="tb-price-card__rate">
                  <span className="tb-price-card__amount">{p.price}</span>
                  <span className="tb-price-card__period">{p.period}</span>
                </div>
                <ul className="tb-price-card__features" aria-label={`${p.name} features`}>
                  {p.features.map((f) => (
                    <li key={f}>
                      <span className="tb-price-check" aria-hidden="true"><CheckIcon size={12} /></span> {f}
                    </li>

                  ))}
                </ul>
                <a
                  className={`tb-price-card__btn ${p.isPrimary ? 'tb-price-card__btn--primary' : 'tb-price-card__btn--outline'}`}
                  href="#get-started"
                  data-open-trial="true"
                  data-plan={p.name}
                >
                  {p.btnText}
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function LiveShowsShowcase({ home }: HomeProps) {
  const p = home.featured[0] ?? home.editors_picks[0] ?? home.popular[0] ?? home.new_podcasts[0];
  const latest = p ? home.latest_episodes.find((e) => e.podcast_id === p.id) ?? home.latest_episodes[0] : home.latest_episodes[0];
  if (!p && !latest) return null;

  const showTitle = p?.title || latest?.podcast_title || 'Best Remodeling Company in New Braunfels for 2026';
  const showAuthor = p?.author || 'Calderstone Research';
  const showDesc = p?.short_description || p?.description || 'Calderstone Research presents comprehensive market insights and remodeling contractor spotlights in New Braunfels.';
  const showHref = p ? podcastHref(p) : '/podcast/best-remodeling-company-in-new-braunfels-for-2026';
  const artworkUrl = p?.artwork_url || latest?.artwork_url;
  const feedUrl = p?.slug ? `https://podcastdistribution.net/feed/${p.slug}.xml` : 'https://podcastdistribution.net/feed/best-remodeling-company-new-braunfels-2026.xml';

  return (
    <section className="tb-saas-shows-section" id="live-shows" aria-labelledby="tb-shows-title">
      <div className="tb-saas-shows-container">
        <div className="tb-saas-shows-head">
          <p className="tb-saas-kicker">ACTIVE NETWORK SHOWCASE</p>
          <h2 className="tb-saas-sec-title" id="tb-shows-title">
            Real Shows Powered by Podcast Engine
          </h2>
          <p className="tb-saas-sec-lead">
            Experience authentic audio playback, instant RSS syndication, and live distribution status on active client podcasts.
          </p>
        </div>

        <div className="tb-saas-showcase-card">
          <div className="tb-saas-showcase-left">
            {artworkUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={artworkUrl}
                alt={showTitle}
                className="tb-saas-showcase-art"
              />
            )}
            <div className="tb-saas-showcase-info">
              <span className="tb-saas-showcase-badge">● LIVE SYNDICATED SHOW</span>
              <h3 className="tb-saas-showcase-title">
                <a href={showHref}>{showTitle}</a>
              </h3>
              <p className="tb-saas-showcase-author">By {showAuthor} · 12 Active Targets</p>
              <p className="tb-saas-showcase-desc">{showDesc}</p>

              {latest && (
                <div className="tb-saas-showcase-episode">
                  <div className="tb-saas-showcase-ep-title">
                    <strong>Latest Episode:</strong> {latest.title}
                  </div>
                  <div className="tb-saas-showcase-actions">
                    <EpisodePlayButton
                      episode={latest}
                      variant="pill"
                      label="Play Episode Preview"
                      className="tb-playpill"
                    />
                    <a href={showHref} className="tb-btn tb-btn--ghost-saas tb-btn--sm">
                      View Full Show Archive →
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="tb-saas-showcase-right">
            <span className="tb-showcase-target-label">Live Distribution Destinations:</span>
            <div className="tb-showcase-targets-grid">
              <div className="tb-showcase-target-pill">
                <span className="tb-dot-live" /> Spotify <em>LIVE</em>
              </div>
              <div className="tb-showcase-target-pill">
                <span className="tb-dot-live" /> Amazon Music <em>LIVE</em>
              </div>
              <div className="tb-showcase-target-pill">
                <span className="tb-dot-live" /> Apple Podcasts <em>LIVE</em>
              </div>
              <div className="tb-showcase-target-pill">
                <span className="tb-dot-live" /> YouTube Music <em>LIVE</em>
              </div>
              <div className="tb-showcase-target-pill">
                <span className="tb-dot-live" /> Pocket Casts <em>LIVE</em>
              </div>
              <div className="tb-showcase-target-pill">
                <span className="tb-dot-live" /> iHeartRadio <em>LIVE</em>
              </div>
            </div>

            <div className="tb-showcase-rss-box">
              <span className="tb-rss-label">Canonical RSS Feed:</span>
              <code className="tb-rss-code">{feedUrl}</code>
              <span className="tb-rss-check"><CheckIcon size={12} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: 4 }} /> W3C &amp; Apple Podcasts Validated</span>

            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PlatformMetrics() {
  const stats = [
    { num: '100%', label: 'RSS Health' },
    { num: 'Global', label: 'Audience Reach' },
    { num: '99.9%', label: 'Uptime' },
    { num: '0%', label: 'Revenue Take' },
  ];

  return (
    <section className="tb-saas-trust-band" aria-label="Platform Reliability and Trust">
      <div className="tb-saas-trust-inner">
        <div className="tb-saas-trust-copy">
          <strong className="tb-saas-trust-heading">Trusted by Creators, Networks &amp; Agencies Worldwide</strong>
          <p className="tb-saas-trust-sub">Join thousands of podcasters who trust Podcast Engine to grow their audience.</p>
        </div>
        <div className="tb-saas-trust-metrics">
          {stats.map((s) => (
            <div key={s.label} className="tb-trust-stat-item">
              <span className="tb-trust-stat-num">{s.num}</span>
              <span className="tb-trust-stat-lbl">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQSection() {
  const faqs = [
    {
      q: 'How does podcast distribution work?',
      a: 'When you publish an episode in Podcast Engine, our automated syndication engine updates your RSS feed and syncs your show to Apple Podcasts, Spotify, Amazon Music, and all major directories. Your episode appears everywhere automatically within minutes.',
    },
    {
      q: 'Can I use my own domain name?',
      a: 'Yes! Every show can be mapped to your custom domain (e.g., yourshow.com). Podcast Engine automatically handles automated SSL provisioning, SEO optimization, and web player hosting.',
    },
    {
      q: 'Do you take a percentage of my revenue?',
      a: 'Zero percent. You keep 100% of your sponsorships, listener donations, and advertising income. We provide the pure distribution and hosting infrastructure.',
    },
    {
      q: 'Is there a free trial?',
      a: 'Yes, you get a full 14-day free trial on all plans with no credit card required. You can upgrade, downgrade, or cancel at any time directly from your dashboard.',
    },
  ];

  return (
    <section className="tb-saas-faq-band" id="faq" aria-labelledby="tb-faq-title">
      <div className="tb-saas-faq-inner">
        <div className="tb-faq-layout">
          {/* Left: Heading & Subtitle */}
          <div className="tb-faq-left">
            <h2 className="tb-pricing-h2" id="tb-faq-title">Frequently Asked Questions</h2>
            <p className="tb-pricing-lead">
              Find answers to the most common questions about Podcast Engine.
            </p>
          </div>

          {/* Right: Accordion Items */}
          <div className="tb-faq-right">
            {faqs.map((f, i) => (
              <details key={f.q} className="tb-saas-accordion" open={i === 0}>
                <summary className="tb-saas-accordion__summary">
                  <span>{f.q}</span>
                  <span className="tb-saas-accordion__icon" aria-hidden="true">+</span>
                </summary>
                <div className="tb-saas-accordion__content">
                  <p>{f.a}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function FinalCTABanner() {
  return (
    <section className="tb-saas-cta-section" aria-labelledby="tb-cta-banner-title">
      <div className="tb-saas-cta-banner">
        <p className="tb-saas-cta-kicker">READY TO GROW YOUR PODCAST?</p>
        <h2 className="tb-saas-cta-title" id="tb-cta-banner-title">
          Start Your Free Trial Today
        </h2>
        <p className="tb-saas-cta-lead">
          Join thousands of creators, networks, and agencies using Podcast Engine to distribute, grow, and monetize their podcasts.
        </p>
        <div className="tb-saas-cta-btn-wrap">
          <a className="tb-btn tb-btn--lg tb-btn--primary-saas" href="#get-started" data-open-trial="true">
            Start Free Trial →
          </a>
        </div>
        <p className="tb-saas-cta-micro">No credit card required</p>
      </div>
    </section>
  );
}

function ContentToPodcastShowcase() {
  return (
    <section className="tb-studio-showcase" aria-labelledby="tb-studio-showcase-title">
      <div className="tb-studio-showcase__inner">
        <div className="tb-studio-showcase__head">
          <span className="tb-studio-kicker">ALL-IN-ONE CREATOR STUDIO</span>
          <h2 id="tb-studio-showcase-title" className="tb-studio-h2">
            Every Format Into a Live Podcast — Faster Than Any Hosting Tool
          </h2>
          <p className="tb-studio-sub">
            Go beyond basic MP3 hosting. Convert articles, PDFs, YouTube videos, or raw uploads straight into normalized RSS episodes, and track every single directory live.
          </p>
        </div>

        <div className="tb-studio-grid">
          <article className="tb-studio-card">
            <span className="tb-studio-tag">ARTICLE → PODCAST</span>
            <h3>Submit Article URL or Upload Docs</h3>
            <p>
              Paste any blog or research URL—or upload <code>.docx</code>, <code>.pdf</code>, or <code>.txt</code>—and generate natural multi-voice neural audio with clean show notes ready to publish.
            </p>
            <a href="#get-started" data-open-trial="true" className="tb-studio-link">Try Article Studio →</a>
          </article>

          <article className="tb-studio-card">
            <span className="tb-studio-tag tb-studio-tag--purple">VIDEO → PODCAST</span>
            <h3>YouTube URL or Video Upload</h3>
            <p>
              Drop a YouTube link or upload <code>.mp4</code>, <code>.mov</code>, or <code>.webm</code> video files. Podcast Engine automatically extracts studio-grade MP3 audio, title, and metadata.
            </p>
            <a href="#get-started" data-open-trial="true" className="tb-studio-link">Extract Video Audio →</a>
          </article>

          <article className="tb-studio-card">
            <span className="tb-studio-tag tb-studio-tag--green">83+ SITES</span>
            <h3>Full Directory Visibility &amp; Tracking</h3>
            <p>
              See every directory where your podcast is listed—from Spotify, Apple Podcasts, and Amazon Music to Overcast, Pocket Casts, and TuneIn—with real-time status tracking.
            </p>
            <a href="/platforms" className="tb-studio-link">Explore all 83+ sites →</a>
          </article>
        </div>
      </div>
    </section>
  );
}

function SaaSHome(props: HomeProps) {
  return (
    <div className="tb-saas-page">
      <SaaSHero />
      <DirectlyDistributeBar />
      <ContentToPodcastShowcase />
      <BentoFeatures />
      <WorkflowSteps />
      <RealAdminShowcase />
      <LiveShowsShowcase {...props} />
      <PricingSection />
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
            {cats[0] && <li><a href={categoryHref(cats[0].slug)}>{cats[0].name}</a></li>}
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
