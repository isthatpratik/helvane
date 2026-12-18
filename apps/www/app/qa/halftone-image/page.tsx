"use client";

// Relative imports until the package exports exist.
import HalftoneImageDefault, { paintRidgeline } from "@helvane/ui/components/halftone-image/examples/default";
import { HalftoneImage } from "@helvane/ui/components/halftone-image";
import { useState } from "react";

type Theme = "light" | "dark";

const PITCHES = [4, 5, 7, 10, 16];

export default function HalftoneImageQA() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [pitch, setPitch] = useState(1);
  const [accent, setAccent] = useState(true);
  const p = PITCHES[pitch % PITCHES.length] ?? 5;

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-6 pt-8">
        <h1 className="title-4">Halftone Image</h1>
        <div className="flex flex-wrap gap-2">
          <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
          <Toggle onClick={() => setPitch(pitch + 1)}>Pitch {p}px</Toggle>
          <Toggle onClick={() => setAccent(!accent)}>{accent ? "Two inks" : "One ink"}</Toggle>
        </div>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] place-items-center px-6 py-10">
        <HalftoneImageDefault pitch={p} accent={accent} />
      </div>
      <section className="mx-auto grid max-w-4xl gap-6 px-6 pb-16 sm:grid-cols-3">
        <figure className="grid gap-2">
          <HalftoneImage paint={paintRidgeline} alt="The same landscape in one ink, square." aspectRatio={1} pitch={6} />
          <figcaption className="label-mono text-fg-subtle">1:1 · one ink</figcaption>
        </figure>
        <figure className="grid gap-2">
          <HalftoneImage
            paint={paintRidgeline}
            alt="The same landscape in the info tone on its tint."
            aspectRatio={1}
            pitch={4}
            ink="var(--hv-tone-info-fg)"
            paper="var(--hv-tone-info-fill)"
          />
          <figcaption className="label-mono text-fg-subtle">Info tone pair · 4px</figcaption>
        </figure>
        <figure className="grid gap-2">
          <HalftoneImage src="data:image/png;base64,AAAA" alt="A picture that fails to load shows this text." aspectRatio={1} />
          <figcaption className="label-mono text-fg-subtle">Load error</figcaption>
        </figure>
      </section>
    </main>
  );
}

function Toggle({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="caption-4 rounded-control border border-border bg-surface px-3 py-2 text-fg-muted transition-[color,scale] duration-200 ease-standard hover:text-fg active:scale-[0.96]"
    >
      {children}
    </button>
  );
}
