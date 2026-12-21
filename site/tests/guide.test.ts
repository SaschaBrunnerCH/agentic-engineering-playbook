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
  publishedGuide,
  promptSources,
  promptModes,
  stage,
} from "../src/guide";

import { practices } from "../src/engineering";

describe("adoption prompt", () => {
  it("includes only the selected practice", () => {
    const scratch = "Local scratch files (.local/)";
    expect(parts.at(-1)).toBe(scratch);
    expect(examples.at(-1)?.part).toBe(scratch);
    const text = makePrompt("practice", [scratch]);
    expect(text).toContain(publishedGuide("docs/workflow.md#scratch-files"));
    expect(text).toContain(".local/");
    expect(text).not.toContain("worktrees");
    expect(text).toContain("Preserve");
  });
  it("keeps a single engineering practice in scope when all other practices are selected", () => {
    const prompt = makePrompt("practice", parts, practices[0]);
    expect(prompt).toContain(practices[0].name);
    expect(prompt).not.toContain(
      examples.find((item) => item.part === essentials)!.question,
    );
  });
  it("preserves team approval when adopting only the merge policy", () => {
    const prompt = makePrompt("practice", ["Review and merge policy"]);
    expect(prompt).toContain("two or more people");
    expect(prompt).toContain(
      "independent human approval of the final revision",
    );
    expect(prompt).toContain("merge queues");
    expect(prompt).toContain("weakened tests");
  });
  it("preserves owner skips and targeted retries in the testing prompt", () => {
    const prompt = makePrompt("practice", ["Testing and PR evidence"]);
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
    const prompt = makePrompt("practice", ["Knowledge and session handoff"]);
    for (const text of [card?.[4], prompt]) {
      expect(text).toContain("checks run");
      expect(text).toContain("blockers");
    }
  });
  it("supports complete and empty selections", () => {
    expect(makePrompt("practice", parts)).toContain(
      "Recommend at most one change",
    );
    expect(examples.length).toBeGreaterThan(0);
    for (const item of examples) {
      expect(parts).toContain(item.part);
      for (const field of Object.values(item)) expect(field).toBeTruthy();
      expect(makePrompt("practice", [item.part])).toContain(item.skip);
    }
    expect(makePrompt("practice", [])).toBe("");
  });
  it.each(examples)(
    "assesses $part without importing playbook rules",
    (item) => {
      const prompt = makePrompt("practice", [item.part]);
      expect(prompt).toContain(publishedGuide(item.guidePath));
      expect(prompt).toContain(item.question);
      expect(prompt).toContain("Recommend no change");
      expect(prompt).toContain("Wait for approval");
      expect(prompt).not.toMatch(/<issue>|seven-day cooldown|Excalidraw/);
    },
  );
  it("keeps the assessment choices aligned with the practice library", () => {
    expect(new Set(parts).size).toBe(13);
    expect(parts[0]).toBe("Shared agent instructions");
    expect(makePrompt("new", parts)).toContain(repository);
  });
  it.each(practices)(
    "assesses $name without prescribing the site's tool",
    (practice) => {
      const prompt = makePrompt(
        "practice",
        ["Engineering essentials"],
        practice,
      );
      expect(prompt).toContain(publishedGuide(practice.guidePath));
      expect(prompt).toContain(practice.question);
      expect(prompt).toContain("benefit, cost and when to skip it");
      expect(prompt).not.toContain(practice.tool);
      expect(prompt).not.toContain(practice.adopt);
    },
  );
  it.each(examples)("can include an optional example for $part", (item) => {
    const concise = makePrompt("practice", [item.part]);
    expect(concise).not.toContain(item.attempt);
    const withExample = makePrompt(
      "practice",
      [item.part],
      undefined,
      "",
      true,
    );
    expect(withExample).toContain(item.attempt);
    expect(withExample).toContain(item.check);
    expect(withExample).toContain("Wait for approval");
  });
  it("reviews an existing project without assuming a practice", () => {
    const prompt = makePrompt("existing", [], undefined, "Photo sorter");
    expect(prompt).toContain("Photo sorter");
    expect(prompt).toContain(publishedGuide("docs/adoption.md"));
    expect(prompt).toContain(publishedGuide("practices/README.md"));
    expect(prompt).toContain("local evidence");
    expect(prompt).toContain("Recommend no change");
    expect(prompt).toContain("Wait for approval");
    expect(assessment).toContain(repository);
  });
  it("uses the playbook to decide what can wait", () => {
    const prompt = makePrompt("new", []);
    expect(prompt).toContain(
      publishedGuide("docs/autonomy.md#choose-per-task"),
    );
    expect(prompt).toContain("Adopt now, Consider later or Skip");
    expect(prompt).toContain("trigger");
  });
  it("links only once to shared sources", () => {
    const urls = promptSources("practice", parts);
    expect(new Set(urls).size).toEqual(urls.length);
    const prompt = makePrompt("practice", parts);
    for (const url of urls)
      expect(prompt.split("\n").filter((line) => line === url)).toHaveLength(1);
  });
  it.each(promptModes)("requires explicit approval in %s mode", (mode) => {
    const prompt = makePrompt(mode, parts);
    expect(prompt).toContain("rules and permissions");
    expect(prompt).toContain(
      "Wait for approval before editing files, installing tools or dependencies, or changing settings",
    );
  });
  it("keeps the written prompt's approval requirements explicit", () => {
    const written = assessment.replace(/\n> /g, " ");
    expect(written).toContain("local rules and permissions");
    expect(written).toContain(
      "Wait for approval before editing files, installing tools or dependencies, or changing settings",
    );
  });
  it("points shared instructions at guidance on AGENTS.md", () => {
    const url = publishedGuide(
      "docs/documentation.md#shared-agent-instructions",
    );
    expect(promptSources("practice", ["Shared agent instructions"])).toEqual([
      url,
    ]);
    expect(promptSources("new", [])).toContain(url);
  });
  const urls = new Set([
    ...promptModes.flatMap((mode) => promptSources(mode, parts)),
    ...practices.flatMap((practice) =>
      promptSources("practice", [essentials], practice),
    ),
  ]);
  it.each([...urls])("resolves the playbook source %s", (url) => {
    const prefix = publishedGuide("");
    if (url !== repository) expect(url.startsWith(prefix)).toBe(true);
    const [file, anchor] =
      url === repository ? ["README.md"] : url.slice(prefix.length).split("#");
    const text = readFileSync(file, "utf8");
    expect(text.trim()).not.toBe("");
    if (!anchor) return;
    const headings = [
      ...text
        .replace(/^```[^\n]*\n[\s\S]*?^```\s*$/gm, "")
        .matchAll(/^#{1,6} +(.+)$/gm),
    ].map(([, title]) =>
      title
        .trim()
        .toLowerCase()
        .replace(/[^\w -]/g, "")
        .replaceAll(" ", "-"),
    );
    expect(headings).toContain(anchor);
  });
  it("starts from the first task even without a selected practice", () => {
    const first = makePrompt("new", []);
    expect(first).toContain("smallest working example");
    expect(first).toContain("Wait for approval");
    expect(makePrompt("new", parts, practices[0], "", true)).toBe(first);
    expect(first).not.toMatch(/current tests|existing protections|regression/i);
    expect(makePrompt("new", [], undefined, "Photo sorter")).toContain(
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
