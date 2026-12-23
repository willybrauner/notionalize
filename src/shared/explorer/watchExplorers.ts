import type { App, Component } from 'obsidian';
import { getExplorers } from './getExplorers';

/**
 * Calls `attach` once per file explorer: those already open, then the ones opened
 * or loaded later. Listen on that element, not on the document: on phones Obsidian
 * moves the sidebars to a window of their own, and the element's listeners follow it.
 */
export function watchExplorers(app: App, owner: Component, attach: (explorer: HTMLElement) => void): void {
	const attached = new WeakSet<HTMLElement>();
	const attachNew = () => {
		for (const explorer of getExplorers(app)) {
			if (attached.has(explorer)) continue;
			attached.add(explorer);
			attach(explorer);
		}
	};
	attachNew();
	owner.registerEvent(app.workspace.on('layout-change', attachNew));
}
