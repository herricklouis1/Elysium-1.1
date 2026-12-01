import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { BottomNav, Sidebar } from "@/components/Shell";
import { getChannels } from "@/lib/feed";
import { getFriends } from "@/lib/friends";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const instrumentSerif = Instrument_Serif({ variable: "--font-instrument-serif", subsets: ["latin"], weight: "400" });

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "https://elysium-1-1.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Elysium — the finance feed", template: "%s · Elysium" },
  description:
    "Swipe through the best short-form finance videos from the creators and newsrooms that move money — investing, markets, budgeting and wealth building.",
};

export const viewport: Viewport = {
  themeColor: "#0b0b0f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const channels = getChannels();
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} antialiased`}>
      <body className="min-h-dvh">
        <Sidebar channels={channels} friends={getFriends()} />
        <main className="min-h-dvh pb-[var(--nav-h)] md:pl-[var(--side-w)]">{children}</main>
        <BottomNav />
      </body>
    </html>
  );
}
