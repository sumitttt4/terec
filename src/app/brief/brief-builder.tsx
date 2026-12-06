"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { FIELDS } from "@/lib/expert";
import { EXPERTS, findExpert, initialsOf, type PublicExpert } from "@/lib/experts";

const KINDS = ["Evaluation", "Red-teaming", "Rubric design", "Task authoring", "Review"] as const;
const WINDOWS = [
  ["1 week", 1],
  ["2 weeks", 2],
  ["1 month", 4],
] as const;
const FEE = 0.12;

function score(e: PublicExpert, field: string, rate: number, hoursPerWeek: number, text: string) {
  let s = 0;
  if (e.field === field) s += 52;
  if (e.rate <= rate) s += 18;
  else s += Math.max(0, 18 - (e.rate - rate) / 5);
  if (e.hoursPerWeek >= hoursPerWeek) s += 12;
  const words = text.toLowerCase();
  const hits = e.topics.filter((t) => words.includes(t.toLowerCase().split(" ")[0])).length + (words.includes(e.specialty.toLowerCase().split(" ")[0]) ? 1 : 0);
  s += Math.min(18, hits * 9);
  return Math.round(Math.min(99, s));
}

export function BriefBuilder({ invite }: { invite?: string }) {
  const preset = invite ? findExpert(invite) : undefined;
  const [title, setTitle] = useState("");
  const [field, setField] = useState<string>(preset?.field ?? "Medicine");
  const [kind, setKind] = useState<(typeof KINDS)[number]>("Evaluation");
  const [hours, setHours] = useState(12);
  const [weeks, setWeeks] = useState<number>(2);
  const [rate, setRate] = useState(preset ? Math.max(preset.rate, 150) : 220);
  const [details, setDetails] = useState("");
  const [picked, setPicked] = useState<string[]>(preset ? [preset.slug] : []);
  const [sent, setSent] = useState(false);
  const [touched, setTouched] = useState(false);

  const ranked = useMemo(
    () =>
      EXPERTS.map((e) => ({ e, s: score(e, field, rate, hours / weeks, `${title} ${details}`) }))
        .sort((a, b) => b.s - a.s)
        .slice(0, 5),
    [field, rate, hours, weeks, title, details],
  );

  const chosen = EXPERTS.filter((e) => picked.includes(e.slug));
  const subtotal = hours * rate;
  const titleOk = title.trim().length >= 6;
  const ready = titleOk && picked.length > 0;
  const toggle = (slug: string) => setPicked((p) => (p.includes(slug) ? p.filter((x) => x !== slug) : p.length >= 3 ? p : [...p, slug]));

  if (sent) {
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-2xl px-6 py-24 text-center">
        <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 18 }} className="mx-auto grid size-16 place-items-center rounded-full bg-blue text-white">
          <Icon name="check" className="size-8" strokeWidth={2.5} />
        </motion.span>
        <h1 className="display mt-8 text-[clamp(40px,5vw,64px)]">Brief sent.</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-muted">
          “{title.trim()}” is with {chosen.map((c) => c.name.split(" ")[0]).join(", ").replace(/, ([^,]*)$/, " and $1")}. Most experts reply within a few hours. You will get an email for each response.
        </p>
        <ul className="mx-auto mt-10 max-w-md divide-y divide-line rounded-2xl border border-line bg-white text-left">
          {chosen.map((c) => (
            <li key={c.slug} className="flex items-center gap-3 px-5 py-4">
              <span className="grid size-9 place-items-center rounded-full bg-blue text-xs font-semibold text-white">{initialsOf(c.name)}</span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium">{c.name}</div>
                <div className="text-sm text-muted">Usually replies in {c.responseHours}h</div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm text-muted">
                <span className="size-1.5 animate-pulse rounded-full bg-blue" /> Awaiting reply
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex justify-center gap-3">
          <button
            onClick={() => {
              setSent(false);
              setTitle("");
              setDetails("");
              setPicked([]);
              setTouched(false);
            }}
            className="rounded-full border border-line bg-white px-5 py-2.5 text-sm transition hover:border-ink"
          >
            Write another brief
          </button>
          <Link href="/experts" className="rounded-full bg-ink px-5 py-2.5 text-sm text-white transition hover:bg-blue">
            Browse experts
          </Link>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="mx-auto max-w-[1240px] px-6 pt-14 pb-24">
      <h1 className="display text-[clamp(44px,6vw,76px)]">Post a brief.</h1>
      <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-muted">Describe the work. Matches update as you type, and you choose up to three experts to invite.</p>

      <form
        className="mt-10 grid items-start gap-8 lg:grid-cols-[1.25fr_1fr]"
        onSubmit={(ev) => {
          ev.preventDefault();
          setTouched(true);
          if (ready) setSent(true);
        }}
      >
        <div className="space-y-6 rounded-2xl border border-line bg-white p-6 sm:p-8">
          <label className="block">
            <span className="text-sm font-medium">Brief title</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Review heart failure answers from our triage model"
              aria-invalid={touched && !titleOk}
              className={`mt-2 w-full rounded-xl border bg-white px-4 py-3 text-[16px] outline-none transition focus:ring-4 ${touched && !titleOk ? "border-ink focus:ring-ink/10" : "border-line hover:border-ink/30 focus:border-blue focus:ring-blue/10"}`}
            />
            {touched && !titleOk && <span className="mt-1.5 block text-sm">Give the brief a title of at least six characters.</span>}
          </label>

          <div role="group" aria-label="Field">
            <span className="text-sm font-medium">Field</span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {FIELDS.map((f) => (
                <button type="button" key={f} onClick={() => setField(f)} aria-pressed={field === f} className={`rounded-full border px-3.5 py-1.5 text-sm transition ${field === f ? "border-blue bg-blue text-white" : "border-line text-muted hover:border-ink/30 hover:text-ink"}`}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div role="group" aria-label="Type of work">
            <span className="text-sm font-medium">Type of work</span>
            <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
              {KINDS.map((k) => (
                <button type="button" key={k} onClick={() => setKind(k)} aria-pressed={kind === k} className={`rounded-lg border px-2 py-2 text-sm transition ${kind === k ? "border-ink bg-ink text-white" : "border-line text-muted hover:border-ink/30 hover:text-ink"}`}>
                  {k}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <label className="block">
              <span className="flex items-baseline justify-between text-sm">
                <span className="font-medium">Scope</span>
                <span className="tabular-nums text-muted">{hours} hours</span>
              </span>
              <input type="range" min={2} max={60} value={hours} onChange={(e) => setHours(Number(e.target.value))} className="mt-3 w-full" />
            </label>
            <label className="block">
              <span className="flex items-baseline justify-between text-sm">
                <span className="font-medium">Budget rate</span>
                <span className="tabular-nums text-muted">up to ${rate}/h</span>
              </span>
              <input type="range" min={120} max={320} step={10} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="mt-3 w-full" />
            </label>
          </div>

          <div role="group" aria-label="Deadline">
            <span className="text-sm font-medium">Deadline</span>
            <div className="mt-2 inline-flex rounded-lg border border-line p-0.5">
              {WINDOWS.map(([l, w]) => (
                <button type="button" key={l} onClick={() => setWeeks(w)} aria-pressed={weeks === w} className={`h-8 rounded-md px-3.5 text-sm transition ${weeks === w ? "bg-ink text-white" : "text-muted hover:text-ink"}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="text-sm font-medium">What should the expert do?</span>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={4}
              maxLength={600}
              placeholder="Grade 200 model answers for guideline accuracy and flag anything unsafe. We will share a rubric draft."
              className="mt-2 w-full resize-none rounded-xl border border-line bg-white px-4 py-3 text-[15px] leading-relaxed outline-none transition hover:border-ink/30 focus:border-blue focus:ring-4 focus:ring-blue/10"
            />
            <span className="mt-1 block text-right text-xs tabular-nums text-muted">{details.length} / 600</span>
          </label>
        </div>

        <div className="space-y-4 lg:sticky lg:top-24">
          <div className="overflow-hidden rounded-2xl border border-line bg-white">
            <div className="flex items-baseline justify-between border-b border-line px-5 py-4">
              <h2 className="text-sm font-semibold">Best matches</h2>
              <span className="text-sm tabular-nums text-muted">{picked.length} of 3 selected</span>
            </div>
            <motion.ul layout>
              {ranked.map(({ e, s }) => {
                const on = picked.includes(e.slug);
                const full = !on && picked.length >= 3;
                return (
                  <motion.li key={e.slug} layout transition={{ type: "spring", stiffness: 500, damping: 40 }}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      disabled={full}
                      onClick={() => toggle(e.slug)}
                      className={`flex w-full items-center gap-3 border-b border-line px-5 py-3.5 text-left transition last:border-b-0 disabled:opacity-45 ${on ? "bg-blue/[0.04]" : "hover:bg-cream"}`}
                    >
                      <span className={`grid size-[18px] shrink-0 place-items-center rounded-[5px] border transition ${on ? "border-blue bg-blue text-white" : "border-ink/30 bg-white"}`}>
                        {on && <Icon name="check" className="size-3" strokeWidth={2.5} />}
                      </span>
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-xs font-semibold text-white">{initialsOf(e.name)}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{e.name}</span>
                        <span className="block truncate text-xs text-muted">
                          {e.specialty} · ${e.rate}/h
                        </span>
                      </span>
                      <span className="w-14 text-right">
                        <span className={`block text-sm font-semibold tabular-nums ${s >= 80 ? "text-blue" : ""}`}>{s}%</span>
                        <span className="mt-1 block h-1 overflow-hidden rounded-full bg-ink/[0.07]">
                          <motion.span className="block h-full rounded-full bg-blue" animate={{ width: `${s}%` }} transition={{ duration: 0.4 }} />
                        </span>
                      </span>
                    </button>
                  </motion.li>
                );
              })}
            </motion.ul>
          </div>

          <div className="rounded-2xl bg-ink p-6 text-white">
            <div className="flex items-baseline justify-between text-sm text-white/70">
              <span>
                {hours}h at up to ${rate}/h
              </span>
              <span className="tabular-nums">${subtotal.toLocaleString("en-US")}</span>
            </div>
            <div className="mt-2 flex items-baseline justify-between text-sm text-white/70">
              <span>Terac fee, 12%</span>
              <span className="tabular-nums">${Math.round(subtotal * FEE).toLocaleString("en-US")}</span>
            </div>
            <div className="mt-4 flex items-baseline justify-between border-t border-white/15 pt-4">
              <span className="text-sm">Estimated maximum</span>
              <motion.span key={subtotal} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="text-[1.75rem] font-semibold tabular-nums tracking-[-0.02em]">
                ${Math.round(subtotal * (1 + FEE)).toLocaleString("en-US")}
              </motion.span>
            </div>
            <button type="submit" className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-blue py-3 text-sm font-medium transition hover:bg-white hover:text-blue">
              {picked.length ? `Send to ${picked.length} expert${picked.length > 1 ? "s" : ""}` : "Send brief"} <Icon name="send" className="size-4" />
            </button>
            <AnimatePresence>
              {touched && picked.length === 0 && (
                <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-3 text-center text-sm text-white/80">
                  Pick at least one expert from the matches above.
                </motion.p>
              )}
            </AnimatePresence>
            <p className="mt-3 text-center text-xs text-white/60">You are only charged for hours an expert logs and you approve.</p>
          </div>
        </div>
      </form>
    </div>
  );
}
