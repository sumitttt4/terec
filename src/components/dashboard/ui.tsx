"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { usd } from "@/lib/dashboard-data";

export function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-line bg-white ${className}`}>{children}</section>;
}

export function PageHead({ kicker, title, aside }: { kicker: string; title: string; aside?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="label text-blue">{kicker}</div>
        <h1 className="display mt-2 text-4xl">{title}</h1>
      </div>
      {aside}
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
  return <span className={`label inline-block rounded-md px-2 py-1 text-[10px] ${TONES[tone]}`}>{children}</span>;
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
          <div className="label text-muted">Total · {values.length} months</div>
          <div className="mt-2 font-mono text-2xl">{usd(values.reduce((a, b) => a + b, 0))}</div>
        </div>
        <div className="text-right">
          <div className="label text-muted">{labels[active]}</div>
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
          <span key={m + i} className={`label flex-1 text-center text-[10px] ${i === active ? "text-ink" : "text-ink/35"}`}>
            {values.length > 6 ? m[0] : m}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Toast({ message }: { message: string | null }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center" aria-live="polite">
      <AnimatePresence>
        {message && (
          <motion.div
            key={message}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            className="rounded-full bg-ink px-4 py-2.5 text-sm text-white shadow-lg"
          >
            <span className="mr-2 text-blue">●</span>
            {message}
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
