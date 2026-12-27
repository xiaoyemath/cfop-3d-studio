import type { CFOPCase } from './types';

/**
 * 标准 OLL 全部 57 个案例数据集（经离散群模拟器逐一验证唯一性、逆公式与 STM 步数）
 */
export const OLL_CASES: readonly CFOPCase[] = [
  {
    "id": "OLL-01",
    "stage": "OLL",
    "group": "点形",
    "name": "Runway (点1)",
    "setup": "F R' F' R U2 F R' F' R2 U2 R'",
    "algorithms": [
      {
        "notation": "R U2 R2 F R F' U2 R' F R F'",
        "moveCountSTM": 11,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "左右两侧各有一条 3 格黄条，前后面各 1 块顶黄外翻。",
    "recognitionMask": {
      "top": "----Y----",
      "side": "-Y-YYY-Y-YYY"
    }
  },
  {
    "id": "OLL-02",
    "stage": "OLL",
    "group": "点形",
    "name": "Zamboni (点2)",
    "setup": "r U R' U2 R U2 r' U2 r U' r'",
    "algorithms": [
      {
        "notation": "r U r' U2 r U2 R' U2 R U' r'",
        "moveCountSTM": 11,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      },
      {
        "notation": "F R U R' U' F' f R U R' U' f'",
        "moveCountSTM": 12,
        "tags": [
          "易记",
          "双手",
          "备选"
        ]
      }
    ],
    "aufNote": "左侧有 3 格黄条，右侧前后角黄朝前后，单点中心黄。",
    "recognitionMask": {
      "top": "----Y----",
      "side": "-Y-YY-YYY-YY"
    }
  },
  {
    "id": "OLL-03",
    "stage": "OLL",
    "group": "点形",
    "name": "Anti-Pinwheel (点3)",
    "setup": "F U R U' R' F' U f U R U' R' f'",
    "algorithms": [
      {
        "notation": "f R U R' U' f' U' F R U R' U' F'",
        "moveCountSTM": 13,
        "tags": [
          "主流",
          "双手",
          "易记"
        ]
      }
    ],
    "aufNote": "顶面单点加 1 个右上角黄（UBR），其余三角与四棱待翻。",
    "recognitionMask": {
      "top": "----Y---Y",
      "side": "-Y--YY-YY-YY"
    }
  },
  {
    "id": "OLL-04",
    "stage": "OLL",
    "group": "点形",
    "name": "Pinwheel (点4)",
    "setup": "F U R U' R' F' U' f U R U' R' f'",
    "algorithms": [
      {
        "notation": "f R U R' U' f' U F R U R' U' F'",
        "moveCountSTM": 13,
        "tags": [
          "主流",
          "双手",
          "易记"
        ]
      }
    ],
    "aufNote": "顶面单点加 1 个左上角黄（UBL），与 OLL-03 互为镜像。",
    "recognitionMask": {
      "top": "--Y-Y----",
      "side": "YY-YY--Y-YY-"
    }
  },
  {
    "id": "OLL-05",
    "stage": "OLL",
    "group": "小方块",
    "name": "Lefty Square (小方块左)",
    "setup": "l' U' L U' L' U2 l",
    "algorithms": [
      {
        "notation": "l' U2 L U L' U l",
        "moveCountSTM": 7,
        "tags": [
          "主流",
          "双手",
          "短公式",
          "无旋转"
        ]
      }
    ],
    "aufNote": "前右角形成 2x2 黄色方块，左侧双层反手顺势起手。",
    "recognitionMask": {
      "top": "YY-YY----",
      "side": "-YY-YY-----Y"
    }
  },
  {
    "id": "OLL-06",
    "stage": "OLL",
    "group": "小方块",
    "name": "Righty Square (小方块右)",
    "setup": "r U R' U R U2 r'",
    "algorithms": [
      {
        "notation": "r U2 R' U' R U' r'",
        "moveCountSTM": 7,
        "tags": [
          "主流",
          "双手",
          "短公式",
          "无旋转"
        ]
      }
    ],
    "aufNote": "后右角形成 2x2 黄色方块，右手 r 宽转起手极顺畅。",
    "recognitionMask": {
      "top": "-YY-YY---",
      "side": "YY-Y-----YY-"
    }
  },
  {
    "id": "OLL-07",
    "stage": "OLL",
    "group": "小闪电",
    "name": "Wide Sune (小闪电1)",
    "setup": "r U2 R' U' R U' r'",
    "algorithms": [
      {
        "notation": "r U R' U R U2 r'",
        "moveCountSTM": 7,
        "tags": [
          "主流",
          "双手",
          "短公式",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面小闪电形状，小鱼的宽转版本，左前有双黄侧贴。",
    "recognitionMask": {
      "top": "-Y-YY-Y--",
      "side": "-YY-YY--Y---"
    }
  },
  {
    "id": "OLL-08",
    "stage": "OLL",
    "group": "小闪电",
    "name": "Left Wide Sune (小闪电2)",
    "setup": "l' U2 L U L' U l",
    "algorithms": [
      {
        "notation": "l' U' L U' L' U2 l",
        "moveCountSTM": 7,
        "tags": [
          "主流",
          "双手",
          "短公式",
          "无旋转"
        ]
      },
      {
        "notation": "R U2 R' U2 R' F R F'",
        "moveCountSTM": 8,
        "tags": [
          "右手",
          "备选"
        ]
      }
    ],
    "aufNote": "顶面小闪电（OLL-07 镜像），左手宽转起手。",
    "recognitionMask": {
      "top": "-Y--YY--Y",
      "side": "YY----Y--YY-"
    }
  },
  {
    "id": "OLL-09",
    "stage": "OLL",
    "group": "鱼形",
    "name": "Kite (鱼1)",
    "setup": "F U R U' R2 F' R U R U' R'",
    "algorithms": [
      {
        "notation": "R U R' U' R' F R2 U R' U' F'",
        "moveCountSTM": 11,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面呈斜向鱼形，鱼头在后左，F 面右侧有 2 格黄。",
    "recognitionMask": {
      "top": "-Y-YY---Y",
      "side": "YY--Y-Y--Y--"
    }
  },
  {
    "id": "OLL-10",
    "stage": "OLL",
    "group": "鱼形",
    "name": "Anti-Kite (鱼2)",
    "setup": "R U2 R' F R' F' R U' R U' R'",
    "algorithms": [
      {
        "notation": "R U R' U R' F R F' R U2 R'",
        "moveCountSTM": 11,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面呈斜向鱼形（OLL-09 镜像），带 Sledgehammer 触发器。",
    "recognitionMask": {
      "top": "--YYY--Y-",
      "side": "--Y-Y--YY--Y"
    }
  },
  {
    "id": "OLL-11",
    "stage": "OLL",
    "group": "小闪电",
    "name": "Downstairs (小闪电3)",
    "setup": "M U' R U2 R' U' R U' R2 r",
    "algorithms": [
      {
        "notation": "r' R2 U R' U R U2 R' U M'",
        "moveCountSTM": 10,
        "tags": [
          "主流",
          "双手",
          "MU手法"
        ]
      }
    ],
    "aufNote": "小闪电带右侧黄条特征，M' 收尾衔接极快。",
    "recognitionMask": {
      "top": "----YYYY-",
      "side": "--Y--Y-YY-Y-"
    }
  },
  {
    "id": "OLL-12",
    "stage": "OLL",
    "group": "小闪电",
    "name": "Upstairs (小闪电4)",
    "setup": "M' U R' U2 R U R' U R M",
    "algorithms": [
      {
        "notation": "M' R' U' R U' R' U2 R U' M",
        "moveCountSTM": 10,
        "tags": [
          "主流",
          "双手",
          "MU手法"
        ]
      }
    ],
    "aufNote": "小闪电（OLL-11 镜像），适合 M 层连贯手法。",
    "recognitionMask": {
      "top": "YY--YY---",
      "side": "YY-Y--Y---Y-"
    }
  },
  {
    "id": "OLL-13",
    "stage": "OLL",
    "group": "骑士形",
    "name": "Gun (骑士1)",
    "setup": "R U R' U' R' F R2 U R' U' F'",
    "algorithms": [
      {
        "notation": "F U R U' R2 F' R U R U' R'",
        "moveCountSTM": 11,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面骑士步（手枪形），F 面整条 3 格黄色侧贴。",
    "recognitionMask": {
      "top": "---YYYY--",
      "side": "-YY--Y-YY---"
    }
  },
  {
    "id": "OLL-14",
    "stage": "OLL",
    "group": "骑士形",
    "name": "Anti-Gun (骑士2)",
    "setup": "F U F' R' F R U' R' F' R",
    "algorithms": [
      {
        "notation": "R' F R U R' F' R F U' F'",
        "moveCountSTM": 10,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面骑士步（OLL-13 镜像），F 面整条 3 格黄色侧贴。",
    "recognitionMask": {
      "top": "---YYY--Y",
      "side": "YY----YY-Y--"
    }
  },
  {
    "id": "OLL-15",
    "stage": "OLL",
    "group": "骑士形",
    "name": "Squeegee (骑士3)",
    "setup": "l' U' l U' L' U L l' U l",
    "algorithms": [
      {
        "notation": "l' U' l L' U' L U l' U l",
        "moveCountSTM": 10,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面骑士步，侧面呈两段错落黄条（无整条 3 格黄）。",
    "recognitionMask": {
      "top": "Y--YYY---",
      "side": "-YY--Y-Y---Y"
    }
  },
  {
    "id": "OLL-16",
    "stage": "OLL",
    "group": "骑士形",
    "name": "Anti-Squeegee (骑士4)",
    "setup": "r U r' U R U' R' r U' r'",
    "algorithms": [
      {
        "notation": "r U r' R U R' U' r U' r'",
        "moveCountSTM": 10,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面骑士步（OLL-15 镜像），右手宽转起手非常流畅。",
    "recognitionMask": {
      "top": "--YYYY---",
      "side": "YY-Y---Y-Y--"
    }
  },
  {
    "id": "OLL-17",
    "stage": "OLL",
    "group": "点形",
    "name": "Slash (点5)",
    "setup": "F R' F' R U2 F R' F' R U' R U' R'",
    "algorithms": [
      {
        "notation": "R U R' U R' F R F' U2 R' F R F'",
        "moveCountSTM": 13,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面斜对角三点（前右与后左两角黄），F 与 L 面侧黄对称。",
    "recognitionMask": {
      "top": "Y---Y---Y",
      "side": "-Y--Y-YY--YY"
    }
  },
  {
    "id": "OLL-18",
    "stage": "OLL",
    "group": "点形",
    "name": "Crown (点6)",
    "setup": "r' U2 R U R' U r2 U2 R' U' R U' r'",
    "algorithms": [
      {
        "notation": "r U R' U R U2 r2 U' R U' R' U2 r",
        "moveCountSTM": 13,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面皇冠点形（后两角黄），F 面有整条 3 格黄色侧贴。",
    "recognitionMask": {
      "top": "Y-Y-Y----",
      "side": "YYY-Y--Y--Y-"
    }
  },
  {
    "id": "OLL-19",
    "stage": "OLL",
    "group": "点形",
    "name": "Bunny (点7)",
    "setup": "F R' F' R M U R U' R' U' R' r",
    "algorithms": [
      {
        "notation": "r' R U R U R' U' M' R' F R F'",
        "moveCountSTM": 12,
        "tags": [
          "主流",
          "双手",
          "MU手法"
        ]
      }
    ],
    "aufNote": "顶面兔耳点形（后两角黄），F 面仅单棱黄且两侧有对角灯。",
    "recognitionMask": {
      "top": "Y-Y-Y----",
      "side": "-Y-YY--Y--YY"
    }
  },
  {
    "id": "OLL-20",
    "stage": "OLL",
    "group": "点形",
    "name": "X-Shape (点8)",
    "setup": "M U R U R' U' M2 U R U' r'",
    "algorithms": [
      {
        "notation": "r U R' U' M2 U R U' R' U' M'",
        "moveCountSTM": 11,
        "tags": [
          "主流",
          "双手",
          "MU手法"
        ]
      }
    ],
    "aufNote": "四角已正、四棱全翻（X 字形），四面中心对称无需调向。",
    "recognitionMask": {
      "top": "Y-Y-Y-Y-Y",
      "side": "-Y--Y--Y--Y-"
    }
  },
  {
    "id": "OLL-21",
    "stage": "OLL",
    "group": "十字",
    "name": "H / Double Sune (双小鱼)",
    "setup": "R U R' U R U' R' U R U2 R'",
    "algorithms": [
      {
        "notation": "R U2 R' U' R U R' U' R U' R'",
        "moveCountSTM": 11,
        "tags": [
          "主流",
          "双手",
          "Two-Look",
          "无旋转"
        ]
      },
      {
        "notation": "F R U R' U' R U R' U' R U R' U' F'",
        "moveCountSTM": 14,
        "tags": [
          "易记",
          "三连Sexy"
        ]
      }
    ],
    "aufNote": "顶面十字，前后面各有角块双灯（headlights）。",
    "recognitionMask": {
      "top": "-Y-YYY-Y-",
      "side": "Y-Y---Y-Y---"
    }
  },
  {
    "id": "OLL-22",
    "stage": "OLL",
    "group": "十字",
    "name": "Pi / Bruno (π字)",
    "setup": "R' U2 R2 U R2 U R2 U2 R'",
    "algorithms": [
      {
        "notation": "R U2 R2 U' R2 U' R2 U2 R",
        "moveCountSTM": 9,
        "tags": [
          "主流",
          "双手",
          "Two-Look",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面十字，L 面有角块双灯，R 面两角分别朝前与朝后。",
    "recognitionMask": {
      "top": "-Y-YYY-Y-",
      "side": "--Y---Y--Y-Y"
    }
  },
  {
    "id": "OLL-23",
    "stage": "OLL",
    "group": "十字",
    "name": "Headlights (双灯)",
    "setup": "R' U2 R' D' R U2 R' D R2",
    "algorithms": [
      {
        "notation": "R2 D' R U2 R' D R U2 R",
        "moveCountSTM": 9,
        "tags": [
          "主流",
          "双手",
          "Two-Look",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面十字加后两角黄，F 面两个角块形成向前大灯。",
    "recognitionMask": {
      "top": "-Y-YYYYYY",
      "side": "------Y-Y---"
    }
  },
  {
    "id": "OLL-24",
    "stage": "OLL",
    "group": "十字",
    "name": "Chameleon (变色龙)",
    "setup": "F R' F' r U R U' r'",
    "algorithms": [
      {
        "notation": "r U R' U' r' F R F'",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "Two-Look",
          "短公式"
        ]
      }
    ],
    "aufNote": "顶面十字加右两角黄，左侧两角分别朝前与朝后。",
    "recognitionMask": {
      "top": "-YYYYY-YY",
      "side": "Y-------Y---"
    }
  },
  {
    "id": "OLL-25",
    "stage": "OLL",
    "group": "十字",
    "name": "Bowtie (蝴蝶结)",
    "setup": "R' F' r U R U' r' F",
    "algorithms": [
      {
        "notation": "F' r U R' U' r' F R",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "Two-Look",
          "短公式"
        ]
      }
    ],
    "aufNote": "顶面十字加一对对角黄，F 面左角黄朝前、R 面后角黄朝右。",
    "recognitionMask": {
      "top": "-YYYYYYY-",
      "side": "--Y------Y--"
    }
  },
  {
    "id": "OLL-26",
    "stage": "OLL",
    "group": "十字",
    "name": "Anti-Sune (逆小鱼)",
    "setup": "R U R' U R U2 R'",
    "algorithms": [
      {
        "notation": "R U2 R' U' R U' R'",
        "moveCountSTM": 7,
        "tags": [
          "主流",
          "双手",
          "Two-Look",
          "短公式"
        ]
      }
    ],
    "aufNote": "顶面十字加后左角黄，三未正角逆时针排布。",
    "recognitionMask": {
      "top": "-YYYYY-Y-",
      "side": "Y--Y-----Y--"
    }
  },
  {
    "id": "OLL-27",
    "stage": "OLL",
    "group": "十字",
    "name": "Sune (小鱼)",
    "setup": "R U2 R' U' R U' R'",
    "algorithms": [
      {
        "notation": "R U R' U R U2 R'",
        "moveCountSTM": 7,
        "tags": [
          "主流",
          "双手",
          "Two-Look",
          "短公式"
        ]
      }
    ],
    "aufNote": "顶面十字加前左角黄，三未正角顺时针排布，最经典入门公式。",
    "recognitionMask": {
      "top": "-Y-YYYYY-",
      "side": "--Y--Y--Y---"
    }
  },
  {
    "id": "OLL-28",
    "stage": "OLL",
    "group": "全角已正",
    "name": "Stealth (双邻棱)",
    "setup": "R U R' U' R' r U R U' r'",
    "algorithms": [
      {
        "notation": "r U R' U' r' R U R U' R'",
        "moveCountSTM": 10,
        "tags": [
          "主流",
          "双手",
          "MU手法"
        ]
      }
    ],
    "aufNote": "四角全部朝上，仅 F 棱与 R 棱两邻棱需要翻转。",
    "recognitionMask": {
      "top": "YYYYY-Y-Y",
      "side": "-Y--Y-------"
    }
  },
  {
    "id": "OLL-29",
    "stage": "OLL",
    "group": "别扭形",
    "name": "Spotted Chameleon (别扭1)",
    "setup": "R U' R' F' U F R U R' U R U' R'",
    "algorithms": [
      {
        "notation": "R U R' U' R U' R' F' U' F R U R'",
        "moveCountSTM": 13,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面别扭形（L 棱配两邻角），后侧带双角黄灯特征。",
    "recognitionMask": {
      "top": "-YYYY---Y",
      "side": "YY--Y---Y---"
    }
  },
  {
    "id": "OLL-30",
    "stage": "OLL",
    "group": "别扭形",
    "name": "Anti-Spotted Chameleon (别扭2)",
    "setup": "F2 R U' R' U R U R2 F' R F'",
    "algorithms": [
      {
        "notation": "F R' F R2 U' R' U' R U R' F2",
        "moveCountSTM": 11,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面别扭形（OLL-29 镜像），F 起手转入 R-U 连贯手法。",
    "recognitionMask": {
      "top": "-Y-YY-Y-Y",
      "side": "-Y--YY---Y--"
    }
  },
  {
    "id": "OLL-31",
    "stage": "OLL",
    "group": "P字形",
    "name": "Couch (P1)",
    "setup": "R' F R U R' U' F' U R",
    "algorithms": [
      {
        "notation": "R' U' F U R U' R' F' R",
        "moveCountSTM": 9,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面反 P 字形，左侧 2x3 块缺失，右面无整条 3 格黄。",
    "recognitionMask": {
      "top": "-YY-YY--Y",
      "side": "YY------Y-Y-"
    }
  },
  {
    "id": "OLL-32",
    "stage": "OLL",
    "group": "P字形",
    "name": "Anti-Couch (P2)",
    "setup": "f R' F' R U R U' R' S'",
    "algorithms": [
      {
        "notation": "S R U R' U' R' F R f'",
        "moveCountSTM": 9,
        "tags": [
          "主流",
          "双手",
          "S切片"
        ]
      }
    ],
    "aufNote": "顶面正 P 字形（OLL-31 镜像），S 切片起手极其紧凑。",
    "recognitionMask": {
      "top": "--Y-YY-YY",
      "side": "Y------YY-Y-"
    }
  },
  {
    "id": "OLL-33",
    "stage": "OLL",
    "group": "T字形",
    "name": "Key / T-Sexy (T1)",
    "setup": "F R' F' R U R U' R'",
    "algorithms": [
      {
        "notation": "R U R' U' R' F R F'",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "短公式",
          "必背"
        ]
      }
    ],
    "aufNote": "顶面 T 字形，前后面各有一对相邻双黄条（Sexy + Sledge）。",
    "recognitionMask": {
      "top": "--YYYY--Y",
      "side": "YY-----YY---"
    }
  },
  {
    "id": "OLL-34",
    "stage": "OLL",
    "group": "C字形",
    "name": "City (C1)",
    "setup": "F U R' U' R' F' R U R2 U' R'",
    "algorithms": [
      {
        "notation": "R U R2 U' R' F R U R U' F'",
        "moveCountSTM": 11,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面 C 字形，F 面两角成大灯、前后棱黄向外。",
    "recognitionMask": {
      "top": "---YYYY-Y",
      "side": "-Y---Y-Y-Y--"
    }
  },
  {
    "id": "OLL-35",
    "stage": "OLL",
    "group": "鱼形",
    "name": "Fish Salad (鱼3)",
    "setup": "R U2 R' F R' F' R2 U2 R'",
    "algorithms": [
      {
        "notation": "R U2 R2 F R F' R U2 R'",
        "moveCountSTM": 9,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面斜向鱼形，鱼头在后左，双侧角灯朝外对称。",
    "recognitionMask": {
      "top": "Y---YY-YY",
      "side": "Y----Y-Y--Y-"
    }
  },
  {
    "id": "OLL-36",
    "stage": "OLL",
    "group": "W字形",
    "name": "Sea-Mew (W1)",
    "setup": "F' L F L' U' L' U' L U L' U L",
    "algorithms": [
      {
        "notation": "L' U' L U' L' U L U L F' L' F",
        "moveCountSTM": 12,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面台阶 W 形，左侧阶梯斜向右后方。",
    "recognitionMask": {
      "top": "YY--YY--Y",
      "side": "-Y----Y---YY"
    }
  },
  {
    "id": "OLL-37",
    "stage": "OLL",
    "group": "鱼形",
    "name": "Mounted Fish (鱼4)",
    "setup": "R U R' U' R' F R F'",
    "algorithms": [
      {
        "notation": "F R' F' R U R U' R'",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "短公式",
          "必背"
        ]
      }
    ],
    "aufNote": "顶面斜鱼形（OLL-33 逆组合），前左角向内指向中心。",
    "recognitionMask": {
      "top": "YY-YY---Y",
      "side": "YY--YY------"
    }
  },
  {
    "id": "OLL-38",
    "stage": "OLL",
    "group": "W字形",
    "name": "Mario (W2)",
    "setup": "F R' F' R U R U R' U' R U' R'",
    "algorithms": [
      {
        "notation": "R U R' U R U' R' U' R' F R F'",
        "moveCountSTM": 12,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面台阶 W 形（OLL-36 镜像），右手起手流畅。",
    "recognitionMask": {
      "top": "-YYYY-Y--",
      "side": "-Y-YY---Y---"
    }
  },
  {
    "id": "OLL-39",
    "stage": "OLL",
    "group": "大闪电",
    "name": "Fung (大闪电1)",
    "setup": "L U F' U' L' U L F L'",
    "algorithms": [
      {
        "notation": "L F' L' U' L U F U' L'",
        "moveCountSTM": 9,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面 Z 字大闪电，F 面有 2 格连黄条。",
    "recognitionMask": {
      "top": "--YYYYY--",
      "side": "-Y-Y---YY---"
    }
  },
  {
    "id": "OLL-40",
    "stage": "OLL",
    "group": "大闪电",
    "name": "Anti-Fung (大闪电2)",
    "setup": "R' U' F U R U' R' F' R",
    "algorithms": [
      {
        "notation": "R' F R U R' U' F' U R",
        "moveCountSTM": 9,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面 S 字大闪电（OLL-39 镜像），右手起手无旋转。",
    "recognitionMask": {
      "top": "Y--YYY--Y",
      "side": "-Y----YY---Y"
    }
  },
  {
    "id": "OLL-41",
    "stage": "OLL",
    "group": "别扭形",
    "name": "Dalmatian (别扭3)",
    "setup": "F U R U' R' F' R U2 R' U' R U' R'",
    "algorithms": [
      {
        "notation": "R U R' U R U2 R' F R U R' U' F'",
        "moveCountSTM": 13,
        "tags": [
          "主流",
          "双手",
          "易记"
        ]
      }
    ],
    "aufNote": "顶面别扭形（小鱼 + F Sexy F' 组合），后侧双角大灯。",
    "recognitionMask": {
      "top": "-Y-YY-Y-Y",
      "side": "-Y--Y-Y-Y---"
    }
  },
  {
    "id": "OLL-42",
    "stage": "OLL",
    "group": "别扭形",
    "name": "Anti-Dalmatian (别扭4)",
    "setup": "F U R U' R' F' R' U2 R U R' U R",
    "algorithms": [
      {
        "notation": "R' U' R U' R' U2 R F R U R' U' F'",
        "moveCountSTM": 13,
        "tags": [
          "主流",
          "双手",
          "易记"
        ]
      }
    ],
    "aufNote": "顶面别扭形（OLL-41 镜像），组合记忆零负担。",
    "recognitionMask": {
      "top": "Y-YYY--Y-",
      "side": "Y-Y-Y--Y----"
    }
  },
  {
    "id": "OLL-43",
    "stage": "OLL",
    "group": "P字形",
    "name": "Anti-P (P3)",
    "setup": "f' U' L' U L f",
    "algorithms": [
      {
        "notation": "f' L' U' L U f",
        "moveCountSTM": 6,
        "tags": [
          "主流",
          "双手",
          "短公式",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面反 P 字形且 R 面带整条 3 格黄色侧贴（6 步极简）。",
    "recognitionMask": {
      "top": "Y--YY-YY-",
      "side": "---YYY-Y----"
    }
  },
  {
    "id": "OLL-44",
    "stage": "OLL",
    "group": "P字形",
    "name": "P-Shape (P4)",
    "setup": "f U R U' R' f'",
    "algorithms": [
      {
        "notation": "f R U R' U' f'",
        "moveCountSTM": 6,
        "tags": [
          "主流",
          "双手",
          "Two-Look",
          "短公式"
        ]
      }
    ],
    "aufNote": "顶面正 P 字形且 L 面带整条 3 格黄色侧贴（Two-Look 拐角公式）。",
    "recognitionMask": {
      "top": "--Y-YY-YY",
      "side": "-------Y-YYY"
    }
  },
  {
    "id": "OLL-45",
    "stage": "OLL",
    "group": "T字形",
    "name": "Suit Up (T2)",
    "setup": "F U R U' R' F'",
    "algorithms": [
      {
        "notation": "F R U R' U' F'",
        "moveCountSTM": 6,
        "tags": [
          "主流",
          "双手",
          "Two-Look",
          "短公式"
        ]
      }
    ],
    "aufNote": "顶面 T 字形且 L 面带整条 3 格黄条（Two-Look 一字公式）。",
    "recognitionMask": {
      "top": "--YYYY--Y",
      "side": "-Y-----Y-Y-Y"
    }
  },
  {
    "id": "OLL-46",
    "stage": "OLL",
    "group": "C字形",
    "name": "Seein' Headlights (C2)",
    "setup": "R' U' F R' F' R U R",
    "algorithms": [
      {
        "notation": "R' U' R' F R F' U R",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "短公式"
        ]
      }
    ],
    "aufNote": "顶面 C 字形且 L 面有角块双灯，8 步极速完成。",
    "recognitionMask": {
      "top": "YY--Y-YY-",
      "side": "---YYY----Y-"
    }
  },
  {
    "id": "OLL-47",
    "stage": "OLL",
    "group": "小L形",
    "name": "Anti-Breakneck (L1)",
    "setup": "F' U' L' U L U' L' U L F",
    "algorithms": [
      {
        "notation": "F' L' U' L U L' U' L U F",
        "moveCountSTM": 10,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面小拐角（后右两棱），R 面带 3 格黄色整条。",
    "recognitionMask": {
      "top": "-Y--YY---",
      "side": "YY-Y-Y--Y-Y-"
    }
  },
  {
    "id": "OLL-48",
    "stage": "OLL",
    "group": "小L形",
    "name": "Breakneck (L2)",
    "setup": "F U R U' R' U R U' R' F'",
    "algorithms": [
      {
        "notation": "F R U R' U' R U R' U' F'",
        "moveCountSTM": 10,
        "tags": [
          "主流",
          "双手",
          "易记",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面小拐角（后左两棱），L 面带 3 格黄色整条（F 双 Sexy F'）。",
    "recognitionMask": {
      "top": "-Y-YY----",
      "side": "-YY-Y-Y--Y-Y"
    }
  },
  {
    "id": "OLL-49",
    "stage": "OLL",
    "group": "小L形",
    "name": "Right Back Squeezy (L3)",
    "setup": "r' U r2 U' r2 U' r2 U r'",
    "algorithms": [
      {
        "notation": "r U' r2 U r2 U r2 U' r",
        "moveCountSTM": 9,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面小拐角（前右两棱），F 面有 2 格黄，右宽转极速。",
    "recognitionMask": {
      "top": "-Y--YY---",
      "side": "-YY---Y--YYY"
    }
  },
  {
    "id": "OLL-50",
    "stage": "OLL",
    "group": "小L形",
    "name": "Right Front Squeezy (L4)",
    "setup": "r U' r2 U r2 U r2 U' r",
    "algorithms": [
      {
        "notation": "r' U r2 U' r2 U' r2 U r'",
        "moveCountSTM": 9,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面小拐角（OLL-49 镜像），B 面有 2 格黄。",
    "recognitionMask": {
      "top": "----YY-Y-",
      "side": "--Y---YY-YYY"
    }
  },
  {
    "id": "OLL-51",
    "stage": "OLL",
    "group": "一字形",
    "name": "Bottlecap (一字1)",
    "setup": "f U R U' R' U R U' R' f'",
    "algorithms": [
      {
        "notation": "f R U R' U' R U R' U' f'",
        "moveCountSTM": 10,
        "tags": [
          "主流",
          "双手",
          "易记",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面横向一字，L 面有角块双灯，R 面两角分别朝前与朝后。",
    "recognitionMask": {
      "top": "---YYY---",
      "side": "-YY---YY-Y-Y"
    }
  },
  {
    "id": "OLL-52",
    "stage": "OLL",
    "group": "一字形",
    "name": "Rice Cooker (一字2)",
    "setup": "R' U' R U' R' U F' U F R",
    "algorithms": [
      {
        "notation": "R' F' U' F U' R U R' U R",
        "moveCountSTM": 10,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面纵向一字，R 面有整条 3 格黄条，L 面两角朝前后。",
    "recognitionMask": {
      "top": "-Y--Y--Y-",
      "side": "--Y-Y-Y--YYY"
    }
  },
  {
    "id": "OLL-53",
    "stage": "OLL",
    "group": "小L形",
    "name": "Frying Pan (L5)",
    "setup": "l' U' L U' L' U L U' L' U2 l",
    "algorithms": [
      {
        "notation": "l' U2 L U L' U' L U L' U l",
        "moveCountSTM": 11,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面小拐角（前左两棱），L 面有整条 3 格黄，F/B 各 2 格。",
    "recognitionMask": {
      "top": "-Y--YY---",
      "side": "YYY---Y-Y-Y-"
    }
  },
  {
    "id": "OLL-54",
    "stage": "OLL",
    "group": "小L形",
    "name": "Anti-Frying Pan (L6)",
    "setup": "r U R' U R U' R' U R U2 r'",
    "algorithms": [
      {
        "notation": "r U2 R' U' R U R' U' R U' r'",
        "moveCountSTM": 11,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面小拐角（OLL-53 镜像），R 面有整条 3 格黄。",
    "recognitionMask": {
      "top": "-Y-YY----",
      "side": "YYY-Y-Y-Y---"
    }
  },
  {
    "id": "OLL-55",
    "stage": "OLL",
    "group": "一字形",
    "name": "Highway (一字3)",
    "setup": "R U' R' U' R U R2 F R2 U R' U' R' F' R",
    "algorithms": [
      {
        "notation": "R' F R U R U' R2 F' R2 U' R' U R U R'",
        "moveCountSTM": 15,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面纵向一字，左右两侧均有整条 3 格黄色侧贴。",
    "recognitionMask": {
      "top": "---YYY---",
      "side": "YYY---YYY---"
    }
  },
  {
    "id": "OLL-56",
    "stage": "OLL",
    "group": "一字形",
    "name": "Streetlights (一字4)",
    "setup": "r U r' R U R' U' R U R' U' r U' r'",
    "algorithms": [
      {
        "notation": "r U r' U R U' R' U R U' R' r U' r'",
        "moveCountSTM": 14,
        "tags": [
          "主流",
          "双手",
          "易记"
        ]
      }
    ],
    "aufNote": "顶面横向一字，左右双角均为大灯朝前后对称。",
    "recognitionMask": {
      "top": "---YYY---",
      "side": "-Y-Y-Y-Y-Y-Y"
    }
  },
  {
    "id": "OLL-57",
    "stage": "OLL",
    "group": "全角已正",
    "name": "Mummy / H-Edges (双对棱)",
    "setup": "r U R' U' M U R U' R'",
    "algorithms": [
      {
        "notation": "R U R' U' M' U R U' r'",
        "moveCountSTM": 9,
        "tags": [
          "主流",
          "双手",
          "MU手法",
          "短公式"
        ]
      }
    ],
    "aufNote": "四角全部朝上，仅前后两对棱需要翻转（9 步无旋转）。",
    "recognitionMask": {
      "top": "Y-YYYYY-Y",
      "side": "-Y-----Y----"
    }
  }
];
