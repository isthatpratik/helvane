import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

/*
 * Reads one component's files on the server, at build time, for its specimen sheet.
 * Only the current slug is read, so no page ships another component's source.
 */

/** The repo root: the first folder above the working directory that holds `packages/ui/src`. */
function findRoot() {
  let dir = process.cwd();
  for (let i = 0; i < 5; i++) {
    if (existsSync(path.join(dir, "packages/ui/src"))) return dir;
    dir = path.dirname(dir);
  }
  throw new Error("Specimen: could not find packages/ui/src above the working directory.");
}

export interface AnatomyRow {
  /** The `data-slot` value. A `*` stands for a part of the name that the code fills in. */
  slot: string;
  /** The `data-state` values found on this part, in source order. */
  states: string[];
}

export interface ComponentSource {
  /** Folder under `packages/ui/src`, for example `charts`. */
  area: string;
  /** Path from the repo root, for links. */
  filePath: string;
  examplePath: string | null;
  code: string;
  example: string | null;
  /** npm packages the component imports, without React. */
  deps: string[];
  /** Other Helvane components it imports (they must be copied too). */
  helvaneDeps: string[];
  usesCore: boolean;
  exportName: string;
  usage: string;
  anatomy: AnatomyRow[];
}

export function readComponent(slug: string): ComponentSource | null {
  const root = findRoot();
  const src = path.join(root, "packages/ui/src");
  const area = readdirSync(src).find((dir) => existsSync(path.join(src, dir, slug, `${slug}.tsx`)));
  if (!area) return null;

  const filePath = `packages/ui/src/${area}/${slug}/${slug}.tsx`;
  const exampleRel = `packages/ui/src/${area}/${slug}/examples/default.tsx`;
  const code = readFileSync(path.join(root, filePath), "utf8");
  const example = existsSync(path.join(root, exampleRel)) ? readFileSync(path.join(root, exampleRel), "utf8") : null;

  const { deps, helvaneDeps, usesCore } = parseImports(code);
  const exportName = findExportName(code, slug);

  return {
    area,
    filePath,
    examplePath: example ? exampleRel : null,
    code,
    example,
    deps,
    helvaneDeps,
    usesCore,
    exportName,
    usage: buildUsage(example, exportName, slug),
    anatomy: parseAnatomy(code),
  };
}

/* ── Imports ─────────────────────────────────────────────────────────── */

function parseImports(code: string) {
  const specs = new Set<string>();
  for (const match of code.matchAll(/(?:from\s+|import\s+)["']([^"'.][^"']*)["']/g)) specs.add(match[1] ?? "");
  const deps = new Set<string>();
  const helvaneDeps = new Set<string>();
  let usesCore = false;
  for (const spec of specs) {
    if (spec === "@helvane/core") usesCore = true;
    else if (spec.startsWith("@helvane/ui/")) helvaneDeps.add(spec.split("/").at(-1) ?? spec);
    else {
      // "motion/react" is the "motion" package; "@scope/pkg/sub" is "@scope/pkg".
      const parts = spec.split("/");
      const name = spec.startsWith("@") ? parts.slice(0, 2).join("/") : (parts[0] ?? spec);
      if (name !== "react" && name !== "react-dom") deps.add(name);
    }
  }
  return { deps: [...deps].sort(), helvaneDeps: [...helvaneDeps], usesCore };
}

function findExportName(code: string, slug: string) {
  const pascal = slug.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase());
  if (new RegExp(`export function ${pascal}\\b`).test(code)) return pascal;
  return code.match(/export function ([A-Z]\w*)/)?.[1] ?? pascal;
}

/* ── Usage snippet ───────────────────────────────────────────────────── */

/** A short usage: the import and the first use of the component in its default example. */
function buildUsage(example: string | null, name: string, slug: string) {
  const head = `import { ${name} } from "@/components/helvane/${slug}";`;
  const tag = example ? firstTag(example, name) : null;
  return `${head}\n\n${tag ?? `<${name} />`}`;
}

const MAX_PROPS = 6;

function firstTag(source: string, name: string) {
  const start = source.search(new RegExp(`<${name}[\\s/>]`));
  if (start < 0) return null;
  // Walk to the end of the opening tag, skipping over {expressions}.
  let depth = 0;
  let end = -1;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (ch === "{") depth++;
    else if (ch === "}") depth--;
    else if (ch === ">" && depth === 0) {
      end = i;
      break;
    }
  }
  if (end < 0) return null;
  let open = source.slice(start, end + 1);
  const selfClosing = open.endsWith("/>");
  // Long expressions become {…} so the snippet stays at a glance.
  open = open.replace(/=\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}/g, (all, inner: string) =>
    inner.length > 24 || inner.includes("\n") ? "={…}" : all,
  );
  // Long text values are cut, and only the first props are kept, so the snippet stays short.
  const all = splitProps(open.slice(name.length + 1, selfClosing ? -2 : -1)).map((p) =>
    p.replace(/="([^"]{32,})"/, (_, v: string) => `="${v.slice(0, 24).trimEnd()}…"`),
  );
  const props = all.length > MAX_PROPS ? [...all.slice(0, MAX_PROPS), "/* more props: see the Code tab */"] : all;
  const flat = `<${name}${props.length ? ` ${props.join(" ")}` : ""}${selfClosing ? " />" : `>…</${name}>`}`;
  if (flat.length <= 72 || props.length === 0) return flat;
  return [`<${name}`, ...props.map((p) => `  ${p}`), selfClosing ? "/>" : `>…</${name}>`].join("\n");
}

