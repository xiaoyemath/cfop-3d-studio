import { useCallback, useEffect, useState } from 'react';
import { CFOP_BY_STAGE, type CFOPStage } from '../data';

export type MasteryStatus = 'unlearned' | 'learning' | 'mastered';

export const MASTERY_LABELS: Readonly<Record<MasteryStatus, string>> = {
  unlearned: '未学',
  learning: '学习中',
  mastered: '已掌握',
};

const STORAGE_KEY = 'cfop-studio:mastery-progress:v1';

function readStoredProgress(): Record<string, MasteryStatus> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return {};
    }
    const valid: Record<string, MasteryStatus> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (value === 'unlearned' || value === 'learning' || value === 'mastered') {
        valid[key] = value;
      }
    }
    return valid;
  } catch {
    return {};
  }
}

export interface StageProgressSummary {
  readonly total: number;
  readonly mastered: number;
  readonly learning: number;
  readonly unlearned: number;
}

export function useMasteryProgress() {
  const [progressMap, setProgressMap] = useState<Record<string, MasteryStatus>>(() =>
    readStoredProgress()
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progressMap));
    } catch {
      // Ignore quota or private-browsing storage errors
    }
  }, [progressMap]);

  const getStatus = useCallback(
    (caseId: string): MasteryStatus => progressMap[caseId] ?? 'unlearned',
    [progressMap]
  );

  const setStatus = useCallback((caseId: string, status: MasteryStatus) => {
    setProgressMap((prev) => {
      if (status === 'unlearned') {
        if (!(caseId in prev)) {
          return prev;
        }
        const next = { ...prev };
        delete next[caseId];
        return next;
      }
      if (prev[caseId] === status) {
        return prev;
      }
      return { ...prev, [caseId]: status };
    });
  }, []);

  const cycleStatus = useCallback((caseId: string) => {
    setProgressMap((prev) => {
      const current = prev[caseId] ?? 'unlearned';
      const nextStatus: MasteryStatus =
        current === 'unlearned'
          ? 'learning'
          : current === 'learning'
            ? 'mastered'
            : 'unlearned';

      if (nextStatus === 'unlearned') {
        const next = { ...prev };
        delete next[caseId];
        return next;
      }
      return { ...prev, [caseId]: nextStatus };
    });
  }, []);

  const getStageSummary = useCallback(
    (stage: CFOPStage): StageProgressSummary => {
      const cases = CFOP_BY_STAGE[stage];
      let mastered = 0;
      let learning = 0;
      for (const item of cases) {
        const st = progressMap[item.id] ?? 'unlearned';
        if (st === 'mastered') {
          mastered += 1;
        } else if (st === 'learning') {
          learning += 1;
        }
      }
      return {
        total: cases.length,
        mastered,
        learning,
        unlearned: cases.length - mastered - learning,
      };
    },
    [progressMap]
  );

  return {
    getStatus,
    setStatus,
    cycleStatus,
    getStageSummary,
  };
}
