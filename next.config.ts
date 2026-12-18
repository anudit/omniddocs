import type { NextConfig } from "next";
import { createMDX } from "fumadocs-mdx/next";

const withMDX = createMDX();

const config: NextConfig = {
  reactStrictMode: true,
  reactCompiler: true,
  typescript: { ignoreBuildErrors: true },
  async rewrites() {
    return [
      {
        source: "/llms.txt",
        destination: "/api/llm",
      },
    ];
  },
};

export default withMDX(config);
