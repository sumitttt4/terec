"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { usd, type Invite, type InviteStatus } from "@/lib/dashboard-data";
import { Empty, FilterTabs, InviteActions, matches } from "./overview";
import { Bar, PageHead, Panel, Tag } from "./ui";

type Props = {
  invites: Invite[];
  query: string;
  respond: (id: string, s: InviteStatus) => void;
  selected: string | null;
  select: (id: string) => void;
  notify: (m: string) => void;
};

export function Invitations({ invites, query, respond, selected, select, notify }: Props) {
  const [filter, setFilter] = useState<"all" | InviteStatus>("all");
  const [question, setQuestion] = useState("");
  const shown = invites
    .filter((i) => filter === "all" || i.status === filter)
    .filter((i) => matches(i, query))
    .sort((a, b) => b.match - a.match);
  const current = invites.find((i) => i.id === selected) ?? shown[0];
  const count = (f: "all" | InviteStatus) => (f === "all" ? invites.length : invites.filter((i) => i.status === f).length);

  return (
    <>
      <PageHead
        kicker="Inbox"
        title="Invitations"
        aside={<p className="max-w-xs text-sm text-muted">Invitations are scored by how well your verified profile fits the brief.</p>}
      />

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <Panel className="overflow-hidden lg:self-start">
          <div className="border-b border-line px-3 py-2.5">
            <FilterTabs value={filter} onChange={setFilter} count={count} id="inv" />
          </div>
          <ul className="max-h-[640px] overflow-y-auto">
            {shown.map((inv) => {
              const on = current?.id === inv.id;
              return (
                <li key={inv.id}>
                  <button
                    onClick={() => select(inv.id)}
                    className={`relative block w-full border-b border-line px-5 py-4 text-left transition last:border-b-0 ${on ? "bg-cream" : "hover:bg-cream/50"}`}
                  >
                    {on && <motion.span layoutId="inv-sel" className="absolute inset-y-0 left-0 w-[3px] bg-blue" />}
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-[11px] text-muted">{inv.id}</span>
                      <StatusTag s={inv.status} />
                    </div>
                    <div className="mt-1.5 text-sm font-medium">{inv.title}</div>
                    <div className="mt-2 flex items-center justify-between gap-3 text-xs text-muted">
                      <span>{inv.client}</span>
                      <span className="font-mono text-ink">{inv.match}% match</span>
                    </div>
                  </button>
                </li>
              );
            })}
            {shown.length === 0 && <Empty text="Nothing here." />}
          </ul>
        </Panel>

        <AnimatePresence mode="wait">
          {current ? (
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <Panel className="overflow-hidden">
                <div className="border-b border-line p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <Tag>{current.kind}</Tag>
                    <span className="font-mono text-xs text-muted">{current.id}</span>
                    <span className="font-mono text-xs text-muted">· Due {current.due}</span>
                  </div>
                  <h2 className="display mt-3 text-3xl">{current.title}</h2>
                  <p className="mt-1 text-sm text-muted">{current.client}</p>
                </div>

                <div className="grid border-b border-line sm:grid-cols-3">
                  {[
                    ["Rate", `${usd(current.rate)}/h`],
                    ["Scope", `${current.hours} h`],
                    ["Total", usd(current.rate * current.hours)],
                  ].map(([k, v], i) => (
                    <div key={k} className={`p-5 ${i ? "border-t border-line sm:border-t-0 sm:border-l" : ""}`}>
                      <div className="label text-muted">{k}</div>
                      <div className={`mt-2 font-mono text-2xl ${k === "Total" ? "text-blue" : ""}`}>{v}</div>
                    </div>
                  ))}
                </div>

                <div className="grid gap-8 p-6 md:grid-cols-[1.4fr_1fr]">
                  <div>
                    <div className="label text-muted">Brief</div>
                    <p className="mt-2 text-[15px] leading-relaxed">{current.brief}</p>
                    <div className="label mt-6 text-muted">Deliverables</div>
                    <ul className="mt-2 space-y-2">
                      {current.deliverables.map((d) => (
                        <li key={d} className="flex gap-3 text-sm">
                          <span className="mt-2 size-1 shrink-0 rounded-full bg-ink" />
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="label flex justify-between text-muted">
                      Why you <span className="text-ink">{current.match}%</span>
                    </div>
                    <ul className="mt-3 space-y-3">
                      {current.reasons.map(([k, v]) => (
                        <li key={k}>
                          <div className="flex justify-between text-sm">
                            <span>{k}</span>
                            <span className="font-mono text-xs text-muted">{v}</span>
                          </div>
                          <Bar pct={v} className="mt-1.5" />
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-line bg-cream/50 p-5">
                  <form
                    className="flex min-w-[220px] flex-1 items-center gap-2 rounded-full border border-line bg-white py-1 pr-1 pl-4 focus-within:border-blue"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!question.trim()) return;
                      notify(`Question sent to ${current.client}`);
                      setQuestion("");
                    }}
                  >
                    <input
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="Ask the client a question…"
                      className="w-full bg-transparent text-sm outline-none placeholder:text-ink/35"
                    />
                    <button disabled={!question.trim()} className="rounded-full px-3 py-1.5 text-xs text-blue disabled:text-ink/30">
                      Send
                    </button>
                  </form>
                  <div className="flex items-center gap-2">
                    <InviteActions inv={current} respond={respond} size="lg" />
                  </div>
                </div>
              </Panel>
            </motion.div>
          ) : (
            <Panel className="grid place-items-center p-16 text-sm text-muted">Select an invitation.</Panel>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

function StatusTag({ s }: { s: InviteStatus }) {
  if (s === "new") return <Tag tone="solid">New</Tag>;
  if (s === "accepted") return <Tag tone="blue">Accepted</Tag>;
  return <Tag>Declined</Tag>;
}
