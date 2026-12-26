import { defineConfig } from "fumadocs-mdx/config";
import convert from "npm-to-yarn";

// Collections are declared with the macro API in lib/source.ts.
export default defineConfig({
  mdxOptions: {
    // ```npm blocks become package manager tabs; the first one is the default.
    remarkNpmOptions: {
      persist: { id: "selected-pkg-manager" },
      packageManagers: (["bun", "pnpm", "yarn", "npm"] as const).map((name) => ({
        name,
        command: (command: string) => convert(command, name),
      })),
    },
  },
});
