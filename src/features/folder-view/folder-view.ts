import type { TFile } from 'obsidian';
import { Feature } from '../../core/Feature';
import { findFolderNote } from '../../utils/findFolderNote';
import { EXPLORER_VIEW_TYPE } from '../../shared/constants';
import { watchExplorers } from '../../shared/explorer/watchExplorers';
import { AUTO_REVEAL_FALLBACK_MS, CLASSES } from './constants';

// Clicking a folder in the file explorer opens its folder note
export class FolderViewFeature extends Feature {
	// Last folder note asked for, while the explorer's auto-reveal is off
	private revealTarget: TFile | null = null;
	private restoreAutoReveal: (() => void) | null = null;

	onload() {
		this.onLayoutReady(() => watchExplorers(this.app, this, explorer => {
			this.registerDomEvent(explorer, 'click', evt => this.handleFolderClick(evt), true);
		}));
		// Registered after the explorer's own listener, so it runs once the explorer is done
		this.registerEvent(this.app.workspace.on('file-open', file => {
			if (file && file === this.revealTarget) this.resumeAutoReveal();
		}));
		this.register(() => this.resumeAutoReveal());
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
			if (fileToOpen !== this.app.workspace.getActiveFile()) this.suspendAutoReveal(fileToOpen);
			void this.app.workspace.getLeaf(false).openFile(fileToOpen).finally(() => {
				window.setTimeout(() => {
					if (this.revealTarget === fileToOpen) this.resumeAutoReveal();
				}, AUTO_REVEAL_FALLBACK_MS);
			});
		}
	}

	// The explorer's auto-reveal (undocumented `autoRevealFile`) expands the folder of the
	// opened file, on a file-open that can come after openFile resolves
	private suspendAutoReveal(file: TFile) {
		this.revealTarget = file;
		if (this.restoreAutoReveal) return;
		const view = this.app.workspace.getLeavesOfType(EXPLORER_VIEW_TYPE)[0]?.view;
		if (!view || !('autoRevealFile' in view) || view.autoRevealFile !== true) return;
		view.autoRevealFile = false;
		this.restoreAutoReveal = () => {
			view.autoRevealFile = true;
		};
	}

	private resumeAutoReveal() {
		this.revealTarget = null;
		this.restoreAutoReveal?.();
		this.restoreAutoReveal = null;
	}
}
