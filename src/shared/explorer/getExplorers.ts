import type { App } from 'obsidian';
import { EXPLORER_VIEW_TYPE } from '../constants';

/** Element of each open file explorer, whatever the window it is in. */
export function getExplorers(app: App): HTMLElement[] {
	return app.workspace.getLeavesOfType(EXPLORER_VIEW_TYPE).map(leaf => leaf.view.containerEl);
}
