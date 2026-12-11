# Daniel Stanley — Portfolio

Personal portfolio website for **Daniel Stanley** (`naoneinoo`), built as a static Vite + TypeScript + Tailwind CSS v4 site with an editorial dark visual direction.

The site is designed to feel deliberate and personal: strong typography, restrained monochrome palette, clear section rhythm, and a small simulated terminal workbench. Content is kept honest and based on verified public information.

## Live target

- Portfolio (GitHub Pages target): `https://naoneinoo.github.io/portfolio/`
- GitHub profile: `https://github.com/naoneinoo`

> Note: this repository is a fresh rebuild. If the GitHub Pages repo has not been recreated/pushed yet, the live URL may be unavailable until deployment.

## Design direction

- **Tone:** editorial / artistic / technical / cinematic (restrained)
- **Palette:** dark monochrome (`#080808` base, warm off-white text)
- **Typography:** Instrument Serif (display) + Space Grotesk (UI/headings) + IBM Plex Mono (labels/metadata/terminal)
- **Motion:** subtle reveal transitions, scroll progress, hover feedback; respects `prefers-reduced-motion`

## Features

- Single-page editorial layout (Hero, About, Projects, Skills, Journey, Workbench, Contact)
- Responsive navigation with mobile menu and active-section indicator
- Project list driven by a data file (no fake projects)
- Honest skills/journey presentation (no invented proficiency percentages)
- Interactive **simulated** terminal workbench (fixed command registry, no real shell execution)
- Accessible basics: semantic structure, skip link, focus-visible styles, reduced-motion support, keyboard-friendly nav/terminal
- SEO/social metadata base (title, description, OG/Twitter tags, favicon, robots)

## Tech stack

- [Vite](https://vite.dev/) (static build)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS v4](https://tailwindcss.com/) (via `@tailwindcss/vite`)
- [Lucide](https://lucide.dev/) (icon package available; current UI uses inline/minimal SVG)

## Project structure

```text
portfolio-rebuild/
├── public/
│   ├── favicon.svg
│   └── robots.txt
├── src/
│   ├── app/
│   │   └── main.ts                 # App entry / mounting / init
│   ├── components/
│   │   ├── effects/                # Scroll progress, small visual effects
│   │   ├── navigation/             # Navbar + mobile menu
│   │   └── ui/                     # Small UI behaviors (back-to-top)
│   ├── sections/
│   │   ├── Hero/
│   │   ├── About/
│   │   ├── Projects/
│   │   ├── Skills/
│   │   ├── Journey/
│   │   ├── Workbench/              # Terminal UI + safe command registry
│   │   ├── Contact/
│   │   └── Footer/
│   ├── animations/
│   │   └── reveal.ts               # Scroll reveal (IntersectionObserver)
│   ├── data/                       # Editable content (profile/projects/skills/journey)
│   ├── lib/
│   │   └── utils.ts
│   └── styles/                     # Tokens, globals, typography, utilities
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Getting started

### Prerequisites

- Node.js (LTS recommended)
- npm

### Install

```bash
npm install
```

### Run locally (development)

```bash
npm run dev
```

Vite will print the local URL (usually `http://localhost:5173`).

### Production build

```bash
npm run build
```

This runs TypeScript type-checking (`tsc --noEmit`) and then builds to `dist/`.

### Preview production build

```bash
npm run preview
```

## Customization

Most content is separated from UI:

- **Profile / identity / intro:** `src/data/profile.ts`
- **Projects:** `src/data/projects.ts`
- **Skills:** `src/data/skills.ts`
- **Journey / learning path:** `src/data/journey.ts`
- **Navigation:** `src/data/navigation.ts`
- **Social links:** `src/data/socialLinks.ts`
- **Terminal commands/output:** `src/sections/Workbench/terminal.ts`

Design tokens (colors, fonts, spacing, motion) live in:

- `src/styles/variables.css`

## Terminal safety

The Workbench terminal is a **frontend simulation**. It only runs predefined commands mapped in `src/sections/Workbench/terminal.ts`. It does **not** execute shell commands, eval user input, access files, or expose environment variables.

## Deployment (GitHub Pages)

This project uses `base: './'` in `vite.config.ts` so assets work on a GitHub Pages project sub-path.

Typical manual flow:

```bash
npm install
npm run build
```

Then deploy the `dist/` output using your preferred GitHub Pages workflow (Actions or `gh-pages` branch). If recreating the repository, make sure the Pages source matches the deployed branch/folder.

## Notes

- No secrets/credentials should be committed.
- `dist/` and `node_modules/` are ignored by git.
- Keep content factual; do not add fake projects, metrics, or credentials.
