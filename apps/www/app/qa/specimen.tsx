import { CopyChip } from "@helvane/ui/motion/copy-chip";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "runeicons-react";
import { CATALOG, CATEGORIES, type CatalogItem, findItem, REPO_URL } from "../catalog";
import { CopyButton } from "./copy-button";
import { type ComponentSource, readComponent } from "./specimen-source";
import { SpecimenTabs } from "./specimen-tabs";
import "./specimen.css";

/*
 * Specimen sheet: the shared page around every component demo.
 * A server component. It reads the current component's files at build time and passes
 * them down as rendered HTML, so the client islands (tabs, copy buttons) stay small.
 */

const SHORT: Record<CatalogItem["category"], string> = {
  ai: "AI",
  motion: "Motion",
  effects: "Effects",
  blocks: "Blocks",
  charts: "Charts",
};

const pad = (n: number) => String(n).padStart(2, "0");

const linkButton =
  "relative inline-flex h-8 shrink-0 items-center gap-1.5 rounded-control border border-border bg-surface px-3 caption-4 text-fg-muted " +
  "transition-[color,border-color,scale] duration-200 ease-standard hover:border-border-strong hover:text-fg active:scale-[0.96] motion-reduce:transition-none " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring after:absolute after:-inset-1 pointer-coarse:after:-inset-1.5";

export function Specimen({ slug, children }: { slug: string; children: ReactNode }) {
  const { item, prev, next } = findItem(slug);
  const source = readComponent(slug);
  if (!item || !source) return <>{children}</>;

  const inCategory = CATALOG.filter((c) => c.category === item.category);
  const categoryIndex = inCategory.indexOf(item) + 1;
  const globalIndex = CATALOG.indexOf(item) + 1;
  const install = installCommand(source);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 sm:px-6">
      {/* Header: what it is and the three things you came to do. */}
      <header className="relative grid gap-4 border-border border-b pt-10 pb-8 sm:pt-14">
        <p className="label-mono flex items-center gap-2 text-fg-subtle">
          <span className="text-fg-muted">
            {SHORT[item.category]} · {pad(categoryIndex)}
          </span>
          <span aria-hidden className="h-px w-6 bg-border-strong" />
          <span className="tabular-nums">
            Sheet {pad(globalIndex)} of {CATALOG.length}
          </span>
        </p>
        <h1 className="display-2 text-balance">{item.name}</h1>
        <p className="body-5 max-w-2xl text-pretty text-fg-muted">{item.summary}</p>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          {install && <CopyChip value={install} label="install command" className="max-w-full" />}
          <CopyButton target="specimen-source" name="component code" tone="ink">
            Copy code
          </CopyButton>
          <a href={`${REPO_URL}/blob/main/docs/components/${slug}.md`} className={linkButton}>
            View spec
            <span aria-hidden className="inline-flex shrink-0">
              <ArrowUpRight size={14} />
            </span>
          </a>
          <a href={`${REPO_URL}/blob/main/${source.filePath}`} className={linkButton}>
            Source
            <span aria-hidden className="inline-flex shrink-0">
              <ArrowUpRight size={14} />
            </span>
          </a>
        </div>
        {/* The sheet number, set large and quiet, like a specimen plate. */}
        <p
          aria-hidden
          className="display-1 pointer-events-none absolute top-12 right-0 hidden font-mono text-fg-faint tabular-nums lg:block"
        >
          {pad(globalIndex)}
        </p>
      </header>

      <SpecimenTabs
        code={<CodePanel slug={slug} source={source} />}
        install={<InstallPanel slug={slug} source={source} install={install} />}
        anatomy={<AnatomyPanel source={source} />}
      >
        {children}
      </SpecimenTabs>

      <SheetFooter slug={slug} prev={prev} next={next} />
    </main>
  );
}

function installCommand(source: ComponentSource) {
  return source.deps.length > 0 ? `pnpm add ${source.deps.join(" ")}` : null;
}

/* ── Code ────────────────────────────────────────────────────────────── */

function CodePanel({ slug, source }: { slug: string; source: ComponentSource }) {
  return (
    <div className="grid gap-6">
      {source.example && (
        <CodeBlock id="specimen-example" title="examples/default.tsx" code={source.example} name="example code" numbered />
      )}
      <CodeBlock id="specimen-source" title={`${slug}.tsx`} code={source.code} name="component code" numbered />
    </div>
  );
}

