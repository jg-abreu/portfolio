// Text of the home page that is not shared with other pages. Every fact here is in the public
// résumé (public/cv/) or in the repositories; change them together.
import type { Locale } from './ui';

/** A number, what it counts and, for a prize, the metal it is shown in. */
export type Fact = [number: string, label: string, tone?: 'silver'];

export interface TimelineEntry {
	when: string;
	kind: 'work' | 'study';
	title: string;
	role: string;
	current?: boolean;
	items?: string[];
}

export interface HomeCopy {
	kicker: string;
	build: string;
	/** What follows "I build": they take turns in the title. */
	things: string[];
	/** The whole title as one sentence, for screen readers and search engines. */
	headline: string;
	lead: string;
	talk: string;
	see: string;
	cv: string;
	cvNames: Record<Locale, string>;
	/** Number and what it counts; the number of articles is added from the snapshot. */
	facts: Fact[];
	/** A prize a project won, by the project's id; shown on its row and in its details. */
	awards: Record<string, string>;
	articlesFact: string;
	openSite: string;
	plugin: string;
	github: string;
	activeDays: string;
	liveNote: string;
	recentRepos: string;
	publicRepos: string;
	journey: string;
	/** The same section's name in the menu, where there is room for one word. */
	journeyNav: string;
	/** Link from the pipeline section to the page that walks through each stage. */
	stages: string;
	/** The certificates block, beside the tools: its title, the two kinds, the hours and the link to all of them ({n} is a number). */
	certificates: string;
	certTrack: string;
	certCourse: string;
	certHours: string;
	certAll: string;
	work: string;
	study: string;
	current: string;
	timeline: TimelineEntry[];
	copy: string;
	copied: string;
	/** Accessible name of the mascot while it is at the top of the page. */
	mascotTop: string;
	/** What the mascot says in each section of the page, keyed by the section's `data-say`; `hero` is its greeting. */
	mascot: Record<
		'hero' | 'about' | 'projects' | 'plugins' | 'github' | 'pipeline' | 'blog' | 'journey' | 'contact',
		string
	>;
}

