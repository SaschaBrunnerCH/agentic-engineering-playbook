import assessment from "../../docs/adoption.md?raw";
import "@fontsource-variable/manrope";
import "./style.css";
import {
  createIcons,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  FileText,
  GitBranch,
  Folder,
  FlaskConical,
  Package,
  ShieldCheck,
  GitPullRequest,
  GitMerge,
  CircleDot,
  Bot,
  UserRound,
  CircleCheck,
  Copy,
  Terminal,
} from "lucide";
import {
  essentials,
  repository,
  publishedGuide,
  assessmentSteps,
  examples,
  practices,
  parts,
  makePrompt,
  promptModes,
  promptSources,
  stages,
  modes,
  guides,
  environment,
  worktreeLayout,
  stage,
} from "./guide";
import deliveryDiagram from "../../docs/diagrams/verified-delivery.svg";
import { practices as engineering } from "./engineering";
const el = (id: string) => document.getElementById(id)!;
const icon = (name: string) => `<i data-lucide="${name}"></i>`;
el("principles").innerHTML = practices
  .map(
    ([symbol, title, intro, principle, example]) => `
<details><summary><span class="symbol">${icon(symbol)}</span><strong>${title}</strong></summary>
<div><p>${intro}</p><b>${principle}</b><p>${example}</p>${symbol === "git-branch" ? `<pre>${worktreeLayout}</pre>` : ""}</div></details>`,
  )
  .join("");
function select(id: string, index: number) {
  el(id)
    .querySelectorAll("button")
    .forEach((button, i) =>
      button.setAttribute("aria-pressed", String(i === index)),
    );
}
function group(id: string, change: (i: number) => void) {
  el(id)
    .querySelectorAll("button")
    .forEach(
      (button, i) =>
        (button.onclick = () => {
          select(id, i);
          change(i);
        }),
    );
}
let current = 0,
  mode = modes.findIndex(({ name }) => name === "Human-supervised");
el("mode").innerHTML = modes
  .map(({ name }) => `<button>${name}</button>`)
  .join("");
select("mode", mode);
el("steps").innerHTML = stages
  .slice(1, -2)
  .map(
    (
      [symbol, title],
      i,
    ) => `<button aria-label="${title}" aria-describedby="actor-${i}">
    <span class="actor-icon">${icon("user-round")}${icon(i === 1 || i === 2 ? symbol : "bot")}</span>
    <b>${title}</b><span id="actor-${i}"></span></button>`,
  )
  .join("");
const nodes = el("steps").querySelectorAll("button");
function showMode() {
  const selected = modes[mode];
  el("mode-summary").textContent = selected.summary;
  nodes.forEach((node, i) => {
    const role = selected.roles[i];
    node.dataset.actor = role;
    el("actor-" + i).textContent =
      role === "Reviewer" ? "Agent B" : role === "Agent" ? "Agent A" : "Human";
  });
  const testLabel =
    selected.name === "Agent test author" ? "Write tests" : "Test";
  nodes[2].querySelector("b")!.textContent = testLabel;
  nodes[2].setAttribute("aria-label", testLabel);
  const queue = selected.name === "Autonomous";
  el("outcome").classList.toggle("queue", queue);
  el("continue").textContent = queue
    ? "Next eligible issue"
    : selected.roles[1] === "Human"
      ? "Choose next task"
      : "Wait for assignment";
}
showMode();
function show() {
  select("diagrams", current);
  const { heading, body, kind, sample } = stage(current, modes[mode].name);
  el("shared").hidden = current >= 1 && current <= 5;
  el("example").innerHTML = `<h3>${heading}</h3><p>${body}</p>`;
  el("kind").textContent = kind;
  el("sample").textContent = sample;
  el("count").textContent = `Step ${current + 1} of ${stages.length}`;
  (el("prev") as HTMLButtonElement).disabled = current === 0;
  el("next").firstChild!.textContent =
    current === stages.length - 1 ? "Restart " : "Next ";
}
group("diagrams", (i) => {
  current = i;
  show();
});
group("mode", (i) => {
  mode = i;
  showMode();
  show();
});
el("prev").onclick = () => {
  current = Math.max(0, current - 1);
  if (current === 0 && document.activeElement === el("prev"))
    el("next").focus();
  show();
};
el("next").onclick = () => {
  current = (current + 1) % stages.length;
  show();
};
show();

el("tool-list").innerHTML = engineering
  .map(
    ({ name, tool, when, action, why, adopt }) =>
      `<details><summary><strong>${name}</strong><small>${when}</small></summary>
<div><b>${tool}</b><p>${why}</p><code>${action}</code><p><b>In your project</b> · ${adopt}</p></div></details>`,
  )
  .join("");