function CodeBlock({
  id,
  title,
  code,
  name,
  numbered = false,
}: {
  id: string;
  title: string;
  code: string;
  name: string;
  numbered?: boolean;
}) {
  const text = code.replace(/\n$/, "");
  const lines = text.split("\n").length;
  return (
    <figure className="min-w-0 overflow-hidden rounded-container border border-border bg-surface">
      <figcaption className="flex h-11 items-center justify-between gap-3 border-border border-b pr-1.5 pl-4">
        <span className="label-mono truncate text-fg-muted" title={title}>
          {title}
        </span>
        <span className="flex items-center gap-3">
          {numbered && <span className="caption-5 text-fg-subtle tabular-nums">{lines} lines</span>}
          <CopyButton target={id} name={name} />
        </span>
      </figcaption>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling region must be reachable by keyboard */}
      <div tabIndex={0} role="region" aria-label={title} className={`${numbered ? "max-h-128" : ""} overflow-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring`}>
        <pre className="flex w-max min-w-full py-3 font-mono text-xs/5">
          {numbered && (
            <span aria-hidden className="sticky left-0 shrink-0 select-none bg-surface pr-4 pl-4 text-right text-fg-subtle tabular-nums">
              {Array.from({ length: lines }, (_, i) => i + 1).join("\n")}
            </span>
          )}
          <code id={id} className={`text-fg ${numbered ? "pr-6" : "px-4"}`}>
            {tint(text)}
          </code>
        </pre>
      </div>
    </figure>
  );
}

/** A tiny colouring: comments and strings step down in tone. Everything else stays plain. */
function tint(code: string) {
  const out: ReactNode[] = [];
  const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|\{\/\*[\s\S]*?\*\/\})|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')/g;
  let last = 0;
  for (const m of code.matchAll(re)) {
    const at = m.index ?? 0;
    if (at > last) out.push(code.slice(last, at));
    out.push(
      <span key={at} className={m[1] ? "text-fg-subtle" : "text-fg-muted"}>
        {m[0]}
      </span>,
    );
    last = at + m[0].length;
  }
  out.push(code.slice(last));
  return out;
}

/* ── Install ─────────────────────────────────────────────────────────── */

function InstallPanel({ slug, source, install }: { slug: string; source: ComponentSource; install: string | null }) {
  const target = `components/helvane/${slug}.tsx`;
  const raw = `https://raw.githubusercontent.com/${REPO_URL.replace("https://github.com/", "")}/main/${source.filePath}`;
  return (
    <div className="grid gap-6">
      <p className="body-6 max-w-2xl text-pretty text-fg-muted">
        There is no registry yet. You copy the file into your project and own the code. Three steps:
      </p>
      <ol className="grid gap-px overflow-hidden rounded-container border border-border bg-border">
        <Step n={1} title="Add the packages it imports">
          {install ? (
            <CodeBlock id="install-deps" title="Terminal" code={install} name="install command" />
          ) : (
            <p className="body-6 text-fg-muted">It needs no packages besides React.</p>
          )}
          {source.usesCore && (
            <p className="body-6 text-pretty text-fg-muted">
              It also uses <Code>@helvane/core</Code>: copy the tokens in <Code>packages/core/src/styles.css</Code> into your
              global CSS, and the <Code>cn()</Code> helper from <Code>packages/core/src/index.ts</Code>. Then point the
              import at your copy.
            </p>
          )}
          {source.helvaneDeps.length > 0 && (
            <p className="body-6 text-pretty text-fg-muted">
              It builds on{" "}
              {source.helvaneDeps.map((dep, i) => (
                <span key={dep}>
                  {i > 0 && ", "}
                  <Link href={`/qa/${dep}`} className="text-fg underline decoration-border-strong underline-offset-4 hover:decoration-fg">
                    {CATALOG.find((c) => c.slug === dep)?.name ?? dep}
                  </Link>
                </span>
              ))}
              . Copy that file first.
            </p>
          )}
        </Step>
        <Step n={2} title={`Copy the file to ${target}`}>
          <CodeBlock id="install-fetch" title="Terminal" code={`curl -o ${target} --create-dirs \\\n  ${raw}`} name="download command" />
          <p className="body-6 text-fg-muted">
            Or use <span className="text-fg">Copy code</span> at the top of this page and paste it into the file.
          </p>
        </Step>
        <Step n={3} title="Use it">
          <CodeBlock id="install-usage" title="page.tsx" code={source.usage} name="usage snippet" />
          <p className="body-6 text-fg-muted">The Code tab has the full example with realistic data.</p>
        </Step>
      </ol>
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className="grid gap-3 bg-surface p-4 sm:grid-cols-[2.5rem_minmax(0,1fr)] sm:p-6">
      <span aria-hidden className="label-mono pt-0.5 text-fg-subtle tabular-nums">
        {pad(n)}
      </span>
      <div className="grid min-w-0 gap-3">
        <h3 className="title-3 text-pretty break-words">{title}</h3>
        {children}
      </div>
    </li>
  );
}

function Code({ children }: { children: ReactNode }) {
  return <code className="rounded-inner bg-surface-raised px-1 font-mono text-[0.9em] text-fg break-words">{children}</code>;
}

/* ── Anatomy ─────────────────────────────────────────────────────────── */

