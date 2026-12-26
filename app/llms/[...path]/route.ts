import { notFound } from "next/navigation";
import { docsLlms, llmsIndex, markdownUrl, pageMarkdown } from "@/lib/llm";
import { source } from "@/lib/source";

// Rendered at build time, so a failure here fails the build.
export const dynamic = "force-static";
export const dynamicParams = false;

// Reached through the rewrites in next.config.ts.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const path = `/${(await params).path.join("/")}`;

  // Every page has a Markdown version, including those left out of the index.
  const page = source.getPages().find((page) => markdownUrl(page.url) === path);
  if (page) {
    return new Response(await pageMarkdown(page), {
      headers: { "Content-Type": "text/markdown; charset=utf-8" },
    });
  }

  if (path === "/llms.txt") {
    return new Response(await llmsIndex(), {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return (await docsLlms.serve(path)) ?? notFound();
}

export function generateStaticParams() {
  const paths = new Set([
    "/llms.txt",
    "/llms-full.txt",
    ...source.getPages().map((page) => markdownUrl(page.url)),
  ]);

  return Array.from(paths, (path) => ({ path: path.slice(1).split("/") }));
}
