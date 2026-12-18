"use client";

import { cn } from "@helvane/core";
import { Children, type ComponentProps, createContext, type CSSProperties, isValidElement, type ReactNode, use, useMemo } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Halftone Avatar
 * A placeholder avatar made from a string: a name, an email or an ID. A hash
 * picks a tone and a dot composition (a radial dot, a sweep, a split or a
 * ripple) and draws it as SVG dots on a small grid. The same string always
 * gives the same avatar, on the server and in the browser.
 *
 * Plain SVG, no canvas, no effects: it renders on the server and stays crisp
 * at any pixel ratio. Colours come from the theme tones, so it follows light
 * and dark.
 * ───────────────────────────────────────────────────────────────────────── */

export type HalftoneAvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
export type HalftoneAvatarShape = "circle" | "square";
export type HalftoneAvatarTone = "accent" | "info" | "success" | "warning" | "danger" | "neutral";
export type HalftoneAvatarPattern = "radial" | "sweep" | "split" | "ripple";

/** Box size and dot grid per size. More cells on larger avatars keep the dots about 3–5px apart. */
const SIZES: Record<HalftoneAvatarSize, { box: string; cells: number; text: string; overlap: string }> = {
  xs: { box: "size-4", cells: 5, text: "text-[0.5rem]", overlap: "-ml-1" },
  sm: { box: "size-6", cells: 7, text: "text-[0.625rem]", overlap: "-ml-1.5" },
  md: { box: "size-8", cells: 8, text: "text-xs", overlap: "-ml-2" },
  lg: { box: "size-12", cells: 10, text: "text-base", overlap: "-ml-3" },
  xl: { box: "size-16", cells: 12, text: "text-xl", overlap: "-ml-4" },
};

/** Literal class names per tone, so Tailwind can see them. */
const TONES: Record<HalftoneAvatarTone, { fill: string; dot: string; text: string }> = {
  accent: { fill: "bg-tone-accent-fill", dot: "fill-tone-accent-fg", text: "text-tone-accent-fg" },
  info: { fill: "bg-tone-info-fill", dot: "fill-tone-info-fg", text: "text-tone-info-fg" },
  success: { fill: "bg-tone-success-fill", dot: "fill-tone-success-fg", text: "text-tone-success-fg" },
  warning: { fill: "bg-tone-warning-fill", dot: "fill-tone-warning-fg", text: "text-tone-warning-fg" },
  danger: { fill: "bg-tone-danger-fill", dot: "fill-tone-danger-fg", text: "text-tone-danger-fg" },
  neutral: { fill: "bg-tone-neutral-fill", dot: "fill-tone-neutral-fg", text: "text-tone-neutral-fg" },
};

const TONE_ORDER: HalftoneAvatarTone[] = ["accent", "info", "success", "warning", "danger", "neutral"];
const PATTERNS: HalftoneAvatarPattern[] = ["radial", "sweep", "split", "ripple"];

/** Dots smaller than this share of a cell are left out. */
const MIN_DOT = 0.12;
/** Largest dot, as a share of a cell. Below 1 so neighbours never touch. */
const MAX_DOT = 0.86;

/* ─────────────────────────────────────────────────────────────────────────
 * Hash and composition
 * ───────────────────────────────────────────────────────────────────────── */

