import { DEFAULT_WEBP_QUALITY } from '../features/media-drop/constants';

export interface NotionalSettings {
	convertImagesToWebp: boolean;
	webpQuality: number;
	// Website icons fetched from Google's favicon service (a network call per domain)
	googleFavicons: boolean;
	// On/off per feature id; a missing id uses the feature's default
	features: Record<string, boolean>;
}

export const DEFAULT_SETTINGS: NotionalSettings = {
	convertImagesToWebp: true,
	webpQuality: DEFAULT_WEBP_QUALITY,
	googleFavicons: false,
	features: {},
};
