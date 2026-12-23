// Start and end of a highlighted part
export type Match = [number, number];

/** What a quick switcher row shows, as Obsidian describes it (page and iOS list). */
export interface PromptRow {
	title: string;
	matches?: Match[] | null;
	note?: string;
	noteMatches?: Match[] | null;
	icon?: string;
}

/** Value of a quick switcher row: `file` for a note and its aliases. */
export interface SwitcherSuggestion {
	type?: string;
	file?: { path: string };
}
