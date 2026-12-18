import Link from "next/link";
import { Mark } from "./site-nav";

export default function NotFound() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center bg-grid px-6">
      <div className="max-w-md rounded-card border border-border bg-surface p-8 shadow-card">
        <Mark className="size-6" />
        <p className="label-mono mt-6 text-fg-subtle">404 · Not found</p>
        <h1 className="display-3 mt-2">This page is not in the index.</h1>
        <p className="body-6 mt-3 text-pretty text-fg-muted">
          The link may be old, or the component may have a new name. Every component is listed on the home page.
        </p>
        <Link
          href="/#components"
          className="title-4 mt-6 inline-flex rounded-full bg-fg px-4 py-2.5 text-bg transition-transform duration-200 ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.97]"
        >
          Browse the components
        </Link>
      </div>
    </main>
  );
}
