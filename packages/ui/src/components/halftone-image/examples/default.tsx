"use client";

import { HalftoneImage, type HalftoneImageProps, type HalftonePainter } from "../halftone-image";

/**
 * A generated landscape in greys: a sky that brightens toward the horizon, a low sun, four mountain ridges and a
 * lake with a reflection. No image file: the halftone only needs light and dark.
 */
export const paintRidgeline: HalftonePainter = (ctx, w, h) => {
  const horizon = h * 0.62;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, "#1c1c1c");
  sky.addColorStop(0.65, "#7c7c7c");
  sky.addColorStop(1, "#d2d2d2");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, horizon);

  // Sun and its haze.
  const sx = w * 0.68;
  const sy = horizon - h * 0.2;
  const haze = ctx.createRadialGradient(sx, sy, 0, sx, sy, h * 0.5);
  haze.addColorStop(0, "rgba(255,255,255,0.9)");
  haze.addColorStop(0.2, "rgba(255,255,255,0.8)");
  haze.addColorStop(0.42, "rgba(255,255,255,0.22)");
  haze.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, w, horizon);

  // Ridges, far to near: each is darker and taller than the one behind it.
  const ridges = [
    { base: 0.5, amp: 0.1, grey: 150, f: 1.3, phase: 0.4 },
    { base: 0.55, amp: 0.09, grey: 112, f: 2.1, phase: 2.2 },
    { base: 0.6, amp: 0.07, grey: 74, f: 3.2, phase: 4.1 },
    { base: 0.66, amp: 0.05, grey: 38, f: 4.6, phase: 1.1 },
  ];
  for (const r of ridges) {
    ctx.fillStyle = `rgb(${r.grey},${r.grey},${r.grey})`;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 2) {
      const u = (x / w) * Math.PI * 2;
      const y =
        h * r.base -
        h * r.amp * (Math.sin(u * r.f + r.phase) * 0.6 + Math.sin(u * r.f * 2.7 + r.phase * 1.7) * 0.28 + Math.sin(u * r.f * 6.1) * 0.12);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  }

  // Lake: dark water with a broken band of light under the sun.
  const lakeTop = h * 0.74;
  const water = ctx.createLinearGradient(0, lakeTop, 0, h);
  water.addColorStop(0, "#565656");
  water.addColorStop(1, "#161616");
  ctx.fillStyle = water;
  ctx.fillRect(0, lakeTop, w, h - lakeTop);
  for (let y = lakeTop + 2, i = 0; y < h * 0.94; y += 5, i++) {
    const t = (y - lakeTop) / (h - lakeTop);
    const half = w * (0.03 + t * 0.12) * (0.7 + 0.3 * Math.sin(i * 2.4));
    ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - t)})`;
    ctx.fillRect(sx - half + Math.sin(i * 1.7) * w * 0.012, y, half * 2, 2);
  }
};

export type HalftoneImageDefaultProps = Pick<HalftoneImageProps, "pitch" | "accent" | "ink" | "paper" | "contrast">;

/** A captioned figure, as it would sit at the top of a changelog entry or an article. */
export default function HalftoneImageDefault({ pitch = 5, accent = true, ...tones }: HalftoneImageDefaultProps) {
  return (
    <figure className="grid w-lg max-w-full gap-2 rounded-overlay border border-border bg-surface p-2 shadow-card">
      <HalftoneImage
        paint={paintRidgeline}
        alt="A low sun over four mountain ridges and a lake, printed as halftone dots."
        pitch={pitch}
        accent={accent}
        {...tones}
      />
      <figcaption className="flex items-baseline justify-between gap-4 px-2 pt-1 pb-2">
        <span className="title-4 truncate text-fg">Field notes, issue 12</span>
        <span className="label-mono shrink-0 text-fg-subtle">Ridgeline · 2 inks</span>
      </figcaption>
    </figure>
  );
}
