import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site";
import { Phones } from "./phones";

export const metadata: Metadata = { title: "Terac app | Terac" };

export default function MobilePage() {
  return (
    <main className="bg-cream">
      <SiteHeader active="/mobile" />
      <section className="mx-auto max-w-[1240px] px-6 pt-14 pb-10">
        <h1 className="display text-[clamp(44px,6vw,76px)]">Your ID, in your pocket.</h1>
        <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-muted">Answer invitations between patients or meetings, show your Expert ID on request, and withdraw earnings. Every screen below works: try it.</p>
      </section>
      <div className="pb-24">
        <Phones />
      </div>
      <SiteFooter />
    </main>
  );
}
