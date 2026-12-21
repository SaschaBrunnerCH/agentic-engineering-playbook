# Choose a practice

Pick a recurring problem. Try the smallest change on one real task, then decide whether to keep it.

## Agents guess the wrong command

**Shared agent instructions**

Use one short instruction when agents repeatedly guess how to run checks. Point them to the command you already maintain.

- **Ask** Where do agents guess the wrong command, and would pointing to an existing instruction help?
- **Try** Add one sentence to AGENTS.md. “Before handing back changes, run the fast checks under Project commands in README.md and report any skips.”
- **Skip** Agents already follow the documented commands. A second copy of the commands can drift.
- **Check** Start a fresh session and ask which checks apply to a small fix. Compare the answer with the README.

[Shared agent instructions](../docs/documentation.md#shared-agent-instructions)

## A new session loses context

**Knowledge and session handoff**

Use a short note when resuming takes longer than writing down the next step. A concrete observation saves the next person from repeating the investigation.

- **Ask** Can the next session recover the checks run, blockers and next step from existing records?
- **Try** Save a private handoff with the revision, result and next action. For example, “On branch retry, the login test passes with a mouse. Next, retry using Enter.”
- **Skip** The issue already captures the current state. Another status report will go stale.
- **Check** Resume with only the note and checkout. Verify the revision and reproduce the last observation before continuing.

[Handoff example](../docs/workflow.md#handoff)

## Two changes collide

**Branch naming, worktrees and cleanup**

Use a second worktree when an urgent fix interrupts unfinished work. Both tasks can keep their own files and running processes.

- **Ask** Are concurrent edits actually colliding, or would separate build outputs suffice?
- **Try** Give the fix a sibling checkout such as app.worktrees/55-fix-login. Use a separate server port and build directory.
- **Skip** You finish one task at a time. Each extra checkout costs space and may require another install.
- **Check** Run git worktree list. Confirm the fix is on its own branch and the original checkout still contains the unfinished edits.

[Worktree setup and cleanup](../docs/workflow.md#branch-and-worktree-names)

## A bug keeps coming back

**Testing and PR evidence**

Use a focused regression test when the same behavior breaks twice. A short failing example gives the next developer immediate feedback.

- **Ask** Which regression escapes the current tests? Could a focused case reproduce it without live services?
- **Try** For a login retry bug, simulate one failed attempt and check that a second attempt works without refreshing.
- **Skip** An existing test already catches the bug. Investigate why it was skipped or ignored before adding a duplicate.
- **Check** Observe the failure on the broken revision and a pass with the fix. Confirm the runner executed the intended case.

[Reproduce a regression](../docs/testing.md#reproduce-a-regression)

## Onboarding stalls

**README and onboarding**

A visible first success gives a newcomer a way to distinguish a working setup from a partial install.

- **Ask** Where does a first-time contributor have to guess a command or its expected output?
- **Try** Pair the first run command with one observable result, such as “The app opens an empty inbox.”
- **Skip** A fresh checkout already leads to a recognizable result. Another tutorial would duplicate it.
- **Check** Follow the instructions in a clean checkout without relying on unlisted tools.

[Onboarding examples](../docs/documentation.md#what-belongs-in-the-readme)

## A feature is hard to review

**Epics and sub-issues**

Smaller pieces help when reviewers cannot verify several independent behaviors in one change.

- **Ask** Which part of the feature could someone verify independently?
- **Try** For saved map views, separate saving and reopening a view from renaming it. Record what depends on what.
- **Skip** The work fits one review. Splitting it would add coordination without improving feedback.
- **Check** Describe a working outcome for each piece and one scenario that exercises them together.

[Split a feature by outcome](../docs/planning.md#define-the-outcome-before-splitting-it)

## Approval is unclear

**Review and merge policy**

Clear ownership prevents a new commit from slipping through on an outdated review.

- **Ask** Who checks for weakened tests and authorizes the final revision? Where teams of two or more people require independent human approval of the final revision, preserve it along with any merge queues.
- **Try** Record who reviews the final diff and what happens if another commit arrives.
- **Skip** Existing protections already resolve the question. A second policy could contradict them.
- **Check** Walk through a change after approval and identify who can approve the new revision.

[Review responsibilities](../docs/autonomy.md#choose-per-task)

## Checks take too long

**Engineering essentials**

A short feedback loop helps people catch mistakes before waiting for the entire build.

- **Ask** Which existing check, such as linting or a focused test, would have caught a recent mistake earliest?
- **Try** Time one local check on a recent change and compare it with waiting for the full build.
- **Skip** Feedback already arrives while you work. Another check would repeat the same signal.
- **Check** Confirm that the faster check catches the original mistake and required checks still run.

[Compare checks and tools](../docs/engineering.md#practices-and-tools)

## CI fails after a local pass

**GitHub setup and CI**

Comparing environments can reveal a missing check or a local dependency that never reached CI.

- **Ask** Where do local verification and CI first diverge?
- **Try** Compare the runtime and command on one failing GitHub run with the successful local run.
- **Skip** The failure came from a temporary outage. Changing project settings would add maintenance without fixing it.
- **Check** Reproduce the difference in a clean checkout and confirm the same command succeeds in both environments.

[Compare local and CI checks](../docs/adoption.md#choose-ci-checks-for-your-project)

## We revisit old decisions

**Architecture and decisions**

A short decision record helps when people repeatedly debate a choice without knowing the original constraint.

- **Ask** Which decision keeps resurfacing because the trade-offs are missing?
- **Try** Beside the relevant code or guide, explain why a report runs locally and what would justify a server.
- **Skip** The choice is obvious or easily reversed. Extra prose can go stale.
- **Check** Ask a teammate to identify the constraint and when the choice should change.

[Decision example](../docs/documentation.md#example-decision)

## A workflow is hard to explain

**Illustrated documentation**

A small diagram can clarify ownership when a task crosses several systems.

- **Ask** Which handoff is unclear in the current explanation?
- **Try** Sketch how an order moves from checkout to fulfillment. Label who handles a failed payment.
- **Skip** A sentence already explains the flow. A drawing would introduce another artifact to maintain.
- **Check** Trace one success and one failure against the actual behavior.

[Plan a diagram](../docs/diagrams.md#plan-the-view)

## Recovery relies on one person

**Operations and recovery**

A rehearsed recovery note helps another person respond when a release fails.

- **Ask** Could another person identify a safe rollback or recovery path and verify it?
- **Try** For a failed release, record the symptom, the last known good version and a safe way to verify recovery.
- **Skip** A maintained runbook already covers the failure. Link to it instead of duplicating instructions.
- **Check** Rehearse with synthetic data in an isolated environment and confirm the expected result.

[Recovery guidance](../docs/github-setup.md#deployment-and-recovery)

## Drafts clutter Git

**Local scratch files (.local/)**

Use an ignored folder when screenshots or temporary exports keep appearing beside source files. You can review the actual code change without sorting through drafts.

- **Ask** Are temporary files showing up in Git despite existing ignore rules?
- **Try** Add /.local/ to the root .gitignore and save a sample screenshot under .local/. Keep secrets elsewhere. Ignore rules cannot protect files already tracked.
- **Skip** Your tools already write outside the checkout. A second location would make drafts harder to find.
- **Check** Run git check-ignore .local/probe and confirm it prints the path. Check that git ls-files -- .local/ prints nothing.

[Scratch folder examples](../docs/workflow.md#scratch-files)
