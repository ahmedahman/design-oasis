import Link from "next/link";

import { cn } from "@/lib/utils/cn";

export type JumpEntry = { href: string; label: string };

/** Links to the sections further down a page, for a heading's right column. */
export function JumpList({ entries, className }: { entries: JumpEntry[]; className?: string }) {
  return (
    <ul className={cn("border-border border-t", className)}>
      {entries.map((entry) => (
        <li key={entry.href} className="border-border border-b">
          <Link
            href={entry.href}
            className="hover:text-lime-text flex items-center justify-between gap-5 py-3.5 transition-colors"
          >
            {entry.label}
            <span aria-hidden>↓</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
