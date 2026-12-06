"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons";

type Billing = "monthly" | "annual";

const PLANS = [
  {
    name: "Pilot",
    blurb: "For a first project with a few experts.",
    price: { monthly: 0, annual: 0 },
    fee: 15,
    cta: "Post a brief",
    href: "/brief",
    features: ["Pay only for approved hours", "Up to 3 experts per brief", "Verified IDs and credentials", "Email support"],
  },
  {
    name: "Team",
    blurb: "For research teams running work every month.",
    price: { monthly: 490, annual: 392 },
    fee: 10,
    cta: "Start with Team",
    href: "/brief",
    featured: true,
    features: ["Everything in Pilot", "Unlimited briefs and seats", "Saved expert shortlists", "Shared rubrics and review queues", "Priority matching"],
  },
  {
    name: "Lab",
    blurb: "For labs that need volume, security reviews and custom checks.",
    price: { monthly: null, annual: null },
    fee: null,
    cta: "Talk to us",
    href: "mailto:hello@terac.com",
    features: ["Everything in Team", "Custom credential checks", "Data handling agreements", "Dedicated expert sourcing", "Invoiced billing"],
  },
] as const;

const FAQ = [
  ["How are experts verified?", "Every expert passes an identity check and has at least one credential confirmed with the issuer, such as a licence, degree or employer. Checks repeat before documents expire."],
  ["What does the fee cover?", "Matching, verification, payments to experts in their local currency, tax forms and dispute handling. You see the fee on every brief before you send it."],
  ["Can I bring my own experts?", "Yes. Invite them by email and they go through the same verification, so every person on a project has an Expert ID."],
  ["Who owns the work?", "You do. Experts agree to assign work product to the client when they accept an engagement."],
] as const;

