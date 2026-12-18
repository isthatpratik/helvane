import { cn } from "@helvane/core";
import { Pause, Play } from "runeicons-react";
import type { ComponentProps, CSSProperties, ReactNode } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Logo Rail
 * A "used by" strip. By default it is a still, ruled grid. With `marquee` it
 * becomes one slow line that loops. The line pauses on hover, on keyboard
 * focus and with the pause control, and it does not run for readers who ask
 * for reduced motion: they get a still, wrapped row.
 *
 * Server component. The pause control is a native checkbox read by CSS
 * (`:has`), so it needs no client JavaScript.
 * ───────────────────────────────────────────────────────────────────────── */

export interface LogoRailItem {
  /** Stable key. */
  id: string;
  /** Company name. It is the accessible name: the logo itself is treated as an image. */
  name: string;
  /** The logo: an inline SVG, an image or a text wordmark. Use `currentColor` so it follows the theme. */
  logo: ReactNode;
  /** Makes the logo a link, e.g. to a customer story. */
  href?: string;
}

export interface LogoRailProps extends Omit<ComponentProps<"section">, "children"> {
  /** The logos, in order. */
  items: LogoRailItem[];
  /** Short line above the logos, e.g. "Used by product teams at". Also the section's accessible name. */
  label?: ReactNode;
  /** Scroll the logos in one slow line instead of a grid. Default false. */
  marquee?: boolean;
  /** Seconds for one full loop of the marquee. Default 40. */
  duration?: number;
  /** Accessible name of the pause control. Default "Pause logo motion". */
  pauseLabel?: string;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Constants
 * ───────────────────────────────────────────────────────────────────────── */

/** The track holds the logos twice and moves left by one copy, so the loop ends where it began. */
const KEYFRAMES = "@keyframes hv-logo-rail{to{transform:translateX(-50%)}}";

/** Logos fade out at both edges of the marquee. */
const EDGE_MASK = "linear-gradient(to right, transparent, black 12%, black 88%, transparent)";

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

/* ─────────────────────────────────────────────────────────────────────────
 * LogoRail
 * ───────────────────────────────────────────────────────────────────────── */

export function LogoRail({
  items,
  label,
  marquee = false,
  duration = 40,
  pauseLabel = "Pause logo motion",
  className,
  ...props
}: LogoRailProps) {
  return (
    <section
      data-slot="logo-rail"
      data-layout={marquee ? "marquee" : "grid"}
      className={cn("group/rail @container text-fg", className)}
      {...props}
    >
      {(label || marquee) && (
        <div data-slot="logo-rail-header" className="flex min-h-7 items-center justify-between gap-4 pb-5">
          {label && (
            <p data-slot="logo-rail-label" className="label-mono text-fg-subtle">
              {label}
            </p>
          )}
          {marquee && <PauseControl label={pauseLabel} />}
        </div>
      )}

      {marquee ? (
        <div
          data-slot="logo-rail-viewport"
          className="group/view @container overflow-hidden border-border border-y motion-reduce:[mask-image:none]"
          style={{ maskImage: EDGE_MASK, WebkitMaskImage: EDGE_MASK }}
        >
          {/* React hoists this to <head> and keeps one copy, however many rails are on the page. */}
          <style href="hv-logo-rail" precedence="default">
            {KEYFRAMES}
          </style>
          <div
            data-slot="logo-rail-track"
            className={cn(
              // Linear on purpose: a marquee has to move at one constant speed, or it would seem to stop and start.
              "flex w-max animate-[hv-logo-rail_var(--hv-rail-duration)_linear_infinite]",
              "group-hover/view:[animation-play-state:paused] group-focus-within/view:[animation-play-state:paused]",
              "group-has-[input:checked]/rail:[animation-play-state:paused]",
              "motion-reduce:w-full motion-reduce:animate-none",
            )}
            style={{ "--hv-rail-duration": `${duration}s` } as CSSProperties}
          >
            <LogoRow items={items} />
            {/* The second copy only fills the loop. It is hidden from assistive tech and from the keyboard. */}
            <LogoRow items={items} copy />
          </div>
        </div>
      ) : (
        <div data-slot="logo-rail-frame" className="overflow-hidden border border-border">
          <ul data-slot="logo-rail-grid" className="-mr-px -mb-px grid grid-cols-2 @xl:grid-cols-3 @4xl:grid-cols-6">
            {items.map((item) => (
              <li key={item.id} data-slot="logo-rail-item" className="grid h-20 place-items-center border-border border-r border-b px-4">
                <Logo item={item} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Parts
 * ───────────────────────────────────────────────────────────────────────── */

function LogoRow({ items, copy = false }: { items: LogoRailItem[]; copy?: boolean }) {
  return (
    <ul
      data-slot="logo-rail-row"
      aria-hidden={copy || undefined}
      inert={copy || undefined}
      className={cn(
        // Each copy is at least as wide as the viewport, so a short list never shows a gap.
        "flex min-w-[100cqi] shrink-0 items-center justify-around",
        copy ? "motion-reduce:hidden" : "motion-reduce:min-w-0 motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center",
      )}
    >
      {items.map((item) => (
        <li key={item.id} data-slot="logo-rail-item" className="flex h-20 items-center px-6 @3xl:px-8">
          <Logo item={item} />
        </li>
      ))}
    </ul>
  );
}

function Logo({ item }: { item: LogoRailItem }) {
  const content = (
    <>
      <span aria-hidden className="inline-flex items-center">
        {item.logo}
      </span>
      <span className="sr-only">{item.name}</span>
    </>
  );
  const classes = "relative inline-flex items-center whitespace-nowrap text-fg-muted";
  if (item.href) {
    return (
      <a
        href={item.href}
        data-slot="logo-rail-logo"
        className={cn(
          classes,
          "rounded-inner transition-[color] duration-200 ease-standard hover:text-fg motion-reduce:transition-none",
          "pointer-coarse:min-h-11",
          FOCUS,
        )}
      >
        {content}
      </a>
    );
  }
  return (
    <span data-slot="logo-rail-logo" className={classes}>
      {content}
    </span>
  );
}

/** A checkbox drawn as an icon button. CSS reads its state to pause the track. */
function PauseControl({ label }: { label: string }) {
  const icon = "col-start-1 row-start-1 inline-flex transition-[opacity,scale] duration-200 ease-standard motion-reduce:transition-none";
  return (
    <label
      data-slot="logo-rail-pause"
      className={cn(
        // The visible button is 28px. The pseudo-element extends the hit area to 40px (44px on touch).
        "relative ml-auto grid size-7 pointer-coarse:size-11 cursor-pointer place-items-center rounded-control text-fg-muted after:absolute after:-inset-1.5 pointer-coarse:after:inset-0",
        "transition-[color,background-color,scale] duration-200 ease-standard hover:bg-tone-neutral-fill hover:text-fg active:scale-[0.96]",
        "has-focus-visible:ring-2 has-focus-visible:ring-ring motion-reduce:hidden",
      )}
    >
      <input type="checkbox" role="switch" aria-label={label} className="peer sr-only" />
      <span aria-hidden className={cn(icon, "peer-checked:scale-50 peer-checked:opacity-0")}>
        <Pause size={14} />
      </span>
      <span aria-hidden className={cn(icon, "scale-50 opacity-0 peer-checked:scale-100 peer-checked:opacity-100")}>
        <Play size={14} />
      </span>
    </label>
  );
}
