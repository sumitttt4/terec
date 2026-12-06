import Link from "next/link";
import { Logo } from "@/components/logo";

const LINKS = [
  ["/experts", "Find experts"],
  ["/brief", "Post a brief"],
  ["/pricing", "For teams"],
  ["/mobile", "App"],
] as const;

/** Header shared by the public pages. `active` underlines the current section. */
export function SiteHeader({ active, cta = { href: "/#join", label: "Get verified" } }: { active?: string; cta?: { href: string; label: string } }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-cream/80 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-6 px-6">
        <Link href="/" aria-label="Terac home">
          <Logo className="h-8" />
        </Link>
        <div className="hidden items-center gap-7 text-sm md:flex">
          {LINKS.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={active === href ? "page" : undefined}
              className={`transition ${active === href ? "text-ink underline decoration-blue decoration-2 underline-offset-[22px]" : "text-muted hover:text-ink"}`}
            >
              {label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="hidden text-sm text-muted transition hover:text-ink sm:block">
            Log in
          </Link>
          <Link href={cta.href} className="rounded-full bg-ink px-4 py-2 text-sm text-white transition hover:bg-blue">
            {cta.label}
          </Link>
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-cream">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 px-6 py-8">
        <Logo className="h-7" />
        <div className="flex flex-wrap gap-6 text-sm text-muted">
          <Link href="/cards" className="transition hover:text-ink">All screens</Link>
          <Link href="/experts" className="transition hover:text-ink">Experts</Link>
          <Link href="/pricing" className="transition hover:text-ink">For teams</Link>
          <span>© 2026 Terac. Studios 01.</span>
        </div>
      </div>
    </footer>
  );
}
