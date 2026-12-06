import type { Metadata } from "next";
import { Geist, Sofia_Sans_Extra_Condensed } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const sofia = Sofia_Sans_Extra_Condensed({
  variable: "--font-sofia",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "Terac — The network for verified experts",
  description: "Get verified once. Get paid for what you know.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${sofia.variable} antialiased`}>
      <body className="min-h-screen bg-cream text-ink">{children}</body>
    </html>
  );
}
