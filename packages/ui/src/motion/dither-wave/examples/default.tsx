"use client";

import { Globe, ShieldCheck, Zap } from "runeicons-react";
import { type ReactNode, type Ref, useCallback, useEffect, useRef } from "react";
import { DITHER_WAVE_COLORS, DitherWave, type DitherWaveHandle, type DitherWaveProps } from "../dither-wave";

/*
 * Three cards, each a state change: `children` is the first state, `reveal` the next.
 * The button marked data-dw-origin is where the wave starts. Elements marked data-dw are
 * pulled and split as the wave takes them, and rise in as it reaches the next state.
 */

/** The values the effect was tuned to. */
const TUNED = { pitch: 4.4, duration: 1500, fadeOut: 1100, easing: "cubic", flicker: 70 } as const;
/** Each card presses a beat apart. */
const STARTS = [500, 560, 760];
/** One loop of the board, in ms. */
const CYCLE = 6200;

type CardProps = Omit<DitherWaveProps, "children" | "reveal"> & { ref?: Ref<DitherWaveHandle> };

const card = "rounded-[26px] bg-surface text-fg shadow-card overflow-hidden";
const face = "flex h-full flex-col p-5 text-[15px] leading-snug";
const btn =
  "group/btn mt-auto flex h-[42px] items-center justify-center rounded-full bg-fg text-[14.5px] font-semibold text-bg transition-transform duration-200 ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[dw-pressed]:[background:conic-gradient(var(--hv-color-fg)_25%,var(--hv-color-surface)_0_50%,var(--hv-color-fg)_0_75%,var(--hv-color-surface)_0)_0_0/4px_4px] data-[dw-pressed]:text-fg";
const btnLabel = "rounded group-data-[dw-pressed]/btn:bg-fg group-data-[dw-pressed]/btn:px-1.5 group-data-[dw-pressed]/btn:text-bg";
const btnDone = "mt-auto flex h-[42px] items-center justify-center rounded-full bg-surface-raised text-[14.5px] font-medium text-fg shadow-[inset_0_0_0_1px_var(--hv-color-border)]";

function Row({ k, v, tone }: { k: string; v: string; tone?: "success" | "danger" }) {
  return (
    <div className="flex justify-between gap-2.5 border-border border-t py-[11px] text-[13.5px] first:border-t-0">
      <span className="text-fg-muted">{k}</span>
      <b className={tone === "success" ? "font-medium text-tone-success-fg" : tone === "danger" ? "font-medium text-tone-danger-fg" : "font-medium"}>
        {v}
      </b>
    </div>
  );
}

function Rows({ children }: { children: ReactNode }) {
  return (
    <div data-dw className="mt-3.5 rounded-2xl bg-surface-raised px-3.5 py-0.5 shadow-[inset_0_0_0_1px_var(--hv-color-border)]">
      {children}
    </div>
  );
}

function Num({ value, label }: { value: string; label: string }) {
  return (
    <div data-dw className="mt-1 flex items-baseline justify-center gap-2">
      <b className="font-mono text-[38px] font-bold leading-none tracking-tight tabular-nums">{value}</b>
      <span className="text-sm text-fg-muted">{label}</span>
    </div>
  );
}

const base = { trigger: "origin", cover: "auto", glitch: true, ...TUNED } as const;

export function AuditCard({ className, ...p }: CardProps) {
  return (
    <DitherWave
      {...base}
      colors={DITHER_WAVE_COLORS.aurora}
      radius={26}
      {...p}
      className={`${card} h-[356px] ${className ?? ""}`}
      reveal={
        <div className={face}>
          <span data-dw aria-hidden className="mx-auto inline-flex text-tone-success-fg">
            <ShieldCheck size={46} />
          </span>
          <div className="text-center">
            <div data-dw className="mt-2.5 text-[13.5px] text-fg-muted">
              Score · example.com
            </div>
            <Num value="95" label="out of 100" />
          </div>
          <Rows>
            <Row k="Grade" v="A, strong" tone="success" />
            <Row k="Slow pages" v="3" tone="danger" />
            <Row k="Issues" v="7, none critical" />
          </Rows>
          <div data-dw className={btnDone}>
            View issues
          </div>
        </div>
      }
    >
      <div className={face}>
        <span data-dw aria-hidden className="mx-auto inline-flex">
          <Globe size={30} />
        </span>
        <div className="text-center">
          <div data-dw className="mt-2.5 text-[13.5px] text-fg-muted">
            Site audit · example.com
          </div>
          <Num value="12" label="checks ready" />
        </div>
        <Rows>
          <Row k="Target" v="example.com" />
          <Row k="Checks" v="Speed and accessibility" />
          <Row k="Agent" v="Online" />
        </Rows>
        <button type="button" data-dw data-dw-origin className={btn}>
          <span className={btnLabel}>Run audit</span>
        </button>
      </div>
    </DitherWave>
  );
}

