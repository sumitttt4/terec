"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { ACTIVITY, EARNINGS, MONTHS, usd, type Invite, type InviteStatus } from "@/lib/dashboard-data";
import { Bar, EarningsChart, PageHead, Panel, Tag } from "./ui";

type Props = {
  invites: Invite[];
  query: string;
  respond: (id: string, s: InviteStatus) => void;
  open: (view: string, id?: string) => void;
  name: string;
};

export function Overview({ invites, query, respond, open, name }: Props) {
  const newCount = invites.filter((i) => i.status === "new").length;
  const accepted = invites.filter((i) => i.status === "accepted");
  const pipeline = accepted.reduce((s, i) => s + i.rate * i.hours, 0);

  return (
    <>
      <PageHead
        kicker="Sun 06 Dec"
        title={`Good morning, ${name.split(/\s+/)[0] || "there"}.`}
        aside={
          <p className="max-w-xs text-sm text-muted">
            <span className="font-mono text-ink">{newCount}</span> invitations need a response. Your acceptance window
            closes in <span className="font-mono text-ink">48h</span>.
          </p>
        }
      />

      <section className="grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-white lg:grid-cols-4">
        {[
          ["Earned · Dec", usd(EARNINGS[11]), "+22.1% vs Nov", "earnings"],
          ["Pipeline", usd(pipeline), `${accepted.length} accepted`, "engagements"],
          ["Avg. rating", "4.92", "38 reviews", "profile"],
          ["Response time", "2h 14m", "18m faster", "invitations"],
        ].map(([k, v, d, to], i) => (
          <button
            key={k}
            onClick={() => open(to)}
            className={`group p-5 text-left transition hover:bg-cream/60 ${i % 2 ? "border-l border-line" : ""} ${i > 1 ? "border-t border-line lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}
          >
            <div className="label flex justify-between text-muted">
              {k}
              <span className="opacity-0 transition group-hover:opacity-100">→</span>
            </div>
            <motion.div key={v} initial={{ opacity: 0.3, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-3 font-mono text-3xl tracking-tight">
              {v}
            </motion.div>
            <div className="mt-1 font-mono text-xs text-blue">{d}</div>
          </button>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Panel className="p-5">
          <EarningsChart values={EARNINGS} labels={MONTHS} />
        </Panel>
        <Panel className="p-5">
          <div className="label text-muted">Activity</div>
          <ol className="mt-4 space-y-4">
            {ACTIVITY.map((a) => (
              <li key={a.e} className="grid grid-cols-[auto_1fr] gap-3">
                <span className="mt-1.5 size-1.5 rounded-full bg-blue" />
                <div>
                  <div className="text-sm">{a.e}</div>
                  <div className="mt-0.5 flex gap-3 font-mono text-[11px] text-muted">
                    <span>{a.t}</span>
                    <span>{a.ref}</span>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <button onClick={() => open("earnings")} className="mt-6 block w-full rounded-xl bg-cream p-4 text-left transition hover:ring-1 hover:ring-line">
            <div className="flex justify-between font-mono text-xs">
              <span className="text-muted">NEXT PAYOUT</span>
              <span>Dec 15</span>
            </div>
            <div className="mt-2 font-mono text-2xl">$2,860.00</div>
          </button>
        </Panel>
      </div>

      <InviteTable invites={invites} query={query} respond={respond} onOpen={(id) => open("invitations", id)} />
    </>
  );
}

export function InviteTable({
  invites,
  query,
  respond,
  onOpen,
}: {
  invites: Invite[];
  query: string;
  respond: (id: string, s: InviteStatus) => void;
  onOpen: (id: string) => void;
}) {
  const [filter, setFilter] = useState<"all" | InviteStatus>("all");
  const shown = invites
    .filter((i) => filter === "all" || i.status === filter)
    .filter((i) => matches(i, query))
    .sort((a, b) => b.match - a.match);
  const count = (f: "all" | InviteStatus) => (f === "all" ? invites.length : invites.filter((i) => i.status === f).length);

  return (
    <Panel className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
        <FilterTabs value={filter} onChange={setFilter} count={count} id="ov" />
        <span className="label text-muted">Sorted by match</span>
      </div>
      <div className="hidden grid-cols-[96px_1fr_110px_120px_90px_170px] gap-4 border-b border-line px-5 py-2 md:grid">
        {["ID", "Engagement", "Match", "Rate", "Due", ""].map((h) => (
          <span key={h} className="label text-[10px] text-muted">{h}</span>
        ))}
      </div>
      <ul>
        <AnimatePresence initial={false}>
          {shown.map((inv) => (
            <motion.li
              key={inv.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 items-center gap-2 border-b border-line px-5 py-3.5 last:border-b-0 hover:bg-cream/60 md:grid-cols-[96px_1fr_110px_120px_90px_170px] md:gap-4"
            >
              <span className="font-mono text-xs text-muted">{inv.id}</span>
              <button onClick={() => onOpen(inv.id)} className="min-w-0 text-left">
                <div className="truncate text-sm font-medium hover:text-blue">{inv.title}</div>
                <div className="mt-0.5 flex gap-2 text-xs text-muted">
                  <span>{inv.client}</span>
                  <span className="text-ink/20">·</span>
                  <span>{inv.kind}</span>
                </div>
              </button>
              <div className="flex items-center gap-2">
                <Bar pct={inv.match} className="w-12" />
                <span className="font-mono text-xs">{inv.match}%</span>
              </div>
              <div className="font-mono text-xs">
                {usd(inv.rate)}/h <span className="text-muted">· {inv.hours}h</span>
              </div>
              <span className="font-mono text-xs text-muted">{inv.due}</span>
              <div className="flex justify-start gap-2 md:justify-end">
                <InviteActions inv={inv} respond={respond} />
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
        {shown.length === 0 && <Empty text={`No engagements match “${query || filter}”.`} />}
      </ul>
    </Panel>
  );
}

export function InviteActions({ inv, respond, size = "sm" }: { inv: Invite; respond: (id: string, s: InviteStatus) => void; size?: "sm" | "lg" }) {
  const pad = size === "lg" ? "px-5 py-2.5 text-sm rounded-full" : "px-3 py-1.5 text-xs rounded-md";
  if (inv.status !== "new")
    return (
      <motion.span initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex items-center gap-2">
        <Tag tone={inv.status === "accepted" ? "blue" : "ink"}>{inv.status === "accepted" ? "● Accepted" : "○ Declined"}</Tag>
        <button onClick={() => respond(inv.id, "new")} className="text-xs text-muted underline-offset-2 hover:text-ink hover:underline">
          Undo
        </button>
      </motion.span>
    );
  return (
    <>
      <button onClick={() => respond(inv.id, "declined")} className={`border border-line transition hover:border-ink ${pad}`}>
        Decline
      </button>
      <motion.button whileTap={{ scale: 0.95 }} onClick={() => respond(inv.id, "accepted")} className={`bg-blue text-white transition hover:bg-blue-deep ${pad}`}>
        Accept
      </motion.button>
    </>
  );
}

export function FilterTabs<T extends string>({
  value,
  onChange,
  count,
  id,
  options = ["all", "new", "accepted", "declined"] as unknown as T[],
}: {
  value: T;
  onChange: (v: T) => void;
  count?: (v: T) => number;
  id: string;
  options?: T[];
}) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      {options.map((f) => (
        <button
          key={f}
          onClick={() => onChange(f)}
          className={`relative rounded-md px-3 py-1.5 text-sm capitalize transition ${value === f ? "text-ink" : "text-muted hover:text-ink"}`}
        >
          {value === f && <motion.span layoutId={`tab-${id}`} className="absolute inset-0 rounded-md bg-cream ring-1 ring-line" />}
          <span className="relative">
            {f} {count && <span className="font-mono text-[11px] text-muted">{count(f)}</span>}
          </span>
        </button>
      ))}
    </div>
  );
}

export function Empty({ text }: { text: string }) {
  return <li className="list-none px-5 py-10 text-center text-sm text-muted">{text}</li>;
}

export function matches(i: Invite, q: string) {
  return !q || `${i.title} ${i.client} ${i.id} ${i.kind}`.toLowerCase().includes(q.toLowerCase());
}
