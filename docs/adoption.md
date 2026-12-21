# Adopt the starter

Use this checklist once. Keep project-specific conventions and stronger
protections. Skip sections that don't apply.

For a web project, [choose browser and device coverage](testing.md#choose-browser-and-device-coverage).
List the browsers, operating systems, devices and input methods you support.
Decide which checks to run for UI changes and which to repeat before release.

## Start without agents

1. Set **Human-only** in your README and name the reviewer. List commands
   under `## Project commands`. Leave out `AGENTS.md`, `CLAUDE.md` and `.github/copilot-instructions.md`.
2. Adopt the [issue and worktree workflow](workflow.md), the `.local/` ignore
   rule and the issue and PR templates. Keep using your own test tools.
3. Set up [GitHub](github-setup.md) and run fast checks in CI. If you copy
   the documentation checker, keep the linked docs and diagrams together.
   The interactive guide is optional.

## Take only what you need

You can use one convention without copying the whole starter. Ask an agent
in your project to inspect this repository and adapt just that section.
Preserve existing rules and verify the change locally.

| Goal | Bring over | How to check |
| --- | --- | --- |
| Keep scratch files out of Git | [Scratch naming](workflow.md#scratch-files) and the `.local/` ignore rule | Run `git check-ignore .local/probe` |
| Plan a multi-PR feature | [Epic and sub-issue planning](planning.md) | Each child has a testable result and real blockers are linked |
| Separate parallel work | [Branch naming and cleanup](workflow.md#branch-and-worktree-names) | Run `git worktree list` before and after a task |
| Give agents fast feedback | [Engineering essentials](engineering.md) for your stack | Run a focused test and the same checks as CI |
| Reduce test time | [Targeted retries](testing.md#what-to-rerun) and PR evidence fields | Reproduce a failure and retry just that case |
| Improve onboarding | [README essentials](documentation.md#what-belongs-in-the-readme) | Follow the instructions in a clean checkout |
| Explain decisions | [Technical documentation](documentation.md#where-knowledge-belongs) | Check the rationale against the current implementation |
| Document recovery | [Operations guidance](github-setup.md#deployment-and-recovery) | Verify the diagnostic steps safely |
| Add illustrations | [Diagram conventions](diagrams.md) | Open the source and inspect the preview |

For a full adoption without the demo, omit `site/`, its root Node toolchain
and the PR site and Pages workflows. Remove the `npm` entry from
`.github/dependabot.yml` if you have no Node dependencies. Replace the Node steps
in the `verify` job with your own test command. If you rename or omit
`.github/workflows/check.yml` or `.github/dependabot.yml`, update the setup
instructions to match.
Keep existing issue forms and PR templates if they fit.

Run `bash scripts/check-repo.sh` to catch broken local Markdown links.
It does not check paths in code spans or run example commands. When omitting
the demo, adapt the following sections to your project.

- Replace the README quick start, browser privacy check and project commands.
- Update the tools and pnpm examples in `docs/engineering.md` and the source
  and generated file examples in `docs/documentation.md`.
- In `docs/testing.md`, replace the Vitest and Playwright `.only` settings,
  filter examples and browser recipe with commands for your test runners.
- Remove unused PR build and Pages instructions from `docs/github-setup.md`.

Try the remaining commands in a clean checkout.

If retaining the site, set `repository` and `defaultBranch` in
`site/src/guide.ts`. Check the GitHub button and guide links in the preview.
Adapt the workflow examples in `site/src/engineering.ts` to your CI.

## Start from the right place

- **New project** — Use the template or copy its files, including dotfiles.
  Get the owner's approval for the initial commit on `main` before enabling
  branch protection.
- **Existing project** — Compare files in a task worktree and adopt through
  a PR. Merge instructions, ignore rules, templates and workflows selectively.
  Review line endings before copying `.gitattributes`. To rename a required
  CI job, run the new job alongside the old one, switch the GitHub ruleset
  once the new check passes, then remove the old job and update references
  to its name.

## Choose CI checks for your project

Start with one required job, `verify`, for checks you run on every PR.
Include repository checks and at least one meaningful project test. Keep
feedback fast and document how to run the same checks locally.

Add separate jobs only when the project needs them. A larger workflow might
look like this.

```text
PR checks
├── verify
├── integration
├── browser
├── accessibility
└── performance
```

| Add this job | When the project depends on | Example check |
| --- | --- | --- |
| `integration` | Components working together | Apply migrations and query a test database |
| `browser` | A critical browser interaction | Save and reopen a draft in a headless browser |
| `accessibility` | Accessible user flows | Check keyboard navigation and form labels |
| `performance` | A measurable performance budget | Compare the production bundle size with its limit |

A command-line tool might need only `verify`. A web editor could add
`browser` and `accessibility` for its editing flow. Require a job only when
it runs reliably on every PR and any configured merge queue, and a failure
should block merging. Keep expensive experiments local or run them on demand.

## Customize

- [ ] Replace the example README with a [project introduction](documentation.md).
      Keep `## Project commands` in every mode. The workflow and testing guides
      link to it. If you rename it, update those links and any agent instructions.
      Adapt the default branch, commands, folder names and examples.
- [ ] Document [product invariants](documentation.md#what-belongs-in-the-readme)
      and distinguish authored files from generated output.
- [ ] When using agents, keep `AGENTS.md` as the shared source. Codex needs
      only that file. Keep `CLAUDE.md` for Claude Code and
      `.github/copilot-instructions.md` for Copilot only if used. In larger
      projects, add a short “Area → Guide” table to `AGENTS.md`.
- [ ] When using agents, include the [scratch folder examples](workflow.md#scratch-files)
      and [worktree location](workflow.md#branch-and-worktree-names) in the
      project's `AGENTS.md`. Check that an agent can place all four kinds of
      scratch work and a task worktree using that file alone.
- [ ] Review `git ls-files -- ':(glob)**/.local/**' ':(glob)**/.env' ':(glob)**/.env.*'` for tracked private files.
      Ignore rules cannot remove tracked content. For exposed secrets, notify
      the owner privately and arrange revocation or rotation.
- [ ] Use `env.example` for placeholders. If migrating a safe `.env.example`,
      update its references too. The starter's CI rejects tracked `.env.*`.
- [ ] Choose the [review policy for your team](github-setup.md#choose-a-review-policy).
      Name the project owner in the README or `AGENTS.md` and agree who can review.
- [ ] For agent-written code, keep [human-supervised mode](autonomy.md) until the owner explicitly enables
      other modes and the project meets their prerequisites. Record which
      tasks are eligible and who may authorize each action.
- [ ] [Choose CI checks](#choose-ci-checks-for-your-project) and document
      which jobs must pass before merging.
      For sites, configure [PR builds](github-setup.md#pr-builds-and-github-pages).
      Merge the dependency update schedule with any
      existing configuration. Keep expensive tests local.

## Verify

- [ ] From a fresh checkout or worktree, follow the README without relying on
      an existing dependency directory, personal agent skills or private data.
      Run `bash scripts/check-repo.sh` and the project checks. Review
      [Markdown exclusions](documentation.md#check-your-changes) if the project
      includes third-party docs or test fixtures.
- [ ] Follow the [GitHub setup guide](github-setup.md). Verify the first PR
      links its issue and shows the required check and local evidence.
      After the approved merge, verify [cleanup](workflow.md#after-every-merge).
