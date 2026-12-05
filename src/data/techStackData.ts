export interface TechDomainMeta {
  id: 'frontend' | 'architecture' | 'state' | 'backend' | 'viz-devops';
  layer: string;
  shortLabel: string;
  radarLabel: string;
  depth: number;
  vertexIndex: number;
  summary: string;
  archLayer: string;
  coreTags: string[];
}

export const TECH_DOMAINS_META: TechDomainMeta[] = [
  {
    id: 'frontend',
    layer: '01',
    shortLabel: 'Frontend',
    radarLabel: 'UI Core',
    depth: 96,
    vertexIndex: 0,
    summary:
      'Production React, Next.js App Router & TypeScript component systems built with reusable design tokens.',
    archLayer: 'Application Shell & Component Systems',
    coreTags: ['React.js', 'Next.js', 'TypeScript', 'Tailwind CSS'],
  },
  {
    id: 'architecture',
    layer: '02',
    shortLabel: 'Architecture',
    radarLabel: 'Arch',
    depth: 94,
    vertexIndex: 1,
    summary:
      'SSR route optimization, modular feature isolation, lazy loading boundaries, and runtime profiling.',
    archLayer: 'App Shell & Performance Optimization',
    coreTags: ['App Router', 'SSR', 'Clean Architecture', 'Performance Optimization'],
  },
  {
    id: 'state',
    layer: '03',
    shortLabel: 'State',
    radarLabel: 'State',
    depth: 92,
    vertexIndex: 2,
    summary:
      'Client state with Zustand, Redux & React Context, paired with TanStack Query server caching, optimistic updates & query keys.',
    archLayer: 'State & Data Mesh',
    coreTags: ['Zustand', 'Redux', 'React Context', 'TanStack Query'],
  },
  {
    id: 'backend',
    layer: '04',
    shortLabel: 'APIs',
    radarLabel: 'APIs',
    depth: 88,
    vertexIndex: 3,
    summary:
      'End-to-end typed tRPC procedures, GraphQL schemas, and resilient REST API service orchestration.',
    archLayer: 'State & Data Mesh / APIs',
    coreTags: ['REST APIs', 'GraphQL', 'tRPC'],
  },
  {
    id: 'viz-devops',
    layer: '05',
    shortLabel: '3D & Ops',
    radarLabel: '3D / Ops',
    depth: 90,
    vertexIndex: 4,
    summary:
      '3D CesiumJS/Three.js orbital scenes, Apache ECharts analytics, and automated Azure DevOps CI/CD.',
    archLayer: '3D Visualization & Azure CI/CD',
    coreTags: ['Apache ECharts', 'CesiumJS', 'Three.js', 'Azure DevOps'],
  },
];

/** Sentinel selection meaning "show every layer". */
export const ALL_DOMAINS_ID = 'all';

export const TECH_DOMAIN_BY_ID: Record<string, TechDomainMeta> =
  Object.fromEntries(TECH_DOMAINS_META.map((item) => [item.id, item]));

export const TOOL_ROLES: Record<string, string> = {
  'React.js': 'Component systems & hooks',
  'Next.js': 'App Router & SSR builds',
  TypeScript: 'Strict end-to-end typing',
  'JavaScript (ES6+)': 'Modern runtime & async flows',
  HTML5: 'Semantic accessible structure',
  CSS3: 'Layouts, transforms & motion',
  'Tailwind CSS': 'Utility design token styling',
  'ShadCN UI': 'Accessible UI primitives',
  'App Router': 'Nested layouts & routing',
  SSR: 'Server rendering & SEO',
  'Component-Driven Development': 'Modular UI isolation',
  'Code Splitting': 'Route-level chunking',
  'Lazy Loading': 'Deferred module loading',
  'Clean Architecture': 'Layered domain boundaries',
  'Performance Optimization': 'Render & bundle tuning',
  Zustand: 'Atomic client state stores',
  Redux: 'Structured state pipelines',
  'React Context': 'Scoped provider injection',
  'TanStack Query': 'Server cache & sync keys',
  'REST APIs': 'Resilient HTTP contracts',
  GraphQL: 'Declarative schema queries',
  tRPC: 'Typed client-server RPC',
  'Node.js': 'Tooling & backend services',
  'Express.js': 'REST endpoint middleware',
  'Apache ECharts': 'High-density telemetry plots',
  CesiumJS: '3D orbital globe simulation',
  'Three.js': 'Interactive WebGL scenes',
  'Mapbox GL': 'Custom interactive maps',
  'Azure DevOps': 'Automated CI/CD releases',
  'GitHub Actions': 'CI build & test workflows',
  'CI/CD': 'Automated release gates',
  Git: 'Branching & code reviews',
};
