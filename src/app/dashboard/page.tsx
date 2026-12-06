"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Earnings, INITIAL_EARNINGS, type EarningsState } from "@/components/dashboard/earnings";
import { Engagements } from "@/components/dashboard/engagements";
import { Invitations } from "@/components/dashboard/invitations";
import { Overview } from "@/components/dashboard/overview";
import { INITIAL_PROFILE, Profile, type ProfileState } from "@/components/dashboard/profile";
import { Toast } from "@/components/dashboard/ui";
import { Logo } from "@/components/logo";
import { ENGAGEMENTS, INVITES, type Engagement, type InviteStatus } from "@/lib/dashboard-data";

const NAV = [
  ["overview", "Overview", "◧"],
  ["invitations", "Invitations", "✉"],
  ["engagements", "Engagements", "▤"],
  ["earnings", "Earnings", "$"],
  ["profile", "Profile & ID", "◎"],
] as const;
type View = (typeof NAV)[number][0];
const isView = (v: string): v is View => NAV.some(([k]) => k === v);

type Patch<T> = Partial<T> | ((s: T) => Partial<T>);
/** useState for an object, with a merge-style updater. */
function useMerged<T extends object>(initial: T) {
  const [state, setState] = useState(initial);
  const update = useCallback((p: Patch<T>) => setState((s) => ({ ...s, ...(typeof p === "function" ? p(s) : p) })), []);
  return [state, update] as const;
}

