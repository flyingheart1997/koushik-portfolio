import type { FlowEdge, FlowNode } from '@/types/diagram';

export const CAREER_NODES: FlowNode[] = [
  {
    id: 'cit',
    x: 29,
    y: 13,
    width: 50,
    tag: '2020 • Foundation',
    title: 'B.Tech CSE (8.0 CGPA)',
    subtitle: 'Calcutta Institute of Technology',
    hasBottomHandle: true,
  },
  {
    id: 'geminus',
    x: 71,
    y: 37,
    width: 50,
    tag: 'Nov 2022 – Present',
    title: 'Geminus Tech Pvt. Ltd.',
    subtitle: 'Static Corporate Site • Next.js & Tailwind',
    hasTopHandle: true,
    hasBottomHandle: true,
  },
  {
    id: 'antaris',
    x: 29,
    y: 62,
    width: 52,
    tag: 'Feb 2023 – Present',
    title: 'Antaris Space India Pvt. Ltd.',
    subtitle: 'Satellite Design • Mission Design • Simulation',
    accent: true,
    hasTopHandle: true,
    hasBottomHandle: true,
  },
  {
    id: 'architect',
    x: 71,
    y: 87,
    width: 52,
    tag: '4+ Years • Role',
    title: 'Senior Software Engineer',
    subtitle: 'Frontend Architect & End-to-End Delivery',
    accent: true,
    hasTopHandle: true,
  },
];

export const CAREER_EDGES: FlowEdge[] = [
  { id: 'e1', source: 'cit', target: 'geminus' },
  { id: 'e2', source: 'geminus', target: 'antaris' },
  { id: 'e3', source: 'antaris', target: 'architect' },
];

export const FRONTEND_ARCH_NODES: FlowNode[] = [
  {
    id: 'app-shell',
    x: 50,
    y: 13,
    width: 78,
    tag: 'Application Shell & Rendering',
    title: 'Next.js App Router • SSR • Code Splitting',
    subtitle: 'Modular route architecture, boundary isolation & lazy loading',
    accent: true,
    hasBottomHandle: true,
  },
  {
    id: 'ui-system',
    x: 26,
    y: 50,
    width: 44,
    tag: 'Component Systems',
    title: 'Enterprise Design System',
    subtitle: 'Reusable UI primitives, accessibility & design tokens',
    hasTopHandle: true,
    hasBottomHandle: true,
  },
  {
    id: 'state-api',
    x: 74,
    y: 50,
    width: 44,
    tag: 'State & Data Mesh',
    title: 'Zustand • TanStack • tRPC',
    subtitle: 'Redux, GraphQL & resilient REST caching patterns',
    hasTopHandle: true,
    hasBottomHandle: true,
  },
  {
    id: 'quality-cicd',
    x: 50,
    y: 86,
    width: 80,
    tag: 'Performance, Quality & Delivery',
    title: 'Clean Architecture • Code Reviews • CI/CD',
    subtitle: 'Runtime profiling, maintainable standards & Azure DevOps',
    accent: true,
    hasTopHandle: true,
  },
];

export const FRONTEND_ARCH_EDGES: FlowEdge[] = [
  { id: 'fa1', source: 'app-shell', target: 'ui-system' },
  { id: 'fa2', source: 'app-shell', target: 'state-api' },
  { id: 'fa3', source: 'ui-system', target: 'quality-cicd' },
  { id: 'fa4', source: 'state-api', target: 'quality-cicd' },
];

export const SKILL_TO_ARCH_NODE: Record<string, string> = {
  'next.js': 'app-shell',
  'app router': 'app-shell',
  ssr: 'app-shell',
  'code splitting': 'app-shell',
  'lazy loading': 'app-shell',
  'react.js': 'ui-system',
  typescript: 'ui-system',
  'javascript (es6+)': 'ui-system',
  html5: 'ui-system',
  css3: 'ui-system',
  'tailwind css': 'ui-system',
  'shadcn ui': 'ui-system',
  'component-driven development': 'ui-system',
  'apache echarts': 'ui-system',
  cesiumjs: 'ui-system',
  'three.js': 'ui-system',
  'mapbox gl': 'ui-system',
  zustand: 'state-api',
  redux: 'state-api',
  'context api': 'state-api',
  'tanstack query': 'state-api',
  'rest apis': 'state-api',
  graphql: 'state-api',
  trpc: 'state-api',
  'node.js': 'state-api',
  'express.js': 'state-api',
  'clean architecture': 'quality-cicd',
  'performance optimization': 'quality-cicd',
  'azure devops': 'quality-cicd',
  'github actions': 'quality-cicd',
  'ci/cd': 'quality-cicd',
  git: 'quality-cicd',
};

export const ANTARIS_PLATFORM_NODES: FlowNode[] = [
  {
    id: 'core',
    x: 50,
    y: 23,
    width: 86,
    tag: 'Antaris Space Cloud Platform',
    title: 'Next.js • React • TypeScript • tRPC • TanStack',
    subtitle: 'Design systems, Keycloak auth, state orchestration & CI/CD',
    accent: true,
    hasBottomHandle: true,
  },
  {
    id: 'satellite',
    x: 18,
    y: 74,
    width: 30,
    tag: '01 / Build',
    title: 'Satellite Design',
    subtitle: 'Catalog, Bus & Payloads',
    hasTopHandle: true,
  },
  {
    id: 'mission',
    x: 50,
    y: 74,
    width: 30,
    tag: '02 / Plan',
    title: 'Mission Design',
    subtitle: 'Ground Stations & Tasks',
    accent: true,
    hasTopHandle: true,
  },
  {
    id: 'simulate',
    x: 82,
    y: 74,
    width: 30,
    tag: '03 / Verify',
    title: 'Simulation',
    subtitle: 'Pre-Sim, 3D & Operations',
    hasTopHandle: true,
  },
];

export const ANTARIS_PLATFORM_EDGES: FlowEdge[] = [
  { id: 'ap1', source: 'core', target: 'satellite' },
  { id: 'ap2', source: 'core', target: 'mission' },
  { id: 'ap3', source: 'core', target: 'simulate' },
];

export const ANTARIS_SUMMARY =
  'Core frontend engineer architecting scalable React, Next.js App Router, and TypeScript workspaces unifying Satellite Design, Mission Design, and Simulation workflows.';

export const ANTARIS_DELIVERABLES = [
  'Satellite design studios, hardware bus catalogs & payload setup flows.',
  'Mission modeling, scenario authoring, task planning & constraint editors.',
  'Ground station configuration, pass schedules & communication links.',
  'Pre-simulation checks, validation gates & manifest execution readiness.',
  '3D orbital scenes powered by CesiumJS, Three.js & satellite.js telemetry.',
  'Command center ops panels with Apache ECharts analytics & event logs.',
  'Next.js App Router, tRPC, TanStack Query & Keycloak httpOnly auth.',
  'Style Dictionary design tokens, shared UI kits & Azure DevOps CI/CD.',
];

export const CHANNEL_NAMES: Record<string, string> = {
  email: 'Email',
  phone: 'Phone',
  linkedin: 'LinkedIn',
  github: 'GitHub',
};