export const homeUi: Record<Locale, HomeCopy> = {
	pt: {
		kicker: 'Desenvolvedor back-end · Rio de Janeiro',
		build: 'Eu construo',
		things: ['sistemas back-end.', 'APIs REST.', 'plugins para o Claude.'],
		headline: 'Oi, eu sou o João. Eu construo sistemas back-end, APIs REST e plugins para o Claude.',
		lead: 'Estudante de Ciência da Computação na Universidade Veiga de Almeida, focado em back-end com Java e Spring Boot.',
		talk: 'Falar comigo',
		see: 'Ver os projetos',
		cv: 'Currículo em PDF',
		cvNames: { pt: 'Português', en: 'Inglês' },
		facts: [
			['2º', 'lugar no Hackathon de Natal Papo de Dev RJ 2026', 'silver'],
			['182', 'testes automatizados no Sistema de Monitorias'],
			['2', 'instâncias da API deste site, com failover'],
		],
		awards: { 'auditoria-noturna': '2º lugar · Hackathon de Natal Papo de Dev RJ 2026' },
		articlesFact: 'artigos técnicos no DEV',
		openSite: 'Abrir site',
		plugin: 'Plugin',
		github: 'Atividade no GitHub',
		activeDays: 'dias com contribuição',
		liveNote: 'Os dados vêm do meu perfil no GitHub e se atualizam a cada visita.',
		recentRepos: 'Repositórios recentes',
		publicRepos: 'repositórios públicos',
		journey: 'Experiência e formação',
		journeyNav: 'Trajetória',
		stages: 'Ver cada etapa',
		certificates: 'Certificações',
		certTrack: 'Trilha',
		certCourse: 'Curso',
		certHours: '{n} h',
		certAll: '{n} cursos concluídos na Alura',
		work: 'trabalho',
		study: 'estudos',
		current: 'atual',
		timeline: [
			{
				when: 'nov 2026 → hoje',
				kind: 'work',
				title: 'Hallo Pflege',
				role: 'CTO & Software Engineer · autônomo, remoto',
				current: true,
				items: [
					'Único desenvolvedor da loja digital de materiais de enfermagem (PT/DE/EN): respondo por todas as decisões técnicas, da arquitetura aos custos.',
					'Construo a loja com Next.js e Payload CMS na infraestrutura serverless da Cloudflare (Workers, D1 e R2).',
					'Configurei um CMS com o qual a CEO gerencia produtos e conteúdo sem depender de um desenvolvedor.',
				],
			},
			{
				when: '2026 → 2029 (previsão)',
				kind: 'study',
				title: 'Universidade Veiga de Almeida',
				role: 'Bacharelado em Ciência da Computação',
			},
		],
		copy: 'Copiar',
		copied: 'Copiado',
		mascotTop: 'Mercúrio, o mascote do site. Clique para mexer com ele.',
		mascot: {
			hero: 'Oi! Sou o Mercúrio. Clique em mim para perguntar sobre o João.',
			about: 'Entender o problema vem antes do código.',
			projects: 'Clique em um projeto para ver por dentro.',
			plugins: 'Plugins para o Claude. O código está no GitHub.',
			github: 'Estes números vêm do GitHub e mudam a cada visita.',
			pipeline: 'Do commit até a sua tela, em seis etapas.',
			blog: 'Artigos sobre bugs que o João enfrentou.',
			journey: 'Faculdade e trabalho ao mesmo tempo.',
			contact: 'Tem um recado? Eu levo.',
		},
	},
	en: {
		kicker: 'Back-end developer · Rio de Janeiro',
		build: 'I build',
		things: ['back-end systems.', 'REST APIs.', 'plugins for Claude.'],
		headline: 'Hi, I’m João. I build back-end systems, REST APIs and plugins for Claude.',
		lead: 'Computer Science student at Universidade Veiga de Almeida, focused on back-end development with Java and Spring Boot.',
		talk: 'Talk to me',
		see: 'See the projects',
		cv: 'Résumé in PDF',
		cvNames: { pt: 'Portuguese', en: 'English' },
		facts: [
			['2nd', 'place in the Papo de Dev RJ Christmas Hackathon 2026', 'silver'],
			['182', 'automated tests in the Tutoring Management System'],
			['2', 'instances of this site’s API, with failover'],
		],
		awards: { 'auditoria-noturna': '2nd place · Papo de Dev RJ Christmas Hackathon 2026' },
		articlesFact: 'technical articles on DEV',
		openSite: 'Open site',
		plugin: 'Plugin',
		github: 'GitHub activity',
		activeDays: 'days with contributions',
		liveNote: 'The data comes from my GitHub profile and updates on every visit.',
		recentRepos: 'Recent repositories',
		publicRepos: 'public repositories',
		journey: 'Experience and education',
		journeyNav: 'Journey',
		stages: 'See each stage',
		certificates: 'Certifications',
		certTrack: 'Track',
		certCourse: 'Course',
		certHours: '{n} h',
		certAll: '{n} courses completed at Alura',
		work: 'work',
		study: 'studies',
		current: 'current',
		timeline: [
			{
				when: 'Nov 2026 → present',
				kind: 'work',
				title: 'Hallo Pflege',
				role: 'CTO & Software Engineer · self-employed, remote',
				current: true,
				items: [
					'Sole developer of a digital store for nursing study materials (PT/DE/EN), owning every technical decision from architecture to costs.',
					'Building the store with Next.js and Payload CMS on Cloudflare’s serverless stack (Workers, D1 and R2).',
					'Set up a CMS the CEO uses to manage products and content without depending on a developer.',
				],
			},
			{
				when: '2026 → 2029 (expected)',
				kind: 'study',
				title: 'Universidade Veiga de Almeida',
				role: 'B.S. in Computer Science',
			},
		],
		copy: 'Copy',
		copied: 'Copied',
		mascotTop: 'Mercury, the site’s mascot. Click to stir it.',
		mascot: {
			hero: 'Hi! I’m Mercury. Click me to ask about João.',
			about: 'Understanding the problem comes before the code.',
			projects: 'Click a project to look inside.',
			plugins: 'Plugins for Claude. The code is on GitHub.',
			github: 'These numbers come from GitHub and change on every visit.',
			pipeline: 'From a commit to your screen, in six stages.',
			blog: 'Articles about bugs João ran into.',
			journey: 'University and work at the same time.',
			contact: 'Got a message? I’ll carry it.',
		},
	},
};
