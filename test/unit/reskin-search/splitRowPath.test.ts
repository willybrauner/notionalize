import { describe, expect, it } from 'vitest';
import { splitRowPath } from '../../../src/features/reskin-search/splitRowPath';

describe('splitRowPath', () => {
	it('moves the folder to the note and keeps the other fields', () => {
		const row = { title: 'Projects/Alpha/Notes', icon: 'x', menuKey: 'file:a' };
		expect(splitRowPath(row)).toMatchObject({ title: 'Notes', note: 'Projects/Alpha', icon: 'x', menuKey: 'file:a' });
	});

	it('keeps each highlight on the part it belongs to, split when it covers the slash', () => {
		expect(splitRowPath({ title: 'ab/cd', matches: [[0, 1], [3, 5]] })).toMatchObject({ matches: [[0, 2]], noteMatches: [[0, 1]] });
		expect(splitRowPath({ title: 'ab/cd', matches: [[1, 4]] })).toMatchObject({ matches: [[0, 1]], noteMatches: [[1, 2]] });
	});

	it('leaves a file at the root of the vault as it is', () => {
		const row = { title: 'Home', matches: null };
		expect(splitRowPath(row)).toBe(row);
	});
});
