# FolderViewFeature

**File**: `src/features/folder-view/folder-view.ts`

## Purpose
When clicking on a folder name in the sidebar, opens the index file of that folder (same name as folder, `.md` or `.base`) instead of toggling expand/collapse.

## Behavior
- Click on folder title text → opens `folderName/folderName.md` or `folderName/folderName.base`
- If no index file exists → default Obsidian behavior (toggle)
- `.md` takes priority over `.base`

## Implementation
`Feature` subclass: one click listener (capture phase) on each file explorer view, through `src/shared/explorer/watchExplorers.ts`, removed when the feature is turned off. Reads `data-path` of the clicked `.nav-folder-title`, constructs both possible index file paths, and opens whichever exists via `workspace.getLeaf(false).openFile()`.

`evt.stopPropagation()` prevents Obsidian from also toggling the folder. Chevron clicks (`.collapse-icon`) pass through.

Not on `document`: with the native interface of Obsidian mobile 1.16, a phone's sidebars live in a window of their own (no `window-open` event). The view's element keeps its listener when Obsidian moves it.

The explorer's auto-reveal (undocumented `autoRevealFile`) would expand the folder on `file-open`: it is turned off on click and restored on the `file-open` of the last folder note asked for, which can come after `openFile` resolves (fallback: `AUTO_REVEAL_FALLBACK_MS` after it resolves). Restoring earlier lets the reveal expand the folder and leaves the explorer's "Collapse all" button wrong.
