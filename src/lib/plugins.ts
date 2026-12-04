// Language-neutral data for the Claude plugins pages (/plugins/ and /plugins/<slug>/).
// The text for each locale lives in src/i18n/plugins.ts; the install screenshots are copies of
// docs/prints/ from each plugin's repository, so the pages never load images from GitHub.
import type { ImageMetadata } from 'astro';
import poliglotasMarketplace from '../assets/plugins/metodo-dos-poliglotas/01-marketplace.png';
import poliglotasPlugin from '../assets/plugins/metodo-dos-poliglotas/02-plugin.png';
import poliglotasShortcuts from '../assets/plugins/metodo-dos-poliglotas/07-atalhos.png';
import mentorMarketplace from '../assets/plugins/mentor-carreira-dev/01-marketplace.png';
import mentorPlugin from '../assets/plugins/mentor-carreira-dev/02-plugin.png';
import mentorShortcuts from '../assets/plugins/mentor-carreira-dev/07-atalhos.png';

export const pluginSlugs = ['metodo-dos-poliglotas', 'mentor-carreira-dev'] as const;
export type PluginSlug = (typeof pluginSlugs)[number];
export type ShotKey = 'marketplace' | 'plugin' | 'shortcuts';

export interface Plugin {
	slug: PluginSlug;
	/** GitHub owner/repo, also what the app's "Add marketplace" field takes. */
	repo: string;
	/** Plugin name, the prefix of its shortcuts (/ingles:...). */
	name: string;
	/** The two Claude Code commands, in order. */
	codeCommands: [string, string];
	/** Lucide-style 24x24 stroke path for the card and the page title. */
	icon: string;
	shots: Record<ShotKey, ImageMetadata>;
}

export const plugins: Plugin[] = [
	{
		slug: 'metodo-dos-poliglotas',
		repo: 'jg-abreu/metodo-dos-poliglotas',
		name: 'ingles',
		codeCommands: ['/plugin marketplace add jg-abreu/metodo-dos-poliglotas', '/plugin install ingles@professor-ingles'],
		icon: 'M5 8l6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6',
		shots: { marketplace: poliglotasMarketplace, plugin: poliglotasPlugin, shortcuts: poliglotasShortcuts },
	},
	{
		slug: 'mentor-carreira-dev',
		repo: 'jg-abreu/mentor-carreira-dev',
		name: 'mentor',
		codeCommands: ['/plugin marketplace add jg-abreu/mentor-carreira-dev', '/plugin install mentor@mentor-carreira'],
		icon: 'M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z',
		shots: { marketplace: mentorMarketplace, plugin: mentorPlugin, shortcuts: mentorShortcuts },
	},
];

export const repoUrl = (plugin: Plugin) => `https://github.com/${plugin.repo}`;
