"use client";

import { cn } from "@helvane/core";
import {
  type ComponentProps,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Dither Wave
 * A halftone wave that carries an element from one state to the next. A
 * pulse of square (or round) dots leaves a button, crosses the card in a
 * gradient of colours, takes the old content with it, and leaves a fading
 * tail and a shimmering dotted frame at the edge. Without a second state it
 * is a plain overlay that sweeps across anything.
 *
 * Canvas 2D, no WebGL, no dependencies beyond React and @helvane/core.
 * The drawing (`renderDitherWave`) is a pure function of time, so any frame
 * can be drawn at any moment: scrubbers, screenshots, tests.
 * ───────────────────────────────────────────────────────────────────────── */

export type DitherWaveShape = "dome" | "circle" | "horizontal" | "vertical";
export type DitherWaveDot = "square" | "circle";
export type DitherWaveEasing = "sine" | "cubic" | "smooth" | "linear" | "expo";
export type DitherWaveTrigger = "click" | "origin" | "hover" | "mount" | "inView" | "manual";

export interface DitherWaveOptions {
  /** Colour stops, from the wave edge inwards, as hex (`#rrggbb`). Two or more. */
  colors: readonly string[];
  /** Grid size in CSS pixels. Each dot lives in one cell. */
  pitch: number;
  /** Width of the bright front of the wave, in px. */
  band: number;
  /** Length of the fading tail behind the front, in px. */
  trail: number;
  /** Time the front takes to cross the element, in ms (before `speed`). */
  duration: number;
  /** Wait before the wave starts, in ms (before `speed`). */
  delay: number;
  /** How long the leftover edge frame shimmers and fades after the wave has passed, in ms. 0 turns it off. */
  fadeOut: number;
  /** Draw the dotted frame round the edge once the wave has passed. */
  frame: boolean;
  /** Width of that frame in px (capped at 26% of the shorter side). */
  frameWidth: number;
  /** 0 to 1. Share of random bright dots in front of the wave. */
  sparkle: number;
  /** Shape of the front. `dome` is taller than wide, like a pulse leaving a button. */
  shape: DitherWaveShape;
  /** Dot shape. */
  dot: DitherWaveDot;
  /** How the front accelerates across the element. */
  easing: DitherWaveEasing;
  /** 1 is normal speed. Scales every time value. */
  speed: number;
  /** Where the wave starts, as fractions of the element (0 to 1). */
  origin: { x: number; y: number };
  /** Size of the origin in px: the front starts as a pill this wide and tall (`dome` and `circle`). */
  originSize: { w: number; h: number };
  /**
   * Colour of the dark dots that dissolve whatever lies under the front, for a state change. Any CSS colour, or
   * `"auto"` to use the element's own background colour. `null` for none.
   */
  cover: string | null;
  /** How often the sparkle and the frame re-roll their dots, in ms. */
  flicker: number;
}

/** Ready-made colour ramps, wave edge first. Pass one (or your own hex array) as `colors`. */
export const DITHER_WAVE_COLORS = {
  /** Lime into green, teal and sky. The original. */
  aurora: ["#b3fa38", "#2ce845", "#12e27a", "#12e2b2", "#1dd1ed", "#478eeb"],
  /** Lime, green and teal. */
  lime: ["#c6fa38", "#49e830", "#19e65e", "#12d989", "#19e6ca"],
  /** Green into teal and cyan. */
  lagoon: ["#2fee56", "#0df280", "#0ce9ae", "#16f3f3", "#39b2ef"],
  /** Red into orange and rose. */
  ember: ["#f23c36", "#f34320", "#f55f14", "#ea3e55", "#e4588b"],
  /** Amber, coral and pink. */
  sunset: ["#ffe14a", "#ffb03a", "#ff6a4d", "#ee4f2e", "#c96a85", "#f6b6c8"],
  /** Pink, rose and plum. */
  bloom: ["#f6b6c8", "#c96a85", "#9e3f5e", "#c96a85"],
  /** Violet into blue and cyan. */
  nebula: ["#b388ff", "#7c5cff", "#4f7cff", "#2fc4ff", "#7cf2e4"],
  /** Single ink colour, for print looks on light grounds. */
  ink: ["#131209", "#2a2a26", "#131209"],
  /** White on dark grounds. */
  mono: ["#ffffff", "#c8c8c8", "#8a8a8a"],
} as const satisfies Record<string, readonly string[]>;

export type DitherWaveColorsName = keyof typeof DITHER_WAVE_COLORS;

export const DITHER_WAVE_DEFAULTS: Omit<DitherWaveOptions, "colors"> = {
  pitch: 4,
  band: 22,
  trail: 140,
  duration: 1800,
  delay: 160,
  fadeOut: 1200,
  frame: true,
  frameWidth: 17,
  sparkle: 0.14,
  shape: "dome",
  dot: "square",
  easing: "sine",
  speed: 1,
  origin: { x: 0.5, y: 0.5 },
  originSize: { w: 24, h: 16 },
  cover: null,
  flicker: 160,
};

/* ─────────────────────────────────────────────────────────────────────────
 * Colour
 * ───────────────────────────────────────────────────────────────────────── */

type Hsl = [number, number, number];
type Rgb = [number, number, number];

const hslCache = new Map<string, Hsl>();

function hexToHsl(hex: string): Hsl {
  const hit = hslCache.get(hex);
  if (hit) return hit;
  let h = hex.trim().replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = Number.parseInt(h.slice(0, 6), 16) || 0;
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  let hue = 0;
  let s = 0;
  if (d > 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    hue = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    hue *= 60;
  }
  const out: Hsl = [hue, s, l];
  hslCache.set(hex, out);
  return out;
}

function hslToRgb(h: number, s: number, l: number): Rgb {
  h = (((h % 360) + 360) % 360) / 360;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const f = (t: number) => {
    t = (t + 1) % 1;
    return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p;
  };
  return [Math.round(f(h + 1 / 3) * 255), Math.round(f(h) * 255), Math.round(f(h - 1 / 3) * 255)];
}

/** Blend between stops in HSL, the shorter way round the hue wheel. */
function ramp(stops: Hsl[], u: number): Hsl {
  const first = stops[0] ?? [0, 0, 1];
  if (stops.length < 2) return first;
  u = clamp(u, 0, 0.999) * (stops.length - 1);
  const i = Math.floor(u);
  const f = u - i;
  const a = stops[i] ?? first;
  const b = stops[i + 1] ?? a;
  let dh = b[0] - a[0];
  if (dh > 180) dh -= 360;
  if (dh < -180) dh += 360;
  return [a[0] + dh * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

/** Any CSS colour to an "r,g,b" string, through a 1×1 canvas. Cached. */
const rgbCache = new Map<string, string>();
function cssToRgbTriplet(css: string): string {
  const hit = rgbCache.get(css);
  if (hit) return hit;
  let out = "0,0,0";
  if (typeof document !== "undefined") {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (ctx) {
      ctx.fillStyle = css;
      ctx.fillRect(0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      out = `${d[0] ?? 0},${d[1] ?? 0},${d[2] ?? 0}`;
    }
  }
  rgbCache.set(css, out);
  return out;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Maths
 * ───────────────────────────────────────────────────────────────────────── */

const clamp = (x: number, a = 0, b = 1) => Math.min(Math.max(x, a), b);
const smooth = (x: number) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};
const sine = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x));
const hash = (a: number, b: number, c: number) => {
  const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return x - Math.floor(x);
};
const EASE: Record<DitherWaveEasing, (x: number) => number> = {
  sine,
  cubic: (x) => {
    x = clamp(x);
    return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
  },
  smooth,
  linear: (x) => clamp(x),
  expo: (x) => (x >= 1 ? 1 : 1 - 2 ** (-10 * clamp(x))),
};
/** Overshoot for content rising in. */
const outBack = (x: number) => {
  x = clamp(x);
  const c = 1.6;
  return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2;
};

/** Total length of one play in ms, speed applied. */
export function ditherWaveTotalTime(o: Pick<DitherWaveOptions, "delay" | "duration" | "fadeOut" | "speed" | "frame">) {
  return (o.delay + o.duration + (o.frame ? o.fadeOut : 0)) / Math.max(0.05, o.speed);
}

/* ─────────────────────────────────────────────────────────────────────────
 * Drawing
 * ───────────────────────────────────────────────────────────────────────── */

/** The shape of a wave for one element size: distance field, reach, and the radius over time. */
function makeGeometry(w: number, h: number, o: DitherWaveOptions) {
  const ease = EASE[o.easing];
  const bx = o.origin.x * w;
  const by = o.origin.y * h;
  const bw = o.originSize.w;
  const bh = o.originSize.h;
  const dist = (x: number, y: number) => {
    switch (o.shape) {
      case "circle":
        return Math.hypot(Math.max(0, Math.abs(x - bx) - bw * 0.42), Math.max(0, Math.abs(y - by) - bh * 0.3));
      case "horizontal":
        return Math.abs(x - bx);
      case "vertical":
        return Math.abs(y - by);
      default: {
        const dx = Math.max(0, Math.abs(x - bx) - bw * 0.42);
        const dy = Math.max(0, Math.abs(y - by) - bh * 0.3) * (y < by ? 0.8 : 1.25);
        return Math.hypot(dx, dy);
      }
    }
  };
  const far =
    o.shape === "horizontal"
      ? Math.max(bx, w - bx) + 40
      : o.shape === "vertical"
        ? Math.max(by, h - by) + 40
        : Math.hypot(Math.max(bx, w - bx), Math.max(by, h - by) * 1.05) + 40;
  /** Wave radius at local time `lt` (ms, before speed). */
  const radiusAt = (lt: number) => ease((lt - o.delay) / o.duration) * far * 1.12;
  /** Local time at which the front reaches `reach` px from the origin. */
  const timeAtRadius = (reach: number) => {
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 18; i++) {
      const m = (lo + hi) / 2;
      if (ease(m) * far * 1.12 < reach) lo = m;
      else hi = m;
    }
    return o.delay + hi * o.duration;
  };
  return { bx, by, bw, bh, dist, radiusAt, timeAtRadius };
}

/**
 * Draws the wave at `ms` since the play started. Framework free: call it from anything with a 2D canvas.
 * The canvas must already be scaled so one unit is one CSS pixel (`ctx.setTransform(dpr, 0, 0, dpr, 0, 0)`);
 * `w` and `h` are the element size in CSS pixels. Returns the front's progress, 0 (not started) to 1 (gone past).
 */
export function renderDitherWave(ctx: CanvasRenderingContext2D, w: number, h: number, ms: number, o: DitherWaveOptions) {
  ctx.clearRect(0, 0, w, h);
  const lt = ms * Math.max(0.05, o.speed);
  const { delay, duration: dur, trail, band } = o;
  const fadeOut = o.frame ? o.fadeOut : 0;
  if (lt < delay) return 0;
  if (lt > delay + dur + fadeOut) return 1;

  const { dist, radiusAt } = makeGeometry(w, h, o);
  const pitch = Math.max(1, o.pitch);
  const stops = o.colors.map(hexToHsl);
  const r = radiusAt(lt);
  const fe = lt < delay + dur ? 1 : 1 - sine((lt - delay - dur) / Math.max(1, fadeOut)); // frame strength
  const tick = Math.floor(lt / Math.max(16, o.flicker)); // sparkle re-rolls on this beat
  const frameW = Math.min(o.frameWidth, Math.min(w, h) * 0.26);
  const showFrame = o.frame && fadeOut > 0;
  const round = o.dot === "circle";
  const cover = o.cover && o.cover !== "auto" ? cssToRgbTriplet(o.cover) : null;

  for (let gy = 0; gy * pitch < h; gy++) {
    for (let gx = 0; gx * pitch < w; gx++) {
      const x = gx * pitch + pitch / 2;
      const y = gy * pitch + pitch / 2;
      const e = dist(x, y) - r;
      let E = 0;
      let cv = 0;
      if (e > -band * 1.2 && e < band * 3) {
        E = Math.exp(-((e / band) ** 2));
        if (e > band * 0.8 && hash(gx, gy, tick) > 1 - o.sparkle) E = Math.max(E, 0.22);
      }
      if (e <= 0 && e > -trail) {
        const q = 1 + e / trail;
        E = Math.max(E, q * q * q * 0.78 + 0.24 * Math.min(1, q * 3));
        cv = Math.max(cv, Math.min(0.9, q * 1.2));
      }
      if (e > -band && e < band) cv = Math.max(cv, Math.exp(-((e / band) ** 2)));
      if (showFrame && e < 0) {
        const edge = Math.min(x, w - x, y, h - y);
        const v = Math.max(0, 1 - edge / frameW);
        if (hash(gx, gy, tick) > 0.25 + 0.6 * (1 - v)) E = Math.max(E, v * v * fe * 0.78);
      }
      if (cover && cv > 0.04) {
        ctx.fillStyle = `rgba(${cover},${Math.min(0.86, cv).toFixed(3)})`;
        ctx.fillRect(gx * pitch, gy * pitch, pitch, pitch);
      }
      if (E < 0.06) continue;
      // depth behind the front picks the colour; past the tail, the leftover frame cycles round the whole ramp
      const depth = Math.max(0, -e + band * 0.6) / (trail * 1.05) + 0.05 * Math.sin(x * 0.02 + y * 0.015 + lt / 500);
      const ang = (Math.atan2(y - h / 2, x - w / 2) / Math.PI + 1) / 2;
      const per = 1 - Math.abs(((ang * 2 + lt / 2400) % 2) - 1);
      const [hh, ss, ll] = ramp(stops, -e > trail ? per : depth);
      const [R, G, B] = hslToRgb(hh, ss, clamp(ll + 0.06 * Math.min(1, E)));
      // halftone: full size at the front, shrinking as the wave moves on
      const s = Math.min(pitch - 1, 0.45 + (pitch - 1.2) * Math.min(1, E) ** 1.35);
      ctx.fillStyle = `rgba(${R},${G},${B},${(0.82 + 0.18 * Math.min(1, E)).toFixed(3)})`;
      if (round) {
        ctx.beginPath();
        ctx.arc(x, y, s / 2, 0, Math.PI * 2);
        ctx.fill();
      } else ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
  }
  return clamp((lt - delay) / dur);
}

/* ─────────────────────────────────────────────────────────────────────────
 * Component
 * ───────────────────────────────────────────────────────────────────────── */

export interface DitherWaveHandle {
  /** Start a play. `at` is the origin in fractions of the element; without it the origin element or `origin` is used. */
  play(at?: { x: number; y: number }): void;
  /** Stop, clear, and show the first state again. */
  reset(): void;
  /** Stop and clear the canvas. Leaves the content as it is. */
  stop(): void;
  /** Draw one frame at `ms` since the start and stay there. For scrubbers, screenshots and tests. */
  seek(ms: number, at?: { x: number; y: number }): void;
  /** Length of one play in ms, speed and start delay applied. */
  readonly duration: number;
}

export interface DitherWaveProps
  extends Partial<Omit<DitherWaveOptions, "origin">>,
    Omit<ComponentProps<"div">, "children" | "ref" | "onProgress"> {
  /** Imperative controls: play, reset, stop, seek. */
  ref?: Ref<DitherWaveHandle>;
  /**
   * What starts the wave. `click` and `hover` start it where the pointer is; `origin` starts it when the element
   * marked `data-dw-origin` is clicked, and from that element. `inView` plays each time it scrolls into view.
   */
  trigger?: DitherWaveTrigger;
  /** Where the wave starts when no pointer or origin element starts it, in fractions (0 to 1). Default centre. */
  origin?: { x: number; y: number };
  /** Wait before the press and the wave begin, in ms. Lets several cards stagger. */
  startDelay?: number;
  /** Play again and again. */
  loop?: boolean;
  /** Pause between two plays when `loop` is on, in ms. */
  loopDelay?: number;
  /**
   * A second face the wave uncovers. Without it the wave is a plain overlay on `children`. With it, the wave is a
   * state change: `children` is the first state, `reveal` the next. Both share one grid cell, so the element is as
   * big as the larger of the two.
   */
  reveal?: ReactNode;
  /** Chromatic split on `data-dw` elements while the wave passes them. */
  glitch?: boolean;
  /** Corner radius of the wave layer. Defaults to `inherit`, so it follows the element. */
  radius?: CSSProperties["borderRadius"];
  /** Content the wave plays over (the first state when `reveal` is set). */
  children?: ReactNode;
  onStart?: () => void;
  /** Called every frame with the progress of the front, 0 to 1. */
  onProgress?: (progress: number) => void;
  onComplete?: () => void;
}

/** ms a revealed element takes to settle */
const ELEMENT_RISE = 650;
const GLITCH_MS = 380;
/** Chromatic split on text the wave is passing. */
const SPLIT_SHADOW = "-2px 0 rgb(255 40 90 / 0.9), 2px 0 rgb(50 140 255 / 0.9), 0 7px 0 rgb(255 255 255 / 0.16)";
const HIDDEN = "circle(0px at 0 0)";

interface Item {
  el: HTMLElement;
  y: number;
  hit: number;
}

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function DitherWave({
  ref,
  trigger = "click",
  origin = DITHER_WAVE_DEFAULTS.origin,
  startDelay = 0,
  loop = false,
  loopDelay = 800,
  reveal,
  glitch = true,
  radius = "inherit",
  onStart,
  onProgress,
  onComplete,
  colors = DITHER_WAVE_COLORS.aurora,
  pitch = DITHER_WAVE_DEFAULTS.pitch,
  band = DITHER_WAVE_DEFAULTS.band,
  trail = DITHER_WAVE_DEFAULTS.trail,
  duration = DITHER_WAVE_DEFAULTS.duration,
  delay = DITHER_WAVE_DEFAULTS.delay,
  fadeOut = DITHER_WAVE_DEFAULTS.fadeOut,
  frame = DITHER_WAVE_DEFAULTS.frame,
  frameWidth = DITHER_WAVE_DEFAULTS.frameWidth,
  sparkle = DITHER_WAVE_DEFAULTS.sparkle,
  shape = DITHER_WAVE_DEFAULTS.shape,
  dot = DITHER_WAVE_DEFAULTS.dot,
  easing = DITHER_WAVE_DEFAULTS.easing,
  speed = DITHER_WAVE_DEFAULTS.speed,
  originSize = DITHER_WAVE_DEFAULTS.originSize,
  cover = DITHER_WAVE_DEFAULTS.cover,
  flicker = DITHER_WAVE_DEFAULTS.flicker,
  className,
  children,
  onClick,
  onMouseEnter,
  ...rest
}: DitherWaveProps) {
  const hasReveal = reveal != null;
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const faceA = useRef<HTMLDivElement>(null);
  const faceB = useRef<HTMLDivElement>(null);
  const size = useRef({ w: 0, h: 0, dpr: 1 });
  const raf = useRef(0);
  const loopTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // The latest options live in a ref, so a running play picks up prop changes at once without restarting.
  const opts = useMemo<DitherWaveOptions>(
    () => ({ colors, pitch, band, trail, duration, delay, fadeOut, frame, frameWidth, sparkle, shape, dot, easing, speed, origin, originSize, cover, flicker }),
    [colors, pitch, band, trail, duration, delay, fadeOut, frame, frameWidth, sparkle, shape, dot, easing, speed, origin, originSize, cover, flicker],
  );
  const live = useRef({ opts, startDelay, glitch, hasReveal, loop, loopDelay, onStart, onProgress, onComplete });
  live.current = { opts, startDelay, glitch, hasReveal, loop, loopDelay, onStart, onProgress, onComplete };

  // Per play: where the wave starts, the size of the start pill, the cover colour, and the marked elements.
  const run = useRef<{
    at: { x: number; y: number };
    size: { w: number; h: number };
    cover: string | null;
    btn: HTMLElement | null;
    A: Item[];
    B: Item[];
  }>({ at: origin, size: originSize, cover: null, btn: null, A: [], B: [] });

  const total = useCallback(() => live.current.startDelay + ditherWaveTotalTime(live.current.opts), []);

  const clearCanvas = useCallback(() => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (cv && ctx) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
    }
  }, []);

  const resetFaces = useCallback(() => {
    const a = faceA.current;
    const b = faceB.current;
    if (a) {
      a.style.clipPath = "";
      a.removeAttribute("inert");
      a.removeAttribute("aria-hidden");
    }
    if (b) {
      b.style.clipPath = HIDDEN;
      b.setAttribute("inert", "");
      b.setAttribute("aria-hidden", "true");
    }
    const { A, B, btn } = run.current;
    for (const { el } of [...A, ...B]) {
      el.style.transform = "";
      el.style.textShadow = "";
    }
    if (btn) {
      btn.style.transform = "";
      btn.removeAttribute("data-dw-pressed");
    }
    hostRef.current?.removeAttribute("data-state");
  }, []);

  /** Measure the marked elements for this play. Call with transforms cleared. */
  const measure = useCallback(
    (from?: { x: number; y: number }) => {
      const host = hostRef.current;
      if (!host) return;
      resetFaces();
      const hr = host.getBoundingClientRect();
      const o = live.current.opts;
      const btn = live.current.hasReveal ? host.querySelector<HTMLElement>("[data-dw-origin]") : null;
      let at = from ?? o.origin;
      let sz = o.originSize;
      if (btn) {
        const r = btn.getBoundingClientRect();
        at = { x: (r.left - hr.left + r.width / 2) / hr.width, y: (r.top - hr.top + r.height / 2) / hr.height };
        sz = { w: r.width, h: r.height };
      }
      const geo = makeGeometry(hr.width, hr.height, { ...o, origin: at, originSize: sz });
      const items = (face: HTMLElement | null): Item[] =>
        face
          ? [...face.querySelectorAll<HTMLElement>("[data-dw]")].map((el) => {
              el.style.transformOrigin = "50% 50%";
              const r = el.getBoundingClientRect();
              const y = r.top - hr.top + r.height / 2;
              return { el, y, hit: geo.timeAtRadius(geo.dist(geo.bx, y) - 8) / Math.max(0.05, o.speed) };
            })
          : [];
      const cov = o.cover === "auto" ? getComputedStyle(host).backgroundColor : o.cover;
      run.current = { at, size: sz, cover: cov, btn, A: items(faceA.current), B: items(faceB.current) };
    },
    [resetFaces],
  );

  /** Draw everything at `ms` since the play was asked for. */
  const apply = useCallback((ms: number) => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return 0;
    const { w, h, dpr } = size.current;
    const L = live.current;
    const o: DitherWaveOptions = { ...L.opts, origin: run.current.at, originSize: run.current.size, cover: run.current.cover };
    const t = ms - L.startDelay; // time since the press
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (t < 0) ctx.clearRect(0, 0, w, h);
    const p = t < 0 ? 0 : renderDitherWave(ctx, w, h, t, o);
    if (!L.hasReveal) return p;

    const lt = t * Math.max(0.05, o.speed);
    const geo = makeGeometry(w, h, o);
    const active = lt >= o.delay;
    const done = lt > o.delay + o.duration + 60;
    const r = active ? geo.radiusAt(lt) : -1;
    const a = faceA.current;
    const b = faceB.current;
    if (!a || !b) return p;
    const { bx, by, bw, bh } = geo;

    // press: the origin element dips, then turns to a checker (via data-dw-pressed) until the wave takes it
    const btn = run.current.btn;
    if (btn) {
      btn.style.transform = lt >= 0 && lt < 160 ? `scale(${1 - Math.sin((lt / 160) * Math.PI) * 0.05})` : "";
      btn.toggleAttribute("data-dw-pressed", lt >= 60 && !done);
    }
    // reveal: the next state inside the front, the first state outside it
    if (!active) {
      b.style.clipPath = HIDDEN;
      a.style.clipPath = "none";
    } else if (done) {
      b.style.clipPath = "none";
      a.style.clipPath = HIDDEN;
    } else if (o.shape === "horizontal") {
      b.style.clipPath = `polygon(${bx - r}px 0,${bx + r}px 0,${bx + r}px ${h}px,${bx - r}px ${h}px)`;
      a.style.clipPath = `path(evenodd,"M0 0H${w}V${h}H0Z M${bx - r} 0H${bx + r}V${h}H${bx - r}Z")`;
    } else if (o.shape === "vertical") {
      b.style.clipPath = `polygon(0 ${by - r}px,${w}px ${by - r}px,${w}px ${by + r}px,0 ${by + r}px)`;
      a.style.clipPath = `path(evenodd,"M0 0H${w}V${h}H0Z M0 ${by - r}H${w}V${by + r}H0Z")`;
    } else {
      const rx = r + bw * 0.42;
      const ry = (o.shape === "dome" ? r / 0.8 : r) + bh * 0.3;
      b.style.clipPath = `ellipse(${rx}px ${ry}px at ${bx}px ${by}px)`;
      a.style.clipPath = `path(evenodd,"M0 0H${w}V${h}H0Z M${bx - rx} ${by} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z")`;
    }
    // only the face that's showing can be focused or read; touch the DOM only when the phase changes
    const phase = done ? "revealed" : active ? "playing" : "pressed";
    if (hostRef.current?.getAttribute("data-state") !== phase) {
      b.toggleAttribute("inert", !done);
      a.toggleAttribute("inert", done);
      if (done) {
        b.removeAttribute("aria-hidden");
        a.setAttribute("aria-hidden", "true");
      } else {
        a.removeAttribute("aria-hidden");
        b.setAttribute("aria-hidden", "true");
      }
      hostRef.current?.setAttribute("data-state", phase);
    }

    // the old content is pulled down and split as it is pressed; the new content rises in as the front reaches it
    const pull = smooth(lt / 180);
    for (const { el, y } of run.current.A) {
      const hit = active && r > geo.dist(bx, y) - 10;
      const k = lt < 0 ? 0 : pull * (hit ? 0 : 1);
      el.style.transform = k ? `translateY(${4 * k}px) scale(${1 - 0.02 * k})` : "";
      el.style.textShadow = L.glitch && k > 0.2 ? SPLIT_SHADOW : "";
    }
    for (const { el, hit } of run.current.B) {
      const since = active && t >= hit ? t - hit : -1;
      const q = since < 0 ? 0 : outBack(since / ELEMENT_RISE);
      el.style.transform = since < 0 || since > ELEMENT_RISE ? "" : `translateY(${(1 - q) * 7}px) scale(${0.965 + 0.035 * q})`;
      el.style.textShadow = L.glitch && since >= 0 && since < GLITCH_MS ? SPLIT_SHADOW : "";
    }
    return p;
  }, []);

  const stop = useCallback(() => {
    cancelAnimationFrame(raf.current);
    clearTimeout(loopTimer.current);
    clearCanvas();
  }, [clearCanvas]);

  const reset = useCallback(() => {
    stop();
    resetFaces();
  }, [stop, resetFaces]);

  const play = useCallback(
    (from?: { x: number; y: number }) => {
      // reduced motion: no wave; a state change cuts straight to the next state
      if (reducedMotion()) {
        stop();
        if (live.current.hasReveal) {
          measure(from);
          apply(total() + 1000);
          clearCanvas();
        }
        live.current.onComplete?.();
        return;
      }
      stop();
      measure(from);
      live.current.onStart?.();
      let t0 = 0;
      const tick = (now: number) => {
        if (!t0) t0 = now;
        const ms = now - t0;
        // Draw first: `onProgress?.(apply(ms))` would skip the draw when no onProgress is passed.
        const progress = apply(ms);
        live.current.onProgress?.(progress);
        if (ms >= total()) {
          clearCanvas();
          live.current.onComplete?.();
          if (live.current.loop)
            loopTimer.current = setTimeout(() => {
              resetFaces();
              play(from);
            }, live.current.loopDelay);
          return;
        }
        raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);
    },
    [apply, clearCanvas, measure, resetFaces, stop, total],
  );

  useImperativeHandle(
    ref,
    () => ({
      play,
      stop,
      reset,
      seek(ms, from) {
        stop();
        measure(from);
        apply(ms);
      },
      get duration() {
        return total();
      },
    }),
    [apply, measure, play, reset, stop, total],
  );

  // Keep the canvas sharp and the right size, on resize and when the screen density changes.
  useLayoutEffect(() => {
    const host = hostRef.current;
    const cv = canvasRef.current;
    if (!host || !cv) return;
    const fit = () => {
      const r = host.getBoundingClientRect();
      const dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
      size.current = { w: r.width, h: r.height, dpr };
      cv.width = Math.max(1, Math.round(r.width * dpr));
      cv.height = Math.max(1, Math.round(r.height * dpr));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(host);
    return () => ro.disconnect();
  }, []);

  // Triggers that need no pointer.
  useEffect(() => {
    if (trigger === "mount") {
      play();
      return reset;
    }
    if (trigger === "inView") {
      const host = hostRef.current;
      if (!host) return;
      const io = new IntersectionObserver(
        ([e]) => {
          if (e?.isIntersecting) play();
          else reset();
        },
        { threshold: 0.35 },
      );
      io.observe(host);
      return () => {
        io.disconnect();
        reset();
      };
    }
    return stop;
  }, [trigger, play, reset, stop]);

  const fromPointer = (e: ReactMouseEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };

  return (
    <div
      ref={hostRef}
      data-slot="dither-wave"
      className={cn("relative", className)}
      onClick={(e) => {
        onClick?.(e);
        if (trigger === "click") play(fromPointer(e));
        else if (trigger === "origin" && (e.target as HTMLElement).closest("[data-dw-origin]")) play();
      }}
      onMouseEnter={(e) => {
        onMouseEnter?.(e);
        if (trigger === "hover") play(fromPointer(e));
      }}
      {...rest}
    >
      <div data-slot="dither-wave-stack" className="grid h-full grid-rows-1">
        <div ref={faceA} data-slot="dither-wave-face" className="col-start-1 row-start-1 min-h-0 min-w-0">
          {children}
        </div>
        {hasReveal && (
          <div
            ref={faceB}
            data-slot="dither-wave-reveal"
            className="col-start-1 row-start-1 min-h-0 min-w-0"
            style={{ clipPath: HIDDEN }}
            inert
            aria-hidden
          >
            {reveal}
          </div>
        )}
      </div>
      <canvas
        ref={canvasRef}
        aria-hidden
        data-slot="dither-wave-canvas"
        className="pointer-events-none absolute inset-0 z-[4] size-full"
        style={{ borderRadius: radius }}
      />
    </div>
  );
}
