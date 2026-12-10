import { App, Plugin, PluginSettingTab } from 'obsidian';
import type { SettingDefinitionItem } from 'obsidian';
import type { FeatureManager } from '../core/FeatureManager';
import { SETTINGS_SECTIONS } from './constants';
import type { NotionalSettings } from './NotionalSettings';
import { sectionGroup } from './sectionGroup';
import type { SettingsTabContext } from './types';

/** Settings → Notionalize: every feature of the registry, grouped by section. */
export class NotionalSettingTab extends PluginSettingTab {
	private readonly ctx: SettingsTabContext;

	constructor(app: App, plugin: Plugin, settings: NotionalSettings, save: () => Promise<void>, features: FeatureManager) {
		super(app, plugin);
		this.ctx = { app, settings, save, features, refresh: () => this.update() };
	}

	getSettingDefinitions(): SettingDefinitionItem[] {
		return SETTINGS_SECTIONS.flatMap(section => sectionGroup(section, this.ctx) ?? []);
	}
}
