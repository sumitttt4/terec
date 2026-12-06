"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { PageHead, Panel } from "./ui";

type Msg = { id: number; from: "me" | "them"; text: string; time: string; file?: string };
type Thread = { id: string; client: string; person: string; ref: string; unread: number; messages: Msg[] };

export type MessagesState = { threads: Thread[]; active: string };

export const INITIAL_MESSAGES: MessagesState = {
  active: "t1",
  threads: [
    {
      id: "t1",
      client: "Clinical AI lab",
      person: "Maya, research lead",
      ref: "ENG-2291",
      unread: 2,
      messages: [
        { id: 1, from: "them", text: "Thanks for accepting. The rubric draft is attached. Could you start with the heart failure set?", time: "09:12", file: "rubric-v3.pdf" },
        { id: 2, from: "me", text: "Got it. I'll grade the first 40 today and flag anything that conflicts with current guidelines.", time: "09:20" },
        { id: 3, from: "them", text: "Perfect. One question: should we treat outdated dosing as unsafe or just inaccurate?", time: "10:41" },
        { id: 4, from: "them", text: "We lean towards unsafe, but want your view.", time: "10:42" },
      ],
    },
    {
      id: "t2",
      client: "Health research group",
      person: "Jonas, PI",
      ref: "ENG-2261",
      unread: 0,
      messages: [
        { id: 1, from: "them", text: "Milestone 2 looks great. Rated you 4.9.", time: "Yesterday" },
        { id: 2, from: "me", text: "Thank you. Milestone 3 lands Friday.", time: "Yesterday" },
      ],
    },
    {
      id: "t3",
      client: "Digital health team",
      person: "Ines, product",
      ref: "ENG-2310",
      unread: 1,
      messages: [{ id: 1, from: "them", text: "Are you open to a short call before you accept? 15 minutes is enough.", time: "Dec 04" }],
    },
  ],
};

const REPLIES = ["Thanks, that helps a lot.", "Makes sense. We'll update the rubric.", "Great, talk soon.", "Noted. I'll share this with the team."];

type Props = {
  state: MessagesState;
  update: (p: Partial<MessagesState> | ((s: MessagesState) => Partial<MessagesState>)) => void;
  query: string;
};

