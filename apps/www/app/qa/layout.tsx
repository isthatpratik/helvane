import type { ReactNode } from "react";
import { QaBar } from "./qa-bar";

export default function QaLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <QaBar />
      <div id="main">{children}</div>
    </>
  );
}
