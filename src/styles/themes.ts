import type { ThemeId } from '@/types/portfolio';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  shortLabel: string;
  description: string;
  swatchPrimary: string;
  swatchSecondary: string;
}

export const THEME_OPTIONS: ThemeMeta[] = [
  {
    id: 'obsidian-emerald',
    name: 'Obsidian & Emerald',
    shortLabel: 'Obsidian',
    description: 'High-contrast developer-first aesthetic',
    swatchPrimary: '#10b981',
    swatchSecondary: '#06b6d4',
  },
  {
    id: 'graphite-amber',
    name: 'Graphite & Amber',
    shortLabel: 'Graphite',
    description: 'Editorial + modern studio vibe',
    swatchPrimary: '#f59e0b',
    swatchSecondary: '#fb7185',
  },
  {
    id: 'zinc-violet',
    name: 'Zinc & Violet Glass',
    shortLabel: 'Zinc Glass',
    description: 'Crisp, airy glassmorphic hybrid',
    swatchPrimary: '#8b5cf6',
    swatchSecondary: '#ec4899',
  },
  {
    id: 'midnight-sapphire',
    name: 'Midnight & Sapphire',
    shortLabel: 'Sapphire',
    description: 'Cool, precise engineering-blueprint feel',
    swatchPrimary: '#3b82f6',
    swatchSecondary: '#22d3ee',
  },
  {
    id: 'crimson-rose',
    name: 'Crimson & Rose',
    shortLabel: 'Crimson',
    description: 'Bold, warm editorial contrast',
    swatchPrimary: '#f43f5e',
    swatchSecondary: '#fb923c',
  },
  {
    id: 'mono-silver',
    name: 'Mono Silver',
    shortLabel: 'Silver',
    description: 'Minimal, premium and hue-free',
    swatchPrimary: '#e2e8f0',
    swatchSecondary: '#94a3b8',
  },
  {
    id: 'lime-terminal',
    name: 'Lime Terminal',
    shortLabel: 'Lime',
    description: 'Hacker-terminal glow on green-black',
    swatchPrimary: '#a3e635',
    swatchSecondary: '#22d3ee',
  },
  {
    id: 'aqua-teal',
    name: 'Aqua Teal',
    shortLabel: 'Aqua',
    description: 'Fresh, deep-water calm',
    swatchPrimary: '#14b8a6',
    swatchSecondary: '#38bdf8',
  },
];

export const DEFAULT_THEME_ID: ThemeId = 'obsidian-emerald';
