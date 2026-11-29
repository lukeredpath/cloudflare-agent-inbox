/** Light, dark, or whatever the system says. */
export type ColorScheme = "system" | "light" | "dark";

export interface ColorSchemeStore {
  load(): ColorScheme;
  apply(scheme: ColorScheme): void;
}

/**
 * Remembers the person's choice under `storageKey` (one key per app, so two apps on one origin don't
 * share it) and applies it as one attribute on the root: data-theme="light" or "dark", or none to
 * follow the system setting. tokens.css does the rest.
 */
export function createColorScheme(storageKey: string): ColorSchemeStore {
  return {
    load() {
      try {
        const stored = localStorage.getItem(storageKey);
        if (stored === "light" || stored === "dark") return stored;
      } catch {
        // storage can be unavailable; the system setting is a fine default
      }
      return "system";
    },
    apply(scheme) {
      if (scheme === "system") delete document.documentElement.dataset.theme;
      else document.documentElement.dataset.theme = scheme;
      try {
        if (scheme === "system") localStorage.removeItem(storageKey);
        else localStorage.setItem(storageKey, scheme);
      } catch {
        // not remembered; still applied for this visit
      }
    },
  };
}
