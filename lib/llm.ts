import { llms } from "fumadocs-core/source";
import { source } from "@/lib/source";
import glossary from "@/public/glossary.json";

type Page = ReturnType<typeof source.getPages>[number];

/** Where the Markdown of a page is served. */
export function markdownUrl(url: string) {
  return url === "/" ? "/index.md" : `${url}.md`;
}

async function render(page: Page, glossaryTerms: string) {
  const text = await page.data.getText("processed");
  return `# ${page.data.title}\n\n${text.trim()}\n`
    .replaceAll("// [!code highlight]", "")
    .replace("<GlossaryComp />", () => glossaryTerms);
}

/** The Markdown of one page, with the glossary written out. */
export function pageMarkdown(page: Page) {
  return render(
    page,
    Object.entries(glossary)
      .map(([term, meaning]) => `- **${term}**: ${meaning.replace(/\s+/g, " ").trim()}`)
      .join("\n"),
  );
}

/**
 * `/llms.txt` and `/llms-full.txt`.
 * The full file leaves out the V1 docs, and links to the glossary, which would
 * be more than half of it.
 */
export const docsLlms = llms(source, {
  filter: (page) => page.slugs[0] !== "v1",
  // Pages left out by the filter still have a Markdown version to link to.
  renderUrl: (item) =>
    item.url.startsWith("/v1/") ? markdownUrl(item.url) : item.url,
  renderPage: (page) =>
    render(page, "The terms are listed in [the glossary](/tutorials/glossary.md)."),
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
