import Link from "next/link";
import { Landing } from "@/components/landing";
import { Logo } from "@/components/logo";
import { SiteHeader } from "@/components/site";

export default function Home() {
  return (
    <main>
      <SiteHeader />

      <Landing>
      <section id="how" className="scroll-mt-16">
        <div className="mx-auto grid max-w-[1240px] md:grid-cols-3">
          {[
            ["01", "Verify once", "One identity and credential check. Your ID travels with you across every engagement."],
            ["02", "Get matched", "Research teams and AI labs request your field. Invitations arrive scored by fit."],
            ["03", "Get paid", "Set your rate. Track hours, ratings and payouts from a single workspace."],
          ].map(([n, t, d], i) => (
            <div key={n} className={`px-6 py-12 ${i > 0 ? "md:border-l md:border-line" : ""}`}>
              <div className="text-sm font-medium tabular-nums text-blue">{n}</div>
              <h3 className="display mt-4 text-2xl">{t}</h3>
              <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      </Landing>

      <footer className="bg-ink text-white">
        <div className="mx-auto max-w-[1240px] px-6 pt-20 pb-10">
          <div className="display text-[clamp(64px,13vw,200px)] text-white">Know more.</div>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6">
            <Logo className="h-8" inverted />
            <div className="flex flex-wrap items-center gap-6 text-sm text-white/60">
              <Link href="/cards" className="transition hover:text-white">All screens</Link>
              <span>© 2026 Terac. Studios 01.</span>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
