import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { IdCard } from "@/components/id-card";
import { SiteFooter, SiteHeader } from "@/components/site";
import { EXPERTS, findExpert } from "@/lib/experts";

export function generateStaticParams() {
  return EXPERTS.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const e = findExpert((await params).slug);
  return { title: e ? `${e.name} · ${e.specialty} | Terac` : "Expert not found | Terac" };
}

export default async function ExpertProfile({ params }: { params: Promise<{ slug: string }> }) {
  const e = findExpert((await params).slug);
  if (!e) notFound();
  const first = e.name.split(" ")[0];

  return (
    <main className="bg-cream">
      <SiteHeader active="/experts" cta={{ href: `/brief?expert=${e.slug}`, label: `Invite ${first}` }} />

      <div className="mx-auto max-w-[1240px] px-6 pt-8 pb-24">
        <Link href="/experts" className="inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-ink">
          <Icon name="arrowLeft" className="size-4" /> All experts
        </Link>

        <section className="mt-8 grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-blue/10 px-3 py-1 text-sm font-medium text-blue">
              <Icon name="shield" className="size-4" strokeWidth={2} /> Verified {e.tier.toLowerCase()} expert
            </div>
            <h1 className="display mt-5 text-[clamp(48px,7vw,92px)]">{e.name}</h1>
            <p className="mt-3 text-xl text-muted">
              {e.specialty}, {e.field.toLowerCase()} · {e.location}
            </p>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed">{e.bio}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/brief?expert=${e.slug}`} className="inline-flex items-center gap-2 rounded-full bg-blue px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-deep">
                Invite to a brief <Icon name="arrowRight" className="size-4" />
              </Link>
              <Link href={`/id/${e.id}`} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-sm transition hover:border-ink">
                Check ID {e.id}
              </Link>
            </div>
          </div>
          <div className="rounded-3xl bg-white p-8 ring-1 ring-line sm:p-12">
            <IdCard expert={e} />
          </div>
        </section>

        <section className="mt-16 grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-white md:grid-cols-4">
          {[
            ["Rating", e.rating.toFixed(2), `${e.reviews} reviews`],
            ["Engagements", String(e.engagements), "Completed on Terac"],
            ["Typical reply", `${e.responseHours}h`, "Median, last 30 days"],
            ["Rate", `$${e.rate}`, `per hour · ${e.hoursPerWeek} h/wk open`],
          ].map(([k, v, d], i) => (
            <div key={k} className={`p-6 ${i % 2 ? "border-l border-line" : ""} ${i > 1 ? "border-t border-line md:border-t-0" : ""} ${i === 2 ? "md:border-l" : ""}`}>
              <div className="text-sm text-muted">{k}</div>
              <div className="mt-2 text-[2rem] leading-none font-semibold tabular-nums tracking-[-0.025em]">{v}</div>
              <div className="mt-2 text-sm text-muted">{d}</div>
            </div>
          ))}
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.3fr]">
          <div className="space-y-6">
            <div className="rounded-2xl border border-line bg-white p-6">
              <h2 className="text-sm font-semibold">Topics</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {e.topics.map((t) => (
                  <span key={t} className="rounded-full bg-cream px-3 py-1 text-sm ring-1 ring-line">{t}</span>
                ))}
              </div>
              <h2 className="mt-6 text-sm font-semibold">Languages</h2>
              <p className="mt-2 text-sm text-muted">{e.languages.join(", ")}</p>
            </div>
            <div className="overflow-hidden rounded-2xl border border-line bg-white">
              <div className="flex items-baseline justify-between border-b border-line px-6 py-4">
                <h2 className="text-sm font-semibold">Verified credentials</h2>
                <span className="text-sm text-muted">Checked by Terac</span>
              </div>
              <ul>
                {e.credentials.map((c) => (
                  <li key={c.name} className="flex items-center gap-3 border-b border-line px-6 py-4 last:border-b-0">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-blue/10 text-blue">
                      <Icon name="check" className="size-4" strokeWidth={2.5} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium">{c.name}</div>
                      <div className="text-sm text-muted">{c.issuer}</div>
                    </div>
                    <span className="text-sm tabular-nums text-muted">{c.verified}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-white p-6">
            <h2 className="text-sm font-semibold">What clients say</h2>
            <ul className="mt-2 divide-y divide-line">
              {e.quotes.map((q) => (
                <li key={q.text} className="py-6">
                  <blockquote className="display text-[clamp(22px,2.4vw,30px)] leading-[1.15]">“{q.text}”</blockquote>
                  <div className="mt-3 text-sm text-muted">
                    {q.who} · {q.kind}
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-cream p-5">
              <p className="text-sm">
                <span className="font-semibold">{first} has {e.hoursPerWeek} hours open this week.</span>{" "}
                <span className="text-muted">Invitations are answered in about {e.responseHours}h.</span>
              </p>
              <Link href={`/brief?expert=${e.slug}`} className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm text-white transition hover:bg-blue">
                Invite {first} <Icon name="arrowRight" className="size-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </div>
      <SiteFooter />
    </main>
  );
}
