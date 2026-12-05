import { DEFAULT_THEME_ID, THEME_OPTIONS, type ThemeMeta } from '@/styles/themes';
import type { ThemeId } from '@/types/portfolio';

export function getThemeMeta(themeId: ThemeId): ThemeMeta {
  return (
    THEME_OPTIONS.find((theme) => theme.id === themeId) ??
    THEME_OPTIONS.find((theme) => theme.id === DEFAULT_THEME_ID)!
  );
}

export function applyThemeToDocument(themeId: ThemeId): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', themeId);
}
