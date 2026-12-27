import { describe, expect, it } from 'vitest';
import {
  applyAlgorithm,
  applyMoves,
  createSolvedState,
  isCrossSolved,
  isF2LSlotSolved,
  isF2LSolved,
  isIdentityState,
  isOLLSolved,
  isSolved,
  isSolvedUpToAUF,
  type F2LSlot,
} from './cubeState';
import {
  countSTM,
  formatSequence,
  invertSequence,
  parseAlgorithm,
  SingmasterParseError,
} from './parser';
import { F2L_CASES, OLL_CASES, PLL_CASES, type CFOPCase } from '../data';

const ALL_SLOTS: readonly F2LSlot[] = ['FR', 'FL', 'BL', 'BR'];

function hasExplicitAufOrRotationNote(item: CFOPCase, tags: readonly string[]): boolean {
  const text = `${item.aufNote ?? ''} ${tags.join(' ')}`;
  return /AUF|需y|y预|预调整|旋转/i.test(text);
}

describe('Core 54-Facelet Group Kernel (cubeState.ts + parser.ts)', () => {
  it('satisfies exact group identity for all 24 Singmaster symbols × 3 modifiers', () => {
    const seq =
      "U U' U2 D D' D2 L L' L2 R R' R2 F F' F2 B B' B2 " +
      "Uw Uw' Uw2 Dw Dw' Dw2 Lw Lw' Lw2 Rw Rw' Rw2 Fw Fw' Fw2 Bw Bw' Bw2 " +
      "u u' u2 d d' d2 l l' l2 r r' r2 f f' f2 b b' b2 " +
      "M M' M2 E E' E2 S S' S2 x x' x2 y y' y2 z z' z2";

    const moves = parseAlgorithm(seq);
    expect(moves).toHaveLength(72);

    const solved = createSolvedState();
    const afterForward = applyMoves(solved, moves);
    const afterInverse = applyMoves(afterForward, invertSequence(moves));
    expect(isIdentityState(afterInverse)).toBe(true);
    expect(isSolved(afterInverse)).toBe(true);
  });

  it('satisfies 4-fold cyclic order X^4 = I and 2-fold order X2^2 = I for every symbol', () => {
    const symbols = [
      'U', 'D', 'L', 'R', 'F', 'B',
      'Uw', 'Dw', 'Lw', 'Rw', 'Fw', 'Bw',
      'u', 'd', 'l', 'r', 'f', 'b',
      'M', 'E', 'S', 'x', 'y', 'z',
    ];
    const solved = createSolvedState();
    for (const sym of symbols) {
      const m4 = applyAlgorithm(solved, `${sym} ${sym} ${sym} ${sym}`);
      expect(isIdentityState(m4), `${sym}^4 must equal Identity`).toBe(true);

      const m2x2 = applyAlgorithm(solved, `${sym}2 ${sym}2`);
      expect(isIdentityState(m2x2), `${sym}2^2 must equal Identity`).toBe(true);
    }
  });

  it('throws structured SingmasterParseError with exact index on illegal inputs', () => {
    const invalidInputs: readonly [string, string, number][] = [
      ["(R U R' U')", 'UNSUPPORTED_GROUPING', 0],
      ["R U [R' U']", 'UNSUPPORTED_GROUPING', 4],
      ['R U @ F', 'ILLEGAL_CHARACTER', 4],
      ['R U K F', 'UNKNOWN_SYMBOL', 4],
      ['R U R3 F', 'INVALID_MODIFIER', 5],
      ["R''", 'INVALID_MODIFIER', 1],
      ["RU R'", 'INVALID_MODIFIER', 1],
    ];

    for (const [input, code, index] of invalidInputs) {
      let caught: unknown;
      try {
        parseAlgorithm(input);
      } catch (err) {
        caught = err;
      }
      expect(caught).toBeInstanceOf(SingmasterParseError);
      const err = caught as SingmasterParseError;
      expect(err.detail.code).toBe(code);
      expect(err.detail.index).toBe(index);
    }
  });

  it('correctly evaluates isCrossSolved, isF2LSolved, isOLLSolved, and isSolved predicates', () => {
    const solved = createSolvedState();
    expect(isCrossSolved(solved)).toBe(true);
    expect(isF2LSolved(solved)).toBe(true);
    expect(isOLLSolved(solved)).toBe(true);
    expect(isSolved(solved)).toBe(true);

    // T-Perm: OLL solved, cube not solved
    const tPerm = applyAlgorithm(solved, "R U R' U' R' F R2 U' R' U' R U R' F'");
    expect(isF2LSolved(tPerm)).toBe(true);
    expect(isOLLSolved(tPerm)).toBe(true);
    expect(isSolved(tPerm)).toBe(false);

    // Sune: F2L solved, OLL not solved
    const sune = applyAlgorithm(solved, "R U R' U R U2 R'");
    expect(isF2LSolved(sune)).toBe(true);
    expect(isOLLSolved(sune)).toBe(false);
    expect(isSolved(sune)).toBe(false);

    // FR slot broken, Cross + FL/BL/BR intact
    const f2lCase = applyAlgorithm(solved, "R U R' U'");
    expect(isCrossSolved(f2lCase)).toBe(true);
    expect(isF2LSlotSolved(f2lCase, 'FR')).toBe(false);
    expect(isF2LSlotSolved(f2lCase, 'FL')).toBe(true);
    expect(isF2LSlotSolved(f2lCase, 'BL')).toBe(true);
    expect(isF2LSlotSolved(f2lCase, 'BR')).toBe(true);
    expect(isF2LSolved(f2lCase)).toBe(false);
  });
});

