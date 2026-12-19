"use client";

import { cn } from "@helvane/core";
import { ArrowUpRight, CircleCheckPixelated, SendPixelated } from "runeicons-react";
import { type ReactNode, type Ref, useCallback, useEffect, useRef } from "react";
import { DitherWave, type DitherWaveHandle, type DitherWaveProps } from "../dither-wave";

/*
 * Three cards, each a state change. `children` is the first state and `reveal` the next.
 * The button marked data-dw-origin is where the wave starts: it turns to dots, then the
 * wave leaves it and crosses the card. Elements marked data-dw are pulled and split as
 * the wave takes them, and rise in as it uncovers the next state.
 * Nothing plays on its own: each card plays when you press its button.
 *
 *   <DitherWave trigger="origin" cover="auto" reveal={<NextState />}>
 *     <FirstState />  (holds a <button data-dw-origin>)
 *   </DitherWave>
 */

/** Wave colours from the theme: accent into the chart ramp. Read at the start of each play, so they follow light and dark. */
export const THEME_RAMP = ["var(--hv-color-accent)", "var(--hv-chart-1)", "var(--hv-chart-5)", "var(--hv-chart-2)"] as const;

/** The values the effect was tuned to for these cards. */
const TUNED = { pitch: 4, trail: 110, delay: 280, duration: 1500, fadeOut: 1100, easing: "cubic", flicker: 90 } as const;
const BASE = { trigger: "origin", cover: "auto", glitch: true, colors: THEME_RAMP, ...TUNED } as const;
/** With autoplay or replay, each card is pressed a beat apart, in ms. */
const STARTS = [400, 520, 760];
/** One autoplay round, in ms. */
const CYCLE = 6000;

type CardProps = Omit<DitherWaveProps, "children" | "reveal"> & { ref?: Ref<DitherWaveHandle> };

/* ── Shared parts ─────────────────────────────────────────────────────── */

const card = "border border-border bg-surface text-fg";
/** The pressed origin turns into a 4px checker of dots in the text colour, before the wave leaves it. */
const dotted =
  "data-[dw-pressed]:[background:conic-gradient(var(--hv-color-fg)_25%,transparent_0_50%,var(--hv-color-fg)_0_75%,transparent_0)_0_0/4px_4px]";
const press =
  "transition-[scale,background-color,color] duration-150 ease-standard active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:active:scale-100";
const primary = cn("group/btn flex h-10 w-full items-center justify-center gap-1.5 rounded-control bg-fg title-4 text-bg pointer-coarse:h-11", press, dotted);
const secondary = cn(
  "group/btn flex h-10 w-full items-center justify-center gap-1.5 rounded-control bg-surface-raised title-4 text-fg hover:bg-fg-faint pointer-coarse:h-11",
  press,
  dotted,
);
/** The label stays readable on the dots. */
const label = "rounded-inner px-1 group-data-[dw-pressed]/btn:bg-surface group-data-[dw-pressed]/btn:text-fg";

function Hero({ value, unit }: { value: string; unit: string }) {
  return (
    <div data-dw className="flex items-baseline justify-center gap-1.5">
      <span className="font-mono display-3 tabular-nums">{value}</span>
      <span className="caption-5 text-fg-muted">{unit}</span>
    </div>
  );
}

function Well({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div data-dw className={cn("rounded-control bg-surface-raised px-3 py-1", className)}>
      {children}
    </div>
  );
}

function Row({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2">
      <span className="caption-5 text-fg-muted">{k}</span>
      <span className="truncate caption-4 tabular-nums">{v}</span>
    </div>
  );
}

function Icon({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span data-dw aria-hidden className={cn("inline-flex shrink-0", className)}>
      {children}
    </span>
  );
}

/** Bar widths for the boarding pass code: bar, gap, bar, gap… Fixed, so server and client draw the same. */
const BARS = [2, 1, 1, 2, 3, 1, 1, 1, 2, 2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 1, 2, 2, 1, 1, 3, 2, 1, 1, 1, 3, 1, 2, 2, 1, 1, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 1, 2, 3, 1, 1, 2, 1, 2];
const BAR_TOTAL = BARS.reduce((s, n) => s + n, 0);

function Barcode() {
  let x = 0;
  return (
    <svg data-dw aria-hidden viewBox={`0 0 ${BAR_TOTAL} 10`} preserveAspectRatio="none" className="block h-8 w-full text-fg">
      {BARS.map((w, i) => {
        const at = x;
        x += w;
        return i % 2 === 0 ? <rect key={at} x={at} y={0} width={w} height={10} fill="currentColor" /> : null;
      })}
    </svg>
  );
}

