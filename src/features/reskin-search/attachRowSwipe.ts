import { setIcon } from 'obsidian';
import { DRAG_THRESHOLD } from '../../shared/constants';
import { CLASSES, SWIPE_MAX_PX, SWIPE_OFFSET_VAR, SWIPE_TRIGGER_PX } from './constants';

/**
 * Swipe to the left on a row, like on the iOS list: `label` shows behind it, and
 * `onSwipe` runs when the finger lifts far enough. Touch only. The listeners go
 * with the row, rebuilt on every keystroke.
 */
export function attachRowSwipe(row: HTMLElement, label: string, onSwipe: () => void): void {
	let start: PointerEvent | null = null;
	let swiping = false;
	let hint: HTMLElement | null = null;

	const showHint = () => {
		if (hint) return;
		hint = row.createDiv({ cls: CLASSES.swipeHint });
		setIcon(hint.createSpan(), 'lucide-layout-list');
		hint.createSpan({ text: label });
	};
	const move = (offset: number) => {
		row.setCssProps({ [SWIPE_OFFSET_VAR]: `${Math.max(offset, -SWIPE_MAX_PX)}px` });
		row.toggleClass(CLASSES.swipeReady, offset <= -SWIPE_TRIGGER_PX);
	};
	const stop = () => {
		start = null;
		row.removeClass(CLASSES.swiping);
		move(0);
	};

	row.addClass(CLASSES.swipeable);
	row.addEventListener('pointerdown', evt => {
		swiping = false;
		start = evt.pointerType === 'touch' && evt.isPrimary ? evt : null;
	});
	row.addEventListener('pointermove', evt => {
		if (!start) return;
		const x = evt.clientX - start.clientX;
		const y = evt.clientY - start.clientY;
		if (!swiping) {
			if (Math.hypot(x, y) <= DRAG_THRESHOLD) return;
			// A scroll, or a swipe to the right
			if (x > -Math.abs(y)) {
				start = null;
				return;
			}
			swiping = true;
			row.addClass(CLASSES.swiping);
			showHint();
		}
		move(Math.min(x, 0));
	});
	row.addEventListener('pointerup', evt => {
		const done = swiping && start !== null && evt.clientX - start.clientX <= -SWIPE_TRIGGER_PX;
		stop();
		if (done) onSwipe();
	});
	row.addEventListener('pointercancel', stop);
	// The click that can follow a swipe must not open the note
	row.addEventListener('click', evt => {
		if (!swiping) return;
		evt.preventDefault();
		evt.stopPropagation();
	}, true);
}
