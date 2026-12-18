import type { ReactNode } from "react";
import { SiteFooter } from "../site-footer";
import { SiteNav } from "../site-nav";
import { ComponentNav } from "./component-nav";

/** Every component page: the site nav, a sidebar to reach any other component, the page, and the footer. */
export default function ComponentsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteNav />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 pt-24 pb-32 sm:px-6 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-16 lg:pt-28">
        <ComponentNav />
        <div id="main" tabIndex={-1} className="min-w-0 outline-none">
          {children}
        </div>
      </div>
      <SiteFooter />
    </>
  );
}