/* ── Boarding pass ────────────────────────────────────────────────────── */

const passFace = "flex h-full flex-col p-3";
const passTop = "flex flex-1 flex-col items-center justify-center gap-1.5 px-2 pt-5 pb-6 text-center";

export function BoardingCard({ className, ...p }: CardProps) {
  return (
    <DitherWave
      {...BASE}
      {...p}
      className={cn(card, "rounded-overlay", className)}
      reveal={
        <div className={passFace}>
          <div className={passTop}>
            <Icon className="mb-1 text-accent-fg">
              <CircleCheckPixelated size={28} />
            </Icon>
            <p data-dw className="caption-5 text-fg-muted">
              Boarding pass · Inês Duarte
            </p>
            <Hero value="07:25" unit="boarding" />
          </div>
          <Well className="pt-2 pb-3">
            <dl className="grid grid-cols-3 gap-2 pb-3">
              <div>
                <dt className="caption-5 text-fg-muted">Gate</dt>
                <dd className="caption-4">C14</dd>
              </div>
              <div className="text-center">
                <dt className="caption-5 text-fg-muted">Seat</dt>
                <dd className="caption-4">21C</dd>
              </div>
              <div className="text-right">
                <dt className="caption-5 text-fg-muted">Group</dt>
                <dd className="caption-4">2</dd>
              </div>
            </dl>
            <Barcode />
          </Well>
          <button type="button" data-dw className={cn(secondary, "mt-3")}>
            Add to wallet
          </button>
        </div>
      }
    >
      <div className={passFace}>
        <div className={passTop}>
          <Icon className="mb-1 text-fg">
            <SendPixelated size={28} />
          </Icon>
          <p data-dw className="caption-5 text-fg-muted">
            FR 418 · Porto to Berlin
          </p>
          <Hero value="07:55" unit="departs" />
        </div>
        <Well>
          <Row k="Passenger" v="Inês Duarte" />
          <Row k="Seat" v="21C · Aisle" />
          <Row k="Bags" v="1 cabin, 1 checked" />
        </Well>
        <button type="button" data-dw data-dw-origin className={cn(primary, "mt-3")}>
          <span className={label}>Check in</span>
        </button>
      </div>
    </DitherWave>
  );
}

/* ── Release ──────────────────────────────────────────────────────────── */

const releaseFace = "flex h-full flex-col p-3";
const releaseHead = "flex items-center justify-between gap-3 px-1 pt-1";

export function ReleaseCard({ className, ...p }: CardProps) {
  return (
    <DitherWave
      {...BASE}
      {...p}
      className={cn(card, "rounded-overlay", className)}
      reveal={
        <div className={releaseFace}>
          <div className={releaseHead}>
            <span data-dw className="inline-flex items-center gap-2 title-4">
              <span aria-hidden className="size-1.5 rounded-full bg-accent" />
              Live in production
            </span>
            <span data-dw className="caption-5 text-fg-subtle tabular-nums">
              Took 41 s
            </span>
          </div>
          <div className="flex flex-1 items-center justify-center py-5">
            <Hero value="3.1.0" unit="is live" />
          </div>
          <Well>
            <Row k="Traffic" v="100%" />
            <Row k="Roll back to" v="3.0.2, one click" />
          </Well>
          <button type="button" data-dw className={cn(secondary, "mt-3")}>
            Open site
            <span aria-hidden className="inline-flex shrink-0 text-fg-muted">
              <ArrowUpRight size={14} />
            </span>
          </button>
        </div>
      }
    >
      <div className={releaseFace}>
        <div className={releaseHead}>
          <span data-dw className="title-4">
            Release to production
          </span>
          <span data-dw className="font-mono caption-5 text-fg-subtle">
            helvane-docs
          </span>
        </div>
        <div className="flex flex-1 items-center justify-center py-5">
          <Hero value="3.1.0" unit="ready" />
        </div>
        <Well>
          <Row k="Changes" v="18 commits from main" />
          <Row k="Checks" v="31 of 31 passed" />
        </Well>
        <button type="button" data-dw data-dw-origin className={cn(primary, "mt-3")}>
          <span className={label}>Release 3.1.0</span>
        </button>
      </div>
    </DitherWave>
  );
}

/* ── Call ─────────────────────────────────────────────────────────────── */

const PEOPLE = [
  { initials: "NA", tone: "bg-tone-accent-fill text-tone-accent-fg" },
  { initials: "SM", tone: "bg-tone-info-fill text-tone-info-fg" },
  { initials: "KO", tone: "bg-tone-warning-fill text-tone-warning-fg" },
];