const picker = el("tool") as HTMLSelectElement;
engineering.forEach(({ name }) => picker.add(new Option(name, name)));
const all = el("all") as HTMLInputElement;
const prompt = el("prompt") as HTMLTextAreaElement;
const copy = el("copy") as HTMLButtonElement;
function list(id: string, labels: string[]) {
  el(id).innerHTML = labels
    .map((text) => `<label><input type="checkbox">${text}</label>`)
    .join("");
  return [...el(id).querySelectorAll("input")];
}
let purpose: (typeof promptModes)[number] = "new";
const sourceLabels = new Map<string, string>([
  [repository, "Playbook README"],
  [publishedGuide("practices/README.md"), "Practice library"],
  [publishedGuide("docs/adoption.md"), "Project assessment"],
  ...examples.map(
    (item) => [publishedGuide(item.guidePath), item.linkLabel] as const,
  ),
]);
const choices = list("choices", parts);
const context = el("context") as HTMLInputElement;
const scope = el("scope") as HTMLDetailsElement;
const includeExamples = el("include-examples") as HTMLInputElement;
includeExamples.onchange = update;
context.oninput = update;
function update() {
  const selected = parts.filter((_, i) => choices[i].checked);
  all.checked = selected.length === parts.length && !picker.value;
  all.indeterminate = selected.length > 0 && !all.checked;
  picker.hidden = all.checked || !selected.includes(essentials);
  if (picker.hidden) picker.value = "";
  el("scope-title").textContent =
    selected.length === 1
      ? selected[0]
      : selected.length
        ? `${selected.length} practices selected`
        : "Choose practices";
  const hasExamples = selected.some(
    (part) => part !== essentials || !picker.value,
  );
  const focused = purpose === "practice";
  el("practice-options").hidden = !focused;
  for (const mode of promptModes) el(mode + "-plan").hidden = purpose !== mode;
  el("example-option").hidden = !focused || !hasExamples;
  if (!hasExamples) includeExamples.checked = false;
  const practice = engineering.find(({ name }) => name === picker.value);
  const links = promptSources(purpose, selected, practice);
  el("reading").hidden = !links.length;
  el("sources").replaceChildren(
    ...links.map((url) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent =
        focused && practice && url === publishedGuide(practice.guidePath)
          ? practice.name
          : (sourceLabels.get(url) ?? url);
      li.append(a);
      return li;
    }),
  );
  prompt.value = makePrompt(
    purpose,
    selected,
    practice,
    context.value,
    includeExamples.checked,
  );
  prompt.placeholder = "Select at least one practice.";
  copy.disabled = !prompt.value;
  el("feedback").textContent = "";
}
function toggleAll() {
  picker.value = "";
  choices.forEach((input) => (input.checked = all.checked));
  update();
}
toggleAll();
all.onchange = toggleAll;
picker.onchange = update;
function focusPractice(part: string) {
  purpose = "practice";
  select("target", promptModes.indexOf(purpose));
  picker.value = "";
  choices.forEach((choice, i) => (choice.checked = parts[i] === part));
  update();
  scope.open = !window.matchMedia("(max-width: 600px)").matches;
  el("adopt").scrollIntoView();
}
examples.forEach(({ problem }) => {
  const button = document.createElement("button");
  button.textContent = problem;
  el("problems").append(button);
});
function showExample(index: number) {
  const example = examples[index];
  select("problems", index);
  el("practice-title").textContent = example.part;
  el("benefit").textContent = example.benefit;
  el("question").textContent = example.question;
  el("try").textContent = example.attempt;
  el("skip").textContent = example.skip;
  el("check").textContent = example.check;
  const link = el("practice-guide") as HTMLAnchorElement;
  link.textContent = example.linkLabel;
  link.href = publishedGuide(example.guidePath);
  el("assess").onclick = () => {
    focusPractice(example.part);
    copy.focus({ preventScroll: true });
    copy.scrollIntoView({ block: "nearest" });
  };
}
group("problems", showExample);
showExample(0);
el("tools-only").onclick = () => {
  focusPractice(essentials);
  picker.scrollIntoView({ block: "nearest" });
  picker.focus();
};
el("choices").onchange = update;
group("target", (i) => {
  purpose = promptModes[i];
  update();
});
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(prompt.value);
    el("feedback").textContent = "Copied";
  } catch {
    prompt.select();
    el("feedback").textContent = "Selected. Copy manually.";
  }
};
const tasks = list("tasks", [
  "Choose who can approve merges and protect the default branch.",
  "Enable squash merges and automatic branch deletion.",
  "Keep PR workflow permissions read-only.",
  "Enable available dependency and secret alerts.",
  "Confirm that the first PR requires the verify job.",
]);
const pagePath = location.pathname.replace(/\/index\.html$/, "/");
const checklistPrefix = "starter-checklist-v1:";
const key = checklistPrefix + pagePath;
function progress() {
  const state = tasks.map((input) => input.checked);
  el("progress").textContent =
    state.filter(Boolean).length + " / " + tasks.length;
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    el("progress").textContent += " · session only";
  }
}
try {
  // Carry over existing Pages visitors only if this path has no saved state.
  let state = localStorage.getItem(key);
  if (state === null && pagePath === "/agentic-engineering-playbook/") {
    state = localStorage.getItem(checklistPrefix + "/agentic-starter-ts/");
  }
  const saved = JSON.parse(state ?? "[]");
  tasks.forEach((input, i) => (input.checked = saved?.[i] === true));
} catch {
  /* Storage can be disabled. */
}
progress();
el("tasks").onchange = progress;
el("reset").onclick = () => {
  tasks.forEach((input) => (input.checked = false));
  progress();
};

