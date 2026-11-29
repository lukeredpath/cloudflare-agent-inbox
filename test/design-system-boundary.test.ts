import { describe, expect, it } from "vitest";
import { findViolations } from "../scripts/design-system-boundary";

describe("design system boundary", () => {
  it("allows imports within the design system and from Preact", () => {
    const files = [
      { path: "index.ts", text: `export { Pill } from "./components/pill.tsx";` },
      { path: "components/modal.tsx", text: `import { useRef } from "preact/hooks";\nimport { createStore } from "../lib/store.ts";` },
      { path: "components/pill.tsx", text: `import type { ComponentChildren } from "preact";` },
      { path: "styles/index.css", text: `@import "./tokens.css";` },
    ];
    expect(findViolations(files)).toEqual([]);
  });

  it("rejects imports that leave the design system", () => {
    const files = [
      { path: "components/shell.tsx", text: `import { to } from "../../admin/router.ts";` },
      { path: "index.ts", text: `export type { LaneView } from "../worker/admin/types.ts";` },
      { path: "styles/base.css", text: `@import "../../admin/theme.css";` },
    ];
    expect(findViolations(files)).toHaveLength(3);
  });

  it("rejects packages other than Preact", () => {
    expect(findViolations([{ path: "lib/x.ts", text: `import { z } from "zod";` }])).toEqual(["lib/x.ts: imports zod; only Preact is allowed"]);
  });
});
