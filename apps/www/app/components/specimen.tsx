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

const pad = (n: number) => String(n).padStart(2, "0");

const ghostButton =
  "relative inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border px-3.5 caption-4 text-fg " +
  "transition-[border-color,scale] duration-200 ease-standard hover:border-border-strong active:scale-[0.96] motion-reduce:transition-none " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:h-11";

/** The page around every component demo. A server component: it reads the component's files at build time. */
export function Specimen({ slug, children }: { slug: string; children: ReactNode }) {
  const { item, prev, next } = findItem(slug);
  const source = readComponent(slug);
  if (!item || !source) return <>{children}</>;

  const category = CATEGORIES.find((c) => c.id === item.category);
  const install = installCommand(source);

  return (
    <article>
      <header className="grid gap-4">
        <nav aria-label="Breadcrumb">
          <ol className="caption-5 flex items-center gap-2 text-fg-subtle">
            <li>
              <Link href="/components" className="rounded-inner transition-[color] duration-200 ease-standard hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                Components
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href={`/components#${item.category}`} className="rounded-inner transition-[color] duration-200 ease-standard hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                {category?.name}
              </Link>
            </li>
          </ol>
        </nav>
        <h1 className="display-2 text-balance">{item.name}</h1>
        <p className="body-5 max-w-2xl text-pretty text-fg-muted">{item.summary}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <CopyButton target="specimen-source" name="component code" tone="ink">
            Copy code
          </CopyButton>
          <a href={`${REPO_URL}/blob/main/${source.filePath}`} className={ghostButton}>
            Source
            <span aria-hidden className="inline-flex shrink-0 text-fg-subtle">
              <ArrowUpRight size={14} />
            </span>
          </a>
          <a href={`${REPO_URL}/blob/main/docs/components/${slug}.md`} className={ghostButton}>
            Spec
            <span aria-hidden className="inline-flex shrink-0 text-fg-subtle">
              <ArrowUpRight size={14} />
            </span>
          </a>
        </div>
      </header>

      <SpecimenTabs code={<CodePanel slug={slug} source={source} />}>{children}</SpecimenTabs>

      <Section id="installation" title="Installation">
        <InstallSteps slug={slug} source={source} install={install} />
      </Section>

      <Section id="usage" title="Usage">
        <CodeBlock id="install-usage" title="page.tsx" code={source.usage} name="usage snippet" />
        <p className="body-6 text-pretty text-fg-muted">The Code tab above has the full example with realistic data.</p>
      </Section>

      <Section id="parts" title="Parts and states">
        <AnatomyPanel source={source} />
      </Section>

      <Neighbours prev={prev} next={next} />
    </article>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mt-20 grid scroll-mt-28 gap-4">
      <h2 id={`${id}-title`} className="display-3">
        {title}
      </h2>
      {children}
    </section>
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

/* ── Installation ────────────────────────────────────────────────────── */

function InstallSteps({ slug, source, install }: { slug: string; source: ComponentSource; install: string | null }) {
  const target = `components/helvane/${slug}.tsx`;
  const raw = `https://raw.githubusercontent.com/${REPO_URL.replace("https://github.com/", "")}/main/${source.filePath}`;
  return (
    <>
      <p className="body-6 max-w-2xl text-pretty text-fg-muted">
        There is no package to install. You copy the file into your project and own the code.
      </p>
      <ol className="mt-2 grid gap-8">
        <Step n={1} title={install ? "Add the packages it imports" : source.usesCore ? "Add the shared tokens" : "No packages needed"}>
          {install && <CodeBlock id="install-deps" title="Terminal" code={install} name="install command" />}
          {!install && !source.usesCore && <p className="body-6 text-fg-muted">It needs only React.</p>}
          {source.usesCore && (
            <p className="body-6 text-pretty text-fg-muted">
              {install ? "It also uses" : "It uses"} <Code>@helvane/core</Code>. Copy the tokens in <Code>packages/core/src/styles.css</Code> into
              your global CSS and the <Code>cn()</Code> helper from <Code>packages/core/src/index.ts</Code>, once per project.
            </p>
          )}
          {source.helvaneDeps.length > 0 && (
            <p className="body-6 text-pretty text-fg-muted">
              It builds on{" "}
              {source.helvaneDeps.map((dep, i) => (
                <span key={dep}>
                  {i > 0 && ", "}
                  <Link href={`/components/${dep}`} className="text-fg underline decoration-border-strong underline-offset-4 hover:decoration-fg">
                    {CATALOG.find((c) => c.slug === dep)?.name ?? dep}
                  </Link>
                </span>
              ))}
              . Copy that file first.
            </p>
          )}
        </Step>
        <Step n={2} title="Copy the component file">
          <CodeBlock id="install-fetch" title="Terminal" code={`curl -o ${target} --create-dirs \\\n  ${raw}`} name="download command" />
          <p className="body-6 text-pretty text-fg-muted">
            Or press <span className="text-fg">Copy code</span> at the top of the page and paste it into <Code>{target}</Code>.
          </p>
        </Step>
      </ol>
    </>
  );
}

/** A numbered step. The number sits in a small circle on the left; no boxes or rules around it. */
function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-4">
      <span aria-hidden className="caption-4 grid size-7 place-items-center rounded-full bg-surface-raised text-fg-muted tabular-nums">
        {n}
      </span>
      <div className="grid min-w-0 gap-3">
        <h3 className="title-3 flex min-h-7 items-center text-pretty break-words">{title}</h3>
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
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Parts and states</caption>
          <thead>
            <tr className="border-border border-b">
              <th scope="col" className="caption-4 py-2 pr-4 font-medium text-fg-subtle">
                data-slot
              </th>
              <th scope="col" className="caption-4 py-2 pr-4 font-medium text-fg-subtle">
                data-state
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.slot} className="border-border border-b last:border-b-0">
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

/* ── Neighbours ──────────────────────────────────────────────────────── */

function Neighbours({ prev, next }: { prev?: CatalogItem; next?: CatalogItem }) {
  return (
    <nav aria-label="Previous and next component" className="mt-24 grid gap-3 sm:grid-cols-2">
      {prev ? <NeighbourLink item={prev} dir="prev" /> : <span aria-hidden className="hidden sm:block" />}
      {next ? <NeighbourLink item={next} dir="next" /> : <span aria-hidden className="hidden sm:block" />}
    </nav>
  );
}

function NeighbourLink({ item, dir }: { item: CatalogItem; dir: "prev" | "next" }) {
  return (
    <Link
      href={`/components/${item.slug}`}
      rel={dir}
      aria-keyshortcuts={dir === "prev" ? "[" : "]"}
      className={`group grid gap-1 rounded-container border border-border p-4 transition-[border-color,scale] duration-200 ease-standard hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.99] motion-reduce:transition-none ${dir === "next" ? "sm:text-right" : ""}`}
    >
      <span className={`caption-5 flex items-center gap-1.5 text-fg-subtle ${dir === "next" ? "sm:justify-end" : ""}`}>
        {dir === "prev" && (
          <span aria-hidden className="inline-flex shrink-0 transition-transform duration-200 ease-standard group-hover:-translate-x-0.5">
            <ArrowLeft size={14} />
          </span>
        )}
        {dir === "prev" ? "Previous" : "Next"}
        <kbd className="caption-4 rounded-inner bg-surface-raised px-1 font-sans">{dir === "prev" ? "[" : "]"}</kbd>
        {dir === "next" && (
          <span aria-hidden className="inline-flex shrink-0 transition-transform duration-200 ease-standard group-hover:translate-x-0.5">
            <ArrowRight size={14} />
          </span>
        )}
      </span>
      <span className="title-3">{item.name}</span>
    </Link>
  );
}
