# Issue to pull request

Use the same issue, worktree, PR and cleanup steps whether a person or an
agent writes the code. [Choose a mode](autonomy.md) and agree on any
[manual tests](testing.md#manual-testing) when defining the task.

## Human-supervised workflow

![You set the goal. An agent builds and tests in a worktree. You review the PR and request changes or approve a squash merge followed by cleanup.](diagrams/workflow.png)

[Edit the diagram](diagrams/workflow.excalidraw)

[See issue #55 from assignment to merge](diagrams/github-workflow.svg) · [Edit the detailed example](diagrams/github-workflow.excalidraw)

## Branch and worktree names

Keep the primary checkout on the default branch. Append `.worktrees` to
the full checkout directory name to get its **sibling** directory. For
issue #55 in `repo-xxxxx`, use these paths.

```text
~/dev/
├── repo-xxxxx/                     primary checkout
│   └── .local/
│       └── issues/00055-fix-login/
│           └── retry.png           local evidence
└── repo-xxxxx.worktrees/
    └── 55-fix-login/               task checkout
```

- **Branch** — Use `<issue-number>-<short-slug>`, for example `55-fix-login`
  or `106-add-map-legend`. Use the unpadded issue number, a short action
  and lowercase words separated by single hyphens. Omit spaces, slashes,
  `#`, author names and agent names.
- **Worktree** — Use exactly the branch name as the folder under
  `<repo>.worktrees/`. Push the same branch name to the remote.
- **Evidence** — Only the [scratch folder](#scratch-files) pads the number
  to five digits. Keep all names stable if the issue title changes.

Reuse the same branch for review fixes. If another task owns the name,
check its status with the coordinator before proceeding.

## Start and submit

1. Use or create one issue with a goal and testable completion criteria.
   If a feature needs multiple PRs, [plan the feature](planning.md) first.
   Agree on what must stay unchanged. Keep unrelated refactors in a separate PR.
   Use the child issue number for the branch and scratch folder.
   Read-only research needs no issue. If publication is pending, draft locally.
   Choose one person to coordinate the issue. Check assignments and open PRs before starting. Record handoffs
   in the issue or PR when authorized, since teammates cannot see `.local/`.
2. Check the issue, scratch notes and `git worktree list` for active work.
   Resume your own task in its existing worktree. If another agent is working
   on it, coordinate before editing. For a new task, use the primary checkout
   to start a local branch from the current remote default branch. Adapt the
   example to your issue, remote and base. Hosted agents can use their
   isolated checkout. Run the example from the primary root. The automatic
   lookup uses Git 2.36 or newer. On older Git, replace the first two
   commands with `root=$PWD` after confirming the primary root with
   `git worktree list`. If any command
   fails, resolve the cause before editing.

   ```bash
   # Git lists the primary worktree first, even from a linked checkout.
   IFS= read -r -d '' first < <(git worktree list --porcelain -z)
   root=${first#worktree }
   task=55-fix-login
   work="$root.worktrees/$task"
   scratch="$root/.local/issues/00055-fix-login"
   test -n "$root" && cd "$root" &&
   git check-ignore -q .local/probe &&
   git fetch --prune origin &&
   git worktree add --no-track -b "$task" "$work" origin/main &&
   mkdir -p "$scratch" &&
   cd "$work"
   ```

3. Follow [project commands](../README.md#project-commands). Keep changes focused,
   use a separate build directory and free server port per worktree,
   [clean up temporary processes](#temporary-processes),
   update affected docs and verify the issue criteria using the
   [testing guide](testing.md). Review staged changes
   with `git diff --cached` and `git diff --cached --check` before committing.
4. When authorized, push with `git push -u origin "$task"`. Open a PR using
   the project’s PR template if available. Link the issue with
   `Closes #55` if complete, and post sanitized evidence in the body.
   If helpful, summarize agent contributions and independent decisions.
   Keep private prompts and logs out of the PR.
   For a sub-issue, reference the parent separately with `Part of #…`.
5. Check the final diff, local evidence, CI and review feedback. Flag any
   automatic deployment. Follow the [active review policy](autonomy.md).

## Temporary processes

Keep track of the searches, servers, browsers and workers you start. Run
them in the foreground when possible and keep a way to stop them. Set a
deadline suited to the task. For example, allow two minutes for a search,
five for a browser check or 30 for a temporary preview. Report a timeout
as an incomplete check.

On success, failure or interruption, shut down your processes normally.
Before handoff, check that their workers exited and their ports are free.
Keep a preview running only when someone requests it for review. Share
the local URL and expiry with the reviewer. Record the owner, worktree,
start time, process ID and stop procedure in the [private notes](#scratch-files).

Before stopping a leftover, match its start time and workspace to the
launch record. Process IDs can be reused. Never stop every process with
the same name. Leave uncertain processes running and report them privately.
Get explicit permission before stopping another session’s work.

## Merge the reviewed revision

In human-only, agent-test-author and human-coded modes, the developer merges the verified
commit after the [required review](autonomy.md#when-people-write-the-code).
In human-supervised mode, a human reviews the diff and approves the full
head SHA. In [agent-reviewed mode](autonomy.md#agent-reviewed-mode), an
independent agent reviews the code. Give the human the decision summary
and wait for explicit authorization of the full head SHA. In
[agent-merged mode](autonomy.md#agent-merged-mode), verify the assignment
and delegated merge authority for this issue. Stop after verification and
cleanup. In autonomous
mode, stay within the owner-approved scope. In every mode, check the
[merge checklist](autonomy.md#merge-checklist). Teams of two or more people
always require independent human approval.
Confirm separate permission to perform the merge whenever the publication rules require it.

Before running the command, confirm the target branch permits direct PR
merges. If a [merge queue](github-setup.md#existing-merge-queues) is required
or the rule is unclear, stop and leave the PR for the owner. The CLI can
enqueue a PR or enable auto-merge even without `--auto`. Never bypass the queue.

Set `repo` to the verified `OWNER/REPO`, `pr` to the PR number and
`reviewed_sha` to the full SHA recorded at review. Confirm the base and
head still match. Run from the primary checkout after checks pass.

```bash
gh pr merge "${pr:?Set PR number}" --repo "${repo:?Set repository}" \
  --squash --match-head-commit "${reviewed_sha:?Set approved SHA}"
```

Do not bypass checks or queue a future merge. If the revision changes,
update [test evidence](testing.md#what-to-rerun) and repeat review.
If the CLI or direct merge is unavailable,
leave the PR for the owner. Confirm the merge before cleanup.

## Handoff

If paused, write `.local/<task>/handoff.md` in the primary checkout.
Use the [task folder name](#scratch-files) and record the branch,
worktree, current SHA, uncommitted edits, checks run, blockers and next step.
Include the expected outcome, who verified what and what remains unverified.

> Expected a retry without reloading. The developer verified it in Chromium
> on `a1b2c3d`. Safari remains unverified. Next, try the same steps on iOS.

When reporting back, distinguish implementation, verification, merge and
deployment. Say which steps remain pending.

Before resuming, compare the handoff with the current branch, SHA, working
tree and issue or PR. Resolve discrepancies before editing. The local file
stays on this machine. For another checkout or teammate, share a sanitized
summary in the issue or PR when authorized.

## Scratch files

![The task worktree sends code and a test summary to the PR. The screenshot stays in the primary checkout after cleanup.](diagrams/storage.png)

[Editable Excalidraw source](diagrams/storage.excalidraw)

Keep drafts, notes, logs, screenshots and evidence in the **primary checkout's**
ignored `.local/` so they survive worktree cleanup. Verify with
`git check-ignore .local/probe`. Use short lowercase hyphenated slugs and
at least five digits for GitHub numbers. For new work, create folders under the
following categories as needed. An optional `.local/README.md` can index them.

- `.local/issues/00055-fix-login/` for task work
- `.local/prs/00057-fix-login/` for PR-specific review
- `.local/dated/20261018-1430_browser-check/` for one-offs, using UTC
- `.local/topics/browser-testing/` for recurring work across issues
- `.local/cache/browser/` for files you can regenerate safely

Never cache or automatically delete evidence.
Reuse existing folders, including older layouts, through title changes and
closure. If you move a folder, update and verify links to and from it.

Within a topic, group notes by subject or dated activity, for example
`topics/browser-testing/webgpu/20261018-1430_baseline/`. Keep issue-specific
evidence in its issue folder and link to it from the topic notes.

Edit source files and regenerate derived files with the documented command.
Keep disposable builds ignored. Record lasting findings and the reasons for
important decisions in maintained docs. Never force-add scratch files.

## After every merge

From the primary checkout, confirm the PR is merged into the expected base
and compare its recorded head SHA with the local task branch. Stop if
they differ. Fetch and prune
origin. Fast-forward a clean local default branch with `git pull --ff-only`.
Stop task-owned processes and preserve wanted diagnostics. If the merge
triggers deployment, check the run
for the merged commit and verify the affected behavior on the live target
with a read-only smoke test. Report failures or anything you cannot verify.

In a new shell, set `task` to the verified branch and `work` to its absolute
worktree path. Confirm they match the same entry before removing anything.

```bash
git worktree list &&
git -C "${work:?Set the task worktree path}" status --short --ignored &&
test "$(git -C "$work" branch --show-current)" = "${task:?Set the task branch}"
```

If any check fails or the worktree is dirty, locked, shared or uncertain,
preserve the work and report why. Otherwise remove the clean worktree first.

```bash
: "${task:?Set the task branch}" &&
git worktree remove "${work:?Set the task worktree path}" &&
git branch -d -- "${task:?Set the task branch}"
```

A squash can prevent normal branch deletion. Only after verifying the merged
PR head exactly matches the disposable task tip and the merge commit is on
the updated default branch, use `git branch -D -- "${task:?Set the task branch}"`
if needed. Verify remote branch deletion and report anything left behind.
