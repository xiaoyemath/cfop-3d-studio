import type { RecognitionMask } from '../data';

interface CaseDiagramProps {
  readonly mask: RecognitionMask;
  readonly size?: number;
  readonly className?: string;
}

const COLOR_HEX: Readonly<Record<string, string>> = {
  Y: '#facc15',
  W: '#f8fafc',
  G: '#22c55e',
  B: '#3b82f6',
  R: '#ef4444',
  O: '#f97316',
  '-': '#334155',
};

function stickerFill(ch: string | undefined): string {
  return COLOR_HEX[ch ?? '-'] ?? '#334155';
}

/**
 * 2D 顶视识别缩略图：
 * - 中央 3x3 渲染 recognitionMask.top（索引 0..8，BL -> FR）
 * - 四周 12 条渲染 recognitionMask.side：
 *   F[0..2] 在下方（左->右）
 *   R[3..5] 在右侧（前->后，即从下到上）
 *   B[6..8] 在上方（右->左）
 *   L[9..11] 在左侧（后->前，即从上到下）
 */
export function CaseDiagram({ mask, size = 48, className }: CaseDiagramProps) {
  const top = mask.top;
  const side = mask.side;

  const cell = 24;
  const gap = 3;
  const sideThick = 8;
  const pad = 4;

  const gridOrigin = pad + sideThick + gap;
  const gridSpan = cell * 3 + gap * 2;
  const total = gridOrigin * 2 + gridSpan;

  const topCells: { x: number; y: number; fill: string; key: string }[] = [];
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      const idx = row * 3 + col;
      topCells.push({
        key: `t-${idx}`,
        x: gridOrigin + col * (cell + gap),
        y: gridOrigin + row * (cell + gap),
        fill: stickerFill(top[idx]),
      });
    }
  }

  // F: bottom strip, left -> right (indices 0, 1, 2)
  const fCells = [0, 1, 2].map((col) => ({
    key: `f-${col}`,
    x: gridOrigin + col * (cell + gap),
    y: gridOrigin + gridSpan + gap,
    w: cell,
    h: sideThick,
    fill: stickerFill(side[col]),
  }));

  // R: right strip, front -> back means row 2 -> 0 (indices 3, 4, 5)
  const rCells = [0, 1, 2].map((i) => ({
    key: `r-${i}`,
    x: gridOrigin + gridSpan + gap,
    y: gridOrigin + (2 - i) * (cell + gap),
    w: sideThick,
    h: cell,
    fill: stickerFill(side[3 + i]),
  }));

  // B: top strip, right -> left means col 2 -> 0 (indices 6, 7, 8)
  const bCells = [0, 1, 2].map((i) => ({
    key: `b-${i}`,
    x: gridOrigin + (2 - i) * (cell + gap),
    y: pad,
    w: cell,
    h: sideThick,
    fill: stickerFill(side[6 + i]),
  }));

  // L: left strip, back -> front means row 0 -> 2 (indices 9, 10, 11)
  const lCells = [0, 1, 2].map((i) => ({
    key: `l-${i}`,
    x: pad,
    y: gridOrigin + i * (cell + gap),
    w: sideThick,
    h: cell,
    fill: stickerFill(side[9 + i]),
  }));

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${total} ${total}`}
      className={className}
      role="img"
      aria-label="CFOP 识别色块示意图"
    >
      <rect
        x={0}
        y={0}
        width={total}
        height={total}
        rx={12}
        fill="#0f172a"
        stroke="#1e293b"
        strokeWidth={2}
      />

      {topCells.map((c) => (
        <rect
          key={c.key}
          x={c.x}
          y={c.y}
          width={cell}
          height={cell}
          rx={4}
          fill={c.fill}
        />
      ))}

      {[...fCells, ...rCells, ...bCells, ...lCells].map((s) => (
        <rect
          key={s.key}
          x={s.x}
          y={s.y}
          width={s.w}
          height={s.h}
          rx={2.5}
          fill={s.fill}
        />
      ))}
    </svg>
  );
}
