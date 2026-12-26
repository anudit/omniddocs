import * as React from "react";
import { source } from "@/lib/source";
import {
  DocsPage,
  DocsBody,
  DocsDescription,
  DocsTitle,
  EditOnGitHub,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from "fumadocs-ui/layouts/docs/page";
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
import { markdownUrl } from "@/lib/llm";
import { File, Folder, Files } from "fumadocs-ui/components/files";
import { GlossaryComp } from "@/components/Glossary";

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
  GlossaryComp: GlossaryComp,
  Accordion,
  Accordions,
  TypeTable,
  ThemedImage,
  Button: ({ ref: _ref, ...props }: any) => (
    <button {...props}>{props.children}</button>
  ),
};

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
              // The home page's images are card links: they don't zoom, and all
              // are visible on load.
              img:
                page.url === "/"
                  ? (props: any) => (
                      <defaultMdxComponents.img {...props} loading="eager" />
                    )
                  : (props: any) => <ImageZoom {...props} />,
            }}
          />
        </Lightbox>
      </DocsBody>
      <EditOnGitHub href={githubUrl} />
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: {
  params: Promise<{ slug?: string[] }>;
}) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  return {
    title: "Omnid - " + page.data.title,
    description: page.data.description,
  };
}
