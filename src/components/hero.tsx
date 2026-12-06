"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { DEFAULT_EXPERT, idFor } from "@/lib/expert";
import { Icon } from "./icons";
import { IdCard } from "./id-card";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Persuade: the opening carries the working action. Typing a name mints a
 * preview card on the spot; submitting hands the name to the join flow.
 */
export function Hero({ onStart }: { onStart: (name: string) => void }) {
  const [name, setName] = useState("");
  const typed = name.trim();
  const expert = typed ? { ...DEFAULT_EXPERT, name: typed, id: idFor(typed) } : DEFAULT_EXPERT;

  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="relative mx-auto grid max-w-[1240px] items-center gap-14 px-6 pt-20 pb-20 lg:grid-cols-[1.1fr_1fr] lg:pt-28 lg:pb-28">
        <div>
          <h1 className="display text-[clamp(56px,7.6vw,104px)]">
            {["Expertise,", "verified."].map((w, i) => (
              <span key={w} className="block overflow-hidden pb-[0.06em]">
                <motion.span
                  className={`block ${i === 1 ? "text-blue" : ""}`}
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, ease, delay: 0.05 + i * 0.08 }}
                >
                  {w}
                </motion.span>
              </span>
            ))}
          </h1>

          <p className="mt-6 max-w-[30rem] text-lg leading-relaxed text-muted">
            Terac is the network for verified experts. Prove what you know once, then get matched with research teams
            and AI labs who pay for it.
          </p>

          <form
            className="mt-9 max-w-[30rem]"
            onSubmit={(e) => {
              e.preventDefault();
              onStart(typed);
            }}
          >
            <label htmlFor="hero-name" className="text-sm font-medium">
              Start with your name
            </label>
            <div className="mt-2 flex items-center gap-2 rounded-full border border-line bg-white p-1.5 pl-5 transition focus-within:border-blue focus-within:ring-4 focus-within:ring-blue/10">
              <input
                id="hero-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ada Okafor"
                autoComplete="name"
                maxLength={40}
                className="w-full min-w-0 bg-transparent text-base outline-none"
              />
              <button className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-blue px-5 py-3 text-[15px] font-medium text-white transition hover:bg-blue-deep active:scale-[0.98]">
                Get your Expert ID
                <Icon name="arrowRight" className="size-4 transition group-hover:translate-x-0.5" />
              </button>
            </div>
            <p className="mt-3 text-sm text-muted">
              Free to join. Takes about four minutes.{" "}
              <a href="/dashboard" className="text-ink underline decoration-ink/25 hover:decoration-ink">
                Preview the dashboard
              </a>
            </p>
          </form>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 32, rotate: -4 }}
          animate={{ opacity: 1, y: 0, rotate: -2 }}
          transition={{ duration: 1.1, ease, delay: 0.15 }}
          className="mx-auto w-full max-w-[480px]"
        >
          <IdCard expert={expert} status={typed ? "draft" : "issued"} />
        </motion.div>
      </div>
    </section>
  );
}
