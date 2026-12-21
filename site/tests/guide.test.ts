import assessment from "../../docs/adoption.md?raw";
import { describe, it, expect } from "vitest";
import { existsSync, globSync, readFileSync } from "node:fs";
import {
  assessmentSteps,
  examples,
  essentials,
  parsePractices,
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
    const scratch = "Local scratch files (.local/)";
    expect(parts.at(-1)).toBe(scratch);
    expect(examples.at(-1)?.part).toBe(scratch);
    const text = makePrompt(false, [scratch]);
    expect(text).not.toContain(repository);
    expect(text).toContain(".local/");
    expect(text).not.toContain("worktrees");
    expect(text).toContain("Preserve");
  });
  it("keeps a single engineering practice in scope when all other practices are selected", () => {
    const prompt = makePrompt(false, parts, practices[0]);
    expect(prompt).toContain(practices[0].name);
    expect(prompt).not.toContain(
      examples.find((item) => item.part === essentials)!.question,
    );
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
    expect(makePrompt(false, parts)).toContain("Recommend at most one change");
    expect(examples.length).toBeGreaterThan(0);
    for (const item of examples) {
      expect(parts).toContain(item.part);
      for (const field of Object.values(item)) expect(field).toBeTruthy();
      expect(makePrompt(false, [item.part])).toContain(item.skip);
    }
    expect(makePrompt(false, [])).toBe("");
  });
  it.each(examples)(
    "assesses $part without importing starter rules",
    (item) => {
      const prompt = makePrompt(false, [item.part]);
      expect(prompt).toContain(item.question);
      expect(prompt).toContain("Recommend no change");
      expect(prompt).toContain("Wait for approval");
      expect(prompt).not.toMatch(
        /https?:|agentic-starter|<issue>|docs\/engineering|seven-day cooldown|Excalidraw/,
      );
    },
  );
  it("keeps the assessment choices aligned with the practice library", () => {
    expect(new Set(parts).size).toBe(13);
    expect(parts[0]).toBe("Shared agent instructions");
    expect(makePrompt(true, parts)).not.toContain(repository);
  });
  it.each(practices)(
    "assesses $name without prescribing the site's tool",
    (practice) => {
      const prompt = makePrompt(false, ["Engineering essentials"], practice);
      expect(prompt).toContain(practice.question);
      expect(prompt).not.toContain(practice.tool);
      expect(prompt).not.toContain(practice.adopt);
    },
  );
  it.each(examples)("can include an optional example for $part", (item) => {
    const concise = makePrompt(false, [item.part]);
    expect(concise).not.toContain(item.attempt);
    const withExample = makePrompt(false, [item.part], undefined, "", true);
    expect(withExample).toContain(item.attempt);
    expect(withExample).toContain(item.check);
    expect(withExample).toContain("Wait for approval");
  });
  it("starts from the first task even without a selected practice", () => {
    const first = makePrompt(true, []);
    expect(first).toContain("smallest working example");
    expect(first).toContain("Wait for approval");
    expect(makePrompt(true, parts, practices[0], "", true)).toBe(first);
    expect(first).not.toMatch(/current tests|existing protections|regression/i);
    expect(makePrompt(true, [], undefined, "Photo sorter")).toContain(
      "Photo sorter",
    );
  });
});
it("keeps independent review and owner control distinct", () => {
  expect(stage(4, "Agent-reviewed").body).toContain("separate agent");
  expect(stage(5, "Human-supervised").body).toContain("authorizes");
  expect(stage(5, "Autonomous").body).toContain("reviewed SHA");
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

it("preserves wrapped Markdown bullets and separates the next field", () => {
  const [item] = parsePractices(
    `# Examples

## The build breaks

**Checks**

A description.

- **Ask** What
  broke?
- **Try** Run the
  focused test.
- **Skip** Already
  covered.
- **Check** Compare
  both results.

[More](../docs/testing.md#manual-testing)`.replaceAll("\n", "\r\n"),
  );
  expect(item).toMatchObject({
    guidePath: "docs/testing.md#manual-testing",
    linkLabel: "More",
    question: "What broke?",
    attempt: "Run the focused test.",
    skip: "Already covered.",
    check: "Compare both results.",
  });
});

it("reads the four self-assessment steps independently of the heading", () => {
  const steps = assessmentSteps(assessment);
  expect(steps).toHaveLength(4);
  expect(steps[0]).toContain("Pick a recent task");
  expect(
    assessmentSteps(
      assessment.replace("## Assess without an agent", "## Self review"),
    ),
  ).toEqual(steps);
  expect(assessmentSteps("No steps")).toEqual([]);
});
