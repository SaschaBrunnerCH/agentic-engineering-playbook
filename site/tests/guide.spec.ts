import { test, expect } from "@playwright/test";

test("explore the workflow, select one practice and save setup progress", async ({
  page,
  context,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("response", (r) => {
    if (!r.ok() && r.status() >= 400) errors.push(r.url());
  });
  page.on("requestfailed", (r) => errors.push(r.url()));
  await page.goto("./");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await expect(page.locator("#problems")).toBeInViewport();
  await expect(button("Example workflow")).toHaveAccessibleDescription(
    /previous handoff.*worktree.*review/,
  );
  await button("Example workflow").click();
  await expect(
    page.getByRole("dialog", { name: "Example workflow" }),
  ).toBeVisible();
  await expect(page.locator("#enlarged")).toHaveAttribute(
    "alt",
    /previous handoff/,
  );
  await page.keyboard.press("Escape");
  await page.getByText("Keep evidence local").click();
  await expect(page.getByText("Separate source from artifacts")).toBeVisible();
  await page.getByRole("link", { name: "Explore workflow" }).click();
  await expect(page.locator("#count")).toHaveText("Step 1 of 8");
  await button("Next").click();
  await button("Autonomous").click();
  await expect(page.locator("#example")).toContainText("approved queue");
  await button("Agent-reviewed").click();
  await expect(page.locator("#mode-summary")).toContainText("You authorize");
  await expect(page.locator("#count")).toHaveText("Step 2 of 8");
  await button("Next").click();
  await expect(page.locator("#count")).toHaveText("Step 3 of 8");
  await expect(page.locator("#sample")).toContainText("repo-xxxxx.worktrees/");
  await expect(page.locator("#sample")).toContainText("XX-short-slug/");
  await button("Autonomous").click();
  await expect(page.locator("#shared")).toBeHidden();
  await expect(page.locator("#count")).toHaveText("Step 3 of 8");
  await button("Human-supervised").click();
  await expect(page.locator("#count")).toHaveText("Step 3 of 8");
  await button("Back").click();
  await button("Back").press("Enter");
  await expect(button("Next")).toBeFocused();
  await button("Review").click();
  await button("Autonomous").click();
  await expect(page.locator("#example")).toContainText("separate agent");
  await button("Agent-reviewed").click();
  await expect(page.locator("#example")).toContainText("separate agent");
  await button("Merge").click();
  await expect(page.locator("#example")).toContainText(
    "Wait for human authorization",
  );
  await button("Human-supervised").click();
  await expect(page.locator("#example")).toContainText("authorizes");
  await button("Next").click();
  await expect(page.locator("#example")).toContainText("release policy");
  await button("Next").click();
  await expect(page.locator("#example")).toContainText("feedback loop");
  await button("Restart").click();
  await expect(page.locator("#count")).toHaveText("Step 1 of 8");
  await page.getByRole("button", { name: "Specific practices" }).click();
  await expect(page.getByLabel("Assess all practices")).not.toBeChecked();
  await expect(button("Copy prompt")).toBeDisabled();
  await page.getByLabel("Local scratch files").check();
  const prompt = page.getByLabel("Agent prompt");
  await expect(prompt).toHaveValue(/\.local\//);
  await expect(prompt).not.toHaveValue(/worktrees/);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await button("Copy prompt").click();
  await expect(page.getByRole("status")).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toEqual(
    await prompt.inputValue(),
  );
  await button("New project").click();
  await expect(prompt).toHaveValue(/new project/);
  await page.locator("#setup summary").click();
  await page.locator("#tasks input").first().check();
  await page.goto("./index.html");
  await page.locator("#setup").evaluate((n) => n.setAttribute("open", ""));
  await expect(page.locator("#tasks input").first()).toBeChecked();
  await button("Reset checklist").click();
  await expect(page.locator("#progress")).toHaveText("0 / 5");
  for (const img of await page.locator("img:visible").all()) {
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((i) => (i as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0);
  }
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});

test("prerequisites unlock parallel work and the epic needs a final check", async ({
  page,
}) => {
  await page.goto("./");
  await page.locator("#planning summary").click();
  const [save, name, remove, errors] = await page
    .locator("#children input")
    .all();
  await expect(name).toBeDisabled();
  await save.check();
  await expect(name).toBeEnabled();
  await expect(errors).toBeEnabled();
  await expect(remove).toBeDisabled();
  await name.check();
  await remove.check();
  await errors.check();
  await expect(page.locator("#planStatus")).toContainText("Verify #80");
  await name.uncheck();
  await expect(remove).not.toBeChecked();
  await expect(errors).toBeChecked();
  await page.getByText("Reset example").click();
  await expect(page.locator("#planStatus")).toContainText("0/4");
});

test("adopt one engineering practice or the whole set", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("link", { name: "Essentials", exact: true }).click();
  const diagram = page.getByRole("link", { name: "View the delivery diagram" });
  const url = await diagram.evaluate((link: HTMLAnchorElement) => link.href);
  const response = await page.request.get(url);
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("image/svg+xml");
  await page.getByText("Which checks fit my change?").click();
  const checks = page.getByRole("table", { name: "Checks by change type" });
  await expect(checks.getByRole("rowheader")).toHaveCount(5);
  await expect(
    checks.getByRole("row").filter({ hasText: "Run headless" }),
  ).toContainText("manual acceptance");
  await page
    .locator("#tool-list summary")
    .filter({ hasText: "Unit and regression testing" })
    .click();
  await expect(page.locator("#tool-list details[open] b").first()).toHaveText(
    "Vitest",
  );
  await expect(page.locator("#tool-list code:visible")).toHaveText(
    'pnpm test -t "adoption prompt"',
  );
  await page
    .getByRole("button", { name: "Build an essentials prompt" })
    .click();
  const prompt = page.getByLabel("Agent prompt");
  await expect(prompt).toHaveValue(/linting/);
  const picker = page.getByLabel("Engineering practice to assess");
  await expect(picker).toBeFocused();
  await expect(picker).toBeInViewport({ ratio: 1 });
  await picker.selectOption("Unit and regression testing");
  await expect(prompt).toHaveValue(/Unit and regression testing.*focused test/);
  await expect(prompt).not.toHaveValue(/linting|worktrees/);
  if (!(await page.getByLabel("Assess all practices").isVisible()))
    await page.locator("#scope-title").click();
  await page.getByLabel("Assess all practices").check();
  await expect(picker).toBeHidden();
  await expect(prompt).toHaveValue(/Recommend at most one change/);
});

test("the essentials picker stays visible on short screens", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("./");
  await page
    .getByRole("button", { name: "Build an essentials prompt" })
    .click();
  const picker = page.getByLabel("Engineering practice to assess");
  await expect(picker).toBeFocused();
  await expect(picker).toBeInViewport({ ratio: 1 });
});

test("compare all seven flows without losing the selected step", async ({
  page,
}) => {
  await page.goto("./#workflow");
  const steps = page.locator("#diagrams button");
  await expect(steps).toHaveCount(8);
  for (let i = 0; i < 8; i++) {
    await steps.nth(i).click();
    for (const [name, roles, next] of [
      [
        "Human-only",
        ["Human", "Human", "Human", "Human", "Human"],
        "Choose next task",
      ],
      [
        "Agent test author",
        ["Human", "Human", "Agent A", "Human", "Human"],
        "Choose next task",
      ],
      [
        "Human-coded",
        ["Human", "Human", "Agent A", "Agent B", "Human"],
        "Choose next task",
      ],
      [
        "Human-supervised",
        ["Human", "Agent A", "Agent A", "Human", "Human"],
        "Wait for assignment",
      ],
      [
        "Agent-reviewed",
        ["Human", "Agent A", "Agent A", "Agent B", "Human"],
        "Wait for assignment",
      ],
      [
        "Agent-merged",
        ["Human", "Agent A", "Agent A", "Agent B", "Agent A"],
        "Wait for assignment",
      ],
      [
        "Autonomous",
        ["Agent A", "Agent A", "Agent A", "Agent B", "Agent A"],
        "Next eligible issue",
      ],
    ] as const) {
      await page.getByRole("button", { name, exact: true }).click();
      await expect(steps.nth(i)).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator("#steps button span:last-child")).toHaveText([
        ...roles,
      ]);
      await expect(page.locator("#continue")).toHaveText(next);
      await expect(page.locator("#shared")).toBeVisible({
        visible: [0, 6, 7].includes(i),
      });
    }
  }
});
test("people can own implementation and check manual acceptance", async ({
  page,
}) => {
  await page.goto("./#workflow");
  await page.getByRole("button", { name: "Human-only", exact: true }).click();
  await page.getByRole("button", { name: "Coding", exact: true }).click();
  await expect(page.locator("#example")).toContainText(
    "Write the fix yourself",
  );
  await page.getByRole("button", { name: "Human-coded", exact: true }).click();
  await expect(page.locator("#example")).toContainText(
    "Write the fix yourself",
  );
  await page
    .getByRole("button", { name: "Agent test author", exact: true })
    .click();
  await expect(page.locator("#example")).toContainText(
    "Write the fix yourself",
  );
  await page.getByRole("button", { name: "Write tests", exact: true }).click();
  await expect(page.locator("#example")).toContainText("without running it");
  await page.getByRole("button", { name: "Review", exact: true }).click();
  await expect(page.locator("#example")).toContainText(
    "Review the code and tests",
  );
  await page.locator(".manual summary").click();
  await expect(page.locator(".manual")).toContainText("Before merge");
  await expect(page.locator(".manual")).toContainText("After release");
});

