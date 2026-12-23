import type { App } from 'obsidian';
import type { PromptRow, SwitcherSuggestion } from './types';

interface QuickSwitcherModal {
	// iOS list of the results (Obsidian 1.16, iPhone with the native interface)
	nativeResults?: { isShown: boolean } | null;
	// Called on each row once rendered in the page
	attachRowEvents?: (this: QuickSwitcherModal, suggestion: SwitcherSuggestion | null, item: HTMLElement) => void;
	// `describePromptRow`: what a row shows
	[key: symbol]: ((this: QuickSwitcherModal, suggestion: SwitcherSuggestion | null) => PromptRow) | undefined;
}

// Quick switcher core plugin: not in the public API
type AppWithSwitcher = App & {
	internalPlugins?: { plugins?: { switcher?: { instance?: { QuickSwitcherModal?: { prototype: QuickSwitcherModal } } } } };
};

interface Handlers {
	// A row rendered in the page, whatever the window the modal opens in
	onItem: (item: HTMLElement) => void;
	// A row about to be sent to the iOS list, which has no DOM to restyle
	describeNativeRow: (suggestion: SwitcherSuggestion | null, row: PromptRow) => PromptRow;
}

/** Reskins the rows of the quick switcher at their source. Returns the restore function. */
export function patchQuickSwitcher(app: AppWithSwitcher, { onItem, describeNativeRow }: Handlers): () => void {
	const proto = app.internalPlugins?.plugins?.switcher?.instance?.QuickSwitcherModal?.prototype;
	if (!proto) return () => {};
	const restores: (() => void)[] = [];

	const attachRowEvents = proto.attachRowEvents;
	if (attachRowEvents) {
		proto.attachRowEvents = function (suggestion, item) {
			attachRowEvents.call(this, suggestion, item);
			onItem(item);
		};
		restores.push(() => { proto.attachRowEvents = attachRowEvents; });
	}

	const key = Object.getOwnPropertySymbols(proto).find(symbol => String(symbol) === 'Symbol(describePromptRow)');
	const describeRow = key && proto[key];
	if (key && describeRow) {
		proto[key] = function (suggestion) {
			const row = describeRow.call(this, suggestion);
			return this.nativeResults?.isShown ? describeNativeRow(suggestion, row) : row;
		};
		restores.push(() => { proto[key] = describeRow; });
	}
	return () => restores.forEach(restore => restore());
}
