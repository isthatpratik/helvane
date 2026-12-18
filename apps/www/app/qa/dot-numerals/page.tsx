"use client";

// Relative imports until the package exports exist.
import DotNumeralsDefault, { nextReading, START_READING } from "@helvane/ui/motion/dot-numerals/examples/default";
import { DotNumerals } from "@helvane/ui/motion/dot-numerals";
import { useEffect, useState } from "react";

type Theme = "light" | "dark";

/** Edge cases: width changes, signs, separators and marks. */
const EDGES: (number | string)[] = [99, 100, 1_000, -42, 0, "12:45", ",240.50", "98.6%", "+7/-3"];

export default function DotNumeralsQA() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [autoPlay, setAutoPlay] = useState(true);
  const [reading, setReading] = useState(START_READING);
  const [edge, setEdge] = useState(0);

  useEffect(() => {
    if (!autoPlay) return;
    const id = setInterval(() => setReading(nextReading), 2600);
    return () => clearInterval(id);
  }, [autoPlay]);

  const edgeValue = EDGES[edge % EDGES.length] ?? 0;

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-6 pt-8">
        <h1 className="title-4">Dot Numerals</h1>
        <div className="flex flex-wrap gap-2">
          <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
          <Toggle onClick={() => setAutoPlay(!autoPlay)}>{autoPlay ? "Autoplay on" : "Autoplay off"}</Toggle>
          <Toggle onClick={() => setReading(nextReading(reading))}>Change value</Toggle>
        </div>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] place-items-center px-6 py-10">
        <DotNumeralsDefault reading={reading} />
      </div>
      <section className="mx-auto flex max-w-3xl flex-wrap items-center gap-6 px-6 pb-16">
        <Toggle onClick={() => setEdge(edge + 1)}>Next edge case</Toggle>
        <DotNumerals value={edgeValue} minChars={9} size="md" aria-live="polite" />
        <DotNumerals value={edgeValue} size="sm" ghost={false} className="text-fg-muted" />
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
