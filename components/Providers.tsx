"use client";

import { RootProvider } from "fumadocs-ui/provider/next";
import type { ReactNode } from "react";
import { Search } from "./Search";

export function Providers({ children }: { children: ReactNode }) {
  return (
    // Press T to toggle light and dark.
    <RootProvider theme={{ hotKey: "t" }} search={{ SearchDialog: Search }}>
      {children}
    </RootProvider>
  );
}
