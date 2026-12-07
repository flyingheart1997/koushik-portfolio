'use client';

import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useLockDocumentScroll } from '@/hooks/useLockDocumentScroll';
import { useMirrorStageRotation } from '@/hooks/useMirrorStageRotation';
import { useMirrorStageTheme } from '@/hooks/useMirrorStageTheme';
import { useStageLayout } from '@/hooks/useStageLayout';
import type { StageLayout } from '@/utils/stageLayout';

const STAGE_TITLE = 'Koushik Mondal — interactive portfolio';
const STAGE_FADE_IN = 'opacity 0.4s ease';

/**
 * On small screens, shows the full desktop experience inside a same-origin
 * iframe that is scaled to fit the screen (and turned on its side on phones
 * held upright). The iframe gives the app a real desktop-sized viewport, so
 * every breakpoint, viewport unit and pointer coordinate keeps working
 * untouched. Large screens render `children` directly.
 */
export function ResponsiveStage({ children }: { children: ReactNode }) {
  const layout = useStageLayout();
  if (layout) return <ScaledStage layout={layout} />;

  // The server can't tell phones from desktops, so its HTML contains the app.
  // Hide it by CSS below the stage breakpoint so phones never paint the raw
  // desktop layout before the scaled stage takes over. Inside the stage
  // iframe the viewport is always wide, so the app shows there.
  return <div className="max-lg:hidden">{children}</div>;
}

function ScaledStage({ layout }: { layout: StageLayout }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const { stageWidth, stageHeight, scale, rotated, availWidth, availHeight } =
    layout;

  useMirrorStageTheme(frameRef, isLoaded);
  useMirrorStageRotation(frameRef, isLoaded, rotated);
  useLockDocumentScroll();

  // Centre the scaled stage inside the (possibly rotated) available area.
  const offsetX = (availWidth - stageWidth * scale) / 2;
  const offsetY = (availHeight - stageHeight * scale) / 2;

  return (
    <div className="fixed inset-0 overflow-hidden bg-primary-bg">
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: availWidth,
          height: availHeight,
          transformOrigin: '0 0',
          // Rotating 90° clockwise about the top-left sends the box off to the
          // left, so shift it back by its own height (the screen width).
          transform: rotated
            ? `translateX(${availHeight}px) rotate(90deg)`
            : undefined,
        }}
      >
        <iframe
          ref={frameRef}
          src="/"
          title={STAGE_TITLE}
          onLoad={() => setIsLoaded(true)}
          style={{
            position: 'absolute',
            top: offsetY,
            left: offsetX,
            width: stageWidth,
            height: stageHeight,
            border: 0,
            transformOrigin: '0 0',
            transform: `scale(${scale})`,
            opacity: isLoaded ? 1 : 0,
            transition: STAGE_FADE_IN,
          }}
        />
      </div>
    </div>
  );
}
