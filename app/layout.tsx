import "./global.css";
import { RootProvider } from "fumadocs-ui/provider/next";
import { EB_Garamond, Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";

import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { baseOptions } from "@/app/layout.config";
import { source } from "@/lib/source";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

const garamond = EB_Garamond({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-eb-garamond",
});

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} ${garamond.variable} antialiased`}
      suppressHydrationWarning
    >
      <>
        <meta name="msapplication-TileColor" content="#f4efee" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta httpEquiv="Content-Language" content="en" />
        <meta
          name="description"
          content="Documentation to build on the Omnid.io Ecosystem."
        />
        <meta
          name="og:description"
          content="Documentation to build on the Omnid.io Ecosystem."
        />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="/og.jpg" />
        <meta name="twitter:site:domain" content="omnid.io" />
        <meta name="twitter:url" content="https://omnid.io" />
        <meta name="og:title" content={"Omnid Docs"} />
        <meta name="og:image" content="/og.jpg" />
        <meta name="apple-mobile-web-app-title" content="Omnid" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <meta
          name="theme-color"
          media="(prefers-color-scheme: light)"
          content="#f4efee"
        />
        <meta
          name="theme-color"
          media="(prefers-color-scheme: dark)"
          content="#1d1b1b"
        />
        <link rel="manifest" href="/manifest.json" />
      </>

      <body className="flex flex-col min-h-screen">
        {/* Press T to toggle light and dark. */}
        <RootProvider theme={{ hotKey: "t" }}>
          <DocsLayout
            tree={source.pageTree}
            {...baseOptions}
            sidebar={{
              defaultOpenLevel: 1,
            }}
          >
            {children}
          </DocsLayout>
        </RootProvider>
      </body>
    </html>
  );
}
