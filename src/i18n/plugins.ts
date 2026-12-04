// Text for the Claude plugins pages, per locale. The plugins themselves speak Brazilian Portuguese,
// so the things to type (examples, Project instructions, shortcuts) stay in Portuguese in both locales.
import type { Locale } from './ui';
import type { PluginSlug, ShotKey } from '../lib/plugins';

export interface Step {
	text: string;
	/** Something to type or paste, shown after the text with a copy button. */
	code?: string;
	shot?: ShotKey;
	shotAlt?: string;
}

export interface PluginCopy {
	title: string;
	tagline: string;
	/** One line for the card on /plugins/. */
	summary: string;
	features: string[];
	examples: string[];
	shortcuts: { command: string; what: string }[];
	appSteps: Step[];
	codeNote: string;
	limits: string[];
}

export interface PluginLabels {
	nav: string;
	title: string;
	description: string;
	language: string;
	together: string;
	togetherBody: string;
	details: string;
	install: string;
	github: string;
	back: string;
	features: string;
	examples: string;
	examplesNote: string;
	shortcuts: string;
	shortcutsNote: string;
	installTitle: string;
	appTitle: string;
	appRecommended: string;
	appBefore: string;
	codeTitle: string;
	limits: string;
	license: string;
	changelog: string;
	other: string;
	copy: string;
	copied: string;
	step: string;
}

const projectInstructions = {
	ingles: [
		'Toda conversa neste projeto faz parte do meu curso de inglês.',
		'Use o plugin "ingles" (skill professor-ingles) desde a primeira mensagem.',
		'Leia e salve o progresso (progresso.md) na pasta do curso desta conversa,',
		'seguindo as regras do plugin para escolher a pasta.',
		'Use uma conversa nova para cada roleplay ou sessão de shadowing.',
		'Fora da prática, responda em português do Brasil.',
	].join('\n'),
	mentor: [
		'Toda conversa neste projeto é uma conversa de mentoria de carreira.',
		'Use o plugin "mentor" (skill mentor-carreira-dev) desde a primeira mensagem.',
		'Leia e salve o plano (plano-de-carreira.md) na pasta da mentoria desta conversa,',
		'seguindo as regras do mentor para escolher a pasta.',
		'Use uma conversa nova para cada check-in, revisão ou simulação de entrevista.',
		'Responda sempre em português do Brasil.',
	].join('\n'),
};

const examples = {
	ingles: [
		'O que eu assisto em inglês? Gosto de comédia e de tecnologia',
		'Vi dois episódios de The Office, uns 50 minutos',
		'Peguei essas frases numa série: ...',
		'Vamos fazer um roleplay de entrevista de emprego',
	],
	mentor: [
		'Me mentora, quero conseguir estágio em backend',
		'Quais os próximos passos para eu conseguir minha primeira vaga?',
		'Estou pronto para começar a me candidatar?',
		'Revisa o README do meu projeto pensando em recrutadores',
	],
};

