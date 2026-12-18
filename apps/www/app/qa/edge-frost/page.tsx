"use client";

import EdgeFrostChangelog from "@helvane/ui/components/edge-frost/examples/default";
import { useState } from "react";

type Theme = "light" | "dark";

export default function EdgeFrostQA() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [layers, setLayers] = useState(4);
  const [strength, setStrength] = useState(8);
  const [tint, setTint] = useState(true);

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-6 pt-8">
        <h1 className="title-4">Edge Frost</h1>
        <div className="flex flex-wrap gap-2">
          <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
          <Toggle onClick={() => setLayers(layers === 4 ? 6 : layers === 6 ? 2 : 4)}>Layers {layers}</Toggle>
          <Toggle onClick={() => setStrength(strength === 8 ? 16 : strength === 16 ? 4 : 8)}>Blur {strength}px</Toggle>
          <Toggle onClick={() => setTint(!tint)}>{tint ? "Tint on" : "Tint off"}</Toggle>
        </div>
      </div>
      <div className="grid min-h-[70dvh] grid-cols-[minmax(0,1fr)] place-items-center px-6 py-10">
        <EdgeFrostChangelog frost={{ layers, strength, ...(tint ? {} : { tint: false }) }} />
      </div>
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
