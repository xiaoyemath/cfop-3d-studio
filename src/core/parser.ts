export type FaceSymbol = 'U' | 'D' | 'L' | 'R' | 'F' | 'B';

export type WideSymbol =
  | 'Uw'
  | 'Dw'
  | 'Lw'
  | 'Rw'
  | 'Fw'
  | 'Bw'
  | 'u'
  | 'd'
  | 'l'
  | 'r'
  | 'f'
  | 'b';

export type SliceSymbol = 'M' | 'E' | 'S';

export type RotationSymbol = 'x' | 'y' | 'z';

export type MoveSymbol = FaceSymbol | WideSymbol | SliceSymbol | RotationSymbol;

export type MoveCategory = 'outer' | 'wide' | 'slice' | 'rotation';

/**
 * 1: 顺时针 90°（面向对应参考面）
 * -1: 逆时针 90°（'）
 * 2: 180°（2）
 */
export type MoveModifier = 1 | -1 | 2;

export type RotationAxis = 'x' | 'y' | 'z';

export type LayerCoord = -1 | 0 | 1;

export interface ParsedMove {
  readonly raw: string;
  readonly symbol: MoveSymbol;
  readonly modifier: MoveModifier;
  readonly axis: RotationAxis;
  readonly layers: readonly LayerCoord[];
  /**
   * 右手坐标系（+X=R, +Y=U, +Z=F）下绕 axis 正轴的旋转弧度
   */
  readonly angleRad: number;
  readonly startIndex: number;
  readonly endIndex: number;
}

export type ParseErrorCode =
  | 'UNSUPPORTED_GROUPING'
  | 'ILLEGAL_CHARACTER'
  | 'UNKNOWN_SYMBOL'
  | 'INVALID_MODIFIER';

export interface ParseErrorDetail {
  readonly code: ParseErrorCode;
  readonly index: number;
  readonly length: number;
  readonly token: string;
  readonly message: string;
}

export class SingmasterParseError extends Error {
  public readonly detail: ParseErrorDetail;

  constructor(detail: ParseErrorDetail) {
    super(`[${detail.code}] 位置 ${detail.index} ("${detail.token}"): ${detail.message}`);
    this.name = 'SingmasterParseError';
    this.detail = detail;
  }
}

export type SafeParseResult =
  | { readonly ok: true; readonly moves: readonly ParsedMove[] }
  | { readonly ok: false; readonly error: ParseErrorDetail };

interface SymbolSpec {
  readonly category: MoveCategory;
  readonly canonical: MoveSymbol;
  readonly axis: RotationAxis;
  readonly layers: readonly LayerCoord[];
  /**
   * 该符号执行顺时针 90°（modifier = 1）时绕世界坐标正轴的右手旋转符号（+1 或 -1）
   */
  readonly cwSign: 1 | -1;
}

const HALF_PI = Math.PI * 0.5;

const SYMBOL_SPECS: Readonly<Record<MoveSymbol, SymbolSpec>> = {
  R: { category: 'outer', canonical: 'R', axis: 'x', layers: [1], cwSign: -1 },
  L: { category: 'outer', canonical: 'L', axis: 'x', layers: [-1], cwSign: 1 },
  U: { category: 'outer', canonical: 'U', axis: 'y', layers: [1], cwSign: -1 },
  D: { category: 'outer', canonical: 'D', axis: 'y', layers: [-1], cwSign: 1 },
  F: { category: 'outer', canonical: 'F', axis: 'z', layers: [1], cwSign: -1 },
  B: { category: 'outer', canonical: 'B', axis: 'z', layers: [-1], cwSign: 1 },

  Rw: { category: 'wide', canonical: 'Rw', axis: 'x', layers: [0, 1], cwSign: -1 },
  r: { category: 'wide', canonical: 'Rw', axis: 'x', layers: [0, 1], cwSign: -1 },
  Lw: { category: 'wide', canonical: 'Lw', axis: 'x', layers: [-1, 0], cwSign: 1 },
  l: { category: 'wide', canonical: 'Lw', axis: 'x', layers: [-1, 0], cwSign: 1 },
  Uw: { category: 'wide', canonical: 'Uw', axis: 'y', layers: [0, 1], cwSign: -1 },
  u: { category: 'wide', canonical: 'Uw', axis: 'y', layers: [0, 1], cwSign: -1 },
  Dw: { category: 'wide', canonical: 'Dw', axis: 'y', layers: [-1, 0], cwSign: 1 },
  d: { category: 'wide', canonical: 'Dw', axis: 'y', layers: [-1, 0], cwSign: 1 },
  Fw: { category: 'wide', canonical: 'Fw', axis: 'z', layers: [0, 1], cwSign: -1 },
  f: { category: 'wide', canonical: 'Fw', axis: 'z', layers: [0, 1], cwSign: -1 },
  Bw: { category: 'wide', canonical: 'Bw', axis: 'z', layers: [-1, 0], cwSign: 1 },
  b: { category: 'wide', canonical: 'Bw', axis: 'z', layers: [-1, 0], cwSign: 1 },

  M: { category: 'slice', canonical: 'M', axis: 'x', layers: [0], cwSign: 1 },
  E: { category: 'slice', canonical: 'E', axis: 'y', layers: [0], cwSign: 1 },
  S: { category: 'slice', canonical: 'S', axis: 'z', layers: [0], cwSign: -1 },

  x: { category: 'rotation', canonical: 'x', axis: 'x', layers: [-1, 0, 1], cwSign: -1 },
  y: { category: 'rotation', canonical: 'y', axis: 'y', layers: [-1, 0, 1], cwSign: -1 },
  z: { category: 'rotation', canonical: 'z', axis: 'z', layers: [-1, 0, 1], cwSign: -1 },
};