/** Split JSX attributes on whitespace outside quotes and {expressions}. */
function splitProps(attrs: string) {
  const out: string[] = [];
  let depth = 0;
  let quote = "";
  let current = "";
  for (const ch of attrs) {
    if (quote) {
      if (ch === quote) quote = "";
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "{") depth++;
    else if (ch === "}") depth--;
    else if (/\s/.test(ch) && depth === 0) {
      if (current) out.push(current);
      current = "";
      continue;
    }
    current += ch;
  }
  if (current) out.push(current);
  return out;
}

/* ── Anatomy: data-slot and data-state ───────────────────────────────── */

function parseAnatomy(code: string): AnatomyRow[] {
  const slots: { slot: string; at: number }[] = [];
  const slotRe = /data-slot=(?:"([^"]+)"|\{\s*["']([^"']+)["']\s*\}|\{\s*`([^`]+)`\s*\})/g;
  for (const m of code.matchAll(slotRe)) {
    const raw = m[1] ?? m[2] ?? (m[3] ?? "").replace(/\$\{[^}]*\}/g, "*");
    if (raw) slots.push({ slot: raw, at: m.index ?? 0 });
  }

  const unions = stateUnions(code);
  const rows = new Map<string, Set<string>>();
  for (const s of slots) if (!rows.has(s.slot)) rows.set(s.slot, new Set());

  for (const m of code.matchAll(/data-state=/g)) {
    const at = m.index ?? 0;
    const owner = [...slots].reverse().find((s) => s.at < at && at - s.at < 600);
    if (!owner) continue;
    for (const value of stateValues(code, at + m[0].length, unions)) rows.get(owner.slot)?.add(value);
  }
  return [...rows].map(([slot, states]) => ({ slot, states: [...states] }));
}

/** String unions declared in the file, for `data-state={state}` where `state` has a union type. */
function stateUnions(code: string) {
  const values: string[] = [];
  for (const m of code.matchAll(/type\s+\w*State\s*=\s*((?:\s*\|?\s*"[^"]+")+)/g)) {
    for (const v of (m[1] ?? "").matchAll(/"([^"]+)"/g)) values.push(v[1] ?? "");
  }
  return values;
}

function stateValues(code: string, from: number, unions: string[]) {
  if (code[from] === '"') return [code.slice(from + 1, code.indexOf('"', from + 1))];
  if (code[from] !== "{") return [];
  let depth = 0;
  let end = from;
  for (let i = from; i < code.length; i++) {
    if (code[i] === "{") depth++;
    else if (code[i] === "}" && --depth === 0) {
      end = i;
      break;
    }
  }
  const expr = code.slice(from + 1, end);
  const literals = [...expr.matchAll(/["']([a-z][a-z-]*)["']/g)].map((v) => v[1] ?? "");
  return literals.length > 0 ? literals : unions;
}
