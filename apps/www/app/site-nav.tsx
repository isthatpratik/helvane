"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { REPO_URL } from "./catalog";
import { ThemeToggle } from "./theme-toggle";

const LINKS = [
  { href: "#components", label: "Components" },
  { href: "#principles", label: "Principles" },
  { href: "#faq", label: "FAQ" },
];

/**
 * Floating, compact nav. The current section is highlighted by CSS (`:target-current`) where
 * the browser supports it, and by an IntersectionObserver elsewhere. `aria-current` mirrors it.
 */
export function SiteNav() {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const links = [...list.querySelectorAll<HTMLAnchorElement>("a[href^='#']")];
    const mark = (id: string | null) => {
      for (const link of links) {
        const active = link.getAttribute("href") === `#${id}`;
        link.classList.toggle("target-current", active);
        if (active) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      }
    };

    if (CSS.supports("scroll-target-group: auto")) {
      // The CSS parser does not know :target-current yet, so read it here and style a class.
      let frame = 0;
      const sync = () => mark(list.querySelector("a:target-current")?.getAttribute("href")?.slice(1) ?? null);
      // :target-current can update after the scroll or scrollend event, so read it two frames later.
      const onScroll = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(sync);
        });
      };
      sync();
      document.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("scrollend", onScroll);
      return () => {
        cancelAnimationFrame(frame);
        document.removeEventListener("scroll", onScroll);
        document.removeEventListener("scrollend", onScroll);
      };
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) mark(entry.target.id);
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const link of links) {
      const target = document.getElementById(link.getAttribute("href")?.slice(1) ?? "");
      if (target) io.observe(target);
    }
    return () => io.disconnect();
  }, []);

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
        <div ref={listRef} className="site-nav-links hidden items-center sm:flex">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="caption-4 rounded-full px-3 py-2 pointer-coarse:py-3.5 text-fg-muted transition-[color,background-color,scale] duration-200 ease-standard hover:text-fg active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {link.label}
            </a>
          ))}
        </div>
        <a
          href={REPO_URL}
          className="caption-4 rounded-full px-3 py-2 pointer-coarse:py-3.5 text-fg-muted transition-[color,background-color,scale] duration-200 ease-standard hover:text-fg active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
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