const TOKEN_SCAN_RE = /\S+/g;
const GROUPING_CHAR_RE = /[()[\]{}]/;
const SYMBOL_PREFIX_RE = /^(Uw|Dw|Lw|Rw|Fw|Bw|[UDLRFBudlrfbMESxyz])/;
const ILLEGAL_CHAR_RE = /[^A-Za-z0-9']/;

function modifierToSuffix(modifier: MoveModifier): string {
  if (modifier === -1) {
    return "'";
  }
  if (modifier === 2) {
    return '2';
  }
  return '';
}

function computeAngleRad(cwSign: 1 | -1, modifier: MoveModifier): number {
  if (modifier === 1) {
    return cwSign * HALF_PI;
  }
  if (modifier === -1) {
    return -cwSign * HALF_PI;
  }
  return cwSign * Math.PI;
}

export function getMoveCategory(symbol: MoveSymbol): MoveCategory {
  return SYMBOL_SPECS[symbol].category;
}

export function createParsedMove(
  symbol: MoveSymbol,
  modifier: MoveModifier,
  startIndex = 0,
  endIndex = 0
): ParsedMove {
  const spec = SYMBOL_SPECS[symbol];
  const raw = `${symbol}${modifierToSuffix(modifier)}`;
  return {
    raw,
    symbol,
    modifier,
    axis: spec.axis,
    layers: spec.layers,
    angleRad: computeAngleRad(spec.cwSign, modifier),
    startIndex,
    endIndex: endIndex > startIndex ? endIndex : startIndex + raw.length,
  };
}

/**
 * Singmaster 正则词法解析器：
 * 将标准 Singmaster 文本解析为 ParsedMove Token 数组。
 * 对括号分组、非法字符、未知符号、非法修饰符抛出包含精确字符偏移的 SingmasterParseError。
 */
export function parseAlgorithm(input: string): ParsedMove[] {
  const moves: ParsedMove[] = [];
  TOKEN_SCAN_RE.lastIndex = 0;

  let match: RegExpExecArray | null = TOKEN_SCAN_RE.exec(input);
  while (match !== null) {
    const rawToken = match[0];
    const startIndex = match.index;
    const endIndex = startIndex + rawToken.length;

    const groupingIdx = rawToken.search(GROUPING_CHAR_RE);
    if (groupingIdx !== -1) {
      const char = rawToken.charAt(groupingIdx);
      throw new SingmasterParseError({
        code: 'UNSUPPORTED_GROUPING',
        index: startIndex + groupingIdx,
        length: 1,
        token: char,
        message: `禁止使用括号或分组符号 "${char}"，请使用空格分隔的纯标准 Singmaster 序列。`,
      });
    }

    const illegalIdx = rawToken.search(ILLEGAL_CHAR_RE);
    if (illegalIdx !== -1) {
      const badChar = rawToken.charAt(illegalIdx);
      throw new SingmasterParseError({
        code: 'ILLEGAL_CHARACTER',
        index: startIndex + illegalIdx,
        length: 1,
        token: badChar,
        message: `检测到非法字符 "${badChar}"（仅允许标准 Singmaster 字母、数字 2 与 ASCII 单引号 '）。`,
      });
    }

    const symbolMatch = SYMBOL_PREFIX_RE.exec(rawToken);
    if (!symbolMatch) {
      throw new SingmasterParseError({
        code: 'UNKNOWN_SYMBOL',
        index: startIndex,
        length: rawToken.length,
        token: rawToken,
        message: `无法识别的转动记号 "${rawToken}"。`,
      });
    }

    const symbol = symbolMatch[1] as MoveSymbol;
    const modifierStr = rawToken.slice(symbol.length);
    let modifier: MoveModifier;

    if (modifierStr === '') {
      modifier = 1;
    } else if (modifierStr === "'") {
      modifier = -1;
    } else if (modifierStr === '2') {
      modifier = 2;
    } else {
      throw new SingmasterParseError({
        code: 'INVALID_MODIFIER',
        index: startIndex + symbol.length,
        length: modifierStr.length,
        token: modifierStr,
        message: `无效的修饰符 "${modifierStr}"（合法修饰符仅限无后缀、' 或 2，且各步之间须以空格分隔）。`,
      });
    }

    const spec = SYMBOL_SPECS[symbol];
    moves.push({
      raw: rawToken,
      symbol,
      modifier,
      axis: spec.axis,
      layers: spec.layers,
      angleRad: computeAngleRad(spec.cwSign, modifier),
      startIndex,
      endIndex,
    });

    match = TOKEN_SCAN_RE.exec(input);
  }

  return moves;
}

export function safeParseAlgorithm(input: string): SafeParseResult {
  try {
    return { ok: true, moves: parseAlgorithm(input) };
  } catch (err) {
    if (err instanceof SingmasterParseError) {
      return { ok: false, error: err.detail };
    }
    return {
      ok: false,
      error: {
        code: 'ILLEGAL_CHARACTER',
        index: 0,
        length: input.length,
        token: input,
        message: err instanceof Error ? err.message : '未知解析错误',
      },
    };
  }
}

/**
 * 构造单步的严格群逆操作（保留逆向旋转角便于动画视觉回退）
 */
export function invertMove(move: ParsedMove): ParsedMove {
  const nextModifier: MoveModifier =
    move.modifier === 1 ? -1 : move.modifier === -1 ? 1 : 2;
  const raw = `${move.symbol}${modifierToSuffix(nextModifier)}`;

  return {
    raw,
    symbol: move.symbol,
    modifier: nextModifier,
    axis: move.axis,
    layers: move.layers,
    angleRad: -move.angleRad,
    startIndex: 0,
    endIndex: raw.length,
  };
}

/**
 * 输出严格等价的逆公式序列，满足 apply(moves) ∘ apply(invertSequence(moves)) = Identity
 */
export function invertSequence(moves: readonly ParsedMove[]): ParsedMove[] {
  const result: ParsedMove[] = [];
  let cursor = 0;

  for (let i = moves.length - 1; i >= 0; i -= 1) {
    const move = moves[i];
    if (!move) {
      continue;
    }
    const inverted = invertMove(move);
    const startIndex = cursor;
    const endIndex = startIndex + inverted.raw.length;
    result.push({
      ...inverted,
      startIndex,
      endIndex,
    });
    cursor = endIndex + 1;
  }

  return result;
}

export function formatSequence(moves: readonly ParsedMove[]): string {
  return moves.map((m) => m.raw).join(' ');
}

export function invertAlgorithmString(input: string): string {
  return formatSequence(invertSequence(parseAlgorithm(input)));
}

export function normalizeAlgorithm(input: string, canonicalWide = false): string {
  const moves = parseAlgorithm(input);
  return moves
    .map((m) => {
      const base = canonicalWide ? SYMBOL_SPECS[m.symbol].canonical : m.symbol;
      return `${base}${modifierToSuffix(m.modifier)}`;
    })
    .join(' ');
}

/**
 * Slice Turn Metric (STM)：外层、双层、切片各计 1 步；整体旋转 x/y/z 计 0 步
 */
export function countSTM(moves: readonly ParsedMove[]): number {
  let count = 0;
  for (const move of moves) {
    if (SYMBOL_SPECS[move.symbol].category !== 'rotation') {
      count += 1;
    }
  }
  return count;
}

/**
 * Half Turn Metric (HTM)：外层与双层计 1 步；中层切片 M/E/S 计 2 步；整体旋转计 0 步
 */
export function countHTM(moves: readonly ParsedMove[]): number {
  let count = 0;
  for (const move of moves) {
    const category = SYMBOL_SPECS[move.symbol].category;
    if (category === 'outer' || category === 'wide') {
      count += 1;
    } else if (category === 'slice') {
      count += 2;
    }
  }
  return count;
}
