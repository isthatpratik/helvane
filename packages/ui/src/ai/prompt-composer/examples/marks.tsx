import type { ReactNode } from "react";

/**
 * Mock marks for the demo's invented models and apps. They are original
 * geometric glyphs, not real logos. Colour is demo data: each mark takes a
 * `color`, and the demo passes a chart token.
 */

interface MarkProps {
  /** Any CSS colour. The demo passes chart tokens, e.g. `var(--hv-chart-1)`. */
  color: string;
  /** Size in px. Default 16. */
  size?: number;
}

function Mark({ color, size = 16, children }: MarkProps & { children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ color }} role="presentation">
      {children}
    </svg>
  );
}

/** Swift: three stacked chevrons, pointing forward. */
export function SwiftMark(props: MarkProps) {
  return (
    <Mark {...props}>
      <path d="M3 3.5 7 8l-4 4.5M7 3.5 11 8l-4 4.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11 3.5 15 8l-4 4.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" opacity="0.45" />
    </Mark>
  );
}

/** Deep: three rings that share a centre line, like a sounding. */
export function DeepMark(props: MarkProps) {
  return (
    <Mark {...props}>
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
      <circle cx="8" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8" cy="8" r="1.25" fill="currentColor" />
    </Mark>
  );
}

/** Postbox: an envelope fold. */
export function PostboxMark(props: MarkProps) {
  return (
    <Mark {...props}>
      <rect x="1.5" y="3" width="13" height="10" rx="2.5" fill="currentColor" />
      <path d="m3.5 5.75 4.5 3.5 4.5-3.5" stroke="var(--hv-color-surface-raised)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </Mark>
  );
}

/** Relay: a four-petal mark. */
export function RelayMark(props: MarkProps) {
  return (
    <Mark {...props}>
      <path d="M8 1.5c1.8 0 3 1.2 3 3s-1.2 3-3 3-3-1.2-3-3 1.200-3 3-3Zm0 7c1.8 0 3 1.2 3 3s-1.2 3-3 3-3-1.2-3-3 1.200-3 3-3Z" fill="currentColor" />
      <path d="M1.500 8c0-1.800 1.200-3 3-3s3 1.200 3 3-1.200 3-3 3-3-1.200-3-3Zm7 0c0-1.800 1.200-3 3-3s3 1.200 3 3-1.200 3-3 3-3-1.200-3-3Z" fill="currentColor" opacity="0.55" />
    </Mark>
  );
}

/** Tasklane: three lanes of different length. */
export function TasklaneMark(props: MarkProps) {
  return (
    <Mark {...props}>
      <rect x="2" y="2" width="3.25" height="12" rx="1.625" fill="currentColor" />
      <rect x="6.375" y="2" width="3.25" height="8" rx="1.625" fill="currentColor" opacity="0.7" />
      <rect x="10.75" y="2" width="3.25" height="5" rx="1.625" fill="currentColor" opacity="0.45" />
    </Mark>
  );
}

/** Loomdesk: an eight-point burst. */
export function LoomdeskMark(props: MarkProps) {
  return (
    <Mark {...props}>
      <path d="M8 1.500v13M1.500 8h13M3.400 3.400l9.200 9.200M12.600 3.400l-9.200 9.200" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </Mark>
  );
}

/** Knotwork: two linked loops. */
export function KnotworkMark(props: MarkProps) {
  return (
    <Mark {...props}>
      <rect x="1.750" y="4.250" width="8" height="7.500" rx="3.750" stroke="currentColor" strokeWidth="1.75" />
      <rect x="6.250" y="4.250" width="8" height="7.500" rx="3.750" stroke="currentColor" strokeWidth="1.75" opacity="0.55" />
    </Mark>
  );
}
