# Podcast Engine™ — Go-To-Market (GTM) Marketing Playbook

**Live Domain:** `https://podcastdistribution.net`  
**Admin Portal:** `https://admin.podcastdistribution.net`

---

## 1. Core Positioning & Ideal Customer Profiles (ICP)

**One-Line Pitch:**  
> *Publish once, launch custom-domain podcast websites across 10 publication themes, and track distribution to 30+ directories from one dashboard — with 0% revenue cut.*

| Priority | Segment (ICP) | Target Plan | Primary Hook / Pain Solved | Landing URL |
|---|---|---|---|---|
| **Tier 1 (Highest LTV)** | Podcast Studios, PR & Content Marketing Agencies (3–25+ client shows) | **Growth ($49/mo)** & **Enterprise ($149/mo)** | Replaces separate per-show hosts + fragile WordPress builds with 1 multi-tenant dashboard & auto-SSL | `/for-agencies` |
| **Tier 2 (High Intent)** | Multi-show Creators switching from Buzzsprout, Transistor, or Captivate | **Growth ($49/mo)** | Saves $500–$2,400/yr on multi-show hosting + includes 10 themes & canonical cross-site syndication | `/compare` |
| **Tier 3 (Top of Funnel)** | New & Indie Podcasters checking Apple/Spotify feed compliance | **Starter ($19/mo)** → **Growth** | Free instant RSS 2.0 readiness score + 1-click feed import | `/rss-checker` |

---

## 2. Live On-Site GTM Funnel Architecture

1. **Free Acquisition Tool (`/rss-checker`)**
   - Audits any public RSS 2.0 feed for Apple Podcasts, Spotify, YouTube Music, Amazon Music, and Podcast Index compliance (0–100 score).
   - **Backlink Loop:** Feeds scoring `70+` unlock a 1-click **Copy Verified Badge HTML** snippet linking back to `https://podcastdistribution.net/rss-checker?utm_source=rss_badge&utm_medium=embed`.
   - **Conversion CTA:** Opens the 14-Day Free Trial Modal (`data-open-trial="true"`).

2. **Competitor & ROI Comparison (`/compare`)**
   - Interactive slider (`1–25 shows` + custom domain toggle) calculating annual dollar savings vs legacy per-show stacks (*Transistor.fm, Buzzsprout, Captivate*).
   - Dynamically pre-selects `Starter`, `Growth`, or `Enterprise` in the Trial Modal.

3. **B2B Agency & Network Page (`/for-agencies`)**
   - Dedicated B2B landing page focused on multi-domain client management, RBAC roles (`Tenant Admin`, `Editor`, `Viewer`), and 0% sponsorship cut.

4. **Product-Led Viral Loop (All 10 Tenant Themes)**
   - Every hosted tenant website automatically displays a subtle *"Powered by Podcast Engine™"* footer link carrying `?utm_source=tenant_footer&utm_medium=powered_by&utm_campaign=<theme_key>#get-started`.

5. **First-Touch UTM Persistence & Analytics (`dataLayer`)**
   - First-touch `utm_source`, `utm_medium`, and `utm_campaign` are persisted in `sessionStorage` (`pe_utm`) across internal navigation and passed into Dodo Payments checkout metadata.
   - Built-in Google Tag Manager (`NEXT_PUBLIC_GTM_ID`) and GA4 (`NEXT_PUBLIC_GA_ID`) support with automatic `window.dataLayer` events:
     - `pe_page_view`
     - `pe_trial_modal_open`
     - `pe_trial_lead_submitted`
     - `pe_rss_check_completed`
     - `pe_trial_or_subscription_confirmed`

---

## 3. 30-Day Outbound & Community Execution Plan

### Week 1: Direct B2B Agency Outbound (Fastest Path to First 10 Paying Accounts)
Target **50 podcast production agencies, B2B content studios, and PR agencies** on LinkedIn & email.

