# Plan a feature

Start with the user's problem. Ask what someone should be able to do after
the change and how you will prove it. Search existing issues and PRs first.

| Work | Use |
| --- | --- |
| Steps that belong in the same change | A checklist in one task issue |
| One independently reviewable change | One task, one branch and one PR |
| One outcome that needs several PRs | One epic with a GitHub sub-issue per PR |

An epic is an ordinary GitHub issue with children. One level is usually
enough. GitHub tracks scope and dependencies. Git tracks the changes.
No extra board, label, epic branch or planning tool is required.

## Define the outcome before splitting it

1. **Frame the problem.** A person sets the goal, constraints, exclusions
   and success measures. An agent can draft the plan, inspect existing code
   and flag decisions that change cost, scope or risk.
2. **Find the smallest useful result.** Describe one user action and its
   observable result. Include the UI, storage and tests needed to make it
   work. This is a vertical slice. A database table alone rarely proves a
   user can complete a task.
3. **Split by behavior.** Start with the simplest path. Add variations,
   failure cases or larger scale as separate tasks when each can ship safely.
   Keep essential safety, testing and documentation with the behavior.
   If a technical unknown prevents a plan, investigate it first with a
   specific question and a stopping point.
4. **Order the work.** A parent describes what belongs together. A blocker
   says what must finish first. Record only real prerequisites. Identify
   shared files and interfaces before assigning parallel tasks.
5. **Check coverage.** Map each parent criterion to a child or an explicit
   end-to-end check. Confirm material decisions with the project owner.
   Keep drafts in the [scratch folder](workflow.md#scratch-files) until
   publication is authorized. Planning a feature grants no merge authority.

## Example · Save map views

A field worker needs to reopen a map location after reloading the browser.
The first version stores views on one device. Accounts, sharing and cloud
sync are out of scope.

| Issue | Observable result | Blocked by |
| --- | --- | --- |
| #80 · Epic | Save two views, reload, restore either and remove one without losing the other | — |
| #81 · Save and restore one view | After reload, restore the original center and zoom | — |
| #82 · Name multiple views | Save two distinct views and restore each by name | #81 |
| #83 · Delete a saved view | Remove one, reload and verify the other still opens | #82 |
| #84 · Handle unavailable storage | Show a useful error when saving fails and keep the map usable | #81 |

After #81, #82 and #84 can proceed together if their changes do not
conflict. If both edit the same storage logic, agree on the interface or
sequence them. The work on #83 can start once #82 lands.

## Use GitHub and Git

Use **Create sub-issue** on the parent or attach an existing issue.
Add **Blocked by** on the waiting child. The GitHub CLI equivalents below
use example IDs. Verify the destination and substitute real issue numbers.
Agents must follow the publication rules in `AGENTS.md` for every remote write.

Inspect the plan without changing anything.

```bash
repo=OWNER/REPO
gh issue list -R "$repo" --state all --search 'saved views'
gh issue view 80 -R "$repo" --json title,body,subIssues,subIssuesSummary
gh issue view 82 -R "$repo" --json parent,blockedBy,assignees,state
```

Once authorized, create the parent from the epic template and use the
returned number. For each child, choose **one** of the following options.
The example assumes the parent is #80 and the first task is #81.

```bash
# New task with its goal and acceptance criteria in a reviewed local draft
gh issue create -R "$repo" --parent 80 --blocked-by 81 \
  --title "Name multiple saved views" --body-file .local/issues/00080-saved-views/map-views-task.md
```

```bash
# Alternatively, attach an existing task
gh issue edit 82 -R "$repo" --parent 80 --add-blocked-by 81
```

If your CLI lacks these flags, use the GitHub UI. A textual reference to
the parent in a PR helps readers but does not create the issue hierarchy.

## Deliver and close

- Pick an authorized, unclaimed **child** with clear criteria and no open
  blockers. Read the parent first. Record who coordinates it and check
  existing PRs before starting. If blocked, record why and choose another
  eligible task only within the [operating mode](autonomy.md).
- Follow the [worktree workflow](workflow.md#branch-and-worktree-names).
  For #82, use branch `82-name-saved-views` and the matching task folder.
  Branch from the updated default branch after prerequisites merge.
- Target the default branch. Use `Closes #82` in the PR body when it
  completes #82. Use `Part of #80` for context. Never auto-close the epic
  from a child PR. If an issue remains incomplete, use a plain reference.
- After merge, check the child status, clean up and recheck blockers.
  The coordinator verifies the complete parent scenario against the merged
  result, records evidence and closes the epic when authorized. A closed
  or cancelled task alone proves nothing about the combined outcome.
  Keep gaps visible until fixed or explicitly removed from scope.
