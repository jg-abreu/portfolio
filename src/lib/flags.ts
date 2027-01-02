// Parts of the site that can be taken off without deleting their code.
// astro.config.mjs and the build test read this file too, so it must not import anything.

/** The plugins: their section on the home page, their windows and their pages. Off since 2026-12-31, for now. */
export const SHOW_PLUGINS = false;

/** Algorithm practice: its block in the GitHub section of the home page. Off since 2027-01-01. */
export const SHOW_PRACTICE = false;

/** The blog: its section on the home page, the article windows and pages, and its place in the menu (GitHub takes it). Off since 2027-01-01. */
export const SHOW_BLOG = false;
