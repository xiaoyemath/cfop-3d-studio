import {
  createParsedMove,
  parseAlgorithm,
  type FaceSymbol,
  type LayerCoord,
  type MoveSymbol,
  type ParsedMove,
  type RotationAxis,
} from './parser';

export type CubeColor = 'Y' | 'W' | 'G' | 'B' | 'R' | 'O';

export type F2LSlot = 'FR' | 'FL' | 'BL' | 'BR';

/**
 * 标准 54 面色块布局（长度恒为 54）：
 * - U: 0..8   (BL -> FR 按行，顶视)
 * - R: 9..17  (UFR -> DBR 按行，右视)
 * - F: 18..26 (UFL -> DFR 按行，前视)
 * - D: 27..35 (DFL -> DBR 按行，底视)
 * - L: 36..44 (UBL -> DFL 按行，左视)
 * - B: 45..53 (UBR -> DBL 按行，后视)
 */
export interface CubeState {
  readonly facelets: readonly CubeColor[];
}

export type FaceletMap = Readonly<Record<FaceSymbol, readonly CubeColor[]>>;

export interface RecognitionMask {
  readonly top: string;
  readonly side: string;
}

interface Vec3Int {
  readonly x: LayerCoord;
  readonly y: LayerCoord;
  readonly z: LayerCoord;
}

interface FaceletCoord {
  readonly pos: Vec3Int;
  readonly normal: Vec3Int;
}

const FACE_OFFSETS: Readonly<Record<FaceSymbol, number>> = {
  U: 0,
  R: 9,
  F: 18,
  D: 27,
  L: 36,
  B: 45,
};

const FACE_CENTERS: Readonly<Record<FaceSymbol, number>> = {
  U: 4,
  R: 13,
  F: 22,
  D: 31,
  L: 40,
  B: 49,
};

const SOLVED_FACELETS: readonly CubeColor[] = [
  'Y', 'Y', 'Y', 'Y', 'Y', 'Y', 'Y', 'Y', 'Y', // U (0..8)
  'R', 'R', 'R', 'R', 'R', 'R', 'R', 'R', 'R', // R (9..17)
  'G', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'G', // F (18..26)
  'W', 'W', 'W', 'W', 'W', 'W', 'W', 'W', 'W', // D (27..35)
  'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O', // L (36..44)
  'B', 'B', 'B', 'B', 'B', 'B', 'B', 'B', 'B', // B (45..53)
];

function negateCoord(c: LayerCoord): LayerCoord {
  if (c === 1) return -1;
  if (c === -1) return 1;
  return 0;
}

function rotateVec90(v: Vec3Int, axis: RotationAxis, sign: 1 | -1): Vec3Int {
  if (axis === 'x') {
    return sign === 1
      ? { x: v.x, y: negateCoord(v.z), z: v.y }
      : { x: v.x, y: v.z, z: negateCoord(v.y) };
  }
  if (axis === 'y') {
    return sign === 1
      ? { x: v.z, y: v.y, z: negateCoord(v.x) }
      : { x: negateCoord(v.z), y: v.y, z: v.x };
  }
  return sign === 1
    ? { x: negateCoord(v.y), y: v.x, z: v.z }
    : { x: v.y, y: negateCoord(v.x), z: v.z };
}

function coordKey(pos: Vec3Int, normal: Vec3Int): string {
  return `${pos.x},${pos.y},${pos.z}|${normal.x},${normal.y},${normal.z}`;
}

