import { useState } from "preact/hooks";
import type { ColorScheme, ColorSchemeStore } from "../lib/color-scheme.ts";

/** System / Light / Dark as a segmented control. Applies and remembers the choice straight away. */
export function ThemePicker({ scheme }: { scheme: ColorSchemeStore }) {
  const [current, setCurrent] = useState<ColorScheme>(scheme.load);
  return (
    <div class="seg theme-seg" role="group" aria-label="Theme">
      {(["system", "light", "dark"] as const).map((t) => (
        <button
          key={t}
          type="button"
          aria-pressed={current === t}
          onClick={() => {
            setCurrent(t);
            scheme.apply(t);
          }}
        >
          {t[0]!.toUpperCase() + t.slice(1)}
        </button>
      ))}
    </div>
  );
}
