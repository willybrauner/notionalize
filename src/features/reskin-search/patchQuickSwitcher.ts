import type { App } from 'obsidian';
import { attachRowSwipe } from './attachRowSwipe';

// Swipe of a row on the iOS list: its label, and the action it sends back
interface SwipeAction {
	label: string;
	action: { id: string };
}

interface QuickSwitcherModal {
	onOpen: (this: QuickSwitcherModal) => void;
	// iOS list of the results (Obsidian 1.16, iPhone with the native interface)
	nativeResults?: object | null;
	onNativePromptAction?: (action: { id: string }, suggestion: unknown) => boolean;
	// Called on each row once rendered in the page
	attachRowEvents?: (this: QuickSwitcherModal, suggestion: unknown, item: HTMLElement) => void;
	// `describePromptRow`: what a row shows and does
	[key: symbol]: ((this: QuickSwitcherModal, suggestion: unknown) => { leftSwipe?: SwipeAction[] }) | undefined;
}

// Quick switcher core plugin: not in the public API
type AppWithSwitcher = App & {
	internalPlugins?: { plugins?: { switcher?: { instance?: { QuickSwitcherModal?: { prototype: QuickSwitcherModal } } } } };
};

/**
 * Keeps the rows of the quick switcher in the page, where `onItem` restyles them, in
 * whatever window it opens. On iPhones, Obsidian 1.16 draws them in an iOS list: it
 * puts the icons on the right, in gray. Its swipe is added back to the rows of the page.
 * Returns the restore function.
 */
export function patchQuickSwitcher(app: AppWithSwitcher, onItem: (item: HTMLElement) => void): () => void {
	const proto = app.internalPlugins?.plugins?.switcher?.instance?.QuickSwitcherModal?.prototype;
	const attachRowEvents = proto?.attachRowEvents;
	// Before Obsidian 1.16 the rows are always in the page
	if (!proto || !attachRowEvents) return () => {};
	const describeRow = Object.getOwnPropertySymbols(proto).find(symbol => String(symbol) === 'Symbol(describePromptRow)');

	proto.attachRowEvents = function (suggestion, item) {
		attachRowEvents.call(this, suggestion, item);
		onItem(item);
		const swipe = describeRow && this[describeRow]?.(suggestion).leftSwipe?.[0];
		if (swipe) attachRowSwipe(item, swipe.label, () => this.onNativePromptAction?.(swipe.action, suggestion));
	};

	// Inherited in Obsidian 1.16: an own property only while patched
	const ownOnOpen = Object.getOwnPropertyDescriptor(proto, 'onOpen');
	const onOpen = proto.onOpen;
	proto.onOpen = function () {
		this.nativeResults = null;
		onOpen.call(this);
	};

	return () => {
		proto.attachRowEvents = attachRowEvents;
		if (ownOnOpen) Object.defineProperty(proto, 'onOpen', ownOnOpen);
		else Reflect.deleteProperty(proto, 'onOpen');
	};
}
