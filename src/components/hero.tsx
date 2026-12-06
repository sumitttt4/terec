"use client";

import { motion } from "framer-motion";
import { DEFAULT_EXPERT } from "@/lib/expert";
import { IdCard } from "./id-card";

const ease = [0.16, 1, 0.3, 1] as const;

const STATS = [
  ["12,480", "Verified experts"],
  ["140+", "Fields covered"],
  ["$38.2M", "Paid to experts"],
  ["< 24h", "Median first match"],
];

export function Hero() {
  const words = ["Expertise,", "verified."];
  return (
    <section className="relative overflow-hidden">
      <div className="dotgrid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_70%_40%,black,transparent_70%)]" />
      <div className="relative mx-auto grid max-w-[1240px] items-center gap-14 px-6 pt-20 pb-16 lg:grid-cols-[1.15fr_1fr] lg:pt-28">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5"
          >
            <span className="size-1.5 rounded-full bg-blue" />
            <span className="label text-ink/70">Now issuing · Terac Expert ID</span>
          </motion.div>

          <h1 className="display mt-7 text-[clamp(60px,8vw,120px)]">
            {words.map((w, i) => (
              <span key={w} className="block overflow-hidden pb-[0.04em]">
                <motion.span
                  className={`block ${i === 1 ? "text-blue" : ""}`}
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, ease, delay: 0.1 + i * 0.1 }}
                >
                  {w}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.35 }}
            className="mt-7 max-w-[30rem] text-lg leading-relaxed text-muted"
          >
            Terac is the network for verified experts. Prove what you know once, then get matched with
            research teams and AI labs who pay for it.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.45 }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <a
              href="#join"
              className="group inline-flex items-center gap-2 rounded-full bg-blue px-6 py-3.5 text-[15px] font-medium text-white transition hover:bg-blue-deep"
            >
              Get your Expert ID
              <span className="transition group-hover:translate-x-0.5">→</span>
            </a>
            <a
              href="/dashboard"
              className="rounded-full border border-line bg-white px-6 py-3.5 text-[15px] transition hover:border-ink"
            >
              See the dashboard
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40, rotate: -4 }}
          animate={{ opacity: 1, y: 0, rotate: -2 }}
          transition={{ duration: 1.1, ease, delay: 0.25 }}
          className="mx-auto w-full max-w-[480px]"
        >
          <IdCard expert={DEFAULT_EXPERT} />
        </motion.div>
      </div>

      <div className="relative border-t border-line bg-white/60">
        <dl className="mx-auto grid max-w-[1240px] grid-cols-2 md:grid-cols-4">
          {STATS.map(([v, k], i) => (
            <motion.div
              key={k}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 + i * 0.08 }}
              className={`px-6 py-7 ${i > 0 ? "md:border-l md:border-line" : ""} ${i % 2 ? "border-l border-line md:border-l" : ""}`}
            >
              <dt className="label text-muted">{k}</dt>
              <dd className="mt-2 font-mono text-2xl tracking-tight">{v}</dd>
            </motion.div>
          ))}
        </dl>
      </div>
    </section>
  );
}
