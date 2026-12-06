import Link from "next/link";
import { Hero } from "@/components/hero";
import { JoinFlow } from "@/components/join-flow";
import { Logo } from "@/components/logo";

export default function Home() {
  return (
    <main>
      <header className="sticky top-0 z-30 border-b border-line bg-cream/80 backdrop-blur-md">
        <nav className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-6">
          <Link href="/" aria-label="Terac home">
            <Logo className="h-6" />
          </Link>
          <div className="hidden items-center gap-8 text-sm text-muted md:flex">
            <a href="#how" className="transition hover:text-ink">How it works</a>
            <a href="#join" className="transition hover:text-ink">For experts</a>
            <Link href="/dashboard" className="transition hover:text-ink">Dashboard</Link>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="hidden text-sm text-muted transition hover:text-ink sm:block">Log in</Link>
            <a href="#join" className="rounded-full bg-ink px-4 py-2 text-sm text-white transition hover:bg-blue">
              Get verified
            </a>
          </div>
        </nav>
      </header>

      <Hero />

      <section id="how" className="border-t border-line">
        <div className="mx-auto grid max-w-[1240px] md:grid-cols-3">
          {[
            ["01", "Verify once", "One identity and credential check. Your ID travels with you across every engagement."],
            ["02", "Get matched", "Research teams and AI labs request your field. Invitations arrive scored by fit."],
            ["03", "Get paid", "Set your rate. Track hours, ratings and payouts from a single workspace."],
          ].map(([n, t, d], i) => (
            <div key={n} className={`px-6 py-12 ${i > 0 ? "md:border-l md:border-line" : ""}`}>
              <div className="label text-blue">{n}</div>
              <h3 className="display mt-4 text-2xl">{t}</h3>
              <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <JoinFlow />

      <footer className="bg-ink text-white">
        <div className="mx-auto max-w-[1240px] px-6 pt-20 pb-10">
          <div className="condensed text-[clamp(72px,16vw,240px)] text-white">Know more.</div>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6">
            <Logo className="h-5" inverted />
            <span className="label text-white/50">© 2026 Terac · Studios 01</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
