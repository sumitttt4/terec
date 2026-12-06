import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site";
import { Pricing } from "./pricing";

export const metadata: Metadata = { title: "For teams | Terac" };

export default function PricingPage() {
  return (
    <main className="bg-cream">
      <SiteHeader active="/pricing" cta={{ href: "/brief", label: "Post a brief" }} />
      <Pricing />
      <SiteFooter />
    </main>
  );
}
