import type { SettingDefinitionRender } from 'obsidian';
import type { SettingsTabContext } from '../types';

// Website icons: off by default, every domain shown is sent to Google
export function iconsSettings(ctx: SettingsTabContext): SettingDefinitionRender[] {
	const name = 'Website icons';
	const desc = 'Shows the site icon of external links and of notes with a URL property. Each domain is sent to Google\'s favicon service to fetch its icon.';
	return [{
		name,
		desc,
		render: setting => {
			setting
				.setName(name)
				.setDesc(desc)
				.addToggle(toggle => toggle
					.setValue(ctx.settings.googleFavicons)
					.onChange(async value => {
						ctx.settings.googleFavicons = value;
						await ctx.save();
						// Icons are resolved on render: render them all again
						ctx.features.restart('icons');
					}));
		},
	}];
}
