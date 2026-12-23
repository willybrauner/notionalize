import { addIcon } from 'obsidian';
import { defaultIconForPath } from '../icons/constants';
import { getIconSvg } from '../icons/packs/getIconSvg';

// Emoji and favicons can't be drawn in one color: the default icon of the file instead
const NOT_A_GLYPH = /^(emoji|favicon):/;

/** Obsidian icon id of a note's icon, for the native lists: they only take registered icons. */
export function getNativeIconId(icon: string, path: string): string {
	const name = NOT_A_GLYPH.test(icon) ? defaultIconForPath(path) : icon;
	const svg = getIconSvg(name);
	// A Lucide id
	if (!svg) return name;
	const id = `notionalize-${name}`;
	addIcon(id, svg);
	return id;
}