export function Messages({ state, update, query }: Props) {
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState<string | null>(null);
  const pane = useRef<HTMLDivElement>(null);
  const shown = state.threads.filter((t) => !query || `${t.client} ${t.person} ${t.ref}`.toLowerCase().includes(query.toLowerCase()));
  const t = state.threads.find((x) => x.id === state.active) ?? state.threads[0];

  // Opening the tab reads the active thread.
  useEffect(() => {
    update((s) => ({ threads: s.threads.map((x) => (x.id === s.active ? { ...x, unread: 0 } : x)) }));
  }, [update]);

  useEffect(() => {
    pane.current?.scrollTo({ top: pane.current.scrollHeight, behavior: "smooth" });
  }, [t.messages.length, typing]);

  function select(id: string) {
    update((s) => ({ active: id, threads: s.threads.map((x) => (x.id === id ? { ...x, unread: 0 } : x)) }));
  }

  function push(threadId: string, m: Omit<Msg, "id" | "time">) {
    update((s) => ({
      threads: s.threads.map((x) => (x.id === threadId ? { ...x, messages: [...x.messages, { ...m, id: x.messages.length + 1, time: "Now" }] } : x)),
    }));
  }

  function send() {
    const text = draft.trim();
    if (!text) return;
    const id = t.id;
    push(id, { from: "me", text });
    setDraft("");
    setTimeout(() => setTyping(id), 500);
    setTimeout(() => {
      setTyping(null);
      push(id, { from: "them", text: REPLIES[text.length % REPLIES.length] });
    }, 1900);
  }

  return (
    <>
      <PageHead title="Messages" aside={<p className="max-w-xs text-sm text-muted">Every thread is tied to an engagement, so the brief and the chat stay together.</p>} />
      <Panel className="grid h-[640px] overflow-hidden md:grid-cols-[300px_1fr]">
        <ul className="hidden overflow-y-auto border-r border-line md:block">
          {shown.map((x) => {
            const on = x.id === t.id;
            const last = x.messages[x.messages.length - 1];
            return (
              <li key={x.id}>
                <button onClick={() => select(x.id)} className={`relative block w-full border-b border-line px-4 py-4 text-left transition ${on ? "bg-cream" : "hover:bg-cream/50"}`}>
                  {on && <motion.span layoutId="thread-sel" className="absolute inset-y-0 left-0 w-[3px] bg-blue" />}
                  <div className="flex items-center justify-between gap-2">
                    <span className={`truncate text-sm ${x.unread ? "font-semibold" : "font-medium"}`}>{x.client}</span>
                    <span className="shrink-0 text-xs text-muted">{last.time}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="truncate text-sm text-muted">
                      {last.from === "me" ? "You: " : ""}
                      {last.text}
                    </span>
                    {x.unread > 0 && <span className="grid size-5 shrink-0 place-items-center rounded-full bg-blue text-[11px] font-semibold text-white">{x.unread}</span>}
                  </div>
                </button>
              </li>
            );
          })}
          {shown.length === 0 && <li className="px-4 py-10 text-center text-sm text-muted">No threads match “{query}”</li>}
        </ul>

        <div className="flex min-h-0 min-w-0 flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3">
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold">{t.client}</div>
              <div className="truncate text-xs text-muted">
                {t.person} · <span className="tabular-nums">{t.ref}</span>
              </div>
            </div>
            <select value={t.id} onChange={(e) => select(e.target.value)} className="rounded-lg border border-line bg-white px-2 py-1 text-sm md:hidden" aria-label="Thread">
              {state.threads.map((x) => (
                <option key={x.id} value={x.id}>{x.client}</option>
              ))}
            </select>
          </div>

          <div ref={pane} className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-cream/40 px-5 py-5">
            <AnimatePresence initial={false}>
              {t.messages.map((m) => (
                <motion.div key={`${t.id}-${m.id}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[75%] ${m.from === "me" ? "items-end" : "items-start"} flex flex-col gap-1`}>
                    <div className={`rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${m.from === "me" ? "rounded-br-md bg-blue text-white" : "rounded-bl-md bg-white ring-1 ring-line"}`}>
                      {m.text}
                      {m.file && (
                        <span className="mt-2 flex items-center gap-2 rounded-lg bg-cream px-3 py-2 text-sm text-ink">
                          <Icon name="file" className="size-4 text-blue" /> {m.file}
                        </span>
                      )}
                    </div>
                    <span className="px-1 text-xs text-muted">{m.time}</span>
                  </div>
                </motion.div>
              ))}
              {typing === t.id && (
                <motion.div key="typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex">
                  <span className="flex gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3.5 ring-1 ring-line" aria-label={`${t.person} is typing`}>
                    {[0, 1, 2].map((i) => (
                      <motion.span key={i} className="size-1.5 rounded-full bg-ink/40" animate={{ y: [0, -3, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.12 }} />
                    ))}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <form
            className="flex items-end gap-2 border-t border-line p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <button type="button" aria-label="Attach a file" className="grid size-10 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-ink/5 hover:text-ink">
              <Icon name="paperclip" className="size-5" />
            </button>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={1}
              placeholder={`Message ${t.person.split(",")[0]}`}
              aria-label="Message"
              className="max-h-32 min-h-10 flex-1 resize-none rounded-xl border border-line bg-white px-3.5 py-2 text-[15px] outline-none transition focus:border-blue focus:ring-4 focus:ring-blue/10"
            />
            <button disabled={!draft.trim()} aria-label="Send" className="grid size-10 shrink-0 place-items-center rounded-lg bg-blue text-white transition hover:bg-blue-deep disabled:bg-ink/10 disabled:text-ink/40">
              <Icon name="send" className="size-[18px]" />
            </button>
          </form>
        </div>
      </Panel>
    </>
  );
}
