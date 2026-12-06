"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { usd } from "@/lib/dashboard-data";

export function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-line bg-white ${className}`}>{children}</section>;
}

export function PageHead({ title, aside }: { title: string; aside?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-1">
      <h1 className="display text-[2.25rem]">{title}</h1>
      {aside}
    </div>
  );
}

/** Panel heading: sentence case, with an optional quiet detail on the right. */
export function PanelTitle({ children, detail, className = "" }: { children: React.ReactNode; detail?: React.ReactNode; className?: string }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 ${className}`}>
      <h2 className="text-sm font-semibold tracking-[-0.01em]">{children}</h2>
      {detail != null && <span className="text-sm tabular-nums text-muted">{detail}</span>}
    </div>
  );
}

const TONES = {
  blue: "bg-blue/10 text-blue",
  solid: "bg-blue text-white",
  ink: "bg-ink/5 text-muted",
  warn: "bg-ink text-white",
} as const;

export function Tag({ children, tone = "ink" }: { children: React.ReactNode; tone?: keyof typeof TONES }) {
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium ${TONES[tone]}`}>{children}</span>;
}

export function Bar({ pct, className = "w-full" }: { pct: number; className?: string }) {
  return (
    <div className={`h-1 overflow-hidden rounded-full bg-line ${className}`}>
      <motion.div
        className="h-full bg-blue"
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, pct)}%` }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      />
    </div>
  );
}

export function EarningsChart({ values, labels, height = "h-44" }: { values: number[]; labels: string[]; height?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...values);
  const active = hover ?? values.length - 1;
  return (
    <div>
      <div className="flex items-start justify-between">
        <div>
          <div className="text-sm text-muted">Last {values.length} months</div>
          <div className="mt-2 font-mono text-2xl">{usd(values.reduce((a, b) => a + b, 0))}</div>
        </div>
        <div className="text-right">
          <div className="text-sm text-muted">{labels[active]}</div>
          <div className="mt-2 font-mono text-2xl text-blue">{usd(values[active])}</div>
        </div>
      </div>
      <div className={`mt-6 flex items-end gap-2 ${height}`} onMouseLeave={() => setHover(null)}>
        {values.map((v, i) => (
          <button
            key={`${labels[i]}-${values.length}`}
            aria-label={`${labels[i]} ${usd(v)}`}
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            className="group flex h-full flex-1 flex-col justify-end"
          >
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${(v / max) * 100}%` }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: i * 0.025 }}
              className={`w-full rounded-[4px] transition-colors ${i === active ? "bg-blue" : "bg-ink/10 group-hover:bg-ink/20"}`}
            />
          </button>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        {labels.map((m, i) => (
          <span key={m + i} className={`flex-1 text-center text-xs ${i === active ? "font-medium text-ink" : "text-muted"}`}>
            {values.length > 6 ? m.slice(0, 1) : m}
          </span>
        ))}
      </div>
    </div>
  );
}

export type ToastMsg = { id: number; message: string; action?: { label: string; run: () => void } };

/**
 * Bottom-right, out of the content column. One at a time; dismissible;
 * the shell clears it on tab change so messages never follow you around.
 */
export function Toast({ toast, onDismiss }: { toast: ToastMsg | null; onDismiss: () => void }) {
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center sm:inset-x-auto sm:right-6 sm:bottom-6" aria-live="polite">
      <AnimatePresence mode="popLayout">
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98, transition: { duration: 0.15 } }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl bg-ink py-2.5 pr-2 pl-3.5 text-sm text-white shadow-[0_12px_32px_-8px_rgba(17,17,17,0.45)] sm:w-auto"
          >
            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-blue">
              <Icon name="check" className="size-3" strokeWidth={2.5} />
            </span>
            <span className="min-w-0 flex-1">{toast.message}</span>
            {toast.action && (
              <button
                onClick={() => {
                  toast.action!.run();
                  onDismiss();
                }}
                className="rounded-md px-2 py-1 font-medium text-[#8f8cff] transition hover:bg-white/10 hover:text-white"
              >
                {toast.action.label}
              </button>
            )}
            <button onClick={onDismiss} aria-label="Dismiss" className="grid size-7 place-items-center rounded-md text-white/60 transition hover:bg-white/10 hover:text-white">
              <Icon name="x" className="size-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? "bg-blue" : "bg-ink/15"}`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 600, damping: 34 }}
        className={`absolute top-0.5 size-5 rounded-full bg-white shadow ${on ? "right-0.5" : "left-0.5"}`}
      />
    </button>
  );
}
