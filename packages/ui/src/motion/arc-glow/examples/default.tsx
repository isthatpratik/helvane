import { ArcGlow, type ArcGlowProps } from "../arc-glow";

export type ArcGlowDefaultProps = Pick<ArcGlowProps, "quality" | "speed" | "paused" | "intensity" | "color">;

/** A hero: the arc rises behind a two-tone headline and one primary action. */
export default function ArcGlowDefault(props: ArcGlowDefaultProps) {
  return (
    <ArcGlow {...props} className="w-full rounded-overlay border border-border bg-surface">
      <div className="mx-auto flex min-h-112 max-w-xl flex-col items-center justify-end gap-5 px-6 pt-48 pb-12 text-center">
        <p className="label-mono text-fg-subtle">Helvane Deploy · 4.2</p>
        <h2 className="display-2 text-balance text-fg">
          Ship at first light.
          <span className="block text-fg-muted">Roll back before breakfast.</span>
        </h2>
        <p className="body-5 max-w-md text-pretty text-fg-muted">
          Every push gets a preview in 40 seconds. A failed health check returns the last good build to production with
          no action from you.
        </p>
        <a
          href="#start"
          className="title-4 rounded-control bg-fg px-4 py-2.5 text-bg outline-none transition-[opacity,scale] duration-200 ease-standard hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface active:scale-[0.96] pointer-coarse:py-3"
        >
          Start a deploy
        </a>
      </div>
    </ArcGlow>
  );
}
