import type { Metadata } from "next";
import { Background } from "@/components/background/background";
import { OrbCursor } from "@/components/cursor/orb-cursor";
import { prePaintScript } from "@/effects/pre-paint";
import { siteVersion } from "@/version";
import { fontVariables } from "@/styles/fonts";
import "@/styles/globals.css";

const title = "Piloo | Portfolio";
const description =
  "Piloo designs, builds, ships, and keeps applications running: UI/UX designer, site reliability engineer, and post-sales engineer.";

export const metadata: Metadata = {
  metadataBase: new URL("https://piloo.site"),
  title,
  description,
  openGraph: { type: "website", title, description },
  twitter: { card: "summary_large_image" },
  other: { version: siteVersion },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The pre-paint script sets the motion state on this element, which React did not render.
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <script>{prePaintScript}</script>
      </head>
      <body className="min-h-dvh bg-black font-mono text-white">
        <Background />
        {children}
        <OrbCursor />
      </body>
    </html>
  );
}
