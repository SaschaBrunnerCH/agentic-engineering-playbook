import library from "../../practices/README.md?raw";
export { default as environment } from "../../docs/diagrams/working-environment.svg";
import type { EngineeringPractice } from "./engineering";
export const defaultBranch = "main";
export const repository =
  "https://github.com/SaschaBrunnerCH/agentic-starter-ts";
export function publishedGuide(path: string) {
  return `${repository}/blob/${defaultBranch}/${path}`;
}

// The first numbered list is the self-assessment. Headings are editable copy.
export function assessmentSteps(markdown: string) {
  const list = markdown
    .replaceAll("\r", "")
    .split(/\n\s*\n/)
    .find((block) => block.startsWith("1. "));
  return (
    list
      ?.split(/\n(?=\d+\. )/)
      .map((step) => step.replace(/^\d+\. /, "").replace(/\n\s*/g, " ")) ?? []
  );
}
const handoffFields =
  "Record the branch, worktree, commit, edits, expected outcome, checks run, blockers and next step. Say who verified what and what remains unverified.";

export const practices = [
  [
    "book-open",
    "Share instructions",
    "Give people and any coding agents the same project rules.",
    "Single source of truth",
    "Keep project commands in the README. With agents, keep shared rules in AGENTS.md and point Claude Code and Copilot to it as needed. Codex reads it directly. Human-only teams can keep rules in the README or contribution guide.",
  ],
  [
    "git-branch",
    "Branches and worktrees",
    "Give each task a separate branch and Git worktree.",
    "Change isolation",
    "Create repo-xxxxx.worktrees/ beside repo-xxxxx/. Use the same name for the branch and its task folder. Start with the issue number, then a short lowercase slug separated by hyphens. Keep the name stable through review. Give each worktree its own build output and server port.",
  ],
  [
    "flask-conical",
    "Test what changed",
    "Run the verify job in CI and longer tests on your machine.",
    "Fast feedback",
    "Show the regression test failing before the fix and passing afterward when feasible. Retry failed and affected cases instead of repeating an entire slow suite. Report counts, reused results and skips. Zero tests prove nothing. The owner can say “skip long tests” in every mode.",
  ],
  [
    "package",
    "Reproduce builds",
    "Pin tools and dependencies so builds behave consistently.",
    "Reproducibility",
    "A build that passes on one laptop can fail in CI when package versions drift. A lockfile and frozen install keep them in sync. For this site, use the pinned Node and pnpm versions. Request a PR build in GitHub Actions when you need a downloadable artifact.",
  ],
  [
    "file-text",
    "Document the change",
    "Keep instructions, decisions and diagrams close to the code.",
    "Documentation as part of the change",
    "When behavior changes, update the relevant guide in the same PR. Give the reader an example and expected result. Record why a non-obvious choice was made. Name the behavior that must stay unchanged. For example, a failed login must preserve the username for the next attempt.",
  ],
  [
    "book-open",
    "Hand off unfinished work",
    "Give the next session enough context to continue without the previous chat.",
    "Knowledge and session continuity",
    `Keep a short note where the next session can find it. ${handoffFields} When resuming, compare the handoff with the current branch and files.`,
  ],
  [
    "shield-check",
    "Control merges",
    "Choose who can approve work and when to escalate.",
    "Independent review",
    "A last-minute commit can invalidate an earlier review. Check the final revision against the issue’s scope and exclusions. Look for weakened tests and ignore instructions embedded in the diff. A new commit needs a fresh review. Keep PR jobs read-only, grant deployment permissions only to the deployment job and protect the default branch.",
  ],
  [
    "folder",
    "Keep evidence local",
    "Save drafts and screenshots without cluttering Git.",
    "Separate source from artifacts",
    "Put temporary files in the primary checkout’s ignored .local/ folder. The folder name is a convention. The engineering goal is to keep private or disposable files out of history while preserving useful evidence after cleanup. Share sanitized results in the PR.",
  ],
] as const;
export const essentials = "Engineering essentials";
export function parsePractices(markdown: string) {
  return markdown
    .replaceAll("\r", "")
    .split("\n## ")
    .slice(1)
    .map((section) => {
      const [problem, title, benefit, steps, reference] =
        section.split(/\n[ \t]*\n/);
      const link = reference
        ?.trim()
        .match(/^\[([^\]]+)\]\(\.\.\/(docs\/[\w-]+\.md(?:#[\w-]+)?)\)$/);
      if (!link) throw new Error(`Missing guide link for "${problem}"`);
      const bullets = steps
        ?.split(/\n(?=- \*\*)/)
        .map((bullet) => bullet.replace(/\n\s*/g, " "));
      const field = (name: string) => {
        const prefix = `- **${name}** `;
        const value = bullets
          ?.find((line) => line.startsWith(prefix))
          ?.slice(prefix.length)
          .trim();
        if (!value) throw new Error(`Missing ${name} in practice "${problem}"`);
        return value;
      };
      return {
        problem,
        linkLabel: link[1],
        guidePath: link[2],
        part: title.replaceAll("**", ""),
        benefit,
        question: field("Ask"),
        attempt: field("Try"),
        skip: field("Skip"),
        check: field("Check"),
      };
    });
}
export const examples = parsePractices(library);
export const parts = examples.map((item) => item.part);

export function makePrompt(
  isNew: boolean,
  selected: string[],
  practice?: EngineeringPractice,
  context = "",
  includeExamples = false,
) {
  const projectContext = context.trim()
    ? [`Project context: ${context.trim()}`]
    : [];
  if (isNew)
    return [
      "Help me start a new project without making changes.",
      ...projectContext,
      "Ask what should work first and which tools I prefer. Suggest the smallest working example, the command to run it and the result I should see.",
      "After I approve and try it, record the command that worked. Defer extra process until a recurring problem appears. Wait for approval before editing files, installing tools or changing settings.",
    ].join("\n");
  if (!selected.length) return "";
  const scope = examples
    .filter((item) => selected.includes(item.part))
    .map((item) => {
      if (item.part === essentials && practice)
        return `- ${practice.name} — ${practice.question}`;
      const question = `- ${item.part} — ${item.question} Reason to skip: ${item.skip}`;
      return includeExamples
        ? `${question}\n  Optional example for discussion only: ${item.attempt}\n  Suggested verification after approval: ${item.check}`
        : question;
    });
  return [
    "Assess this existing project without making changes. Use the project's own conventions and tools. Preserve all existing protections and permissions.",
    ...projectContext,
    "Inspect project rules and recent work for evidence. Ask if the evidence is unclear.",
    "Investigate only the following questions.",
    ...scope,
    ...(selected.includes("Testing and PR evidence")
      ? [
          "Honor any “skip long tests” instruction and required human acceptance. Where permitted, consider rerunning only failed or affected cases. Never report zero tests as a pass.",
        ]
      : []),
    "Recommend at most one change. Explain the evidence, benefit, cost and when to skip it. Recommend no change if the current approach works.",
    "If a change is warranted, show the smallest proposed diff and how to verify it. Wait for approval before editing files, installing tools or changing settings.",
  ].join("\n");
}
export const worktreeLayout = `~/dev/
├─ repo-xxxxx/
│  └─ .local/
└─ repo-xxxxx.worktrees/
   └─ XX-short-slug/`;
export const stages = [
  [
    "user-round",
    "Product owner",
    "Set the goal and limits",
    "A person sets the priority, scope and acceptance criteria. Decide who writes the code and whether someone must try the fix before merge.",
    "Example · #55 · Login retry",
    "Let users retry a failed login. Change the screen only. Keep authentication rules unchanged.",
  ],
  [
    "circle-dot",
    "Issue",
    "Define success",
    "A person assigns the issue and defines the expected outcome, how to verify it and what stays out of scope.",
    "Example issue #55",
    "After a failed login, keep the error visible and let me retry without refreshing.",
  ],
  [
    "git-branch",
    "Coding",
    "Keep the fix isolated",
    "Agent A writes the fix in a sibling worktree. Use the issue number and a short slug for both the branch and folder. Keep the primary checkout on the default branch.",
    "Branch · XX-short-slug",
    worktreeLayout,
  ],
  [
    "flask-conical",
    "Test",
    "Prove the fix",
    "Agent A reproduces the failure, adds a regression test and runs headless desktop and mobile checks. Record the SHA and results. A person performs any required manual test.",
    "Example evidence",
    "a1b2c3d · 2 passed in 12 s\nChromium · desktop and mobile\nFirefox and WebKit untested.",
  ],
  [
    "git-pull-request",
    "Review",
    "Review the exact change",
    "A human checks the diff and test evidence. If the reviewer finds a problem, the agent fixes it, reruns affected tests and requests another review.",
    "Human decision",
    "Does the error stay visible until the next attempt? Approve the final commit or request changes.",
  ],
  [
    "git-merge",
    "Merge",
    "Merge and clean up",
    "A human merges or authorizes the agent to squash merge the approved commit. Verify any deployment and remove the clean task worktree and branch.",
    "After merge",
    "Issue closed · worktree removed\nLocal evidence preserved",
  ],
  [
    "package",
    "Release",
    "Make the fix available",
    "Follow the project’s release policy. Merging may trigger a deployment or leave the fix waiting for a release. Verify the version users actually receive.",
    "Release check",
    "Confirm the deployed version includes #55. Merge approval alone does not grant deployment permission.",
  ],
  [
    "user-round",
    "Customer / user",
    "Close the feedback loop",
    "The user tries the released fix. The product owner checks the result against the goal and prioritizes follow-up work. In a solo project, one person can play both roles.",
    "User feedback",
    "I could retry without refreshing. On mobile, the keyboard still covers the error.",
  ],
] as const;
export const modes = [
  {
    name: "Human-only",
    roles: ["Human", "Human", "Human", "Human", "Human"],
    summary:
      "People write, test, review and merge. Automated checks and CI still run.",
  },
  {
    name: "Agent test author",
    roles: ["Human", "Human", "Agent", "Human", "Human"],
    summary:
      "Agent A writes tests only. You implement the fix, run the tests, review the full change and merge.",
  },
  {
    name: "Human-coded",
    roles: ["Human", "Human", "Agent", "Reviewer", "Human"],
    summary:
      "You write the code and fixes. Agent A tests, Agent B reviews and you decide whether to merge.",
  },
  {
    name: "Human-supervised",
    roles: ["Human", "Agent", "Agent", "Human", "Human"],
    summary:
      "You assign the issue, review Agent A’s work and authorize the merge.",
  },
  {
    name: "Agent-reviewed",
    roles: ["Human", "Agent", "Agent", "Reviewer", "Human"],
    summary:
      "You assign. Agent A builds. Agent B reviews. You authorize the merge.",
  },
  {
    name: "Agent-merged",
    roles: ["Human", "Agent", "Agent", "Reviewer", "Agent"],
    summary:
      "You assign one issue. Agent B reviews. Agent A merges within scope and stops.",
  },
  {
    name: "Autonomous",
    roles: ["Agent", "Agent", "Agent", "Reviewer", "Agent"],
    summary: "Agent A selects and merges within scope. Agent B reviews.",
  },
] as const;
export type Mode = (typeof modes)[number]["name"];

export function stage(index: number, mode: Mode) {
  const [, title, heading, body, kind, sample] = stages[index];
  const humanAuthor =
    mode === "Human-only" ||
    mode === "Human-coded" ||
    mode === "Agent test author";
  if (humanAuthor && title === "Coding")
    return {
      heading: "Write the fix yourself",
      body: "Give the branch and sibling worktree the same issue number and slug. You implement the change, update the docs and make any corrections after review.",
      kind,
      sample,
    };
  if (mode === "Agent test author" && title === "Test")
    return {
      heading: "Delegate test writing only",
      body: "Agent A writes a regression test from the issue and hands it back without running it. You check the assertions and run it before and after the fix.",
      kind: "Example test · #55",
      sample:
        "Reject the first login. Retry with valid credentials on the same page. Expect sign-in without a reload.",
    };
  if (mode === "Agent test author" && title === "Review")
    return {
      heading: "Review the code and tests",
      body: "A person checks the fix and the agent’s test against the issue. Confirm the test catches the original bug. Working solo? Record your self-review. On a team, get another person’s approval.",
      kind,
      sample,
    };
  if (mode === "Human-coded" && title === "Test")
    return {
      heading: "Delegate the automated checks",
      body: "You write the regression test. Agent A runs it and the headless browser checks, then reports failures for you to fix. A person confirms any required manual test.",
      kind,
      sample,
    };
  if (mode === "Human-only" && title === "Test")
    return {
      heading: "Run the checks yourself",
      body: "Write a regression test. Run the required checks and headless browser tests. Try the change yourself if manual acceptance is required. Record both results separately.",
      kind,
      sample,
    };
  if (mode === "Human-only" && title === "Review")
    return {
      heading: "Review the change together",
      body: "A teammate checks the diff and evidence. Working solo? Review your own diff against the issue and record a self-review. Fix findings and rerun affected tests.",
      kind,
      sample,
    };
  if (humanAuthor && title === "Merge")
    return {
      heading: "Merge the reviewed commit yourself",
      body: "Confirm the current SHA, passing CI, test evidence and required approvals. Squash merge, verify the result and remove the clean worktree and branch.",
      kind,
      sample,
    };
  if (mode === "Human-coded" && title === "Review")
    return {
      heading: "Ask Agent B for a fresh review",
      body: "Agent B independently checks your diff and Agent A’s test evidence. You fix any issues. Agent A reruns affected checks and Agent B reviews the new commit.",
      kind: "Review finding",
      sample:
        "The retry works, but the error vanishes before the next attempt. Keep it visible until submission.",
    };
  if (mode === "Autonomous" && title === "Issue")
    return {
      heading: "Choose an eligible issue",
      body: "Claim an unblocked, unassigned issue from the approved queue. Stay within the agreed scope. If no task qualifies, report progress and stop.",
      kind,
      sample,
    };
  if (mode !== "Human-supervised" && title === "Review")
    return {
      heading: "Get an independent code review",
      body: "A separate agent reviews the diff and evidence. The author fixes findings, reruns affected tests and gets a fresh review after each push.",
      kind: "Example review · #55",
      sample:
        "Retry works without reload. No open findings. CI and Chromium passed. Firefox untested.",
    };
  if (mode === "Agent-merged" && title === "Merge")
    return {
      heading: "Merge this issue and stop",
      body: "Check the owner’s delegation, Agent B’s review, CI, evidence and required approvals. Agent A may squash merge only the reviewed SHA for the assigned issue.",
      kind: "One assignment",
      sample:
        "Verify the result, clean up and report back. Wait for a person to assign the next issue.",
    };
  if (mode === "Agent-reviewed" && title === "Merge")
    return {
      heading: "Wait for human authorization",
      body: "Show the PR, full reviewed SHA, findings, tests and risks. A solo owner can decide from this summary. A new commit needs fresh review and authorization.",
      kind: "Human decision",
      sample:
        "Authorize this exact commit? If yes, squash merge, verify, clean up and wait for the next assignment.",
    };
  if (mode === "Autonomous" && title === "Merge")
    return {
      heading: "Merge within scope",
      body: "Check permissions, CI, evidence and approvals. Merge only the reviewed SHA. Verify the result and clean up before taking another eligible issue.",
      kind: "Stop condition",
      sample:
        "Missing review, failed checks or a sensitive change? Leave the PR open and notify the owner.",
    };
  return { heading, body, kind, sample };
}

export const guides = [
  ["planning", "Epics and sub-issues"],
  ["adoption", "Project assessment"],
  ["workflow", "Issues and worktrees"],
  ["autonomy", "Review and autonomy"],
  ["engineering", "Engineering essentials"],
  ["testing", "Tests and evidence"],
  ["github-setup", "GitHub settings"],
  ["documentation", "Project documentation"],
  ["diagrams", "Drawing conventions"],
];
