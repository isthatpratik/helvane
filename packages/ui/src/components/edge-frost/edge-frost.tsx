import { cn } from "@helvane/core";
import type { ComponentProps, CSSProperties } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Edge Frost
 * A progressive blur for the edge of a scroll area. Content that scrolls
 * under the edge goes soft gradually, not at a hard line, then fades into
 * the background.
 *
 * It stacks a few absolutely positioned layers. Each blurs what is behind it
 * (`backdrop-filter`) a step more than the one before, and a gradient mask
 * limits each to one band. The bands overlap, so the steps blend. An optional
 * last layer tints toward the background colour.
 *
 * Pure CSS, no JavaScript, no state. It renders on the server.
 * ───────────────────────────────────────────────────────────────────────── */

export type EdgeFrostSide = "top" | "bottom" | "left" | "right";

/** Gradient direction from the inner edge of the frost toward the outer edge. */
const OUTWARD: Record<EdgeFrostSide, string> = {
  top: "to top",
  bottom: "to bottom",
  left: "to left",
  right: "to right",
};

const PLACE: Record<EdgeFrostSide, string> = {
  top: "inset-x-0 top-0",
  bottom: "inset-x-0 bottom-0",
  left: "inset-y-0 left-0",
  right: "inset-y-0 right-0",
};

/** Hard limits that keep the cost bounded. */
const MAX_LAYERS = 8;
const MAX_BLUR = 32;

export interface EdgeFrostProps extends Omit<ComponentProps<"div">, "children"> {
  /** Which edge of the positioned parent it covers. Default `top`. */
  side?: EdgeFrostSide;
  /** Depth of the frost from the edge, as a CSS length. Default `"4rem"`. */
  size?: string;
  /** Blur at the very edge, in px. The layers step up to it by doubling. Default 8, at most 32. */
  strength?: number;
  /** Number of blur layers. More layers make a smoother ramp and cost more. Default 4, at most 8. */
  layers?: number;
  /**
   * Fade toward a colour at the edge, so the content dissolves into the surface. `true` uses the page background
   * token. Pass the token of the surface it sits on, for example `"var(--hv-color-surface)"`. `false` for none.
   */
  tint?: boolean | string;
}

/**
 * Put it inside a positioned element that wraps (not inside) the scroll container. It never takes the pointer
 * and is hidden from assistive technology.
 */
export function EdgeFrost({
  side = "top",
  size = "4rem",
  strength = 8,
  layers = 4,
  tint = true,
  className,
  style,
  ...props
}: EdgeFrostProps) {
  const count = Math.min(MAX_LAYERS, Math.max(1, Math.round(layers)));
  const max = Math.min(MAX_BLUR, Math.max(0, strength));
  const dir = OUTWARD[side];
  const vertical = side === "top" || side === "bottom";
  const tintColor = tint === true ? "var(--hv-color-bg)" : tint || null;
  // Bands are in steps of 1 / (count + 1) along the frost. Layer i ramps in over step i, holds over step i + 1 and
  // ramps out over step i + 2, so neighbours overlap by a full step. The last layer holds to the edge.
  const step = 100 / (count + 1);

  return (
    <div
      aria-hidden
      data-slot="edge-frost"
      data-side={side}
      className={cn("pointer-events-none absolute z-10", PLACE[side], className)}
      style={{ ...(vertical ? { height: size } : { width: size }), ...style }}
      {...props}
    >
      {Array.from({ length: count }, (_, i) => {
        const blur = max / 2 ** (count - 1 - i);
        const a = i * step;
        const b = (i + 1) * step;
        const c = (i + 2) * step;
        const d = (i + 3) * step;
        const last = i === count - 1;
        const mask = last
          ? `linear-gradient(${dir}, transparent ${a}%, black ${b}%)`
          : `linear-gradient(${dir}, transparent ${a}%, black ${b}%, black ${c}%, transparent ${d}%)`;
        const layer: CSSProperties = { backdropFilter: `blur(${blur.toFixed(2)}px)`, maskImage: mask };
        // People who ask for less transparency get the plain colour fade, with no blur.
        return (
          <div
            key={i}
            data-slot="edge-frost-layer"
            className="absolute inset-0 [@media(prefers-reduced-transparency:reduce)]:hidden"
            style={layer}
          />
        );
      })}
      {tintColor ? (
        <div
          data-slot="edge-frost-tint"
          className="absolute inset-0"
          // An eased ramp, mixed in oklab: a straight two-stop fade shows a visible start line.
          style={{
            backgroundImage: `linear-gradient(${dir} in oklab, transparent, color-mix(in oklab, ${tintColor} 14%, transparent) 35%, color-mix(in oklab, ${tintColor} 52%, transparent) 68%, ${tintColor})`,
          }}
        />
      ) : null}
    </div>
  );
}
