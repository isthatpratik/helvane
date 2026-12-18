import type { ReactNode } from "react";
import { IndexRuler } from "./index-ruler";

export default function QaLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <IndexRuler />
      <div id="main">{children}</div>
    </>
  );
}
