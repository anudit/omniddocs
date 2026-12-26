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
  async redirects() {
    return [
      { source: "/api/llm", destination: "/llms-full.txt", permanent: true },
      {
        source: "/integration/transaction-relay",
        destination: "/protocol/transaction-relay",
        permanent: true,
      },
      {
        source: "/integration/:page(deployments|subgraph)",
        destination: "/protocol/:page",
        permanent: true,
      },
      {
        source: "/expo/:path*",
        destination: "/libraries/zk-expo",
        permanent: true,
      },
      {
        source: "/protocol/vault",
        destination: "/",
        permanent: true,
      },
      { source: "/protocol", destination: "/", permanent: true },
      {
        source: "/protocol/:page(authentication|encryption|connections)",
        destination: "/libraries/hhq-identity",
        permanent: true,
      },
      {
        source: "/react",
        destination: "/",
        permanent: true,
      },
      {
        source: "/nodejs",
        destination: "/",
        permanent: true,
      },
      {
        source: "/tutorials/:path*",
        destination: "/",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [{ key: "Cache-Control", value: "no-cache" }],
      },
      // Copies of pages for tools. Search engines should list the pages.
      {
        source: "/:path*.md",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
  async rewrites() {
    return [
      { source: "/llms.txt", destination: "/llms/llms.txt" },
      { source: "/llms-full.txt", destination: "/llms/llms-full.txt" },
      { source: "/:path*.md", destination: "/llms/:path*.md" },
    ];
  },
};

export default withMDX(config);
