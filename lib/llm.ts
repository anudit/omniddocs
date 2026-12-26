import { llms } from "fumadocs-core/source";
import { source } from "@/lib/source";

/**
 * `/llms.txt`, `/llms-full.txt` and the Markdown of each page.
 * The index and the full file leave out the V1 docs.
 */
export const docsLlms = llms(source, {
  filter: (page) => page.slugs[0] !== "v1",
  renderPage: async (page) => {
    const text = await page.data.getText("processed");
    return `# ${page.data.title}\n\n${text.trim()}\n`.replaceAll(
      "// [!code highlight]",
      "",
    );
  },
});

/** Where the Markdown of a page is served. */
export function markdownUrl(url: string) {
  return url === "/" ? "/index.md" : `${url}.md`;
}
