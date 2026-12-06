"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useState, type PointerEvent } from "react";
import { bitsFor, type Expert } from "@/lib/expert";
import { Icon } from "./icons";
import { Logo } from "./logo";

type Props = {
  expert: Expert;
  /** "issued" shows the verified stamp; "draft" shows pending fields. */
  status?: "issued" | "draft";
  className?: string;
};

const spring = { stiffness: 220, damping: 22, mass: 0.6 };

export function IdCard({ expert, status = "issued", className = "" }: Props) {
  const [flipped, setFlipped] = useState(false);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, spring);
  const sy = useSpring(py, spring);

  const rotateY = useTransform(sx, [0, 1], [-14, 14]);
  const rotateX = useTransform(sy, [0, 1], [10, -10]);
  const glareX = useTransform(sx, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(sy, [0, 1], ["0%", "100%"]);
  const glare = useMotionTemplate`radial-gradient(420px circle at ${glareX} ${glareY}, rgba(255,255,255,0.28), transparent 45%)`;
  const sheenPos = useTransform(sx, [0, 1], ["0% 50%", "100% 50%"]);

  function onMove(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  }
  function onLeave() {
    px.set(0.5);
    py.set(0.5);
  }

  const bars = bitsFor(expert.id + expert.name, 56);
  const matrix = bitsFor(expert.name + expert.id + expert.field, 121);
  const draft = status === "draft";

  return (
    <div className={`[perspective:1400px] ${className}`}>
      <motion.div
        role="button"
        tabIndex={0}
        aria-label={`Terac Expert ID for ${expert.name || "new expert"}. Press to flip.`}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        whileHover={{ scale: 1.02 }}
        className="relative aspect-[1.586/1] w-full cursor-pointer select-none outline-none"
      >
        <motion.div
          className="absolute inset-0"
          style={{ transformStyle: "preserve-3d" }}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* FRONT */}
          <div className="absolute inset-0 overflow-hidden rounded-[18px] bg-blue text-white shadow-[0_30px_60px_-20px_rgba(10,6,247,0.55),0_8px_20px_-8px_rgba(17,17,17,0.35)] [backface-visibility:hidden]">
            {/* fine line texture */}
            <div
              className="absolute inset-0 opacity-[0.14]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(115deg, #fff 0 1px, transparent 1px 7px)",
              }}
            />
            {/* holographic sheen strip */}
            <motion.div
              className="absolute -right-10 top-0 h-full w-28 rotate-[8deg] opacity-60 mix-blend-screen"
              style={{
                backgroundImage:
                  "linear-gradient(90deg, transparent, #7cf3ff, #b18cff, #ffffff, #7cf3ff, transparent)",
                backgroundSize: "300% 100%",
                backgroundPosition: sheenPos,
              }}
            />
            <motion.div className="pointer-events-none absolute inset-0" style={{ background: glare }} />

            <div className="relative flex h-full flex-col justify-between p-[6%]">
              <div className="flex items-start justify-between">
                <Logo className="h-[clamp(22px,3vw,30px)] -ml-0.5" inverted />
                <span className="label rounded-full border border-white/40 px-2 py-0.5 text-[10px]">
                  {draft ? "Draft · Pending" : "Expert ID · Verified"}
                </span>
              </div>

              <div>
                <div className="label text-[10px] text-white/60">Name</div>
                <div className="display mt-1.5 truncate text-[clamp(24px,3.4vw,38px)]">
                  {expert.name || "Your name"}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3 font-mono text-[clamp(9px,1vw,12px)]">
                <Field k="ID" v={draft ? "TX-••••-••••" : expert.id} wide />
                <Field k="Field" v={expert.field || "Not set"} />
                <Field k="Tier" v={expert.tier} />
                <Field k="Since" v={expert.since} />
                <div className="col-span-3 flex h-6 items-end gap-[2px]">
                  {bars.map((b, i) => (
                    <span
                      key={i}
                      className="w-[2px] bg-white"
                      style={{ height: b ? "100%" : "55%", opacity: b ? 0.95 : 0.5 }}
                    />
                  ))}
                </div>
                <div className="flex items-end justify-end">
                  {!draft && (
                    <motion.span
                      initial={{ scale: 1.6, opacity: 0, rotate: -18 }}
                      animate={{ scale: 1, opacity: 1, rotate: -8 }}
                      transition={{ type: "spring", stiffness: 300, damping: 16, delay: 0.2 }}
                      aria-label="Verified"
                      className="grid size-11 place-items-center rounded-full border-2 border-white"
                    >
                      <Icon name="check" className="size-5" strokeWidth={2.5} />
                    </motion.span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* BACK */}
          <div className="absolute inset-0 overflow-hidden rounded-[18px] bg-white text-ink shadow-[0_30px_60px_-20px_rgba(17,17,17,0.35)] ring-1 ring-line [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <div className="h-[16%] bg-ink" />
            <div className="grid h-[84%] grid-cols-[1fr_auto] gap-[6%] p-[6%]">
              <div className="flex flex-col justify-between font-mono text-[clamp(9px,1vw,12px)]">
                <div className="space-y-1.5">
                  <Row k="Specialty" v={expert.specialty || "Not set"} />
                  <Row k="Experience" v={`${expert.years} yrs`} />
                  <Row k="Rate" v={`$${expert.rate}/hr`} />
                  <Row k="Availability" v={`${expert.hoursPerWeek} h/wk`} />
                </div>
                <p className="text-[9px] leading-snug text-muted">
                  This credential is issued by Terac and verifies identity and domain expertise. Scan to
                  confirm status.
                </p>
              </div>
              <div className="grid aspect-square h-full max-h-[118px] grid-cols-11 gap-[1.5px] self-center">
                {matrix.map((on, i) => (
                  <span key={i} className={on ? "bg-ink" : "bg-transparent"} />
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
      <p className="mt-4 text-center text-xs text-muted">Hover to tilt, click to flip</p>
    </div>
  );
}

function Field({ k, v, wide }: { k: string; v: string; wide?: boolean }) {
  return (
    <div className={wide ? "col-span-1 min-w-0" : "min-w-0"}>
      <div className="text-[0.8em] uppercase tracking-wider text-white/55">{k}</div>
      <div className="truncate">{v}</div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-line pb-1">
      <span className="uppercase tracking-wider text-muted">{k}</span>
      <span className="truncate">{v}</span>
    </div>
  );
}
