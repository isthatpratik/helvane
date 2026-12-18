"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ChevronLeft, ChevronRight } from "runeicons-react";
import { findItem } from "../catalog";
import { Mark } from "../site-nav";

const link =
  "caption-4 inline-flex items-center gap-1.5 rounded-full px-3 py-2 pointer-coarse:py-3.5 text-fg-muted transition-[color,background-color,scale] duration-200 ease-standard hover:text-fg active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** The bar above every QA page: back to the index, and the previous and next component. */
export function QaBar() {
  const slug = usePathname().split("/").filter(Boolean).at(-1) ?? "";
  const { item, prev, next } = findItem(slug);

  return (
    <nav aria-label="Component pages" className="sticky top-0 z-40 border-border border-b bg-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex h-12 pointer-coarse:h-14 max-w-6xl items-center gap-2 px-3 sm:px-4">
        <Link href="/#components" className={link}>
          <span aria-hidden className="inline-flex">
            <ArrowLeft size={14} />
          </span>
          <Mark className="size-3.5" />
          <span className="hidden sm:inline">All components</span>
        </Link>
        {item && <span className="label-mono ml-1 truncate text-fg-subtle">{item.category} / {item.slug}</span>}
        <div className="ml-auto flex items-center">
          {prev && (
            <Link href={`/qa/${prev.slug}`} className={link} aria-label={`Previous: ${prev.name}`}>
              <span aria-hidden className="inline-flex">
                <ChevronLeft size={14} />
              </span>
              <span className="hidden md:inline">{prev.name}</span>
            </Link>
          )}
          {next && (
            <Link href={`/qa/${next.slug}`} className={link} aria-label={`Next: ${next.name}`}>
              <span className="hidden md:inline">{next.name}</span>
              <span aria-hidden className="inline-flex">
                <ChevronRight size={14} />
              </span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
