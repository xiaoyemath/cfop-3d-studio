import { useMemo } from 'react';
import { CheckCircle2, Circle, Clock, Search, X } from 'lucide-react';
import {
  CFOP_BY_STAGE,
  getStageGroups,
  type CFOPCase,
  type CFOPStage,
} from '../data';
import {
  MASTERY_LABELS,
  type MasteryStatus,
  type StageProgressSummary,
} from '../hooks/useMasteryProgress';
import { CaseDiagram } from './CaseDiagram';

interface LeftLibraryPanelProps {
  readonly activeStage: CFOPStage;
  readonly onStageChange: (stage: CFOPStage) => void;
  readonly activeGroup: string;
  readonly onGroupChange: (group: string) => void;
  readonly searchQuery: string;
  readonly onSearchQueryChange: (query: string) => void;
  readonly masteryFilter: MasteryStatus | 'all';
  readonly onMasteryFilterChange: (filter: MasteryStatus | 'all') => void;
  readonly selectedCaseId: string;
  readonly onSelectCase: (cfopCase: CFOPCase) => void;
  readonly getMasteryStatus: (caseId: string) => MasteryStatus;
  readonly onCycleMastery: (caseId: string) => void;
  readonly stageSummary: StageProgressSummary;
}

const STAGES: readonly CFOPStage[] = ['F2L', 'OLL', 'PLL'];

const MASTERY_STYLE: Readonly<
  Record<MasteryStatus, { readonly badge: string; readonly icon: 'none' | 'clock' | 'check' }>
> = {
  unlearned: {
    badge: 'border-slate-700/80 bg-slate-800/70 text-slate-400 hover:border-slate-600 hover:text-slate-200',
    icon: 'none',
  },
  learning: {
    badge: 'border-amber-500/40 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25',
    icon: 'clock',
  },
  mastered: {
    badge: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25',
    icon: 'check',
  },
};

