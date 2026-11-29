import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { findViolations, type SourceFile } from "./design-system-boundary.ts";

const root = "src/design-system";
const files: SourceFile[] = readdirSync(root, { recursive: true, encoding: "utf8" })
  .filter((name) => /\.(ts|tsx|css)$/.test(name))
  .map((name) => ({ path: relative(root, join(root, name)).split("\\").join("/"), text: readFileSync(join(root, name), "utf8") }));

const problems = findViolations(files);
if (problems.length) {
  console.error(`The design system must not depend on the rest of the repo:\n${problems.map((p) => `  ${p}`).join("\n")}`);
  process.exit(1);
}
