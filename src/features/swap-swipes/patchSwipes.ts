import type { Workspace } from 'obsidian';
import { MAIN_AREA_SELECTOR } from './constants';

// Data of the workspace's `swipe` event (mobile only, not in the public API)
interface Swipe {
	direction: 'x' | 'y';
	// Fingers on the screen
	points: number;
	targetEl: Element;
}

// One finger becomes two and two become one, for a horizontal swipe in the main area
function swapFingers(swipe: Swipe): Swipe {
	if (swipe.direction !== 'x' || swipe.points > 2 || !swipe.targetEl.closest(MAIN_AREA_SELECTOR)) return swipe;
	return { ...swipe, points: swipe.points === 1 ? 2 : 1 };
}

/**
 * Obsidian picks what a swipe does (sidebar or history) from the number of fingers of
 * its `swipe` event: swapping it there keeps both native gestures, animation included.
 * Returns the restore function.
 */
export function patchSwipes(workspace: Workspace): () => void {
	const original = workspace.trigger.bind(workspace);
	const patched: Workspace['trigger'] = (name, ...data) => {
		if (name === 'swipe') original(name, swapFingers(data[0] as Swipe));
		else original(name, ...data);
	};
	workspace.trigger = patched;
	return () => {
		// Only if nobody patched it after us
		if (workspace.trigger === patched) workspace.trigger = original;
	};
}