describe('F2L Dataset Verification (All 41 Cases & Alternatives)', () => {
  it('contains all 41 F2L cases', () => {
    expect(F2L_CASES).toHaveLength(41);
  });

  for (const item of F2L_CASES) {
    describe(`${item.id} (${item.name})`, () => {
      it('satisfies setup = inverse(primaryAlg) and exact STM counts', () => {
        const primary = item.algorithms[0];
        expect(primary).toBeDefined();
        if (!primary) return;

        const primaryMoves = parseAlgorithm(primary.notation);
        expect(item.setup).toBe(formatSequence(invertSequence(primaryMoves)));

        for (const alg of item.algorithms) {
          expect(countSTM(parseAlgorithm(alg.notation))).toBe(alg.moveCountSTM);
        }
      });

      item.algorithms.forEach((alg, idx) => {
        const label = idx === 0 ? 'primary' : `alt #${idx + 1}`;
        it(`[${label}] preserves Cross & other slots, solves target FR slot, and satisfies identity`, () => {
          const solved = createSolvedState();
          const afterSetup = applyAlgorithm(solved, item.setup);

          // Setup invariant: Cross intact, target FR slot unsolved, other 3 slots intact
          expect(isCrossSolved(afterSetup), `${item.id} setup broke Cross`).toBe(true);
          expect(isF2LSlotSolved(afterSetup, 'FR'), `${item.id} setup left FR already solved`).toBe(false);
          for (const other of ALL_SLOTS.filter((s) => s !== 'FR')) {
            expect(isF2LSlotSolved(afterSetup, other), `${item.id} setup broke slot ${other}`).toBe(true);
          }

          const afterAlg = applyAlgorithm(afterSetup, alg.notation);

          // F2L invariant: Cross + FR + all other 3 slots solved (i.e. full F2L solved)
          expect(isCrossSolved(afterAlg), `${item.id} [${label}] broke Cross`).toBe(true);
          expect(isF2LSlotSolved(afterAlg, 'FR'), `${item.id} [${label}] failed to solve FR slot`).toBe(true);
          for (const other of ALL_SLOTS.filter((s) => s !== 'FR')) {
            expect(isF2LSlotSolved(afterAlg, other), `${item.id} [${label}] broke slot ${other}`).toBe(true);
          }
          expect(isF2LSolved(afterAlg), `${item.id} [${label}] isF2LSolved must be true`).toBe(true);

          // Identity invariant
          if (idx === 0) {
            expect(isIdentityState(afterAlg), `${item.id} primary must return exact solved identity`).toBe(true);
          } else {
            // Alternative F2L algorithm may affect U layer differently from primary setup,
            // so assert both strict F2L solution on case.setup (above) and self-inverse identity,
            // AND report if apply(apply(solved, setup), alg) !== solved.
            const selfInv = applyAlgorithm(
              applyAlgorithm(solved, formatSequence(invertSequence(parseAlgorithm(alg.notation)))),
              alg.notation
            );
            expect(isIdentityState(selfInv), `${item.id} [${label}] self-inverse failed`).toBe(true);

            const allowsAuf = hasExplicitAufOrRotationNote(item, alg.tags);
            const solvedCheck = allowsAuf ? isSolvedUpToAUF(afterAlg) : isSolved(afterAlg);
            expect(
              solvedCheck,
              `${item.id} [${label}] (${alg.notation}): apply(setup, alg) solved F2L but U-layer differs from primary setup (not full solved identity)`
            ).toBe(true);
          }
        });
      });
    });
  }
});

