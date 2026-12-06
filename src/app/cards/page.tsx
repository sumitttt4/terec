import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";
import { SiteFooter, SiteHeader } from "@/components/site";
import { EXPERTS } from "@/lib/experts";

export const metadata: Metadata = { title: "All screens | Terac" };

const CARDS: [string, string, string, IconName][] = [
  ["Homepage hero and Expert ID", "Type your name and watch your card mint. Tilt, glare and a flip to the back.", "/", "id"],
  ["Join flow", "Four steps from identity to rate, with a live card preview and a simulated check.", "/#join", "check"],
  ["Expert dashboard", "Overview, invitations, engagements, earnings and profile in one workspace.", "/dashboard", "overview"],
  ["Expert directory", "Search and filter verified experts by field, seniority, rate and reply time.", "/experts", "search"],
  ["Public expert profile", "What a client sees: credentials, stats, reviews and an invite button.", `/experts/${EXPERTS[0].slug}`, "globe"],
  ["Brief builder", "Clients describe the work and matches re-rank live as they type.", "/brief", "file"],
  ["ID check", "The page behind the card's QR code. Valid and not-found states.", `/id/${EXPERTS[0].id}`, "shield"],
  ["Pricing for teams", "Plans, a monthly cost estimator and common questions.", "/pricing", "wallet"],
  ["Mobile app", "Wallet, swipeable invitations and earnings on three working phones.", "/mobile", "phone"],
  ["Messages", "Threads tied to engagements, with replies and a typing indicator.", "/dashboard#messages", "message"],
  ["Verification", "Upload a credential and watch each automated check run.", "/dashboard#verification", "upload"],
  ["Settings", "Account, payout method, notification matrix and signed-in devices.", "/dashboard#settings", "sliders"],
];

export default function CardsPage() {
  return (
    <main className="bg-cream">
      <SiteHeader />
      <div className="mx-auto max-w-[1240px] px-6 pt-14 pb-24">
        <h1 className="display text-[clamp(44px,6vw,76px)]">Twelve screens.</h1>
        <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-muted">Terac Studios 01, Product track. Every screen is interactive and uses the same tokens, type and components.</p>
        <ol className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {CARDS.map(([title, text, href, icon], i) => (
            <li key={title} className="bg-white">
              <Link href={href} className="group flex h-full flex-col p-7 transition hover:bg-cream/60">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium tabular-nums text-blue">{String(i + 1).padStart(2, "0")}</span>
                  <span className="grid size-9 place-items-center rounded-full bg-cream text-ink transition group-hover:bg-blue group-hover:text-white">
                    <Icon name={icon} className="size-[18px]" />
                  </span>
                </div>
                <h2 className="mt-10 text-xl font-semibold tracking-[-0.02em]">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                  Open <Icon name="arrowRight" className="size-3.5" />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
      <SiteFooter />
    </main>
  );
}
