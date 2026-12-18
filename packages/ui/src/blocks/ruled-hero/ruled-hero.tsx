import { cn } from "@helvane/core";
import type { ComponentProps, CSSProperties, ReactNode } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export interface RuledHeroAction {
  /** Button text. Verb first, e.g. "Start building". */
  label: string;
  /** Where the action goes. Renders a real `<a>`. */
  href: string;
  /** Optional icon after the label. Decorative: it gets `aria-hidden`. */
  icon?: ReactNode;
}

export interface RuledHeroProps extends Omit<ComponentProps<"section">, "title"> {
  /** Short mono label above the headline, e.g. "v0.4 · Blocks". */
  eyebrow?: ReactNode;
  /** First line of the headline, in the primary text colour. */
  title: ReactNode;
  /** Second line of the headline, in the muted text colour. Hierarchy comes from tone, not weight. */
  titleMuted?: ReactNode;
  /** One or two sentences under the headline. */
  description?: ReactNode;
  /** The one main action. Ink on paper (inverted fill), never the accent. */
  primaryAction?: RuledHeroAction;
  /** A quieter second action, drawn as a ghost button. */
  secondaryAction?: RuledHeroAction;
  /** Product illustration under the copy. `children` render in the same slot if `visual` is not set. */
  visual?: ReactNode;
  /** Grid cell size in px. Ticks, numbers and padding all follow it. Default 32. */
  cell?: number;
  /** Show the measurement rulers on the frame edges. Default true. */
  rulers?: boolean;
  /** Text alignment of the copy block. Default "start". */
  align?: "start" | "center";
  /** Where the visual sits. "side" puts it next to the copy when the hero is at least 64rem wide. Ignored when `align` is "center". Default "below". */
  visualPlacement?: "below" | "side";
}

/* ─────────────────────────────────────────────────────────────────────────
 * Layout constants
 * Every number that shapes the frame lives here.
 * ───────────────────────────────────────────────────────────────────────── */

const FRAME = {
  /** Width of each ruler strip in px (fits an 11px mono number). */
  ruler: 20,
  /** Length of a minor tick (every cell) in px. */
  minor: 4,
  /** Length of a major tick (every `majorEvery` cells) in px. */
  major: 9,
  /** A long tick and a number every 4th cell, like a cutting mat. */
  majorEvery: 4,
  /** Numbers rendered per ruler. The strip clips the ones that do not fit. */
  labels: 24,
  /** Default grid cell in px. */
  cell: 32,
} as const;

/** Ticks drawn with two repeating gradients, so a ruler costs no DOM per tick. */
function rulerStyle(cell: number, side: "top" | "bottom" | "left" | "right"): CSSProperties {
  const horizontal = side === "top" || side === "bottom";
  const dir = horizontal ? "to right" : "to bottom";
  const minor = `repeating-linear-gradient(${dir}, var(--hv-color-fg-subtle) 0 1px, transparent 1px ${cell}px)`;
  const major = `repeating-linear-gradient(${dir}, var(--hv-color-fg-muted) 0 1px, transparent 1px ${cell * FRAME.majorEvery}px)`;
  // Ticks grow from the edge that touches the grid.
  const edge = { top: "bottom", bottom: "top", left: "right", right: "left" }[side];
  return {
    backgroundImage: `${major}, ${minor}`,
    backgroundRepeat: "no-repeat",
    backgroundSize: horizontal
      ? `100% ${FRAME.major}px, 100% ${FRAME.minor}px`
      : `${FRAME.major}px 100%, ${FRAME.minor}px 100%`,
    backgroundPosition: horizontal ? `0 ${edge}, 0 ${edge}` : `${edge} 0, ${edge} 0`,
  };
}

/* ─────────────────────────────────────────────────────────────────────────
 * RuledHero
 * ───────────────────────────────────────────────────────────────────────── */

