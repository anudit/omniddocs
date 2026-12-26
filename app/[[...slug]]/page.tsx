import * as React from "react";
import { source } from "@/lib/source";
import {
  DocsPage,
  DocsBody,
  DocsDescription,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from "fumadocs-ui/layouts/docs/page";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import defaultMdxComponents from "fumadocs-ui/mdx";
import { Tabs, Tab } from "fumadocs-ui/components/tabs";
import { Steps, Step } from "fumadocs-ui/components/steps";
import { Card, Cards } from "fumadocs-ui/components/card";
import { Callout } from "fumadocs-ui/components/callout";
import { ImageZoom, Lightbox } from "fumadocs-ui/components/image-zoom";
import { Accordion, Accordions } from "fumadocs-ui/components/accordion";
import { TypeTable } from "fumadocs-ui/components/type-table";
import { ThemedImage } from "@/components/ThemedImage";
import { FeatureCard } from "@/components/FeatureCard";
import { markdownUrl } from "@/lib/llm";
import { siteUrl } from "@/lib/site";
import { File, Folder, Files } from "fumadocs-ui/components/files";

const mdxComponents = {
  ...defaultMdxComponents,
  Tabs: Tabs,
  Tab: Tab,
  Steps: Steps,
  Step: Step,
  Cards: Cards,
  Card: Card,
  Callout: Callout,
  Image: ImageZoom,
  File: File,
  Folder: Folder,
  Files: Files,
  Accordion,
  Accordions,
  TypeTable,
  ThemedImage,
  FeatureCard,
  Button: ({ ref: _ref, ...props }: any) => (
    <button {...props}>{props.children}</button>
  ),
};

type SourcePage = NonNullable<ReturnType<typeof source.getPage>>;

/** What search engines and link previews are told about a page. */
function pageMeta(page: SourcePage) {
  const home = page.url === "/";
  return {
    title: home
      ? "Omnid Docs: an identity you own"
      : `${page.data.title} | Omnid Docs`,
    description:
      page.data.description ??
      (home
        ? "Omnid is an identity you own: show you are human and what you have done, revealing only what you choose. Docs for its libraries and protocol."
        : "Documentation to build on the Omnid.io Ecosystem."),
    image: page.data.image ?? "/og.jpg",
  };
}

/** Structured data: the page, and the trail of pages above it. */
function jsonLd(page: SourcePage) {
  const { title, description, image } = pageMeta(page);
  const absolute = (path: string) => new URL(path, siteUrl).href;
  const trail = [
    { name: "Omnid Docs", item: absolute("/") },
    ...page.slugs
      .map((_, i) => source.getPage(page.slugs.slice(0, i + 1)))
      .filter((above) => above !== undefined)
      .map((above) => ({ name: above.data.title, item: absolute(above.url) })),
  ];
  const publisher = {
    "@type": "Organization",
    name: "Omnid",
    url: "https://omnid.io",
    logo: absolute("/icon512_rounded.png"),
  };

  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      page.url === "/"
        ? { "@type": "WebSite", name: "Omnid Docs", url: absolute("/"), description, publisher }
        : {
            "@type": "TechArticle",
            headline: title,
            description,
            url: absolute(page.url),
            image: absolute(image),
            publisher,
          },
      {
        "@type": "BreadcrumbList",
        itemListElement: trail.map((crumb, i) => ({
          "@type": "ListItem",
          position: i + 1,
          ...crumb,
        })),
      },
    ],
  }).replaceAll("<", "\\u003c");
}

export default async function Page(props: {
  params: Promise<{ slug?: string[] }>;
}) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const { body: MDX, toc } = await page.data.load();
  const githubUrl = `https://github.com/anudit/omniddocs/blob/main/content/${page.path}`;
  const mdUrl = markdownUrl(page.url);

  return (
    <DocsPage
      toc={toc}
      full={page.data.full}
      // Highlights every section in view as one block.
      tableOfContent={{ style: "block" }}
      tableOfContentPopover={{ style: "block" }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(page) }}
      />
      <DocsTitle className="font-serif text-4xl leading-tight font-normal">{page.data.title}</DocsTitle>
      <DocsDescription className="text-base">{page.data.description}</DocsDescription>
      <div className="flex flex-row flex-wrap items-center gap-2 pb-6">
        <MarkdownCopyButton markdownUrl={mdUrl} className="rounded-none bg-transparent" />
        <ViewOptionsPopover
          markdownUrl={mdUrl}
          githubUrl={githubUrl}
          className="rounded-none bg-transparent"
        />
      </div>
      <DocsBody>
        <Lightbox>
          <MDX
            components={{
              ...mdxComponents,
              img: (props: any) => <ImageZoom {...props} />,
            }}
          />
        </Lightbox>
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const { title, description, image } = pageMeta(page);

  return {
    title,
    description,
    alternates: {
      canonical: page.url,
      types: { "text/markdown": markdownUrl(page.url) },
    },
    openGraph: {
      type: "article",
      siteName: "Omnid Docs",
      locale: "en_GB",
      title,
      description,
      url: page.url,
      images: image,
    },
    twitter: {
      card: "summary_large_image",
      site: "@ProjectOmnid",
      title,
      description,
      images: image,
    },
  };
}
