/** True when this document runs inside another page, i.e. the scaled stage iframe. */
export function isEmbeddedInFrame(): boolean {
  return window.self !== window.top;
}

/**
 * Subscribes to anything that can change the viewport's size or orientation.
 * Returns the unsubscribe function, as `useSyncExternalStore` expects.
 */
export function subscribeToViewportChanges(onChange: () => void): () => void {
  window.addEventListener('resize', onChange);
  window.addEventListener('orientationchange', onChange);
  return () => {
    window.removeEventListener('resize', onChange);
    window.removeEventListener('orientationchange', onChange);
  };
}
