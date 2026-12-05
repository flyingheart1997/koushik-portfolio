'use client';

import { useEffect } from 'react';
import { useThemeStore } from '@/store/useThemeStore';
import { applyThemeToDocument } from '@/utils/themeUtils';

export function useThemeSync() {
  const theme = useThemeStore((state) => state.theme);

  useEffect(() => { applyThemeToDocument(theme) }, [theme]);

  return theme;
}
