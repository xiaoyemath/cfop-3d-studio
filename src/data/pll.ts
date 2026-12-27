import type { CFOPCase } from './types';

export type { CFOPCase } from './types';

/**
 * 标准 PLL 全部 21 个案例数据集
 *
 * 约定：
 * - 配色方案：顶面 U=Y（黄），底面 D=W（白），前面 F=G（绿），右面 R=R（红），后面 B=B（蓝），左面 L=O（橙）
 * - recognitionMask.top：顶面 9 格，从后左（BL）到前右（FR）按行读取（PLL 阶段全部为 Y）
 * - recognitionMask.side：顶层侧面 12 格，按 F(左→右) + R(前→后) + B(右→左) + L(后→前) 顺序读取
 * - setup：严格等于主公式 algorithms[0].notation 的逐 token 逆公式
 * - moveCountSTM：Slice Turn Metric（外层、双层、切片转动各计 1 步；整体旋转 x/y/z 计 0 步）
 */
export const PLL_CASES: readonly CFOPCase[] = [
  {
    id: 'PLL-Ua',
    stage: 'PLL',
    group: 'EPLL',
    name: 'Ua-Perm',
    setup: "R2 U R U R' U' R' U' R' U R'",
    algorithms: [
      {
        notation: "R U' R U R U R U' R' U' R2",
        moveCountSTM: 11,
        tags: ['主流', '双手', 'Two-Look', '无旋转'],
      },
      {
        notation: "M2 U M U2 M' U M2",
        moveCountSTM: 7,
        tags: ['MU手法', '双手', '单手备选', '步数短'],
      },
    ],
    aufNote: '将已完成的一整条色条置于 B 面，观察 F/L/R 三面棱块做逆时针三循环。',
    recognitionMask: {
      top: 'YYYYYYYYY',
      side: 'GRGRORBBBOGO',
    },
  },
  {
    id: 'PLL-Ub',
    stage: 'PLL',
    group: 'EPLL',
    name: 'Ub-Perm',
    setup: "R U' R U R U R U' R' U' R2",
    algorithms: [
      {
        notation: "R2 U R U R' U' R' U' R' U R'",
        moveCountSTM: 11,
        tags: ['主流', '双手', 'Two-Look', '无旋转'],
      },
      {
        notation: "M2 U' M U2 M' U' M2",
        moveCountSTM: 7,
        tags: ['MU手法', '双手', '步数短'],
      },
    ],
    aufNote: '将已完成的一整条色条置于 B 面，观察 F/L/R 三面棱块做顺时针三循环。',
    recognitionMask: {
      top: 'YYYYYYYYY',
      side: 'GOGRGRBBBORO',
    },
  },
  {
    id: 'PLL-H',
    stage: 'PLL',
    group: 'EPLL',
    name: 'H-Perm',
    setup: "M2 U' M2 U2 M2 U' M2",
    algorithms: [
      {
        notation: 'M2 U M2 U2 M2 U M2',
        moveCountSTM: 7,
        tags: ['主流', '双手', 'Two-Look', 'MU手法', '无旋转'],
      },
      {
        notation: 'R2 U2 R U2 R2 U2 R2 U2 R U2 R2',
        moveCountSTM: 11,
        tags: ['单手', '纯RU', '无旋转'],
      },
    ],
    aufNote: '前后棱互换、左右棱互换，对称图形无需预先调整 y 朝向。',
    recognitionMask: {
      top: 'YYYYYYYYY',
      side: 'GBGRORBGBORO',
    },
  },
  {
    id: 'PLL-Z',
    stage: 'PLL',
    group: 'EPLL',
    name: 'Z-Perm',
    setup: "M U2 M2 U2 M U' M2 U' M2",
    algorithms: [
      {
        notation: "M2 U M2 U M' U2 M2 U2 M'",
        moveCountSTM: 9,
        tags: ['主流', '双手', 'Two-Look', 'MU手法', '无旋转'],
      },
    ],
    aufNote: '使 F 与 R 棱块互换、B 与 L 棱块互换（两对相邻棱互换）。',
    recognitionMask: {
      top: 'YYYYYYYYY',
      side: 'BOBOBOGRGRGR',
    },
  },
  {
    id: 'PLL-Aa',
    stage: 'PLL',
    group: 'CPLL',
    name: 'Aa-Perm',
    setup: "x R2 D2 R U R' D2 R U' R x'",
    algorithms: [
      {
        notation: "x R' U R' D2 R U' R' D2 R2 x'",
        moveCountSTM: 9,
        tags: ['主流', '双手', 'Two-Look'],
      },
      {
        notation: "l' U R' D2 R U' R' D2 R2 x'",
        moveCountSTM: 9,
        tags: ['双手', '宽转起手', '备选'],
      },
    ],
    aufNote: '将带角块大灯（headlights）的 L 面朝左，UFL/UBL 处已对齐的两块 2x2 块在 B-L 角。',
    recognitionMask: {
      top: 'YYYYYYYYY',
      side: 'GGBORGRBRBOO',
    },
  },
  {
    id: 'PLL-Ab',
    stage: 'PLL',
    group: 'CPLL',
    name: 'Ab-Perm',
    setup: "x R' U R' D2 R U' R' D2 R2 x'",
    algorithms: [
      {
        notation: "x R2 D2 R U R' D2 R U' R x'",
        moveCountSTM: 9,
        tags: ['主流', '双手', 'Two-Look'],
      },
    ],
    aufNote: '与 Aa 互为逆公式，将 L 面大灯朝左观察，2x2 块在 B-L 角位。',
    recognitionMask: {
      top: 'YYYYYYYYY',
      side: 'GGRBRBOBGROO',
    },
  },
  {
    id: 'PLL-E',
    stage: 'PLL',
    group: 'CPLL',
    name: 'E-Perm',
    setup: "x' D R U R' D' R U' R' D R U' R' D' R U R' x",
    algorithms: [
      {
        notation: "x' R U' R' D R U R' D' R U R' D R U' R' D' x",
        moveCountSTM: 16,
        tags: ['主流', '双手', '单手'],
      },
    ],
    aufNote: '四面均无大灯；观察 F 面左角与 R 面贴纸同色时起手（UFL 与 RUF 颜色对应）。',
    recognitionMask: {
      top: 'YYYYYYYYY',
      side: 'OGRBRGRBOGOB',
    },
  },
  {
    id: 'PLL-T',
    stage: 'PLL',
    group: 'Adjacent',
    name: 'T-Perm',
    setup: "F R U' R' U R U R2 F' R U R U' R'",
    algorithms: [
      {
        notation: "R U R' U' R' F R2 U' R' U' R U R' F'",
        moveCountSTM: 14,
        tags: ['主流', '双手', '单手', 'Two-Look', '无旋转'],
      },
    ],
    aufNote: '将大灯置于 L 面，前、后两条 2 格连块分别朝 F、B。',
    recognitionMask: {
      top: 'YYYYYYYYY',
      side: 'GGRBOGRBBORO',
    },
  },
  {
    id: 'PLL-F',
    stage: 'PLL',
    group: 'Adjacent',
    name: 'F-Perm',
    setup: "R' U' R U' R' U R U R2 F' R U R U' R' F U R",
    algorithms: [
      {
        notation: "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R",
        moveCountSTM: 18,
        tags: ['主流', '双手', '无旋转'],
      },
    ],
    aufNote: '将唯一完整的一条 3 格色条置于 L 面（类似 T-Perm 变形）。',
    recognitionMask: {
      top: 'YYYYYYYYY',
      side: 'GBRBRGRGBOOO',
    },
  },
  {
    id: 'PLL-Ja',
    stage: 'PLL',
    group: 'Adjacent',
    name: 'Ja-Perm',
    setup: "L' R' U2 R U R' U2 L U' R",
    algorithms: [
      {
        notation: "R' U L' U2 R U' R' U2 R L",
        moveCountSTM: 10,
        tags: ['主流', '双手', '无旋转'],
      },
      {
        notation: "x R2 F R F' R U2 r' U r U2 x'",
        moveCountSTM: 10,
        tags: ['双手', '备选', '需y预调整'],
      },
    ],
    aufNote: '主公式下将完整的 3 格色条置于 L 面，F 面右侧有 2 格连块；备选公式需先 y 并将色条置于 B 面。',
    recognitionMask: {
      top: 'YYYYYYYYY',
      side: 'OOOGGRBBGRRB',
    },
  },
  {
    id: 'PLL-Jb',
    stage: 'PLL',
    group: 'Adjacent',
    name: 'Jb-Perm',
    setup: "U R U R2 F' R U R U' R' F R U' R'",
    algorithms: [
      {
        notation: "R U R' F' R U R' U' R' F R2 U' R' U'",
        moveCountSTM: 14,
        tags: ['主流', '双手', '单手', '无旋转'],
      },
      {
        notation: "R U2 R' U' R U2 L' U R' U' L",
        moveCountSTM: 11,
        tags: ['少步数', 'RUL手法', '无旋转'],
      },
    ],
    aufNote: '将完整的 3 格色条置于 L 面，F 面左侧有 2 格连块（与 Ja 镜像）。',
    recognitionMask: {
      top: 'YYYYYYYYY',
      side: 'GRRBGGRBBOOO',
    },
  },
  {
    id: 'PLL-Ra',
    stage: 'PLL',
    group: 'Adjacent',
    name: 'Ra-Perm',
    setup: "U R U2 R D R' U R D' R' U' R' U R U R'",
    algorithms: [
      {
        notation: "R U' R' U' R U R D R' U' R D' R' U2 R' U'",
        moveCountSTM: 16,
        tags: ['主流', '双手', '无旋转'],
      },
    ],
    aufNote: '将大灯置于 L 面，F 面右侧存在 2 格连块（与 Rb 镜像）。',
    recognitionMask: {
      top: 'YYYYYYYYY',
      side: 'GGRBRGROBOBO',
    },
  },
  {
    id: 'PLL-Rb',
    stage: 'PLL',
    group: 'Adjacent',
    name: 'Rb-Perm',
    setup: "U R2 F R U R U' R' F' R U2 R' U2 R",
    algorithms: [
      {
        notation: "R' U2 R U2 R' F R U R' U' R' F' R2 U'",
        moveCountSTM: 14,
        tags: ['主流', '双手', '无旋转'],
      },
    ],
    aufNote: '将大灯置于 B 面，R 面存在 2 格连块。',
    recognitionMask: {
      top: 'YYYYYYYYY',
      side: 'GRGRGBOBRBOO',
    },
  },
  {
    id: 'PLL-V',
    stage: 'PLL',
    group: 'Diagonal',
    name: 'V-Perm',
    setup: "y F' R' F' R U' R U R2 F R y' U R U' R",
    algorithms: [
      {
        notation: "R' U R' U' y R' F' R2 U' R' U R' F R F y'",
        moveCountSTM: 14,
        tags: ['主流', '双手'],
      },
      {
        notation: "R' U R' U' R D' R' D R' U D' R2 U' R2 D R2",
        moveCountSTM: 16,
        tags: ['无旋转', '双手', '备选'],
      },
    ],
    aufNote: '将 2x2 已对齐大块置于 F-L 角（前左角），两侧分别延伸 2 格连块。',
    recognitionMask: {
      top: 'YYYYYYYYY',
      side: 'GGBOBRBRGROO',
    },
  },
  {
    id: 'PLL-Y',
    stage: 'PLL',
    group: 'Diagonal',
    name: 'Y-Perm',
    setup: "F R' F' R U R U' R' F R U' R' U R U R' F'",
    algorithms: [
      {
        notation: "F R U' R' U' R U R' F' R U R' U' R' F R F'",
        moveCountSTM: 17,
        tags: ['主流', '双手', '单手', 'Two-Look', '无旋转'],
      },
    ],
    aufNote: '将一对相邻 2 格连块形成的夹角置于 F-R 与 B-L 对角特征（前左与后右连块）。',
    recognitionMask: {
      top: 'YYYYYYYYY',
      side: 'GGBORRBOGRBO',
    },
  },
  {
    id: 'PLL-Na',
    stage: 'PLL',
    group: 'Diagonal',
    name: 'Na-Perm',
    setup: "R U R' U2 R U R2 F' R U R U' R' F R U' R' U' R U' R'",
    algorithms: [
      {
        notation: "R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'",
        moveCountSTM: 21,
        tags: ['主流', '双手', '无旋转'],
      },
    ],
    aufNote: '四面各有一条 2 格连块，均位于各自面的右侧（从外正视），任意 y 朝向均可起手。',
    recognitionMask: {
      top: 'YYYYYYYYY',
      side: 'BGGROOGBBORR',
    },
  },
  {
    id: 'PLL-Nb',
    stage: 'PLL',
    group: 'Diagonal',
    name: 'Nb-Perm',
    setup: "R' U R' F R F' R U' R' F' U F R U R' U' R",
    algorithms: [
      {
        notation: "R' U R U' R' F' U' F R U R' F R' F' R U' R",
        moveCountSTM: 17,
        tags: ['主流', '双手', '无旋转'],
      },
    ],
    aufNote: '四面各有一条 2 格连块，均位于各自面的左侧（从外正视），任意 y 朝向均可起手。',
    recognitionMask: {
      top: 'YYYYYYYYY',
      side: 'GGBOORBBGRRO',
    },
  },
  {
    id: 'PLL-Ga',
    stage: 'PLL',
    group: 'G-Perm',
    name: 'Ga-Perm',
    setup: "D R' U' R D' U R2 U R' U R U' R U' R2",
    algorithms: [
      {
        notation: "R2 U R' U R' U' R U' R2 U' D R' U R D'",
        moveCountSTM: 15,
        tags: ['主流', '双手', 'RUD手法', '无旋转'],
      },
    ],
    aufNote: '将大灯置于 L 面，2 格连块位于 F 面右侧（靠近 F-R 角）。',
    recognitionMask: {
      top: 'YYYYYYYYY',
      side: 'GRRBOGRGBOBO',
    },
  },
  {
    id: 'PLL-Gb',
    stage: 'PLL',
    group: 'G-Perm',
    name: 'Gb-Perm',
    setup: "D' R2 U R' U R' U' R U' R2 D U' R' U R",
    algorithms: [
      {
        notation: "R' U' R U D' R2 U R' U R U' R U' R2 D",
        moveCountSTM: 15,
        tags: ['主流', '双手', 'RUD手法', '无旋转'],
      },
    ],
    aufNote: '与 Ga 互为逆公式；将大灯置于 L 面，2 格连块位于 B 面右侧。',
    recognitionMask: {
      top: 'YYYYYYYYY',
      side: 'GBRBGGROBORO',
    },
  },
  {
    id: 'PLL-Gc',
    stage: 'PLL',
    group: 'G-Perm',
    name: 'Gc-Perm',
    setup: "D' R U R' D U' R2 U' R U' R' U R' U R2",
    algorithms: [
      {
        notation: "R2 U' R U' R U R' U R2 U D' R U' R' D",
        moveCountSTM: 15,
        tags: ['主流', '双手', 'RUD手法', '无旋转'],
      },
    ],
    aufNote: '将大灯置于 L 面，2 格连块位于 B 面左侧（靠近 B-L 角）。',
    recognitionMask: {
      top: 'YYYYYYYYY',
      side: 'GBRBOGRRBOGO',
    },
  },
  {
    id: 'PLL-Gd',
    stage: 'PLL',
    group: 'G-Perm',
    name: 'Gd-Perm',
    setup: "D R2 U' R U' R U R' U R2 D' U R U' R'",
    algorithms: [
      {
        notation: "R U R' U' D R2 U' R U' R' U R' U R2 D'",
        moveCountSTM: 15,
        tags: ['主流', '双手', 'RUD手法', '无旋转'],
      },
    ],
    aufNote: '与 Gc 互为逆公式；将大灯置于 L 面，2 格连块位于 F 面左侧。',
    recognitionMask: {
      top: 'YYYYYYYYY',
      side: 'GORBBGRGBORO',
    },
  },
];
