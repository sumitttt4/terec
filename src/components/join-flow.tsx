"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { FIELDS, idFor, tierFor, type Expert } from "@/lib/expert";
import { Dot, Icon } from "./icons";
import { IdCard } from "./id-card";

const STEPS = [
  { key: "identity", label: "Identity" },
  { key: "expertise", label: "Expertise" },
  { key: "verify", label: "Verify" },
  { key: "terms", label: "Rate & time" },
] as const;

type Verify = "idle" | "checking" | "done";

/** `initialName` arrives from the hero; the parent remounts this with a new key on each hero submit. */
export function JoinFlow({ initialName = "" }: { initialName?: string }) {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [issued, setIssued] = useState(false);
  const [verify, setVerify] = useState<Verify>("idle");
  const [form, setForm] = useState({
    name: initialName,
    email: "",
    field: "",
    specialty: "",
    years: 6,
    rate: 180,
    hoursPerWeek: 6,
    profile: "",
  });
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  const expert: Expert = useMemo(
    () => ({
      name: form.name,
      email: form.email,
      field: form.field,
      specialty: form.specialty,
      years: form.years,
      rate: form.rate,
      hoursPerWeek: form.hoursPerWeek,
      id: idFor(form.name + form.email || "terac"),
      since: "06.12.26",
      tier: tierFor(form.years),
    }),
    [form],
  );

  const valid = [
    form.name.trim().length > 1 && /^\S+@\S+\.\S+$/.test(form.email),
    !!form.field && form.specialty.trim().length > 1,
    verify === "done",
    true,
  ];

  // Arriving from the hero: name is filled, so put the caret in email without
  // fighting the smooth scroll (autoFocus would jump the page).
  useEffect(() => {
    if (initialName) document.getElementById("join-email")?.focus({ preventScroll: true });
  }, [initialName]);

  useEffect(() => {
    if (verify !== "checking") return;
    const t = setTimeout(() => setVerify("done"), 2200);
    return () => clearTimeout(t);
  }, [verify]);

  function go(next: number) {
    setDir(next > step ? 1 : -1);
    setStep(next);
  }
  function advance() {
    if (!valid[step]) return;
    if (step === STEPS.length - 1) setIssued(true);
    else go(step + 1);
  }

  return (
    <section id="join" className="scroll-mt-16 border-t border-line bg-white">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-6 py-24 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
        {/* left: form */}
        <div>
          <h2 className="display text-[clamp(44px,5vw,72px)]">
            Four steps.
            <br />
            <span className="text-muted">One credential.</span>
          </h2>

          {/* step rail */}
          <ol className="mt-10 grid grid-cols-4 gap-2" aria-label="Onboarding progress">
            {STEPS.map((s, i) => {
              const state = issued || i < step ? "done" : i === step ? "active" : "pending";
              return (
                <li key={s.key}>
                  <button
                    type="button"
                    disabled={issued || i > step}
                    onClick={() => go(i)}
                    className="group w-full text-left disabled:cursor-default"
                    aria-current={state === "active" ? "step" : undefined}
                  >
                    <div className="relative h-[3px] overflow-hidden rounded-full bg-line">
                      <motion.div
                        className="absolute inset-y-0 left-0 bg-blue"
                        initial={false}
                        animate={{ width: state === "pending" ? "0%" : "100%", opacity: state === "done" ? 0.35 : 1 }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <span className={`text-xs font-medium tabular-nums ${state === "active" ? "text-blue" : "text-muted"}`}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className={`text-sm ${state === "pending" ? "text-muted" : "text-ink"}`}>{s.label}</span>
                    </div>
                    <span
                      className={`mt-1 inline-flex items-center gap-1.5 text-xs ${
                        state === "active" ? "text-blue" : state === "done" ? "text-ink" : "text-muted"
                      }`}
                    >
                      {state === "done" ? <Icon name="check" className="size-3" strokeWidth={2.5} /> : <Dot filled={state === "active"} />}
                      {state === "done" ? "Done" : state === "active" ? "In progress" : "Up next"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <form
            className="relative mt-10 min-h-[340px]"
            onSubmit={(e) => {
              e.preventDefault();
              advance();
            }}
          >
            <AnimatePresence mode="wait" custom={dir} initial={false}>
              {issued ? (
                <motion.div
                  key="issued"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border border-line bg-cream p-8"
                >
                  <h3 className="display text-4xl">Welcome, {form.name.split(" ")[0]}.</h3>
                  <p className="mt-3 max-w-md text-muted">
                    Your Terac Expert ID <span className="font-mono text-ink">{expert.id}</span> is live. We&apos;ll
                    start matching you with {form.field.toLowerCase()} engagements within 24 hours.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                      href="/dashboard"
                      className="inline-flex items-center gap-2 rounded-full bg-blue px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-deep"
                    >
                      Open your dashboard <Icon name="arrowRight" className="size-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setIssued(false);
                        setVerify("idle");
                        go(0);
                      }}
                      className="rounded-full border border-line px-5 py-3 text-sm transition hover:border-ink"
                    >
                      Start over
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={step}
                  custom={dir}
                  variants={{
                    enter: (d: number) => ({ opacity: 0, x: 28 * d }),
                    center: { opacity: 1, x: 0 },
                    exit: (d: number) => ({ opacity: 0, x: -28 * d }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-6"
                >
                  {step === 0 && (
                    <>
                      <Input label="Full name" value={form.name} onChange={(v) => set("name", v)} placeholder="Ada Okafor" />
                      <Input label="Work email" type="email" value={form.email} onChange={(v) => set("email", v)} placeholder="ada@hospital.org" id="join-email" />
                    </>
                  )}

                  {step === 1 && (
                    <>
                      <div>
                        <Label>Primary field</Label>
                        <div className="mt-3 flex flex-wrap gap-2" role="radiogroup">
                          {FIELDS.map((f) => {
                            const on = form.field === f;
                            return (
                              <button
                                key={f}
                                type="button"
                                role="radio"
                                aria-checked={on}
                                onClick={() => set("field", f)}
                                className={`relative rounded-full border px-4 py-2 text-sm transition ${
                                  on ? "border-blue text-white" : "border-line hover:border-ink"
                                }`}
                              >
                                {on && (
                                  <motion.span layoutId="field-pill" className="absolute inset-0 rounded-full bg-blue" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
                                )}
                                <span className="relative">{f}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <Input label="Specialty" value={form.specialty} onChange={(v) => set("specialty", v)} placeholder="e.g. Interventional cardiology" />
                      <Range label="Years of experience" value={form.years} min={1} max={30} onChange={(v) => set("years", v)} format={(v) => `${v} yrs · ${tierFor(v)}`} />
                    </>
                  )}

                  {step === 2 && (
                    <>
                      <Input
                        label="Professional profile URL"
                        value={form.profile}
                        onChange={(v) => set("profile", v)}
                        placeholder="linkedin.com/in/… or orcid.org/…"
                      />
                      <div className="rounded-2xl border border-dashed border-ink/20 bg-cream p-6">
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <div className="text-sm font-medium">Credential check</div>
                            <div className="mt-1 text-sm text-muted">We confirm identity and match your profile to public records.</div>
                          </div>
                          <StatusTag state={verify} />
                        </div>
                        <div className="mt-5 h-1 overflow-hidden rounded-full bg-line">
                          <motion.div
                            className="h-full bg-blue"
                            initial={false}
                            animate={{ width: verify === "idle" ? "0%" : verify === "checking" ? "82%" : "100%" }}
                            transition={{ duration: verify === "checking" ? 2 : 0.3, ease: "easeOut" }}
                          />
                        </div>
                        <ul className="mt-4 space-y-1.5 font-mono text-xs">
                          {["Identity document", "Profile ownership", `${form.field || "Domain"} credential`].map((c, i) => (
                            <motion.li
                              key={c}
                              className="flex justify-between"
                              animate={{ opacity: verify === "idle" ? 0.4 : 1 }}
                              transition={{ delay: verify === "checking" ? i * 0.5 : 0 }}
                            >
                              <span>{c}</span>
                              <span className={verify === "done" ? "text-blue" : "text-muted"}>
                                {verify === "done" ? "PASS" : verify === "checking" ? "…" : "Queued"}
                              </span>
                            </motion.li>
                          ))}
                        </ul>
                        {verify === "idle" && (
                          <button
                            type="button"
                            disabled={form.profile.trim().length < 4}
                            onClick={() => setVerify("checking")}
                            className="mt-5 rounded-full bg-ink px-4 py-2 text-sm text-white transition hover:bg-blue disabled:opacity-30"
                          >
                            Run verification
                          </button>
                        )}
                      </div>
                    </>
                  )}

                  {step === 3 && (
                    <>
                      <Range label="Hourly rate" value={form.rate} min={60} max={600} step={10} onChange={(v) => set("rate", v)} format={(v) => `$${v}/hr`} />
                      <Range label="Availability" value={form.hoursPerWeek} min={1} max={40} onChange={(v) => set("hoursPerWeek", v)} format={(v) => `${v} h/wk`} />
                      <div className="rounded-2xl bg-cream p-5 font-mono text-xs">
                        <div className="flex justify-between">
                          <span className="text-muted">Estimated monthly</span>
                          <span className="text-blue">${(form.rate * form.hoursPerWeek * 4.3).toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
                        </div>
                      </div>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {!issued && (
              <div className="mt-10 flex items-center justify-between border-t border-line pt-6">
                <button
                  type="button"
                  onClick={() => go(Math.max(0, step - 1))}
                  className={`inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-ink ${step === 0 ? "invisible" : ""}`}
                >
                  <Icon name="arrowLeft" className="size-4" /> Back
                </button>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted">Step {step + 1} of 4</span>
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.97 }}
                    disabled={!valid[step]}
                    className="rounded-full bg-blue px-6 py-3 text-sm font-medium text-white transition hover:bg-blue-deep disabled:bg-ink/15 disabled:text-ink/40"
                  >
                    {step === STEPS.length - 1 ? "Issue my ID" : "Continue"}
                  </motion.button>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* right: live preview */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-line bg-cream p-8 sm:p-12">
            <div className="mb-8 flex items-center justify-between">
              <span className="text-sm font-medium">Live preview</span>
              <span className={`inline-flex items-center gap-1.5 text-sm ${issued ? "text-blue" : "text-muted"}`}>
                <Dot filled={issued} />
                {issued ? "Issued" : "Draft"}
              </span>
            </div>
            <IdCard expert={expert} status={issued ? "issued" : "draft"} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <span className="text-sm font-medium">{children}</span>;
}

function Input({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  autoFocus,
  id,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  autoFocus?: boolean;
  id?: string;
}) {
  return (
    <label className="block">
      <Label>{label}</Label>
      <input
        type={type}
        value={value}
        autoFocus={autoFocus}
        id={id}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-xl border border-line bg-white px-4 py-3.5 text-[15px] outline-none transition hover:border-ink/30 focus:border-blue focus:ring-4 focus:ring-blue/10"
      />
    </label>
  );
}

function Range({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  format,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  format: (v: number) => string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="block">
      <div className="flex items-baseline justify-between">
        <Label>{label}</Label>
        <span className="font-mono text-sm text-blue">{format(value)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-4 h-1 w-full cursor-pointer appearance-none rounded-full accent-blue [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-blue [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_rgba(17,17,17,0.15)]"
        style={{ background: `linear-gradient(to right, #0A06F7 ${pct}%, rgba(17,17,17,0.1) ${pct}%)` }}
      />
    </label>
  );
}

function StatusTag({ state }: { state: Verify }) {
  const map = {
    idle: { t: "Not started", c: "text-muted border-line" },
    checking: { t: "Checking", c: "text-blue border-blue/40" },
    done: { t: "Verified", c: "text-white bg-blue border-blue" },
  }[state];
  return <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium ${map.c}`}>{map.t}</span>;
}
