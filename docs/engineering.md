# Engineering essentials

Give people and agents the same short feedback loop. Keep existing equivalents
when adopting this in another stack. Start with one command that runs without
prompts, exits on completion and returns a failure status when a check fails.

## Practices and tools

Choose the practice you need. For example, if your linter already catches
unused variables and runs in CI, keep it and document its command.

| Practice | How this playbook implements it | When to run |
| --- | --- | --- |
| Reproducible installations | pnpm checks the manifest against the committed lockfile so worktrees use the same dependencies. | `pnpm install --frozen-lockfile` on setup, after lockfile changes and in CI |
| Static type checking | TypeScript strict mode catches incompatible calls in source and tests without emitting files. | `pnpm typecheck` locally and in CI |
| Code quality and linting | Oxlint fails on warnings so issues such as unused variables get attention. | `pnpm lint` locally and in CI |
| Consistent formatting | Prettier and EditorConfig keep whitespace changes out of reviews. | `pnpm format` writes locally. `pnpm format:check` verifies locally and in CI. |
| Unit and regression testing | Vitest runs fast `*.test.ts` cases independently of browsers and live services. | `pnpm test` locally and in CI |
| Browser testing | Playwright runs separate `*.spec.ts` cases in an isolated preview at mobile and desktop sizes. | After UI changes, [build and test headlessly](testing.md#headless-browser-checks) locally. |
| Documentation validation | A Python checker catches broken local links, missing diagram pairs and missing agent references. | `python3 scripts/check-docs.py` locally and in CI |
| Continuous integration | The `verify` job repeats local checks in a clean checkout with read-only permissions. | PRs and queued merges via `.github/workflows/check.yml` |
| Dependency maintenance | Dependabot proposes updates for pinned Actions and site dependencies. Review lockfile changes and test each PR. | Weekly via `.github/dependabot.yml` |
| Secret protection | Enable GitHub secret scanning and push protection where available. Inspect diffs and sanitize evidence before sharing. | Configure once during [GitHub setup](github-setup.md). Push protection checks supported secrets on push. |

## Reproducible installations

Compare the runtime, package manager, lockfile and install command used locally
and in CI at the same revision. If CI resolves a different dependency, identify
which input changed. With approval, repeat the install in a clean checkout
and verify the same checks pass without rewriting the lockfile. Keep an
existing reproducible setup.

## Static type checking

Start with a real mismatch, such as a caller passing an optional value to a
function that expects a string. Check whether the current compiler covers
both files. Try the smallest change that catches the mismatch and confirm
valid callers still pass. For errors in external input, check whether runtime
validation would catch the problem earlier.

## Code quality and linting

Pick a recurring review comment, such as an unused import. Check whether an
existing rule already covers it and whether the affected file is included.
Try the rule on a small example and a valid case. Skip a new rule when it
duplicates another check or creates more false alarms than useful findings.

## Consistent formatting

Inspect a recent diff for unrelated changes in indentation or line endings.
Compare editor settings with the project's formatter. Check a representative
file twice and confirm the second run leaves it unchanged. Keep formatting
changes separate from behavior changes and avoid a repository-wide rewrite
when a shared editor setting fixes the problem.

## Before adding a dependency

Check whether existing tools solve the problem. Explain the benefit, maintenance
activity, license compatibility and any new install scripts. Get approval before
adding it. Review the lockfile change and test the affected behavior.

## Dependency maintenance

Review a recent update that stalled or broke a build. Check the release notes,
lockfile diff and affected tests. If unrelated upgrades obscure the cause,
try reviewing risky updates separately. Keep an existing process that delivers
timely, reviewable updates. Do not delay security fixes behind routine batches.

In this repository, Dependabot checks weekly. Routine npm and GitHub Actions releases have a
seven-day cooldown. Actions updates share a PR, as do npm minor and patch
updates. Security updates remain outside the cooldown.

## While editing

If the adoption prompt includes unselected practices, write a failing Vitest
case in `site/tests/guide.test.ts`. Run `pnpm test -t "adoption prompt"`,
fix the selection logic and rerun that group. Use the browser to check the
resulting interaction.

## Before review

Run `pnpm check` for types, lint, formatting and unit tests. Run
`bash scripts/check-repo.sh origin/main...HEAD` for repository hygiene
and documentation, adjusting the base branch as needed. For the first
commit, omit the revision range. This check also works without Node. Record [test evidence](testing.md) and gaps.

## Updating pnpm for this site

When maintaining the playbook, change `packageManager` in `package.json`,
refresh the lockfile and update the install commands in the site's workflows.
The pin check in `site/tests/guide.test.ts` verifies that each workflow running
pnpm installs the matching version with npm.

## Optional checks

Choose these only where they address a recurring problem.

- For workflow edits, run `actionlint` locally if available.
- For tracked generated files, regenerate in a clean checkout. Use
  `git diff --exit-code -- path/to/output` to detect stale output.
- For size-sensitive web projects, report bundle size in the requested build.
  For deployed apps, verify a key interaction with a safe smoke test.
- For larger projects, consider Knip for unused code or Gitleaks for local
  secret checks. Use an approved registry for `pnpm audit`.