export function ReportCard({ className, ...p }: CardProps) {
  return (
    <DitherWave
      {...base}
      colors={DITHER_WAVE_COLORS.lime}
      radius={26}
      {...p}
      className={`${card} h-[270px] ${className ?? ""}`}
      reveal={
        <div className={face}>
          <div className="flex items-center justify-between text-sm font-medium">
            <span data-dw className="inline-flex items-center gap-[7px]">
              <i className="size-[9px] bg-tone-success-fg shadow-[0_0_10px_var(--hv-tone-success-fg)]" />
              Report ready
            </span>
            <small data-dw className="text-[13px] font-normal text-fg-subtle">
              example.com
            </small>
          </div>
          <div className="mt-3.5">
            <Num value="PDF" label="ready" />
          </div>
          <Rows>
            <Row k="Covers" v="Score, issues and fixes" />
            <Row k="Grade" v="A · 95 / 100" tone="success" />
          </Rows>
          <div data-dw className={`${btnDone} mt-3.5`}>
            Download report
          </div>
        </div>
      }
    >
      <div className={face}>
        <div className="flex items-center justify-between text-sm font-medium">
          <span data-dw>Audit report</span>
          <small data-dw className="text-[13px] font-normal text-fg-subtle">
            example.com
          </small>
        </div>
        <div className="mt-3.5">
          <Num value="PDF" label="not generated" />
        </div>
        <Rows>
          <Row k="Covers" v="Score, issues and fixes" />
          <Row k="Access" v="Your team" />
        </Rows>
        <button type="button" data-dw data-dw-origin className={`${btn} mt-3.5`}>
          <span className={btnLabel}>Generate report</span>
        </button>
      </div>
    </DitherWave>
  );
}

export function AskCard({ className, ...p }: CardProps) {
  const row = "flex h-full items-center gap-3 py-3 pr-3 pl-3.5";
  const tile = "grid size-[42px] flex-none place-items-center rounded-xl bg-surface-raised shadow-[inset_0_0_0_1px_var(--hv-color-border)]";
  return (
    <DitherWave
      {...base}
      colors={DITHER_WAVE_COLORS.lagoon}
      radius={26}
      {...p}
      className={`${card} h-[70px] ${className ?? ""}`}
      reveal={
        <div className={row}>
          <span data-dw className={tile}>
            <span aria-hidden className="inline-flex text-tone-success-fg">
              <Zap size={20} />
            </span>
          </span>
          <div className="min-w-0 flex-1">
            <b data-dw className="block text-[14.5px] font-semibold">
              Answered
            </b>
            <small data-dw className="block text-[13px] text-fg-subtle">
              12 checks reviewed · 18.6 s
            </small>
          </div>
          <div data-dw className="flex h-9 items-center rounded-full bg-surface-raised px-[18px] text-sm font-medium shadow-[inset_0_0_0_1px_var(--hv-color-border)]">
            Open
          </div>
        </div>
      }
    >
      <div className={row}>
        <span data-dw className={tile}>
          <span aria-hidden className="inline-flex">
            <Zap size={20} />
          </span>
        </span>
        <div className="min-w-0 flex-1">
          <b data-dw className="block text-[14.5px] font-semibold">
            Assistant
          </b>
          <small data-dw className="block text-[13px] text-fg-subtle">
            Waiting for the audit
          </small>
        </div>
        <button
          type="button"
          data-dw
          data-dw-origin
          className={`${btn.replace("mt-auto ", "").replace("h-[42px]", "h-9")} px-[18px] text-sm`}
        >
          <span className={btnLabel}>Ask</span>
        </button>
      </div>
    </DitherWave>
  );
}

export interface DitherWaveCardsProps {
  /** Press the three buttons a beat apart, every 6.2 s. Off with reduced motion. */
  autoPlay?: boolean;
  /** Change it to reset the cards and play them once. */
  replayKey?: number;
  /** Passed to every card, e.g. `colors`, `shape`, `dot`. */
  wave?: Partial<CardProps>;
}

/** The three cards side by side. Click a button to play it, or let them loop. */
export default function DitherWaveCards({ autoPlay = true, replayKey = 0, wave }: DitherWaveCardsProps) {
  const a = useRef<DitherWaveHandle>(null);
  const b = useRef<DitherWaveHandle>(null);
  const c = useRef<DitherWaveHandle>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  // Starts true so the first play is not held back before the observer reports.
  const onScreen = useRef(true);

  // Skip autoplay rounds while the board is off-screen, so three canvases do not draw for nobody.
  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      onScreen.current = entry?.isIntersecting ?? true;
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const replay = useCallback(() => {
    const all = [a, b, c].map((r) => r.current).filter((h): h is DitherWaveHandle => h != null);
    for (const h of all) h.reset();
    requestAnimationFrame(() => {
      for (const h of all) h.play();
    });
  }, []);

  useEffect(() => {
    if (replayKey) replay();
  }, [replayKey, replay]);

  useEffect(() => {
    if (!autoPlay || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    replay();
    const id = window.setInterval(() => {
      if (onScreen.current) replay();
    }, CYCLE);
    return () => window.clearInterval(id);
  }, [autoPlay, replay]);

  return (
    <div ref={boardRef} className="grid w-full max-w-[716px] items-start gap-4 sm:grid-cols-[300px_400px] sm:justify-center">
      <AuditCard ref={a} startDelay={STARTS[0]} {...wave} />
      <div className="grid gap-4">
        <ReportCard ref={b} startDelay={STARTS[1]} {...wave} />
        <AskCard ref={c} startDelay={STARTS[2]} {...wave} />
      </div>
    </div>
  );
}