function buildFaceletCoords(): {
  readonly coords: readonly FaceletCoord[];
  readonly indexByKey: ReadonlyMap<string, number>;
} {
  const coords: FaceletCoord[] = [];
  const indexByKey = new Map<string, number>();

  const push = (pos: Vec3Int, normal: Vec3Int) => {
    const idx = coords.length;
    coords.push({ pos, normal });
    indexByKey.set(coordKey(pos, normal), idx);
  };

  // U (0..8): z in [-1,0,1], x in [-1,0,1]
  for (const z of [-1, 0, 1] as const) {
    for (const x of [-1, 0, 1] as const) {
      push({ x, y: 1, z }, { x: 0, y: 1, z: 0 });
    }
  }
  // R (9..17): y in [1,0,-1], z in [1,0,-1]
  for (const y of [1, 0, -1] as const) {
    for (const z of [1, 0, -1] as const) {
      push({ x: 1, y, z }, { x: 1, y: 0, z: 0 });
    }
  }
  // F (18..26): y in [1,0,-1], x in [-1,0,1]
  for (const y of [1, 0, -1] as const) {
    for (const x of [-1, 0, 1] as const) {
      push({ x, y, z: 1 }, { x: 0, y: 0, z: 1 });
    }
  }
  // D (27..35): z in [1,0,-1], x in [-1,0,1]
  for (const z of [1, 0, -1] as const) {
    for (const x of [-1, 0, 1] as const) {
      push({ x, y: -1, z }, { x: 0, y: -1, z: 0 });
    }
  }
  // L (36..44): y in [1,0,-1], z in [-1,0,1]
  for (const y of [1, 0, -1] as const) {
    for (const z of [-1, 0, 1] as const) {
      push({ x: -1, y, z }, { x: -1, y: 0, z: 0 });
    }
  }
  // B (45..53): y in [1,0,-1], x in [1,0,-1]
  for (const y of [1, 0, -1] as const) {
    for (const x of [1, 0, -1] as const) {
      push({ x, y, z: -1 }, { x: 0, y: 0, z: -1 });
    }
  }

  return { coords, indexByKey };
}

const { coords: FACELET_COORDS, indexByKey: FACELET_INDEX_MAP } = buildFaceletCoords();

/**
 * 依据离散 90° 整数旋转矩阵推导精确的 54 元拉取置换 perm（满足 next[dst] = prev[perm[dst]]）
 */
function buildQuarterTurnPermutation(
  axis: RotationAxis,
  sign: 1 | -1,
  layers: readonly LayerCoord[]
): readonly number[] {
  const perm = new Array<number>(54);

  for (let src = 0; src < 54; src += 1) {
    const fc = FACELET_COORDS[src];
    if (!fc) {
      throw new Error(`Invalid facelet index ${src}`);
    }

    if (!layers.includes(fc.pos[axis])) {
      perm[src] = src;
      continue;
    }

    const nextPos = rotateVec90(fc.pos, axis, sign);
    const nextNormal = rotateVec90(fc.normal, axis, sign);
    const dst = FACELET_INDEX_MAP.get(coordKey(nextPos, nextNormal));
    if (dst === undefined) {
      throw new Error(`Permutation target missing for facelet ${src}`);
    }
    perm[dst] = src;
  }

  return perm;
}

function composePermutations(a: readonly number[], b: readonly number[]): readonly number[] {
  const out = new Array<number>(54);
  for (let i = 0; i < 54; i += 1) {
    const bi = b[i] ?? i;
    out[i] = a[bi] ?? bi;
  }
  return out;
}

const ALL_SYMBOLS: readonly MoveSymbol[] = [
  'U', 'D', 'L', 'R', 'F', 'B',
  'Uw', 'Dw', 'Lw', 'Rw', 'Fw', 'Bw',
  'u', 'd', 'l', 'r', 'f', 'b',
  'M', 'E', 'S',
  'x', 'y', 'z',
];

const MOVE_PERMUTATIONS: Readonly<Record<string, readonly number[]>> = (() => {
  const table: Record<string, readonly number[]> = {};
  for (const symbol of ALL_SYMBOLS) {
    const cwMove = createParsedMove(symbol, 1);
    const cwSign: 1 | -1 = cwMove.angleRad >= 0 ? 1 : -1;
    const p1 = buildQuarterTurnPermutation(cwMove.axis, cwSign, cwMove.layers);
    const p2 = composePermutations(p1, p1);
    const p3 = composePermutations(p2, p1);

    table[`${symbol}:1`] = p1;
    table[`${symbol}:2`] = p2;
    table[`${symbol}:-1`] = p3;
  }
  return table;
})();

