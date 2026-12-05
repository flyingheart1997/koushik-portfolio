export type SetupAgentId = 'planner' | 'ui' | 'motion' | 'qa';

export interface SetupAgentConfig {
  id: SetupAgentId;
  name: string;
  role: string;
}

export interface SetupStepConfig {
  id: string;
  /** Short caption under the node in the orbital ring. */
  label: string;
  title: string;
  /** One factual line shown while the step is running. */
  detail: string;
  agentId: SetupAgentId;
  targetProgress: number;
  targetFiles: number;
}

export interface SetupSpecRow {
  label: string;
  value: string;
}

export interface BookSpreadBuildStep {
  spreadNumber: 1 | 2 | 3;
  title: string;
  prompt: string;
  thinkingSteps: string[];
  aiResponseLead: string;
  aiResponseBullets: string[];
}

export const LANDING_PROMPT =
  'Create an interactive engineering book portfolio for Koushik Mondal — Senior Software Engineer & Frontend Architect.';

export const SETUP_PROJECT_NAME = 'Engineering monograph';

/** Stack the project is scaffolded with (mirrors package.json). */
export const SETUP_SPEC_ROWS: SetupSpecRow[] = [
  { label: 'Framework', value: 'Next.js 16 · App Router' },
  { label: 'Language', value: 'TypeScript 5' },
  { label: 'Styling', value: 'Tailwind CSS v4' },
  { label: 'Motion', value: 'Framer Motion 14' },
  { label: 'State', value: 'Zustand 5' },
  { label: 'Deliverable', value: '6-page interactive book' },
];

export const SETUP_AGENTS: SetupAgentConfig[] = [
  { id: 'planner', name: 'Planner', role: 'Structure & content' },
  { id: 'ui', name: 'UI Engineer', role: 'Components & theming' },
  { id: 'motion', name: 'Motion Engineer', role: 'Book engine & diagrams' },
  { id: 'qa', name: 'QA', role: 'Final checks' },
];

export const SETUP_STEPS: SetupStepConfig[] = [
  {
    id: 'spec',
    label: 'SPEC',
    title: 'Analyse resume & define book structure',
    detail: 'Mapping the resume into 3 chapters across 6 pages',
    agentId: 'planner',
    targetProgress: 14,
    targetFiles: 3,
  },
  {
    id: 'scaffold',
    label: 'SCAFFOLD',
    title: 'Scaffold Next.js App Router project',
    detail: 'App Router, strict TypeScript, ESLint',
    agentId: 'ui',
    targetProgress: 28,
    targetFiles: 6,
  },
  {
    id: 'design',
    label: 'THEMES',
    title: 'Configure design tokens & themes',
    detail: 'Tailwind v4 tokens with Obsidian, Graphite & Zinc Glass themes',
    agentId: 'ui',
    targetProgress: 42,
    targetFiles: 9,
  },
  {
    id: 'data',
    label: 'DATA',
    title: 'Load verified resume data',
    detail: 'Experience, tech stack, awards & the Antaris case study',
    agentId: 'planner',
    targetProgress: 56,
    targetFiles: 12,
  },
  {
    id: 'book',
    label: 'BOOK ENGINE',
    title: 'Build 3D drag-to-flip book engine',
    detail: 'Perspective page flips, pointer drag & mobile single-page mode',
    agentId: 'motion',
    targetProgress: 72,
    targetFiles: 15,
  },
  {
    id: 'diagrams',
    label: 'DIAGRAMS',
    title: 'Compose animated architecture diagrams',
    detail: 'Node and edge flow graphs for career, system & platform pages',
    agentId: 'motion',
    targetProgress: 86,
    targetFiles: 18,
  },
  {
    id: 'studio',
    label: 'STUDIO',
    title: 'Bind front cover & split-screen studio',
    detail: 'Cover, AI chat panel and book stage layout',
    agentId: 'ui',
    targetProgress: 94,
    targetFiles: 20,
  },
  {
    id: 'verify',
    label: 'LAUNCH',
    title: 'Run final checks & launch studio',
    detail: 'Workspace ready, opening the studio canvas',
    agentId: 'qa',
    targetProgress: 100,
    targetFiles: 22,
  },
];

export const BOOK_SPREAD_STEPS: BookSpreadBuildStep[] = [
  {
    spreadNumber: 1,
    title: 'Ch. 1: Profile & Career Journey',
    prompt:
      'Open the book cover and compose Chapter I with Koushik’s 4+ years summary, awards, and a career flow diagram.',
    thinkingSteps: [
      'Unlocking front cover & opening Spread I',
      'Composing executive summary, awards & credentials',
      'Creating Engineering Growth flow nodes',
      'Connecting career progression paths',
    ],
    aiResponseLead:
      'Chapter I is live — the Front Cover unfolded into Spread I (Pages 01 & 02):',
    aiResponseBullets: [
      'Executive Summary: 4+ years React, Next.js & TypeScript architecture experience.',
      'Recognition & Education: Performance Optimization Award, Ownership Award & B.Tech CSE.',
      'Career Flow Graph: Sequential progression nodes connected across 2020 → Present.',
    ],
  },
  {
    spreadNumber: 2,
    title: 'Ch. 2: Stack Matrix & Architecture',
    prompt:
      'Turn to Chapter II and build the highlighted core technologies alongside a Senior Frontend System Architecture graph.',
    thinkingSteps: [
      'Turning spread page to Chapter II (Pages 03 & 04)',
      'Highlighting core React, Next.js, Zustand & tRPC stack',
      'Constructing Frontend System Architecture nodes',
      'Connecting architectural data, token & rendering layers',
    ],
    aiResponseLead:
      'Chapter II is complete — Spread II (Pages 03 & 04) renders the tech matrix and frontend system architecture:',
    aiResponseBullets: [
      'Highlighted Stack: Core frameworks, state management, tRPC/GraphQL & 3D/Ops tooling.',
      'System Architecture: App Shell & SSR → Design System & State Mesh → Performance & CI/CD.',
    ],
  },
  {
    spreadNumber: 3,
    title: 'Ch. 3: Experience, Projects & Contact',
    prompt:
      'Complete Chapter III with Koushik’s work experience at Antaris Space India and Geminus Tech, his key projects and architecture pillars, plus direct contact channels.',
    thinkingSteps: [
      'Turning final page to Chapter III (Pages 05 & 06)',
      'Mapping Satellite Design, Mission Design & Simulation architecture',
      'Writing Geminus Tech & all 6 Architecture Pillars',
      'Wiring structured contact grid & resume download',
    ],
    aiResponseLead:
      'All 6 pages of the engineering book are complete — expanding into full-screen mode:',
    aiResponseBullets: [
      'Antaris Space Platform: Satellite Design, Mission Design (Ground Stations, Tasks) & Simulation.',
      'Geminus Tech & 6 Pillars: Static corporate website (geminustech.com) + engineering highlights.',
      'Explore Freely: Grab any page corner to flip, or customize themes & resume with the floating pills.',
    ],
  },
];
