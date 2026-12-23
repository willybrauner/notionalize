import type { Match, PromptRow } from './types';

/** Row titled with a path → file name as the title, folder as the note, highlights following. */
export function splitRowPath(row: PromptRow): PromptRow {
	const slash = row.title.lastIndexOf('/');
	if (slash < 0) return row;
	const start = slash + 1;
	const matches = row.matches ?? [];
	return {
		...row,
		title: row.title.slice(start),
		matches: matches.filter(([, to]) => to > start).map(([from, to]): Match => [Math.max(from - start, 0), to - start]),
		note: row.title.slice(0, slash),
		noteMatches: matches.filter(([from]) => from < slash).map(([from, to]): Match => [from, Math.min(to, slash)]),
	};
}