/** FNV-1a, 32 bit. Stable across runtimes. */
function hashString(input: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** A stream of numbers from 0 to 1 that depends only on the hash. */
function stream(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Dot {
  x: number;
  y: number;
  r: number;
}

/** Dot centres and radii for a grid of `n` cells, in cell units (the SVG viewBox is n × n). */
function compose(seed: number, n: number, pattern: HalftoneAvatarPattern, knockout: boolean): Dot[] {
  const rand = stream(seed);
  const angle = rand() * Math.PI * 2;
  const ox = 0.25 + rand() * 0.5;
  const oy = 0.25 + rand() * 0.5;
  const reach = 0.55 + rand() * 0.35;
  const freq = 2.2 + rand() * 1.6;
  const phase = rand() * Math.PI * 2;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const dots: Dot[] = [];
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      // Cell centre in 0..1.
      const u = (i + 0.5) / n;
      const v = (j + 0.5) / n;
      const d = Math.hypot(u - ox, v - oy);
      let value: number;
      if (pattern === "radial") value = 1 - d / reach;
      else if (pattern === "sweep") value = 0.5 + ((u - 0.5) * cos + (v - 0.5) * sin) * 1.1;
      else if (pattern === "split") {
        const side = (u - ox) * cos + (v - oy) * sin;
        value = side > 0 ? 0.9 - side * 0.5 : 0.32 + side * 0.4;
      } else value = 0.5 + 0.5 * Math.cos(d * freq * Math.PI * 2 + phase) * (1 - d * 0.6);
      // Leave room for initials: shrink the dots in the middle.
      if (knockout) {
        // A wide ellipse fits two letters. Dots inside drop out, dots on its rim shrink.
        const c = Math.hypot((u - 0.5) / 0.44, (v - 0.5) / 0.3);
        if (c < 1) value = 0;
        else if (c < 1.35) value *= (c - 1) / 0.35;
      }
      value = Math.min(1, Math.max(0, value));
      if (value < MIN_DOT) continue;
      // Round so the server and the browser print the same number: their maths can differ in the last digits.
      dots.push({ x: i + 0.5, y: j + 0.5, r: Math.round(value * MAX_DOT * 500) / 1000 });
    }
  }
  return dots;
}

/** "Ada Lovelace" → "AL", "grace.hopper@navy.mil" → "GH", "ops" → "O". */
export function initialsOf(name: string) {
  const local = name.includes("@") ? (name.split("@")[0] ?? name) : name;
  const words = local.split(/[\s._-]+/).filter(Boolean);
  const first = words[0]?.[0] ?? "";
  const second = words.length > 1 ? (words[words.length - 1]?.[0] ?? "") : "";
  return (first + second).toUpperCase();
}

/* ─────────────────────────────────────────────────────────────────────────
 * Avatar
 * ───────────────────────────────────────────────────────────────────────── */

const GroupContext = createContext<{ size?: HalftoneAvatarSize; shape?: HalftoneAvatarShape } | null>(null);

export interface HalftoneAvatarProps extends Omit<ComponentProps<"span">, "children"> {
  /** The person or thing it stands for. Used as the accessible name and, without `seed`, as the hash input. */
  name: string;
  /** Hash input when it should differ from `name`, for example a user ID or an email. */
  seed?: string;
  /** 16, 24, 32, 48 or 64px. Default `md`, or the group's size. */
  size?: HalftoneAvatarSize;
  /** `circle` (default) or `square` with control rounding. */
  shape?: HalftoneAvatarShape;
  /** Show initials over the dots. `true` derives them from `name`; a string sets them. */
  initials?: boolean | string;
  /** Override the tone the hash picks. */
  tone?: HalftoneAvatarTone;
  /** Override the composition the hash picks. */
  pattern?: HalftoneAvatarPattern;
}

