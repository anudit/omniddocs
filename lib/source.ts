import { createElement } from "react";
import { defineDocs } from "fumadocs-mdx/macro";
import { loader } from "fumadocs-core/source";
import { pageSchema } from "fumadocs-core/source/schema";
import { z } from "zod";
import { icons } from "lucide-react";
import {
  ReactNativeIcon,
  ExpoIcon,
  NodeJsIcon,
} from "@/components/icons";
import { FingerprintIcon } from "@/components/icons/FingerprintIcon";
import { SearchIcon } from "@/components/icons/SearchIcon";
import { BookTextIcon } from "@/components/icons/BookIcon";

const docs = defineDocs({
  dir: "content",
  docs: {
    schema: pageSchema.extend({
      // Social preview image, as a path under public/. Defaults to /og.jpg.
      image: z.string().optional(),
    }),
  },
});

export const source = loader(docs.toFumadocsSource(), {
  baseUrl: "/",
  icon: (icon) => {
    if (!icon) {
      return;
    }
    if (icon.toLowerCase() == "react") return createElement(ReactNativeIcon);
    if (icon.toLowerCase() == "expo") return createElement(ExpoIcon);
    if (icon.toLowerCase() == "nodejs") return createElement(NodeJsIcon);
    if (icon.toLowerCase() == "FingerprintIcon".toLowerCase())
      return createElement(FingerprintIcon);
    if (icon.toLowerCase() == "SearchIcon".toLowerCase())
      return createElement(SearchIcon);
    if (icon.toLowerCase() == "BookTextIcon".toLowerCase())
      return createElement(BookTextIcon);

    if (icon in icons) return createElement(icons[icon as keyof typeof icons]);
  },
});
