"use client";

import { DITHER_WAVE_COLORS, type DitherWaveProps } from "@helvane/ui/motion/dither-wave";
import DitherWaveCards from "@helvane/ui/motion/dither-wave/examples/default";
import { useState } from "react";

type Theme = "light" | "dark";

const PRESETS: { name: string; wave: Partial<DitherWaveProps> }[] = [
  { name: "Original", wave: {} },
  { name: "Ember", wave: { colors: DITHER_WAVE_COLORS.ember, shape: "circle", easing: "smooth" } },
  { name: "Nebula dots", wave: { colors: DITHER_WAVE_COLORS.nebula, dot: "circle", pitch: 6, trail: 200 } },
  {
    name: "Scanline",
    wave: { colors: DITHER_WAVE_COLORS.sunset, shape: "horizontal", pitch: 3, trail: 260, easing: "linear", frame: false },
  },
];

export default function DitherWaveQA() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [autoPlay, setAutoPlay] = useState(true);
  const [preset, setPreset] = useState(0);
  const [replayKey, setReplayKey] = useState(0);
  const current = PRESETS[preset] ?? PRESETS[0];

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-6 pt-8">
        <h1 className="title-4">Dither Wave</h1>
        <div className="flex flex-wrap gap-2">
          <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
          <Toggle onClick={() => setAutoPlay(!autoPlay)}>{autoPlay ? "Autoplay on" : "Autoplay off"}</Toggle>
          <Toggle onClick={() => setReplayKey(replayKey + 1)}>Replay</Toggle>
        </div>
      </div>
      <div className="mx-auto mt-6 flex max-w-3xl flex-wrap gap-2 px-6" role="tablist" aria-label="Preset">
        {PRESETS.map((p, i) => (
          <button
            key={p.name}
            type="button"
            role="tab"
            aria-selected={i === preset}
            onClick={() => {
              setPreset(i);
              setReplayKey(replayKey + 1);
            }}
            className="caption-4 rounded-md border border-border px-3 py-2 text-fg-muted transition-[color,scale] duration-200 ease-standard hover:text-fg active:scale-[0.96] aria-selected:bg-surface aria-selected:text-fg"
          >
            {p.name}
          </button>
        ))}
      </div>
      <div className="grid min-h-[70dvh] grid-cols-[minmax(0,1fr)] place-items-center px-6 py-10">
        <DitherWaveCards autoPlay={autoPlay} replayKey={replayKey} wave={current?.wave} />
      </div>
    </main>
  );
}

function Toggle({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="caption-4 rounded-md border border-border bg-surface px-3 py-2 text-fg-muted transition-[color,scale] duration-200 ease-standard hover:text-fg active:scale-[0.96]"
    >
      {children}
    </button>
  );
}
