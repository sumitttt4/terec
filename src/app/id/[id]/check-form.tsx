"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/icons";

/** Formats input as TX-0000-0000 while typing, then routes to the check page. */
export function CheckForm({ initial = "" }: { initial?: string }) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const digits = v.replace(/\D/g, "").slice(0, 8);
  const formatted = `TX-${digits.slice(0, 4)}${digits.length > 4 ? `-${digits.slice(4)}` : ""}`;
  const ok = digits.length === 8;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (ok) router.push(`/id/${formatted}`);
      }}
      className="flex items-center gap-2 rounded-full border border-line bg-white py-1.5 pr-1.5 pl-5 transition focus-within:border-blue focus-within:ring-4 focus-within:ring-blue/10"
    >
      <label htmlFor="check-id" className="sr-only">
        Expert ID
      </label>
      <input
        id="check-id"
        value={digits ? formatted : ""}
        onChange={(e) => setV(e.target.value)}
        placeholder="TX-0000-0000"
        inputMode="numeric"
        autoComplete="off"
        className="w-full bg-transparent text-[16px] tracking-wide tabular-nums outline-none"
      />
      <button disabled={!ok} className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm text-white transition hover:bg-blue disabled:bg-ink/15 disabled:text-ink/50">
        Check <Icon name="arrowRight" className="size-3.5" />
      </button>
    </form>
  );
}
