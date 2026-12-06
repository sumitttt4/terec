"use client";

import { AnimatePresence, motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { useState } from "react";
import { Icon, type IconName } from "@/components/icons";
import { Logo } from "@/components/logo";
import { DEFAULT_EXPERT, bitsFor } from "@/lib/expert";
import { EARNINGS, INVITES, MONTHS, usd } from "@/lib/dashboard-data";

function Phone({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <figure className="flex flex-col items-center">
      <div className="relative h-[720px] w-[340px] shrink-0 rounded-[52px] bg-ink p-[10px] shadow-[0_40px_80px_-40px_rgba(17,17,17,0.55)]">
        <div className="relative flex h-full flex-col overflow-hidden rounded-[42px] bg-cream">
          <div className="flex h-11 shrink-0 items-center justify-between px-7 pt-1 text-[13px] font-semibold">
            <span className="tabular-nums">9:41</span>
            <span className="absolute top-2.5 left-1/2 h-6 w-24 -translate-x-1/2 rounded-full bg-ink" aria-hidden />
            <span className="flex items-center gap-1" aria-hidden>
              <span className="h-2.5 w-4 rounded-[3px] border border-ink/70 p-px">
                <span className="block h-full w-3/4 rounded-[1px] bg-ink" />
              </span>
            </span>
          </div>
          {children}
          <div className="pointer-events-none absolute bottom-2 left-1/2 h-1 w-28 -translate-x-1/2 rounded-full bg-ink/80" aria-hidden />
        </div>
      </div>
      <figcaption className="mt-5 text-sm text-muted">{caption}</figcaption>
    </figure>
  );
}

function TabBar({ active }: { active: string }) {
  const tabs: [string, IconName][] = [
    ["ID", "id"],
    ["Invites", "inbox"],
    ["Earnings", "wallet"],
    ["Profile", "sliders"],
  ];
  return (
    <nav className="mt-auto grid shrink-0 grid-cols-4 border-t border-line bg-white/90 px-2 pt-2 pb-6 backdrop-blur" aria-label="App tabs">
      {tabs.map(([l, i]) => (
        <span key={l} className={`flex flex-col items-center gap-1 text-[11px] font-medium ${active === l ? "text-blue" : "text-muted"}`}>
          <Icon name={i} className="size-[22px]" />
          {l}
        </span>
      ))}
    </nav>
  );
}

/* ---------- 1. Wallet ---------- */
function WalletScreen() {
  const [flipped, setFlipped] = useState(false);
  const [shared, setShared] = useState(false);
  const me = DEFAULT_EXPERT;
  const bits = bitsFor(me.id, 64);
  return (
    <>
      <div className="px-5 pt-3">
        <h3 className="text-[28px] font-semibold tracking-[-0.025em]">Wallet</h3>
        <p className="text-sm text-muted">Tap the card to see the back.</p>
      </div>
      <div className="mt-5 px-5 [perspective:1000px]">
        <motion.button
          onClick={() => setFlipped((f) => !f)}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 160, damping: 20 }}
          className="relative block h-[190px] w-full [transform-style:preserve-3d]"
          aria-label={flipped ? "Show front of card" : "Show back of card"}
        >
          <span className="absolute inset-0 flex flex-col rounded-2xl bg-blue p-5 text-left text-white [backface-visibility:hidden]">
            <span className="flex items-center justify-between">
              <Logo className="h-5" inverted />
              <span className="rounded-full border border-white/40 px-2 py-0.5 text-[9px] font-semibold tracking-[0.12em]">VERIFIED</span>
            </span>
            <span className="mt-auto text-[26px] leading-none font-semibold tracking-[-0.025em]">{me.name}</span>
            <span className="mt-3 flex justify-between text-[11px] text-white/80 tabular-nums">
              <span>{me.id}</span>
              <span>{me.specialty}</span>
              <span>{me.tier}</span>
            </span>
          </span>
          <span className="absolute inset-0 flex items-center gap-4 rounded-2xl bg-ink p-5 text-left text-white [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <span className="grid size-[110px] shrink-0 grid-cols-8 gap-[2px] rounded-lg bg-white p-2" aria-hidden>
              {bits.map((b, i) => (
                <span key={i} className={b ? "bg-ink" : ""} />
              ))}
            </span>
            <span className="text-xs leading-relaxed text-white/75">
              Scan to check this ID on terac.com. Valid while the badge reads verified.
            </span>
          </span>
        </motion.button>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2 px-5">
        <button onClick={() => setShared(true)} className="flex items-center justify-center gap-2 rounded-xl bg-ink py-3 text-sm font-medium text-white active:scale-[0.98]">
          <Icon name="external" className="size-4" /> Share ID
        </button>
        <button className="flex items-center justify-center gap-2 rounded-xl border border-line bg-white py-3 text-sm font-medium active:scale-[0.98]">
          <Icon name="plus" className="size-4" /> Add to Wallet
        </button>
      </div>
      <div className="mt-5 mx-5 divide-y divide-line rounded-2xl border border-line bg-white">
        {[
          ["Board certification", "Verified"],
          ["Medical licence", "Renew by Feb"],
          ["Government ID", "Verified"],
        ].map(([k, v]) => (
          <div key={k} className="flex items-center justify-between px-4 py-3 text-sm">
            <span>{k}</span>
            <span className={v === "Verified" ? "text-blue" : "font-medium"}>{v}</span>
          </div>
        ))}
      </div>
      <AnimatePresence>
        {shared && (
          <>
            <motion.button aria-label="Close" className="absolute inset-0 z-10 bg-ink/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShared(false)} />
            <motion.div
              className="absolute inset-x-0 bottom-0 z-20 rounded-t-3xl bg-white px-5 pt-3 pb-9"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 36 }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, i) => i.offset.y > 80 && setShared(false)}
            >
              <span className="mx-auto block h-1 w-10 rounded-full bg-ink/15" />
              <div className="mt-4 text-[17px] font-semibold">Share your Expert ID</div>
              <p className="mt-1 text-sm text-muted">Anyone with the link sees your name, tier and verified credentials. Never document numbers.</p>
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-cream px-3 py-2.5 text-sm tabular-nums">
                <Icon name="globe" className="size-4 text-muted" /> terac.com/id/{me.id}
              </div>
              <button onClick={() => setShared(false)} className="mt-3 w-full rounded-xl bg-blue py-3 text-sm font-medium text-white">
                Copy link
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      <TabBar active="ID" />
    </>
  );
}

