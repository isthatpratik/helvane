import Link from "next/link";
import { CATEGORIES, REPO_URL } from "./catalog";
import { Mark } from "./site-nav";

const COLUMNS = [
  {
    title: "Components",
    links: [{ label: "All components", href: "/components" }, ...CATEGORIES.map((c) => ({ label: c.name, href: `/components#${c.id}` }))],
  },
  {
    title: "Guides",
    links: [
      { label: "Design rules", href: `${REPO_URL}/blob/main/DESIGN.md` },
      { label: "Contributing", href: `${REPO_URL}/blob/main/AGENTS.md` },
      { label: "Roadmap", href: `${REPO_URL}/blob/main/docs/execution-plan.md` },
    ],
  },
  {
    title: "Project",
    links: [
      { label: "Source on GitHub", href: REPO_URL },
      { label: "Report an issue", href: `${REPO_URL}/issues` },
      { label: "What Helvane is", href: `${REPO_URL}/blob/main/PRODUCT.md` },
    ],
  },
];

const linkClass =
  "body-6 inline-flex min-h-8 items-center rounded-inner text-fg-muted transition-[color] duration-200 ease-standard hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11";

/** The site footer: where to go next, then the wordmark as a quiet full stop. */
export function SiteFooter() {
  return (
    <footer id="site-footer" className="overflow-hidden bg-surface">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 pt-20 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="grid content-start gap-4">
          <Link href="/" className="title-3 flex w-fit items-center gap-2 rounded-control focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
            <Mark className="size-5" />
            Helvane
          </Link>
          <p className="body-6 max-w-64 text-pretty text-fg-muted">React components for AI products and the sites that sell them.</p>
          <p className="caption-5 flex items-center gap-2 text-fg-subtle">
            <span aria-hidden className="size-1.5 rounded-full bg-accent" />
            Early preview. Components may still change.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {COLUMNS.map((col) => (
            <div key={col.title} className="grid content-start gap-3">
              <h2 className="caption-4 text-fg">{col.title}</h2>
              <ul className="grid">
                {col.links.map((link) => (
                  <li key={link.href}>
                    {link.href.startsWith("/") ? (
                      <Link href={link.href} className={linkClass}>
                        {link.label}
                      </Link>
                    ) : (
                      <a href={link.href} className={linkClass}>
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 pt-16 sm:px-6">
        <p className="caption-5 text-fg-subtle">© 2026 Helvane</p>
        <a href="#main" className="caption-5 rounded-inner text-fg-subtle transition-[color] duration-200 ease-standard hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          Back to top
        </a>
      </div>
      {/* The wordmark, cut by the bottom edge. Decorative: the name is already in the footer above. */}
      <p
        aria-hidden
        className="mx-auto mt-6 max-w-6xl translate-y-[18%] px-4 text-center font-normal text-[clamp(5rem,19vw,15rem)] text-fg leading-none tracking-[-0.06em] opacity-[0.07] select-none sm:px-6"
      >
        helvane
      </p>
    </footer>
  );
}
