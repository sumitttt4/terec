"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Icon } from "@/components/icons";
import { PageHead, Panel, PanelTitle, Switch } from "./ui";

type Account = { name: string; email: string; timezone: string; currency: string };
type Session = { id: string; device: string; place: string; when: string; current?: boolean };

export type SettingsState = {
  account: Account;
  savedAccount: Account;
  payout: "bank" | "wise" | "paypal";
  notify: Record<string, { email: boolean; push: boolean }>;
  twoFactor: boolean;
  sessions: Session[];
};

export const INITIAL_SETTINGS: SettingsState = {
  account: { name: "Ada Okafor", email: "ada@example.com", timezone: "Europe/London", currency: "USD" },
  savedAccount: { name: "Ada Okafor", email: "ada@example.com", timezone: "Europe/London", currency: "USD" },
  payout: "bank",
  notify: {
    "New invitations": { email: true, push: true },
    "Client messages": { email: false, push: true },
    Payouts: { email: true, push: false },
    "Credential reminders": { email: true, push: true },
  },
  twoFactor: true,
  sessions: [
    { id: "s1", device: "Chrome on macOS", place: "London", when: "Active now", current: true },
    { id: "s2", device: "Terac app on iPhone", place: "London", when: "2 hours ago" },
    { id: "s3", device: "Safari on iPad", place: "Lagos", when: "Nov 28" },
  ],
};

const SECTIONS = [
  ["account", "Account"],
  ["payouts", "Payouts"],
  ["notifications", "Notifications"],
  ["security", "Security"],
] as const;

const PAYOUTS = [
  ["bank", "Bank transfer", "Checking ending 4821 · 1 to 2 business days"],
  ["wise", "Wise", "Local currency · usually same day"],
  ["paypal", "PayPal", "ada@example.com · instant, 1% fee"],
] as const;

type Props = {
  state: SettingsState;
  update: (p: Partial<SettingsState> | ((s: SettingsState) => Partial<SettingsState>)) => void;
  notify: (m: string) => void;
};

