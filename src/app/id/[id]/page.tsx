import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { EXPERTS, findExpert, initialsOf } from "@/lib/experts";
import { CheckForm } from "./check-form";

export function generateStaticParams() {
  return EXPERTS.map((e) => ({ id: e.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: `ID check ${decodeURIComponent(id).toUpperCase()} | Terac` };
}

export default async function IdCheck({ params }: { params: Promise<{ id: string }> }) {
  const id = decodeURIComponent((await params).id).toUpperCase();
  const e = findExpert(id);

  return (
    <main className="min-h-screen bg-cream">
      <header className="mx-auto flex h-16 max-w-3xl items-center justify-between px-6">
        <Link href="/" aria-label="Terac home">
          <Logo className="h-7" />
        </Link>
        <span className="text-sm text-muted">ID check</span>
      </header>

      <div className="mx-auto max-w-3xl px-6 pt-6 pb-20">
        {e ? (
          <>
            <section className="overflow-hidden rounded-3xl bg-blue text-white">
              <div className="flex items-center gap-4 px-8 pt-8">
                <span className="grid size-12 place-items-center rounded-full bg-white text-blue">
                  <Icon name="check" className="size-6" strokeWidth={2.75} />
                </span>
                <div>
                  <div className="text-lg font-semibold">Valid Terac Expert ID</div>
                  <div className="text-sm text-white/75">Checked Sun 6 Dec 2026 against Terac records</div>
                </div>
              </div>
              <div className="mt-8 grid gap-6 border-t border-white/15 px-8 py-8 sm:grid-cols-[auto_1fr] sm:items-center">
                <span className="grid size-20 place-items-center rounded-2xl bg-white/10 text-2xl font-semibold ring-1 ring-white/25">{initialsOf(e.name)}</span>
                <div>
                  <h1 className="display text-[clamp(36px,6vw,56px)] text-white">{e.name}</h1>
                  <p className="mt-1 text-white/80">
                    {e.specialty}, {e.field.toLowerCase()} · {e.tier}
                  </p>
                </div>
              </div>
              <dl className="grid grid-cols-2 border-t border-white/15 sm:grid-cols-4">
                {[
                  ["ID", e.id],
                  ["Member since", e.since],
                  ["Status", "Active"],
                  ["Engagements", String(e.engagements)],
                ].map(([k, v], i) => (
                  <div key={k} className={`px-8 py-5 ${i % 2 ? "border-l border-white/15" : ""} ${i > 1 ? "border-t border-white/15 sm:border-t-0" : ""} ${i === 2 ? "sm:border-l" : ""}`}>
                    <dt className="text-xs text-white/65">{k}</dt>
                    <dd className="mt-1 font-medium tabular-nums">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="mt-6 overflow-hidden rounded-2xl border border-line bg-white">
              <h2 className="border-b border-line px-6 py-4 text-sm font-semibold">What Terac verified</h2>
              <ul>
                {e.credentials.map((c) => (
                  <li key={c.name} className="flex items-center gap-3 border-b border-line px-6 py-4 last:border-b-0">
                    <Icon name="shield" className="size-5 text-blue" strokeWidth={2} />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium">{c.name}</div>
                      <div className="text-sm text-muted">{c.issuer}</div>
                    </div>
                    <span className="text-sm tabular-nums text-muted">Verified {c.verified}</span>
                  </li>
                ))}
              </ul>
              <p className="border-t border-line bg-cream/60 px-6 py-4 text-sm text-muted">
                Terac checks documents with the issuer and repeats checks before they expire. We never show document numbers on this page.
              </p>
            </section>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/experts/${e.slug}`} className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm text-white transition hover:bg-blue">
                View full profile <Icon name="arrowRight" className="size-4" />
              </Link>
              <Link href={`/brief?expert=${e.slug}`} className="rounded-full border border-line bg-white px-5 py-3 text-sm transition hover:border-ink">
                Invite to a brief
              </Link>
            </div>
          </>
        ) : (
          <section className="rounded-3xl border border-line bg-white px-8 py-14 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-ink text-white">
              <Icon name="x" className="size-6" strokeWidth={2.5} />
            </span>
            <h1 className="display mt-6 text-[clamp(32px,5vw,48px)]">No expert with this ID</h1>
            <p className="mx-auto mt-3 max-w-md text-muted">
              <span className="font-medium tabular-nums text-ink">{id}</span> is not a current Terac Expert ID. Check for typos, or ask the person to share the link from their dashboard.
            </p>
          </section>
        )}

        <section className="mt-12">
          <h2 className="text-sm font-semibold">Check another ID</h2>
          <p className="mt-1 text-sm text-muted">Every Expert ID has eight digits. Try {EXPERTS[4].id}.</p>
          <div className="mt-3 max-w-md">
            <CheckForm />
          </div>
        </section>
      </div>
    </main>
  );
}
