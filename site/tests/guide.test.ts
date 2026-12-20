import { describe, it, expect } from "vitest";
import { existsSync, globSync, readFileSync } from "node:fs";
import {
  guides,
  environment,
  parts,
  practices as workflowPractices,
  makePrompt,
  repository,
  stage,
} from "../src/guide";

import { practices } from "../src/engineering";

describe("adoption prompt", () => {
  it("includes only the selected practice", () => {
    const text = makePrompt(false, [parts[1]]);
    expect(text).toContain(repository);
    expect(text).toContain(".local/");
    expect(text).not.toContain("worktrees");
    expect(text).toContain("Preserve");
  });
  it("keeps a single engineering practice in scope when all other practices are selected", () => {
    const prompt = makePrompt(false, parts, practices[0]);
    expect(prompt).toContain(practices[0].name);
    expect(prompt).not.toContain("whole starter");
  });
  it("preserves team approval when adopting only the merge policy", () => {
    const prompt = makePrompt(false, ["Review and merge policy"]);
    expect(prompt).toContain("two or more people");
    expect(prompt).toContain(
      "independent human approval of the final revision",
    );
    expect(prompt).toContain("merge queues");
    expect(prompt).toContain("weakened tests");
  });
  it("preserves owner skips and targeted retries in the testing prompt", () => {
    const prompt = makePrompt(false, ["Testing and PR evidence"]);
    expect(prompt).toContain("skip long tests");
    expect(prompt).toContain("only failed or affected cases");
    expect(prompt).toContain("required human acceptance");
    expect(prompt).toContain("zero tests");
    expect(prompt).toContain("live services");
  });
  it("keeps checks and blockers in both handoff instructions", () => {
    const card = workflowPractices.find(
      ([, title]) => title === "Hand off unfinished work",
    );
    const prompt = makePrompt(false, ["Knowledge and session handoff"]);
    for (const text of [card?.[4], prompt]) {
      expect(text).toContain("checks run");
      expect(text).toContain("blockers");
    }
  });
  it("supports complete and empty selections", () => {
    expect(makePrompt(true, parts)).toContain("whole starter workflow");
    expect(makePrompt(false, [])).toBe("");
  });
});
it("keeps independent review and owner control distinct", () => {
  expect(stage(4, "Agent-reviewed").body).toContain("separate agent");
  expect(stage(5, "Human-supervised").body).toContain("authorizes");
  expect(stage(5, "Autonomous").body).toContain("reviewed SHA");
});
it.each([
  ["Branch naming, worktrees and cleanup", "<repo>.worktrees/"],
  ["Engineering essentials", "linting"],
  ["Epics and sub-issues", "one PR per child"],
  ["README and onboarding", "expected output"],
  [
    "Knowledge and session handoff",
    ".local/<task>/handoff.md in the primary checkout",
  ],
  ["Shared agent instructions", "AGENTS.md"],
  ["Architecture and decisions", "trade-offs"],
  ["Operations and recovery", "rollback"],
  ["Illustrated documentation", "Excalidraw"],
])("provides concrete guidance for %s alone", (part, hint) => {
  const prompt = makePrompt(false, [part]);
  expect(parts).toContain(part);
  expect(prompt).toContain(hint);
  expect(prompt).not.toContain("whole starter");
});

it("requires a human decision after agent review", () => {
  expect(stage(5, "Agent-reviewed").heading).toContain("human authorization");
  expect(stage(1, "Agent-reviewed")).toEqual(stage(1, "Human-supervised"));
  expect(stage(1, "Autonomous").body).toContain("approved queue");
});
it("resolves the overview diagram and reference pages", () => {
  expect(environment).toMatch(/\.svg$/);
  for (const [file] of guides) {
    const path = "docs/" + file + ".md";
    expect(existsSync(path), path).toBe(true);
  }
});
it("keeps explicit CI pnpm pins aligned with package.json", () => {
  const { packageManager } = JSON.parse(readFileSync("package.json", "utf8"));
  for (const file of globSync(".github/workflows/*.{yml,yaml}")) {
    const workflow = readFileSync(file, "utf8");
    const commands = workflow
      .split("\n")
      .map((line) => line.trim().replace(/^(?:-\s*)?run:\s*/, ""));
    const installs = commands.filter((line) =>
      /^npm (?:install|i) (?:--global|-g) ["']?pnpm\b/.test(line),
    );
    if (commands.some((line) => line.startsWith("pnpm "))) {
      expect(installs.length, file + " needs a pnpm pin").toBeGreaterThan(0);
    }
    for (const install of installs) {
      expect(install.split(/[\s"']+/), file).toContain(packageManager);
    }
  }
});
it("limits agent-merged work to one human assignment", () => {
  expect(stage(1, "Agent-merged").body).toContain("person assigns");
  expect(stage(4, "Agent-merged").body).toContain("separate agent");
  expect(stage(5, "Agent-merged").sample).toContain("Wait for a person");
});

it("keeps all human-only steps free of agent assignments", () => {
  for (let i = 0; i < 8; i++)
    expect(JSON.stringify(stage(i, "Human-only"))).not.toMatch(/agent/i);
  expect(stage(4, "Human-coded").body).toContain("Agent B");
});
