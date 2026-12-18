import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge class names, letting later Tailwind utilities override earlier ones. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Helvane's base motion curve: weighted, decelerating into place. */
export const EASE_STANDARD = [0.22, 1, 0.36, 1] as const;
