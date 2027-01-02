// The certificates shown on the home page, in src/content/certificates.json. Each one was read on the
// issuer's own public page (its `url`), which is where the card goes; its picture is the issuer's
// own image, as LinkedIn shows it beside a certification, in src/assets/certificates/.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Locale } from '../i18n/ui';

export interface Certificate {
	/** Name of the issuer's picture in src/assets/certificates/, without the extension. */
	logo: string;
	/** A track is a set of courses with one certificate for the whole. */
	kind: 'track' | 'course';
	issuer: string;
	/** Day it was finished, YYYY-MM-DD. */
	date: string;
	hours: number;
	/** How many courses a track has. */
	courses?: number;
	url: string;
	name: Record<Locale, string>;
}

export interface Certificates {
	/** The owner's public profile at the issuer, with everything he finished there. */
	profile: string;
	completedCourses: number;
	items: Certificate[];
}

const FILE = 'src/content/certificates.json';

function fail(what: string): never {
	throw new Error(`${FILE}: ${what}`);
}

const isText = (value: unknown): value is string => typeof value === 'string' && value.trim() !== '';
const isCount = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && value > 0;
const isAddress = (value: unknown): value is string => isText(value) && value.startsWith('https://');

function parseCertificate(value: unknown, index: number): Certificate {
	const where = `certificate ${index + 1}`;
	if (typeof value !== 'object' || value === null) fail(`${where} must be an object`);
	const { logo, kind, issuer, date, hours, courses, url, name } = value as Record<string, unknown>;
	const names = (typeof name === 'object' && name !== null ? name : {}) as Record<string, unknown>;
	const { pt, en } = names;
	if (!isText(logo) || !/^[a-z0-9-]+$/.test(logo)) fail(`${where}: logo must be the name of a picture in src/assets/certificates/`);
	if (kind !== 'track' && kind !== 'course') fail(`${where}: kind must be "track" or "course"`);
	if (!isText(issuer)) fail(`${where}: issuer is missing`);
	if (!isText(date) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) fail(`${where}: date must be YYYY-MM-DD`);
	if (!isCount(hours)) fail(`${where}: hours must be a whole number`);
	if (!isAddress(url)) fail(`${where}: url must be an https address`);
	if (!isText(pt) || !isText(en)) fail(`${where}: name needs pt and en`);
	if (kind === 'course') return { logo, kind, issuer, date, hours, url, name: { pt, en } };
	if (!isCount(courses)) fail(`${where}: a track needs its number of courses`);
	return { logo, kind, issuer, date, hours, courses, url, name: { pt, en } };
}

/** A mistake in the file fails the build, and the error names the certificate and the field. */
export function getCertificates(): Certificates {
	const data: unknown = JSON.parse(readFileSync(join(process.cwd(), FILE), 'utf8'));
	if (typeof data !== 'object' || data === null) fail('must be an object');
	const { profile, completedCourses, items } = data as Record<string, unknown>;
	if (!isAddress(profile)) fail('profile must be an https address');
	if (!isCount(completedCourses)) fail('completedCourses must be a whole number');
	if (!Array.isArray(items) || items.length === 0) fail('items must be a list with at least one certificate');
	return { profile, completedCourses, items: items.map(parseCertificate) };
}