describe('OLL Dataset Verification (All 57 Cases & Alternatives)', () => {
  it('contains all 57 OLL cases', () => {
    expect(OLL_CASES).toHaveLength(57);
  });

  for (const item of OLL_CASES) {
    describe(`${item.id} (${item.name})`, () => {
      it('satisfies setup = inverse(primaryAlg) and exact STM counts', () => {
        const primary = item.algorithms[0];
        expect(primary).toBeDefined();
        if (!primary) return;

        const primaryMoves = parseAlgorithm(primary.notation);
        expect(item.setup).toBe(formatSequence(invertSequence(primaryMoves)));

        for (const alg of item.algorithms) {
          expect(countSTM(parseAlgorithm(alg.notation))).toBe(alg.moveCountSTM);
        }
      });

      item.algorithms.forEach((alg, idx) => {
        const label = idx === 0 ? 'primary' : `alt #${idx + 1}`;
        it(`[${label}] satisfies OLL invariants (setup: F2L ok & !OLL; after alg: OLL ok) and identity`, () => {
          const solved = createSolvedState();
          const afterSetup = applyAlgorithm(solved, item.setup);

          expect(isF2LSolved(afterSetup), `${item.id} setup must preserve F2L`).toBe(true);
          expect(isOLLSolved(afterSetup), `${item.id} setup must have unoriented U layer`).toBe(false);

          const afterAlg = applyAlgorithm(afterSetup, alg.notation);
          expect(isOLLSolved(afterAlg), `${item.id} [${label}] (${alg.notation}) failed to orient OLL from setup`).toBe(true);

          if (idx === 0) {
            expect(isIdentityState(afterAlg), `${item.id} primary must return exact solved identity`).toBe(true);
          } else {
            const allowsAuf = hasExplicitAufOrRotationNote(item, alg.tags);
            const solvedCheck = allowsAuf ? isSolvedUpToAUF(afterAlg) : isSolved(afterAlg);
            expect(
              solvedCheck,
              `${item.id} [${label}] (${alg.notation}): apply(setup, alg) oriented OLL=${isOLLSolved(afterAlg)} but does not return full solved identity`
            ).toBe(true);
          }
        });
      });
    });
  }
});

describe('PLL Dataset Verification (All 21 Cases & Alternatives)', () => {
  it('contains all 21 PLL cases', () => {
    expect(PLL_CASES).toHaveLength(21);
  });

  for (const item of PLL_CASES) {
    describe(`${item.id} (${item.name})`, () => {
      it('satisfies setup = inverse(primaryAlg) and exact STM counts', () => {
        const primary = item.algorithms[0];
        expect(primary).toBeDefined();
        if (!primary) return;

        const primaryMoves = parseAlgorithm(primary.notation);
        expect(item.setup).toBe(formatSequence(invertSequence(primaryMoves)));

        for (const alg of item.algorithms) {
          expect(countSTM(parseAlgorithm(alg.notation))).toBe(alg.moveCountSTM);
        }
      });

      item.algorithms.forEach((alg, idx) => {
        const label = idx === 0 ? 'primary' : `alt #${idx + 1}`;
        it(`[${label}] satisfies PLL invariants (setup: OLL ok & !solved; after alg: solved / AUF)`, () => {
          const solved = createSolvedState();
          const afterSetup = applyAlgorithm(solved, item.setup);

          expect(isOLLSolved(afterSetup), `${item.id} setup must preserve OLL`).toBe(true);
          expect(isSolved(afterSetup), `${item.id} setup must not be already solved`).toBe(false);

          const afterAlg = applyAlgorithm(afterSetup, alg.notation);

          if (idx === 0) {
            expect(isIdentityState(afterAlg), `${item.id} primary must return exact solved identity`).toBe(true);
            expect(isSolved(afterAlg), `${item.id} primary must solve cube`).toBe(true);
          } else {
            expect(
              isSolvedUpToAUF(afterAlg),
              `${item.id} [${label}] (${alg.notation}) failed to solve PLL from case.setup (even up to U AUF)`
            ).toBe(true);
          }
        });
      });
    });
  }
});
