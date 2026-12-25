import { source } from "@/lib/source";

/** Every page except the V1 docs, as one Markdown document. */
export async function getMergedMDXContent() {
  const pages = source.getPages().filter((page) => page.slugs[0] !== "v1");

  const contents = await Promise.all(
    pages.map(async (page) => {
      const text = await page.data.getText("processed");
      return `# ${page.data.title}\n\n${text.trim()}`;
    }),
  );

  return contents.join("\n\n---\n\n").replaceAll("// [!code highlight]", "");
}
