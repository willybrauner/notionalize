import { iconsSettings } from '../sub-settings/iconsSettings';
import type { SettingsSection } from '../types';

export const iconsSection: SettingsSection = {
	name: 'Icons',
	subSettings: { icons: iconsSettings },
};
