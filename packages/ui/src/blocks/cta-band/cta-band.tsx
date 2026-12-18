import { cn } from "@helvane/core";
import type { ComponentProps, ReactNode } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * CTA Band
 * The closing call to action of a page: a two-tone headline, one primary and
 * one secondary action and a short reassurance line, on a hairline grid or a
 * dot field. The pattern fades out behind the copy, so the text stays calm.
 *
 * Server component: no client JavaScript.
 * ───────────────────────────────────────────────────────────────────────── */

export interface CtaBandAction {
  /** Button text. Verb first, e.g. "Start for free". */
  label: string;
  /** Where the action goes. Renders a real `<a>`. */
  href: string;
  /** Optional icon after the label. Decorative: it gets `aria-hidden`. */
  icon?: ReactNode;
}

export interface CtaBandProps extends Omit<ComponentProps<"section">, "title" | "children"> {
  /** Short mono label above the headline. */
  eyebrow?: ReactNode;
  /** First line of the headline, in the primary text colour. */
  title: ReactNode;
  /** Second line of the headline, in the muted text colour. */
  titleMuted?: ReactNode;
  /** One sentence under the headline. */
  description?: ReactNode;
  /** The one main action. Ink on paper (inverted fill), never the accent. */
  primaryAction: CtaBandAction;
  /** A quieter second action, drawn as a ghost button. */
  secondaryAction?: CtaBandAction;
  /** A small line under the actions that removes a worry, e.g. "No card needed." */
  note?: ReactNode;
  /** Background motif. Default "grid". */
  pattern?: "grid" | "dots";
  /** Alignment of the copy. Default "center". */
  align?: "center" | "start";
}

/* ─────────────────────────────────────────────────────────────────────────
 * Constants
 * ───────────────────────────────────────────────────────────────────────── */

/** The motif is clear behind the copy and full strength at the edges. */
const MASK = {
  center: "radial-gradient(ellipse 60% 70% at 50% 50%, transparent 30%, black 100%)",
  start: "linear-gradient(to right, transparent 25%, black 100%)",
} as const;

const BUTTON = cn(
  "group/btn title-4 inline-flex h-10 pointer-coarse:h-11 items-center justify-center gap-2 rounded-control px-4 outline-none",
  "transition-[background-color,color,scale] duration-200 ease-standard active:scale-[0.96] motion-reduce:transition-none",
  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
);

/* ─────────────────────────────────────────────────────────────────────────
 * CtaBand
 * ───────────────────────────────────────────────────────────────────────── */

export function CtaBand({
  eyebrow,
  title,
  titleMuted,
  description,
  primaryAction,
  secondaryAction,
  note,
  pattern = "grid",
  align = "center",
  className,
  ...props
}: CtaBandProps) {
  const centered = align === "center";
  return (
    <section
      data-slot="cta-band"
      data-pattern={pattern}
      className={cn("@container relative isolate overflow-hidden border border-border bg-bg text-fg", className)}
      {...props}
    >
      <div
        aria-hidden
        data-slot="cta-band-pattern"
        className={cn("pointer-events-none absolute inset-0 -z-10", pattern === "grid" ? "bg-grid" : "bg-dots")}
        style={{ maskImage: MASK[align], WebkitMaskImage: MASK[align] }}
      />
      {/* Corner brackets, like crop marks. */}
      <Bracket className="top-3 left-3 border-t border-l" />
      <Bracket className="top-3 right-3 border-t border-r" />
      <Bracket className="bottom-3 left-3 border-b border-l" />
      <Bracket className="right-3 bottom-3 border-r border-b" />

      <div
        data-slot="cta-band-body"
        className={cn(
          "flex flex-col gap-6 px-6 py-16 @3xl:px-12 @3xl:py-24",
          centered && "items-center text-center",
        )}
      >
        {eyebrow && (
          <p data-slot="cta-band-eyebrow" className="label-mono flex items-center gap-2 text-fg-muted">
            <span aria-hidden className="size-1.5 rounded-full bg-accent" />
            {eyebrow}
          </p>
        )}
        <h2 data-slot="cta-band-title" className="display-3 @2xl:display-2 @5xl:display-1 max-w-3xl">
          <span className="block">{title}</span>
          {titleMuted && (
            <span data-slot="cta-band-title-muted" className="block text-fg-muted">
              {titleMuted}
            </span>
          )}
        </h2>
        {description && (
          <p data-slot="cta-band-description" className="body-5 max-w-lg text-pretty text-fg-muted">
            {description}
          </p>
        )}
        <div data-slot="cta-band-actions" className={cn("flex flex-wrap items-center gap-3 pt-2", centered && "justify-center")}>
          <ActionLink action={primaryAction} variant="primary" />
          {secondaryAction && <ActionLink action={secondaryAction} variant="ghost" />}
        </div>
        {note && (
          <p data-slot="cta-band-note" className="caption-5 text-fg-subtle">
            {note}
          </p>
        )}
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Parts
 * ───────────────────────────────────────────────────────────────────────── */

function ActionLink({ action, variant }: { action: CtaBandAction; variant: "primary" | "ghost" }) {
  return (
    <a
      href={action.href}
      data-slot={variant === "primary" ? "cta-band-primary" : "cta-band-secondary"}
      className={cn(
        BUTTON,
        // A little less padding on the icon side, so the label looks centred.
        action.icon && "pr-3.5",
        variant === "primary" ? "bg-fg text-bg hover:bg-fg/85" : "border border-border-strong bg-bg text-fg hover:bg-surface-raised",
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

function Bracket({ className }: { className: string }) {
  return <span aria-hidden data-slot="cta-band-bracket" className={cn("pointer-events-none absolute size-2 border-border-strong", className)} />;
}
