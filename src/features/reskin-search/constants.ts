// All class names (own and Obsidian's) — no leading dot. Use `.${CLASSES.x}` for selectors.
export const CLASSES = {
	// Own
	suggestionItem: 'notional-suggestion-item',
	suggestionPath: 'notional-suggestion-path',
	swipeable: 'notional-suggestion-swipeable',
	swiping: 'notional-suggestion-swiping',
	swipeReady: 'notional-suggestion-swipe-ready',
	swipeHint: 'notional-suggestion-swipe-hint',
	// Obsidian-owned
	obsidianSuggestionItem: 'suggestion-item',
	obsidianSuggestionTitle: 'suggestion-title',
	obsidianSuggestionNote: 'suggestion-note',
	prompt: 'prompt',
	suggestionContainer: 'suggestion-container',
	// Footer of the "[[" link suggest ("Type # to link heading")
	promptInstructions: 'prompt-instructions',
} as const;

// Swipe of a quick switcher row: distance that runs its action, and farthest the row goes
export const SWIPE_TRIGGER_PX = 72;
export const SWIPE_MAX_PX = 104;
// Position of the row, read by styles/reskin-search.scss
export const SWIPE_OFFSET_VAR = '--notional-swipe-offset';
