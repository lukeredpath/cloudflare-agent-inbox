import { baseIcons, defineIcons } from "../design-system/index.ts";

/** The design system's icons plus the few that only Agent Inbox needs. */
const PATHS = {
  ...baseIcons,
  agent: "M9 9h6v6H9zM4 4h16v16H4zM9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3",
  lane: "M3 6h18M3 12h18M3 18h12",
  zip: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M10 6h1M10 9h1M10 12h1M10 15h1v3h-1z",
};

export type IconName = keyof typeof PATHS;
export const Icon = defineIcons(PATHS);
