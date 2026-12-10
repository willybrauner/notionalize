import type { SettingDefinitionGroup } from 'obsidian';
import { featureDefinitions } from './featureDefinitions';
import type { SettingsSection, SettingsTabContext } from './types';

// Group of a registry section and its features, in registry order (none while it has no feature)
export function sectionGroup(section: SettingsSection, ctx: SettingsTabContext): SettingDefinitionGroup | undefined {
	const definitions = ctx.features.definitions.filter(d => d.section === section.name);
	if (definitions.length === 0) return undefined;

	return {
		type: 'group',
		heading: section.name,
		items: definitions.flatMap(definition => featureDefinitions(definition, ctx, section.subSettings[definition.id])),
	};
}
