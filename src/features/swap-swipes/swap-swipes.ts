import { Feature } from '../../core/Feature';
import { patchSwipes } from './patchSwipes';

// On mobile, one finger goes back and forward, two fingers open the sidebars.
export class SwapSwipesFeature extends Feature {
	onload() {
		this.register(patchSwipes(this.app.workspace));
	}
}
