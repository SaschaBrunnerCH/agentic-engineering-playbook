# Document a project

A reader should be able to run the project and recognize success. Start
with what they can do, who it's for and a short example. Keep the README
scannable. Link detailed guides from the step where someone needs them.

## What belongs in the README

- **First run** — List prerequisites, exact commands, the expected URL or
  output and one way to verify it. Mention important limitations early.
- **Visuals** — Show the result with a sanitized screenshot for a UI or an
  [editable diagram](diagrams.md) for a workflow. Use labeled icons for
  recurring roles. Include meaningful alt text and keep previews current.
- **Project commands** — Cover setup, fast checks, slow tests and regeneration.
  Pin runtime and package manager versions where applicable. Prefer existing
  dependencies. Review lockfile changes and new install scripts before use.
- **Product invariants** — Name the behavior every change must preserve and
  how to check it. For example, an offline map must open saved routes without
  a network connection.
- **Source and generated files** — Say which files to edit, what produces the
  output and whether to commit it. Here, edit `site/src/` and `site/index.html`.
  Run `pnpm build` to recreate ignored `site/dist/`.
- **Operations** — If deployed, document the trigger, destination, verification
  and [recovery procedure](github-setup.md#deployment-and-recovery).

## Shared agent instructions

When agents repeatedly guess a command, first check that the README gives
a working command and its expected result. Keep that command in one place.
If agents still miss it, add a short pointer to the project's existing
instructions. For example, in `AGENTS.md` you could write the following.

> Before handing back code changes, run the fast checks under Project commands
> in README.md. Report what ran, what failed and what you skipped.

Start a fresh session and ask which checks apply to a small fix. Compare the
answer with the README. If the agent already finds the right checks, skip
the extra instruction. Keep project permissions intact and never copy
another repository's approval rules into your own by default.

## Where knowledge belongs

Write for the next person or agent picking up the work. Use the smallest
existing document that answers the question. Add a separate page only when
the topic needs its own examples, troubleshooting steps or diagrams.

| Reader's question | What to keep current |
| --- | --- |
| How do I get started? | README with a tested first run and recognizable output |
| How does this work? | Entry points, component boundaries and a short data flow |
| Why did we choose this? | Decision, alternatives, trade-offs and when to revisit |
| What changed for users? | Updated example, migration step or release note where applicable |
| How do I recover? | Symptom, diagnostic check, safe recovery and verification |
| What did this run prove? | Sanitized PR evidence, with private diagnostics in `.local/` |

When architecture decisions become hard to find, index the records by title,
status and link. Link superseded decisions to their replacements.

### Example decision

The guide assembles adoption prompts in the browser. A backend would allow
shared presets but would need hosting and access controls. Local generation
keeps the guide deployable on static hosting. Revisit this decision if teams
need to share saved configurations.

### Example troubleshooting entry

If the guide loads without diagrams after deployment, inspect the failed
asset URL. Run the [headless browser checks](testing.md#headless-browser-checks) to test a subpath
locally. Verify the Pages workflow uploads `site/dist/` and check the same
diagram at the deployed URL after an authorized fix.

## Configuration and data

When configuration is needed, commit `env.example` with placeholders only.
Explain which values are required, their defaults and how to set them.
Keep local values in an ignored `.env` if the project loads it. Store hosted
credentials in the deployment environment. Redact logs, URLs and captures.

For example, a map viewer might document a required `TILES_URL` and an
optional `INITIAL_ZOOM` defaulting to `8`. Provide a small local fixture
when a live request would cost money or consume a limited quota.

For external data, record the source, retrieval date or version, license,
attribution and redistribution limits. Identify original inputs, generated
outputs and the command that reproduces them. Note rate limits and costs
before running bulk requests.

## Check your changes

Update affected docs, examples and diagrams in the same PR as the behavior.
Try the documented steps from a clean checkout. Use placeholders for private
values and distinguish example output from actual verification.

Run `python3 scripts/check-docs.py` from the repository root. It checks
relative inline Markdown links and images, simple heading anchors, and matching
Excalidraw sources and previews in `docs/diagrams/`. If present, `AGENTS.md`
must contain instructions. Each optional Claude or Copilot file must point
to that shared file.
Store unrelated screenshots elsewhere, for example in `docs/images/`.

The checker uses Git's tracked and non-ignored untracked files. It skips
external URLs, symlinks and Markdown inside `vendor/`, `third_party/` or
`fixtures/`. Use UTF-8 for project Markdown. Check complex Markdown, live URLs, rendering
and the accuracy of examples manually.