test("prompt generation stays local after the guide loads", async ({
  page,
  context,
}) => {
  await page.goto("./#adopt");
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const requests: string[] = [];
  await context.route("**/*", (route) => {
    requests.push(route.request().resourceType());
    return route.abort();
  });
  await page.getByRole("button", { name: "Specific practices" }).click();
  await expect(page.getByLabel("Assess all practices")).not.toBeChecked();
  await page.getByLabel("Knowledge and session handoff").check();
  const prompt = page.getByLabel("Agent prompt");
  await expect(prompt).toHaveValue(/checks run, blockers/);
  await page.getByRole("button", { name: "Two changes collide" }).click();
  await page.locator("#assess").click();
  await page.getByLabel("Project context").fill("Synthetic photo sorter");
  await page.getByLabel("Include examples").check();
  await expect(prompt).toHaveValue(
    /Synthetic photo sorter.*git worktree list/s,
  );
  const before = await prompt.inputValue();
  await page.getByRole("button", { name: "New project" }).click();
  await expect(prompt).toHaveValue(
    /new project.*Synthetic photo sorter.*smallest working example/s,
  );
  await expect(page.locator("#practice-options")).toBeHidden();
  await page.getByRole("button", { name: "Existing project" }).click();
  await expect(prompt).toHaveValue(
    /Synthetic photo sorter.*docs\/adoption.md/s,
  );
  await page.getByRole("button", { name: "Specific practices" }).click();
  await expect(prompt).toHaveValue(before);
  expect(requests).toEqual([]);
});

