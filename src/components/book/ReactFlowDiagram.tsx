'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { FlowEdge, FlowNode, MeasuredLine } from '@/types/diagram';
import { cn } from '@/utils/cn';
import { playbackSetTimeout } from '@/utils/playbackClock';
import {
  areLinesEqual,
  getEdgeDrawDurationMs,
  measureFlowLines,
  readDiagramSize,
  type DiagramSize,
} from '@/utils/diagramLayout';
import { AnimatedFlowEdgesSvg } from './diagram/AnimatedFlowEdgesSvg';
import { DIAGRAM_FRAME_CLASS, DIAGRAM_FRAME_STYLE } from './diagram/diagramFrame';
import {
  FlowDiagramSkeleton,
  SkeletonFlowNode,
} from './diagram/FlowDiagramSkeleton';
import { SequentialFlowNodeCard } from './diagram/SequentialFlowNodeCard';

export type { FlowEdge, FlowNode } from '@/types/diagram';

interface ReactFlowDiagramProps {
  nodes: FlowNode[];
  edges: FlowEdge[];
  boxesActive: boolean;
  drawEdges: boolean;
  instant?: boolean;
  heightClass?: string;
  highlightedNodeId?: string | null;
  onBoxesComplete?: () => void;
  onEdgesComplete?: () => void;
}

/**
 * Coordinates node-by-node sequential flowchart rendering and DOM-measured
 * bezier handle routing with ambient signal animation.
 */
export function ReactFlowDiagram({
  nodes,
  edges,
  boxesActive,
  drawEdges,
  instant = false,
  heightClass = 'h-[380px] sm:h-[430px]',
  highlightedNodeId = null,
  onBoxesComplete,
  onEdgesComplete,
}: ReactFlowDiagramProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [visibleNodeCount, setVisibleNodeCount] = useState(
    instant ? nodes.length : 1
  );
  const [measuredLines, setMeasuredLines] = useState<MeasuredLine[]>([]);
  const [svgSize, setSvgSize] = useState<DiagramSize>({ width: 400, height: 380 });

  const boxesNotifiedRef = useRef(false);
  const edgesNotifiedRef = useRef(false);

  const handleNodeDone = useCallback(
    (index: number) => {
      if (index + 1 < nodes.length) {
        setVisibleNodeCount((prev) => Math.max(prev, index + 2));
      } else if (!boxesNotifiedRef.current) {
        boxesNotifiedRef.current = true;
        onBoxesComplete?.();
      }
    },
    [nodes.length, onBoxesComplete]
  );

  useEffect(() => {
    if (instant && !boxesNotifiedRef.current) {
      boxesNotifiedRef.current = true;
      onBoxesComplete?.();
    }
  }, [instant, onBoxesComplete]);

  useEffect(() => {
    if (!drawEdges || edgesNotifiedRef.current) return;
    const waitMs = instant ? 50 : getEdgeDrawDurationMs(edges.length);
    return playbackSetTimeout(() => {
      if (!edgesNotifiedRef.current) {
        edgesNotifiedRef.current = true;
        onEdgesComplete?.();
      }
    }, waitMs);
  }, [drawEdges, edges.length, instant, onEdgesComplete]);

  const activeCount = instant ? nodes.length : visibleNodeCount;

  const measureEdges = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const size = readDiagramSize(container);
    if (size.width === 0 || size.height === 0) return;

    setSvgSize((prev) =>
      prev.width === size.width && prev.height === size.height ? prev : size
    );
    setMeasuredLines((prev) => {
      const next = measureFlowLines(container, nodes, edges, size);
      return areLinesEqual(prev, next) ? prev : next;
    });
  }, [nodes, edges]);

  // Re-measure whenever the container or any rendered node changes size
  // (typing text grows nodes). Layout metrics keep this transform-safe.
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    measureEdges();
    const observer = new ResizeObserver(measureEdges);
    observer.observe(container);
    container
      .querySelectorAll('[data-node-id]')
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [measureEdges, activeCount, boxesActive]);

  if (!boxesActive && !instant) {
    return <FlowDiagramSkeleton nodes={nodes} heightClass={heightClass} />;
  }

  return (
    <div
      ref={containerRef}
      className={cn(DIAGRAM_FRAME_CLASS, heightClass)}
      style={DIAGRAM_FRAME_STYLE}
    >
      <AnimatedFlowEdgesSvg
        svgSize={svgSize}
        lines={measuredLines}
        visible={instant || drawEdges}
        instant={instant}
      />

      {nodes.slice(0, activeCount).map((node, index) => (
        <SequentialFlowNodeCard
          key={node.id}
          node={node}
          instant={instant}
          isHighlighted={highlightedNodeId === node.id}
          onDone={() => handleNodeDone(index)}
        />
      ))}

      {/* Nodes still waiting for their turn show as ghosts */}
      {nodes.slice(activeCount).map((node) => (
        <SkeletonFlowNode key={node.id} node={node} />
      ))}
    </div>
  );
}
