import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site";
import { Directory } from "./directory";

export const metadata: Metadata = { title: "Find experts | Terac" };

export default function ExpertsPage() {
  return (
    <main className="bg-cream">
      <SiteHeader active="/experts" cta={{ href: "/brief", label: "Post a brief" }} />
      <Directory />
      <SiteFooter />
    </main>
  );
}
