import { mediaDropSettings } from '../sub-settings/mediaDropSettings';
import type { SettingsSection } from '../types';

export const editorSection: SettingsSection = {
	name: 'Editor',
	subSettings: {
		'media-drop': mediaDropSettings,
	},
};
