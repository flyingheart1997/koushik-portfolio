'use client';

import { useEffect } from 'react';

/** Stops page scrolling and overscroll bounce while a fixed full-screen view owns the viewport. */
export function useLockDocumentScroll() {
  useEffect(() => {
    const { body, documentElement } = document;
    const previousBody = body.style.overflow;
    const previousHtml = documentElement.style.overflow;
    body.style.overflow = 'hidden';
    documentElement.style.overflow = 'hidden';
    return () => {
      body.style.overflow = previousBody;
      documentElement.style.overflow = previousHtml;
    };
  }, []);
}
