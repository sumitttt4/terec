"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { usd, type Engagement } from "@/lib/dashboard-data";
import { FilterTabs } from "./overview";
import { Bar, PageHead, Panel, Tag } from "./ui";

type Filter = "active" | "complete" | "all";

type Props = {
  engagements: Engagement[];
  query: string;
  toggle: (id: string, idx: number) => void;
  log: (id: string, hours: number) => void;
};

const isDone = (e: Engagement) => e.milestones.every((m) => m.done);

export function Engagements({ engagements, query, toggle, log }: Props) {
  const [filter, setFilter] = useState<Filter>("active");
  const shown = engagements
    .filter((e) => (filter === "all" ? true : filter === "complete" ? isDone(e) : !isDone(e)))
    .filter((e) => !query || `${e.title} ${e.client} ${e.id}`.toLowerCase().includes(query.toLowerCase()));

  const active = engagements.filter((e) => !isDone(e));
  const logged = active.reduce((s, e) => s + e.loggedHours, 0);
  const budget = active.reduce((s, e) => s + e.budgetHours, 0);
  const earned = engagements.reduce((s, e) => s + e.loggedHours * e.rate, 0);

  return (
    <>
      <PageHead kicker="Work" title="Engagements" />

      <section className="grid grid-cols-1 overflow-hidden rounded-2xl border border-line bg-white sm:grid-cols-3">
        {[
          ["Active", String(active.length)],
          ["Hours logged / budget", `${logged} / ${budget}`],
          ["Earned to date", usd(earned)],
        ].map(([k, v], i) => (
          <div key={k} className={`p-5 ${i ? "border-t border-line sm:border-t-0 sm:border-l" : ""}`}>
            <div className="label text-muted">{k}</div>
            <motion.div key={v} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }} className="mt-3 font-mono text-3xl tracking-tight">
              {v}
            </motion.div>
          </div>
        ))}
      </section>

      <FilterTabs<Filter> value={filter} onChange={setFilter} id="eng" options={["active", "complete", "all"]} />

      <div className="grid gap-4 lg:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {shown.map((e) => (
            <motion.div key={e.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }}>
              <EngagementCard e={e} toggle={toggle} log={log} />
            </motion.div>
          ))}
        </AnimatePresence>
        {shown.length === 0 && <Panel className="p-10 text-center text-sm text-muted lg:col-span-2">No engagements here yet.</Panel>}
      </div>
    </>
  );
}

function EngagementCard({ e, toggle, log }: { e: Engagement; toggle: Props["toggle"]; log: Props["log"] }) {
  const [hours, setHours] = useState("1");
  const done = isDone(e);
  const pct = (e.loggedHours / e.budgetHours) * 100;
  const msDone = e.milestones.filter((m) => m.done).length;
  const over = e.loggedHours > e.budgetHours;

  return (
    <Panel className="flex h-full flex-col">
      <div className="border-b border-line p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-xs text-muted">{e.id}</span>
          {done ? <Tag tone="blue">● Complete</Tag> : over ? <Tag tone="warn">Over budget</Tag> : <Tag>Due {e.due}</Tag>}
        </div>
        <h3 className="mt-2 text-lg font-semibold tracking-tight">{e.title}</h3>
        <p className="text-sm text-muted">{e.client}</p>

        <div className="mt-5 flex items-baseline justify-between font-mono text-xs">
          <span>
            {e.loggedHours}h <span className="text-muted">of {e.budgetHours}h</span>
          </span>
          <span className="text-blue">{usd(e.loggedHours * e.rate)}</span>
        </div>
        <Bar pct={pct} className="mt-2" />
      </div>

      <div className="flex-1 p-5">
        <div className="label flex justify-between text-muted">
          Milestones <span className="text-ink">{msDone}/{e.milestones.length}</span>
        </div>
        <ul className="mt-3 space-y-1">
          {e.milestones.map((m, i) => (
            <li key={m.label}>
              <button onClick={() => toggle(e.id, i)} className="group flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm transition hover:bg-cream">
                <span className={`grid size-4 shrink-0 place-items-center rounded border transition ${m.done ? "border-blue bg-blue text-white" : "border-ink/25 group-hover:border-ink"}`}>
                  {m.done && (
                    <motion.svg initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} viewBox="0 0 12 12" className="size-2.5">
                      <motion.path d="M2 6.5l2.5 2.5L10 3.5" fill="none" stroke="currentColor" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
                    </motion.svg>
                  )}
                </span>
                <span className={m.done ? "text-muted line-through decoration-ink/30" : ""}>{m.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {!done && (
        <form
          className="flex items-center gap-2 border-t border-line p-4"
          onSubmit={(ev) => {
            ev.preventDefault();
            const h = Number(hours);
            if (h > 0 && h <= 24) log(e.id, h);
          }}
        >
          <span className="label text-muted">Log time</span>
          <div className="ml-auto flex items-center gap-1">
            {[0.5, 1, 2].map((h) => (
              <button key={h} type="button" onClick={() => setHours(String(h))} className={`rounded-md px-2 py-1 font-mono text-xs transition ${hours === String(h) ? "bg-cream ring-1 ring-line" : "text-muted hover:text-ink"}`}>
                {h}h
              </button>
            ))}
            <input
              aria-label="Hours"
              type="number"
              step="0.25"
              min="0.25"
              max="24"
              value={hours}
              onChange={(ev) => setHours(ev.target.value)}
              className="w-16 rounded-md border border-line px-2 py-1 font-mono text-xs outline-none focus:border-blue"
            />
            <button className="rounded-md bg-ink px-3 py-1.5 text-xs text-white transition hover:bg-blue">Add</button>
          </div>
        </form>
      )}
    </Panel>
  );
}