/* ---------- 2. Invitations (swipe) ---------- */
function SwipeCard({ inv, onDone, top }: { inv: (typeof INVITES)[number]; onDone: (accepted: boolean) => void; top: boolean }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-12, 12]);
  const yes = useTransform(x, [20, 110], [0, 1]);
  const no = useTransform(x, [-110, -20], [1, 0]);
  const end = (_: unknown, i: PanInfo) => {
    if (i.offset.x > 110 || i.velocity.x > 600) onDone(true);
    else if (i.offset.x < -110 || i.velocity.x < -600) onDone(false);
  };
  return (
    <motion.div
      className="absolute inset-0 flex cursor-grab flex-col rounded-3xl border border-line bg-white p-5 shadow-[0_12px_30px_-18px_rgba(17,17,17,0.35)] active:cursor-grabbing"
      style={{ x, rotate }}
      drag={top ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragEnd={end}
      initial={{ scale: 0.95, y: 12, opacity: 0 }}
      animate={{ scale: top ? 1 : 0.95, y: top ? 0 : 12, opacity: 1 }}
      exit={{ x: x.get() >= 0 ? 360 : -360, opacity: 0, transition: { duration: 0.25 } }}
    >
      <motion.span style={{ opacity: yes }} className="absolute top-5 left-5 rounded-lg border-2 border-blue px-2 py-0.5 text-sm font-bold tracking-wide text-blue">ACCEPT</motion.span>
      <motion.span style={{ opacity: no }} className="absolute top-5 right-5 rounded-lg border-2 border-ink px-2 py-0.5 text-sm font-bold tracking-wide">PASS</motion.span>
      <div className="mt-9 text-xs tabular-nums text-muted">
        {inv.id} · Due {inv.due}
      </div>
      <div className="mt-2 text-[22px] leading-tight font-semibold tracking-[-0.02em]">{inv.title}</div>
      <div className="mt-1 text-sm text-muted">{inv.client}</div>
      <p className="mt-4 line-clamp-4 text-sm leading-relaxed">{inv.brief}</p>
      <div className="mt-auto grid grid-cols-3 gap-2 border-t border-line pt-4 text-center">
        {[
          ["Match", `${inv.match}%`],
          ["Rate", `${usd(inv.rate)}/h`],
          ["Scope", `${inv.hours}h`],
        ].map(([k, v]) => (
          <div key={k}>
            <div className="text-[11px] text-muted">{k}</div>
            <div className={`text-[15px] font-semibold tabular-nums ${k === "Match" ? "text-blue" : ""}`}>{v}</div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function InvitesScreen() {
  const pool = INVITES.filter((i) => i.status === "new");
  const [idx, setIdx] = useState(0);
  const [log, setLog] = useState<{ title: string; ok: boolean } | null>(null);
  const left = pool.slice(idx, idx + 2);
  const decide = (ok: boolean) => {
    setLog({ title: pool[idx].title, ok });
    setIdx((i) => i + 1);
  };
  return (
    <>
      <div className="flex items-end justify-between px-5 pt-3">
        <div>
          <h3 className="text-[28px] font-semibold tracking-[-0.025em]">Invites</h3>
          <p className="text-sm text-muted">Swipe right to accept, left to pass.</p>
        </div>
        <span className="rounded-full bg-blue px-2.5 py-0.5 text-sm font-semibold tabular-nums text-white">{Math.max(0, pool.length - idx)}</span>
      </div>
      <div className="relative mx-5 mt-5 h-[380px]">
        <AnimatePresence>
          {left
            .map((inv, i) => <SwipeCard key={inv.id} inv={inv} top={i === 0} onDone={decide} />)
            .reverse()}
        </AnimatePresence>
        {left.length === 0 && (
          <div className="absolute inset-0 grid place-items-center rounded-3xl border border-dashed border-ink/20 p-6 text-center">
            <div>
              <div className="font-semibold">You are all caught up</div>
              <p className="mt-1 text-sm text-muted">New briefs that fit your profile show up here.</p>
              <button onClick={() => { setIdx(0); setLog(null); }} className="mt-4 rounded-full bg-ink px-4 py-2 text-sm text-white">
                Replay demo
              </button>
            </div>
          </div>
        )}
      </div>
      <div className="mt-5 flex items-center justify-center gap-5">
        <button disabled={!left.length} onClick={() => decide(false)} aria-label="Pass" className="grid size-14 place-items-center rounded-full border border-line bg-white transition active:scale-90 disabled:opacity-40">
          <Icon name="x" className="size-6" strokeWidth={2.25} />
        </button>
        <button disabled={!left.length} onClick={() => decide(true)} aria-label="Accept" className="grid size-16 place-items-center rounded-full bg-blue text-white transition active:scale-90 disabled:opacity-40">
          <Icon name="check" className="size-7" strokeWidth={2.5} />
        </button>
      </div>
      <div className="mt-4 h-5 px-5 text-center text-xs text-muted" aria-live="polite">
        <AnimatePresence mode="wait">
          {log && (
            <motion.span key={log.title + log.ok} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="block truncate">
              {log.ok ? "Accepted" : "Passed on"} “{log.title}”
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <TabBar active="Invites" />
    </>
  );
}

/* ---------- 3. Earnings ---------- */
function EarningsScreen() {
  const values = EARNINGS.slice(-6);
  const labels = MONTHS.slice(-6);
  const [sel, setSel] = useState(values.length - 1);
  const [balance, setBalance] = useState(1486.5);
  const [sheet, setSheet] = useState(false);
  const max = Math.max(...values);
  return (
    <>
      <div className="px-5 pt-3">
        <h3 className="text-[28px] font-semibold tracking-[-0.025em]">Earnings</h3>
      </div>
      <div className="mx-5 mt-4 rounded-3xl bg-ink p-5 text-white">
        <div className="text-sm text-white/70">Available now</div>
        <motion.div key={balance} initial={{ opacity: 0.3, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-1 text-[36px] leading-none font-semibold tabular-nums tracking-[-0.03em]">
          {usd(balance, true)}
        </motion.div>
        <button disabled={balance === 0} onClick={() => setSheet(true)} className="mt-5 w-full rounded-xl bg-blue py-3 text-sm font-medium transition active:scale-[0.98] disabled:bg-white/10 disabled:text-white/50">
          {balance === 0 ? "Sent to checking ••4821" : "Withdraw"}
        </button>
      </div>
      <div className="mx-5 mt-4 rounded-3xl border border-line bg-white p-5">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-muted">{labels[sel]}</span>
          <span className="text-lg font-semibold tabular-nums">{usd(values[sel])}</span>
        </div>
        <div className="mt-4 flex h-28 items-end gap-2">
          {values.map((v, i) => (
            <button key={labels[i]} onClick={() => setSel(i)} aria-label={`${labels[i]} ${usd(v)}`} className="flex h-full flex-1 flex-col justify-end">
              <motion.span initial={{ height: 0 }} animate={{ height: `${(v / max) * 100}%` }} transition={{ delay: i * 0.04, duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className={`block w-full rounded-md ${i === sel ? "bg-blue" : "bg-ink/10"}`} />
            </button>
          ))}
        </div>
        <div className="mt-2 flex gap-2">
          {labels.map((l, i) => (
            <span key={l} className={`flex-1 text-center text-[11px] ${i === sel ? "font-semibold" : "text-muted"}`}>{l}</span>
          ))}
        </div>
      </div>
      <div className="mx-5 mt-4 flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-sm ring-1 ring-line">
        <span className="flex items-center gap-2">
          <Icon name="clock" className="size-4 text-muted" /> Next payout
        </span>
        <span className="font-medium tabular-nums">Dec 15 · $2,860.00</span>
      </div>
      <AnimatePresence>
        {sheet && (
          <>
            <motion.button aria-label="Close" className="absolute inset-0 z-10 bg-ink/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheet(false)} />
            <motion.div className="absolute inset-x-0 bottom-0 z-20 rounded-t-3xl bg-white px-5 pt-3 pb-9" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 380, damping: 36 }}>
              <span className="mx-auto block h-1 w-10 rounded-full bg-ink/15" />
              <div className="mt-4 text-[17px] font-semibold">Withdraw {usd(balance, true)}?</div>
              <p className="mt-1 text-sm text-muted">To checking ending 4821. Usually arrives in 1 to 2 business days.</p>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <button onClick={() => setSheet(false)} className="rounded-xl border border-line py-3 text-sm">Cancel</button>
                <button
                  onClick={() => {
                    setBalance(0);
                    setSheet(false);
                  }}
                  className="rounded-xl bg-blue py-3 text-sm font-medium text-white"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      <TabBar active="Earnings" />
    </>
  );
}

export function Phones() {
  return (
    <div className="flex snap-x snap-mandatory gap-10 overflow-x-auto px-6 pb-6 lg:justify-center lg:overflow-visible">
      <div className="snap-center">
        <Phone caption="Wallet. Flip the card, share the ID.">
          <WalletScreen />
        </Phone>
      </div>
      <div className="snap-center">
        <Phone caption="Invites. Drag a card or use the buttons.">
          <InvitesScreen />
        </Phone>
      </div>
      <div className="snap-center">
        <Phone caption="Earnings. Tap a month, then withdraw.">
          <EarningsScreen />
        </Phone>
      </div>
    </div>
  );
}
