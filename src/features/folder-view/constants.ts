// Obsidian class names this feature queries (no dot — use `.${CLASSES.x}` for selectors)
export const CLASSES = {
	collapseIcon: 'collapse-icon',
	navFolderTitle: 'nav-folder-title',
} as const;

export const EXPLORER_VIEW_TYPE = 'file-explorer';

// Restores auto-reveal if the folder note's file-open never comes
export const AUTO_REVEAL_FALLBACK_MS = 1000;
