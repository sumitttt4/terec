"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { IdCard } from "@/components/id-card";
import { CREDENTIALS, type Credential } from "@/lib/dashboard-data";
import { DEFAULT_EXPERT, type Expert } from "@/lib/expert";
import { Dot, Icon } from "@/components/icons";
import { PageHead, Panel, PanelTitle, Switch, Tag } from "./ui";

/** Lives in the dashboard shell so edits (saved or not) survive tab switches. */
export type ProfileState = {
  saved: Expert;
  draft: Expert;
  bio: string;
  topics: string[];
  savedBio: string;
  savedTopics: string[];
  open: boolean;
  digest: boolean;
  creds: Credential[];
};

const BIO = "Interventional cardiologist, 12 years in practice. Interested in clinical AI safety and guideline-grounded evaluation.";
const TOPICS = ["Cardiology", "Heart failure", "ECG", "Clinical AI safety"];

export const INITIAL_PROFILE: ProfileState = {
  saved: DEFAULT_EXPERT,
  draft: DEFAULT_EXPERT,
  bio: BIO,
  topics: TOPICS,
  savedBio: BIO,
  savedTopics: TOPICS,
  open: true,
  digest: true,
  creds: CREDENTIALS,
};

type Props = {
  state: ProfileState;
  update: (patch: Partial<ProfileState> | ((s: ProfileState) => Partial<ProfileState>)) => void;
  notify: (m: string) => void;
};

