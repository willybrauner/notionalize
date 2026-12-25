# SwapSwipesFeature

**File**: `src/features/swap-swipes/swap-swipes.ts`

## Purpose
On mobile, one finger goes back and forward in the history, two fingers open the sidebars: the reverse of Obsidian.

## Behavior
- Horizontal swipe in the main area: one finger → history of the swiped tab, two fingers → sidebar
- Unchanged: vertical swipes (pull down action), swipes in an open sidebar or on its backdrop (one finger closes it), three fingers
- Nothing on desktop, where Obsidian sends no swipe. Not limited to iOS: Android has the same event

## Implementation
- Obsidian detects a swipe once, then calls `workspace.trigger('swipe', { direction, points, targetEl, … })`. The sidebars listen for `points === 1`, the history for `points === 2`.
- `patchSwipes.ts` wraps `workspace.trigger` and swaps `points` on the way: both gestures stay native (animation, haptics, page snapshots). A `workspace.on('swipe')` listener would run after Obsidian's own.
- The main area is `.mod-root .workspace-tabs`: since Obsidian 1.16 the backdrop of an open sidebar is a direct child of `.mod-root`, so `.mod-root` alone would stop one finger from closing the sidebar.
- `onunload` puts `trigger` back (e2e: `plugin.e2e.ts`).

## Limits
- Relies on Obsidian internals: the `swipe` event and its data
- Obsidian ignores the history swipe while the iOS keyboard is open, and when there is nothing to go back or forward to: one finger then does nothing
