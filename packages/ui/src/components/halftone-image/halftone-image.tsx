"use client";

import { cn, useEffectCanvas, type EffectCanvasFrame } from "@helvane/core";
import { type ComponentProps, type CSSProperties, useCallback, useEffect, useRef, useState } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Halftone Image
 * Prints any image as a two-tone halftone: a field of dots in one colour
 * (the ink) on a flat second colour (the paper). Bigger dots mean more ink.
 * An optional third colour prints the midtones on a second, offset screen,
 * like a two-colour risograph.
 *
 * Canvas 2D. It is a still: it draws once, and again only when its box, the
 * theme, the source or a prop changes. It uses the shared `useEffectCanvas`
 * hook in its paused mode, for sizing and the pixel-ratio cap, with no frame
 * loop. The box keeps its aspect ratio from the first paint, so nothing
 * moves when the picture arrives.
 * ───────────────────────────────────────────────────────────────────────── */

/** Draws the source picture. Only its light and dark matter: the component reads luminance. */
export type HalftonePainter = (ctx: CanvasRenderingContext2D, width: number, height: number) => void;

export type HalftoneImageState = "loading" | "ready" | "error";

/** Longest side of the working copy of the source, in px. Sampling reads from this, never from the full image. */
const WORK_SIZE = 512;
const PITCH = { min: 3, max: 32 } as const;

/** Red, green, blue (0 to 255) and alpha (0 to 1). */
type Rgba = [number, number, number, number];

let parseCtx: CanvasRenderingContext2D | null = null;

/** Resolve any CSS colour, including `var(--token)`, against `probe`, to RGBA. */
function resolveColor(probe: HTMLElement, css: string): Rgba {
  probe.style.color = css;
  const computed = getComputedStyle(probe).color;
  probe.style.color = "";
  if (!parseCtx) {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    parseCtx = c.getContext("2d", { willReadFrequently: true });
  }
  if (!parseCtx) return [0, 0, 0, 1];
  parseCtx.clearRect(0, 0, 1, 1);
  parseCtx.fillStyle = computed;
  parseCtx.fillRect(0, 0, 1, 1);
  const d = parseCtx.getImageData(0, 0, 1, 1).data;
  return [d[0] ?? 0, d[1] ?? 0, d[2] ?? 0, (d[3] ?? 255) / 255];
}

/** Call `onChange` when a theme class or `data-theme` changes on `el` or any ancestor, or the OS scheme flips. */
function watchTheme(el: Element, onChange: () => void) {
  const mo = new MutationObserver(onChange);
  for (let n: Element | null = el; n; n = n.parentElement) {
    mo.observe(n, { attributes: true, attributeFilter: ["class", "data-theme"] });
  }
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", onChange);
  return () => {
    mo.disconnect();
    mq.removeEventListener("change", onChange);
  };
}

const luma = (c: Rgba) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
const css = (c: Rgba) => `rgb(${c[0]} ${c[1]} ${c[2]} / ${c[3]})`;
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export interface HalftoneImageProps extends Omit<ComponentProps<"div">, "children"> {
  /**
   * URL of the picture. It must be same-origin or served with CORS headers, because the component reads its
   * pixels. Use `src` or `paint`.
   */
  src?: string;
  /** Draw the source yourself, for a generated picture. Called once per `paint` identity, so keep it stable. */
  paint?: HalftonePainter;
  /** What the picture shows, for screen readers. Pass an empty string if it is decoration. */
  alt: string;
  /** Width divided by height of the box. The picture covers the box and is cropped to fit. Default 16 / 9. */
  aspectRatio?: number;
  /** Distance between dot centres, in px, from 3 to 32. Smaller is finer and costs more to draw. Default 5. */
  pitch?: number;
  /** Dot colour, as any CSS colour. Default the text colour token. */
  ink?: string;
  /** Background colour, as any CSS colour. Default the raised surface token. */
  paper?: string;
  /**
   * A second ink for the midtones, printed on an offset screen. `true` uses the accent token; a string sets
   * any CSS colour. Default none.
   */
  accent?: boolean | string;
  /** 1 is the picture as it is. Above 1 pushes light and dark apart. Default 1.1. */
  contrast?: number;
  /** Called when the state changes: `"ready"` after the first print, `"error"` if the picture can not be read. */
  onStateChange?: (state: HalftoneImageState) => void;
}

