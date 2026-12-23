import { describe, expect, it } from 'vitest';
import { rememberFrontmostApp } from '../harness/rememberFrontmostApp';
import { useObsidian } from '../harness/useObsidian';
import { createFile, setColor, setFeature } from '../harness/workspace';

// Popout windows. Run last (see vitest.e2e.config.ts): opening one brings the
// test window to the front, where the real pointer can disturb the specs after it.
describe('popout windows', () => {
	const { page } = useObsidian();

	it('tag-colors: colors the tags of a popout window and opens the palette there; off, they are uncolored', async () => {
		await createFile(page(), 'Popout tag.md', '#popped\n');
		await setColor(page(), 'popped', 'green');
		// Electron brings Obsidian to the front with the popout: put your app back
		const restoreFocus = rememberFrontmostApp();
		await page().evaluate(() => app.workspace.openPopoutLeaf()
			.setViewState({ type: 'markdown', state: { file: 'Popout tag.md', mode: 'preview' }, active: true }));
		restoreFocus();
		const coloredInPopout = () => {
			let count = 0;
			app.workspace.iterateAllLeaves((leaf: { view: { containerEl: HTMLElement } }) => {
				const doc = leaf.view.containerEl.ownerDocument;
				if (doc !== document) count += doc.querySelectorAll('a.tag[data-notion-color="green"]').length;
			});
			return count;
		};
		// The feature's body class, which scopes its styles, in the popout window too
		const popoutBodyClass = () => app.workspace.getLeavesOfType('markdown')
			.map((leaf: { view: { containerEl: HTMLElement } }) => leaf.view.containerEl.ownerDocument)
			.some((doc: Document) => doc !== document && doc.body.classList.contains('notional-feature-tag-colors'));

		try {
			await page().waitFor(coloredInPopout);
			expect(await page().evaluate(popoutBodyClass)).toBe(true);

			// Right-click on the tag, "Change color": the palette opens in the popout
			const palette = await page().evaluate(() => {
				const popout = app.workspace.getLeavesOfType('markdown')
					.map((leaf: { view: { containerEl: HTMLElement } }) => leaf.view.containerEl.ownerDocument)
					.find((doc: Document) => doc !== document) as Document;
				const tag = popout.querySelector<HTMLElement>('a.tag')!;
				const rect = tag.getBoundingClientRect();
				// Created by the popout window, like a real right-click there
				const win = popout.defaultView as Window & typeof globalThis;
				tag.dispatchEvent(new win.MouseEvent('contextmenu', { bubbles: true, cancelable: true, view: win, clientX: rect.left + 2, clientY: rect.top + 2 }));
				popout.querySelector<HTMLElement>('.menu .menu-item')?.click();
				const where = { popout: !!popout.querySelector('.notional-color-palette-popup'), main: !!document.querySelector('.notional-color-palette-popup') };
				popout.body.dispatchEvent(new win.PointerEvent('pointerdown', { bubbles: true }));
				return where;
			});
			expect(palette).toEqual({ popout: true, main: false });

			await setFeature(page(), 'tag-colors', false);
			expect(await page().evaluate(coloredInPopout)).toBe(0);
			expect(await page().evaluate(popoutBodyClass)).toBe(false);

			await setFeature(page(), 'tag-colors', true);
			expect(await page().evaluate(coloredInPopout)).toBe(1);
			expect(await page().evaluate(popoutBodyClass)).toBe(true);
		} finally {
			await page().evaluate(() => app.workspace.iterateAllLeaves((leaf: { view: { containerEl: HTMLElement }; detach(): void }) => {
				if (leaf.view.containerEl.ownerDocument !== document) leaf.detach();
			}));
			await page().waitFor(() => (app.workspace as unknown as { floatingSplit: { children: unknown[] } }).floatingSplit.children.length === 0);
			restoreFocus();
			await setColor(page(), 'popped', null);
			await page().evaluate(() => app.vault.delete(app.vault.getAbstractFileByPath('Popout tag.md')));
		}
	});

	// On a phone, Obsidian 1.16 moves each sidebar to a window of its own, without a
	// window-open event. Same move here, to a popout, while the main window stays active.
	it('icons, folder-view: keep working in a file explorer moved to another window', async () => {
		await page().evaluate(() => app.commands.executeCommandById('file-explorer:open'));
		await page().waitFor(() => !!document.querySelector('.nav-folder-title[data-path="Projects"]'));
		const restoreFocus = rememberFrontmostApp();
		await page().evaluate(() => { app.workspace.openPopoutLeaf(); });
		restoreFocus();
		const explorerHas = (selector: string) =>
			!!app.workspace.getLeavesOfType('file-explorer')[0].view.containerEl.querySelector(selector);

		try {
			await page().waitFor(() => (app.workspace.floatingSplit.children as unknown[]).length === 1);
			await page().evaluate(() => {
				const popout = app.workspace.floatingSplit.children[0].win as Window;
				popout.document.body.appendChild(app.workspace.leftSplit.containerEl);
				Object.assign(window, { activeWindow: window, activeDocument: document });
			});

			// Off then on in the other window, like a plugin loading after the move
			await setFeature(page(), 'icons', false);
			expect(await page().evaluate(explorerHas, '.notional-icon-nav')).toBe(false);
			await setFeature(page(), 'icons', true);
			await page().waitFor(explorerHas, '.nav-folder-title[data-path="Projects"] > .notional-icon-nav');
			// A row added after the move
			await createFile(page(), 'Moved explorer.md');
			await page().waitFor(explorerHas, '.nav-file-title[data-path="Moved explorer.md"] > .notional-icon-nav');
			// An icon pack replacing the glyph of an empty note
			await page().evaluate(() => {
				const remove = app.plugins.plugins.notionalize.registerIconPack({ svgs: { 'file-empty': '<svg xmlns="http://www.w3.org/2000/svg" class="e2e-pack"/>' } });
				Object.assign(window, { removeE2ePack: remove });
			});
			await page().waitFor(explorerHas, '.nav-file-title[data-path="Moved explorer.md"] .e2e-pack');
			await page().evaluate(() => (window as unknown as { removeE2ePack(): void }).removeE2ePack());
			await page().waitFor((selector: string) =>
				!app.workspace.getLeavesOfType('file-explorer')[0].view.containerEl.querySelector(selector), '.e2e-pack');

			await setFeature(page(), 'folder-view', false);
			await setFeature(page(), 'folder-view', true);
			await page().evaluate(() => {
				const { view } = app.workspace.getLeavesOfType('file-explorer')[0];
				view.fileItems.Projects.setCollapsed(true);
				view.containerEl.querySelector('.nav-folder-title[data-path="Projects"]').click();
			});
			await page().waitFor(() => app.workspace.getActiveFile()?.path === 'Projects/Projects.md');
			expect(await page().evaluate(() =>
				app.workspace.getLeavesOfType('file-explorer')[0].view.fileItems.Projects.collapsed as boolean)).toBe(true);
		} finally {
			await page().evaluate(async () => {
				app.workspace.leftRibbon.containerEl.after(app.workspace.leftSplit.containerEl);
				app.workspace.iterateAllLeaves((leaf: { view: { containerEl: HTMLElement }; detach(): void }) => {
					if (leaf.view.containerEl.ownerDocument !== document) leaf.detach();
				});
				const file = app.vault.getAbstractFileByPath('Moved explorer.md');
				if (file) await app.vault.delete(file);
			});
			await page().waitFor(() => (app.workspace.floatingSplit.children as unknown[]).length === 0);
			restoreFocus();
		}
	});

	// A phone's sidebar has its own document: the quick switcher opened over it lives there
	it('reskin-search: reskins the quick switcher opened in another window, with its rows in the page', async () => {
		const restoreFocus = rememberFrontmostApp();
		await page().evaluate(() => { app.workspace.openPopoutLeaf(); });
		restoreFocus();
		try {
			await page().waitFor(() => (app.workspace.floatingSplit.children as unknown[]).length === 1);
			const opened = await page().evaluate(() => {
				const popout = app.workspace.floatingSplit.children[0].win as Window;
				Object.assign(window, { activeWindow: popout, activeDocument: popout.document });
				app.commands.executeCommandById('switcher:open');
				const modal = app.internalPlugins.plugins.switcher.instance.activeModal;
				modal.inputEl.value = 'Alpha';
				modal.onInput();
				return {
					inPopout: modal.modalEl.ownerDocument === popout.document,
					// False: iOS doesn't draw the rows (Obsidian 1.16, private)
					nativeRows: modal.drawsSharedRows?.() ?? false,
				};
			});
			expect(opened).toEqual({ inPopout: true, nativeRows: false });
			const folder = await page().waitFor(() =>
				app.internalPlugins.plugins.switcher.instance.activeModal?.modalEl
					.querySelector('.notional-suggestion-item:has(.notional-icon-suggestion) .notional-suggestion-path')?.textContent as string);
			expect(folder).toContain('Projects/Alpha');
		} finally {
			await page().evaluate(() => {
				app.internalPlugins.plugins.switcher.instance.activeModal?.close();
				Object.assign(window, { activeWindow: window, activeDocument: document });
				app.workspace.iterateAllLeaves((leaf: { view: { containerEl: HTMLElement }; detach(): void }) => {
					if (leaf.view.containerEl.ownerDocument !== document) leaf.detach();
				});
			});
			await page().waitFor(() => (app.workspace.floatingSplit.children as unknown[]).length === 0);
			restoreFocus();
		}
	});
});