export function Pricing() {
  const [billing, setBilling] = useState<Billing>("annual");
  const [hours, setHours] = useState(80);
  const [rate, setRate] = useState(220);
  const [open, setOpen] = useState<number | null>(0);

  const spend = hours * rate;
  const pilot = spend * 1.15;
  const team = spend * 1.1 + PLANS[1].price[billing];
  const better = team < pilot;

  return (
    <div className="mx-auto max-w-[1240px] px-6 pt-14 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="display text-[clamp(44px,6vw,76px)]">Pay for expertise, not seats.</h1>
          <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-muted">Experts set their rate. You approve hours. Terac adds a fee that drops as you run more work.</p>
        </div>
        <div className="inline-flex rounded-full border border-line bg-white p-1" role="group" aria-label="Billing period">
          {(["monthly", "annual"] as const).map((b) => (
            <button key={b} onClick={() => setBilling(b)} aria-pressed={billing === b} className={`relative rounded-full px-4 py-1.5 text-sm transition ${billing === b ? "text-white" : "text-muted hover:text-ink"}`}>
              {billing === b && <motion.span layoutId="billing" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
              <span className="relative">{b === "monthly" ? "Monthly" : "Annual, save 20%"}</span>
            </button>
          ))}
        </div>
      </div>

      <section className="mt-12 grid gap-4 lg:grid-cols-3">
        {PLANS.map((p) => {
          const featured = "featured" in p && p.featured;
          const price = p.price[billing];
          return (
            <div key={p.name} className={`flex flex-col rounded-3xl p-7 ${featured ? "bg-blue text-white" : "border border-line bg-white"}`}>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">{p.name}</h2>
                {featured && <span className="rounded-md bg-white/15 px-2 py-0.5 text-xs font-medium">Most teams</span>}
              </div>
              <p className={`mt-1 text-sm ${featured ? "text-white/80" : "text-muted"}`}>{p.blurb}</p>
              <div className="mt-8 flex items-baseline gap-2">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={`${p.name}-${billing}`} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} className="display text-[3.5rem]">
                    {price === null ? "Custom" : price === 0 ? "$0" : `$${price}`}
                  </motion.span>
                </AnimatePresence>
                {price !== null && price > 0 && <span className={`text-sm ${featured ? "text-white/75" : "text-muted"}`}>per month</span>}
              </div>
              <p className={`mt-1 text-sm ${featured ? "text-white/80" : "text-muted"}`}>{p.fee === null ? "Volume pricing on expert hours" : `plus ${p.fee}% on expert hours`}</p>
              <ul className="mt-8 space-y-3 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Icon name="check" className={`mt-0.5 size-4 ${featured ? "text-white" : "text-blue"}`} strokeWidth={2.25} />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-10">
                <Link
                  href={p.href}
                  className={`flex items-center justify-center gap-2 rounded-full py-3 text-sm font-medium transition ${featured ? "bg-white text-blue hover:bg-cream" : "bg-ink text-white hover:bg-blue"}`}
                >
                  {p.cta} <Icon name="arrowRight" className="size-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </section>

      <section className="mt-6 grid gap-8 rounded-3xl border border-line bg-white p-7 lg:grid-cols-[1fr_1.1fr] lg:p-10">
        <div>
          <h2 className="display text-[2.25rem]">Estimate a month.</h2>
          <p className="mt-2 max-w-sm text-sm text-muted">Move the sliders to see what a month of expert work costs on each plan.</p>
          <label className="mt-8 block">
            <span className="flex items-baseline justify-between text-sm">
              <span className="font-medium">Expert hours per month</span>
              <span className="tabular-nums text-muted">{hours}h</span>
            </span>
            <input type="range" min={10} max={400} step={10} value={hours} onChange={(e) => setHours(Number(e.target.value))} className="mt-3 w-full" />
          </label>
          <label className="mt-6 block">
            <span className="flex items-baseline justify-between text-sm">
              <span className="font-medium">Average expert rate</span>
              <span className="tabular-nums text-muted">${rate}/h</span>
            </span>
            <input type="range" min={120} max={320} step={10} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="mt-3 w-full" />
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ["Pilot", pilot, !better],
            ["Team", team, better],
          ].map(([name, total, best]) => (
            <div key={name as string} className={`rounded-2xl p-6 transition-colors ${best ? "bg-ink text-white" : "bg-cream"}`}>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{name as string}</span>
                {best && <span className="rounded-md bg-blue px-2 py-0.5 text-xs font-medium">Lower cost</span>}
              </div>
              <motion.div key={Math.round(total as number)} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="mt-6 text-[2.25rem] leading-none font-semibold tabular-nums tracking-[-0.025em]">
                ${Math.round(total as number).toLocaleString("en-US")}
              </motion.div>
              <div className={`mt-2 text-sm ${best ? "text-white/70" : "text-muted"}`}>per month, all in</div>
            </div>
          ))}
          <p className="text-sm text-muted sm:col-span-2">
            Expert hours alone come to <span className="font-medium tabular-nums text-ink">${spend.toLocaleString("en-US")}</span>.{" "}
            {better ? `Team saves $${Math.round(pilot - team).toLocaleString("en-US")} a month at this volume.` : "At this volume Pilot costs less. Team pays off as hours grow."}
          </p>
        </div>
      </section>

      <section className="mt-20 grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <h2 className="display text-[2.25rem]">Questions teams ask.</h2>
        <ul className="divide-y divide-line border-y border-line">
          {FAQ.map(([q, a], i) => {
            const on = open === i;
            return (
              <li key={q}>
                <button onClick={() => setOpen(on ? null : i)} aria-expanded={on} className="flex w-full items-center justify-between gap-6 py-5 text-left text-[17px] font-medium">
                  {q}
                  <motion.span animate={{ rotate: on ? 180 : 0 }} className="text-muted">
                    <Icon name="chevronDown" className="size-5" />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                      <p className="max-w-2xl pb-6 text-[15px] leading-relaxed text-muted">{a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
