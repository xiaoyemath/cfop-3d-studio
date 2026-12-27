import {
  FlipHorizontal2,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import type { ParsedMove } from '../core/parser';
import type { PlayerStatus } from '../hooks/useCubePlayer';

interface BottomControlBarProps {
  readonly moves: readonly ParsedMove[];
  readonly status: PlayerStatus;
  readonly currentStep: number;
  readonly activeTokenIndex: number | null;
  readonly canStepBackward: boolean;
  readonly canStepForward: boolean;
  readonly speed: number;
  readonly onSpeedChange: (speed: number) => void;
  readonly mirrorView: boolean;
  readonly onMirrorViewChange: (enabled: boolean) => void;
  readonly onTogglePlay: () => void;
  readonly onStepForward: () => void;
  readonly onStepBackward: () => void;
  readonly onReset: () => void;
  readonly onSeekToStep: (step: number) => void;
}

export function BottomControlBar({
  moves,
  status,
  currentStep,
  activeTokenIndex,
  canStepBackward,
  canStepForward,
  speed,
  onSpeedChange,
  mirrorView,
  onMirrorViewChange,
  onTogglePlay,
  onStepForward,
  onStepBackward,
  onReset,
  onSeekToStep,
}: BottomControlBarProps) {
  const isPlaying = status === 'PLAYING';
  const isStepping = status === 'STEPPING';

  return (
    <div className="shrink-0 border-t border-slate-800/90 bg-slate-950/95 px-4 py-3">
      {/* Interactive Token Highlight Timeline */}
      <div className="mb-3 flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => onSeekToStep(0)}
          title="跳转至前置态（第 0 步）"
          className={`shrink-0 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
            currentStep === 0 && activeTokenIndex === null
              ? 'border-sky-400/70 bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/30'
              : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200'
          }`}
        >
          前置态
        </button>

        {moves.map((token, idx) => {
          const isExecuting = activeTokenIndex === idx;
          const isCompleted = idx < currentStep && !isExecuting;
          const isNextUp = idx === currentStep && activeTokenIndex === null;

          let tokenClass =
            'border-slate-800 bg-slate-900/90 text-slate-300 hover:border-slate-600 hover:text-white';
          if (isExecuting) {
            tokenClass =
              'border-amber-400 bg-amber-500/25 text-amber-200 shadow-sm ring-2 ring-amber-400/40 scale-105';
          } else if (isCompleted) {
            tokenClass =
              'border-emerald-500/35 bg-emerald-500/15 text-emerald-300 hover:border-emerald-400/60';
          } else if (isNextUp) {
            tokenClass =
              'border-sky-400/70 bg-sky-500/20 text-sky-100 ring-1 ring-sky-400/30';
          }

          return (
            <button
              key={`${idx}-${token.raw}`}
              type="button"
              onClick={() => onSeekToStep(idx + 1)}
              title={`点击跳转至第 ${idx + 1} 步（${token.raw} 执行完毕）`}
              className={`shrink-0 rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition ${tokenClass}`}
            >
              {token.raw}
            </button>
          );
        })}

        {moves.length === 0 && (
          <span className="px-2 text-xs text-slate-500">当前无可执行公式序列</span>
        )}
      </div>

      {/* Transport Controls + Speed + Mirror Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Playback Transport Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onReset}
            title="重置至前置态 (R)"
            className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>重置</span>
          </button>

          <button
            type="button"
            onClick={onStepBackward}
            disabled={!canStepBackward}
            title="单步后退 (←)"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-200 transition hover:border-slate-700 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <SkipBack className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            disabled={isStepping || moves.length === 0}
            title={isPlaying ? '暂停 (Space)' : '播放 (Space)'}
            className={`flex h-9 min-w-[92px] items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
              isPlaying
                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="h-4 w-4 fill-current" />
                <span>暂停</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                <span>{currentStep >= moves.length && moves.length > 0 ? '重播' : '播放'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onStepForward}
            disabled={!canStepForward}
            title="单步前进 (→)"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-200 transition hover:border-slate-700 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <SkipForward className="h-4 w-4" />
          </button>
        </div>

        {/* Right: Speed Slider (0.25x - 3.0x) & Mirror View Toggle */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5 rounded-lg border border-slate-800/80 bg-slate-900/70 px-3 py-1.5">
            <Gauge className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-[11px] text-slate-400">倍速</span>
            <input
              type="range"
              min={0.25}
              max={3.0}
              step={0.25}
              value={speed}
              onChange={(e) => onSpeedChange(Number(e.target.value))}
              aria-label="播放倍速"
              className="h-1.5 w-28 cursor-pointer accent-sky-400"
            />
            <span className="w-10 text-right font-mono text-xs font-semibold text-sky-300">
              {speed.toFixed(2)}x
            </span>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={mirrorView}
            onClick={() => onMirrorViewChange(!mirrorView)}
            className={`flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-medium transition ${
              mirrorView
                ? 'border-fuchsia-500/50 bg-fuchsia-500/15 text-fuchsia-200'
                : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700 hover:text-white'
            }`}
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" />
            <span>镜像视角</span>
            <span
              className={`ml-0.5 inline-flex h-4 w-7 items-center rounded-full p-0.5 transition ${
                mirrorView ? 'bg-fuchsia-500' : 'bg-slate-700'
              }`}
            >
              <span
                className={`h-3 w-3 rounded-full bg-white transition-transform ${
                  mirrorView ? 'translate-x-3' : 'translate-x-0'
                }`}
              />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
