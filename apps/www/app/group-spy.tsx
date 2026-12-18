"use client";

import { useEffect } from "react";

/**
 * Marks the group index link whose section is in view with `aria-current`.
 * It writes the attribute on the DOM, so scrolling never re-renders React.
 */
export function GroupSpy({ ids }: { ids: string[] }) {
  useEffect(() => {
    const links = new Map(
      ids.map((id) => [id, document.querySelector<HTMLAnchorElement>(`a[href="#group-${id}"]`)]),
    );
    const visible = new Set<string>();
    const mark = () => {
      const current = ids.find((id) => visible.has(id));
      for (const [id, link] of links) {
        if (id === current) link?.setAttribute("aria-current", "true");
        else link?.removeAttribute("aria-current");
      }
    };
    // A section counts as current while it crosses a line just under the sticky index.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id.replace("group-", "");
          if (entry.isIntersecting) visible.add(id);
          else visible.delete(id);
        }
        mark();
      },
      { rootMargin: "-150px 0px -60% 0px" },
    );
    for (const id of ids) {
      const section = document.getElementById(`group-${id}`);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [ids]);
  return null;
}