const pt: { labels: PluginLabels; plugins: Record<PluginSlug, PluginCopy> } = {
	labels: {
		nav: 'Plugins',
		title: 'Plugins para o Claude',
		description: 'Plugins gratuitos que eu criei para o Claude, no app e no Claude Code. Cada um guarda o seu progresso numa pasta e continua de onde a última conversa parou.',
		language: 'Em português do Brasil',
		together: 'Funcionam juntos',
		togetherBody: 'Se você instalar os dois, eles conversam: a agenda de um lê o que o outro já marcou na sua semana, e o roleplay de entrevista do Método dos Poliglotas pode usar as histórias que você preparou com o mentor para treinar entrevistas em inglês.',
		details: 'Ver o plugin',
		install: 'Como instalar',
		github: 'GitHub',
		back: 'Todos os plugins',
		features: 'O que ele faz',
		examples: 'É só conversar',
		examplesNote: 'Alguns exemplos do que você pode mandar:',
		shortcuts: 'Atalhos principais',
		shortcutsNote: 'Digite /{name} numa conversa para ver a lista completa.',
		installTitle: 'Como instalar',
		appTitle: 'No app do Claude',
		appRecommended: 'Recomendado',
		appBefore: 'Antes de começar, ative a criação e edição de arquivos nas configurações do app. Os nomes dos menus podem mudar entre versões.',
		codeTitle: 'No Claude Code',
		limits: 'Bom saber',
		license: 'Gratuito e de código aberto (licença MIT)',
		changelog: 'O que mudou em cada versão',
		other: 'Conheça também',
		copy: 'Copiar',
		copied: 'Copiado',
		step: 'Passo {n}',
	},
	plugins: {
		'metodo-dos-poliglotas': {
			title: 'Método dos Poliglotas',
			tagline: 'Aprenda inglês do jeito que os poliglotas aprendem: muito conteúdo que você entende e gosta, prática de conversa por texto ou voz e um professor que lembra de tudo.',
			summary: 'Inglês para brasileiros, do zero ao avançado, com séries, roleplay e shadowing.',
			features: [
				'Recomenda séries, vídeos, podcasts e livros no seu nível e sobre o que você gosta, com o jeito certo de assistir.',
				'Soma as suas horas de exposição ao inglês, a medida principal do progresso.',
				'Guarda as frases que você pega nas séries e faz você usá-las depois.',
				'Faz roleplay por texto ou por voz: entrevista de emprego, reunião, viagem ou conversa livre.',
				'Corrige deixando você tentar primeiro e conhece os erros típicos de brasileiros, como "I have 25 years".',
				'Salva o seu progresso numa pasta. Lição de casa e revisão no estilo Anki são opcionais.',
			],
			examples: examples.ingles,
			shortcuts: [
				{ command: '/ingles:nivelamento', what: 'Descobre o seu nível e monta o seu perfil' },
				{ command: '/ingles:assistir', what: 'Recomenda o que assistir, ouvir e ler, e soma as horas' },
				{ command: '/ingles:frases', what: 'Explica e guarda as frases que você pegou' },
				{ command: '/ingles:roleplay', what: 'Conversa numa situação real, por texto ou voz' },
				{ command: '/ingles:shadowing', what: 'Prepara uma sessão de shadowing' },
				{ command: '/ingles:progresso', what: 'Mostra a sua evolução' },
			],
			appSteps: [
				{ text: 'Em Plugins, clique em Add > Add marketplace, cole o endereço abaixo e clique em Sync.', code: 'jg-abreu/metodo-dos-poliglotas', shot: 'marketplace', shotAlt: 'Janela Add marketplace do app do Claude, com o campo do endereço' },
				{ text: 'Adicione o plugin Ingles, que aparece na lista de plugins.', shot: 'plugin', shotAlt: 'Página do plugin Ingles no app do Claude' },
				{ text: 'Crie um Projeto em Projects > New project, por exemplo "Curso de Inglês".' },
				{ text: 'No Projeto, em Context, clique em Add > Link local folder e escolha uma pasta para o curso (pode ser vazia). Quando o app pedir para alterar arquivos, escolha Always allow.' },
				{ text: 'Clique em Instructions > Edit e cole:', code: projectInstructions.ingles },
				{ text: 'Numa conversa nova do Projeto, digite o comando abaixo para começar.', code: '/ingles:nivelamento', shot: 'shortcuts', shotAlt: 'Lista de atalhos do plugin numa conversa do Projeto' },
			],
			codeNote: 'O curso fica em ~/.professor-ingles/, a não ser que você abra o Claude Code numa pasta que já tenha um progresso.md.',
			limits: [
				'Não substitui conversar com pessoas de verdade.',
				'Recebe só a transcrição da sua voz, então não avalia pronúncia com precisão.',
				'Notas e níveis são estimativas, não certificados.',
			],
		},
		'mentor-carreira-dev': {
			title: 'Mentor de Carreira para Devs',
			tagline: 'Um mentor para quem busca o primeiro estágio ou a primeira vaga júnior em tecnologia no Brasil: diz onde você está, o que fazer agora e acompanha cada semana.',
			summary: 'Do diagnóstico à entrevista, para conseguir o primeiro estágio ou a primeira vaga júnior.',
			features: [
				'Faz um diagnóstico de onde você está e define no máximo 3 próximos passos, com o motivo de cada um.',
				'Monta uma rotina de estudos com as horas que você realmente tem e faz check-ins semanais.',
				'Analisa vagas, busca as mais compatíveis com você e ajuda na candidatura. Só envia depois do seu "sim".',
				'Simula entrevistas por texto ou por voz, com avaliação salva no seu plano.',
				'Avalia e corrige o seu currículo, GitHub e LinkedIn, e adapta o currículo para cada vaga.',
				'Conhece o mercado brasileiro (Lei do Estágio, Gupy, CIEE) e salva tudo no seu plano de carreira.',
			],
			examples: examples.mentor,
			shortcuts: [
				{ command: '/mentor:diagnostico', what: 'Diagnóstico completo e novo plano' },
				{ command: '/mentor:checkin', what: 'Check-in semanal rápido' },
				{ command: '/mentor:vagas', what: 'Busca, analisa e registra vagas' },
				{ command: '/mentor:entrevista', what: 'Simula uma entrevista, por texto ou voz' },
				{ command: '/mentor:vitrine', what: 'Revisa o seu GitHub e o seu LinkedIn' },
				{ command: '/mentor:curriculo-avaliar', what: 'Avalia o seu currículo' },
			],
			appSteps: [
				{ text: 'Em Plugins, clique em Add > Add marketplace, cole o endereço abaixo e clique em Sync.', code: 'jg-abreu/mentor-carreira-dev', shot: 'marketplace', shotAlt: 'Janela Add marketplace com o endereço jg-abreu/mentor-carreira-dev' },
				{ text: 'Adicione o plugin Mentor, que aparece na lista de plugins.', shot: 'plugin', shotAlt: 'Página do plugin Mentor no app do Claude' },
				{ text: 'Crie um Projeto em Projects > New project, por exemplo "Carreira".' },
				{ text: 'No Projeto, clique em Add folder e escolha uma pasta para a mentoria (pode ser vazia). Quando o app pedir para alterar arquivos, escolha Always allow.' },
				{ text: 'Clique em Instructions > Add e cole:', code: projectInstructions.mentor },
				{ text: 'Numa conversa nova do Projeto, digite o comando abaixo para começar.', code: '/mentor:diagnostico', shot: 'shortcuts', shotAlt: 'Lista de atalhos do mentor numa conversa do Projeto' },
			],
			codeNote: 'A mentoria fica em ~/.mentor-carreira/, a não ser que você abra o Claude Code numa pasta que já tenha um plano-de-carreira.md.',
			limits: [
				'Dá orientação geral de carreira e não substitui conversar com gente da área.',
				'Não garante vagas.',
				'Leis e plataformas mudam: confirme os detalhes importantes nas fontes oficiais.',
			],
		},
	},
};

