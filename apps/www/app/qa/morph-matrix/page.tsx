"use client";

// Relative imports until the package exports exist.
import MorphMatrixDefault from "@helvane/ui/motion/morph-matrix/examples/default";
import { MorphMatrix, type MorphShapeName } from "@helvane/ui/motion/morph-matrix";
import { useEffect, useState } from "react";

type Theme = "light" | "dark";

const ORDER: MorphShapeName[] = ["bar", "pill", "circle", "panel"];

export default function MorphMatrixQA() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [autoPlay, setAutoPlay] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!autoPlay) return;
    const id = setInterval(() => setStep((s) => s + 1), 1400);
    return () => clearInterval(id);
  }, [autoPlay]);

  const shape = ORDER[step % ORDER.length] ?? "bar";

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-6 pt-8">
        <h1 className="title-4">Morph Matrix</h1>
        <div className="flex flex-wrap gap-2">
          <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
          <Toggle onClick={() => setAutoPlay(!autoPlay)}>{autoPlay ? "Autoplay on" : "Autoplay off"}</Toggle>
          <Toggle onClick={() => setStep(step + 1)}>Next shape</Toggle>
        </div>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] place-items-center px-6 py-10">
        <MorphMatrixDefault />
      </div>
      <section className="mx-auto flex max-w-3xl flex-wrap items-center gap-8 px-6 pb-16">
        <MorphMatrix shape={shape} size={9} scale="sm" label={shape} />
        <MorphMatrix shape={shape} size={15} scale="md" accent={0} label={shape} className="text-fg-muted" />
        <MorphMatrix shape={shape} size={25} scale="lg" seed={7} label={shape} />
        <MorphMatrix shape={{ width: 0.5, height: 0.5, radius: 0 }} size={11} label="Custom square" />
        <p className="label-mono text-fg-subtle">{shape}</p>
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
