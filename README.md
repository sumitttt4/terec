# Terac Studios 01 — Product (V29)

Homepage hero and Expert ID card, join flow, and expert dashboard. Built with Next.js, TypeScript, Tailwind v4 and Framer Motion.

## Run

```bash
npm install
npm run dev
```

Then open http://localhost:3000 for the homepage and join flow, and http://localhost:3000/dashboard for the dashboard.

## Brand tokens (`src/app/globals.css`)
- Colours: blue `#0A06F7`, white `#FFFFFF`, cream `#F7F6F2`, ink `#111111`
- Type: Geist (headings SemiBold, body Regular, UI labels Medium), per the brand kit. **No Geist Mono.** Numbers and IDs use Geist with tabular figures.
  Sofia Sans Extra Condensed is used as an accent only, on the ID card name and the footer.
- Logo: `src/components/logo.tsx` is a **placeholder**. Swap in the official mark from the Terac Brand Kit (Figma).

## Cards
1. **Hero + ID card**: `src/components/hero.tsx`, `src/components/id-card.tsx`. The card tilts toward the pointer, has a glare and holographic sheen that follow it, and flips on click or Enter.
2. **Join flow**: `src/components/join-flow.tsx`. Four steps (identity, expertise, simulated verification, rate and availability) with a live ID card preview that is "issued" at the end.
3. **Dashboard**: `src/app/dashboard/page.tsx`. Sidebar, ⌘K search, metrics, an earnings chart you can hover, an activity feed, and an invitations table you can filter, accept or decline.

All figures are sample data. Screenshots are in `docs/screens/`.
