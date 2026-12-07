'use client';

import { Download, RotateCcw } from 'lucide-react';
import { FloatingPill } from '@/components/common/FloatingPill';
import { useFreeRoamingPills } from '@/hooks/useFreeRoamingPills';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useBuilderStore } from '@/store/useBuilderStore';
import { usePlaybackStore } from '@/store/usePlaybackStore';
import { useThemeStore } from '@/store/useThemeStore';
import { RESUME_DOWNLOAD_NAME, RESUME_FILE_HREF } from '@/data/resumeData';
import { THEME_OPTIONS } from '@/styles/themes';

/**
 * Coordinates the free-roaming interactive pills (one per theme, plus Resume
 * and Replay once `showActions` is set) across all open viewport
 * space outside the book perimeter, pausing smoothly on hover/drag. They
 * freeze in place while the book is open or playback is paused (still
 * draggable) and resume roaming once it is closed / resumed.
 */
interface FloatingActionPillsProps {
  /** Adds the Resume and Replay pills (finale only). */
  showActions?: boolean;
}

export function FloatingActionPills({
  showActions = false,
}: FloatingActionPillsProps) {
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);
  const replayBuild = useBuilderStore((state) => state.replayBuild);
  const activeSpread = useBuilderStore((state) => state.activeSpread);
  const activeMobilePage = useBuilderStore((state) => state.activeMobilePage);
  const stage = useBuilderStore((state) => state.stage);
  const playbackPaused = usePlaybackStore((state) => state.paused);

  // Narrow viewports never show the book (they get the scaled stage, whose inner
  // viewport is always wide), so the single-page index is only a fallback.
  const isTwoPageSpread = useMediaQuery('(min-width: 768px)');
  const isBookOpen = isTwoPageSpread ? activeSpread > 0 : activeMobilePage > 0;

  const layoutTrigger = `${stage}-${activeSpread}-${activeMobilePage}`;
  const { registerEl, getHandlers, hoveredIdx, draggingIdx } =
    useFreeRoamingPills(
      THEME_OPTIONS.length + (showActions ? 2 : 0),
      layoutTrigger,
      isBookOpen || playbackPaused
    );

  const resumeIdx = THEME_OPTIONS.length;
  const replayIdx = THEME_OPTIONS.length + 1;

  return (
    <>
      {THEME_OPTIONS.map((option, index) => {
        const handlers = getHandlers(index);
        return (
          <FloatingPill
            key={option.id}
            registerContainer={(el) => registerEl(index, el)}
            label={`Drag or click • ${option.name}`}
            active={theme === option.id}
            isHovered={hoveredIdx === index}
            isDragging={draggingIdx === index}
            onMouseEnter={handlers.onMouseEnter}
            onMouseLeave={handlers.onMouseLeave}
            onFocus={handlers.onFocus}
            onBlur={handlers.onBlur}
            onPointerDown={handlers.onPointerDown}
            onPointerMove={handlers.onPointerMove}
            onPointerUp={handlers.onPointerUp}
            wasDragged={handlers.wasDragged}
            onClick={() => setTheme(option.id)}
          >
            <span
              className="h-2.5 w-2.5 rounded-full ring-1 ring-white/25"
              style={{
                background: `linear-gradient(135deg, ${option.swatchPrimary}, ${option.swatchSecondary})`,
              }}
            />
            <span className="hidden sm:inline">{option.shortLabel}</span>
          </FloatingPill>
        );
      })}

      {/* Download Resume Pill */}
      {showActions &&
        (() => {
          const handlers = getHandlers(resumeIdx);
          return (
            <FloatingPill
              registerContainer={(el) => registerEl(resumeIdx, el)}
              label="Drag or click • Download Resume (PDF)"
              accent
              href={RESUME_FILE_HREF}
              download={RESUME_DOWNLOAD_NAME}
              isHovered={hoveredIdx === resumeIdx}
              isDragging={draggingIdx === resumeIdx}
              onMouseEnter={handlers.onMouseEnter}
              onMouseLeave={handlers.onMouseLeave}
              onFocus={handlers.onFocus}
              onBlur={handlers.onBlur}
              onPointerDown={handlers.onPointerDown}
              onPointerMove={handlers.onPointerMove}
              onPointerUp={handlers.onPointerUp}
              wasDragged={handlers.wasDragged}
            >
              <Download className="h-3.5 w-3.5 text-accent" />
              <span>Resume</span>
            </FloatingPill>
          );
        })()}

      {/* Replay Build Pill */}
      {showActions &&
        (() => {
          const handlers = getHandlers(replayIdx);
          return (
            <FloatingPill
              registerContainer={(el) => registerEl(replayIdx, el)}
              label="Drag or click • Replay build sequence"
              isHovered={hoveredIdx === replayIdx}
              isDragging={draggingIdx === replayIdx}
              onMouseEnter={handlers.onMouseEnter}
              onMouseLeave={handlers.onMouseLeave}
              onFocus={handlers.onFocus}
              onBlur={handlers.onBlur}
              onPointerDown={handlers.onPointerDown}
              onPointerMove={handlers.onPointerMove}
              onPointerUp={handlers.onPointerUp}
              wasDragged={handlers.wasDragged}
              onClick={replayBuild}
            >
              <RotateCcw className="h-3.5 w-3.5 text-accent" />
              <span>Replay</span>
            </FloatingPill>
          );
        })()}
    </>
  );
}
