# ViewPay Africa — Multi-Page Site · PRD

## Original Problem Statement
> Iteration 1: "redesign this landing page, make it more attractive and innovative"
> Iteration 2: "Make it a multipage website. Home page should have the content creator section and a switch to open the brand information section. Use Aigocy as design inspiration. Change the theme when switching to brand section."

## User Choices (Jan 2026)
- **Route structure**: `/`, `/about`, `/pricing`, `/contact` (4 routes)
- **Brand-mode theme**: Light/cream (#FAF6EE) + deep green text + burnt amber (#E85D2F) — dramatic shift from dark Creator mode
- **Mode persistence**: Saved to `localStorage` key `viewpay-mode`
- **Design inspiration**: Aigocy AI Agency template — editorial massive headlines, italic display-font accent words, `(01)–(04)` numbered indices, `01/03` timeline markers, partner marquee, city/time widget, bento card grids with subtle borders

## Architecture
- **Stack**: React 19 · Tailwind 3.4 · Framer Motion · react-router-dom v7 · react-fast-marquee · lucide-react
- **Routing**: `BrowserRouter` with `Routes` for `/`, `/about`, `/pricing`, `/contact`, wildcard → Home. `ScrollToTop` on route change.
- **Theme system**: `<html data-mode="creator|brand">` attribute + CSS variables in `index.css` (`--bg-main`, `--brand-accent`, `--text-primary`, etc.). Tailwind utilities `bg-app`, `text-app`, `accent-app`, `border-app-strong` derive from variables and switch instantly with no component changes.
- **State**: `ModeProvider` context exposes `{ mode, setMode, toggle, isCreator, isBrand }` and persists to localStorage.
- **Fonts**: Bricolage Grotesque (headings) + Instrument Serif Italic (display accent words, Aigocy signature) + Manrope (body) + JetBrains Mono (labels/timestamps).
- **No backend changes** (server.py untouched).

## Pages
1. `/` (HomePage) — AigocyHero + PartnerMarquee + EarningsCalculatorV2 + AnimatePresence panel that swaps between `<CreatorProcess>` and `<BrandServices+BrandProcess+BrandComparisonV2>` based on mode + Testimonials + FinalCTAV2
2. `/about` (AboutPage) — editorial "Built in Lagos. Built for Africa." headline, Lagos skyline image, 3 stats with `01/03`, parent company card, 4 values grid, CTA banner
3. `/pricing` (PricingPage) — 3 plans per mode: Creator = Free/Pro/Ambassador · Brand = Starter/Growth/Enterprise. Mid-page ModeSwitch lets the user flip between the two plan sets.
4. `/contact` (ContactPage) — Editorial header + 2-column FAQ accordion (6 items) + Contact form (first/last/email/role/message → "✓ Message sent")

## Mode-Aware Sections
- **AigocyHero** — Massive editorial headline (mode-switching copy), 4 stats, side panel CTA, status pill ("NOW LIVE IN NIGERIA · WEST AFRICA'S FIRST" / "NOW ACCEPTING BRAND CAMPAIGNS"), CityTime widget
- **EarningsCalculatorV2** — Same widget, mode-switching copy ("See your Naira before you film" vs "Project your campaign budget")
- **CreatorProcess** (creator only) — Accordion-style 3 steps + "What you get" sidebar with cumulative payout
- **BrandServices** (brand only) — 4-card bento with `(01)–(04)` indices + sub-bullet links
- **BrandProcess** (brand only) — 3-card timeline with `01/03` markers
- **BrandComparisonV2** (brand only) — Animated bar chart vs Meta/Google/Influencer
- **FinalCTAV2** — Full-bleed gradient banner with mode-switching headline/CTAs
- **Footer** — 4-col link grid, mode-switching tagline, ModeSwitch, CityTime, massive "ViewPay" watermark

## Aigocy Design Signatures Applied
- Editorial massive headlines with mixed-case + italicized Instrument Serif accent word ("…in *Naira.*")
- `(01)`, `(02)`, `(03)`, `(04)` numbered service indices
- `01/03`, `02/03`, `03/03` timeline counters
- "Available for X" pulse-dot status pill
- City + 24h timezone widget (`LOS 16:47:58`)
- Bento card grids with thin borders + subtle hover lift
- Hover reveal of accent color on sub-bullets
- Partner marquee + sub-link arrays per service
- "[ Typical timeline: 5–7 days ]" annotation strip

## What's Been Implemented (2026-01)
### Iteration 1
- Full single-page React redesign with 14 sections, dark deep-green + lime palette, interactive widgets, animations
- Code-quality fixes: hook deps via useCallback/useRef, stable keys, inline motion → module-level constants, nested ternary → helper, FAQAndContact split into FAQ + Contact

## What's Been Implemented (2026-01)
### Iteration 3 (this session — Viewly Africa PRD v2.0 alignment)
- **Global rebrand** ViewPay → Viewly Africa across every frontend file (118 → 0 references). LocalStorage keys migrated (`viewpay-*` → `viewly-*`), email domains updated to `@viewlyafrica.com`.
- **Hero redesign** with new `HeroMediaPanel`:
  - Contextual primary image (creator = phone/social apps; brand = analytics dashboard) with **Ken-Burns animation** (18s slow scale/pan)
  - **Themed gradient + vignette + noise overlays** so the visual sits inside the mode palette
  - **Animated scan-line** for a live-console feel
  - **Corner Giphy .gif insert** as a "Recording / Feed · live" widget (satisfies the "add GIF files" ask reliably even when contextual GIFs aren't discoverable)
  - **3 floating dashboard badges** that overflow the panel for depth — creator: Viewly Score (animated SVG ring), Payout ticker, Verified-views count; brand: Bot-audit passed, Live-campaign CPM, ROI-vs-Meta pill
  - Layout re-split 7/5 with headline + sub + CTAs on the left, media panel on the right
- **Three new PRD-driven homepage sections** (all mode-aware):
  - `(01) ViewlyScoreShowcase` — the "growth engine". Animated SVG score ring at 87, 3 weighted metric bars, 3 supporting stat cards, dual CTA (get score / how it's built)
  - `(02) VerifiedVsFakeReach` — side-by-side "Raw platform count" (red, 1.24M) vs "Viewly Verified" (accent, 508k) with 5 items each and an animated bar-gap chart
  - `(03) DashboardPreview` — full dashboard-grade UI mock with browser chrome, sidebar, KPI cards, animated sparkline, per-platform bar chart, live campaign table, verified-clip row. Opens the demo (`/creator-dashboard` or `/brand-dashboard`)
- HomePage flow: Hero → PartnerMarquee → ViewlyScoreShowcase → VerifiedVsFakeReach → EarningsCalculatorV2 → DashboardPreview → mode-specific deep section → Testimonials → FinalCTAV2

### Iteration 2 (this session)
- Multi-page restructure: 4 routes via react-router-dom
- ModeContext provider + localStorage persistence
- ModeSwitch toggle (5 locations: Header desktop, Mobile menu, Hero, Footer, Pricing page)
- Dual-theme CSS variable system in index.css
- Brand-themed cream/amber/deep-green Aigocy-styled sections (Services, Process, Comparison)
- Aigocy-inspired AigocyHero with massive editorial typography, mode-switching copy/stats/CTAs
- CityTime widget (Africa/Lagos timezone, ticks every second)
- PartnerMarquee (Paystack, GTBank, Kuda, MTN, etc.)
- Pricing page with mode-aware plan sets (Creator: Free/Pro/Ambassador · Brand: Starter/Growth/Enterprise)
- ScrollToTop on route change
- Mobile menu with stronger backdrop for readability

## Test Status
- iteration_1.json — 98% frontend pass
- iteration_2.json — **100% frontend pass, 0 console errors, retest_needed: false**

## Backlog
### P1
- Wire contact form & campaign-builder Preview CTA to real endpoint
- Brand-owned imagery to replace stock photography
- Open-graph + Twitter meta + favicon refresh

### P2 / Future
- Authenticated creator dashboard
- Brand campaign dashboard with live view-tracking
- Live FX rate fetch (currently hard-coded ₦1,368/$1)
- Pidgin & Yoruba i18n
- WhatsApp creator-community deep link
- Blog / Insights route
