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
- Type: Manrope throughout (headings SemiBold, body Regular, UI labels Medium). Numbers and IDs use Manrope with tabular figures; no monospace font.
- Design rules (from the Impeccable design review): no small labels above headings, a single SVG icon set (`src/components/icons.tsx`) instead of Unicode glyphs, secondary text kept at 4.5:1 contrast or better, browser surfaces themed (caret, scrollbars, focus), and toasts in the bottom-right that clear when you change tab.
- Logo: `src/components/logo.tsx` draws the official Terac lockup (mark + wordmark), copied verbatim from terac.com/brand/wordmark-light.svg. Source files live in `public/brand/`; the favicon is `src/app/icon.svg`.

## Cards
1. **Hero + ID card**: `src/components/hero.tsx`, `src/components/id-card.tsx`. The card tilts toward the pointer, has a glare and holographic sheen that follow it, and flips on click or Enter.
2. **Join flow**: `src/components/join-flow.tsx`. Four steps (identity, expertise, simulated verification, rate and availability) with a live ID card preview that is "issued" at the end.
3. **Dashboard**: `src/app/dashboard/page.tsx`, with views in `src/components/dashboard/`. Each tab has its own link (`/dashboard#invitations` and so on).
   - **Overview**: metrics (click through to tabs), an earnings chart you can hover, activity, and the invitations table.
   - **Invitations**: inbox plus a detail pane (brief, deliverables, rate, scope and total, match reasons), accept, decline or undo, and a box to ask the client a question.
   - **Engagements**: hours logged against budget, milestones you can tick off, and quick time logging. Accepting an invitation creates an engagement here.
   - **Earnings**: 3, 6 or 12 month range, a breakdown by engagement type, payouts history, and an instant withdrawal with a confirm step.
   - **Profile & ID**: the ID card updates live as you edit the profile, plus topics, availability switches, and credentials with a renew action.

All figures are sample data. Screenshots are in `docs/screens/`.
