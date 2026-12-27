import { useCallback, useEffect, useRef, useState } from 'react';
import { invertMove, type ParsedMove } from '../core/parser';
import type { ICubeRendererAdapter } from '../renderer/CubeScene';

export type PlayerStatus = 'IDLE' | 'PLAYING' | 'PAUSED' | 'STEPPING';

export interface UseCubePlayerParams {
  readonly rendererRef: React.MutableRefObject<ICubeRendererAdapter | null>;
  readonly rendererReady: boolean;
  readonly setupMoves: readonly ParsedMove[];
  readonly algorithmMoves: readonly ParsedMove[];
  readonly speed: number;
}

export interface UseCubePlayerResult {
  readonly status: PlayerStatus;
  readonly currentStep: number;
  readonly activeTokenIndex: number | null;
  readonly totalSteps: number;
  readonly canStepBackward: boolean;
  readonly canStepForward: boolean;
  readonly play: () => void;
  readonly pause: () => void;
  readonly togglePlay: () => void;
  readonly stepForward: () => void;
  readonly stepBackward: () => void;
  readonly seekToStep: (targetStep: number) => void;
  readonly resetToSetup: () => void;
}

const BASE_STEP_DURATION_MS = 420;

/**
 * 显式播放状态机（IDLE | PLAYING | PAUSED | STEPPING）：
 * 通过同步状态引用、执行锁与单调纪元计数器（epoch）严格防止快速连点触发并发图层重叠旋转。
 */
