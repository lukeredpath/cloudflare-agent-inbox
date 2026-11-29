import { describe, expect, it } from "vitest";
import { ALLOWED_REFERENCES, parseDenylist, scan } from "../scripts/pii-scan";

const CANARY = "canary-term-xyz";

describe("parseDenylist", () => {
  it("ignores blanks and comments and trims", () => {
    expect(parseDenylist(`# note\n\n  one  \ntwo\r\n`)).toEqual(["one", "two"]);
  });
});

describe("scan", () => {
  it("catches a planted canary in file contents, case-insensitively", () => {
    const hits = scan([{ path: "src/a.ts", content: `line one\nsee ${CANARY.toUpperCase()} here` }], [CANARY]);
    expect(hits).toEqual([{ path: "src/a.ts", line: 2, entry: 1 }]);
  });

  it("catches a canary in a path", () => {
    const hits = scan([{ path: `docs/${CANARY}.md`, content: "clean" }], ["other", CANARY]);
    expect(hits).toEqual([{ path: `docs/${CANARY}.md`, line: 0, entry: 2 }]);
  });

  it("passes a clean tree", () => {
    expect(scan([{ path: "src/a.ts", content: "nothing to see" }], [CANARY])).toEqual([]);
  });

  it("never includes the term in its report", () => {
    const hits = scan([{ path: "a", content: CANARY }], [CANARY]);
    expect(JSON.stringify(hits)).not.toContain(CANARY);
  });
});

describe("allowed references", () => {
  // Taken from the allowed list, so this file never spells the owner's name on its own.
  const [scoped, repo] = ALLOWED_REFERENCES as [string, string];
  const owner = repo.split("/")[0]!;
  const lines = (...content: string[]) => scan([{ path: "a", content: content.join("\n") }], [owner]).map((h) => h.line);

  it("ignores the exact package and repository references", () => {
    expect(lines(`from "${scoped}";`, `"github:${repo}#abc123"`, `git+ssh://git@github.com/${repo}.git#abc123`, `${scoped}/styles.css`)).toEqual([]);
  });

  it("still catches the name anywhere else", () => {
    expect(lines(owner, `${owner}/another`, `@${owner}/other`, `${repo}-private`, `${repo}2`, `${owner}.example`)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("still catches the name beside an allowed reference", () => {
    expect(lines(`${scoped} by ${owner}`)).toEqual([1]);
  });

  it("does not excuse paths", () => {
    expect(scan([{ path: `vendor/${repo}/x`, content: "" }], [owner])).toHaveLength(1);
  });
});
