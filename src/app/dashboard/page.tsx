"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Logo } from "@/components/logo";
import { DEFAULT_EXPERT as me } from "@/lib/expert";

type InviteStatus = "new" | "accepted" | "declined";
type Invite = {
  id: string;
  title: string;
  client: string;
  kind: string;
  match: number;
  rate: number;
  hours: number;
  due: string;
  status: InviteStatus;
};

const INVITES: Invite[] = [
  { id: "ENG-2291", title: "Post-MI care pathway review", client: "Clinical AI lab", kind: "Evaluation", match: 97, rate: 260, hours: 6, due: "Dec 09", status: "new" },
  { id: "ENG-2288", title: "Echo report labeling rubric", client: "Imaging startup", kind: "Data", match: 92, rate: 220, hours: 10, due: "Dec 12", status: "new" },
  { id: "ENG-2274", title: "Anticoagulation guideline interview", client: "Research team", kind: "Interview", match: 88, rate: 300, hours: 1, due: "Dec 08", status: "new" },
  { id: "ENG-2261", title: "Cardiology triage model red-team", client: "Frontier AI lab", kind: "Red-team", match: 84, rate: 280, hours: 12, due: "Dec 18", status: "accepted" },
  { id: "ENG-2240", title: "Wearables arrhythmia dataset audit", client: "Health device co.", kind: "Audit", match: 71, rate: 200, hours: 8, due: "Dec 20", status: "new" },
];

const EARNINGS = [1820, 2460, 2110, 3080, 2740, 3520, 3190, 4120, 3880, 4460, 4210, 5140];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const ACTIVITY = [
  { t: "09:42", e: "Payout of $1,240.00 sent", ref: "PO-8812" },
  { t: "Yesterday", e: "Rated 4.9 on ENG-2261 milestone 2", ref: "ENG-2261" },
  { t: "Dec 04", e: "Credential renewed · Cardiology board", ref: me.id },
  { t: "Dec 02", e: "Matched to 3 new engagements", ref: "MATCH" },
];

const NAV = [
  ["Overview", "◧"],
  ["Invitations", "✉"],
  ["Engagements", "▤"],
  ["Earnings", "$"],
  ["Profile & ID", "◎"],
] as const;

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