function applyPermutation(facelets: readonly CubeColor[], perm: readonly number[]): CubeColor[] {
  const next = new Array<CubeColor>(54);
  for (let i = 0; i < 54; i += 1) {
    const srcIdx = perm[i] ?? i;
    const col = facelets[srcIdx];
    if (!col) {
      throw new Error(`Missing facelet color at index ${srcIdx}`);
    }
    next[i] = col;
  }
  return next;
}

/**
 * 获取指定 Singmaster 符号单步顺时针 90° 的 54 元置换表
 */
export function getMovePermutation(
  symbol: MoveSymbol,
  modifier: 1 | -1 | 2 = 1
): readonly number[] {
  const perm = MOVE_PERMUTATIONS[`${symbol}:${modifier}`];
  if (!perm) {
    throw new Error(`No permutation table for ${symbol}:${modifier}`);
  }
  return perm;
}

/**
 * 创建标准 CFOP 配色还原态（U=Y黄, R=R红, F=G绿, D=W白, L=O橙, B=B蓝）
 */
export function createSolvedState(): CubeState {
  return { facelets: [...SOLVED_FACELETS] };
}

/**
 * 纯函数单步群作用：返回应用 move 后的新 CubeState，不修改原状态
 */
export function applyMove(state: CubeState, move: ParsedMove): CubeState {
  const perm = getMovePermutation(move.symbol, move.modifier);
  return { facelets: applyPermutation(state.facelets, perm) };
}

/**
 * 纯函数序列群作用
 */
export function applyMoves(state: CubeState, moves: readonly ParsedMove[]): CubeState {
  let current = state.facelets;
  for (const move of moves) {
    const perm = getMovePermutation(move.symbol, move.modifier);
    current = applyPermutation(current, perm);
  }
  return { facelets: current };
}

/**
 * 纯函数公式字符串执行器
 */
export function applyAlgorithm(state: CubeState, algorithm: string): CubeState {
  return applyMoves(state, parseAlgorithm(algorithm));
}

/**
 * 判断两个 54 面状态是否严格全等（包含整体朝向）
 */
export function statesEqual(a: CubeState, b: CubeState): boolean {
  if (a.facelets.length !== 54 || b.facelets.length !== 54) {
    return false;
  }
  for (let i = 0; i < 54; i += 1) {
    if (a.facelets[i] !== b.facelets[i]) {
      return false;
    }
  }
  return true;
}

/**
 * 判断是否与初始还原态 54 面完全一致（零整体旋转与零 AUF 偏差）
 */
export function isIdentityState(state: CubeState): boolean {
  for (let i = 0; i < 54; i += 1) {
    if (state.facelets[i] !== SOLVED_FACELETS[i]) {
      return false;
    }
  }
  return true;
}

function isFaceUniform(facelets: readonly CubeColor[], face: FaceSymbol): boolean {
  const offset = FACE_OFFSETS[face];
  const center = facelets[FACE_CENTERS[face]];
  for (let i = 0; i < 9; i += 1) {
    if (facelets[offset + i] !== center) {
      return false;
    }
  }
  return true;
}

/**
 * 判断六面是否全部各自纯色复原（不敏感于整体旋转 x/y/z）
 */
export function isSolved(state: CubeState): boolean {
  const f = state.facelets;
  return (
    isFaceUniform(f, 'U') &&
    isFaceUniform(f, 'R') &&
    isFaceUniform(f, 'F') &&
    isFaceUniform(f, 'D') &&
    isFaceUniform(f, 'L') &&
    isFaceUniform(f, 'B')
  );
}

/**
 * 校验底层 Cross（D 面中心 + 4 个底层棱块及其相邻侧面中心对齐）
 */
export function isCrossSolved(state: CubeState): boolean {
  const f = state.facelets;
  const dCenter = f[31];
  const rCenter = f[13];
  const fCenter = f[22];
  const lCenter = f[40];
  const bCenter = f[49];

  return (
    f[28] === dCenter && // DF on D
    f[30] === dCenter && // DL on D
    f[32] === dCenter && // DR on D
    f[34] === dCenter && // DB on D
    f[25] === fCenter && // DF on F
    f[16] === rCenter && // DR on R
    f[52] === bCenter && // DB on B
    f[43] === lCenter    // DL on L
  );
}

/**
 * 校验指定 F2L 槽位（底层角块 + 中层棱块）是否完整归位且色向与邻面中心一致
 */
