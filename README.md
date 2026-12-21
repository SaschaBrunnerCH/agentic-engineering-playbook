# Agentic Starter TS

A GitHub workflow for solo developers and teams of up to five.
[Start without agents](docs/adoption.md#start-without-agents) or delegate
selected tasks to Codex, Claude Code or Copilot. Adopt one practice or the
whole workflow in a new or existing project.

**This starter focuses on working agreements and engineering practices.**
Each adopting project writes its own scripts and automation as needed.

## How it works

![A developer or agent reads the issue, project rules and previous handoff, builds and tests in a worktree, and supplies evidence for review. Decisions, task history and session notes go to different places.](docs/diagrams/working-environment.svg)

Keep [lasting decisions](docs/documentation.md#where-knowledge-belongs) in the
repository. Share sanitized results in the issue or PR when authorized.
If work pauses, save the [session handoff](docs/workflow.md#handoff) at
`.local/<task>/handoff.md` in the primary checkout so it survives worktree cleanup.

[Edit the overview in Excalidraw](docs/diagrams/working-environment.excalidraw)

## Try the interactive guide

Explore engineering practices, compare review modes and build a prompt
for your agent. Use the Node.js version in `.node-version` and the pnpm
version in `package.json` (`packageManager`). GitHub Actions uses the npm
version bundled with Node.js to install pnpm. Run the following in Bash.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite. The demo site in `site/` is optional.
You can use the workflow with any stack.

## Take just one practice

From your existing project, point your agent to this repository. For example:

> Read https://github.com/SaschaBrunnerCH/agentic-starter-ts and adopt
> only its `.local/` convention. Keep the rest of our workflow. Check that
> Git ignores scratch files and show me the local diff.

For worktrees, ask for the branch layout and post-merge cleanup instead.
See [selective adoption](docs/adoption.md#take-only-what-you-need).

## Plan the work

One reviewable change needs one issue. For a larger feature, [define the
outcome and split it into sub-issues](docs/planning.md). Each child delivers
a testable result through its own PR. Verify the combined outcome before
closing the parent.

## How you work together

Choose the mode **per task** based on risk and how involved you want to be.
On the same product, you might review a login redesign yourself and delegate
a routine wording fix through merge. The product owner sets the goal and
priorities in every mode.

| Mode | What you decide |
| --- | --- |
| Human-only | Write, test, review and merge the change yourself or with teammates. |
| Agent test author | Delegate only test writing. You code, run the tests, review the full diff and merge. |
| Human-coded | Write the code and fixes. Delegate checks and independent review, then merge yourself. |
| Human-supervised (default) | Assign the issue, review the code and approve the commit. |
| [Agent-reviewed](docs/autonomy.md#agent-reviewed-mode) | Assign the issue and decide on the exact commit after independent agent review. |
| [Agent-merged](docs/autonomy.md#agent-merged-mode) | Assign one eligible issue. Agents review, merge within scope, verify, clean up and stop. |
| [Autonomous](docs/autonomy.md#autonomous-mode) | Set the queue and limits. Agents select eligible issues and repeat the delivery process. |

The project owner must enable delegation. With two or more people,
[another person must approve](docs/github-setup.md#choose-a-review-policy).
Sensitive changes always go to the owner.

Choose [manual tests](docs/testing.md#manual-testing) separately for each task.
A person can try a local or PR build before merge and verify the shipped version after release.

![A product owner sets the goal. The seven modes differ in assignment, coding, checks, review and merge authority. After release the customer gives feedback to guide the next priority.](docs/diagrams/delivery-modes.svg)

A merged change may still be waiting for release. Follow the project's
[release policy](docs/github-setup.md#deployment-and-recovery), verify what
users received and bring their feedback to the product owner. In solo
projects the product owner and user can be the same person.

[Edit the comparison](docs/diagrams/delivery-modes.excalidraw) · [Human-supervised example](docs/diagrams/github-workflow.svg) · [Agent-reviewed example](docs/autonomy.md#agent-reviewed-mode) · [Agent-merged example](docs/autonomy.md#agent-merged-mode) · [Autonomous loop](docs/autonomy.md#autonomous-mode)

## Adopt

Start with Git, Bash and Python 3 for documentation checks. Agent merges
use GitHub CLI (`gh`). The site toolchain is only needed for the demo.

1. Follow the [adoption checklist](docs/adoption.md) for a new or existing project.
2. Write the [project README](docs/documentation.md) and adapt the commands below.
3. Complete the [one-time GitHub setup](docs/github-setup.md).

For agent-assisted projects, keep shared rules in `AGENTS.md`. Codex reads
it directly. Add `CLAUDE.md` for Claude Code or `.github/copilot-instructions.md`
for Copilot. Human-only projects can omit all three.

For a web project, [request a PR build](docs/github-setup.md#pr-builds-and-github-pages)
from **Actions → Build PR site**. Select the PR branch and download the
result from that run. Updates to an open PR rerun `verify`.

## Engineering essentials

Give contributors a fast way to check their own work. Run the smallest relevant
test while editing, then run the same checks as CI. See
[Engineering essentials](docs/engineering.md) to adopt one practice at a time with tools that fit your project.

## Project commands

The guide must build prompts in the browser without sending selections to a server.
After [browser setup](docs/testing.md#headless-browser-checks), run
`pnpm test:browser -g "prompt generation stays local"` to verify that changing
selections generates a prompt without network requests.

Edit `site/index.html` and `site/src/`. Regenerate ignored `site/dist/` with
`pnpm build`. [Choose checks by change](docs/testing.md#choose-checks-by-change).

Run from the repository root in Bash. On Windows use WSL2, keep the checkout
under `~/dev` and run Git, the toolchain and browsers inside Linux.

| Task | Command |
| --- | --- |
| Install the guide | `pnpm install --frozen-lockfile` |
| Verify while editing | `bash scripts/check-repo.sh && pnpm check` |
| Verify before a PR | `bash scripts/check-repo.sh origin/main...HEAD && pnpm check` |
| Check strict TypeScript | `pnpm typecheck` |
| Lint with Oxlint | `pnpm lint` |
| Check or apply Prettier formatting | `pnpm format:check` or `pnpm format` |
| Run Vitest once | `pnpm test` or `pnpm test -t "adoption prompt"` |
| Start the development server | `pnpm dev` |
| Build and preview | `pnpm build` then `pnpm preview` |
| Install headless Chromium once | `pnpm exec playwright install chromium --only-shell` |
| Browser tests | [Build and run headless Playwright](docs/testing.md#headless-browser-checks) with a fresh evidence folder per run |

The repository check covers Git whitespace, ignored and tracked private paths,
and documentation. Git checks staged and unstaged changes to tracked files.
Run it again after staging new files. The PR command also checks committed
changes since the branch split. Use your current PR base in place of
`origin/main`. CI checks the merge result against its first parent.

For missing Linux or WSL libraries, see [browser setup](docs/testing.md#headless-browser-checks).
The guide imports images from [docs/diagrams](docs/diagrams/). Vite writes
the static site to ignored `site/dist/`. [Publish to Pages](docs/github-setup.md#publish-the-guide-optional)
only when ready. For retries, [select the failed or affected cases](docs/testing.md#headless-browser-checks).
Say “skip long tests” in every mode. See the [rerun policy](docs/testing.md#what-to-rerun).

## License

[MIT License](LICENSE) © 2026 Sascha Brunner.
