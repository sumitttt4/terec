"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { FIELDS } from "@/lib/expert";
import { EXPERTS, initialsOf, type PublicExpert } from "@/lib/experts";

type Sort = "match" | "rating" | "rate";
const TIERS = ["Any", "Associate", "Senior", "Principal"] as const;

export function Directory() {
  const [q, setQ] = useState("");
  const [field, setField] = useState<string>("All");
  const [tier, setTier] = useState<(typeof TIERS)[number]>("Any");
  const [maxRate, setMaxRate] = useState(300);
  const [fast, setFast] = useState(false);
  const [sort, setSort] = useState<Sort>("match");

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = EXPERTS.filter(
      (e) =>
        (field === "All" || e.field === field) &&
        (tier === "Any" || e.tier === tier) &&
        e.rate <= maxRate &&
        (!fast || e.responseHours <= 3) &&
        (!needle || [e.name, e.specialty, e.field, e.location, ...e.topics].join(" ").toLowerCase().includes(needle)),
    );
    return list.sort((a, b) => (sort === "rating" ? b.rating - a.rating : sort === "rate" ? a.rate - b.rate : b.engagements - a.engagements));
  }, [q, field, tier, maxRate, fast, sort]);

  const filtered = field !== "All" || tier !== "Any" || maxRate < 300 || fast || q;
  const reset = () => {
    setQ("");
    setField("All");
    setTier("Any");
    setMaxRate(300);
    setFast(false);
  };

  return (
    <div className="mx-auto max-w-[1240px] px-6 pt-14 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="display text-[clamp(44px,6vw,76px)]">Find a verified expert.</h1>
          <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-muted">Every person here passed identity and credential checks. Filter by field, seniority and rate, then invite them to a brief.</p>
        </div>
        <Link href="/brief" className="inline-flex items-center gap-2 rounded-full bg-blue px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-deep">
          Post a brief <Icon name="arrowRight" className="size-4" />
        </Link>
      </div>

      {/* search + field chips */}
      <div className="mt-10 rounded-2xl border border-line bg-white p-3">
        <label className="flex items-center gap-3 rounded-xl px-3 py-2 transition focus-within:bg-cream">
          <Icon name="search" className="size-5 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, specialty, topic or city" className="w-full bg-transparent text-[16px] outline-none" />
          {q && (
            <button onClick={() => setQ("")} aria-label="Clear search" className="grid size-6 place-items-center rounded text-muted hover:bg-ink/5 hover:text-ink">
              <Icon name="x" className="size-4" />
            </button>
          )}
        </label>
        <div className="mt-2 flex flex-wrap gap-1.5 border-t border-line px-1 pt-3" role="group" aria-label="Field">
          {["All", ...FIELDS].map((f) => {
            const on = field === f;
            return (
              <button key={f} onClick={() => setField(f)} aria-pressed={on} className={`relative rounded-full px-3.5 py-1.5 text-sm transition ${on ? "text-white" : "text-muted hover:text-ink"}`}>
                {on && <motion.span layoutId="field-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
                <span className="relative">{f}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[240px_1fr]">
        {/* filters */}
        <aside className="space-y-7 lg:sticky lg:top-24 lg:self-start">
          <div>
            <div className="text-sm font-semibold">Seniority</div>
            <div className="mt-3 grid grid-cols-2 gap-1.5">
              {TIERS.map((t) => (
                <button key={t} onClick={() => setTier(t)} aria-pressed={tier === t} className={`rounded-lg border px-3 py-2 text-sm transition ${tier === t ? "border-blue bg-blue/5 text-blue" : "border-line bg-white text-muted hover:border-ink/30 hover:text-ink"}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="flex items-baseline justify-between text-sm">
              <span className="font-semibold">Max rate</span>
              <span className="tabular-nums text-muted">{maxRate >= 300 ? "Any" : `$${maxRate}/h`}</span>
            </div>
            <input type="range" min={120} max={300} step={10} value={maxRate} onChange={(e) => setMaxRate(Number(e.target.value))} className="mt-3 w-full" aria-label="Maximum hourly rate" />
          </div>
          <label className="flex cursor-pointer items-start gap-3 text-sm">
            <input type="checkbox" checked={fast} onChange={(e) => setFast(e.target.checked)} className="mt-0.5 size-4" />
            <span>
              <span className="font-semibold">Replies within 3 hours</span>
              <span className="block text-muted">Median response time over the last 30 days.</span>
            </span>
          </label>
          {filtered && (
            <button onClick={reset} className="text-sm text-blue underline-offset-4 hover:underline">
              Clear all filters
            </button>
          )}
        </aside>

        {/* results */}
        <section>
          <div className="mb-4 flex items-center justify-between gap-4 text-sm">
            <span className="text-muted" aria-live="polite">
              <span className="font-medium tabular-nums text-ink">{shown.length}</span> {shown.length === 1 ? "expert" : "experts"}
            </span>
            <label className="flex items-center gap-2 text-muted">
              Sort by
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="rounded-lg border border-line bg-white px-2.5 py-1.5 text-ink outline-none focus:border-blue">
                <option value="match">Most engagements</option>
                <option value="rating">Highest rated</option>
                <option value="rate">Lowest rate</option>
              </select>
            </label>
          </div>
          <motion.ul layout className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {shown.map((e) => (
                <motion.li key={e.slug} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.2 }}>
                  <ExpertCard e={e} />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
          {shown.length === 0 && (
            <div className="rounded-2xl border border-dashed border-ink/20 px-6 py-16 text-center">
              <div className="text-sm font-medium">No experts match these filters</div>
              <p className="mx-auto mt-1 max-w-xs text-sm text-muted">Try a higher rate or any seniority. Or post a brief and we will source someone for you.</p>
              <div className="mt-4 flex justify-center gap-2">
                <button onClick={reset} className="rounded-full border border-line bg-white px-4 py-2 text-sm transition hover:border-ink">Clear filters</button>
                <Link href="/brief" className="rounded-full bg-ink px-4 py-2 text-sm text-white transition hover:bg-blue">Post a brief</Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function ExpertCard({ e }: { e: PublicExpert }) {
  return (
    <Link href={`/experts/${e.slug}`} className="group flex h-full flex-col rounded-2xl border border-line bg-white p-5 transition hover:-translate-y-0.5 hover:border-ink/20 hover:shadow-[0_12px_30px_-16px_rgba(17,17,17,0.25)]">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-blue text-sm font-semibold text-white">{initialsOf(e.name)}</span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate font-semibold tracking-[-0.01em]">{e.name}</span>
            <Icon name="shield" className="size-4 text-blue" strokeWidth={2} />
          </div>
          <div className="truncate text-sm text-muted">
            {e.specialty} · {e.location}
          </div>
        </div>
      </div>
      <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-muted">{e.bio}</p>
      <div className="mt-4 mb-5 flex flex-wrap gap-1.5">
        {e.topics.slice(0, 3).map((t) => (
          <span key={t} className="rounded-md bg-cream px-2 py-0.5 text-xs">{t}</span>
        ))}
      </div>
      <div className="mt-auto flex items-center justify-between border-t border-line pt-4 text-sm">
        <span className="inline-flex items-center gap-1 tabular-nums">
          <Icon name="star" className="size-3.5 text-blue" strokeWidth={2} />
          <span className="font-medium">{e.rating.toFixed(2)}</span>
          <span className="text-muted">({e.reviews})</span>
        </span>
        <span className="text-muted">{e.tier}</span>
        <span className="font-semibold tabular-nums">${e.rate}/h</span>
      </div>
    </Link>
  );
}