function AnatomyPanel({ source }: { source: ComponentSource }) {
  const rows = source.anatomy;
  const withState = [...rows].sort((a, b) => b.states.length - a.states.length)[0];
  const example = withState?.states.length
    ? `[data-slot="${withState.slot}"][data-state="${withState.states[0]}"] {\n  /* your styles */\n}`
    : rows[0]
      ? `[data-slot="${rows[0].slot}"] {\n  /* your styles */\n}`
      : null;
  const stateCount = rows.reduce((sum, r) => sum + r.states.length, 0);

  return (
    <div className="grid gap-6">
      <p className="body-6 max-w-2xl text-pretty text-fg-muted">
        Every part has a <Code>data-slot</Code> and every changing part has a <Code>data-state</Code>. Restyle them from
        your own CSS without changing the file. {rows.length} parts, {stateCount} states.
      </p>
      {rows.length === 0 ? (
        <p className="body-6 rounded-container border border-border border-dashed bg-surface p-6 text-pretty text-fg-muted">
          This component has no <Code>data-slot</Code> hooks yet. Style it through its <Code>className</Code> prop for now.
        </p>
      ) : (
      <div className="overflow-x-auto rounded-container border border-border bg-surface">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Parts and states</caption>
          <thead>
            <tr className="border-border border-b">
              <th scope="col" className="label-mono w-12 py-3 pl-4 font-medium text-fg-subtle">
                #
              </th>
              <th scope="col" className="label-mono py-3 pr-4 font-medium text-fg-subtle">
                data-slot
              </th>
              <th scope="col" className="label-mono py-3 pr-4 font-medium text-fg-subtle">
                data-state
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.slot} className="border-border border-b last:border-b-0">
                <td className="caption-5 py-3 pl-4 align-middle text-fg-subtle tabular-nums">{pad(i + 1)}</td>
                <td className="py-3 pr-4 align-middle font-mono text-xs/5 text-fg break-all">{row.slot}</td>
                <td className="py-3 pr-4 align-middle">
                  {row.states.length > 0 ? (
                    <ul className="flex flex-wrap gap-1.5">
                      {row.states.map((state) => (
                        <li
                          key={state}
                          className="caption-4 inline-flex h-6 items-center rounded-inner border border-border bg-surface-raised px-1.5 font-mono text-fg-muted"
                        >
                          {state}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="caption-5 text-fg-subtle">None</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}
      {example && <CodeBlock id="anatomy-example" title="globals.css" code={example} name="CSS example" />}
    </div>
  );
}

/* ── Footer ──────────────────────────────────────────────────────────── */

function SheetFooter({ slug, prev, next }: { slug: string; prev?: CatalogItem; next?: CatalogItem }) {
  return (
    <nav aria-label="More components" className="mt-16 grid gap-12 border-border border-t pt-10 pb-24">
      <div className="grid gap-4 sm:grid-cols-2">
        {prev ? <NeighbourCard item={prev} dir="prev" /> : <span aria-hidden className="hidden sm:block" />}
        {next ? <NeighbourCard item={next} dir="next" /> : <span aria-hidden className="hidden sm:block" />}
      </div>
      <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-5">
        {CATEGORIES.map((cat) => (
          <div key={cat.id} className="grid content-start gap-3">
            <h2 className="label-mono text-fg-subtle">{cat.name}</h2>
            <ul className="grid">
              {CATALOG.filter((c) => c.category === cat.id).map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/qa/${c.slug}`}
                    aria-current={c.slug === slug ? "page" : undefined}
                    className="body-6 inline-flex min-h-8 items-center rounded-inner text-fg-muted transition-[color] duration-200 ease-standard hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=page]:text-fg aria-[current=page]:underline aria-[current=page]:decoration-border-strong aria-[current=page]:underline-offset-4 pointer-coarse:min-h-11"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}

function NeighbourCard({ item, dir }: { item: CatalogItem; dir: "prev" | "next" }) {
  const index = CATALOG.indexOf(item) + 1;
  return (
    <Link
      href={`/qa/${item.slug}`}
      rel={dir}
      className={`group grid gap-6 rounded-card border border-border bg-surface p-5 transition-[border-color,scale] duration-200 ease-standard hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.99] motion-reduce:transition-none ${dir === "next" ? "sm:text-right" : ""}`}
    >
      <span className={`label-mono flex items-center gap-2 text-fg-subtle ${dir === "next" ? "sm:justify-end" : ""}`}>
        {dir === "prev" && (
          <span aria-hidden className="inline-flex shrink-0 transition-transform duration-200 ease-standard group-hover:-translate-x-0.5">
            <ArrowLeft size={14} />
          </span>
        )}
        {dir === "prev" ? "Previous" : "Next"} · {pad(index)}
        {dir === "next" && (
          <span aria-hidden className="inline-flex shrink-0 transition-transform duration-200 ease-standard group-hover:translate-x-0.5">
            <ArrowRight size={14} />
          </span>
        )}
      </span>
      <span className="grid gap-1">
        <span className="display-3">{item.name}</span>
        <span className="body-6 text-pretty text-fg-muted">{item.summary}</span>
      </span>
    </Link>
  );
}
