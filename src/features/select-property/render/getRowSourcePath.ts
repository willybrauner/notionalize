import { ATTRS, CLASSES, SELECTORS } from '../constants';

// Path of the note of a table cell, read from its row's file link (Bases sets no path on the cell).
// Read live: a row keeps its cells when its note is renamed or when the rows are redrawn.
export function getRowSourcePath(td: HTMLElement): string {
	const row = td.closest<HTMLElement>(`.${CLASSES.basesTr}`);
	const link = row?.querySelector<HTMLElement>(`[${ATTRS.property}^="file."] ${SELECTORS.internalLinkWithHref}`);
	return link?.getAttribute(ATTRS.href) ?? '';
}
