"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { REPO_URL } from "./catalog";
import { ThemeToggle } from "./theme-toggle";

const LINKS = [
  { href: "/components", label: "Components" },
  { href: "/#principles", label: "Principles" },
  { href: "/#faq", label: "FAQ" },
];

const linkClass =
  "caption-4 rounded-full px-3 py-2 pointer-coarse:py-3.5 text-fg-muted transition-[color,background-color,scale] duration-200 ease-standard hover:text-fg active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current]:bg-tone-neutral-fill aria-[current]:text-fg";

/**
 * Floating, compact nav, the same on every page.
 * "Components" is current on /components pages. On the home page, the section in view is current.
 */
export function SiteNav() {
  const pathname = usePathname();
  const listRef = useRef<HTMLDivElement>(null);
  const onHome = pathname === "/";

  useEffect(() => {
    const list = listRef.current;
    if (!list || !onHome) return;
    const links = [...list.querySelectorAll<HTMLAnchorElement>("a[href^='#']")];
    const mark = (id: string | null) => {
      for (const link of links) {
        if (link.hash === `#${id}`) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      }
    };
    // A section is current while it crosses the middle of the viewport.
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) mark(entry.target.id);
          else if (links.some((l) => l.hash === `#${entry.target.id}` && l.hasAttribute("aria-current"))) mark(null);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const link of links) {
      const target = document.getElementById(link.hash.slice(1));
      if (target) io.observe(target);
    }
    return () => io.disconnect();
  }, [onHome]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-3">
      <nav
        aria-label="Main"
        className="pointer-events-auto flex items-center gap-1 rounded-full border border-border bg-bg/75 py-1 pr-1 pl-4 shadow-float backdrop-blur-xl"
      >
        <Link href="/" className="title-4 mr-2 flex items-center gap-2 rounded-control pointer-coarse:py-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
          <Mark />
          Helvane
        </Link>
        <div ref={listRef} className="flex items-center">
          {LINKS.map((link, i) => {
            const isComponents = i === 0;
            const current = isComponents && pathname.startsWith("/components");
            const className = `${linkClass} ${isComponents ? "" : "hidden sm:inline-flex"}`;
            // On the home page, section links are plain anchors so smooth scroll handles them.
            if (!isComponents && onHome) {
              return (
                <a key={link.href} href={link.href.slice(1)} className={className}>
                  {link.label}
                </a>
              );
            }
            return (
              <Link key={link.href} href={link.href} aria-current={current ? "page" : undefined} className={className}>
                {link.label}
              </Link>
            );
          })}
        </div>
        <a href={REPO_URL} className={`${linkClass} hidden sm:inline-flex`}>
          GitHub
        </a>
        <ThemeToggle />
      </nav>
    </header>
  );
}

/** The Helvane mark: a 3×3 halftone, dots shrinking toward one corner. */
export function Mark({ className = "size-4" }: { className?: string }) {
  const dots = [];
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 3; x++) {
      const r = 2.6 - (x + y) * 0.45;
      dots.push(<circle key={`${x}${y}`} cx={3 + x * 5} cy={3 + y * 5} r={r} />);
    }
  }
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`${className} fill-accent`}>
      {dots}
    </svg>
  );
}
