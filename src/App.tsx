import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BottomControlBar } from './components/BottomControlBar';
import { CubeCanvas } from './components/CubeCanvas';
import { LeftLibraryPanel } from './components/LeftLibraryPanel';
import { RightInspectorPanel } from './components/RightInspectorPanel';
import { invertSequence, parseAlgorithm, type ParsedMove } from './core/parser';
import { CFOP_BY_STAGE, PLL_CASES, type CFOPCase, type CFOPStage } from './data';
import { useCubePlayer } from './hooks/useCubePlayer';
import { useMasteryProgress, type MasteryStatus } from './hooks/useMasteryProgress';
import type { CubeMaskMode, ICubeRendererAdapter } from './renderer/CubeScene';

function defaultMaskForStage(stage: CFOPStage): CubeMaskMode {
  if (stage === 'F2L') return 'f2l';
  if (stage === 'OLL') return 'oll';
  return 'pll';
}

export function App() {
  const initialCase = PLL_CASES.find((c) => c.id === 'PLL-T') ?? PLL_CASES[0];
  if (!initialCase) {
    throw new Error('CFOP dataset is empty.');
  }

  const [activeStage, setActiveStage] = useState<CFOPStage>('PLL');
  const [activeGroup, setActiveGroup] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [masteryFilter, setMasteryFilter] = useState<MasteryStatus | 'all'>('all');

  const [selectedCase, setSelectedCase] = useState<CFOPCase>(initialCase);
  const [activeAlgIndex, setActiveAlgIndex] = useState<number>(0);
  const [customNotation, setCustomNotation] = useState<string | null>(null);

  const [speed, setSpeed] = useState<number>(1.0);
  const [mirrorView, setMirrorView] = useState<boolean>(false);
  const [maskMode, setMaskMode] = useState<CubeMaskMode>(() =>
    defaultMaskForStage(initialCase.stage)
  );
  const [rendererReady, setRendererReady] = useState<boolean>(false);

  const rendererRef = useRef<ICubeRendererAdapter | null>(null);

  const { getStatus, setStatus, cycleStatus, getStageSummary } = useMasteryProgress();

  const activeNotation = useMemo(() => {
    if (customNotation !== null) {
      return customNotation;
    }
    const alg = selectedCase.algorithms[activeAlgIndex] ?? selectedCase.algorithms[0];
    return alg ? alg.notation : '';
  }, [customNotation, selectedCase, activeAlgIndex]);

  const { algorithmMoves, setupMoves } = useMemo<{
    algorithmMoves: readonly ParsedMove[];
    setupMoves: readonly ParsedMove[];
  }>(() => {
    const parsedAlg = parseAlgorithm(activeNotation);
    const computedSetup = invertSequence(parsedAlg);
    return {
      algorithmMoves: parsedAlg,
      setupMoves: computedSetup,
    };
  }, [activeNotation]);

  const player = useCubePlayer({
    rendererRef,
    rendererReady,
    setupMoves,
    algorithmMoves,
    speed,
  });

  const handleStageChange = useCallback((nextStage: CFOPStage) => {
    setActiveStage(nextStage);
    setActiveGroup('ALL');
    setCustomNotation(null);
    const firstCase = CFOP_BY_STAGE[nextStage][0];
    if (firstCase) {
      setSelectedCase(firstCase);
      setActiveAlgIndex(0);
      setMaskMode(defaultMaskForStage(nextStage));
    }
  }, []);

  const handleSelectCase = useCallback((cfopCase: CFOPCase) => {
    setSelectedCase(cfopCase);
    setActiveAlgIndex(0);
    setCustomNotation(null);
    setMaskMode(defaultMaskForStage(cfopCase.stage));
  }, []);

  const handleSelectAlgIndex = useCallback((index: number) => {
    setCustomNotation(null);
    setActiveAlgIndex(index);
  }, []);

  const handleApplyCustomAlgorithm = useCallback((notation: string) => {
    setCustomNotation(notation);
    setMaskMode('none');
  }, []);

  const handleExitCustomMode = useCallback(() => {
    setCustomNotation(null);
    setMaskMode(defaultMaskForStage(selectedCase.stage));
  }, [selectedCase.stage]);

  // Keyboard shortcuts: Space (play/pause), ArrowRight (step forward), ArrowLeft (step back), R (reset)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.code === 'Space') {
        event.preventDefault();
        player.togglePlay();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        player.stepForward();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        player.stepBackward();
      } else if (event.key === 'r' || event.key === 'R') {
        event.preventDefault();
        player.resetToSetup();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [player]);

  const stageSummary = useMemo(
    () => getStageSummary(activeStage),
    [activeStage, getStageSummary]
  );

  const canvasTitle = customNotation
    ? '自定义沙盒演练'
    : `${selectedCase.id} · ${selectedCase.name}`;
  const canvasSubtitle = customNotation
    ? '已自动计算逆公式并置于前置态'
    : `${selectedCase.stage} / ${selectedCase.group} · 自动置于前置态（setup = alg⁻¹）`;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
      {/* Left Library & Mastery Progress */}
      <LeftLibraryPanel
        activeStage={activeStage}
        onStageChange={handleStageChange}
        activeGroup={activeGroup}
        onGroupChange={setActiveGroup}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        masteryFilter={masteryFilter}
        onMasteryFilterChange={setMasteryFilter}
        selectedCaseId={selectedCase.id}
        onSelectCase={handleSelectCase}
        getMasteryStatus={getStatus}
        onCycleMastery={cycleStatus}
        stageSummary={stageSummary}
      />

      {/* Center 3D Viewport + Bottom Timeline & Playback Controls */}
      <main className="flex min-w-0 flex-1 flex-col">
        <CubeCanvas
          rendererRef={rendererRef}
          onRendererReady={setRendererReady}
          maskMode={maskMode}
          onMaskModeChange={setMaskMode}
          mirrorView={mirrorView}
          caseTitle={canvasTitle}
          caseSubtitle={canvasSubtitle}
          playerStatus={player.status}
          currentStep={player.currentStep}
          totalSteps={player.totalSteps}
        />

        <BottomControlBar
          moves={algorithmMoves}
          status={player.status}
          currentStep={player.currentStep}
          activeTokenIndex={player.activeTokenIndex}
          canStepBackward={player.canStepBackward}
          canStepForward={player.canStepForward}
          speed={speed}
          onSpeedChange={setSpeed}
          mirrorView={mirrorView}
          onMirrorViewChange={setMirrorView}
          onTogglePlay={player.togglePlay}
          onStepForward={player.stepForward}
          onStepBackward={player.stepBackward}
          onReset={player.resetToSetup}
          onSeekToStep={player.seekToStep}
        />
      </main>

      {/* Right Case Inspector, Alternative Algorithms & Parser Sandbox */}
      <RightInspectorPanel
        selectedCase={selectedCase}
        activeAlgIndex={activeAlgIndex}
        onSelectAlgIndex={handleSelectAlgIndex}
        activeMoves={algorithmMoves}
        activeSetupMoves={setupMoves}
        isCustomMode={customNotation !== null}
        onApplyCustomAlgorithm={handleApplyCustomAlgorithm}
        onExitCustomMode={handleExitCustomMode}
        masteryStatus={getStatus(selectedCase.id)}
        onMasteryChange={(st) => setStatus(selectedCase.id, st)}
      />
    </div>
  );
}

export default App;
