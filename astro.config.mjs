// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SHOW_BLOG, SHOW_PLUGINS } from './src/lib/flags.ts';

const site = 'https://joaoabreu.dev';
// Lists that became sections of the home page; their old addresses only redirect.
const movedToHome = ['projects', 'plugins', 'blog'].flatMap((name) => [`${site}/en/${name}/`, `${site}/pt/${name}/`]);

// https://astro.build/config
export default defineConfig({
	site,
	vite: {
		server: {
			proxy: {
				'/api': 'http://localhost:8080',
			},
		},
	},
	security: {
		csp: {
			directives: [
				"default-src 'self'",
				"base-uri 'none'",
				"object-src 'none'",
				"form-action 'none'",
				"img-src 'self' https://avatars.githubusercontent.com https://media2.dev.to https://books.google.com",
				"font-src 'self'",
				"connect-src 'self' https://api.github.com https://github-contributions-api.jogruber.de",
			],
			// Reveal delays and a few per-item values are set with inline style attributes.
			styleDirective: {
				resources: ["'self'", { resource: "'unsafe-inline'", kind: 'attribute' }],
			},
		},
	},
	i18n: {
		defaultLocale: 'en',
		locales: ['en', 'pt'],
		routing: {
			// Every page lives under /en/ or /pt/, and / always goes to /en/ (English is the default for
			// everyone; no browser-language detection). nginx should answer / with a 301 to /en/;
			// src/pages/index.astro is the static fallback.
			prefixDefaultLocale: true,
		},
	},
	integrations: [
		sitemap({
			// Each URL lists its other-language version as an hreflang alternate.
			i18n: { defaultLocale: 'en', locales: { en: 'en-US', pt: 'pt-BR' } },
			// The root, /links and the old lists only redirect, and the 404 page is not content.
			// While the plugins are off the site, their pages only redirect too.
			filter: (page) => page !== `${site}/` && page !== `${site}/links/` && !page.includes('/404') && !movedToHome.includes(page) && (SHOW_PLUGINS || !page.includes('/plugins/')) && (SHOW_BLOG || !page.includes('/blog/')),
		}),
	],
});
