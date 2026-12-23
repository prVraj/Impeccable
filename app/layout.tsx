import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { BurningScreen } from "@/items/burning-screen/burning-screen";
import { themeScript } from "@/components/site/theme-script";
import { redrawScript } from "@/components/site/page-redraw-script";
import { InlineScript } from "@/components/site/inline-script";
import { ProDialog } from "@/components/site/pro/pro-dialog";
import { SiteSearch } from "@/components/site/search";
import { ClickBurst } from "@/components/site/click-burst";
import { CtaSound } from "@/components/site/cta-sound";
import { CopyToaster } from "@/components/site/copy-toast";
import { DevToolbar } from "@/components/site/dev-toolbar";
import { SITE } from "@/lib/seo";
import { pageMetadata } from "@/lib/site";
import "./globals.css";
import "@/components/site/pro/pro.css";

const sans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

// Defaults for every page. Each page sets its own title, description, canonical link and
// social card through pageMetadata() or itemMetadata() in lib/site.ts.
export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  ...pageMetadata({ title: SITE.title, description: SITE.description, path: "/" }),
  alternates: undefined,
  applicationName: SITE.name,
  authors: [{ name: SITE.author.name, url: SITE.author.url }],
  creator: SITE.author.name,
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable}`}>
      <head>
        <InlineScript code={themeScript} />
        <InlineScript code={redrawScript} />
      </head>
      <body className="min-h-dvh font-sans">
        <BurningScreen>{children}</BurningScreen>
        <SiteSearch />
        <ProDialog />
        <ClickBurst />
        <CtaSound />
        <CopyToaster />
        {/* Vercel Web Analytics works only on Vercel (it sets VERCEL=1 while building). */}
        {process.env.VERCEL && <Analytics />}
        {/* Note-taking toolbar for AI agents (bottom right). Only in `pnpm dev`, never on the live site. */}
        <DevToolbar />
      </body>
    </html>
  );
}
