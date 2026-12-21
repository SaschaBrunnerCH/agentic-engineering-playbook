# Assess your project

Start with a recent task that took longer than it should have. What happened
twice? If nothing comes to mind, keep working until you have an example.

## Assess without an agent

1. Pick a recent task and name the step that caused repeated work.
2. Check whether an existing tool or instruction already solves the problem.
3. Compare the cost of one small change with leaving things as they are.
4. Decide what you would observe on the next task to justify keeping the change.

## Ask for an assessment

Use this prompt in the project you want to improve. Add a specific incident
if you have one. Without an agent, use the same questions in a short review.

> Inspect this project without changing files or settings. Read the local
> working agreements and identify how we build, test and review changes.
> Find one recurring problem supported by evidence. Ask if the evidence is
> unclear. Compare our current approach with the smallest useful change.
> Explain what it costs, when to skip it and how to verify it. Show a proposed
> diff and wait for my decision. Recommend no change if the current setup works.

## Try one change

1. Choose a [practice](../practices/README.md) that addresses the problem.
   For a new project, try your first task before deciding what to add.
2. Keep existing tools, stronger protections and local conventions.
   Agree on the exact scope and a check that would demonstrate improvement.
3. Apply the agreed change locally. Review the diff and run that check.
4. After the next similar task, decide whether to keep, simplify or remove it.

For example, if two agents overwrite each other’s builds, try a separate
output directory first. If they also need to edit the same files independently,
try [worktrees](workflow.md#branch-and-worktree-names). Leave CI alone unless
the problem also affects CI.

## Revisit as the project grows

A prototype might need only a tested first-run command. A deployed service
can benefit from [recovery instructions](github-setup.md#deployment-and-recovery).
When a second person joins, agree on [review responsibilities](autonomy.md).
Review the relevant practice again when the situation changes.

## Choose CI checks for your project

If CI fails after a local pass, compare the failing command, runtime version
and dependency installation on the same revision. For example, if a test
passes only with a local build directory, reproduce it in a clean checkout
and check whether the test needs an explicit build step.

If you choose CI, reuse existing jobs that work. For example, a project
starting from scratch could group fast checks and a meaningful test in one
job called `verify`. Document how to run the same checks locally.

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
