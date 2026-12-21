export const practices = [
  {
    name: "Reproducible installations",
    guidePath: "docs/engineering.md#reproducible-installations",
    tool: "pnpm + lockfile",
    when: "Setup + CI",
    action: "pnpm install --frozen-lockfile",
    why: "A fresh worktree should resolve the same dependencies as CI. pnpm stops if the manifest and lockfile disagree.",
    question: "Can a fresh checkout reproduce the dependencies used in CI?",
    adopt:
      "Pin the runtime and package manager, commit the lockfile and use frozen installs.",
  },
  {
    name: "Static type checking",
    guidePath: "docs/engineering.md#static-type-checking",
    tool: "TypeScript strict mode",
    when: "Local + CI",
    action: "pnpm typecheck",
    why: "The compiler catches incompatible calls before execution. This project checks source and tests without emitting files.",
    question: "Which type errors escape the current checks?",
    adopt:
      "Include tests in type checks. Preserve strict settings and tighten weaker ones incrementally.",
  },
  {
    name: "Code quality and linting",
    guidePath: "docs/engineering.md#code-quality-and-linting",
    tool: "Oxlint",
    when: "Local + CI",
    action: "pnpm lint",
    why: "An edit can leave unused variables behind. Oxlint flags these and returns a failure status on warnings.",
    question: "Which recurring mistakes could existing lint rules catch?",
    adopt:
      "Lint source and tests, exclude generated files and preserve existing rules and plugins.",
  },
  {
    name: "Consistent formatting",
    guidePath: "docs/engineering.md#consistent-formatting",
    tool: "Prettier + EditorConfig",
    when: "Local + CI",
    action: "pnpm format:check",
    why: "Shared indentation and line endings keep diffs focused. Run pnpm format locally to apply fixes. CI only checks.",
    question: "Do formatting changes obscure meaningful edits?",
    adopt:
      "Share editor defaults and check formatting without writing files in CI. Avoid unrelated reformatting.",
  },
  {
    name: "Unit and regression testing",
    guidePath: "docs/testing.md#reproduce-a-regression",
    tool: "Vitest",
    when: "Local + CI",
    action: 'pnpm test -t "adoption prompt"',
    why: "A regression test shows whether a fix holds. This command targets the prompt tests. CI runs all unit tests with pnpm test.",
    question: "Which regression could a focused test catch before release?",
    adopt:
      "Show a test failing before the fix and passing afterward when feasible. Reject accidental .only markers. Report how many tests ran.",
  },
  {
    name: "Browser testing",
    guidePath: "docs/testing.md#choose-browser-and-device-coverage",
    tool: "Playwright",
    when: "Local",
    action: "pnpm test:browser",
    why: "Real interactions expose layout and focus problems. The guide runs headless checks against an isolated preview. Follow docs/testing.md to save each run’s evidence separately.",
    question: "Which user interaction escapes the current tests?",
    adopt:
      "Separate browser tests from unit tests. Use an isolated headless browser, a dedicated port and separate build output per worktree. Reject accidental .only markers.",
  },
  {
    name: "Documentation validation",
    guidePath: "docs/documentation.md#check-your-changes",
    tool: "Python checker",
    when: "Local + CI",
    action: "python3 scripts/check-docs.py",
    why: "Moving a file can break onboarding. The checker verifies local links, diagram pairs and agent instruction references.",
    question: "Which broken instructions or links have readers encountered?",
    adopt:
      "Check project documentation offline and adapt exclusions for fixtures and third-party files.",
  },
  {
    name: "Continuous integration",
    guidePath: "docs/adoption.md#choose-ci-checks-for-your-project",
    tool: "GitHub Actions",
    when: "PRs + merge groups",
    action: ".github/workflows/check.yml",
    why: "A clean checkout exposes hidden local dependencies. The verify job repeats local checks on each PR.",
    question: "Which local check is missing from CI?",
    adopt:
      "Mirror fast checks in a read-only PR job. Use fixtures for live services. Verify it before proposing it as a required check.",
  },
  {
    name: "Dependency maintenance",
    guidePath: "docs/engineering.md#dependency-maintenance",
    tool: "Dependabot",
    when: "Weekly",
    action: ".github/dependabot.yml",
    why: "Dependabot groups routine Actions updates and waits seven days for routine releases. Security updates remain eligible immediately.",
    question: "Where do dependency updates create avoidable risk or work?",
    adopt:
      "Check need, maintenance and licensing before adding dependencies. Group routine updates, set a cooldown where supported and review lockfile changes.",
  },
  {
    name: "Secret protection",
    guidePath: "docs/github-setup.md#3-enable-security-features",
    tool: "GitHub secret scanning",
    when: "Push",
    action: "Settings → Advanced Security",
    why: "Credentials can slip into commits. Where available, push protection can block recognized secrets before publication.",
    question:
      "What protections already prevent accidental credential disclosure?",
    adopt:
      "Check availability and propose scanning and push protection. Inspect diffs and sanitize evidence before sharing.",
  },
] as const;
export type EngineeringPractice = (typeof practices)[number];
