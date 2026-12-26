// The service worker, written at build time so that it can list every file the
// site needs offline. A new build changes its bytes, which makes browsers update.
import { readdirSync } from "node:fs";
import path from "node:path";
import { markdownUrl } from "@/lib/llm";
import { source } from "@/lib/source";

export const dynamic = "force-static";

/** Files under public/ that no page shows. */
const UNUSED =
  /^\/(screenshot|hiring|how|why|background|logo|omnid-full|full_corrected_glossary|og\.jpg|diagrams\/(arch|cross|enc|signin)-|diagrams\/pqs-3)/;

function files(dir: string): string[] {
  return readdirSync(path.join(/*turbopackIgnore: true*/ process.cwd(), dir), {
    recursive: true,
    withFileTypes: true,
  })
    .filter((entry) => entry.isFile() && !entry.name.startsWith("."))
    .map((entry) =>
      path
        .relative(path.join(/*turbopackIgnore: true*/ process.cwd(), dir), path.join(entry.parentPath, entry.name))
        .split(path.sep)
        .join("/"),
    );
}

function worker(version: string, urls: string[]) {
  return `const CACHE = "omnid-docs-${version}";
const URLS = ${JSON.stringify(urls)};
const STATIC = "/_next/static/";

async function precache() {
  const cache = await caches.open(CACHE);
  const queue = [...URLS];
  const next = async () => {
    for (let url = queue.pop(); url; url = queue.pop()) {
      // Hashed files never change, so an older version's copy will do.
      const old = url.startsWith(STATIC) && (await caches.match(url));
      const res = old || (await fetch(url, { cache: "no-cache" }));
      if (!res.ok) throw new Error(url + " " + res.status);
      await cache.put(url, res);
    }
  };
  await Promise.all(Array.from({ length: 6 }, next));
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const stored = async (url) => (await caches.open(CACHE)).match(url, { ignoreVary: true, ignoreSearch: true });

async function fresh(request) {
  const res = await fetch(request);
  if (res.ok && !res.redirected) (await caches.open(CACHE)).put(request, res.clone());
  return res;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;
  // Router data is left to the network: when it fails, Next.js loads the page instead.
  if (request.headers.has("RSC") || url.searchParams.has("_rsc")) return;

  if (request.mode === "navigate") {
    // Newest page when online, the stored one when not.
    event.respondWith(
      fresh(request).catch(async () => {
        const page = await stored(url.pathname.replace(/(.)\\/$/, "$1"));
        return page || Response.redirect("/");
      }),
    );
  } else if (url.pathname.startsWith(STATIC)) {
    event.respondWith(stored(url.pathname).then((hit) => hit || fresh(request)));
  } else if (url.pathname === "/_next/image") {
    // Offline, the original stands in for the resized copy.
    event.respondWith(fetch(request).catch(() => stored(url.searchParams.get("url"))));
  } else {
    // Answer from the cache at once and refresh it for next time.
    event.respondWith(
      stored(url.pathname).then((hit) => {
        const update = fresh(request);
        if (!hit) return update;
        event.waitUntil(update.catch(() => {}));
        return hit;
      }),
    );
  }
});
`;
}

export function GET() {
  const pages = source.getPages().map((page) => page.url);
  const urls = [
    ...pages,
    ...pages.map(markdownUrl),
    "/api/search",
    ...files(".next/static").map((file) => `/_next/static/${file}`),
    ...files("public").map((file) => `/${file}`).filter((url) => !UNUSED.test(url)),
  ];

  return new Response(worker(Date.now().toString(36), urls), {
    headers: { "Content-Type": "application/javascript; charset=utf-8" },
  });
}
