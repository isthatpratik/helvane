import { cn } from "@helvane/core";
import { ArrowUpRight } from "runeicons-react";
import type { ComponentProps, CSSProperties, ReactNode } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export interface FooterLink {
  /** Link text. */
  label: string;
  /** Destination. Every link is a real `<a>`. */
  href: string;
  /** Opens in a new tab and shows a small arrow. */
  external?: boolean;
  /** A short tag after the label, e.g. "New" or "Hiring". */
  badge?: string;
}

export interface FooterColumn {
  /** Column heading, e.g. "Product". */
  title: string;
  links: FooterLink[];
}

export interface FooterStatus {
  /** e.g. "All systems normal". */
  label: string;
  /** Link to your status page. */
  href?: string;
  /** Colour of the dot. The label always carries the meaning too. Default "success". */
  tone?: "success" | "warning" | "danger";
}

export interface IndexFooterProps extends Omit<ComponentProps<"footer">, "children"> {
  /** Link columns: the index. Two to five work best. */
  columns: FooterColumn[];
  /** The giant word on the dot band, usually your product name. Decorative, hidden from screen readers. */
  wordmark: string;
  /** One line about the product, shown next to the index. */
  tagline?: ReactNode;
  /** Extra content under the tagline, e.g. a newsletter form. */
  aside?: ReactNode;
  /** Small links in the bottom row, e.g. privacy and terms. */
  legal?: FooterLink[];
  /** Copyright line, e.g. "© 2026 Tessel Labs, Inc." */
  copyright?: ReactNode;
  /** Status line in mono with a dot. */
  status?: FooterStatus;
  /** Halftone cell size in px. Default 6. */
  dotSize?: number;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Constants
 * ───────────────────────────────────────────────────────────────────────── */

/** The wordmark scales with the footer's width (container units) and stops at 16rem. */
const WORDMARK_SIZE = "clamp(4rem, 24cqi, 16rem)";

/** The dot band fades in from the top, so the texture rises under the wordmark. */
const BAND_MASK = "linear-gradient(to bottom, transparent, black 70%)";

const STATUS_DOT = {
  success: "bg-tone-success-fg",
  warning: "bg-tone-warning-fg",
  danger: "bg-tone-danger-fg",
} as const;

const LINK =
  "group/link rounded-inner outline-none transition-[color] duration-200 ease-standard motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

/* ─────────────────────────────────────────────────────────────────────────
 * IndexFooter
 * ───────────────────────────────────────────────────────────────────────── */

export function IndexFooter({
  columns,
  wordmark,
  tagline,
  aside,
  legal,
  copyright,
  status,
  dotSize = 6,
  className,
  ...props
}: IndexFooterProps) {
  return (
    <footer data-slot="index-footer" className={cn("@container overflow-hidden bg-bg text-fg", className)} {...props}>
      {/* Index */}
      <div
        data-slot="index-footer-index"
        className="grid gap-12 border-border border-t px-6 pt-12 pb-12 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] @3xl:px-10 @3xl:pt-16 @3xl:pb-16"
      >
        <div data-slot="index-footer-intro" className="flex max-w-80 flex-col gap-6">
          {tagline && <p className="body-5 text-pretty text-fg-muted">{tagline}</p>}
          {aside}
        </div>
        <nav aria-label="Footer" data-slot="index-footer-nav">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-10 @xl:grid-cols-3 @5xl:grid-cols-4">
            {columns.map((col) => (
              <li key={col.title} data-slot="index-footer-column" className="flex flex-col gap-4">
                <h2 className="label-mono text-fg-subtle">{col.title}</h2>
                <ul className="flex flex-col gap-2.5 pointer-coarse:gap-0">
                  {col.links.map((link) => (
                    <li key={link.href + link.label}>
                      <FooterAnchor link={link} className="body-6 inline-flex pointer-coarse:min-h-11 items-center gap-1.5 text-fg-muted hover:text-fg" />
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Dot band with the wordmark sitting on it */}
      <div data-slot="index-footer-band" className="relative overflow-hidden pt-12">
        <div
          aria-hidden
          data-slot="index-footer-dots"
          className="absolute inset-0 bg-dots"
          style={{ "--hv-dots-size": `${dotSize}px`, maskImage: BAND_MASK, WebkitMaskImage: BAND_MASK } as CSSProperties}
        />
        <p
          aria-hidden
          data-slot="index-footer-wordmark"
          className="relative translate-y-[0.12em] select-none px-4 text-center font-light text-fg leading-none tracking-tighter @3xl:px-8"
          style={{ fontSize: WORDMARK_SIZE }}
        >
          {wordmark}
        </p>
      </div>

      {/* Legal row */}
      <div
        data-slot="index-footer-legal"
        className="relative flex flex-col gap-4 border-border border-t bg-bg px-6 py-5 @3xl:flex-row @3xl:items-center @3xl:justify-between @3xl:px-10"
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {copyright && <p className="caption-5 text-fg-subtle">{copyright}</p>}
          {legal && legal.length > 0 && (
            <ul className="flex flex-wrap gap-x-4 gap-y-2 pointer-coarse:gap-y-0">
              {legal.map((link) => (
                <li key={link.href + link.label}>
                  <FooterAnchor link={link} className="caption-5 inline-flex pointer-coarse:min-h-11 items-center text-fg-subtle hover:text-fg" />
                </li>
              ))}
            </ul>
          )}
        </div>
        {status && <StatusLine status={status} />}
      </div>
    </footer>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Parts
 * ───────────────────────────────────────────────────────────────────────── */

function FooterAnchor({ link, className }: { link: FooterLink; className?: string }) {
  return (
    <a
      href={link.href}
      data-slot="index-footer-link"
      className={cn(LINK, className)}
      {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}
    >
      {link.label}
      {link.badge && (
        <span data-slot="index-footer-badge" className="label-mono rounded-inner bg-tone-accent-fill px-1.5 text-tone-accent-fg">
          {link.badge}
        </span>
      )}
      {link.external && (
        <>
          <span
            aria-hidden
            className="inline-flex shrink-0 text-fg-subtle transition-[translate,color] duration-200 ease-standard group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 group-hover/link:text-fg motion-reduce:transition-none"
          >
            <ArrowUpRight size={12} />
          </span>
          <span className="sr-only"> (opens in a new tab)</span>
        </>
      )}
    </a>
  );
}

function StatusLine({ status }: { status: FooterStatus }) {
  const tone = status.tone ?? "success";
  const content = (
    <>
      <span aria-hidden className="relative inline-flex size-1.5">
        {/* A slow ring on the dot while all is well: the line is live. It stops for reduced motion. */}
        {tone === "success" && (
          <span className={cn("absolute inset-0 animate-breathe-ring rounded-full motion-reduce:hidden", STATUS_DOT[tone])} />
        )}
        <span className={cn("relative size-1.5 rounded-full", STATUS_DOT[tone])} />
      </span>
      {status.label}
    </>
  );
  const classes = "label-mono inline-flex pointer-coarse:min-h-11 items-center gap-2 text-fg-muted";
  return status.href ? (
    <a href={status.href} data-slot="index-footer-status" data-tone={tone} className={cn(classes, LINK, "hover:text-fg")}>
      {content}
    </a>
  ) : (
    <p data-slot="index-footer-status" data-tone={tone} className={classes}>
      {content}
    </p>
  );
}