const en: typeof pt = {
	labels: {
		nav: 'Plugins',
		title: 'Plugins for Claude',
		description: 'Free plugins I built for Claude, in the app and in Claude Code. Each one keeps your progress in a folder and picks up where the last conversation stopped.',
		language: 'The plugins speak Brazilian Portuguese',
		together: 'They work together',
		togetherBody: 'If you install both, they talk to each other: each one’s calendar reads what the other already booked in your week, and the Método dos Poliglotas interview roleplay can use the stories you prepared with the mentor to practice interviews in English.',
		details: 'See the plugin',
		install: 'How to install',
		github: 'GitHub',
		back: 'All plugins',
		features: 'What it does',
		examples: 'Just talk to it',
		examplesNote: 'A few things you can send (in Portuguese):',
		shortcuts: 'Main shortcuts',
		shortcutsNote: 'Type /{name} in a conversation to see the full list.',
		installTitle: 'How to install',
		appTitle: 'In the Claude app',
		appRecommended: 'Recommended',
		appBefore: 'Before you start, turn on file creation and editing in the app settings. Menu names may change between versions.',
		codeTitle: 'In Claude Code',
		limits: 'Good to know',
		license: 'Free and open source (MIT license)',
		changelog: 'What changed in each version',
		other: 'See also',
		copy: 'Copy',
		copied: 'Copied',
		step: 'Step {n}',
	},
	plugins: {
		'metodo-dos-poliglotas': {
			title: 'Método dos Poliglotas',
			tagline: 'Learn English the way polyglots do: lots of content you understand and enjoy, conversation practice by text or voice, and a teacher that remembers everything. Made for Brazilians.',
			summary: 'English for Brazilians, from zero to advanced, with shows, roleplay and shadowing.',
			features: [
				'Recommends shows, videos, podcasts and books at your level and about what you like, with the right way to watch them.',
				'Counts your hours of exposure to English, the main measure of progress.',
				'Saves the phrases you pick up from shows and makes you use them later.',
				'Runs roleplays by text or voice: job interview, meeting, travel or free conversation.',
				'Corrects you after giving you a chance to fix it yourself, and knows the typical mistakes of Brazilians, like "I have 25 years".',
				'Saves your progress in a folder. Homework and Anki-style review are optional.',
			],
			examples: examples.ingles,
			shortcuts: [
				{ command: '/ingles:nivelamento', what: 'Finds your level and builds your profile' },
				{ command: '/ingles:assistir', what: 'Recommends what to watch, listen to and read, and counts the hours' },
				{ command: '/ingles:frases', what: 'Explains and saves the phrases you picked up' },
				{ command: '/ingles:roleplay', what: 'A conversation in a real situation, by text or voice' },
				{ command: '/ingles:shadowing', what: 'Prepares a shadowing session' },
				{ command: '/ingles:progresso', what: 'Shows how you are doing' },
			],
			appSteps: [
				{ text: 'In Plugins, click Add > Add marketplace, paste the address below and click Sync.', code: 'jg-abreu/metodo-dos-poliglotas', shot: 'marketplace', shotAlt: 'The Claude app Add marketplace window, with the address field' },
				{ text: 'Add the Ingles plugin, which shows up in the plugin list.', shot: 'plugin', shotAlt: 'The Ingles plugin page in the Claude app' },
				{ text: 'Create a Project in Projects > New project, for example "Curso de Inglês".' },
				{ text: 'In the Project, under Context, click Add > Link local folder and pick a folder for the course (it can be empty). When the app asks to change files, choose Always allow.' },
				{ text: 'Click Instructions > Edit and paste:', code: projectInstructions.ingles },
				{ text: 'In a new conversation in the Project, type the command below to start.', code: '/ingles:nivelamento', shot: 'shortcuts', shotAlt: 'The plugin shortcuts in a Project conversation' },
			],
			codeNote: 'The course lives in ~/.professor-ingles/, unless you open Claude Code in a folder that already has a progresso.md.',
			limits: [
				'It does not replace talking to real people.',
				'It only gets the transcript of your voice, so it cannot judge pronunciation precisely.',
				'Scores and levels are estimates, not certificates.',
			],
		},
		'mentor-carreira-dev': {
			title: 'Mentor de Carreira para Devs',
			tagline: 'A mentor for people looking for their first internship or junior job in tech in Brazil: it tells you where you stand, what to do now, and follows up every week.',
			summary: 'From diagnosis to interview, to land a first internship or junior job in Brazil.',
			features: [
				'Diagnoses where you stand and sets at most 3 next steps, with the reason for each one.',
				'Builds a study routine around the hours you actually have and runs weekly check-ins.',
				'Reviews job posts, finds the best matches for you and helps you apply. It only submits after your "yes".',
				'Runs mock interviews by text or voice, with the evaluation saved in your plan.',
				'Reviews and fixes your résumé, GitHub and LinkedIn, and tailors the résumé to each job.',
				'Knows the Brazilian market (internship law, Gupy, CIEE) and saves everything in your career plan.',
			],
			examples: examples.mentor,
			shortcuts: [
				{ command: '/mentor:diagnostico', what: 'Full diagnosis and a new plan' },
				{ command: '/mentor:checkin', what: 'Quick weekly check-in' },
				{ command: '/mentor:vagas', what: 'Finds, reviews and tracks jobs' },
				{ command: '/mentor:entrevista', what: 'Mock interview, by text or voice' },
				{ command: '/mentor:vitrine', what: 'Reviews your GitHub and LinkedIn' },
				{ command: '/mentor:curriculo-avaliar', what: 'Reviews your résumé' },
			],
			appSteps: [
				{ text: 'In Plugins, click Add > Add marketplace, paste the address below and click Sync.', code: 'jg-abreu/mentor-carreira-dev', shot: 'marketplace', shotAlt: 'Add marketplace window with the address jg-abreu/mentor-carreira-dev' },
				{ text: 'Add the Mentor plugin, which shows up in the plugin list.', shot: 'plugin', shotAlt: 'The Mentor plugin page in the Claude app' },
				{ text: 'Create a Project in Projects > New project, for example "Carreira".' },
				{ text: 'In the Project, click Add folder and pick a folder for the mentoring (it can be empty). When the app asks to change files, choose Always allow.' },
				{ text: 'Click Instructions > Add and paste:', code: projectInstructions.mentor },
				{ text: 'In a new conversation in the Project, type the command below to start.', code: '/mentor:diagnostico', shot: 'shortcuts', shotAlt: 'The mentor shortcuts in a Project conversation' },
			],
			codeNote: 'The mentoring lives in ~/.mentor-carreira/, unless you open Claude Code in a folder that already has a plano-de-carreira.md.',
			limits: [
				'It gives general career guidance and does not replace talking to people in the field.',
				'It does not guarantee a job.',
				'Laws and platforms change: check important details with the official sources.',
			],
		},
	},
};

export const pluginUi: Record<Locale, typeof pt> = { en, pt };
