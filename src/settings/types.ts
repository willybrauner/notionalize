import type { App, SettingDefinitionRender } from 'obsidian';
import type { FeatureManager } from '../core/FeatureManager';
import type { FeatureSection } from '../core/types';
import type { NotionalSettings } from './NotionalSettings';

/** What every part of the settings tab receives. */
export interface SettingsTabContext {
	app: App;
	// Live settings: edit in place, then save()
	settings: NotionalSettings;
	save(): Promise<void>;
	features: FeatureManager;
	// Builds the tab again: a toggle shows or hides sub-settings and warnings
	refresh(): void;
}

/** Settings of a feature, shown under its toggle while it is on. */
export type SubSettings = (ctx: SettingsTabContext) => SettingDefinitionRender[];

/** One group of the tab: the features of a registry section, and their sub-settings. */
export interface SettingsSection {
	name: FeatureSection;
	subSettings: Partial<Record<string, SubSettings>>;
}
