import { llms } from "fumadocs-core/source";
import { source } from "@/lib/source";

type Page = ReturnType<typeof source.getPages>[number];

/** Where the Markdown of a page is served. */
export function markdownUrl(url: string) {
  return url === "/" ? "/index.md" : `${url}.md`;
}

/** The Markdown of one page. */
export async function pageMarkdown(page: Page) {
  const text = await page.data.getText("processed");
  return `# ${page.data.title}\n\n${text.trim()}\n`
    .replaceAll("// [!code highlight]", "");
}

/**
 * `/llms.txt` and `/llms-full.txt`.
 * The full file leaves out the V1 docs.
 */
export const docsLlms = llms(source, {
  filter: (page) => page.slugs[0] !== "v1",
  // Pages left out by the filter still have a Markdown version to link to.
  renderUrl: (item) =>
    item.url.startsWith("/v1/") ? markdownUrl(item.url) : item.url,
  renderPage: pageMarkdown,
});

/** `/llms.txt`, where the sidebar's link to itself points to the full file. */
export async function llmsIndex() {
  const res = await docsLlms.serve("/llms.txt");
  if (!res) throw new Error("llms.txt was not generated");
  return (await res.text()).replace(
    "- [llms.txt](/llms.txt)",
    "- [llms-full.txt](/llms-full.txt): Every page above in one file, without the V1 docs.",
  );
}
