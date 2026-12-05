import { ANIMATION_TIMINGS } from '@/config/animationConstants';
import type { FlowEdge, FlowNode, MeasuredLine } from '@/types/diagram';

export interface DiagramSize {
  width: number;
  height: number;
}

/**
 * Reads the container's untransformed content box (excludes borders).
 * `clientWidth/Height` ignore CSS transforms, so the result stays correct while
 * the page is mid-flip inside a 3D-rotated or mirrored book leaf.
 */
export function readDiagramSize(container: HTMLElement): DiagramSize {
  return { width: container.clientWidth, height: container.clientHeight };
}

/**
 * Computes edge endpoints from node percentage coordinates plus each node's
 * layout height (`offsetHeight`), never from `getBoundingClientRect`.
 * Layout metrics are immune to rotation, mirroring, perspective and scale,
 * so lines are identical on the flipping leaf and on the settled page.
 */
export function measureFlowLines(
  container: HTMLElement,
  nodes: FlowNode[],
  edges: FlowEdge[],
  size: DiagramSize
): MeasuredLine[] {
  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const heightById = new Map<string, number>();

  container.querySelectorAll<HTMLElement>('[data-node-id]').forEach((el) => {
    const id = el.dataset.nodeId;
    if (id) heightById.set(id, el.offsetHeight);
  });

  const lines: MeasuredLine[] = [];
  for (const edge of edges) {
    const source = nodeById.get(edge.source);
    const target = nodeById.get(edge.target);
    const sourceHeight = heightById.get(edge.source);
    const targetHeight = heightById.get(edge.target);

    if (!source?.hasBottomHandle || !target?.hasTopHandle) continue;
    if (sourceHeight === undefined || targetHeight === undefined) continue;

    lines.push({
      id: edge.id,
      x1: (source.x / 100) * size.width,
      y1: (source.y / 100) * size.height + sourceHeight / 2,
      x2: (target.x / 100) * size.width,
      y2: (target.y / 100) * size.height - targetHeight / 2,
    });
  }

  return lines;
}

/**
 * Cheap structural comparison so identical measurements never trigger a re-render.
 */
export function areLinesEqual(a: MeasuredLine[], b: MeasuredLine[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((line, i) => {
    const other = b[i];
    return (
      line.id === other.id &&
      line.x1 === other.x1 &&
      line.y1 === other.y1 &&
      line.x2 === other.x2 &&
      line.y2 === other.y2
    );
  });
}

/**
 * Total time (ms) the staggered edge-draw animation needs, plus a small settle
 * margin, so completion signals fire only after the last line has finished.
 */
export function getEdgeDrawDurationMs(edgeCount: number): number {
  const staggerSec =
    Math.max(0, edgeCount - 1) * ANIMATION_TIMINGS.DIAGRAM_EDGE_STAGGER_SEC;
  return Math.round(
    (ANIMATION_TIMINGS.DIAGRAM_EDGE_DRAW_SEC + staggerSec) * 1000 + 150
  );
}
