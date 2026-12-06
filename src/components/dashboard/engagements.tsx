"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { usd, type Engagement } from "@/lib/dashboard-data";
import { FilterTabs } from "./overview";
import { PageHead, Panel, PanelTitle, Tag } from "./ui";

type Filter = "active" | "complete" | "all";

type Props = {
  engagements: Engagement[];
  query: string;
  toggle: (id: string, idx: number) => void;
  log: (id: string, hours: number) => void;
  open: (view: string) => void;
};

const isDone = (e: Engagement) => e.milestones.every((m) => m.done);
const hrs = (n: number) => `${+n.toFixed(2)}h`;

// The event runs on Sun 6 Dec 2026; due dates in the sample data are in that month.
const TODAY = new Date(2026, 11, 6);
const MONTH: Record<string, number> = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
function daysUntil(due: string) {
  const [m, d] = due.split(" ");
  const date = new Date(2026, MONTH[m] ?? 11, Number(d));
  return Math.round((date.getTime() - TODAY.getTime()) / 86_400_000);
}

export function Engagements({ engagements, query, toggle, log, open }: Props) {
  const [filter, setFilter] = useState<Filter>("active");
  const shown = engagements
    .filter((e) => (filter === "all" ? true : filter === "complete" ? isDone(e) : !isDone(e)))
    .filter((e) => !query || `${e.title} ${e.client} ${e.id}`.toLowerCase().includes(query.toLowerCase()));

  const active = engagements.filter((e) => !isDone(e));
  const logged = active.reduce((s, e) => s + e.loggedHours, 0);
  const budget = active.reduce((s, e) => s + e.budgetHours, 0);
  const earned = engagements.reduce((s, e) => s + e.loggedHours * e.rate, 0);
  const count = (f: Filter) => engagements.filter((e) => (f === "all" ? true : f === "complete" ? isDone(e) : !isDone(e))).length;

  return (
    <>
      <PageHead title="Engagements" aside={<FilterTabs<Filter> value={filter} onChange={setFilter} count={count} id="eng" options={["active", "complete", "all"]} />} />

      <section className="grid grid-cols-1 overflow-hidden rounded-2xl border border-line bg-white sm:grid-cols-3">
        {[
          ["Active engagements", String(active.length), null],
          ["Hours logged", hrs(logged), `of ${hrs(budget)} budgeted`],
          ["Earned to date", usd(earned), "Across all engagements"],
        ].map(([k, v, d], i) => (
          <div key={k} className={`p-5 ${i ? "border-t border-line sm:border-t-0 sm:border-l" : ""}`}>
            <div className="text-sm text-muted">{k}</div>
            <div className="mt-2 flex items-baseline gap-2">
              <motion.span key={v} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }} className="text-[1.75rem] font-semibold tabular-nums tracking-[-0.02em]">
                {v}
              </motion.span>
              {d && <span className="text-sm text-muted">{d}</span>}
            </div>
          </div>
        ))}
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((e) => (
            <motion.div key={e.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.2 }}>
              <EngagementCard e={e} toggle={toggle} log={log} />
            </motion.div>
          ))}
        </AnimatePresence>
        {shown.length === 0 && (
          <Panel className="px-6 py-14 text-center lg:col-span-2">
            <div className="text-sm font-medium">{query ? `Nothing matches “${query}”` : filter === "complete" ? "No completed engagements yet" : "No active engagements"}</div>
            <p className="mx-auto mt-1 max-w-xs text-sm text-muted">
              {filter === "complete" ? "Tick off every milestone on an engagement and it moves here." : "Accept an invitation and it becomes an engagement you can log time against."}
            </p>
            {filter !== "complete" && !query && (
              <button onClick={() => open("invitations")} className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm text-white transition hover:bg-blue">
                Review invitations <Icon name="arrowRight" className="size-3.5" />
              </button>
            )}
          </Panel>
        )}
      </div>
    </>
  );
}

const PRESETS = [0.5, 1, 2];

