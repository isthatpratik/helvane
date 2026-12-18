import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export { type EffectCanvasFrame, type UseEffectCanvasOptions, useEffectCanvas } from "./use-effect-canvas";

/** Merge class names, letting later Tailwind utilities override earlier ones. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Helvane's base motion curve: weighted, decelerating into place. */
export const EASE_STANDARD = [0.22, 1, 0.36, 1] as const;

/** Motion durations in seconds (Motion's unit). Exits use a shorter step than entrances. */
export const DURATION = {
  /** Hover, press. */
  instant: 0.1,
  /** Toggles, small changes, exits. */
  fast: 0.15,
  /** Menus, popovers, content swaps. */
  base: 0.2,
  /** Panels, cards moving, dialogs. */
  slow: 0.3,
  /** Showpiece and page-level moves. */
  slower: 0.5,
} as const;
