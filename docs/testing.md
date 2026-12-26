# Testing and PR evidence

Start with the [project commands](../README.md#project-commands). Keep the
fast test in CI reproducible locally.

Check running processes and ports before starting a server. Use a free port
and point tests at this worktree's server. Follow the
[cleanup steps](workflow.md#temporary-processes) even if a check fails.

## From implementation to verified delivery

![Define acceptance criteria, reproduce the bug, implement the change and run affected checks. Fix failures and review findings before verifying PR evidence, merging and checking delivery.](diagrams/verified-delivery.svg)

[Open the diagram](diagrams/verified-delivery.svg) · [Edit in Excalidraw](diagrams/verified-delivery.excalidraw)

For a new feature, start with an example of the expected behavior.
Capture evidence as you test. Before merging, check it against the final
commit and confirm the [required review and approvals](autonomy.md#merge-checklist).
After release, verify the behavior users actually receive.

## Choose checks by change

Start with the affected behavior. Keep the required checks in every PR.
Use fixtures in CI. Run tests that call live third-party services separately,
on demand with permission.

| Change | First check | Additional evidence when relevant |
| --- | --- | --- |
| Documentation | Check links and examples | Try the documented steps in a clean checkout |
| Logic or bug fix | Run the affected unit or regression case | Exercise callers and boundary cases |
| UI | Test the interaction headlessly | Check layout and any required manual acceptance |
| Dependency or build | Install from the lockfile and build | Test affected integrations |
| Workflow or infrastructure | Validate configuration and permissions | Verify the changed path in an authorized test environment |

## Testing on a shared machine

Stagger expensive runs across worktrees. Use the project’s shared lock
when tests need exclusive access to a GPU or device. Release it even if
the test fails or is cancelled. Other applications can still use the
hardware while you hold the lock.

Before measuring performance, sample CPU use, available memory and GPU
activity for several seconds on the host running the test. Record guest
readings separately. For example, low CPU use inside WSL can hide a busy
Windows browser. Trace browser workers to their parent before assuming
several tests are running. Record interference and repeat affected
measurements once the competing work finishes.

To test preview cleanup, start a preview on a free port. Try a second
preview on that same fixed port. It should fail while the first still
responds. Interrupt the first and verify a new preview can bind to the
port. Let that preview expire and check the port is free again.

## Reproduce a regression

Describe the failing user action and expected outcome. Find the smallest
test that exercises that behavior. For example, simulate a failed login
with a fixture, retry without refreshing and check that the second attempt
succeeds. If a test already catches the defect, investigate why it was
skipped or missed before adding another one. Use the same case to compare
the broken and fixed revisions and [record the result](#honest-evidence).

## Honest evidence

For a bug, assert the intended behavior. Where feasible, show the same
regression test failing for the reported reason before the fix and passing
afterward. Otherwise explain what you could verify. Record the actual command
and counts, or state that nothing ran. Zero executed tests provide no evidence
of a pass. List skipped suites and the remaining risk.

Vitest and Playwright reject `.only` markers even locally.
Use `pnpm test -t "adoption prompt"` or a Playwright `-g` filter for targeted
runs. Confirm the intended tests actually ran by checking the counts.
Vitest can exit successfully when a mistyped filter skips every test.
If nothing ran, correct the filter and rerun, or report the gap.
Save expensive checks for a stable revision after quick checks pass.

## What to rerun

The project owner can say **“skip long tests”** at any time in every mode.
Apply the skip to the current task unless the owner specifies a different
scope. Stop affected task-owned runs safely. Keep quick checks, required
CI and required human review.
Record the skip and remaining risk in the PR. No repeat confirmation is
needed. A skip does not turn a known failure into a pass or authorize a merge.

| Situation | Local test selection |
| --- | --- |
| A long run has failures | Save the failing test IDs. Rerun just those cases. Record any cases that never ran separately. |
| A correction changes behavior | Run failed cases plus tests covering the changed behavior. Reuse unaffected results. |
| Only unrelated text or formatting changed | Run relevant quick checks. Keep prior slow results. |
| A shared dependency, fixture, configuration or base changed | Inspect the impact. Expand to affected suites. Run the full suite only if impact cannot be isolated or the owner asks. |

An owner skip takes precedence over every slow run in the table. If the
runner lacks individual selection, use the smallest relevant group. Avoid
restarting a 30-minute suite just because the commit SHA changed.

In the PR, record each run's SHA, environment, command, duration and outcome.
Compare the tested commit with the current head, including intervening edits.
Explain why older results still apply and identify skipped or blocked cases.
Report a passing retry alongside the initial failure and investigate flakes.

## Manual testing

Decide in the issue whether a person needs to try the change, who will do
it and what success looks like. A documentation typo may need no manual
test. For a login retry fix, check both the interaction and the result.

- **Before merge**, try a local build or open the live PR preview for the
  revision. With a test account, enter a wrong password, then retry.
  Can you see the error and sign in without refreshing? Record the tester,
  build or SHA, device and outcome in the PR. If required, wait for a
  person's confirmation in every mode. Repeat affected steps after fixes.
- **After release**, verify the version users received. Use an approved,
  safe smoke test on the target device. Record the version and outcome
  in the release log or issue. Report regressions for follow-up.

Keep manual observations separate from automated results. A passing
Playwright run cannot confirm a person's experience. Skipping long tests
leaves required manual acceptance in place.

## Choose browser and device coverage

Start with the interaction that changed. The guide runs three local
[Playwright projects](../site/playwright.config.ts) in headless Chromium.
Desktop and mobile run the full guide journeys. Tablet runs two focused
checks with touch emulation. The required `verify` CI job runs no browser tests.

![The practice picker sits above the prompt on phones and portrait tablets, and beside it on landscape tablets and desktop.](diagrams/browser-coverage.png)

[Edit the coverage diagram in Excalidraw](diagrams/browser-coverage.excalidraw)

| Change | Included in the guide | Add when relevant to your users |
| --- | --- | --- |
| Routine UI interaction | Desktop (1280 × 900) and mobile (375 × 812) | Keyboard navigation, zoom and assistive technology |
| Responsive layout | Tablet portrait (768 × 930) and landscape (930 × 768) for the practice picker | Check both sides of any changed breakpoint |
| Browser API | Copy the prompt in Chromium | Exercise permission denial and retry in supported browsers, including Firefox and WebKit |
| Touch interaction | Tap the essentials button to reveal the picker, then use `selectOption` | Try the native picker, gestures and on-screen keyboard on a physical Android device, iPhone or iPad |
| Release | Reuse relevant results for the tested revision | Verify critical journeys on the browser, OS and device combinations you promise to support |

For example, the guide stacks the picker and prompt at 900 CSS pixels or
less. At 930 pixels they share a row while the page still uses compact
spacing up to 960 pixels. Check that the picker stays in view, choosing a
practice updates the prompt and the page fits without horizontal scrolling.

Record where the **browser** ran. Chromium installed inside WSL2 runs on
Linux. To verify Windows behavior, run Chrome or Edge on Windows. The bundled
Chromium build alone cannot verify either branded browser. Playwright
Firefox and WebKit can reveal engine differences. A passing WebKit run
on Linux or WSL2 does not verify Safari on macOS, iPhone or iPad. Run
Safari on each supported Apple platform for release acceptance. Use
physical devices when native controls, gestures or the on-screen keyboard
affect the interaction. These checks require separate setup or manual testing.

Example evidence for a tablet-only run (illustrative)

> On `a1b2c3d` under WSL2 Linux, `pnpm test:browser --project=tablet`
> passed 2/2 cases in 3 seconds. Headless Chromium emulated portrait
> (768 × 930) and landscape (930 × 768). A simulated tap on “Build an
> essentials prompt” revealed the picker. Playwright selected “Unit and
> regression testing” programmatically and the prompt updated. This run
> omitted desktop, phone, other browsers and physical devices.

## Headless browser checks

For UI changes, test the affected interactions at desktop and mobile sizes.
Check for layout problems, console errors and unexpected failed requests.

Run **all browser automation** headlessly with an isolated profile.
Never connect to the user's browser or open windows without explicit consent.
Check project overrides for `headless: true`, including direct browser launches.
Avoid `--headed`, `--ui`, `--debug` and auto-opening reports. Use the project's
browser command so the runner only discovers browser tests.

For this guide, install Chromium once inside Linux or WSL with
`pnpm exec playwright install chromium --only-shell`. If system libraries
are missing, ask the machine owner to authorize the system changes before
running `pnpm exec playwright install-deps chromium`.

The shared `pnpm test:browser` command clears inherited `PWDEBUG` and builds
the current source before starting the isolated preview. If the build
fails, the tests stop. Set `scratch` to the absolute
[task folder](workflow.md#scratch-files) and keep each run's output separate.

```bash
pnpm test:browser \
  --output="${scratch:?Set the task folder}/$(date -u +%Y%m%d-%H%M%S)_playwright"
```

The command runs all three projects. Append `--project=tablet` to run only
the two orientation checks. Use `--project=desktop` or `--project=mobile` to
isolate either full set of guide journeys.

For a focused retry, append `--project=mobile -g "prerequisites"` to the
browser command. The site config runs one worker on port 4195. For another
worktree, prefix the browser command with a free port such as `SITE_PORT=4196`.
Keep the same environment when retrying. If headless execution fails,
save diagnostics locally and report it.

## Example PR evidence

![Local browser and long-running tests contribute a sanitized summary to the PR. GitHub Actions supplies the required verify job.](diagrams/checks.png)

[Editable Excalidraw source](diagrams/checks.excalidraw)

Illustrative results for a login retry fix.
Replace these with your actual observations.

> Tested `a1b2c3d` on WSL2 with headless Chromium. The retry test failed
> before the fix. After the fix, `pnpm exec playwright test login.spec.ts`
> passed both desktop and mobile cases in 12 seconds. The error stayed visible
> until the next attempt and the second login succeeded without a reload.
> Firefox and WebKit were not tested.

Example follow-up after a narrow fix

> On `b2c3d4e`, 98 of 100 tests passed in 31 minutes. Both failures covered
> login retries. On `c3d4e5f`, only the retry handler changed. Both failed
> cases passed in 12 seconds on the same setup. The other 98 results come
> from `b2c3d4e` and cover unrelated flows.