function EngagementCard({ e, toggle, log }: { e: Engagement; toggle: Props["toggle"]; log: Props["log"] }) {
  const [hours, setHours] = useState("1");
  const [bump, setBump] = useState<{ n: number; h: number } | null>(null);
  const done = isDone(e);
  const pct = Math.min(100, (e.loggedHours / e.budgetHours) * 100);
  const msDone = e.milestones.filter((m) => m.done).length;
  const left = e.budgetHours - e.loggedHours;
  const over = left < 0;
  const days = daysUntil(e.due);
  const h = Number(hours);
  const valid = h > 0 && h <= 24;

  function submit() {
    if (!valid) return;
    log(e.id, h);
    const n = Date.now();
    setBump({ n, h });
    setTimeout(() => setBump((b) => (b?.n === n ? null : b)), 1800);
  }

  return (
    <Panel className="overflow-hidden">
      {/* header */}
      <div className="flex items-start justify-between gap-4 p-5 pb-4">
        <div className="min-w-0">
          <h3 className="text-[17px] leading-snug font-semibold tracking-[-0.015em]">{e.title}</h3>
          <p className="mt-0.5 text-sm text-muted">
            {e.client} <span aria-hidden>·</span> <span className="tabular-nums">{e.id}</span>
          </p>
        </div>
        {done ? (
          <Tag tone="blue">
            <Icon name="check" className="size-3" strokeWidth={2.5} /> Complete
          </Tag>
        ) : over ? (
          <Tag tone="warn">Over budget</Tag>
        ) : (
          <div className="shrink-0 text-right">
            <div className="text-sm font-medium tabular-nums">Due {e.due}</div>
            <div className={`text-xs tabular-nums ${days <= 4 ? "text-blue" : "text-muted"}`}>{days < 0 ? `${-days} days late` : days === 0 ? "Today" : `in ${days} day${days === 1 ? "" : "s"}`}</div>
          </div>
        )}
      </div>

      {/* progress */}
      <div className="px-5 pb-5">
        <div className="flex items-end justify-between gap-4">
          <div className="relative flex items-baseline gap-1.5">
            <motion.span key={e.loggedHours} initial={{ y: 4, opacity: 0.4 }} animate={{ y: 0, opacity: 1 }} className="text-2xl font-semibold tabular-nums tracking-[-0.02em]">
              {hrs(e.loggedHours)}
            </motion.span>
            <span className="text-sm text-muted tabular-nums">of {hrs(e.budgetHours)}</span>
            <AnimatePresence>
              {bump && (
                <motion.span
                  key={bump.n}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="ml-1 rounded-md bg-blue/10 px-1.5 py-0.5 text-xs font-semibold tabular-nums text-blue"
                >
                  +{hrs(bump.h)}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <div className="text-right">
            <div className="text-sm font-semibold tabular-nums">{usd(e.loggedHours * e.rate)}</div>
            <div className="text-xs text-muted tabular-nums">{usd(e.rate)}/h</div>
          </div>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink/[0.07]">
          <motion.div
            className={`h-full rounded-full ${over ? "bg-ink" : "bg-blue"}`}
            initial={false}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
        <p className="mt-2 text-xs text-muted tabular-nums">
          {done ? "All milestones delivered" : over ? `${hrs(-left)} over budget. Let the client know before logging more.` : `${hrs(left)} left in budget`}
        </p>
      </div>

      {/* milestones */}
      <div className="border-t border-line px-3 py-3">
        <PanelTitle detail={`${msDone} of ${e.milestones.length}`} className="px-2 pb-1">
          Milestones
        </PanelTitle>
        <ul>
          {e.milestones.map((m, i) => (
            <li key={m.label}>
              <button
                role="checkbox"
                aria-checked={m.done}
                onClick={() => toggle(e.id, i)}
                className="group flex min-h-10 w-full items-center gap-3 rounded-lg px-2 text-left text-sm transition hover:bg-cream"
              >
                <span
                  className={`grid size-[18px] shrink-0 place-items-center rounded-[5px] border transition ${
                    m.done ? "border-blue bg-blue text-white" : "border-ink/30 bg-white group-hover:border-ink/60"
                  }`}
                >
                  <AnimatePresence initial={false}>
                    {m.done && (
                      <motion.svg key="c" viewBox="0 0 12 12" className="size-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <motion.path d="M2.5 6.5l2.2 2.2L9.5 3.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.2 }} />
                      </motion.svg>
                    )}
                  </AnimatePresence>
                </span>
                <span className={`transition-colors ${m.done ? "text-muted line-through decoration-ink/30" : ""}`}>{m.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* log time */}
      {!done && (
        <form
          className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line bg-cream/60 px-5 py-3"
          onSubmit={(ev) => {
            ev.preventDefault();
            submit();
          }}
        >
          <span className="text-sm font-medium">Log time</span>
          <div className="ml-auto flex items-center gap-2">
            <div className="flex items-center rounded-lg border border-line bg-white p-0.5" role="group" aria-label="Hours to log">
              {PRESETS.map((p) => {
                const on = hours === String(p);
                return (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setHours(String(p))}
                    className={`h-7 rounded-md px-2.5 text-sm tabular-nums transition ${on ? "bg-ink text-white" : "text-muted hover:bg-ink/5 hover:text-ink"}`}
                  >
                    {hrs(p)}
                  </button>
                );
              })}
              <span className="mx-0.5 h-4 w-px bg-line" aria-hidden />
              <input
                aria-label="Custom hours"
                inputMode="decimal"
                value={PRESETS.map(String).includes(hours) ? "" : hours}
                placeholder="Other"
                onChange={(ev) => setHours(ev.target.value.replace(/[^\d.]/g, "").slice(0, 5))}
                className="h-7 w-14 rounded-md bg-transparent px-2 text-sm tabular-nums outline-none focus:bg-cream"
              />
            </div>
            <button
              disabled={!valid}
              className="h-8 rounded-lg bg-ink px-3.5 text-sm font-medium text-white transition hover:bg-blue active:scale-[0.97] disabled:bg-ink/15 disabled:text-ink/50"
            >
              Log {valid ? hrs(h) : ""}
            </button>
          </div>
        </form>
      )}
    </Panel>
  );
}