export default function Dashboard() {
  const [view, setView] = useState<View>("overview");
  const [invites, setInvites] = useState(INVITES);
  const [engagements, setEngagements] = useState<Engagement[]>(ENGAGEMENTS);
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  // Held here (not inside the tab views) so changes persist across tab switches.
  const [earnings, updateEarnings] = useMerged<EarningsState>(INITIAL_EARNINGS);
  const [profile, updateProfile] = useMerged<ProfileState>(INITIAL_PROFILE);
  const me = profile.saved;
  const initials = me.name.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "—";
  const search = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hash routing so each tab is linkable (#invitations, #earnings …)
  useEffect(() => {
    const sync = () => {
      const h = window.location.hash.slice(1);
      setView(isView(h) ? h : "overview");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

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

  const notify = useCallback((m: string) => {
    setToast(m);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const open = useCallback((v: string, id?: string) => {
    if (!isView(v)) return;
    if (id) setSelected(id);
    window.location.hash = v;
    setView(v);
    window.scrollTo({ top: 0 });
  }, []);

  function respond(id: string, status: InviteStatus) {
    const inv = invites.find((i) => i.id === id);
    if (!inv) return;
    setInvites((xs) => xs.map((x) => (x.id === id ? { ...x, status } : x)));
    setEngagements((es) => {
      const has = es.some((e) => e.id === id);
      if (status === "accepted" && !has)
        return [
          { id, title: inv.title, client: inv.client, rate: inv.rate, budgetHours: inv.hours, loggedHours: 0, due: inv.due, milestones: inv.deliverables.map((label) => ({ label, done: false })) },
          ...es,
        ];
      if (status !== "accepted" && has) return es.filter((e) => e.id !== id || e.loggedHours > 0);
      return es;
    });
    if (status === "accepted") notify(`Accepted · ${inv.title} added to Engagements`);
    if (status === "declined") notify(`Declined · ${inv.id}`);
  }

  const toggle = (id: string, idx: number) =>
    setEngagements((es) => es.map((e) => (e.id === id ? { ...e, milestones: e.milestones.map((m, i) => (i === idx ? { ...m, done: !m.done } : m)) } : e)));

  const log = (id: string, hours: number) => {
    setEngagements((es) => es.map((e) => (e.id === id ? { ...e, loggedHours: Math.round((e.loggedHours + hours) * 100) / 100 } : e)));
    notify(`Logged ${hours}h on ${id}`);
  };

  const newCount = invites.filter((i) => i.status === "new").length;
  const activeCount = engagements.filter((e) => !e.milestones.every((m) => m.done)).length;
  const badge = (v: View) => (v === "invitations" ? newCount : v === "engagements" ? activeCount : 0);
  const title = NAV.find(([k]) => k === view)![1];

  return (
    <div className="flex min-h-screen bg-cream">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-cream px-3 py-4 md:flex">
        <Link href="/" className="px-3 py-2">
          <Logo className="h-5" />
        </Link>
        <nav className="mt-6 space-y-0.5">
          {NAV.map(([key, label, icon]) => {
            const on = view === key;
            const b = badge(key);
            return (
              <a
                key={key}
                href={`#${key}`}
                aria-current={on ? "page" : undefined}
                className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${on ? "text-ink" : "text-muted hover:text-ink"}`}
              >
                {on && <motion.span layoutId="nav" className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_2px_rgba(17,17,17,0.06)] ring-1 ring-line" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
                <span className="relative w-4 text-center text-xs">{icon}</span>
                <span className="relative flex-1">{label}</span>
                {b > 0 && <span className={`relative rounded px-1.5 font-mono text-[10px] ${key === "invitations" ? "bg-blue text-white" : "bg-ink/10 text-ink"}`}>{b}</span>}
              </a>
            );
          })}
        </nav>

        <a href="#profile" className="mt-auto block rounded-xl bg-blue p-4 text-white transition hover:bg-blue-deep">
          <div className="label text-[10px] text-white/60">Expert ID</div>
          <div className="mt-1 font-mono text-sm">{me.id}</div>
          <div className="mt-3 flex items-center justify-between">
            <span className="label text-[10px]">{me.tier}</span>
            <span className="label text-[10px] text-white/60">● Verified</span>
          </div>
        </a>
        <div className="mt-3 flex items-center gap-3 px-2 py-2">
          <span className="grid size-8 place-items-center rounded-full bg-ink text-xs font-medium text-white">{initials}</span>
          <div className="min-w-0 text-sm">
            <div className="truncate">{me.name}</div>
            <div className="truncate text-[11px] text-muted">{me.specialty}</div>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 border-b border-line bg-cream/85 backdrop-blur-md">
          <div className="flex h-14 items-center gap-4 px-6">
            <Link href="/" className="md:hidden">
              <Logo className="h-5" />
            </Link>
            <div className="label hidden text-muted md:block">
              Workspace <span className="text-ink/30">/</span> <span className="text-ink">{title}</span>
            </div>
            <label className="ml-auto flex w-full max-w-sm items-center gap-2 rounded-lg border border-line bg-white px-3 py-1.5 transition focus-within:border-blue focus-within:ring-4 focus-within:ring-blue/10">
              <span className="text-xs text-muted">⌕</span>
              <input
                ref={search}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search engagements, clients, IDs"
                className="w-full bg-transparent text-xs outline-none placeholder:text-ink/35"
              />
              {query ? (
                <button onClick={() => setQuery("")} aria-label="Clear search" className="text-xs text-muted hover:text-ink">
                  ×
                </button>
              ) : (
                <kbd className="rounded border border-line px-1.5 text-[10px] text-muted">⌘K</kbd>
              )}
            </label>
          </div>
          {/* mobile tabs */}
          <nav className="flex gap-1 overflow-x-auto px-4 pb-2 md:hidden">
            {NAV.map(([key, label]) => (
              <a key={key} href={`#${key}`} className={`shrink-0 rounded-full px-3 py-1.5 text-sm ${view === key ? "bg-ink text-white" : "text-muted"}`}>
                {label}
              </a>
            ))}
          </nav>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-[1180px] space-y-6 px-6 py-8"
          >
            {view === "overview" && <Overview invites={invites} query={query} respond={respond} open={open} name={me.name} />}
            {view === "invitations" && <Invitations invites={invites} query={query} respond={respond} selected={selected} select={setSelected} notify={notify} />}
            {view === "engagements" && <Engagements engagements={engagements} query={query} toggle={toggle} log={log} />}
            {view === "earnings" && <Earnings state={earnings} update={updateEarnings} notify={notify} />}
            {view === "profile" && <Profile state={profile} update={updateProfile} notify={notify} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <Toast message={toast} />
    </div>
  );
}