export function HalftoneImage({
  src,
  paint,
  alt,
  aspectRatio = 16 / 9,
  pitch = 5,
  ink = "var(--hv-color-fg)",
  paper = "var(--hv-color-surface-raised)",
  accent = false,
  contrast = 1.1,
  onStateChange,
  className,
  style,
  ...props
}: HalftoneImageProps) {
  const accentCss = accent === true ? "var(--hv-color-accent)" : accent || "";
  const rootRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<HalftoneImageState>(paint ? "ready" : "loading");
  const notify = useRef(onStateChange);
  notify.current = onStateChange;
  const opts = useRef({ pitch, contrast });
  opts.current = { pitch, contrast };

  const mem = useRef({
    /** Working copy of the source, at most WORK_SIZE on its long side. */
    source: null as HTMLCanvasElement | null,
    sample: null as HTMLCanvasElement | null,
    ink: [0, 0, 0, 1] as Rgba,
    accent: null as Rgba | null,
    /** Lightness of the paper as it shows on the page, 0 to 1. */
    paperLuma: 1,
    last: null as Omit<EffectCanvasFrame, "ctx"> | null,
  });

  const draw = useCallback((f: EffectCanvasFrame) => {
    const m = mem.current;
    const { ctx, width, height } = f;
    m.last = { width, height, time: 0, delta: 0, still: true };
    // The paper is the element's CSS background, so a see-through token keeps its true colour. Only dots are drawn.
    ctx.clearRect(0, 0, width, height);
    const source = m.source;
    if (!source || width < 1 || height < 1) return;

    const p = Math.min(PITCH.max, Math.max(PITCH.min, opts.current.pitch));
    const cols = Math.ceil(width / p) + 1;
    const rows = Math.ceil(height / p) + 1;

    // One source pixel per dot: the browser's downscale does the averaging.
    if (!m.sample) m.sample = document.createElement("canvas");
    const sample = m.sample;
    if (sample.width !== cols || sample.height !== rows) {
      sample.width = cols;
      sample.height = rows;
    }
    const sctx = sample.getContext("2d", { willReadFrequently: true });
    if (!sctx) return;
    // Cover: crop the source to the box's shape.
    const boxRatio = width / height;
    const srcRatio = source.width / source.height;
    const sw = srcRatio > boxRatio ? source.height * boxRatio : source.width;
    const sh = srcRatio > boxRatio ? source.height : source.width / boxRatio;
    sctx.imageSmoothingEnabled = true;
    sctx.imageSmoothingQuality = "high";
    sctx.clearRect(0, 0, cols, rows);
    sctx.drawImage(source, (source.width - sw) / 2, (source.height - sh) / 2, sw, sh, 0, 0, cols, rows);
    const data = sctx.getImageData(0, 0, cols, rows).data;

    // Ink lighter than paper (the dark theme): dots stand for light, so the picture is not a negative.
    const lightInk = luma(m.ink) > m.paperLuma;
    const k = opts.current.contrast;
    const half = p / 2;
    // At full tone the dots overlap their neighbours a little but never close up: the deepest shadow still
    // shows the screen, so large dark areas stay a texture and not a slab.
    const maxR = p * 0.6;
    const twoInk = m.accent !== null;

    const pass = (colour: Rgba, offset: number, tone: (v: number) => number) => {
      ctx.fillStyle = css(colour);
      ctx.beginPath();
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const q = (j * cols + i) * 4;
          const l = (0.2126 * (data[q] ?? 0) + 0.7152 * (data[q + 1] ?? 0) + 0.0722 * (data[q + 2] ?? 0)) / 255;
          let v = lightInk ? l : 1 - l;
          v = Math.min(1, Math.max(0, (v - 0.5) * k + 0.5));
          const r = Math.sqrt(tone(v)) * maxR;
          if (r < 0.35) continue;
          const x = i * p + offset;
          const y = j * p + offset;
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, Math.PI * 2);
        }
      }
      ctx.fill();
    };

    if (twoInk && m.accent) {
      // The accent carries the midtones on a screen shifted half a step; the ink keeps the shadows.
      pass(m.accent, half, (v) => smooth(0.18, 0.55, v) * (1 - smooth(0.6, 0.95, v)) * 0.42);
      pass(m.ink, 0, (v) => v * v);
    } else {
      pass(m.ink, 0, (v) => v ** 1.25);
    }
  }, []);

  // Paused: the hook draws on mount and on resize only. Everything else calls `repaint`.
  const canvasRef = useEffectCanvas({ draw, paused: true });

  const repaint = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const last = mem.current.last;
    if (!canvas || !ctx || !last || !last.width) return;
    const dpr = canvas.width / last.width;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw({ ctx, ...last });
  }, [canvasRef, draw]);

  // Build the working copy of the source.
  useEffect(() => {
    const m = mem.current;
    const settle = (next: HalftoneImageState) => {
      setState(next);
      notify.current?.(next);
    };
    const work = document.createElement("canvas");
    const wctx = work.getContext("2d", { willReadFrequently: true });
    if (!wctx) return settle("error");

    if (paint) {
      const ratio = aspectRatio > 0 ? aspectRatio : 16 / 9;
      work.width = Math.round(ratio >= 1 ? WORK_SIZE : WORK_SIZE * ratio);
      work.height = Math.round(ratio >= 1 ? WORK_SIZE / ratio : WORK_SIZE);
      paint(wctx, work.width, work.height);
      m.source = work;
      settle("ready");
      repaint();
      return;
    }
    if (!src) {
      m.source = null;
      repaint();
      return;
    }

    let live = true;
    setState("loading");
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => {
      if (!live) return;
      try {
        const shrink = Math.min(1, WORK_SIZE / Math.max(img.naturalWidth, img.naturalHeight, 1));
        work.width = Math.max(1, Math.round(img.naturalWidth * shrink));
        work.height = Math.max(1, Math.round(img.naturalHeight * shrink));
        wctx.drawImage(img, 0, 0, work.width, work.height);
        // Throws now, not later, if the picture is cross-origin without CORS.
        wctx.getImageData(0, 0, 1, 1);
        m.source = work;
        settle("ready");
        repaint();
      } catch {
        settle("error");
      }
    };
    img.onerror = () => {
      if (live) settle("error");
    };
    img.src = src;
    return () => {
      live = false;
    };
  }, [src, paint, aspectRatio, repaint]);

  // Resolve colours now and whenever the theme changes.
  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const read = () => {
      const m = mem.current;
      m.ink = resolveColor(canvas, ink);
      // A see-through paper shows the page behind it: mix the two to know how light the paper looks.
      const sheet = resolveColor(canvas, paper);
      const page = resolveColor(canvas, "var(--hv-color-bg)");
      m.paperLuma = luma(sheet) * sheet[3] + luma(page) * (1 - sheet[3]);
      m.accent = accentCss ? resolveColor(canvas, accentCss) : null;
      repaint();
    };
    read();
    return watchTheme(root, read);
  }, [ink, paper, accentCss, canvasRef, repaint]);

  useEffect(() => {
    repaint();
  }, [pitch, contrast, repaint]);

  return (
    <div
      ref={rootRef}
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      data-slot="halftone-image"
      data-state={state}
      className={cn("group/halftone relative isolate w-full overflow-hidden rounded-container", className)}
      style={{ aspectRatio, backgroundColor: paper, ...style } as CSSProperties}
      {...props}
    >
      {/* A picture that loads fades in over the paper colour. The box already has its final size. */}
      <canvas
        ref={canvasRef}
        aria-hidden
        data-slot="halftone-image-canvas"
        className="absolute inset-0 size-full transition-opacity duration-300 ease-standard group-data-[state=loading]/halftone:opacity-0 motion-reduce:transition-none"
      />
      {state === "error" && alt ? (
        <span data-slot="halftone-image-fallback" aria-hidden className="caption-5 absolute inset-0 grid place-items-center p-4 text-center text-fg-subtle">
          {alt}
        </span>
      ) : null}
      {/* Edge line inside the box, so a pale picture still has a border on a pale page. */}
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-border" />
    </div>
  );
}