export function LeftLibraryPanel({
  activeStage,
  onStageChange,
  activeGroup,
  onGroupChange,
  searchQuery,
  onSearchQueryChange,
  masteryFilter,
  onMasteryFilterChange,
  selectedCaseId,
  onSelectCase,
  getMasteryStatus,
  onCycleMastery,
  stageSummary,
}: LeftLibraryPanelProps) {
  const groups = useMemo(() => getStageGroups(activeStage), [activeStage]);

  const filteredCases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CFOP_BY_STAGE[activeStage].filter((item) => {
      if (activeGroup !== 'ALL' && item.group !== activeGroup) {
        return false;
      }
      if (masteryFilter !== 'all' && getMasteryStatus(item.id) !== masteryFilter) {
        return false;
      }
      if (!q) {
        return true;
      }
      const inId = item.id.toLowerCase().includes(q);
      const inName = item.name.toLowerCase().includes(q);
      const inGroup = item.group.toLowerCase().includes(q);
      const inNote = (item.aufNote ?? '').toLowerCase().includes(q);
      const inAlgs = item.algorithms.some(
        (alg) =>
          alg.notation.toLowerCase().includes(q) ||
          alg.tags.some((t) => t.toLowerCase().includes(q))
      );
      return inId || inName || inGroup || inNote || inAlgs;
    });
  }, [activeStage, activeGroup, masteryFilter, searchQuery, getMasteryStatus]);

  const masteredPct =
    stageSummary.total > 0 ? Math.round((stageSummary.mastered / stageSummary.total) * 100) : 0;
  const learningPct =
    stageSummary.total > 0 ? Math.round((stageSummary.learning / stageSummary.total) * 100) : 0;

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-r border-slate-800/90 bg-slate-950">
      {/* Header & Stage Tabs */}
      <div className="border-b border-slate-800/80 p-3.5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h1 className="text-sm font-bold tracking-wide text-white">CFOP 3D Studio</h1>
            <p className="text-[11px] text-slate-400">标准公式库 · 119 案例全集</p>
          </div>
          <span className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] text-sky-300">
            3×3×3
          </span>
        </div>

        {/* Stage Tabs */}
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-900 p-1">
          {STAGES.map((stage) => {
            const count = CFOP_BY_STAGE[stage].length;
            const active = stage === activeStage;
            return (
              <button
                key={stage}
                type="button"
                onClick={() => onStageChange(stage)}
                className={`flex flex-col items-center rounded-lg py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-sky-500/20 text-sky-200 shadow-sm ring-1 ring-sky-500/40'
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                }`}
              >
                <span>{stage}</span>
                <span className="font-mono text-[10px] font-normal opacity-75">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Mastery Progress Bar */}
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">
              {activeStage} 掌握进度
            </span>
            <span className="font-mono text-slate-300">
              <span className="text-emerald-400">{stageSummary.mastered}</span>
              <span className="text-slate-500"> / </span>
              {stageSummary.total}
              <span className="ml-1 text-slate-500">({masteredPct}%)</span>
            </span>
          </div>
          <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="bg-emerald-500 transition-all duration-300"
              style={{ width: `${masteredPct}%` }}
            />
            <div
              className="bg-amber-400/80 transition-all duration-300"
              style={{ width: `${learningPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="space-y-2.5 border-b border-slate-800/80 p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="搜索编号、名称、标签或公式..."
            className="w-full rounded-lg border border-slate-800 bg-slate-900/90 py-1.5 pl-8 pr-7 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500/60 focus:outline-none focus:ring-1 focus:ring-sky-500/40"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchQueryChange('')}
              aria-label="清空搜索"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Shape / Group Filter */}
        <div className="flex items-center gap-2">
          <select
            aria-label="按形状或分组筛选"
            value={activeGroup}
            onChange={(e) => onGroupChange(e.target.value)}
            className="flex-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-sky-500/60 focus:outline-none"
          >
            <option value="ALL">全部分组 ({CFOP_BY_STAGE[activeStage].length})</option>
            {groups.map((grp) => (
              <option key={grp} value={grp}>
                {grp}
              </option>
            ))}
          </select>

          <select
            aria-label="按掌握状态筛选"
            value={masteryFilter}
            onChange={(e) => onMasteryFilterChange(e.target.value as MasteryStatus | 'all')}
            className="w-24 rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-xs text-slate-200 focus:border-sky-500/60 focus:outline-none"
          >
            <option value="all">全部状态</option>
            <option value="unlearned">未学</option>
            <option value="learning">学习中</option>
            <option value="mastered">已掌握</option>
          </select>
        </div>
      </div>

      {/* Case List */}
      <div className="flex-1 overflow-y-auto p-2">
        {filteredCases.length === 0 ? (
          <div className="flex h-40 flex-col items-center justify-center text-center text-xs text-slate-500">
            <p>未找到匹配的 CFOP 案例</p>
            <button
              type="button"
              onClick={() => {
                onSearchQueryChange('');
                onGroupChange('ALL');
                onMasteryFilterChange('all');
              }}
              className="mt-2 rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-300 hover:bg-slate-800"
            >
              重置筛选
            </button>
          </div>
        ) : (
          <div className="space-y-1.5">
            {filteredCases.map((item) => {
              const selected = item.id === selectedCaseId;
              const mastery = getMasteryStatus(item.id);
              const style = MASTERY_STYLE[mastery];
              const primaryAlg = item.algorithms[0];

              return (
                <div
                  key={item.id}
                  onClick={() => onSelectCase(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectCase(item);
                    }
                  }}
                  className={`group flex cursor-pointer items-center gap-2.5 rounded-xl border p-2 transition ${
                    selected
                      ? 'border-sky-500/60 bg-sky-500/10 shadow-sm'
                      : 'border-slate-800/70 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-900/90'
                  }`}
                >
                  <CaseDiagram mask={item.recognitionMask} size={44} className="shrink-0" />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate font-mono text-xs font-bold text-slate-100">
                        {item.id}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onCycleMastery(item.id);
                        }}
                        title="点击切换进度：未学 → 学习中 → 已掌握"
                        className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium transition ${style.badge}`}
                      >
                        {style.icon === 'check' && <CheckCircle2 className="h-2.5 w-2.5" />}
                        {style.icon === 'clock' && <Clock className="h-2.5 w-2.5" />}
                        {style.icon === 'none' && <Circle className="h-2.5 w-2.5" />}
                        <span>{MASTERY_LABELS[mastery]}</span>
                      </button>
                    </div>

                    <p className="mt-0.5 truncate text-[11px] text-slate-300">{item.name}</p>

                    <div className="mt-1 flex items-center justify-between gap-2 text-[10px] text-slate-500">
                      <span className="truncate rounded bg-slate-800/80 px-1.5 py-0.5 text-slate-400">
                        {item.group}
                      </span>
                      <span className="shrink-0 font-mono">
                        {primaryAlg ? `${primaryAlg.moveCountSTM} STM` : ''}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
