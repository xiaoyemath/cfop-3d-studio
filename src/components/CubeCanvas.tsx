import { useEffect, useRef } from 'react';
import { Camera, Eye, Layers } from 'lucide-react';
import type { PlayerStatus } from '../hooks/useCubePlayer';
import {
  CubeScene,
  type CubeMaskMode,
  type ICubeRendererAdapter,
} from '../renderer/CubeScene';

interface CubeCanvasProps {
  readonly rendererRef: React.MutableRefObject<ICubeRendererAdapter | null>;
  readonly onRendererReady: (ready: boolean) => void;
  readonly maskMode: CubeMaskMode;
  readonly onMaskModeChange: (mode: CubeMaskMode) => void;
  readonly mirrorView: boolean;
  readonly caseTitle: string;
  readonly caseSubtitle: string;
  readonly playerStatus: PlayerStatus;
  readonly currentStep: number;
  readonly totalSteps: number;
}

const STATUS_BADGE: Readonly<
  Record<PlayerStatus, { readonly label: string; readonly className: string }>
> = {
  IDLE: {
    label: 'IDLE · 就绪',
    className: 'bg-slate-800/90 text-slate-300 border-slate-700',
  },
  PLAYING: {
    label: 'PLAYING · 播放中',
    className: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  },
  PAUSED: {
    label: 'PAUSED · 已暂停',
    className: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  },
  STEPPING: {
    label: 'STEPPING · 单步中',
    className: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  },
};

const MASK_OPTIONS: readonly { readonly value: CubeMaskMode; readonly label: string }[] = [
  { value: 'none', label: '全彩' },
  { value: 'f2l', label: 'F2L掩码' },
  { value: 'oll', label: 'OLL掩码' },
  { value: 'pll', label: 'PLL视角' },
];

/**
 * 3D 渲染画布薄壳组件：
 * 严禁包含任何 WebGL / 矩阵 / 四元数变换逻辑，仅负责挂载与释放 ICubeRendererAdapter。
 */
export function CubeCanvas({
  rendererRef,
  onRendererReady,
  maskMode,
  onMaskModeChange,
  mirrorView,
  caseTitle,
  caseSubtitle,
  playerStatus,
  currentStep,
  totalSteps,
}: CubeCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const scene = new CubeScene(container, {
      maskMode,
      mirrorView,
    });
    rendererRef.current = scene;
    onRendererReady(true);

    return () => {
      onRendererReady(false);
      rendererRef.current = null;
      scene.dispose();
    };
    // Mount WebGL scene once; maskMode & mirrorView synchronize via dedicated adapter effects below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rendererRef, onRendererReady]);

  useEffect(() => {
    rendererRef.current?.setMaskMode(maskMode);
  }, [rendererRef, maskMode]);

  useEffect(() => {
    rendererRef.current?.setMirrorView(mirrorView);
  }, [rendererRef, mirrorView]);

  const badge = STATUS_BADGE[playerStatus];

  return (
    <div className="relative flex-1 min-h-0 overflow-hidden bg-[#0b101b]">
      {/* WebGL Mount Container */}
      <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Top Left HUD: Active Case & State Machine Badge */}
      <div className="pointer-events-none absolute left-4 top-4 flex flex-col gap-2">
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-slate-800/90 bg-slate-950/80 px-3.5 py-2 backdrop-blur-md">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight text-slate-100">
                {caseTitle}
              </span>
              <span
                className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${badge.className}`}
              >
                {badge.label}
              </span>
              {mirrorView && (
                <span className="rounded-md border border-fuchsia-500/40 bg-fuchsia-500/15 px-2 py-0.5 text-[11px] font-medium text-fuchsia-300">
                  镜像视角
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-400">{caseSubtitle}</p>
          </div>
        </div>
      </div>

      {/* Top Right HUD: Mask Mode & Reset Camera */}
      <div className="absolute right-4 top-4 flex items-center gap-2">
        <div className="flex items-center gap-1 rounded-xl border border-slate-800/90 bg-slate-950/80 p-1 backdrop-blur-md">
          <Layers className="ml-1.5 mr-0.5 h-3.5 w-3.5 text-slate-400" />
          {MASK_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => onMaskModeChange(opt.value)}
              className={`rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                maskMode === opt.value
                  ? 'bg-sky-500/25 text-sky-200 ring-1 ring-sky-500/40'
                  : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => rendererRef.current?.resetCamera()}
          title="复位 3D 观察视角"
          className="flex items-center gap-1.5 rounded-xl border border-slate-800/90 bg-slate-950/80 px-3 py-1.5 text-xs font-medium text-slate-300 backdrop-blur-md transition hover:border-slate-700 hover:bg-slate-900 hover:text-white"
        >
          <Camera className="h-3.5 w-3.5" />
          <span>复位视角</span>
        </button>
      </div>

      {/* Bottom HUD: Step Counter & Drag Hint */}
      <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] text-slate-400">
        <span className="flex items-center gap-1.5 rounded-lg bg-slate-950/70 px-2.5 py-1 backdrop-blur-sm">
          <Eye className="h-3.5 w-3.5 text-slate-500" />
          左键拖拽旋转视角 · 滚轮缩放 · 动画播放时可自由观察
        </span>
        <span className="rounded-lg border border-slate-800/80 bg-slate-950/80 px-2.5 py-1 font-mono text-slate-200 backdrop-blur-sm">
          STEP {currentStep} / {totalSteps}
        </span>
      </div>
    </div>
  );
}