for (const [orientation, viewport] of [
  ["portrait", { width: 768, height: 930 }],
  ["landscape", { width: 930, height: 768 }],
] as const) {
  test(
    `choose a practice in ${orientation}`,
    { tag: "@tablet" },
    async ({ page }) => {
      if (orientation === "landscape") await page.setViewportSize(viewport);
      await page.goto("./");
      expect(page.viewportSize()).toEqual(viewport);
      await page
        .getByRole("button", { name: "Build an essentials prompt" })
        .tap();
      const picker = page.getByLabel("Engineering practice to assess");
      const prompt = page.getByLabel("Agent prompt");
      await expect(picker).toBeInViewport({ ratio: 1 });
      await expect(prompt).toHaveValue(/linting/);
      await picker.selectOption("Unit and regression testing");
      await expect(prompt).toHaveValue(
        /Unit and regression testing.*focused test/,
      );
      await expect(prompt).not.toHaveValue(/linting/);
      await expect(picker).toBeInViewport({ ratio: 1 });
      const pickerBox = await picker.boundingBox();
      const promptBox = await prompt.boundingBox();
      if (!pickerBox || !promptBox) throw new Error("Missing picker or prompt");
      if (orientation === "portrait") {
        expect(promptBox.y).toBeGreaterThanOrEqual(
          pickerBox.y + pickerBox.height,
        );
      } else {
        expect(promptBox.x).toBeGreaterThanOrEqual(
          pickerBox.x + pickerBox.width,
        );
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(viewport.width);
    },
  );
}

test("assess one problem before editing", async ({ page, context }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Two changes collide" }).click();
  await expect(page.locator("#skip")).toContainText("one task");
  await page.locator("#assess").click();
  const copy = page.locator("#copy");
  await expect(copy).toBeFocused();
  await expect(copy).toBeInViewport({ ratio: 1 });
  await page.getByLabel("Project context").fill("Two concurrent fixes");
  const output = page.getByLabel("Agent prompt");
  await expect(output).toHaveValue(
    /Two concurrent fixes.*worktrees.*Wait for approval/s,
  );
  await expect(page.locator("#choices input:checked")).toHaveCount(1);
  await expect(output).not.toHaveValue(/git worktree list/);
  await page.getByLabel("Include examples").check();
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await copy.click();
  await expect(page.locator("#feedback")).toHaveText("Copied");
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain("app.worktrees/55-fix-login");
  expect(copied).toContain("git worktree list");
  expect(copied).toContain("Wait for approval");
  await page.getByLabel("Include examples").uncheck();
  await expect(output).not.toHaveValue(/git worktree list/);
});

test("each problem leads to its own assessment question", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("link", { name: "Practices", exact: true }).click();
  await expect(page.locator("#start")).toBeInViewport();
  await expect(page.locator("#practice-library")).toHaveAttribute(
    "href",
    /\/blob\/main\/practices\/README.md$/,
  );
  const problems = page.locator("#problems button");
  const choices = page.locator("#choices label");
  await expect(problems).toHaveCount(13);
  await expect(choices).toHaveCount(13);
  for (const [i, button] of (await problems.all()).entries()) {
    await button.click();
    await expect(page.locator("#practice-guide")).toHaveAttribute(
      "href",
      /\/blob\/main\/docs\/.+\.md/,
    );
    const question = await page.locator("#question").innerText();
    const title = await page.locator("#practice-title").innerText();
    await expect(choices.nth(i)).toHaveText(title);
    await page.locator("#assess").click();
    await expect(choices.nth(i).locator("input")).toBeChecked();
    const prompt = await page.locator("#prompt").inputValue();
    expect(prompt).toContain(question);
    const source = await page.locator("#practice-guide").getAttribute("href");
    expect(prompt).toContain(source);
    await expect(page.locator("#sources a")).toHaveAttribute("href", source!);
    await expect(page.locator("#sources a")).toHaveText(
      await page.locator("#practice-guide").innerText(),
    );
  }
});

