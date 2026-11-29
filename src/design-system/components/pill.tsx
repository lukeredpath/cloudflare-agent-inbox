import type { ComponentChildren } from "preact";

export type Tone = "ok" | "warn" | "bad" | "info" | "mark" | "idle";

/** A status pill with a dot. `plain` drops the dot; `mark` uses the highlighter. */
export function Pill({ tone = "idle", plain, title, children }: { tone?: Tone; plain?: boolean; title?: string; children: ComponentChildren }) {
  const cls = ["pill", tone !== "idle" && `pill-${tone}`, plain && "pill-plain"].filter(Boolean).join(" ");
  return (
    <span class={cls} title={title}>
      {children}
    </span>
  );
}