const children = [
  { id: 81, title: "Save and restore one view" },
  { id: 82, title: "Name multiple views", after: 81 },
  { id: 83, title: "Delete a saved view", after: 82 },
  { id: 84, title: "Handle unavailable storage", after: 81 },
];
const tasksInPlan = list(
  "children",
  children.map((t) => `#${t.id} · ${t.title}`),
);
const states = tasksInPlan.map((input) =>
  input.parentElement!.appendChild(document.createElement("small")),
);
function refreshPlan() {
  const done = new Set<number>();
  // Prerequisites precede their dependents, so reopening a task also resets its children.
  children.forEach(({ id, after }, i) => {
    const input = tasksInPlan[i];
    input.disabled = after !== undefined && !done.has(after);
    if (input.disabled) input.checked = false;
    if (input.checked) done.add(id);
    states[i].textContent = input.disabled
      ? `Blocked by #${after}`
      : input.checked
        ? "Done"
        : "Ready";
  });
  el("planStatus").textContent =
    done.size === children.length
      ? "4/4 complete. Verify #80 before closing it. Save two views, reload, restore each, delete one and check the other still opens."
      : `${done.size}/${children.length} complete · Epic #80 open`;
}
el("children").onchange = refreshPlan;
el("restartPlan").onclick = () => {
  tasksInPlan.forEach((input) => (input.checked = false));
  refreshPlan();
};
refreshPlan();
(el("delivery-link") as HTMLAnchorElement).href = deliveryDiagram;
(el("repo-link") as HTMLAnchorElement).href = repository;
(el("practice-library") as HTMLAnchorElement).href = publishedGuide(
  "practices/README.md",
);
(el("full-guide") as HTMLAnchorElement).href =
  publishedGuide("docs/adoption.md");
el("library").innerHTML = guides
  .map(
    ([file, name]) =>
      `<a href="${file === "adoption" ? "#assessment-guide" : publishedGuide(`docs/${file}.md`)}">${name}${icon("arrow-up-right")}</a>`,
  )
  .join("");

const writtenGuide = el("written-guide") as HTMLAnchorElement;
writtenGuide.href = URL.createObjectURL(
  new Blob([assessment], { type: "text/plain;charset=utf-8" }),
);
for (const step of assessmentSteps(assessment)) {
  const li = document.createElement("li");
  li.textContent = step;
  el("assessment-steps").append(li);
}
const viewer = el("viewer") as HTMLDialogElement;
(el("environment") as HTMLImageElement).src = environment;
document
  .querySelectorAll<HTMLButtonElement>("button.figure")
  .forEach((button) => {
    button.onclick = () => {
      el("figure-title").textContent = button.getAttribute("aria-label");
      const enlarged = el("enlarged") as HTMLImageElement;
      enlarged.src = button.querySelector("img")!.src;
      enlarged.alt = button.querySelector("img")!.alt;
      viewer.showModal();
    };
  });
createIcons({
  icons: {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    BookOpen,
    FileText,
    GitBranch,
    Folder,
    FlaskConical,
    Package,
    ShieldCheck,
    GitPullRequest,
    GitMerge,
    CircleDot,
    Bot,
    UserRound,
    CircleCheck,
    Copy,
    Terminal,
  },
  attrs: { "aria-hidden": "true" },
});