export function Profile({ state, update, notify }: Props) {
  const { saved, draft, bio, topics, open, digest, creds } = state;
  const [topic, setTopic] = useState("");
  const setBio = (b: string) => update({ bio: b });
  const setTopics = (t: string[]) => update({ topics: t });
  const setOpen = (v: boolean) => update({ open: v });
  const setDigest = (v: boolean) => update({ digest: v });
  const setCreds = (c: Credential[]) => update({ creds: c });

  const dirty = JSON.stringify(saved) !== JSON.stringify(draft) || bio !== state.savedBio || topics.join("|") !== state.savedTopics.join("|");
  const set = <K extends keyof Expert>(k: K, v: Expert[K]) => update((s) => ({ draft: { ...s.draft, [k]: v } }));

  function addTopic() {
    const t = topic.trim();
    if (t && !topics.includes(t) && topics.length < 8) setTopics([...topics, t]);
    setTopic("");
  }

  return (
    <>
      <PageHead title="Profile & ID" aside={<p className="max-w-sm text-sm text-muted">Edits preview on your card as you type. Clients see them after you save.</p>} />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-6">
          <Panel className="bg-cream p-8">
            <IdCard expert={draft} />
          </Panel>

          <Panel className="divide-y divide-line">
            <Row title="Open to invitations" hint={open ? "You appear in matching for new briefs." : "Paused. Active engagements continue."}>
              <Switch
                on={open}
                label="Open to invitations"
                onChange={(v) => {
                  setOpen(v);
                  notify(v ? "You're open to new invitations" : "Invitations paused");
                }}
              />
            </Row>
            <Row title="Weekly digest" hint="A Monday summary of earnings and new matches.">
              <Switch on={digest} label="Weekly digest" onChange={setDigest} />
            </Row>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel>
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <PanelTitle>Public profile</PanelTitle>
              <AnimatePresence>
                {dirty && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-1.5 text-sm text-blue">
                    <Dot /> Unsaved changes
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
            <div className="grid gap-5 p-5 sm:grid-cols-2">
              <Field label="Display name">
                <input value={draft.name} onChange={(e) => set("name", e.target.value)} className={inputCls} />
              </Field>
              <Field label="Specialty">
                <input value={draft.specialty} onChange={(e) => set("specialty", e.target.value)} className={inputCls} />
              </Field>
              <Field label={`Hourly rate · $${draft.rate}`}>
                <input type="range" min={60} max={600} step={10} value={draft.rate} onChange={(e) => set("rate", Number(e.target.value))} className="mt-3 w-full accent-blue" />
              </Field>
              <Field label={`Availability · ${draft.hoursPerWeek} h/wk`}>
                <input type="range" min={1} max={40} value={draft.hoursPerWeek} onChange={(e) => set("hoursPerWeek", Number(e.target.value))} className="mt-3 w-full accent-blue" />
              </Field>
              <Field label="Bio" wide>
                <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} maxLength={280} className={`${inputCls} resize-none`} />
                <div className={`mt-1 text-right text-xs tabular-nums ${bio.length > 260 ? "text-blue" : "text-muted"}`}>{bio.length} / 280</div>
              </Field>
              <Field label="Topics" wide group>
                <div className="mt-2 flex flex-wrap gap-2">
                  <AnimatePresence initial={false}>
                    {topics.map((t) => (
                      <motion.span
                        key={t}
                        layout
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-cream py-1 pr-1.5 pl-3 text-sm ring-1 ring-line"
                      >
                        {t}
                        <button aria-label={`Remove ${t}`} onClick={() => setTopics(topics.filter((x) => x !== t))} className="grid size-5 place-items-center rounded-full text-muted transition hover:bg-ink hover:text-white">
                          <Icon name="x" className="size-3" strokeWidth={2} />
                        </button>
                      </motion.span>
                    ))}
                  </AnimatePresence>
                  <input
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTopic();
                      }
                    }}
                    placeholder={topics.length >= 8 ? "Up to 8 topics" : "Add a topic, press Enter"}
                    disabled={topics.length >= 8}
                    className="min-w-[140px] flex-1 rounded-md bg-transparent px-2 py-1 text-sm outline-none focus-visible:outline-none focus:bg-cream"
                  />
                </div>
              </Field>
            </div>
            <div className="flex justify-end gap-2 border-t border-line p-4">
              <button disabled={!dirty} onClick={() => update((s) => ({ draft: s.saved, bio: s.savedBio, topics: s.savedTopics }))} className="rounded-full px-4 py-2 text-sm text-muted transition hover:text-ink disabled:pointer-events-none disabled:opacity-40">
                Reset
              </button>
              <button
                disabled={!dirty}
                onClick={() => {
                  update((s) => ({ saved: s.draft, savedBio: s.bio, savedTopics: s.topics }));
                  notify("Profile saved. Your card is updated.");
                }}
                className="rounded-full bg-blue px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-deep disabled:bg-ink/10 disabled:text-muted"
              >
                Save changes
              </button>
            </div>
          </Panel>

          <Panel className="overflow-hidden">
            <div className="border-b border-line px-5 py-3">
              <PanelTitle detail={`${creds.filter((c) => c.status === "Verified").length} of ${creds.length} verified`}>Credentials</PanelTitle>
            </div>
            <ul>
              {creds.map((c) => (
                <li key={c.name} className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3.5 last:border-b-0">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium">{c.name}</div>
                    <div className="text-sm text-muted">
                      {c.issuer} · <span className="tabular-nums">{c.expires === "—" ? "No expiry" : `Expires ${c.expires}`}</span>
                    </div>
                  </div>
                  {c.status === "Expiring" ? (
                    <button
                      onClick={() => {
                        setCreds(creds.map((x) => (x.name === c.name ? { ...x, status: "In review" } : x)));
                        notify("Renewal submitted. We'll review it within 2 business days.");
                      }}
                      className="inline-flex items-center gap-2 rounded-lg bg-ink px-3 py-1.5 text-sm font-medium text-white transition hover:bg-blue"
                    >
                      Renew
                    </button>
                  ) : (
                    <Tag tone={c.status === "Verified" ? "blue" : "ink"}>
                      {c.status === "Verified" ? <Icon name="check" className="size-3" strokeWidth={2.5} /> : <Dot filled={false} />}
                      {c.status}
                    </Tag>
                  )}
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}

const inputCls =
  "mt-2 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] outline-none transition hover:border-ink/30 focus:border-blue focus:ring-4 focus:ring-blue/10";

function Field({ label, children, wide, group }: { label: string; children: React.ReactNode; wide?: boolean; group?: boolean }) {
  const cls = `block ${wide ? "sm:col-span-2" : ""}`;
  const head = <span className="text-sm font-medium">{label}</span>;
  // A group with several controls must not be a <label>: clicks would hit its first button.
  return group ? (
    <div role="group" aria-label={label} className={cls}>
      {head}
      {children}
    </div>
  ) : (
    <label className={cls}>
      {head}
      {children}
    </label>
  );
}

function Row({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 p-5">
      <div>
        <div className="text-sm font-medium">{title}</div>
        <div className="text-sm text-muted">{hint}</div>
      </div>
      {children}
    </div>
  );
}
