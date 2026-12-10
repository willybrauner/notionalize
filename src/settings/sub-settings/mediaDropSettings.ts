import type { SettingDefinitionRender } from 'obsidian';
import { DEFAULT_WEBP_QUALITY } from '../../features/media-drop/constants';
import type { SettingsTabContext } from '../types';

// WebP conversion and its quality (shown while the conversion is on)
export function mediaDropSettings(ctx: SettingsTabContext): SettingDefinitionRender[] {
	const { settings } = ctx;
	const convert = {
		name: 'Convert images to WebP',
		desc: 'Converts PNG and JPG images dropped or pasted into notes to WebP.',
	};
	const quality = {
		name: 'WebP quality',
		desc: 'Quality of the converted images, from 1 to 100.',
	};

	return [
		{
			...convert,
			render: setting => {
				setting
					.setName(convert.name)
					.setDesc(convert.desc)
					.addToggle(toggle => toggle
						.setValue(settings.convertImagesToWebp)
						.onChange(async value => {
							settings.convertImagesToWebp = value;
							await ctx.save();
							ctx.refresh();
						}));
			},
		},
		{
			...quality,
			visible: () => settings.convertImagesToWebp,
			render: setting => {
				setting
					.setName(quality.name)
					.setDesc(quality.desc)
					.addText(text => text
						.setPlaceholder(String(DEFAULT_WEBP_QUALITY))
						.setValue(String(settings.webpQuality))
						.onChange(async value => {
							const parsed = Number(value);
							settings.webpQuality = Number.isFinite(parsed) && parsed >= 1 && parsed <= 100
								? Math.round(parsed)
								: DEFAULT_WEBP_QUALITY;
							await ctx.save();
						}));
			},
		},
	];
}
