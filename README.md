# Koushik Mondal — Animated Engineering Portfolio

An interactive portfolio where an "AI builder" composes the site live in front of the visitor. A prompt is typed, a workspace is set up, and a six-page engineering book is written, page by page, before a celebration reveals the finished book — which can then be browsed, flipped and themed.

The content is the portfolio of **Koushik Mondal — Senior Software Engineer | Frontend Architect** (React, Next.js, TypeScript; enterprise and space-software platforms).

## Experience flow

The whole experience is a scripted sequence driven by a single store (`stage`):

| Stage | What the visitor sees |
| --- | --- |
| `landing` | Auto-typed prompt, an animated cursor clicks *Send* over a constellation background. |
| `setup` | Orbital "setting up workspace" screen: 4 agents, 8 steps, project and stack summary. |
| `building` | Split screen. Left: chapter stepper and AI chat (prompt → thinking checklist → response). Right: the 3D book opens and each page is typed and drawn live, with skeleton placeholders for sections not built yet. |
| `celebration` | Full-screen success animation (drawn check, glow, confetti) — no text. |
| `finale` | The finished book enters full screen; theme pills, Resume and Replay roam the viewport. |

**The book** has 3 chapters and 6 pages: executive summary, career flow, tech stack, frontend architecture, Antaris case study, and experience/projects/contact. It is a two-page spread with real drag-to-flip 3D page turning from 768px up, and a single-page flip on smaller screens.

## Features

- **Live build sequence** — typing, delays, cursor clicks and diagram drawing are all orchestrated from `src/utils/buildSequenceRunner.ts`; pacing lives in `src/config/animationConstants.ts`.
- **Playback controls** — the *Controls* badge (next to *Skip Build*) turns on a 30% | 40% | 30% hover overlay: left slows down (0.5×), right speeds up (2×, 4×), centre pauses/resumes. A shared virtual clock (`src/utils/playbackClock.ts`) drives sequence timers and framer-motion, so everything pauses and scales together.
- **8 colour themes** — Obsidian & Emerald, Graphite & Amber, Zinc & Violet Glass, Midnight & Sapphire, Crimson & Rose, Mono Silver, Lime Terminal, Aqua Teal. Theme is persisted and applied through CSS variables.
- **Roaming pills** — one pill per theme from the landing screen onward (plus Resume and Replay in the finale). They bounce around the viewport, avoid the book and each other, freeze while the book is open or playback is paused, can be dragged anywhere, and always sit beneath the UI (a hovered pill rises above it).
- **Skeleton loading** — every not-yet-built section shows a shimmering placeholder while another is being typed.
- **Resume download** — a one-page PDF served from `public/koushiks-resume.pdf`, downloaded as `koushiks resume.pdf`.
- **Reduced motion** — users with `prefers-reduced-motion` skip straight to the finished book.

## Tech stack

- [Next.js](https://nextjs.org) 16 (App Router) · React 19 · TypeScript 5
- Tailwind CSS 4 (`@tailwindcss/turbopack`)
- framer-motion 14 (layout, shared-element and SVG path animations)
- zustand 5 (build, theme and playback stores)
- lucide-react icons
- ESLint 9 with `eslint-config-next`

Diagrams are custom: DOM-measured nodes with handle-to-handle bezier edges drawn in SVG.

## Getting started

Requires Node.js 20+.

```bash
npm install
npm run dev      # http://localhost:3000
```

Other scripts:

```bash
npm run build    # production build
npm run start    # serve the production build
npm run lint     # ESLint
npx tsc --noEmit # type check
```

In development, use *Skip Build* (bottom-right) to jump straight to the finished book.

## Project structure

```text
src/
├── app/            # App Router: layout, page, global CSS and theme variable blocks
├── components/
│   ├── builder/    # Landing, setup, chat panel, chapter stepper, celebration, playback controls, PortfolioStudio
│   ├── book/       # BookStage (3D book), pages/, diagram/, skeleton/, floating pills, live typing
│   └── common/     # FloatingPill, SpiderWebBackground, SocialIcon
├── config/         # animationConstants.ts (all timings), floatingPillsConfig.ts (pill physics)
├── data/           # resumeData.ts, techStackData.ts, bookDiagramsData.ts, builderSteps.ts
├── hooks/          # useBuildSequence, useBookDragFlip, useFreeRoamingPills, useFollowTypingScroll, …
├── store/          # useBuilderStore, useThemeStore, usePlaybackStore
├── styles/         # themes.ts, uiClasses.ts
├── types/          # Shared TypeScript types
└── utils/          # buildSequenceRunner, sequenceTiming, playbackClock, helpers
public/
├── avatar.jpg
└── koushiks-resume.pdf
```

## Customising the content

- **Profile, skills, experience, recognition, education, contact links** → `src/data/resumeData.ts`
- **Tech stack layers and tool descriptions** → `src/data/techStackData.ts`
- **Diagram nodes/edges and the Antaris case study** → `src/data/bookDiagramsData.ts`
- **Setup steps, chapter prompts and AI responses** → `src/data/builderSteps.ts`
- **Typing speeds, pauses and holds** → `src/config/animationConstants.ts`
- **Themes** → add an entry in `src/styles/themes.ts`, a matching `[data-theme="…"]` block in `src/app/globals.css`, and the id in `src/types/portfolio.ts`
- **Resume** → replace `public/koushiks-resume.pdf`; the download file name is set by `RESUME_DOWNLOAD_NAME` in `resumeData.ts`

## Deployment

Any Next.js host works; [Vercel](https://vercel.com) is the simplest. Run `npm run build` locally first to confirm the production build passes.