export function isF2LSlotSolved(state: CubeState, slot: F2LSlot): boolean {
  const f = state.facelets;
  const dCenter = f[31];
  const rCenter = f[13];
  const fCenter = f[22];
  const lCenter = f[40];
  const bCenter = f[49];

  if (slot === 'FR') {
    return (
      f[29] === dCenter && // DFR on D
      f[26] === fCenter && // DFR on F
      f[15] === rCenter && // DFR on R
      f[23] === fCenter && // FR on F
      f[12] === rCenter    // FR on R
    );
  }
  if (slot === 'FL') {
    return (
      f[27] === dCenter && // DFL on D
      f[24] === fCenter && // DFL on F
      f[44] === lCenter && // DFL on L
      f[21] === fCenter && // FL on F
      f[41] === lCenter    // FL on L
    );
  }
  if (slot === 'BL') {
    return (
      f[33] === dCenter && // DBL on D
      f[53] === bCenter && // DBL on B
      f[42] === lCenter && // DBL on L
      f[50] === bCenter && // BL on B
      f[39] === lCenter    // BL on L
    );
  }
  return (
    f[35] === dCenter && // DBR on D
    f[51] === bCenter && // DBR on B
    f[17] === rCenter && // DBR on R
    f[48] === bCenter && // BR on B
    f[14] === rCenter    // BR on R
  );
}

/**
 * 校验 D 层 9 面与前两层 4 个槽位全部归位且色向一致（含中心块对齐）
 */
export function isF2LSolved(state: CubeState): boolean {
  const f = state.facelets;
  if (!isFaceUniform(f, 'D')) {
    return false;
  }
  const rCenter = f[13];
  const fCenter = f[22];
  const lCenter = f[40];
  const bCenter = f[49];

  for (let i = 3; i < 9; i += 1) {
    if (f[9 + i] !== rCenter) return false;
    if (f[18 + i] !== fCenter) return false;
    if (f[36 + i] !== lCenter) return false;
    if (f[45 + i] !== bCenter) return false;
  }

  return true;
}

/**
 * 校验前两层 F2L 全部归位且 U 层 9 面全部同色
 */
export function isOLLSolved(state: CubeState): boolean {
  return isF2LSolved(state) && isFaceUniform(state.facelets, 'U');
}

const U_CW = createParsedMove('U', 1);

/**
 * 判断状态是否已复原，或仅差一次 U 层 AUF（0 / U / U2 / U'）即可复原
 */
export function isSolvedUpToAUF(state: CubeState): boolean {
  let current = state;
  for (let i = 0; i < 4; i += 1) {
    if (isSolved(current)) {
      return true;
    }
    current = applyMove(current, U_CW);
  }
  return false;
}

/**
 * 判断状态是否与恒等还原态完全一致，或仅差一次 U 层 AUF
 */
export function isIdentityUpToAUF(state: CubeState): boolean {
  let current = state;
  for (let i = 0; i < 4; i += 1) {
    if (isIdentityState(current)) {
      return true;
    }
    current = applyMove(current, U_CW);
  }
  return false;
}

/**
 * 导出按六面分组的 54 贴纸映射
 */
export function toFacelets(state: CubeState): FaceletMap {
  const f = state.facelets;
  return {
    U: f.slice(0, 9),
    R: f.slice(9, 18),
    F: f.slice(18, 27),
    D: f.slice(27, 36),
    L: f.slice(36, 45),
    B: f.slice(45, 54),
  };
}

/**
 * 提取与数据集一致的顶层 2D 识别掩码：
 * top: U[0..8]
 * side: F[0..2] + R[0..2] + B[0..2] + L[0..2]
 */
export function extractRecognitionMask(state: CubeState): RecognitionMask {
  const f = state.facelets;
  const top = f.slice(0, 9).join('');
  const side = [
    f[18], f[19], f[20], // F top row (left -> right)
    f[9],  f[10], f[11], // R top row (front -> back)
    f[45], f[46], f[47], // B top row (right -> left)
    f[36], f[37], f[38], // L top row (back -> front)
  ].join('');
  return { top, side };
}
