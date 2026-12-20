# Engineering essentials

Give people and agents the same short feedback loop. Keep existing equivalents
when adopting this in another stack. Start with one command that runs without
prompts, exits on completion and returns a failure status when a check fails.

## Practices and tools

Choose the practice you need. For example, if your linter already catches
unused variables and runs in CI, keep it and document its command.

| Practice | How this starter implements it | When to run |
| --- | --- | --- |
| Reproducible installations | pnpm checks the manifest against the committed lockfile so worktrees use the same dependencies. | `pnpm install --frozen-lockfile` on setup, after lockfile changes and in CI |
| Static type checking | TypeScript strict mode catches incompatible calls in source and tests without emitting files. | `pnpm typecheck` locally and in CI |
| Code quality and linting | Oxlint fails on warnings so issues such as unused variables get attention. | `pnpm lint` locally and in CI |
| Consistent formatting | Prettier and EditorConfig keep whitespace changes out of reviews. | `pnpm format` writes locally. `pnpm format:check` verifies locally and in CI. |
| Unit and regression testing | Vitest runs fast `*.test.ts` cases independently of browsers and live services. | `pnpm test` locally and in CI |
| Browser testing | Playwright runs separate `*.spec.ts` cases in an isolated preview at mobile and desktop sizes. | After UI changes, [build and test headlessly](testing.md#headless-browser-checks) locally. |
| Documentation validation | A Python checker catches broken local links, missing diagram pairs and missing agent references. | `python3 scripts/check-docs.py` locally and in CI |
| Continuous integration | GitHub Actions repeats the quick checks in a clean checkout with read-only permissions. | PRs and queued merges via `.github/workflows/check.yml` |
| Dependency maintenance | Dependabot proposes updates for pinned Actions and site dependencies. Review lockfile changes and test each PR. | Weekly via `.github/dependabot.yml` |
| Secret protection | Enable GitHub secret scanning and push protection where available. Inspect diffs and sanitize evidence before sharing. | Configure once during [GitHub setup](github-setup.md). Push protection checks supported secrets on push. |

## Before adding a dependency

Check whether existing tools solve the problem. Explain the benefit, maintenance
activity, license compatibility and any new install scripts. Get approval before
adding it. Review the lockfile change and test the affected behavior.

Dependabot checks weekly. Routine npm and GitHub Actions releases have a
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

## Updating pnpm

Use the `packageManager` version in `package.json` as the reference. When you
change it, refresh the lockfile and update the pnpm install steps in the
workflows you keep. The site tests expect an explicit npm install of the
matching pnpm version in each workflow that runs pnpm. If you use a
different installer, adapt the pin check in `site/tests/guide.test.ts`
to verify that installer’s version source.

## Optional checks

Choose these only where they address a recurring problem.

- For workflow edits, run `actionlint` locally if available.
- For tracked generated files, regenerate in a clean checkout. Use
  `git diff --exit-code -- path/to/output` to detect stale output.
- For size-sensitive web projects, report bundle size in the requested build.
  For deployed apps, verify a key interaction with a safe smoke test.
- For larger projects, consider Knip for unused code or Gitleaks for local
  secret checks. Use an approved registry for `pnpm audit`.
