import { Notice } from 'obsidian';
import type { SettingDefinition, SettingDefinitionRender } from 'obsidian';
import type { FeatureDefinition } from '../core/types';
import { SETTINGS_CLASSES } from './constants';
import type { SettingsTabContext, SubSettings } from './types';

// One feature: toggle, description, Learn more, Desktop only badge, then its sub-settings while it is on
export function featureDefinitions(
	definition: FeatureDefinition,
	ctx: SettingsTabContext,
	subSettings?: SubSettings,
): SettingDefinition[] {
	const { features } = ctx;
	const { id } = definition;
	const shown = () => features.isEnabled(id) && features.isAvailable(id);

	const feature: SettingDefinitionRender = {
		id,
		name: definition.name,
		desc: definition.description,
		render: setting => {
			const enabled = features.isEnabled(id);
			const dependents = features.dependentsOf(id).map(dependent => nameOf(ctx, dependent));
			setting
				.setName(definition.name)
				.setDesc(description(definition, enabled ? dependents : []))
				.addToggle(toggle => toggle
					.setValue(enabled)
					.setDisabled(!features.isAvailable(id))
					.onChange(async value => {
						if (value) {
							await features.enable(id);
						} else {
							const stopped = await features.disable(id);
							if (stopped.length > 0) new Notice(`Also stopped: ${stopped.map(dependent => nameOf(ctx, dependent)).join(', ')}.`);
						}
						ctx.refresh();
					}));
			setting.settingEl.addClass(SETTINGS_CLASSES.feature);
			setting.settingEl.dataset.feature = id;
			if (definition.desktopOnly) setting.nameEl.createSpan({ cls: SETTINGS_CLASSES.badge, text: 'Desktop only' });
		},
	};

	const subItems = (subSettings?.(ctx) ?? []).map(item => subSetting(item, shown));
	return [feature, ...subItems];
}

// A sub-setting: indented under its feature, hidden while the feature is off
function subSetting(item: SettingDefinitionRender, featureShown: () => boolean): SettingDefinitionRender {
	const { visible } = item;
	return {
		...item,
		visible: () => featureShown() && (typeof visible === 'function' ? visible() : visible ?? true),
		render: (setting, group) => {
			setting.settingEl.addClass(SETTINGS_CLASSES.subSettings);
			return item.render(setting, group);
		},
	};
}

// Description, Learn more link, and the dependents that turning it off would stop
function description(definition: FeatureDefinition, dependents: string[]): DocumentFragment {
	const fragment = createFragment();
	fragment.appendText(`${definition.description} `);
	fragment.createEl('a', { text: 'Learn more', href: definition.docsUrl, cls: SETTINGS_CLASSES.learnMore });
	if (dependents.length > 0) {
		fragment.createDiv({ cls: SETTINGS_CLASSES.warning, text: `Turning it off also stops: ${dependents.join(', ')}.` });
	}
	return fragment;
}

function nameOf(ctx: SettingsTabContext, id: string): string {
	return ctx.features.definitions.find(d => d.id === id)?.name ?? id;
}