export function useCubePlayer({
  rendererRef,
  rendererReady,
  setupMoves,
  algorithmMoves,
  speed,
}: UseCubePlayerParams): UseCubePlayerResult {
  const [status, setStatus] = useState<PlayerStatus>('IDLE');
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [activeTokenIndex, setActiveTokenIndex] = useState<number | null>(null);

  const statusRef = useRef<PlayerStatus>('IDLE');
  const stepRef = useRef<number>(0);
  const epochRef = useRef<number>(0);
  const inFlightRef = useRef<boolean>(false);
  const pauseRequestedRef = useRef<boolean>(false);

  const setupMovesRef = useRef<readonly ParsedMove[]>(setupMoves);
  const algMovesRef = useRef<readonly ParsedMove[]>(algorithmMoves);
  const speedRef = useRef<number>(speed);

  setupMovesRef.current = setupMoves;
  algMovesRef.current = algorithmMoves;
  speedRef.current = speed;

  const setStatusSync = useCallback((next: PlayerStatus) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  const setStepSync = useCallback((next: number) => {
    stepRef.current = next;
    setCurrentStep(next);
  }, []);

  const getStepDurationMs = useCallback((): number => {
    const clampedSpeed = Math.min(Math.max(speedRef.current, 0.25), 3.0);
    return Math.max(60, Math.round(BASE_STEP_DURATION_MS / clampedSpeed));
  }, []);

  const jumpToStep = useCallback(
    (targetStep: number) => {
      const renderer = rendererRef.current;
      const moves = algMovesRef.current;
      const clamped = Math.min(Math.max(targetStep, 0), moves.length);

      epochRef.current += 1;
      pauseRequestedRef.current = false;
      inFlightRef.current = false;
      setActiveTokenIndex(null);

      if (renderer) {
        const combined = [...setupMovesRef.current, ...moves.slice(0, clamped)];
        renderer.setState(combined);
      }

      setStepSync(clamped);
      setStatusSync(clamped === 0 || clamped === moves.length ? 'IDLE' : 'PAUSED');
    },
    [rendererRef, setStatusSync, setStepSync]
  );

  useEffect(() => {
    if (!rendererReady) {
      return;
    }
    jumpToStep(0);
  }, [rendererReady, setupMoves, algorithmMoves, jumpToStep]);

  useEffect(() => {
    return () => {
      epochRef.current += 1;
      pauseRequestedRef.current = true;
      inFlightRef.current = false;
    };
  }, []);

  const play = useCallback(() => {
    const renderer = rendererRef.current;
    const moves = algMovesRef.current;
    if (!renderer || moves.length === 0) {
      return;
    }
    if (statusRef.current === 'PLAYING' || statusRef.current === 'STEPPING' || inFlightRef.current) {
      return;
    }

    if (stepRef.current >= moves.length) {
      jumpToStep(0);
    }

    const myEpoch = epochRef.current + 1;
    epochRef.current = myEpoch;
    pauseRequestedRef.current = false;
    setStatusSync('PLAYING');

    const runLoop = async () => {
      while (stepRef.current < algMovesRef.current.length) {
        if (epochRef.current !== myEpoch || pauseRequestedRef.current) {
          break;
        }

        const idx = stepRef.current;
        const nextMove = algMovesRef.current[idx];
        const activeRenderer = rendererRef.current;
        if (!nextMove || !activeRenderer) {
          break;
        }

        setActiveTokenIndex(idx);
        inFlightRef.current = true;
        await activeRenderer.enqueueMoves([nextMove], getStepDurationMs());
        inFlightRef.current = false;

        if (epochRef.current !== myEpoch) {
          return;
        }

        setStepSync(idx + 1);
      }

      setActiveTokenIndex(null);
      if (epochRef.current !== myEpoch) {
        return;
      }

      if (pauseRequestedRef.current && stepRef.current < algMovesRef.current.length) {
        setStatusSync('PAUSED');
      } else {
        pauseRequestedRef.current = false;
        setStatusSync('IDLE');
      }
    };

    void runLoop();
  }, [getStepDurationMs, jumpToStep, rendererRef, setStatusSync, setStepSync]);

  const pause = useCallback(() => {
    if (statusRef.current !== 'PLAYING') {
      return;
    }
    pauseRequestedRef.current = true;
    setStatusSync('PAUSED');
  }, [setStatusSync]);

  const togglePlay = useCallback(() => {
    if (statusRef.current === 'PLAYING') {
      pause();
    } else {
      play();
    }
  }, [pause, play]);

  const stepForward = useCallback(() => {
    const renderer = rendererRef.current;
    if (!renderer) {
      return;
    }
    if (statusRef.current === 'PLAYING' || statusRef.current === 'STEPPING' || inFlightRef.current) {
      return;
    }

    const idx = stepRef.current;
    const nextMove = algMovesRef.current[idx];
    if (!nextMove) {
      return;
    }

    const myEpoch = epochRef.current;
    setStatusSync('STEPPING');
    setActiveTokenIndex(idx);
    inFlightRef.current = true;

    const runStep = async () => {
      await renderer.enqueueMoves([nextMove], getStepDurationMs());
      inFlightRef.current = false;

      if (epochRef.current !== myEpoch) {
        return;
      }

      const nextStep = idx + 1;
      setStepSync(nextStep);
      setActiveTokenIndex(null);
      setStatusSync(nextStep >= algMovesRef.current.length ? 'IDLE' : 'PAUSED');
    };

    void runStep();
  }, [getStepDurationMs, rendererRef, setStatusSync, setStepSync]);

  const stepBackward = useCallback(() => {
    const renderer = rendererRef.current;
    if (!renderer) {
      return;
    }
    if (statusRef.current === 'PLAYING' || statusRef.current === 'STEPPING' || inFlightRef.current) {
      return;
    }

    const prevIdx = stepRef.current - 1;
    const prevMove = algMovesRef.current[prevIdx];
    if (prevIdx < 0 || !prevMove) {
      return;
    }

    const myEpoch = epochRef.current;
    const inverse = invertMove(prevMove);
    setStatusSync('STEPPING');
    setActiveTokenIndex(prevIdx);
    inFlightRef.current = true;

    const runStep = async () => {
      await renderer.enqueueMoves([inverse], getStepDurationMs());
      inFlightRef.current = false;

      if (epochRef.current !== myEpoch) {
        return;
      }

      setStepSync(prevIdx);
      setActiveTokenIndex(null);
      setStatusSync(prevIdx === 0 ? 'IDLE' : 'PAUSED');
    };

    void runStep();
  }, [getStepDurationMs, rendererRef, setStatusSync, setStepSync]);

  const seekToStep = useCallback(
    (targetStep: number) => {
      jumpToStep(targetStep);
    },
    [jumpToStep]
  );

  const resetToSetup = useCallback(() => {
    jumpToStep(0);
  }, [jumpToStep]);

  const totalSteps = algorithmMoves.length;
  const locked = status === 'PLAYING' || status === 'STEPPING';

  return {
    status,
    currentStep,
    activeTokenIndex,
    totalSteps,
    canStepBackward: !locked && currentStep > 0,
    canStepForward: !locked && currentStep < totalSteps,
    play,
    pause,
    togglePlay,
    stepForward,
    stepBackward,
    seekToStep,
    resetToSetup,
  };
}
