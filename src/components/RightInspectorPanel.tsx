import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Info,
  PlayCircle,
  Sparkles,
  Terminal,
} from 'lucide-react';
import {
  countHTM,
  countSTM,
  formatSequence,
  invertSequence,
  safeParseAlgorithm,
  type ParsedMove,
} from '../core/parser';
import type { CFOPCase } from '../data';
import { MASTERY_LABELS, type MasteryStatus } from '../hooks/useMasteryProgress';
import { CaseDiagram } from './CaseDiagram';

interface RightInspectorPanelProps {
  readonly selectedCase: CFOPCase;
  readonly activeAlgIndex: number;
  readonly onSelectAlgIndex: (index: number) => void;
  readonly activeMoves: readonly ParsedMove[];
  readonly activeSetupMoves: readonly ParsedMove[];
  readonly isCustomMode: boolean;
  readonly onApplyCustomAlgorithm: (notation: string) => void;
  readonly onExitCustomMode: () => void;
  readonly masteryStatus: MasteryStatus;
  readonly onMasteryChange: (status: MasteryStatus) => void;
}

const MASTERY_ORDER: readonly MasteryStatus[] = ['unlearned', 'learning', 'mastered'];

export function RightInspectorPanel({
  selectedCase,
  activeAlgIndex,
  onSelectAlgIndex,
  activeMoves,
  activeSetupMoves,
  isCustomMode,
  onApplyCustomAlgorithm,
  onExitCustomMode,
  masteryStatus,
  onMasteryChange,
}: RightInspectorPanelProps) {
  const [copiedField, setCopiedField] = useState<'alg' | 'setup' | null>(null);
  const [sandboxInput, setSandboxInput] = useState<string>("R U R' U' R' F R2 U' R' U' R U R' F'");

  const activeStm = useMemo(() => countSTM(activeMoves), [activeMoves]);
  const activeHtm = useMemo(() => countHTM(activeMoves), [activeMoves]);
  const activeAlgString = useMemo(() => formatSequence(activeMoves), [activeMoves]);
  const activeSetupString = useMemo(() => formatSequence(activeSetupMoves), [activeSetupMoves]);

  const sandboxParsed = useMemo(() => safeParseAlgorithm(sandboxInput), [sandboxInput]);
  const sandboxInverse = useMemo(() => {
    if (!sandboxParsed.ok) {
      return '';
    }
    return formatSequence(invertSequence(sandboxParsed.moves));
  }, [sandboxParsed]);

  const handleCopy = (field: 'alg' | 'setup', text: string) => {
    void navigator.clipboard?.writeText(text);
    setCopiedField(field);
    window.setTimeout(() => {
      setCopiedField((curr) => (curr === field ? null : curr));
    }, 1500);
  };

  return (
    <aside className="flex h-full w-[348px] shrink-0 flex-col border-l border-slate-800/90 bg-slate-950">
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {/* Case Overview Header */}
        <div className="rounded-xl border border-slate-800/90 bg-slate-900/50 p-3.5">
          <div className="flex items-start gap-3">
            <CaseDiagram mask={selectedCase.recognitionMask} size={76} className="shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="rounded bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-300">
                  {selectedCase.stage}
                </span>
                <span className="truncate rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                  {selectedCase.group}
                </span>
              </div>
              <h2 className="mt-1.5 font-mono text-base font-bold text-white">
                {selectedCase.id}
              </h2>
              <p className="text-xs text-slate-300">{selectedCase.name}</p>
            </div>
          </div>

          {/* Mastery Status Segmented Control */}
          <div className="mt-3.5">
            <span className="mb-1.5 block text-[11px] font-medium text-slate-400">
              学习进度（自动持久化至 localStorage）
            </span>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-950 p-1">
              {MASTERY_ORDER.map((st) => {
                const active = masteryStatus === st;
                const activeClass =
                  st === 'mastered'
                    ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                    : st === 'learning'
                      ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40'
                      : 'bg-slate-800 text-slate-200 ring-1 ring-slate-700';

                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => onMasteryChange(st)}
                    className={`rounded-md py-1 text-xs font-medium transition ${
                      active ? activeClass : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {MASTERY_LABELS[st]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Metrics & Setup State */}
        <div className="space-y-2.5 rounded-xl border border-slate-800/90 bg-slate-900/50 p-3.5">
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2 text-center">
              <div className="font-mono text-base font-bold text-sky-300">{activeStm}</div>
              <div className="text-[10px] text-slate-500">STM 步数</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2 text-center">
              <div className="font-mono text-base font-bold text-slate-200">{activeHtm}</div>
              <div className="text-[10px] text-slate-500">HTM 步数</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2 text-center">
              <div className="font-mono text-base font-bold text-slate-200">
                {activeMoves.length}
              </div>
              <div className="text-[10px] text-slate-500">总 Token</div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-800/80 bg-slate-950/70 p-2.5">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-400">
                前置态公式（setup = alg⁻¹）
              </span>
              <button
                type="button"
                onClick={() => handleCopy('setup', activeSetupString)}
                className="inline-flex items-center gap-1 text-[10px] text-slate-400 hover:text-sky-300"
              >
                {copiedField === 'setup' ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" />
                    <span className="text-emerald-400">已复制</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>复制</span>
                  </>
                )}
              </button>
            </div>
            <p className="break-words font-mono text-[11px] leading-relaxed text-slate-300">
              {activeSetupString || '（空序列）'}
            </p>
          </div>
        </div>

        {/* Recognition & AUF Note */}
        <div className="rounded-xl border border-slate-800/90 bg-slate-900/50 p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-200">
            <Info className="h-3.5 w-3.5 text-sky-400" />
            <span>识别特征与 AUF 备注</span>
          </div>
          <p className="text-xs leading-relaxed text-slate-300">
            {selectedCase.aufNote ?? '观察顶面与侧面色块分布，确认前置朝向后执行公式。'}
          </p>
          <div className="mt-2.5 flex items-center gap-3 border-t border-slate-800/80 pt-2 font-mono text-[10px] text-slate-500">
            <span>TOP: {selectedCase.recognitionMask.top}</span>
            <span>SIDE: {selectedCase.recognitionMask.side}</span>
          </div>
        </div>

        {/* Multi-Algorithm Selector */}
        <div className="rounded-xl border border-slate-800/90 bg-slate-900/50 p-3.5">
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span>标准与备选公式 ({selectedCase.algorithms.length})</span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('alg', activeAlgString)}
              className="inline-flex items-center gap-1 text-[10px] text-slate-400 hover:text-sky-300"
            >
              {copiedField === 'alg' ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  <span className="text-emerald-400">已复制当前</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>复制当前</span>
                </>
              )}
            </button>
          </div>

          {isCustomMode && (
            <div className="mb-2.5 flex items-center justify-between rounded-lg border border-fuchsia-500/40 bg-fuchsia-500/10 px-2.5 py-1.5 text-[11px] text-fuchsia-200">
              <span>当前处于自定义沙盒公式模式</span>
              <button
                type="button"
                onClick={onExitCustomMode}
                className="underline hover:text-white"
              >
                返回案例
              </button>
            </div>
          )}

          <div className="space-y-2">
            {selectedCase.algorithms.map((alg, idx) => {
              const isSelected = !isCustomMode && idx === activeAlgIndex;
              return (
                <button
                  key={`${selectedCase.id}-alg-${idx}`}
                  type="button"
                  onClick={() => onSelectAlgIndex(idx)}
                  className={`w-full rounded-lg border p-2.5 text-left transition ${
                    isSelected
                      ? 'border-sky-500/60 bg-sky-500/15 ring-1 ring-sky-500/30'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-200">
                      {idx === 0 ? '主推公式' : `备选公式 #${idx + 1}`}
                    </span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                      {alg.moveCountSTM} STM
                    </span>
                  </div>
                  <p className="break-words font-mono text-xs leading-relaxed text-white">
                    {alg.notation}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {alg.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-slate-800/90 px-1.5 py-0.5 text-[10px] text-slate-400"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Singmaster Parser & Sandbox Tester */}
        <div className="rounded-xl border border-slate-800/90 bg-slate-900/50 p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-200">
            <Terminal className="h-3.5 w-3.5 text-emerald-400" />
            <span>自定义 Singmaster 沙盒解析</span>
          </div>

          <textarea
            rows={2}
            value={sandboxInput}
            onChange={(e) => setSandboxInput(e.target.value)}
            placeholder="输入空格分隔的标准 Singmaster 公式，如 R U R' U' M2 x"
            className="w-full resize-none rounded-lg border border-slate-800 bg-slate-950 p-2 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:border-sky-500/60 focus:outline-none"
          />

          {sandboxParsed.ok ? (
            <div className="mt-2 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="inline-flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  解析通过 · {sandboxParsed.moves.length} Token / {countSTM(sandboxParsed.moves)} STM
                </span>
              </div>
              {sandboxInverse && (
                <p className="truncate font-mono text-[10px] text-slate-500" title={sandboxInverse}>
                  逆公式：{sandboxInverse}
                </p>
              )}
              <button
                type="button"
                disabled={sandboxParsed.moves.length === 0}
                onClick={() => onApplyCustomAlgorithm(sandboxInput)}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 py-1.5 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <PlayCircle className="h-3.5 w-3.5" />
                <span>载入 3D 魔方演示（自动生成前置态）</span>
              </button>
            </div>
          ) : (
            <div className="mt-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-2.5 text-[11px] text-rose-200">
              <div className="flex items-center gap-1.5 font-semibold text-rose-300">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {sandboxParsed.error.code}（索引 {sandboxParsed.error.index}）
                </span>
              </div>
              <p className="mt-1 leading-relaxed text-rose-200/90">
                {sandboxParsed.error.message}
              </p>
              <div className="mt-1.5 overflow-x-auto rounded bg-slate-950/90 px-2 py-1 font-mono text-[11px] text-slate-300">
                <span>{sandboxInput.slice(0, sandboxParsed.error.index)}</span>
                <span className="rounded bg-rose-500/40 px-0.5 text-white underline decoration-rose-400">
                  {sandboxInput.slice(
                    sandboxParsed.error.index,
                    sandboxParsed.error.index + Math.max(sandboxParsed.error.length, 1)
                  )}
                </span>
                <span>
                  {sandboxInput.slice(
                    sandboxParsed.error.index + Math.max(sandboxParsed.error.length, 1)
                  )}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