function Faces({ withYou }: { withYou?: boolean }) {
  const list = withYou ? [...PEOPLE, { initials: "You", tone: "bg-fg text-bg" }] : PEOPLE;
  return (
    <span data-dw aria-hidden className="flex shrink-0 -space-x-1.5">
      {list.map((p) => (
        <span key={p.initials} className={cn("grid size-8 place-items-center rounded-full label-mono ring-2 ring-surface", p.tone)}>
          {p.initials}
        </span>
      ))}
    </span>
  );
}

const callFace = "flex h-full items-center gap-3 py-2 pr-2 pl-2.5";
const pill = "h-9 w-auto shrink-0 rounded-full px-4 pointer-coarse:h-11";

export function CallCard({ className, ...p }: CardProps) {
  return (
    <DitherWave
      {...BASE}
      {...p}
      className={cn(card, "rounded-full", className)}
      reveal={
        <div className={callFace}>
          <Faces withYou />
          <div className="min-w-0 flex-1">
            <p data-dw className="flex items-center gap-1.5 title-4">
              <span aria-hidden className="size-1.5 rounded-full bg-accent" />
              You&apos;re in
            </p>
            <p data-dw className="truncate caption-5 text-fg-muted">
              Design review · 4 on the call
            </p>
          </div>
          <button type="button" data-dw data-dw-origin className={cn(secondary, pill)}>
            <span className={label}>Leave</span>
          </button>
        </div>
      }
    >
      <div className={callFace}>
        <Faces />
        <div className="min-w-0 flex-1">
          <p data-dw className="truncate title-4">
            Design review
          </p>
          <p data-dw className="truncate caption-5 text-fg-muted">
            Noor, Sam and Kai are waiting
          </p>
        </div>
        <button type="button" data-dw data-dw-origin className={cn(primary, pill)}>
          <span className={label}>Join</span>
        </button>
      </div>
    </DitherWave>
  );
}

/* ── The group ────────────────────────────────────────────────────────── */

export interface DitherWaveCardsProps {
  /** Opt in: press the three buttons a beat apart, every 6 s, while the cards are on-screen. Off by default and with reduced motion. */
  autoPlay?: boolean;
  /** Change it to reset the cards and play all three once. */
  replayKey?: number;
  /** Change it to put every card back in its first state. */
  resetKey?: number;
  /** Passed to every card, for example `colors`, `shape` or `dot`. */
  wave?: Partial<CardProps>;
}

/** A boarding pass, a release card and a call pill. Press a card's button to play its wave. */
export default function DitherWaveCards({ autoPlay = false, replayKey = 0, resetKey = 0, wave }: DitherWaveCardsProps) {
  const a = useRef<DitherWaveHandle>(null);
  const b = useRef<DitherWaveHandle>(null);
  const c = useRef<DitherWaveHandle>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const onScreen = useRef(true);
  const handles = useCallback(() => [a, b, c].map((r) => r.current).filter((h): h is DitherWaveHandle => h != null), []);

  // Skip autoplay rounds while the group is off-screen, so three canvases do not draw for nobody.
  useEffect(() => {
    const el = groupRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      onScreen.current = entry?.isIntersecting ?? true;
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  /** Reset all three, then press their buttons a beat apart. */
  const replay = useCallback(() => {
    timers.current.forEach(clearTimeout);
    const all = [a, b, c].map((r) => r.current);
    for (const h of all) h?.reset();
    timers.current = all.map((h, i) => window.setTimeout(() => h?.play(), STARTS[i]));
  }, []);

  useEffect(() => {
    if (replayKey) replay();
  }, [replayKey, replay]);

  useEffect(() => {
    if (!resetKey) return;
    timers.current.forEach(clearTimeout);
    for (const h of handles()) h.reset();
  }, [resetKey, handles]);

  useEffect(() => {
    if (!autoPlay || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    replay();
    const id = window.setInterval(() => {
      if (onScreen.current) replay();
    }, CYCLE);
    return () => window.clearInterval(id);
  }, [autoPlay, replay]);

  return (
    <div
      ref={groupRef}
      className="mx-auto grid w-full max-w-sm gap-3 sm:max-w-2xl sm:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]"
    >
      <BoardingCard ref={a} {...wave} />
      <div className="flex flex-col gap-3">
        <ReleaseCard ref={b} className="flex-1" {...wave} />
        <CallCard ref={c} {...wave} />
      </div>
    </div>
  );
}
