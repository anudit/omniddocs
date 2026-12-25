import type { NextConfig } from "next";
import { createMDX } from "fumadocs-mdx/next";

const withMDX = createMDX();

const config: NextConfig = {
  reactStrictMode: true,
  reactCompiler: true,
  experimental: {
    // Native React Compiler, so babel-plugin-react-compiler isn't needed.
    turbopackRustReactCompiler: true,
  },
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
