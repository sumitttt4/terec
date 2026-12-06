"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Earnings, INITIAL_EARNINGS, type EarningsState } from "@/components/dashboard/earnings";
import { Engagements } from "@/components/dashboard/engagements";
import { Invitations } from "@/components/dashboard/invitations";
import { Overview } from "@/components/dashboard/overview";
import { INITIAL_MESSAGES, Messages, type MessagesState } from "@/components/dashboard/messages";
import { INITIAL_PROFILE, Profile, type ProfileState } from "@/components/dashboard/profile";
import { INITIAL_SETTINGS, Settings, type SettingsState } from "@/components/dashboard/settings";
import { Verification } from "@/components/dashboard/verification";
import { Toast, type ToastMsg } from "@/components/dashboard/ui";
import { Icon, type IconName } from "@/components/icons";
import { Logo } from "@/components/logo";
import { ENGAGEMENTS, INVITES, type Engagement, type InviteStatus } from "@/lib/dashboard-data";

const NAV = [
  ["overview", "Overview", "overview"],
  ["invitations", "Invitations", "inbox"],
  ["engagements", "Engagements", "briefcase"],
  ["messages", "Messages", "message"],
  ["earnings", "Earnings", "wallet"],
  ["profile", "Profile & ID", "id"],
  ["verification", "Verification", "shield"],
  ["settings", "Settings", "sliders"],
] as const satisfies readonly (readonly [string, string, IconName])[];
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
  const [toast, setToast] = useState<ToastMsg | null>(null);
  // Held here (not inside the tab views) so changes persist across tab switches.
  const [earnings, updateEarnings] = useMerged<EarningsState>(INITIAL_EARNINGS);
  const [profile, updateProfile] = useMerged<ProfileState>(INITIAL_PROFILE);
  const [messages, updateMessages] = useMerged<MessagesState>(INITIAL_MESSAGES);
  const [settings, updateSettings] = useMerged<SettingsState>(INITIAL_SETTINGS);
  const me = profile.saved;
  const initials = me.name.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "TX";
  const search = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hash routing so each tab is linkable (#invitations, #earnings …)
  useEffect(() => {
    const sync = () => {
      const h = window.location.hash.slice(1);
      setView(isView(h) ? h : "overview");
      setToast(null); // messages belong to the tab that raised them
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

  const notify = useCallback((message: string, action?: ToastMsg["action"]) => {
    setToast({ id: Date.now(), message, action });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), action ? 5000 : 3000);
  }, []);
  const dismiss = useCallback(() => setToast(null), []);

  const open = useCallback((v: string, id?: string) => {
    if (!isView(v)) return;
    if (id) setSelected(id);
    window.location.hash = v;
    setView(v);
    setToast(null);
    window.scrollTo({ top: 0 });
  }, []);

  function respond(id: string, status: InviteStatus, quiet = false) {
    const inv = invites.find((i) => i.id === id);
    if (!inv) return;
    const prev = inv.status;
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
    if (quiet) return;
    const undo = { label: "Undo", run: () => respond(id, prev, true) };
    if (status === "accepted") notify(`Accepted. “${inv.title}” is now in Engagements.`, undo);
    if (status === "declined") notify(`Declined ${inv.id}.`, undo);
  }

  const toggle = (id: string, idx: number) =>
    setEngagements((es) => es.map((e) => (e.id === id ? { ...e, milestones: e.milestones.map((m, i) => (i === idx ? { ...m, done: !m.done } : m)) } : e)));

  const addHours = (id: string, hours: number) =>
    setEngagements((es) => es.map((e) => (e.id === id ? { ...e, loggedHours: Math.max(0, Math.round((e.loggedHours + hours) * 100) / 100) } : e)));
  // Confirmation lives inside the card itself; the toast only offers undo.
  const log = (id: string, hours: number) => {
    addHours(id, hours);
    notify(`Logged ${hours}h on ${id}.`, { label: "Undo", run: () => addHours(id, -hours) });
  };

  const newCount = invites.filter((i) => i.status === "new").length;
  const activeCount = engagements.filter((e) => !e.milestones.every((m) => m.done)).length;
  const unread = messages.threads.reduce((n, t) => n + t.unread, 0);
  const badge = (v: View) => (v === "invitations" ? newCount : v === "engagements" ? activeCount : v === "messages" ? unread : 0);
  const title = NAV.find(([k]) => k === view)![1];

  return (
    <div className="flex min-h-screen bg-cream">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-cream-2 px-3 py-4 md:flex">
        <Link href="/" className="px-3 py-2">
          <Logo className="h-7" />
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
                <Icon name={icon} className={`relative size-[18px] ${on ? "text-blue" : ""}`} />
                <span className="relative flex-1">{label}</span>
                {b > 0 && (
                  <span className={`relative min-w-5 rounded-md px-1.5 py-px text-center text-[11px] font-semibold tabular-nums ${key === "invitations" || key === "messages" ? "bg-blue text-white" : "bg-ink/[0.07] text-ink"}`}>{b}</span>
                )}
              </a>
            );
          })}
        </nav>

        <a href="#profile" className="mt-auto block rounded-xl bg-blue p-4 text-white transition hover:bg-blue-deep">
          <div className="text-xs text-white/75">Expert ID</div>
          <div className="mt-0.5 text-[15px] font-semibold tabular-nums tracking-[-0.01em]">{me.id}</div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="font-medium">{me.tier}</span>
            <span className="inline-flex items-center gap-1 text-white/85">
              <Icon name="check" className="size-3" strokeWidth={2.5} /> Verified
            </span>
          </div>
        </a>
        <div className="mt-3 flex items-center gap-3 px-2 py-2">
          <span className="grid size-8 place-items-center rounded-full bg-ink text-xs font-medium text-white">{initials}</span>
          <div className="min-w-0 text-sm">
            <div className="truncate">{me.name}</div>
            <div className="truncate text-xs text-muted">{me.specialty}</div>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 border-b border-line bg-cream/85 backdrop-blur-md">
          <div className="flex h-14 items-center gap-4 px-6">
            <Link href="/" className="md:hidden">
              <Logo className="h-6" />
            </Link>
            <div className="hidden items-center gap-2 text-sm md:flex">
              <span className="text-muted">Workspace</span>
              <span className="text-muted" aria-hidden>/</span>
              <span className="font-medium">{title}</span>
            </div>
            <label className="ml-auto flex w-full max-w-sm items-center gap-2 rounded-lg border border-line bg-white px-3 py-1.5 transition focus-within:border-blue focus-within:ring-4 focus-within:ring-blue/10">
              <Icon name="search" className="size-4 text-muted" />
              <input
                ref={search}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search engagements, clients, IDs"
                className="w-full bg-transparent text-sm outline-none"
              />
              {query ? (
                <button onClick={() => setQuery("")} aria-label="Clear search" className="grid size-5 place-items-center rounded text-muted hover:bg-ink/5 hover:text-ink">
                  <Icon name="x" className="size-3.5" />
                </button>
              ) : (
                <kbd className="rounded border border-line px-1.5 py-px font-sans text-[11px] text-muted">⌘K</kbd>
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
            className="mx-auto max-w-[1180px] space-y-6 px-6 pt-8 pb-28"
          >
            {view === "overview" && <Overview invites={invites} query={query} respond={respond} open={open} name={me.name} />}
            {view === "invitations" && <Invitations invites={invites} query={query} respond={respond} selected={selected} select={setSelected} notify={notify} />}
            {view === "engagements" && <Engagements engagements={engagements} query={query} toggle={toggle} log={log} open={open} />}
            {view === "earnings" && <Earnings state={earnings} update={updateEarnings} notify={notify} />}
            {view === "profile" && <Profile state={profile} update={updateProfile} notify={notify} />}
            {view === "messages" && <Messages state={messages} update={updateMessages} query={query} />}
            {view === "verification" && <Verification creds={profile.creds} setCreds={(creds) => updateProfile({ creds })} notify={notify} />}
            {view === "settings" && <Settings state={settings} update={updateSettings} notify={notify} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <Toast toast={toast} onDismiss={dismiss} />
    </div>
  );
}
