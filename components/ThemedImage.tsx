"use client";

import { useSyncExternalStore } from "react";
import { ImageZoom } from "fumadocs-ui/components/image-zoom";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["class"] });
  return () => observer.disconnect();
}

/**
 * A zoomable diagram with `<name>-light.png` and `<name>-dark.png` versions,
 * following the site theme.
 */
export function ThemedImage({
  name,
  alt,
  width,
  height,
  loading,
}: {
  name: string;
  alt: string;
  width: number;
  height: number;
  /** Set to `eager` for a diagram that is visible without scrolling. */
  loading?: "eager" | "lazy";
}) {
  // `null` on the server, where the theme is unknown.
  const theme = useSyncExternalStore(
    subscribe,
    () =>
      document.documentElement.classList.contains("dark") ? "dark" : "light",
    () => null,
  );

  // Only one version is zoomable, so the lightbox never lists both.
  if (theme === null) {
    return (
      <>
        {(["light", "dark"] as const).map((variant) => (
          <img
            key={variant}
            src={`${name}-${variant}.png`}
            alt={alt}
            width={width}
            height={height}
            className={
              variant === "light" ? "dark:hidden" : "hidden dark:block"
            }
          />
        ))}
      </>
    );
  }

  return (
    <ImageZoom
      key={theme}
      src={`${name}-${theme}.png`}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
    />
  );
}
