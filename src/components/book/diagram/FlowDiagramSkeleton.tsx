import type { FlowNode } from '@/types/diagram';
import { cn } from '@/utils/cn';
import { SkeletonLine } from '../skeleton/Skeleton';
import { DIAGRAM_FRAME_CLASS, DIAGRAM_FRAME_STYLE } from './diagramFrame';

/**
 * Ghost of a flowchart node at its final position, replaced by the real card
 * once that node starts being written. Deliberately has no `data-node-id`, so
 * edge measurement never mistakes it for a rendered node.
 */
export function SkeletonFlowNode({ node }: { node: FlowNode }) {
  return (
    <div
      aria-hidden
      style={{
        left: `${node.x}%`,
        top: `${node.y}%`,
        width: `${node.width}%`,
      }}
      className="absolute -translate-x-1/2 -translate-y-1/2 space-y-1.5 rounded-lg border border-border-subtle bg-surface/50 px-2.5 py-2"
    >
      <SkeletonLine className="h-1.5 w-1/3" />
      <SkeletonLine className="h-2.5 w-4/5" />
      {node.subtitle && <SkeletonLine className="h-1.5 w-3/5" />}
    </div>
  );
}

interface FlowDiagramSkeletonProps {
  nodes: FlowNode[];
  heightClass?: string;
}

/** Empty flowchart canvas that already shows where every node will land. */
export function FlowDiagramSkeleton({
  nodes,
  heightClass,
}: FlowDiagramSkeletonProps) {
  return (
    <div
      aria-hidden
      className={cn(DIAGRAM_FRAME_CLASS, heightClass)}
      style={DIAGRAM_FRAME_STYLE}
    >
      {nodes.map((node) => (
        <SkeletonFlowNode key={node.id} node={node} />
      ))}
    </div>
  );
}
