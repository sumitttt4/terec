"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { BY_KIND, EARNINGS, MONTHS, PAYOUTS, usd, type Payout } from "@/lib/dashboard-data";
import { FilterTabs } from "./overview";
import { Icon } from "@/components/icons";
import { EarningsChart, PageHead, Panel, PanelTitle, Tag } from "./ui";

type Range = "3m" | "6m" | "12m";

/** Lives in the dashboard shell so it survives tab switches. */
export type EarningsState = { range: Range; balance: number; payouts: Payout[] };
export const INITIAL_EARNINGS: EarningsState = { range: "12m", balance: 1486.5, payouts: PAYOUTS };

type Props = {
  state: EarningsState;
  update: (patch: Partial<EarningsState> | ((s: EarningsState) => Partial<EarningsState>)) => void;
  notify: (m: string) => void;
};

export function Earnings({ state, update, notify }: Props) {
  const { range, balance, payouts } = state;
  const [confirming, setConfirming] = useState(false);
  const setRange = (r: Range) => update({ range: r });

  const n = range === "3m" ? 3 : range === "6m" ? 6 : 12;
  const values = EARNINGS.slice(-n);
  const labels = MONTHS.slice(-n);
  const maxKind = Math.max(...BY_KIND.map(([, v]) => v));
  const totalKind = BY_KIND.reduce((s, [, v]) => s + v, 0);

  function withdraw() {
    update((s) => ({
      balance: 0,
      payouts: [{ id: `PO-${8826 + s.payouts.length - PAYOUTS.length}`, date: "Dec 06", amount: s.balance, status: "Pending", ref: "Instant withdrawal" }, ...s.payouts],
    }));
    notify(`${usd(balance, true)} on its way to •••• 4821`);
    setConfirming(false);
  }

  return (
    <>
      <PageHead title="Earnings" aside={<FilterTabs<Range> value={range} onChange={setRange} id="range" options={["3m", "6m", "12m"]} />} />

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Panel className="p-5">
          <EarningsChart key={range} values={values} labels={labels} height="h-56" />
        </Panel>

        <Panel className="flex flex-col p-5">
          <PanelTitle>Available balance</PanelTitle>
          <motion.div key={balance} initial={{ opacity: 0.3, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-3 text-[2.25rem] leading-none font-semibold tabular-nums tracking-[-0.025em]">
            {usd(balance, true)}
          </motion.div>
          <div className="mt-2 text-sm text-muted">Next scheduled payout · Dec 15</div>

          <div className="mt-6 flex items-center gap-3 rounded-xl bg-cream p-4">
            <span className="grid size-9 place-items-center rounded-lg bg-white text-ink ring-1 ring-line">
              <Icon name="wallet" className="size-[18px]" />
            </span>
            <div className="text-sm">
              <div className="font-medium tabular-nums">Checking ending 4821</div>
              <div className="text-xs text-muted">Bank transfer · 1–2 business days</div>
            </div>
          </div>

          <div className="mt-auto pt-6">
            <AnimatePresence mode="wait" initial={false}>
              {confirming ? (
                <motion.div key="confirm" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
                  <p className="text-sm">
                    Send <span className="font-semibold tabular-nums">{usd(balance, true)}</span> to checking ending 4821? It usually arrives in 1–2 business days.
                  </p>
                  <div className="flex gap-2">
                    <button onClick={() => setConfirming(false)} className="flex-1 rounded-full border border-line bg-white py-2.5 text-sm transition hover:border-ink">
                      Cancel
                    </button>
                    <button onClick={withdraw} className="flex-1 rounded-full bg-blue py-2.5 text-sm font-medium text-white transition hover:bg-blue-deep">
                      Confirm
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.button
                  key="cta"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  disabled={balance === 0}
                  onClick={() => setConfirming(true)}
                  className="w-full rounded-full bg-blue py-2.5 text-sm font-medium text-white transition hover:bg-blue-deep disabled:bg-ink/10 disabled:text-muted"
                >
                  {balance === 0 ? "Nothing to withdraw" : "Withdraw now"}
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <Panel className="p-5">
          <PanelTitle detail="2026">By engagement type</PanelTitle>
          <ul className="mt-4 space-y-4">
            {BY_KIND.map(([k, v], i) => (
              <li key={k}>
                <div className="flex justify-between text-sm">
                  <span>{k}</span>
                  <span className="tabular-nums">
                    {usd(v)} <span className="text-muted">{Math.round((v / totalKind) * 100)}%</span>
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/[0.07]">
                  <motion.div
                    className="h-full rounded-full bg-blue"
                    initial={{ width: 0 }}
                    animate={{ width: `${(v / maxKind) * 100}%` }}
                    transition={{ duration: 0.7, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <PanelTitle>Payouts</PanelTitle>
            <span className="text-sm text-muted">Most recent first</span>
          </div>
          <div className="hidden grid-cols-[90px_80px_1fr_110px_100px] gap-4 border-b border-line px-5 py-2 sm:grid">
            {["ID", "Date", "For", "Amount", "Status"].map((h) => (
              <span key={h} className={`text-xs font-medium text-muted ${h === "Amount" ? "text-right" : ""}`}>{h}</span>
            ))}
          </div>
          <ul>
            <AnimatePresence initial={false}>
              {payouts.map((p) => (
                <motion.li
                  key={p.id}
                  layout
                  initial={{ opacity: 0, backgroundColor: "rgba(10,6,247,0.08)" }}
                  animate={{ opacity: 1, backgroundColor: "rgba(10,6,247,0)" }}
                  transition={{ duration: 1.2 }}
                  className="grid grid-cols-2 items-center gap-2 border-b border-line px-5 py-3 last:border-b-0 sm:grid-cols-[90px_80px_1fr_110px_100px] sm:gap-4"
                >
                  <span className="text-sm tabular-nums text-muted">{p.id}</span>
                  <span className="text-sm tabular-nums">{p.date}</span>
                  <span className="truncate text-sm">{p.ref}</span>
                  <span className="text-right text-sm font-medium tabular-nums">{usd(p.amount, true)}</span>
                  <span>
                    <Tag tone={p.status === "Paid" ? "ink" : p.status === "Pending" ? "solid" : "blue"}>{p.status}</Tag>
                  </span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </Panel>
      </div>
    </>
  );
}
