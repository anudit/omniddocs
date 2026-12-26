import Link from "fumadocs-core/link";
import { ArrowUpRight } from "lucide-react";

/**
 * A full-bleed image card. The title and description sit on gradients tinted
 * with `top` and `bottom`, the average colours of those parts of the image.
 */
export function FeatureCard({
  title,
  description,
  image,
  top,
  bottom,
  href,
}: {
  title: string;
  description: string;
  image: string;
  top: string;
  bottom: string;
  href?: string;
}) {
  const Root = href ? Link : "div";

  return (
    <Root
      // `div` ignores it.
      href={href as string}
      data-card
      className="not-prose group relative flex aspect-[7/6] flex-col justify-between overflow-hidden border text-white @max-lg:col-span-full"
      style={{ "--top": top, "--bottom": bottom } as React.CSSProperties}
    >
      <img
        src={image}
        alt=""
        className="absolute inset-0 size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
      />

      {/* Blur that builds up towards each edge. */}
      <div className="absolute inset-x-0 top-0 h-1/4 backdrop-blur-md [mask-image:linear-gradient(to_bottom,black_40%,transparent)]" />
      <div className="absolute inset-x-0 bottom-0 h-2/5 backdrop-blur-md [mask-image:linear-gradient(to_top,black_50%,transparent)]" />

      <div className="absolute inset-x-0 top-0 h-2/5 bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--top)_20%,black),color-mix(in_oklab,color-mix(in_oklab,var(--top)_45%,black)_85%,transparent)_40%,transparent)]" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(to_top,color-mix(in_oklab,var(--bottom)_20%,black),color-mix(in_oklab,color-mix(in_oklab,var(--bottom)_55%,black)_90%,transparent)_45%,transparent)]" />

      <h3 className="relative p-6 font-serif text-3xl leading-tight">{title}</h3>
      <div className="relative flex items-end justify-between gap-4 p-6">
        <p className="text-sm leading-relaxed">{description}</p>
        {href && (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/15 transition-colors group-hover:bg-white/30">
            <ArrowUpRight className="size-4" />
          </span>
        )}
      </div>
    </Root>
  );
}
