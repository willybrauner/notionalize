import type { App } from 'obsidian';

interface QuickSwitcherModal {
	renderSuggestion: (this: QuickSwitcherModal, suggestion: unknown, item: HTMLElement) => void;
	onOpen: (this: QuickSwitcherModal) => void;
}

// Quick switcher core plugin: not in the public API
type AppWithSwitcher = App & {
	internalPlugins?: { plugins?: { switcher?: { instance?: { QuickSwitcherModal?: { prototype: QuickSwitcherModal } } } } };
};

/**
 * Calls `onItem` on each row the quick switcher renders, whatever the window it opens in.
 * On iPhones, Obsidian 1.16 draws the rows itself (native list, no DOM to restyle) unless
 * the modal has its own `renderSuggestion`: setting one brings the rows back in the page.
 * Returns the restore function.
 */
export function patchQuickSwitcher(app: AppWithSwitcher, onItem: (item: HTMLElement) => void): () => void {
	const proto = app.internalPlugins?.plugins?.switcher?.instance?.QuickSwitcherModal?.prototype;
	if (!proto) return () => {};
	const original = Object.getOwnPropertyDescriptor(proto, 'onOpen');
	const openModal = proto.onOpen;
	// The same modal can open again (back from its file menu)
	const wrapped = new WeakSet<QuickSwitcherModal>();

	const patched = function (this: QuickSwitcherModal): void {
		if (!wrapped.has(this)) {
			wrapped.add(this);
			const render = this.renderSuggestion;
			this.renderSuggestion = function (this: QuickSwitcherModal, suggestion, item) {
				render.call(this, suggestion, item);
				onItem(item);
			};
		}
		openModal.call(this);
	};
	proto.onOpen = patched;
	return () => {
		// Only if nobody patched it after us
		if (proto.onOpen !== patched) return;
		if (original) Object.defineProperty(proto, 'onOpen', original);
		else Reflect.deleteProperty(proto, 'onOpen');
	};
}