export default function Dashboard() {
  const [invites, setInvites] = useState(INVITES);
  const [filter, setFilter] = useState<"all" | InviteStatus>("all");
  const [hover, setHover] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [nav, setNav] = useState("Overview");
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const shown = useMemo(
    () =>
      invites
        .filter((i) => filter === "all" || i.status === filter)
        .filter((i) => (query ? `${i.title} ${i.client} ${i.id} ${i.kind}`.toLowerCase().includes(query.toLowerCase()) : true)),
    [invites, filter, query],
  );
  const counts = {
    all: invites.length,
    new: invites.filter((i) => i.status === "new").length,
    accepted: invites.filter((i) => i.status === "accepted").length,
    declined: invites.filter((i) => i.status === "declined").length,
  };
  const pipeline = invites.filter((i) => i.status === "accepted").reduce((s, i) => s + i.rate * i.hours, 0);
  const max = Math.max(...EARNINGS);
  const active = hover ?? EARNINGS.length - 1;

  const respond = (id: string, status: InviteStatus) => setInvites((xs) => xs.map((x) => (x.id === id ? { ...x, status } : x)));

  return (
    <div className="flex min-h-screen bg-cream">
      {/* Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-cream px-3 py-4 md:flex">
        <Link href="/" className="px-3 py-2">
          <Logo className="h-5" />
        </Link>
        <nav className="mt-6 space-y-0.5">
          {NAV.map(([label, icon]) => {
            const on = nav === label;
            const badge = label === "Invitations" ? counts.new : 0;
            return (
              <button
                key={label}
                onClick={() => setNav(label)}
                className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${on ? "text-ink" : "text-muted hover:text-ink"}`}
              >
                {on && <motion.span layoutId="nav" className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_2px_rgba(17,17,17,0.06)] ring-1 ring-line" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
                <span className="relative w-4 text-center font-mono text-xs">{icon}</span>
                <span className="relative flex-1">{label}</span>
                {badge > 0 && <span className="relative rounded bg-blue px-1.5 font-mono text-[10px] text-white">{badge}</span>}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto rounded-xl bg-blue p-4 text-white">
          <div className="label text-[10px] text-white/60">Expert ID</div>
          <div className="mt-1 font-mono text-sm">{me.id}</div>
          <div className="mt-3 flex items-center justify-between">
            <span className="label text-[10px]">{me.tier}</span>
            <span className="label text-[10px] text-white/60">● Verified</span>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-3 px-2 py-2">
          <span className="grid size-8 place-items-center rounded-full bg-ink font-mono text-xs text-white">AO</span>
          <div className="min-w-0 text-sm">
            <div className="truncate">{me.name}</div>
            <div className="truncate font-mono text-[11px] text-muted">{me.specialty}</div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-4 border-b border-line bg-cream/85 px-6 backdrop-blur-md">
          <div className="label text-muted">
            Workspace <span className="text-ink/30">/</span> <span className="text-ink">{nav}</span>
          </div>
          <label className="ml-auto flex w-full max-w-sm items-center gap-2 rounded-lg border border-line bg-white px-3 py-1.5 transition focus-within:border-blue focus-within:ring-4 focus-within:ring-blue/10">
            <span className="font-mono text-xs text-muted">⌕</span>
            <input
              ref={search}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search engagements, clients, IDs"
              className="w-full bg-transparent font-mono text-xs outline-none placeholder:text-ink/35"
            />
            <kbd className="rounded border border-line px-1.5 font-mono text-[10px] text-muted">⌘K</kbd>
          </label>
        </header>

        <div className="mx-auto max-w-[1180px] space-y-6 px-6 py-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="label text-blue">Sun 06 Dec</div>
              <h1 className="display mt-2 text-4xl">Good morning, Ada.</h1>
            </div>
            <p className="max-w-xs text-sm text-muted">
              <span className="font-mono text-ink">{counts.new}</span> invitations need a response. Your
              acceptance window closes in <span className="font-mono text-ink">48h</span>.
            </p>
          </div>

          {/* Metrics */}
          <section className="grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-white lg:grid-cols-4">
            {[
              ["Earned · Dec", usd(EARNINGS[11]), "+22.1%", true],
              ["Pipeline", usd(pipeline), `${counts.accepted} active`, true],
              ["Avg. rating", "4.92", "38 reviews", true],
              ["Response time", "2h 14m", "−18m", true],
            ].map(([k, v, d], i) => (
              <div key={k as string} className={`p-5 ${i % 2 ? "border-l border-line" : ""} ${i > 1 ? "border-t border-line lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}>
                <div className="label text-muted">{k}</div>
                <motion.div key={v as string} initial={{ opacity: 0.3, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-3 font-mono text-3xl tracking-tight">
                  {v}
                </motion.div>
                <div className="mt-1 font-mono text-xs text-blue">{d}</div>
              </div>
            ))}
          </section>

          <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
            {/* Earnings chart */}
            <section className="rounded-2xl border border-line bg-white p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="label text-muted">Earnings · 2026</div>
                  <div className="mt-2 font-mono text-2xl">{usd(EARNINGS.reduce((a, b) => a + b, 0))}</div>
                </div>
                <div className="text-right">
                  <div className="label text-muted">{MONTHS[active]}</div>
                  <div className="mt-2 font-mono text-2xl text-blue">{usd(EARNINGS[active])}</div>
                </div>
              </div>
              <div className="mt-6 flex h-44 items-end gap-2" onMouseLeave={() => setHover(null)}>
                {EARNINGS.map((v, i) => (
                  <button
                    key={i}
                    aria-label={`${MONTHS[i]} ${usd(v)}`}
                    onMouseEnter={() => setHover(i)}
                    onFocus={() => setHover(i)}
                    className="group flex h-full flex-1 flex-col justify-end"
                  >
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${(v / max) * 100}%` }}
                      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: i * 0.03 }}
                      className={`w-full rounded-[4px] transition-colors ${i === active ? "bg-blue" : "bg-ink/10 group-hover:bg-ink/20"}`}
                    />
                  </button>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                {MONTHS.map((m, i) => (
                  <span key={m} className={`label flex-1 text-center text-[10px] ${i === active ? "text-ink" : "text-ink/35"}`}>
                    {m[0]}
                  </span>
                ))}
              </div>
            </section>

            {/* Activity */}
            <section className="rounded-2xl border border-line bg-white p-5">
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
              <div className="mt-6 rounded-xl bg-cream p-4">
                <div className="flex justify-between font-mono text-xs">
                  <span className="text-muted">NEXT PAYOUT</span>
                  <span>Dec 15</span>
                </div>
                <div className="mt-2 font-mono text-2xl">$2,860.00</div>
              </div>
            </section>
          </div>

          {/* Invitations table */}
          <section className="overflow-hidden rounded-2xl border border-line bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
              <div className="flex items-center gap-1">
                {(["all", "new", "accepted", "declined"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`relative rounded-md px-3 py-1.5 text-sm capitalize transition ${filter === f ? "text-ink" : "text-muted hover:text-ink"}`}
                  >
                    {filter === f && <motion.span layoutId="tab" className="absolute inset-0 rounded-md bg-cream ring-1 ring-line" />}
                    <span className="relative">
                      {f} <span className="font-mono text-[11px] text-muted">{counts[f]}</span>
                    </span>
                  </button>
                ))}
              </div>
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
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{inv.title}</div>
                      <div className="mt-0.5 flex gap-2 text-xs text-muted">
                        <span>{inv.client}</span>
                        <span className="text-ink/20">·</span>
                        <span className="font-mono">{inv.kind}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-1 w-12 overflow-hidden rounded-full bg-line">
                        <div className="h-full bg-blue" style={{ width: `${inv.match}%`, opacity: inv.match / 100 }} />
                      </div>
                      <span className="font-mono text-xs">{inv.match}%</span>
                    </div>
                    <div className="font-mono text-xs">
                      {usd(inv.rate)}/h <span className="text-muted">· {inv.hours}h</span>
                    </div>
                    <span className="font-mono text-xs text-muted">{inv.due}</span>
                    <div className="flex justify-start gap-2 md:justify-end">
                      {inv.status === "new" ? (
                        <>
                          <button onClick={() => respond(inv.id, "declined")} className="rounded-md border border-line px-3 py-1.5 text-xs transition hover:border-ink">
                            Decline
                          </button>
                          <motion.button whileTap={{ scale: 0.95 }} onClick={() => respond(inv.id, "accepted")} className="rounded-md bg-blue px-3 py-1.5 text-xs text-white transition hover:bg-blue-deep">
                            Accept
                          </motion.button>
                        </>
                      ) : (
                        <motion.span
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className={`label rounded-md px-2.5 py-1.5 text-[10px] ${inv.status === "accepted" ? "bg-blue/10 text-blue" : "bg-ink/5 text-muted"}`}
                        >
                          {inv.status === "accepted" ? "● Accepted" : "○ Declined"}
                        </motion.span>
                      )}
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
              {shown.length === 0 && <li className="px-5 py-10 text-center font-mono text-xs text-muted">No engagements match “{query || filter}”.</li>}
            </ul>
          </section>
        </div>
      </main>
    </div>
  );
}
