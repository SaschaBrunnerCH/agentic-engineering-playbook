# Agentic Engineering Playbook

A practical guide for solo developers and small teams working with coding
agents. [Explore 13 engineering practices and build a prompt](https://saschabrunnerch.github.io/agentic-engineering-playbook/)
for your project, in any language. Pick a problem you recognize and try
one change.

## Where to start

- **New project** — Build the first working example with your usual tools.
  Write down the command that worked. Wait for a real need before adding process.
- **Existing project** — [Find a recurring problem](practices/README.md)
  and compare the proposed change with what you already do.
- **Working with an agent** — Use the [assessment prompt](docs/adoption.md)
  to review the trade-offs before making changes.

### Example · Agents keep guessing the test command

Your README already explains how to run checks. If agents keep guessing,
try adding one sentence to `AGENTS.md`.

> Before handing back changes, run the fast checks under Project commands
> in README.md and report any skips.

Start a fresh session and ask which checks apply to a small fix. Compare
the answer with the README. If agents already find the right commands,
skip this change.

## Explore the reference

| Question | Guide |
| --- | --- |
| What should I try or skip? | [Practice examples](practices/README.md) |
| Which decisions can I delegate? | [Seven delivery modes](docs/autonomy.md) |
| How can we coordinate parallel tasks? | [Planning](docs/planning.md) and [worktrees](docs/workflow.md) |
| How do I know a change works? | [Engineering](docs/engineering.md) and [testing](docs/testing.md) |
| What should survive a session? | [Documentation](docs/documentation.md) and [diagrams](docs/diagrams.md) |
| How does this project handle releases? | [GitHub setup](docs/github-setup.md) |

The detailed guides describe how we maintain this playbook. Borrow individual
ideas as needed. The site, scripts, dependencies and GitHub workflows stay here.

## Run the interactive guide

Use Node from `.node-version` and pnpm from `package.json`. Run
`pnpm install --frozen-lockfile` and `pnpm dev`. Open the printed local URL,
choose “Two changes collide” and build a prompt to assess worktrees.

In **Assessment**, choose how you want the agent to use the playbook.

| Goal | What to expect |
| --- | --- |
| New project | Plan a working example and decide which practices to adopt, defer or skip. |
| Existing project | Compare a real task with the library. Identify one improvement or explain why none is needed. |
| Specific practices | Focus on the selected problems and link directly to the relevant guides. |

Each prompt includes published GitHub links. The agent should cite what it
uses and wait for approval before making changes. Your selections stay in
the browser until you share the prompt. Review any project context before
pasting it into another tool.

The guide reads its examples from [the practice library](practices/README.md).

## Project commands

The guide must build prompts in the browser without sending selections to a server.
After [browser setup](docs/testing.md#headless-browser-checks), run
`pnpm test:browser -g "prompt generation stays local"` to verify that changing
practice selections, project context, examples and prompt purpose generates
a prompt without network requests.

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
