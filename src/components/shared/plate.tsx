import Image from "next/image";
import Link from "next/link";

import { ImageReveal } from "@/components/motion";
import { cn } from "@/lib/utils/cn";

/**
 * A captioned image, set the way a plate is set in a monograph: the picture,
 * then a hairline, then a number, a title and a line of particulars. Every
 * editorial image on an inner page goes through this, so captions read the
 * same everywhere.
 *
 * With `href` the whole plate is a link, and the caption says where it goes.
 */
export function Plate({
  src,
  alt,
  title,
  meta,
  href,
  aspect = "aspect-[4/3]",
  sizes = "(max-width: 1024px) 100vw, 50vw",
  preload = false,
  className,
}: {
  src: string;
  alt: string;
  title: string;
  meta?: string;
  href?: string;
  /** A Tailwind aspect class for the frame. */
  aspect?: string;
  sizes?: string;
  preload?: boolean;
  className?: string;
}) {
  const body = (
    <>
      <ImageReveal className={cn("bg-surface-muted relative w-full", aspect)}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          preload={preload}
          className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
        />
      </ImageReveal>
      <figcaption className="border-border mt-4 flex items-baseline justify-between gap-6 border-t pt-3">
        <span className="flex items-baseline gap-4">
          <span className="font-display group-hover:text-lime-text text-lg tracking-tight transition-colors">
            {title}
          </span>
        </span>
        {meta && (
          <span className="text-muted text-label tracking-label shrink-0 text-right uppercase">
            {meta}
          </span>
        )}
      </figcaption>
    </>
  );

  return (
    <figure className={cn("group", className)}>
      {href ? (
        <Link href={href} className="block">
          {body}
        </Link>
      ) : (
        body
      )}
    </figure>
  );
}
