// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import type { Workspace } from 'obsidian';
import { patchSwipes } from '../../../src/features/swap-swipes/patchSwipes';

// Records what reaches Obsidian's own handlers
function fakeWorkspace() {
	const received: unknown[][] = [];
	const workspace: Partial<Workspace> = { trigger: (...args) => { received.push(args); } };
	return { workspace: workspace as Workspace, received };
}

// Nested divs, one per class: returns the innermost
function nest(...classes: string[]): Element {
	return classes.reduce<Element>((parent, cls) => {
		const child = document.createElement('div');
		child.className = cls;
		return parent.appendChild(child);
	}, document.createElement('div'));
}

const note = nest('mod-root', 'workspace-tabs', 'workspace-leaf');
const backdrop = nest('mod-root', 'workspace-drawer-backdrop');
const sidebar = nest('workspace-drawer', 'workspace-tabs', 'workspace-leaf');

describe('patchSwipes', () => {
	it.each([
		['one finger becomes two', note, 'x', 1, 2],
		['two fingers become one', note, 'x', 2, 1],
		['three fingers are left alone', note, 'x', 3, 3],
		['a vertical swipe is left alone', note, 'y', 1, 1],
		['a swipe on the backdrop still closes the sidebar', backdrop, 'x', 1, 1],
		['a swipe in a sidebar still closes it', sidebar, 'x', 1, 1],
	])('%s', (_name, targetEl, direction, points, expected) => {
		const { workspace, received } = fakeWorkspace();
		patchSwipes(workspace);
		workspace.trigger('swipe', { direction, points, targetEl });
		expect(received).toEqual([['swipe', { direction, points: expected, targetEl }]]);
	});

	it('passes the other events through', () => {
		const { workspace, received } = fakeWorkspace();
		patchSwipes(workspace);
		workspace.trigger('file-menu', 1, 2);
		expect(received).toEqual([['file-menu', 1, 2]]);
	});

	it('swaps nothing once restored', () => {
		const { workspace, received } = fakeWorkspace();
		patchSwipes(workspace)();
		const swipe = { direction: 'x', points: 1, targetEl: note };
		workspace.trigger('swipe', swipe);
		expect(received).toEqual([['swipe', swipe]]);
	});
});
