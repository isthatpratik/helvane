import { type LogoRailItem, LogoRail, type LogoRailProps } from "../logo-rail";

/* Invented companies, drawn as text wordmarks with a small token-only mark. No real brands. */

function Wordmark({ name, mark, className }: { name: string; mark: "dot" | "bar" | "ring" | "square" | "slash" | "none"; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 text-lg leading-none ${className ?? ""}`}>
      {mark === "dot" && <span className="size-2.5 rounded-full bg-current" />}
      {mark === "bar" && <span className="h-4 w-1 rounded-full bg-current" />}
      {mark === "ring" && <span className="size-3.5 rounded-full border-2 border-current" />}
      {mark === "square" && <span className="size-3 rounded-inner bg-current" />}
      {mark === "slash" && <span className="h-4 w-0.5 rotate-12 bg-current" />}
      {name}
    </span>
  );
}

export const logos: LogoRailItem[] = [
  { id: "halden", name: "Halden Freight", logo: <Wordmark name="Halden" mark="bar" className="font-medium tracking-tight" /> },
  { id: "orrin", name: "Orrin Health", logo: <Wordmark name="orrin" mark="ring" className="font-light tracking-tight" /> },
  { id: "quillmark", name: "Quillmark", logo: <Wordmark name="QUILLMARK" mark="none" className="font-mono text-sm tracking-widest" /> },
  { id: "vantry", name: "Vantry", logo: <Wordmark name="Vantry" mark="square" className="font-semibold tracking-tighter" /> },
  { id: "brightfold", name: "Brightfold", logo: <Wordmark name="brightfold" mark="dot" className="font-normal" /> },
  { id: "cinderpath", name: "Cinderpath", logo: <Wordmark name="Cinderpath" mark="slash" className="font-medium italic" /> },
];

export default function LogoRailDefault(props: Partial<LogoRailProps>) {
  return <LogoRail items={logos} label="Used by product teams at" {...props} />;
}
