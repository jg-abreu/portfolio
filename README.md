# Portfolio

[![Deploy](https://github.com/jg-abreu/portfolio/actions/workflows/deploy.yml/badge.svg)](https://github.com/jg-abreu/portfolio/actions/workflows/deploy.yml)
[![API CI](https://github.com/jg-abreu/portfolio/actions/workflows/api-ci.yml/badge.svg)](https://github.com/jg-abreu/portfolio/actions/workflows/api-ci.yml)
[![Website](https://img.shields.io/badge/live-joaoabreu.dev-6F8CFF)](https://joaoabreu.dev)
![Java 21](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot 4.1](https://img.shields.io/badge/Spring_Boot-4.1-6DB33F?logo=springboot&logoColor=white)
![PostgreSQL 18](https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white)
![Astro 7](https://img.shields.io/badge/Astro-7-BC52EE?logo=astro&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A recruiter spends a few seconds on a portfolio, and most portfolios are a template with a list of links that goes stale the week after it ships.

**joaoabreu.dev** is my bilingual (EN/PT) portfolio: a static Astro site that shows real, current GitHub activity, publishes my DEV articles as its own pages, lets visitors ask an AI assistant about me and runs on a server I set up myself. The interactive parts come from my Spring Boot API in [`api/`](api/).

**Live:** [joaoabreu.dev](https://joaoabreu.dev) · [Português](https://joaoabreu.dev/pt/) · **Stack:** Astro 7 · TypeScript · Java 21 · Spring Boot 4.1 · PostgreSQL 18

**Lighthouse:** 97–98 Performance and 100 Accessibility, Best Practices and SEO on the audited pages

**Back-end:** a Spring Boot API in production since November 14, 2026, running as 2 instances behind nginx and Cloudflare, with 182 tests ([`api/`](api/))

[![João Abreu, back-end developer, Java and Spring Boot, open to internships](public/og/og-en.png)](https://joaoabreu.dev)

## Contents

- [What it does](#what-it-does)
- [Run it](#run-it)
- [How it is built](#how-it-is-built)
- [What broke and what I learned](#what-broke-and-what-i-learned)
- [Tests](#tests)

## What it does

- **Live GitHub data, never fake**: contributions, repositories and a year heatmap are loaded in the browser on top of a snapshot taken at build time, so the page is complete even if the GitHub API is down. An algorithm practice section links to my solutions and profiles.
- **Bilingual**: English and Portuguese (`/en/`, `/pt/`), with `hreflang`, per-language share images and locale-aware dates and numbers. The build fails if the Portuguese strings drift from the English ones.
- **Ask about João**: an AI assistant that answers questions about me in either language, using only an approved knowledge base ([details](docs/assistant.md)).
- **Blog**: my [DEV](https://dev.to/joao_abreu) articles are fetched at build time and rendered as static pages, with unsafe Markdown, scripts and images filtered out ([details](docs/blog.md)).
- **Projects**: a page for each project, managed from the admin and published as static pages.
- **Recommendations**: books and other picks, with covers from Google Books ([details](docs/recommendations.md)).
- **Plugins**: install pages for the two Claude plugins I built, [Método dos Poliglotas](https://github.com/jg-abreu/metodo-dos-poliglotas) and [Mentor de Carreira para Devs](https://github.com/jg-abreu/mentor-carreira-dev), with the steps for the Claude app and Claude Code.
- **Contact and visits**: a contact form whose messages are saved before the visitor gets a confirmation, and an approximate visit counter that stores no IP addresses ([contact](docs/contact.md), [visits](docs/visits.md)).
- **Private admin**: GitHub sign-in to edit projects, recommendations and my GitHub profile card without touching code. Publishing a change queues a rebuild of the static site ([details](docs/publication.md)).
- **"How this site reaches you"**: the real deploy pipeline explained on the site itself, from commit to browser.
- **Résumés in both languages**: English and Portuguese PDF résumés, matching the selected site language.
- **Fast and accessible**: static HTML, JavaScript only where something moves, light and dark themes, and animations that turn off with `prefers-reduced-motion`.

## Run it

Requires [Node.js](https://nodejs.org/) 22.22 or newer.

```bash
git clone https://github.com/jg-abreu/portfolio.git
cd portfolio
npm install
npm run dev
```

Then open **http://localhost:4321** (it redirects to `/en/`). The public pages work without the API; the admin, assistant, contact form and visit counter need the API in [`api/`](api/) running locally (see its README).

| Command | What it does |
|---|---|
| `npm run dev` | Starts the dev server |
| `npm test` | Runs the test suite |
| `npm run build` | Fetches the snapshots, type-checks (`astro check`) and builds the static site into `dist/` |
| `npm run preview` | Serves the built site locally |
| `npm run og` | Renders the share images in `public/og/` with headless Chrome |

Set `GITHUB_TOKEN` before building for a higher GitHub API rate limit (the deploy workflow does this). Publishing content from the API is covered in [`docs/publication.md`](docs/publication.md).

## How it is built

### Architecture

```mermaid
flowchart LR
V[Visitor] --> CF[Cloudflare]
CF --> N[nginx on AWS Lightsail]
N --> S[Astro static site]
N --> A1[API instance 1]
N --> A2[API instance 2]
A1 --> DB[(PostgreSQL 18)]
A2 --> DB
```

The pages are static HTML served by nginx. The interactive parts (admin, contact form, visit counter, assistant and the GitHub profile card) call the Spring Boot API, which runs as two instances behind the same nginx, so one can restart without taking those features down. Modules, design decisions and routes: [`api/README.md`](api/README.md).

### How it is deployed

```
merge to main · daily 06:00 (Rio) · manual run
  → GitHub Actions: npm ci → npm run build (fresh GitHub, DEV and content snapshots)
  → rsync over SSH as a deploy user without sudo (pinned host key)
  → AWS Lightsail · Ubuntu 24.04 · nginx (cache rules, security headers)
  → Cloudflare: DNS, CDN, HTTPS Full (strict) with an origin certificate
  → your browser
```

Server setup, from an empty instance to HTTPS, is documented step by step in [`deploy/README.md`](deploy/README.md); the nginx site is [`deploy/nginx/portfolio.conf`](deploy/nginx/portfolio.conf) and the pipeline is [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). The API runs on the same server, behind the same nginx; see [`api/PRODUCTION.md`](api/PRODUCTION.md).

### Tech stack

| Layer | Technologies |
|---|---|
| Front-end | Astro 7, TypeScript (strict), content collections, self-hosted Inter and JetBrains Mono |
| Back-end | Java 21, Spring Boot 4.1, Spring Security (GitHub OAuth with PKCE), Flyway, in [`api/`](api/): admin, contact, visits, assistant and published content |
| Database | PostgreSQL 18 |
| Data | GitHub REST API and contributions, DEV API (build only), Google Books |
| Infrastructure | AWS Lightsail (Ubuntu 24.04), nginx, Cloudflare, GitHub Actions, rsync over SSH |
| Testing | Site: Node's built-in test runner, `astro check` · API: JUnit 5, Spring Security Test, Testcontainers (182 tests) |

### Project structure

```
src/
  content/            projects, about, stack, contacts and practice profiles
  components/         assistant, contact form, heatmap, repositories, deploy pipeline
  lib/                content checks, GitHub data validation, activity math
  scripts/            browser islands: live GitHub data, assistant, contact, admin, pipeline
  i18n/ui.ts          UI strings per language
  pages/              home, projects, plugins, blog, recommendations, résumé, contact, admin
scripts/              build-time snapshots (GitHub, DEV, projects, recommendations), share images and tests
deploy/               server documentation and nginx config
docs/                 how each feature works
public/               favicons, share images, résumé PDFs (cv/), robots.txt
```

### Built with Claude Code

The code and configuration files are written with [Claude Code](https://claude.com/claude-code), following the public rules in [`CLAUDE.md`](CLAUDE.md). The architecture and design decisions are mine, and the server itself (instance, SSH, users, nginx, Cloudflare, secrets) was set up by hand, one command at a time.

## What broke and what I learned

| Problem | Cause | Fix | Lesson |
| --- | --- | --- | --- |
| The assistant and contact rate limits treated every visitor as one | They keyed on the connection's address, which behind Docker is the same gateway for everyone | The key is `CF-Connecting-IP`, trusted only when the request comes through the configured nginx proxy and a Cloudflare edge | Behind a proxy, check whose address you are counting |
| A solution committed at 23:39 in Rio counted for the next day and broke the practice streak | Practice days were counted in UTC | Practice days and the streak's "today" use the Rio calendar, like the rest of the site | Choose one timezone for the whole site and use it everywhere |
| LinkedIn and WhatsApp kept showing the old share image | The `og:image` address never changed, so they served the preview they had cached | The URL carries the image's hash, so a new image gets a new address | A file that other sites cache needs a new address when it changes |

## Tests

```bash
npm test
```

The site's suite runs on Node's built-in test runner, and `npm run build` type-checks with `astro check`. The build fails if the Portuguese strings drift from the English ones.

The API has 182 tests, with JUnit 5, Spring Security Test and Testcontainers. How to run them: [`api/README.md`](api/README.md).

## License

Released under the [MIT License](LICENSE).

---
[João Abreu](https://joaoabreu.dev) · Back-end · Java · Spring Boot

Computer Science student in Rio de Janeiro, Brazil · [GitHub](https://github.com/jg-abreu) · [LinkedIn](https://www.linkedin.com/in/jo%C3%A3o-abreuuu) · jgabreudev@gmail.com
