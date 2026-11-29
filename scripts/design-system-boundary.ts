// The design system (src/design-system) must stay liftable as a whole: nothing in it may import
// from the rest of the repo, and the only package it may use is Preact. These are the pure rules;
// design-system-boundary-cli.ts reads the files.

export interface SourceFile {
  /** Path relative to the design system's root, with forward slashes. */
  path: string;
  text: string;
}

export const ALLOWED_PACKAGES = ["preact", "preact/hooks", "preact/jsx-runtime"];

const IMPORT = /(?:^|[\s;])(?:import|export)\s[^'"`;]*?from\s*["']([^"']+)["']|(?:^|[\s;])import\s*["']([^"']+)["']|@import\s+(?:url\()?["']([^"']+)["']/g;

/** Every import that leaves the design system or uses a package other than Preact. */
export function findViolations(files: SourceFile[]): string[] {
  const problems: string[] = [];
  for (const file of files) {
    for (const match of file.text.matchAll(IMPORT)) {
      const spec = match[1] ?? match[2] ?? match[3];
      if (!spec) continue;
      if (spec.startsWith(".")) {
        const depth = file.path.split("/").length - 1;
        const ups = spec.split("/").filter((part) => part === "..").length;
        if (ups > depth) problems.push(`${file.path}: imports ${spec}, outside the design system`);
      } else if (!ALLOWED_PACKAGES.includes(spec)) {
        problems.push(`${file.path}: imports ${spec}; only Preact is allowed`);
      }
    }
  }
  return problems;
}