export function Settings({ state, update, notify }: Props) {
  const { account, savedAccount } = state;
  const dirty = JSON.stringify(account) !== JSON.stringify(savedAccount);
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(account.email);
  const set = (k: keyof Account, v: string) => update((s) => ({ account: { ...s.account, [k]: v } }));

  return (
    <>
      <PageHead title="Settings" />
      <div className="grid gap-8 lg:grid-cols-[180px_1fr]">
        <nav className="hidden space-y-0.5 lg:sticky lg:top-24 lg:block lg:self-start" aria-label="Settings sections">
          {SECTIONS.map(([id, label]) => (
            <a key={id} href={`#settings-${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(`settings-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); }} className="block rounded-lg px-3 py-2 text-sm text-muted transition hover:bg-white hover:text-ink">
              {label}
            </a>
          ))}
        </nav>

        <div className="space-y-6">
          <Panel className="overflow-hidden">
            <div id="settings-account" className="scroll-mt-24 border-b border-line px-5 py-3">
              <PanelTitle>Account</PanelTitle>
            </div>
            <div className="grid gap-5 p-5 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium">Legal name</span>
                <input value={account.name} onChange={(e) => set("name", e.target.value)} className={inputCls} />
                <span className="mt-1.5 block text-xs text-muted">Must match your government ID.</span>
              </label>
              <label className="block">
                <span className="text-sm font-medium">Email</span>
                <input type="email" value={account.email} onChange={(e) => set("email", e.target.value)} aria-invalid={!emailOk} className={`${inputCls} ${emailOk ? "" : "border-ink"}`} />
                <span className="mt-1.5 block text-xs text-muted">{emailOk ? "Used for invitations and receipts." : "Enter a full email address, like name@domain.com."}</span>
              </label>
              <label className="block">
                <span className="text-sm font-medium">Time zone</span>
                <select value={account.timezone} onChange={(e) => set("timezone", e.target.value)} className={inputCls}>
                  {["Europe/London", "Africa/Lagos", "Asia/Kolkata", "America/New_York", "Asia/Singapore"].map((z) => (
                    <option key={z}>{z}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-sm font-medium">Payout currency</span>
                <select value={account.currency} onChange={(e) => set("currency", e.target.value)} className={inputCls}>
                  {["USD", "GBP", "EUR", "INR", "NGN"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
            </div>
            <AnimatePresence initial={false}>
              {dirty && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="flex items-center justify-between gap-3 border-t border-line bg-cream/60 px-5 py-3">
                    <span className="text-sm text-muted">You have unsaved changes.</span>
                    <div className="flex gap-2">
                      <button onClick={() => update((s) => ({ account: s.savedAccount }))} className="rounded-full px-4 py-2 text-sm text-muted transition hover:text-ink">
                        Discard
                      </button>
                      <button
                        disabled={!emailOk}
                        onClick={() => {
                          update((s) => ({ savedAccount: s.account }));
                          notify("Account details saved");
                        }}
                        className="rounded-full bg-blue px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-deep disabled:bg-ink/10 disabled:text-muted"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Panel>

          <Panel className="overflow-hidden">
            <div id="settings-payouts" className="scroll-mt-24 border-b border-line px-5 py-3">
              <PanelTitle>Payout method</PanelTitle>
            </div>
            <div role="radiogroup" aria-label="Payout method" className="space-y-2 p-5">
              {PAYOUTS.map(([id, label, hint]) => {
                const on = state.payout === id;
                return (
                  <button
                    key={id}
                    role="radio"
                    aria-checked={on}
                    onClick={() => {
                      if (on) return;
                      update({ payout: id });
                      notify(`Payouts now go to ${label}`);
                    }}
                    className={`flex w-full items-center gap-4 rounded-xl border px-4 py-3.5 text-left transition ${on ? "border-blue bg-blue/[0.04]" : "border-line hover:border-ink/30"}`}
                  >
                    <span className={`grid size-5 shrink-0 place-items-center rounded-full border-2 transition ${on ? "border-blue" : "border-ink/25"}`}>
                      {on && <motion.span layoutId="payout-dot" className="size-2.5 rounded-full bg-blue" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{label}</span>
                      <span className="block text-sm text-muted">{hint}</span>
                    </span>
                  </button>
                );
              })}
              <p className="pt-2 text-sm text-muted">Tax form W-8BEN on file, valid until Dec 2028.</p>
            </div>
          </Panel>

          <Panel className="overflow-hidden">
            <div id="settings-notifications" className="scroll-mt-24 grid grid-cols-[1fr_64px_64px] items-center border-b border-line px-5 py-3">
              <PanelTitle>Notifications</PanelTitle>
              <span className="text-center text-xs font-medium text-muted">Email</span>
              <span className="text-center text-xs font-medium text-muted">Push</span>
            </div>
            <ul>
              {Object.entries(state.notify).map(([k, v]) => (
                <li key={k} className="grid grid-cols-[1fr_64px_64px] items-center border-b border-line px-5 py-3.5 last:border-b-0">
                  <span className="text-sm">{k}</span>
                  {(["email", "push"] as const).map((ch) => (
                    <span key={ch} className="flex justify-center">
                      <Switch on={v[ch]} label={`${k} by ${ch}`} onChange={(on) => update((s) => ({ notify: { ...s.notify, [k]: { ...s.notify[k], [ch]: on } } }))} />
                    </span>
                  ))}
                </li>
              ))}
            </ul>
          </Panel>

          <Panel className="overflow-hidden">
            <div id="settings-security" className="scroll-mt-24 border-b border-line px-5 py-3">
              <PanelTitle>Security</PanelTitle>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-line p-5">
              <div className="flex items-start gap-3">
                <Icon name="lock" className="mt-0.5 size-5 text-muted" />
                <div>
                  <div className="text-sm font-medium">Two-step sign-in</div>
                  <div className="text-sm text-muted">{state.twoFactor ? "On. We ask for a code from your authenticator app." : "Off. Clients see a verified badge only when this is on."}</div>
                </div>
              </div>
              <Switch
                on={state.twoFactor}
                label="Two-step sign-in"
                onChange={(v) => {
                  update({ twoFactor: v });
                  notify(v ? "Two-step sign-in turned on" : "Two-step sign-in turned off");
                }}
              />
            </div>
            <div className="px-5 pt-4 pb-1 text-sm font-medium">Signed-in devices</div>
            <ul className="px-2 pb-2">
              <AnimatePresence initial={false}>
                {state.sessions.map((s) => (
                  <motion.li key={s.id} layout exit={{ opacity: 0, height: 0 }} className="flex items-center gap-3 overflow-hidden rounded-lg px-3 py-3">
                    <Icon name={s.device.includes("iPhone") ? "phone" : "globe"} className="size-5 text-muted" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm">{s.device}</div>
                      <div className="text-sm text-muted">
                        {s.place} · {s.when}
                      </div>
                    </div>
                    {s.current ? (
                      <span className="text-sm text-blue">This device</span>
                    ) : (
                      <button
                        onClick={() => {
                          update((st) => ({ sessions: st.sessions.filter((x) => x.id !== s.id) }));
                          notify(`Signed out of ${s.device}`);
                        }}
                        className="rounded-lg border border-line px-3 py-1.5 text-sm transition hover:border-ink"
                      >
                        Sign out
                      </button>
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

const inputCls =
  "mt-2 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] outline-none transition hover:border-ink/30 focus:border-blue focus:ring-4 focus:ring-blue/10";
