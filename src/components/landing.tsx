"use client";

import { useState } from "react";
import { Hero } from "./hero";
import { JoinFlow } from "./join-flow";

/** Shares the hero's name with the join flow; `children` sits between them. */
export function Landing({ children }: { children: React.ReactNode }) {
  const [seed, setSeed] = useState({ name: "", n: 0 });
  return (
    <>
      <Hero
        onStart={(name) => {
          setSeed((s) => ({ name, n: s.n + 1 }));
          document.getElementById("join")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      />
      {children}
      <JoinFlow key={seed.n} initialName={seed.name} />
    </>
  );
}
