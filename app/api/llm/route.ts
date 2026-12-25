import { getMergedMDXContent } from "@/lib/llm";

// Rendered at build time, so a failure here fails the build.
export const dynamic = "force-static";

export async function GET() {
  return new Response(await getMergedMDXContent(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
