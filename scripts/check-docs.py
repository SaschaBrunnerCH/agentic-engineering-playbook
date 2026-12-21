"""Check local documentation links and playbook conventions without network access."""

import os
import re
import subprocess
from pathlib import Path
from urllib.parse import unquote

os.chdir(Path(__file__).resolve().parents[1])
paths = subprocess.check_output(
    ["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"]
)
files = {Path(os.fsdecode(name)) for name in paths.split(b"\0") if name}
files = {p for p in files if p.is_file() and not p.is_symlink()}
dirs = {parent for p in files for parent in p.parents}
errors = []
docs = {}
excluded_dirs = {"vendor", "third_party", "fixtures"}
for page in files:
    if page.suffix.lower() != ".md" or excluded_dirs.intersection(page.parts[:-1]):
        continue
    try:
        docs[page] = page.read_text(encoding="utf-8-sig")
    except UnicodeDecodeError:
        errors.append(f"{page}: expected UTF-8 Markdown")


def visible(text, headings=False):
    """Skip fenced examples and inline code before checking Markdown."""
    text = re.sub(r"(?ms)^ *(`{3,}|~{3,})[^\n]*\n.*?^ *\1 *$", "", text)
    if headings:
        return text.replace("`", "")
    return re.sub(r"`[^`\n]*`", "", text)


def anchors(text):
    for title in re.findall(r"^#{1,6}\s+(.+)$", visible(text, headings=True), re.M):
        yield re.sub(r"[^\w -]", "", title.strip().lower()).replace(" ", "-")


link = re.compile(r'(!?)\[[^\[\]]*\]\((<[^>]+>|[^\s)]+)(?:\s+"[^"]*")?\)')
for page, text in docs.items():
    for match in link.finditer(visible(text)):
        image, url = match.groups()
        url = url.strip("<>")
        if re.match(r"([a-zA-Z][\w+.-]*:|/)", url):
            continue
        path, _, anchor = url.partition("#")
        path = unquote(path.split("?")[0])
        target = Path(os.path.normpath(page.parent / path)) if path else page
        if target not in files and (image or target not in dirs):
            errors.append(f"{page}: missing target {url}")
        elif anchor and target in docs and unquote(anchor) not in anchors(docs[target]):
            errors.append(f"{page}: unknown heading {url}")

entry_points = {
    "AGENTS.md": r"\S",
    "CLAUDE.md": r"(?m)^@AGENTS\.md\s*$",
    ".github/copilot-instructions.md": r"\]\(\.\./AGENTS\.md\)",
}
for name, pattern in entry_points.items():
    path = Path(name)
    if path not in files:
        continue
    if Path("AGENTS.md") not in files or not re.search(pattern, visible(docs.get(path, ""))):
        errors.append(f"{name}: missing instructions or reference to AGENTS.md")

for path in files:
    if Path("docs/diagrams") in path.parents and path.suffix in {".excalidraw", ".png", ".svg"}:
        partners = [".png", ".svg"] if path.suffix == ".excalidraw" else [".excalidraw"]
        if not any(path.with_suffix(ext) in files for ext in partners):
            errors.append(f"{path}: missing diagram source or preview")

for error in sorted(errors):
    print(error)
if errors:
    raise SystemExit(1)
print(f"Checked {len(docs)} Markdown files and diagram pairs.")
