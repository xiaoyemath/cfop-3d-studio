import { F2L_CASES } from './f2l';
import { OLL_CASES } from './oll';
import { PLL_CASES } from './pll';
import type { CFOPCase, CFOPStage } from './types';

export type { CFOPAlgorithm, CFOPCase, CFOPStage, RecognitionMask } from './types';
export { F2L_CASES } from './f2l';
export { OLL_CASES } from './oll';
export { PLL_CASES } from './pll';

export const CFOP_BY_STAGE: Readonly<Record<CFOPStage, readonly CFOPCase[]>> = {
  F2L: F2L_CASES,
  OLL: OLL_CASES,
  PLL: PLL_CASES,
};

export const ALL_CFOP_CASES: readonly CFOPCase[] = [
  ...F2L_CASES,
  ...OLL_CASES,
  ...PLL_CASES,
];

export function getStageGroups(stage: CFOPStage): string[] {
  const seen = new Set<string>();
  const groups: string[] = [];
  for (const item of CFOP_BY_STAGE[stage]) {
    if (!seen.has(item.group)) {
      seen.add(item.group);
      groups.push(item.group);
    }
  }
  return groups;
}

export function findCaseById(id: string): CFOPCase | undefined {
  return ALL_CFOP_CASES.find((c) => c.id === id);
}
