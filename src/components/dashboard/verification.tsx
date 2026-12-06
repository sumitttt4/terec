"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Dot, Icon } from "@/components/icons";
import type { Credential } from "@/lib/dashboard-data";
import { PageHead, Panel, PanelTitle, Tag } from "./ui";

const TYPES = ["Licence", "Degree", "Board certification", "Employment letter"] as const;
const CHECKS = ["Reading the document", "Matching name to your ID", "Confirming with the issuer", "Checking expiry and status"];

type Phase = "idle" | "checking";

type Props = {
  creds: Credential[];
  setCreds: (c: Credential[]) => void;
  notify: (m: string) => void;
};

export function Verification({ creds, setCreds, notify }: Props) {
  const [type, setType] = useState<(typeof TYPES)[number]>("Licence");
  const [file, setFile] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [step, setStep] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const done = phase === "checking" && step >= CHECKS.length;
  const verified = creds.filter((c) => c.status === "Verified").length;

  useEffect(() => {
    if (phase !== "checking" || step >= CHECKS.length) return;
    const t = setTimeout(() => setStep((s) => s + 1), 750);
    return () => clearTimeout(t);
  }, [phase, step]);

  function start() {
    if (!file) return;
    setStep(0);
    setPhase("checking");
  }

  function finish() {
    const name = `${type} · ${file!.replace(/\.[a-z]+$/i, "")}`;
    setCreds([...creds, { name, issuer: "Submitted today", status: "In review", expires: "" }]);
    notify("Sent for final review. Most checks finish within 2 business days.");
    setFile(null);
    setPhase("idle");
    setStep(0);
  }

  return (
    <>
      <PageHead title="Verification" aside={<p className="max-w-sm text-sm text-muted">Your Expert ID shows only what is verified. Add a credential to unlock briefs in new fields.</p>} />

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Panel className="overflow-hidden">
          <div className="border-b border-line px-5 py-3">
            <PanelTitle>Add a credential</PanelTitle>
          </div>
          <div className="space-y-5 p-5">
            <div role="group" aria-label="Document type" className="flex flex-wrap gap-1.5">
              {TYPES.map((t) => (
                <button key={t} disabled={phase !== "idle"} onClick={() => setType(t)} aria-pressed={type === t} className={`rounded-full border px-3.5 py-1.5 text-sm transition ${type === t ? "border-ink bg-ink text-white" : "border-line text-muted hover:border-ink/30 hover:text-ink disabled:opacity-40"}`}>
                  {t}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {phase === "idle" ? (
                <motion.div key="drop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <button
                    type="button"
                    onClick={() => input.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setOver(true);
                    }}
                    onDragLeave={() => setOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setOver(false);
                      const f = e.dataTransfer.files[0];
                      if (f) setFile(f.name);
                    }}
                    className={`flex w-full flex-col items-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${over ? "border-blue bg-blue/5" : file ? "border-blue/40 bg-blue/[0.03]" : "border-ink/15 hover:border-ink/30 hover:bg-cream/60"}`}
                  >
                    <span className={`grid size-12 place-items-center rounded-full ${file ? "bg-blue text-white" : "bg-cream text-ink"}`}>
                      <Icon name={file ? "file" : "upload"} className="size-5" />
                    </span>
                    {file ? (
                      <>
                        <span className="mt-3 text-sm font-medium">{file}</span>
                        <span className="mt-1 text-sm text-muted">Click to choose a different file</span>
                      </>
                    ) : (
                      <>
                        <span className="mt-3 text-sm font-medium">Drop your {type.toLowerCase()} here, or click to browse</span>
                        <span className="mt-1 text-sm text-muted">PDF, JPG or PNG up to 10 MB. Scans and phone photos both work.</span>
                      </>
                    )}
                  </button>
                  <input ref={input} type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0].name)} />
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <button type="button" onClick={() => setFile(`${type.toLowerCase().replace(/\s+/g, "-")}-scan.pdf`)} className="text-sm text-blue underline-offset-4 hover:underline">
                      Use a sample file
                    </button>
                    <button disabled={!file} onClick={start} className="rounded-full bg-blue px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-deep disabled:bg-ink/10 disabled:text-muted">
                      Run checks
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="run" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-2xl bg-cream p-5">
                  <div className="flex items-center gap-3">
                    <Icon name="file" className="size-5 text-blue" />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{file}</span>
                    <span className="text-sm tabular-nums text-muted">{Math.min(step, CHECKS.length)} of {CHECKS.length}</span>
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink/[0.07]">
                    <motion.div className="h-full rounded-full bg-blue" animate={{ width: `${(Math.min(step, CHECKS.length) / CHECKS.length) * 100}%` }} transition={{ duration: 0.4 }} />
                  </div>
                  <ul className="mt-4 space-y-2.5">
                    {CHECKS.map((c, i) => {
                      const done = i < step;
                      const now = i === step && phase === "checking";
                      return (
                        <li key={c} className={`flex items-center gap-3 text-sm ${done || now ? "" : "text-muted"}`}>
                          <span className={`grid size-5 place-items-center rounded-full ${done ? "bg-blue text-white" : now ? "ring-2 ring-blue" : "ring-1 ring-ink/20"}`}>
                            {done ? <Icon name="check" className="size-3" strokeWidth={2.75} /> : now ? <motion.span className="size-1.5 rounded-full bg-blue" animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 0.8, repeat: Infinity }} /> : null}
                          </span>
                          {c}
                        </li>
                      );
                    })}
                  </ul>
                  <AnimatePresence>
                    {done && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="overflow-hidden">
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                          <p className="text-sm">Automatic checks passed. A reviewer confirms the last step.</p>
                          <button onClick={finish} className="rounded-full bg-ink px-4 py-2 text-sm text-white transition hover:bg-blue">
                            Submit for review
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel className="p-5">
            <PanelTitle detail={`${verified} of ${creds.length}`}>Verification strength</PanelTitle>
            <div className="mt-4 flex gap-1.5">
              {creds.map((c, i) => (
                <motion.span key={c.name} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: i * 0.05 }} className={`h-2 flex-1 origin-left rounded-full ${c.status === "Verified" ? "bg-blue" : c.status === "In review" ? "bg-blue/30" : "bg-ink"}`} />
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-blue" /> Verified</span>
              <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-blue/30" /> In review</span>
              <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-ink" /> Needs renewal</span>
            </div>
          </Panel>

          <Panel className="overflow-hidden">
            <div className="border-b border-line px-5 py-3">
              <PanelTitle>On file</PanelTitle>
            </div>
            <ul>
              <AnimatePresence initial={false}>
                {creds.map((c) => (
                  <motion.li key={c.name} layout initial={{ opacity: 0, backgroundColor: "rgba(10,6,247,0.08)" }} animate={{ opacity: 1, backgroundColor: "rgba(10,6,247,0)" }} transition={{ duration: 1 }} className="flex items-center gap-3 border-b border-line px-5 py-3.5 last:border-b-0">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{c.name}</div>
                      <div className="text-sm text-muted">
                        {c.issuer} · <span className="tabular-nums">{c.expires ? `Expires ${c.expires}` : "No expiry"}</span>
                      </div>
                    </div>
                    {c.status === "Expiring" ? (
                      <Tag tone="warn">Renew</Tag>
                    ) : (
                      <Tag tone={c.status === "Verified" ? "blue" : "ink"}>
                        {c.status === "Verified" ? <Icon name="check" className="size-3" strokeWidth={2.5} /> : <Dot filled={false} />}
                        {c.status}
                      </Tag>
                    )}
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
