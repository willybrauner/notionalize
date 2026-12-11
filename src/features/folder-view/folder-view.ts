import type { TFile } from 'obsidian';
import { Feature } from '../../core/Feature';
import { findFolderNote } from '../../utils/findFolderNote';
import { CLASSES } from './constants';

// Clicking a folder in the file explorer opens its folder note
export class FolderViewFeature extends Feature {
	onload() {
		this.registerDomEvent(activeDocument, 'click', (evt: MouseEvent) => {
			this.handleFolderClick(evt);
		}, true);
	}

	private handleFolderClick(evt: MouseEvent) {
		const target = evt.target as HTMLElement;

		// Let chevron clicks pass through to Obsidian's collapse handler
		if (target.closest(`.${CLASSES.collapseIcon}`)) return;

		const folderEl = target.closest(`.${CLASSES.navFolderTitle}`) as HTMLElement;
		if (!folderEl) return;

		const folderPath = folderEl.getAttribute('data-path');
		if (!folderPath) return;

		// Always stop propagation to prevent the wrapper from toggling collapse
		evt.stopPropagation();

		const fileToOpen = findFolderNote(this.app, folderPath);

		if (fileToOpen) {
			if (this.isCollapsed(folderEl)) this.keepCollapsedOnOpen(folderEl, fileToOpen);
			void this.app.workspace.getLeaf(false).openFile(fileToOpen);
		}
	}

	private isCollapsed(folderEl: HTMLElement): boolean {
		return !!folderEl.querySelector(`.${CLASSES.collapseIcon}.${CLASSES.isCollapsed}`);
	}

	// The explorer's auto-reveal expands the folder on file-open: fold it back right after
	private keepCollapsedOnOpen(folderEl: HTMLElement, file: TFile) {
		const ref = this.app.workspace.on('file-open', opened => {
			this.app.workspace.offref(ref);
			if (opened !== file || this.isCollapsed(folderEl)) return;
			folderEl.querySelector<HTMLElement>(`.${CLASSES.collapseIcon}`)?.click();
		});
		this.registerEvent(ref);
	}

}
