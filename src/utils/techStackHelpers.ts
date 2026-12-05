import { resumeData } from '@/data/resumeData';
import { TECH_DOMAIN_BY_ID, type TechDomainMeta } from '@/data/techStackData';
import type { SkillCategory } from '@/types/portfolio';

export interface SkillDomainWithMeta extends SkillCategory {
  startIndex: number;
  meta: TechDomainMeta;
}

export function getSkillDomainsWithMeta(): SkillDomainWithMeta[] {
  return resumeData.skills.reduce<SkillDomainWithMeta[]>((acc, category) => {
    const prev = acc[acc.length - 1];
    const startIndex = prev ? prev.startIndex + prev.items.length : 0;
    const meta = TECH_DOMAIN_BY_ID[category.id];
    if (meta) {
      acc.push({ ...category, startIndex, meta });
    }
    return acc;
  }, []);
}

export function getTotalSkillCount(domains: SkillDomainWithMeta[]): number {
  return domains.reduce((sum, cat) => sum + cat.items.length, 0);
}

export function findSkillDomainByTool(
  domains: SkillDomainWithMeta[],
  toolName: string | null
): SkillDomainWithMeta | undefined {
  if (!toolName) return undefined;
  const target = toolName.toLowerCase();
  return domains.find((cat) =>
    cat.items.some((item) => item.toLowerCase() === target)
  );
}

export function getPentagonPoint(
  vertexIndex: number,
  totalVertices: number,
  radius: number,
  cx = 120,
  cy = 96
): { x: number; y: number } {
  const angle = ((Math.PI * 2) / totalVertices) * vertexIndex - Math.PI / 2;
  return {
    x: cx + Math.cos(angle) * radius,
    y: cy + Math.sin(angle) * radius,
  };
}
