"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { ACTIVITY, EARNINGS, MONTHS, usd, type Invite, type InviteStatus } from "@/lib/dashboard-data";
import { Dot, Icon } from "@/components/icons";
import { Bar, EarningsChart, PageHead, Panel, PanelTitle, Tag } from "./ui";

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
        title={`Good morning, ${name.split(/\s+/)[0] || "there"}.`}
        aside={
          <p className="max-w-sm text-sm text-muted">
            Sunday 6 December.{" "}
            {newCount > 0 ? (
              <button onClick={() => open("invitations")} className="text-ink underline decoration-ink/25 underline-offset-4 hover:decoration-ink">
                {newCount} {newCount === 1 ? "invitation needs" : "invitations need"} a response
              </button>
            ) : (
              "You're all caught up"
            )}
            .
          </p>
        }
      />

      <section className="grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-white lg:grid-cols-4">
        {[
          ["Earned in December", usd(EARNINGS[11]), "+22.1% vs November", "earnings"],
          ["Pipeline", usd(pipeline), `${accepted.length} accepted`, "engagements"],
          ["Average rating", "4.92", "From 38 reviews", "profile"],
          ["Response time", "2h 14m", "18m faster than last month", "invitations"],
        ].map(([k, v, d, to], i) => (
          <button
            key={k}
            onClick={() => open(to)}
            className={`group p-5 text-left transition hover:bg-cream/60 ${i % 2 ? "border-l border-line" : ""} ${i > 1 ? "border-t border-line lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}
          >
            <div className="flex items-center justify-between text-sm text-muted">
              {k}
              <Icon name="arrowRight" className="size-3.5 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
            </div>
            <motion.div key={v} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }} className="mt-2 text-[1.75rem] font-semibold tabular-nums tracking-[-0.02em]">
              {v}
            </motion.div>
            <div className="mt-0.5 text-sm text-muted">{d}</div>
          </button>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Panel className="p-5">
          <EarningsChart values={EARNINGS} labels={MONTHS} height="h-64" />
        </Panel>
        <Panel className="p-5">
          <PanelTitle>Activity</PanelTitle>
          <ol className="relative mt-4 space-y-4 before:absolute before:top-2 before:bottom-2 before:left-[2.5px] before:w-px before:bg-line">
            {ACTIVITY.map((a, i) => (
              <li key={a.e} className="relative grid grid-cols-[auto_1fr] gap-3">
                <Dot filled={i === 0} className={`mt-[7px] ring-4 ring-white ${i === 0 ? "text-blue" : "text-ink/40"}`} />
                <div>
                  <div className="text-sm">{a.e}</div>
                  <div className="mt-0.5 text-xs tabular-nums text-muted">
                    {a.t} · {a.ref}
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <button onClick={() => open("earnings")} className="group mt-6 flex w-full items-center justify-between rounded-xl bg-cream p-4 text-left transition hover:bg-cream-2">
            <div>
              <div className="text-sm text-muted">Next payout · Dec 15</div>
              <div className="mt-1 text-xl font-semibold tabular-nums tracking-[-0.02em]">$2,860.00</div>
            </div>
            <Icon name="arrowRight" className="size-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-ink" />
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
        <span className="text-sm text-muted">Sorted by match</span>
      </div>
      <div className="hidden grid-cols-[96px_1fr_110px_120px_90px_170px] gap-4 border-b border-line px-5 py-2 md:grid">
        {["ID", "Engagement", "Match", "Rate", "Due", ""].map((h) => (
          <span key={h} className="text-xs font-medium text-muted">{h}</span>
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
              <span className="text-sm tabular-nums text-muted">{inv.id}</span>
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
                <span className="text-sm tabular-nums">{inv.match}%</span>
              </div>
              <div className="text-sm tabular-nums">
                {usd(inv.rate)}/h <span className="text-muted">· {inv.hours}h</span>
              </div>
              <span className="text-sm tabular-nums text-muted">{inv.due}</span>
              <div className="flex justify-start gap-2 md:justify-end">
                <InviteActions inv={inv} respond={respond} />
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
        {shown.length === 0 && <Empty text={query ? `Nothing matches “${query}”` : `No ${filter} invitations`} hint={query ? "Try a client name, an ID like ENG-2291, or a type such as Audit." : "New briefs that fit your profile land here."} />}
      </ul>
    </Panel>
  );
}

export function InviteActions({ inv, respond, size = "sm" }: { inv: Invite; respond: (id: string, s: InviteStatus) => void; size?: "sm" | "lg" }) {
  const pad = size === "lg" ? "px-5 py-2.5 text-sm rounded-full" : "px-3 py-1.5 text-xs rounded-md";
  if (inv.status !== "new")
    return (
      <motion.span initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex items-center gap-2">
        <Tag tone={inv.status === "accepted" ? "blue" : "ink"}>
          {inv.status === "accepted" ? <Icon name="check" className="size-3" strokeWidth={2.5} /> : <Dot filled={false} />}
          {inv.status === "accepted" ? "Accepted" : "Declined"}
        </Tag>
        <button onClick={() => respond(inv.id, "new")} className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-sm text-muted transition hover:bg-ink/5 hover:text-ink">
          <Icon name="undo" className="size-3.5" /> Undo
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
            {f} {count && <span className="ml-0.5 text-xs tabular-nums text-muted">{count(f)}</span>}
          </span>
        </button>
      ))}
    </div>
  );
}

export function Empty({ text, hint }: { text: string; hint?: string }) {
  return (
    <li className="list-none px-5 py-12 text-center">
      <div className="text-sm font-medium">{text}</div>
      {hint && <div className="mx-auto mt-1 max-w-xs text-sm text-muted">{hint}</div>}
    </li>
  );
}

export function matches(i: Invite, q: string) {
  return !q || `${i.title} ${i.client} ${i.id} ${i.kind}`.toLowerCase().includes(q.toLowerCase());
}