export function HalftoneAvatar({
  name,
  seed,
  size: sizeProp,
  shape: shapeProp,
  initials = false,
  tone: toneProp,
  pattern: patternProp,
  className,
  ...props
}: HalftoneAvatarProps) {
  const group = use(GroupContext);
  const size = sizeProp ?? group?.size ?? "md";
  const shape = shapeProp ?? group?.shape ?? "circle";
  const s = SIZES[size];
  const hash = hashString(seed ?? name);
  const tone = toneProp ?? TONE_ORDER[hash % TONE_ORDER.length] ?? "neutral";
  const pattern = patternProp ?? PATTERNS[(hash >>> 8) % PATTERNS.length] ?? "radial";
  const label = typeof initials === "string" ? initials : initials ? initialsOf(name) : "";
  // At 16px there is room for one letter only.
  const text = size === "xs" ? label.slice(0, 1) : label.slice(0, 2);
  const dots = useMemo(() => compose(hash, s.cells, pattern, Boolean(text)), [hash, s.cells, pattern, text]);
  const t = TONES[tone];

  return (
    <span
      role="img"
      aria-label={name}
      title={name}
      data-slot="halftone-avatar"
      data-tone={tone}
      data-pattern={pattern}
      className={cn(
        "relative inline-grid shrink-0 select-none place-items-center overflow-hidden",
        // A hairline inside the edge, so a pale tone still has a clear outline on a pale surface.
        "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-inset after:ring-border after:content-['']",
        s.box,
        t.fill,
        shape === "circle" ? "rounded-full" : size === "xs" || size === "sm" ? "rounded-inner" : "rounded-control",
        className,
      )}
      {...props}
    >
      <svg
        data-slot="halftone-avatar-dots"
        aria-hidden
        viewBox={`0 0 ${s.cells} ${s.cells}`}
        className={cn("absolute inset-0 size-full", t.dot)}
      >
        {dots.map((d) => (
          <circle key={`${d.x}-${d.y}`} cx={d.x} cy={d.y} r={d.r} />
        ))}
      </svg>
      {text ? (
        <span
          data-slot="halftone-avatar-initials"
          aria-hidden
          className={cn("relative font-medium leading-none tracking-tight", s.text, t.text)}
        >
          {text}
        </span>
      ) : null}
    </span>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Group
 * ───────────────────────────────────────────────────────────────────────── */

export interface HalftoneAvatarGroupProps extends ComponentProps<"div"> {
  /** `HalftoneAvatar` elements, in order. */
  children: ReactNode;
  /** Show at most this many, then a "+N" chip. Default 4. */
  max?: number;
  /** Size for every avatar in the group. Default `md`. */
  size?: HalftoneAvatarSize;
  /** Shape for every avatar in the group. Default `circle`. */
  shape?: HalftoneAvatarShape;
  /** Accessible name for the group, for example "Reviewers". */
  label?: string;
  /**
   * Colour of the gap between overlapping avatars, as any CSS colour. Set it to the surface the group sits on,
   * for example `"var(--hv-color-surface)"` inside a card. Default the page background token.
   */
  ring?: string;
}

export function HalftoneAvatarGroup({
  children,
  max = 4,
  size = "md",
  shape = "circle",
  label = "People",
  ring = "var(--hv-color-bg)",
  className,
  style,
  ...props
}: HalftoneAvatarGroupProps) {
  const items = Children.toArray(children);
  const shown = items.slice(0, Math.max(0, max));
  const rest = items.length - shown.length;
  const s = SIZES[size];
  const round = shape === "circle" ? "rounded-full" : size === "xs" || size === "sm" ? "rounded-inner" : "rounded-control";
  const ctx = useMemo(() => ({ size, shape }), [size, shape]);

  return (
    <GroupContext value={ctx}>
      <div
        role="group"
        aria-label={label}
        data-slot="halftone-avatar-group"
        className={cn("flex items-center", className)}
        style={{ "--hv-avatar-ring": ring, ...style } as CSSProperties}
        {...props}
      >
        {shown.map((child, i) => (
          <span
            key={isValidElement(child) ? child.key : i}
            data-slot="halftone-avatar-group-item"
            className={cn("inline-flex ring-2 ring-(--hv-avatar-ring)", round, i > 0 && s.overlap)}
          >
            {child}
          </span>
        ))}
        {rest > 0 ? (
          <span
            role="img"
            aria-label={`${rest} more`}
            data-slot="halftone-avatar-group-overflow"
            className={cn(
              "inline-grid shrink-0 place-items-center bg-surface-raised font-medium tabular-nums text-fg-muted ring-2 ring-(--hv-avatar-ring)",
              s.box,
              s.text,
              round,
              shown.length > 0 && s.overlap,
            )}
          >
            <span aria-hidden>+{rest}</span>
          </span>
        ) : null}
      </div>
    </GroupContext>
  );
}
