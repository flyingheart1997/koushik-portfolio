export interface FlowNode {
  id: string;
  x: number; // Percentage 0..100 (left)
  y: number; // Percentage 0..100 (top)
  width: number; // Percentage 0..100
  tag: string;
  title: string;
  subtitle?: string;
  accent?: boolean;
  hasTopHandle?: boolean;
  hasBottomHandle?: boolean;
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
}

export interface MeasuredLine {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}