export function RuledHero({
  eyebrow,
  title,
  titleMuted,
  description,
  primaryAction,
  secondaryAction,
  visual,
  cell = FRAME.cell,
  rulers = true,
  align = "start",
  visualPlacement = "below",
  className,
  style,
  children,
  ...props
}: RuledHeroProps) {
  const gutter = rulers ? FRAME.ruler : 0;
  const illustration = visual ?? children;
  const centered = align === "center";
  const side = visualPlacement === "side" && !centered && illustration != null;

  return (
    <section
      data-slot="ruled-hero"
      className={cn("@container bg-bg text-fg", className)}
      style={{ ...style, "--hv-grid-size": `${cell}px` } as CSSProperties}
      {...props}
    >
      <div
        data-slot="ruled-hero-frame"
        // Under `@xl` the side rulers are hidden and their columns close, so the copy gets the full width.
        className="relative grid grid-cols-[0px_minmax(0,1fr)_0px] border-border border-y @xl:grid-cols-[var(--hv-ruler)_minmax(0,1fr)_var(--hv-ruler)]"
        style={{ "--hv-ruler": `${gutter}px`, gridTemplateRows: `${gutter}px auto ${gutter}px` } as CSSProperties}
      >
        {rulers && (
          <>
            <Corner className="col-start-1 row-start-1 border-b @xl:border-r" />
            <Ruler side="top" cell={cell} className="col-start-2 row-start-1 border-b" />
            <Corner className="col-start-3 row-start-1 border-b @xl:border-l" />
            <Ruler side="left" cell={cell} className="col-start-1 row-start-2 hidden border-r @xl:block" />
            <Ruler side="right" cell={cell} className="col-start-3 row-start-2 hidden border-l @xl:block" />
            <Corner className="col-start-1 row-start-3 border-t @xl:border-r" />
            <Ruler side="bottom" cell={cell} className="col-start-2 row-start-3 border-t" />
            <Corner className="col-start-3 row-start-3 border-t @xl:border-l" />
          </>
        )}

        <div
          data-slot="ruled-hero-body"
          className={cn(
            "col-start-2 row-start-2 flex flex-col gap-[var(--hv-grid-size)] bg-grid",
            // Padding snaps to whole cells, so the copy lines up with the grid.
            "px-[var(--hv-grid-size)] py-[calc(var(--hv-grid-size)*2)]",
            "@3xl:px-[calc(var(--hv-grid-size)*2)] @3xl:py-[calc(var(--hv-grid-size)*3)]",
            side && "@5xl:grid @5xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] @5xl:items-center @5xl:gap-[calc(var(--hv-grid-size)*2)]",
          )}
          data-layout={side ? "side" : "below"}
        >
          <div
            data-slot="ruled-hero-copy"
            className={cn("flex max-w-170 flex-col gap-6", centered && "mx-auto items-center text-center")}
          >
            {eyebrow && (
              <p data-slot="ruled-hero-eyebrow" className="label-mono flex items-center gap-2 text-fg-muted">
                <span aria-hidden className="size-1.5 rounded-full bg-accent" />
                {eyebrow}
              </p>
            )}
            <h1 data-slot="ruled-hero-title" className="display-2 @3xl:display-1 text-fg">
              <span className="block">{title}</span>
              {titleMuted && (
                <span data-slot="ruled-hero-title-muted" className="block text-fg-muted">
                  {titleMuted}
                </span>
              )}
            </h1>
            {description && (
              <p data-slot="ruled-hero-description" className="body-5 max-w-140 text-pretty text-fg-muted">
                {description}
              </p>
            )}
            {(primaryAction || secondaryAction) && (
              <div data-slot="ruled-hero-actions" className={cn("flex flex-wrap items-center gap-3 pt-2", centered && "justify-center")}>
                {primaryAction && <HeroLink action={primaryAction} variant="primary" />}
                {secondaryAction && <HeroLink action={secondaryAction} variant="ghost" />}
              </div>
            )}
          </div>

          {illustration && (
            <div data-slot="ruled-hero-visual" className="min-w-0">
              {illustration}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Parts
 * ───────────────────────────────────────────────────────────────────────── */

function HeroLink({ action, variant }: { action: RuledHeroAction; variant: "primary" | "ghost" }) {
  return (
    <a
      href={action.href}
      data-slot={variant === "primary" ? "ruled-hero-primary" : "ruled-hero-secondary"}
      className={cn(
        "group/btn title-4 inline-flex h-10 pointer-coarse:h-11 items-center justify-center gap-2 rounded-control px-4 outline-none",
        // `scale` is its own CSS property in Tailwind 4, so it is named here. The press is 200ms and can reverse mid-way.
        "transition-[background-color,color,scale] duration-200 ease-standard active:scale-[0.96] motion-reduce:transition-none",
        // A little less padding on the icon side, so the label looks centred.
        action.icon && "pr-3.5",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        variant === "primary"
          ? "bg-fg text-bg hover:bg-fg/85"
          : "border border-border-strong bg-bg text-fg hover:bg-surface-raised",
      )}
    >
      {action.label}
      {action.icon && (
        <span
          aria-hidden
          className="inline-flex shrink-0 items-center justify-center transition-[translate] duration-200 ease-standard group-hover/btn:translate-x-0.5 motion-reduce:transition-none"
        >
          {action.icon}
        </span>
      )}
    </a>
  );
}

function Ruler({ side, cell, className }: { side: "top" | "bottom" | "left" | "right"; cell: number; className?: string }) {
  const numbered = side === "top" || side === "left";
  const horizontal = side === "top" || side === "bottom";
  return (
    <div
      aria-hidden
      data-slot="ruled-hero-ruler"
      data-side={side}
      className={cn("relative overflow-hidden border-border", className)}
      style={rulerStyle(cell, side)}
    >
      {numbered &&
        Array.from({ length: FRAME.labels }, (_, i) => {
          const at = i * cell * FRAME.majorEvery;
          return (
            <span
              key={i}
              className="absolute font-mono text-fg-subtle tabular-nums"
              // 9px numbers: smaller than any text style on purpose, they are tick labels, not copy.
              style={
                horizontal
                  ? { left: at + 3, top: 1, fontSize: 9, lineHeight: "10px" }
                  : { top: at + 3, left: 2, fontSize: 9, lineHeight: "10px" }
              }
            >
              {i * FRAME.majorEvery}
            </span>
          );
        })}
    </div>
  );
}

function Corner({ className }: { className?: string }) {
  return <div aria-hidden data-slot="ruled-hero-corner" className={cn("border-border", className)} />;
}
