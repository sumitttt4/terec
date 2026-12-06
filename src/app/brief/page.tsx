import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteFooter, SiteHeader } from "@/components/site";
import { BriefBuilder } from "./brief-builder";

export const metadata: Metadata = { title: "Post a brief | Terac" };

type Search = Promise<{ expert?: string }>;

/** Reads ?expert= per request; the shell around it stays prerendered. */
async function Builder({ searchParams }: { searchParams: Search }) {
  const { expert } = await searchParams;
  return <BriefBuilder key={expert ?? "none"} invite={expert} />;
}

export default function BriefPage({ searchParams }: { searchParams: Search }) {
  return (
    <main className="bg-cream">
      <SiteHeader active="/brief" cta={{ href: "/experts", label: "Browse experts" }} />
      <Suspense fallback={<div className="mx-auto h-[900px] max-w-[1240px] px-6 pt-14"><div className="h-20 w-96 max-w-full animate-pulse rounded-xl bg-ink/[0.06]" /></div>}>
        <Builder searchParams={searchParams} />
      </Suspense>
      <SiteFooter />
    </main>
  );
}