test("read the assessment guide locally without an agent", async ({ page }) => {
  await page.goto("./");
  for (const name of [
    "read the guide without an agent",
    "Project assessment",
  ]) {
    await page.getByRole("link", { name, exact: true }).click();
    await expect(page.locator("#assessment-guide")).toBeInViewport();
    await expect(page.locator("#assessment-steps li")).toHaveCount(4);
  }
  await expect(page.locator("#full-guide")).toHaveAttribute(
    "href",
    /\/docs\/adoption.md$/,
  );
  const opened = page.waitForEvent("popup");
  await page.locator("#written-guide").click();
  const localGuide = await opened;
  await expect(localGuide.locator("body")).toContainText(
    "## Assess without an agent",
  );
  await expect(localGuide.locator("body")).toContainText("## Try one change");
  await localGuide.close();
  await expect(page.locator("#assessment-guide")).toBeInViewport();
});

test("new project works without prior selections", async ({ page }) => {
  await page.goto("./#adopt");
  await page.getByRole("button", { name: "New project" }).click();
  await expect(page.locator("#copy")).toBeEnabled();
  await expect(page.locator("#prompt")).toHaveValue(/smallest working example/);
  await page.locator("#assess").click();
  await expect(
    page.getByRole("button", { name: "Specific practices" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#prompt")).toHaveValue(
    /Shared agent instructions/,
  );
});

test("the renamed Pages site uses direct links and preserves checklist progress", async ({
  page,
}) => {
  const repo =
    "https://github.com/SaschaBrunnerCH/agentic-engineering-playbook";
  await page.addInitScript(() => {
    localStorage.setItem(
      "starter-checklist-v1:/agentic-starter-ts/",
      JSON.stringify([true, false, true, false, false]),
    );
  });
  await page.goto("./index.html");
  await expect(page.locator("#repo-link")).toHaveAttribute("href", repo);
  await expect(page.locator("#prompt")).toHaveValue(
    /github\.com\/SaschaBrunnerCH\/agentic-engineering-playbook\b/,
  );
  await expect(page.locator("#progress")).toHaveText("2 / 5");
  await page.locator("#setup summary").click();
  await page.locator("#reset").click();
  await page.goto("./");
  await expect(page.locator("#progress")).toHaveText("0 / 5");
});