**Cold Email Template (Agency / Studio Owner):**
> **Subject:** Managing {{agency_name}}'s client podcast websites + RSS feeds in one place?
>
> Hi {{first_name}},
>
> Noticed {{agency_name}} produces multiple client shows. Most agencies we speak with hate juggling separate Buzzsprout/Libsyn logins and maintaining custom WordPress sites + SSL for every single client podcast.
>
> We built **Podcast Engine** (`https://podcastdistribution.net/for-agencies`) specifically for multi-show teams:
> - **1 dashboard** for unlimited custom client domains (automated SSL + 10 instant publication themes)
> - **Centralized 30+ directory tracker** (Spotify, Apple, YouTube, Amazon, Podcast Index)
> - **Role-based client access** (clients view IAB analytics without touching RSS settings)
> - **Flat pricing ($49–$149/mo)** instead of per-show surcharges, with **0% revenue cut**
>
> Would you be open to a free 30-day Agency Sandbox to test migrating or launching 1show? You can also test any client's current feed health free here: `https://podcastdistribution.net/rss-checker?utm_source=cold_email&utm_medium=outbound&utm_campaign=agency_w1`
>
> Best,  
> {{sender_name}}

**LinkedIn DM Follow-Up (3 Days Later):**
> Hey {{first_name}} — quick follow-up! Built a free RSS 2.0 readiness checker for Spotify/Apple/YouTube if your producers ever want a 5-second QA check before submitting a new client show: `https://podcastdistribution.net/rss-checker?utm_source=linkedin&utm_medium=dm&utm_campaign=agency_w1`

---

### Week 2: Community Launch (Reddit, Indie Hackers, Product Hunt)
Lead with the **free diagnostic tool** (`/rss-checker`) rather than a hard sales pitch.

**Reddit (`r/podcasting`, `r/podcasts`) / Indie Hackers Value Post:**
> **Title:** I built a free Podcast RSS 2.0 Health Checker for Apple, Spotify & YouTube (no signup required)
>
> Every time we launched a new show, someone forgot `<itunes:owner><itunes:email>`, served artwork over HTTP, or missed episode `<itunes:duration>` tags — causing Apple Podcasts or Spotify rejections.
>
> Put together a fast, free checker that audits your feed XML in ~2 seconds and scores readiness across Spotify, Apple Podcasts, YouTube Music, Amazon Music, and Podcast Index:
> `https://podcastdistribution.net/rss-checker?utm_source=reddit&utm_medium=community&utm_campaign=free_tool`
>
> Would love feedback on any extra Podcasting 2.0 namespace tags you'd want checked!

---

### Week 3–4: SEO Content Flywheel & Migration Campaigns
- Share the `/compare` multi-show ROI calculator in creator newsletters and X/LinkedIn threads comparing the true annual cost of hosting 4+ shows with custom domains.
- Submit `https://podcastdistribution.net/sitemap.xml` in **Google Search Console** and **Bing Webmaster Tools** so `sitemap-pages.xml` and `sitemap-articles.xml` are crawled daily.
- Convert every `PENDING` signup in **Admin → Beta Leads (`/leads`)** within <2 hours using the 1-click **Convert Lead** provisioning button, sending instant workspace credentials while intent is highest.

---

## 4. Enabling Google Tag Manager / GA4 in Production
Whenever marketing creates a GTM container (`GTM-XXXXXXX`) or GA4 property (`G-XXXXXXX`), add to `/opt/podcast/web.env` on the VPS:

```env
NEXT_PUBLIC_GTM_ID=GTM-XXXXXXX
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
```

*(Note: Because `NEXT_PUBLIC_*` variables are inlined at Next.js build time, also export them before running `npm run build -w @podcast/web` and restart `podcast-web`.)*

---

## 5. Core GTM KPIs (First 90 Days)
- **Free Tool Usage (`/rss-checker`)**: `500+` feed checks/month
- **Visitor → Trial Modal Open (`pe_trial_modal_open`)**: `≥ 8%`
- **Trial Modal → Lead / Checkout (`pe_trial_lead_submitted`)**: `≥ 25%`
- **Agency Demo / Sandbox Conversions**: `5–10` Growth/Enterprise accounts (`$49–$149/mo` MRR base)
