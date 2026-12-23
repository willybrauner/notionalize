import { describe, expect, it } from 'vitest';
import { useObsidian } from '../harness/useObsidian';
import { createFile, openFile, readFile } from '../harness/workspace';

describe('editor and navigation', () => {
	const { page } = useObsidian();

	it('prettier: Cmd+S formats the markdown of the note', async () => {
		await createFile(page(), 'Format me.md', '*   one\n*   two\n\n\n\n# Title   \n');
		await openFile(page(), 'Format me.md');
		await page().evaluate(() => app.workspace.activeEditor.editor.focus());
		await page().press('s', ['Meta']);
		const content = await page().waitFor(async () => {
			const text = await app.vault.adapter.read('Format me.md') as string;
			return text.startsWith('- one') ? text : null;
		});
		expect(content).toBe('- one\n- two\n\n# Title\n');
	});

	it('reskin-search: quick switcher suggestions show the name with the folder below', async () => {
		await page().evaluate(() => app.commands.executeCommandById('switcher:open'));
		await page().waitFor(() => document.activeElement?.classList.contains('prompt-input'));
		await page().type('Alpha');
		const item = await page().waitFor(() => {
			const el = document.querySelector('.prompt .notional-suggestion-item');
			const folder = el?.querySelector('.notional-suggestion-path')?.textContent?.trim();
			if (!el || !folder) return null;
			return {
				folder,
				title: el.querySelector('.suggestion-title')?.textContent,
				icons: el.querySelectorAll('.suggestion-title .notional-icon-suggestion svg, .suggestion-flair svg').length,
				// Rows handed to iOS on an iPhone with the native interface (Obsidian 1.16)
				iosList: !!app.internalPlugins.plugins.switcher.instance.activeModal.nativeResults,
			};
		});
		expect(item).toEqual({ folder: 'Projects/Alpha', title: 'Alpha', icons: 1, iosList: false });
		await page().press('Escape');
	});

	it('reskin-search: a touch swipe to the left on a quick switcher row searches its file menu, a long press opens it', async () => {
		await page().evaluate(() => app.commands.executeCommandById('switcher:open'));
		await page().waitFor(() => document.activeElement?.classList.contains('prompt-input'));
		await page().type('Alpha');
		await page().waitFor(() => !!document.querySelector('.prompt .notional-suggestion-swipeable'));
		// Drags the first row by x, y; returns whether the switcher gave way to the menu of the file
		const swipe = (x: number, y: number) => page().evaluate((dx: number, dy: number) => {
			const row = document.querySelector('.prompt .notional-suggestion-swipeable')!;
			const send = (type: string, ratio: number) => row.dispatchEvent(new PointerEvent(type, {
				bubbles: true, isPrimary: true, pointerType: 'touch', clientX: 200 + dx * ratio, clientY: 200 + dy * ratio,
			}));
			send('pointerdown', 0);
			send('pointermove', 0.5);
			send('pointermove', 1);
			send('pointerup', 1);
			return document.querySelector('.prompt-header-label')?.textContent ?? null;
		}, x, y);

		expect(await swipe(-40, 0)).toBe(null);
		expect(await swipe(-90, 200)).toBe(null);
		expect(await swipe(100, 0)).toBe(null);
		// What Obsidian sends on a long press
		await page().evaluate(() => document.querySelector('.prompt .notional-suggestion-swipeable')!
			.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 200, clientY: 200 })));
		await page().waitFor(() => !!document.querySelector('.menu .menu-item'));
		await page().press('Escape');
		await page().waitFor(() => !document.querySelector('.menu'));

		expect(await swipe(-90, 10)).toBe('Alpha');
		await page().press('Escape');
	});

	it('icons: the header button opens the picker and the chosen icon is saved', async () => {
		await openFile(page(), 'Home.md');
		// The button shows when the title is hovered, then stays while over its area
		await page().hover('.workspace-leaf.mod-active .inline-title');
		await page().click('.workspace-leaf.mod-active .notional-add-icon-btn');
		await page().waitFor(() => !!document.querySelector('.notional-icon-picker .notional-icon-option'));
		const chosen = await page().evaluate(() => {
			const option = document.querySelector<HTMLElement>('.notional-icon-picker .notional-icon-option');
			return option?.getAttribute('aria-label') ?? option?.dataset.icon ?? option?.title ?? '';
		});
		await page().click('.notional-icon-picker .notional-icon-option');
		// Picking an icon opens its color palette: the color confirms the choice
		await page().click('.notional-color-popover .notional-color-option');
		const saved = await page().waitFor(async () => {
			const data = JSON.parse(await app.vault.adapter.read('.obsidian/plugins/notionalize/data.json') as string) as { icons?: Record<string, { icon: string }> };
			return data.icons?.['Home.md'] ?? null;
		});
		expect(saved.icon).toBeTruthy();
		expect(typeof chosen).toBe('string');
		await page().waitFor(() => !!document.querySelector('.workspace-leaf.mod-active .notional-icon-header'));
	});

	it('title-mention: "@" in the inline title links another note', async () => {
		await createFile(page(), 'Notes on.md', '');
		await openFile(page(), 'Notes on.md');
		// The "@" suggest is attached to the title on the feature's debounced render
		// pass (no DOM marker): leave it time, as a user would before typing
		await new Promise(resolve => setTimeout(resolve, 300));
		await page().evaluate(() => {
			const title = document.querySelector<HTMLElement>('.workspace-leaf.mod-active .inline-title');
			title?.focus();
			const range = document.createRange();
			range.selectNodeContents(title as HTMLElement);
			range.collapse(false);
			getSelection()?.removeAllRanges();
			getSelection()?.addRange(range);
		});
		await page().type(' @Alph');
		await page().waitFor(() => Array.from(document.querySelectorAll('.suggestion-container .suggestion-item'))
			.some(s => s.textContent?.includes('Alpha')));
		await page().press('Enter');
		await page().waitFor(() => !!app.vault.getAbstractFileByPath('Notes on @Alpha.md'));
		await page().waitFor(() => {
			const mentions = app.metadataCache.getCache('Notes on @Alpha.md')?.frontmatter?.mentions as string[] | undefined;
			return mentions?.includes('[[Alpha]]');
		});
		expect(await readFile(page(), 'Notes on @Alpha.md')).toContain('mentions:');
	});
});
