# AI Meals Planner — Landing Page

## Problem statement
Build a static, editorial landing page for AI Meals Planner — a mobile app that decides what to cook for dinner. The brief specifies an asymmetric, cookbook-editorial aesthetic with a terracotta + sage + cream palette, Fraunces serif + Inter sans, and all CTAs linking to the live mobile preview at `https://whatscooking-ai.preview.emergentagent.com`. No backend or auth.

## Tech stack
- React 19 + CRA (existing template)
- TailwindCSS with extended brand palette (`brand-terracotta`, `brand-sage`, `brand-cream`, etc.)
- Framer Motion for scroll-reveal
- Lucide React for icons
- Shadcn `Accordion` for FAQ

## Architecture
- `src/pages/Landing.jsx` — composes all sections
- `src/components/landing/*` — one file per section
  - `Nav.jsx` — sticky nav with mobile menu
  - `Hero.jsx` — asymmetric hero w/ photo + floating phone mockup
  - `PhoneMockup.jsx` — pure HTML/CSS phone frame, 4 UI variants (home, diet, results, shopping)
  - `Problem.jsx` — pull-quote paragraph
  - `Features.jsx` — 3 feature cards
  - `HowItWorks.jsx` — 4 alternating steps with phone mockups
  - `AsianKitchens.jsx` — pantry section with 24 ingredient pills
  - `WeekPlan.jsx` — 5-day strip + consolidated shopping card
  - `Testimonials.jsx` — 3 testimonial cards
  - `FAQ.jsx` — 8-item accordion
  - `FinalCTA.jsx` — full-bleed terracotta band
  - `Footer.jsx` — compact dark footer

## Implemented (2026-12)
- All 11 sections (A–K) from the brief, in order
- Sticky nav with scroll-triggered glass background
- Two-line H1 with second line in italic terracotta
- Dual hero CTAs (terracotta pill primary, ghost secondary)
- Trust strip naming Claude Sonnet 4.5 + Gemini Nano Banana
- Floating phone mockup overlapping the hero image on desktop
- Pure-CSS phone mockups for each How-It-Works step (home, diet, results, shopping)
- 24 ingredient pills grouped (Vegetables, Proteins, Seafood, Soup)
- Week plan: horizontally scrollable 5-day strip + shopping list widget with progress
- 8-item FAQ accordion with chevron animation
- Footer with social icons + © 2026
- Fonts: Fraunces (serif headlines) + Inter (sans body) loaded via Google Fonts
- OG meta tags + page title + preloaded hero image

## Not implemented / deferred
- Real Lighthouse audit (Performance ≥ 90, A11y ≥ 95) — needs production build
- WebP-optimized hero (currently Pexels JPEG)
- Plausible/Umami analytics — skipped per user

## Next action items
- Capture real screenshots from live mobile preview to replace the styled mockups (deferred — user opted to skip)
- Convert hero image to WebP and self-host for LCP
- Wire real testimonials when beta-tester quotes arrive
- Optional: add Plausible analytics events for CTA click tracking
