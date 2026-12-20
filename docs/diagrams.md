# Drawings and diagrams

Use Excalidraw for new diagrams, sketches and wireframes unless the user
requests another format. Preserve the source format of existing drawings.

## Plan the view

Decide what the reader should understand. Check the actual code, configuration
or workflow before drawing technical relationships. Use real component names
and a small, sanitized example when it clarifies what moves between them.

Choose a layout that shows the relationship. A sequence reads left to right,
a hierarchy branches and a feedback loop returns to its starting point.
Keep the overview simple. Move dense details into named frames.

## Keep it editable

- Use native shapes, text and bound arrows. Group related elements so they
  move together. Label arrows when their meaning or direction could be unclear.
- Use simple icons for recurring concepts, such as a folder for local files
  or a terminal for local tests. Build each icon from grouped native shapes,
  keep its meaning consistent across diagrams and include a text label.
- Leave consistent space between groups. Wrap labels or widen shapes before
  reducing text size. Use a small palette with strong contrast and pair
  color with text or symbols.
- Keep drafts in the [task folder](workflow.md#scratch-files). Preserve manual
  edits by generating experiments in a fresh folder.
- For maintained docs, keep the editable source and its preview together,
  for example `docs/diagrams/login.excalidraw` and `docs/diagrams/login.svg`.
  Embed the preview with alt text explaining the takeaway and link the
  source from the relevant page. Refresh the preview after each edit.

## Verify before sharing

1. Check scene type and version, unique element IDs, frame membership, links
   and arrow bindings. Confirm connected shapes reference their arrows.
2. Render locally and inspect the overview and each frame at the intended
   size. Fix clipping, overlap, unreadable text and confusing arrow crossings.
3. Strip trailing spaces from SVG exports and check the staged diff with
   `git diff --cached --check`.
4. If a local editor is available, use a [headless session](testing.md#headless-browser-checks)
   to open a copy, edit a label and drag a connected shape. Check that arrows
   follow and links point to the intended destinations. Report preview and
   editor checks separately, including anything you could not verify.
