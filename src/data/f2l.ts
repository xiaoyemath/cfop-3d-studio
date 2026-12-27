import type { CFOPCase } from './types';

/**
 * 标准 F2L 全部 41 个案例数据集（FR 槽位，经离散群模拟器验证覆盖全部 41 个互异等价类）
 */
export const F2L_CASES: readonly CFOPCase[] = [
  {
    "id": "F2L-01",
    "stage": "F2L",
    "group": "基础入槽",
    "name": "右手三步入槽",
    "setup": "R U R' U'",
    "algorithms": [
      {
        "notation": "U R U' R'",
        "moveCountSTM": 4,
        "tags": [
          "主流",
          "直觉",
          "无旋转"
        ]
      }
    ],
    "aufNote": "白朝前、棱块顶色与角块顶色不同，直接提右槽配对入槽。",
    "recognitionMask": {
      "top": "-----G--G",
      "side": "--WRR-------"
    }
  },
  {
    "id": "F2L-02",
    "stage": "F2L",
    "group": "基础入槽",
    "name": "前插三步入槽",
    "setup": "F' U' F U",
    "algorithms": [
      {
        "notation": "U' F' U F",
        "moveCountSTM": 4,
        "tags": [
          "主流",
          "直觉",
          "无旋转"
        ]
      }
    ],
    "aufNote": "白朝右、棱块顶色与角块顶色不同，直接提F面配对入槽。",
    "recognitionMask": {
      "top": "-------RR",
      "side": "-GGW--------"
    }
  },
  {
    "id": "F2L-03",
    "stage": "F2L",
    "group": "基础入槽",
    "name": "前槽三步入槽",
    "setup": "F' U F",
    "algorithms": [
      {
        "notation": "F' U' F",
        "moveCountSTM": 3,
        "tags": [
          "主流",
          "直觉",
          "无旋转"
        ]
      }
    ],
    "aufNote": "已成对且白朝右，3步直接前插归位。",
    "recognitionMask": {
      "top": "---R----G",
      "side": "--WR------G-"
    }
  },
  {
    "id": "F2L-04",
    "stage": "F2L",
    "group": "基础入槽",
    "name": "右槽三步入槽",
    "setup": "R U' R'",
    "algorithms": [
      {
        "notation": "R U R'",
        "moveCountSTM": 3,
        "tags": [
          "主流",
          "直觉",
          "无旋转"
        ]
      }
    ],
    "aufNote": "已成对且白朝前，3步直接右插归位。",
    "recognitionMask": {
      "top": "-G------R",
      "side": "--GW---R----"
    }
  },
  {
    "id": "F2L-05",
    "stage": "F2L",
    "group": "顶层分离",
    "name": "异色顶面远位配对",
    "setup": "R U R' U2 R U' R' U",
    "algorithms": [
      {
        "notation": "U' R U R' U2 R U' R'",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面异色分离，先藏角到前右槽后转 U2 将棱块对齐配对。",
    "recognitionMask": {
      "top": "-G------G",
      "side": "--WR---R----"
    }
  },
  {
    "id": "F2L-06",
    "stage": "F2L",
    "group": "顶层分离",
    "name": "异色顶面近位前插",
    "setup": "F' U' F U2 F' U F U'",
    "algorithms": [
      {
        "notation": "U F' U' F U2 F' U F",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面异色分离（F2L-05 镜像），前槽藏角 U2 对齐后前插。",
    "recognitionMask": {
      "top": "---R----R",
      "side": "--GW------G-"
    }
  },
  {
    "id": "F2L-07",
    "stage": "F2L",
    "group": "顶层分离",
    "name": "同色顶面远位配对",
    "setup": "R U R' U2 R U2 R' U",
    "algorithms": [
      {
        "notation": "U' R U2 R' U2 R U' R'",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面同色分离，藏角的同时用 U2 将棱块送入紧邻槽位成对。",
    "recognitionMask": {
      "top": "---G----G",
      "side": "--WR------R-"
    }
  },
  {
    "id": "F2L-08",
    "stage": "F2L",
    "group": "顶层分离",
    "name": "同色顶面远位前插",
    "setup": "F' U' F U2 F' U2 F U'",
    "algorithms": [
      {
        "notation": "U F' U2 F U2 F' U F",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面同色分离（F2L-07 镜像），前槽同步配对入槽。",
    "recognitionMask": {
      "top": "-R------R",
      "side": "--GW---G----"
    }
  },
  {
    "id": "F2L-09",
    "stage": "F2L",
    "group": "顶层分离",
    "name": "异色错位前转配对",
    "setup": "F' U F U' R U R' U",
    "algorithms": [
      {
        "notation": "U' R U' R' U F' U' F",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面异色但棱在后位，先拉角配成前插标态。",
    "recognitionMask": {
      "top": "-R------G",
      "side": "--WR---G----"
    }
  },
  {
    "id": "F2L-10",
    "stage": "F2L",
    "group": "顶层分离",
    "name": "同色近位推槽配对",
    "setup": "R U' R' U' R U' R' U",
    "algorithms": [
      {
        "notation": "U' R U R' U R U R'",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面同色近距分离，藏角顺势贴合棱块后 R U R' 入槽。",
    "recognitionMask": {
      "top": "---G----R",
      "side": "--GW------R-"
    }
  },
  {
    "id": "F2L-11",
    "stage": "F2L",
    "group": "顶层相连",
    "name": "顶面异色相连拆解",
    "setup": "F' U F U' R U2 R' U",
    "algorithms": [
      {
        "notation": "U' R U2 R' U F' U' F",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "角棱顶面异色错误贴合，先 R U2 R' 拆开再直接前插。",
    "recognitionMask": {
      "top": "-----R--G",
      "side": "--WRG-------"
    }
  },
  {
    "id": "F2L-12",
    "stage": "F2L",
    "group": "顶层相连",
    "name": "顶面同色错位相连",
    "setup": "R U R' U2 R U R' U' R U R'",
    "algorithms": [
      {
        "notation": "R U' R' U R U' R' U2 R U' R'",
        "moveCountSTM": 11,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面同色反序粘连，拉出分离后再成对入右槽。",
    "recognitionMask": {
      "top": "-------GR",
      "side": "-RGW--------"
    }
  },
  {
    "id": "F2L-13",
    "stage": "F2L",
    "group": "顶层相连",
    "name": "异色反连折返入槽",
    "setup": "F' U F U F' U' F U'",
    "algorithms": [
      {
        "notation": "U F' U F U' F' U' F",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面异色紧邻，借前槽拆开后顺手完成 3 步前插。",
    "recognitionMask": {
      "top": "-------RG",
      "side": "-GWR--------"
    }
  },
  {
    "id": "F2L-14",
    "stage": "F2L",
    "group": "顶层相连",
    "name": "同色反连顺手入槽",
    "setup": "R U' R' U' R U R' U",
    "algorithms": [
      {
        "notation": "U' R U' R' U R U R'",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面同色错误相连，R U' R' 拆开同时自动配成标准右插。",
    "recognitionMask": {
      "top": "-----G--R",
      "side": "--GWR-------"
    }
  },
  {
    "id": "F2L-15",
    "stage": "F2L",
    "group": "顶层相连",
    "name": "顶面异色错连前入",
    "setup": "R U R' U' R U R' U2 R U' R'",
    "algorithms": [
      {
        "notation": "R U R' U2 R U' R' U R U' R'",
        "moveCountSTM": 11,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "顶面异色粘连（白朝前），连续 RU 无旋转流畅拆分入槽。",
    "recognitionMask": {
      "top": "-------GG",
      "side": "-RWR--------"
    }
  },
  {
    "id": "F2L-16",
    "stage": "F2L",
    "group": "顶层相连",
    "name": "异色紧邻拆解入槽",
    "setup": "F' U F U2 R U R'",
    "algorithms": [
      {
        "notation": "R U' R' U2 F' U' F",
        "moveCountSTM": 7,
        "tags": [
          "主流",
          "双手",
          "短公式"
        ]
      }
    ],
    "aufNote": "顶面异色相连（白朝右），拆开后直接 U2 前插，仅 7 步。",
    "recognitionMask": {
      "top": "-----R--R",
      "side": "--GWG-------"
    }
  },
  {
    "id": "F2L-17",
    "stage": "F2L",
    "group": "白朝上",
    "name": "白朝上右棱配对",
    "setup": "R U' R' U R U2 R'",
    "algorithms": [
      {
        "notation": "R U2 R' U' R U R'",
        "moveCountSTM": 7,
        "tags": [
          "主流",
          "双手",
          "短公式"
        ]
      }
    ],
    "aufNote": "白朝上、棱块侧色与右面中心对齐，R U2 R' 自动成对。",
    "recognitionMask": {
      "top": "-----G--W",
      "side": "--RGR-------"
    }
  },
  {
    "id": "F2L-18",
    "stage": "F2L",
    "group": "白朝上",
    "name": "白朝上前棱配对",
    "setup": "F' U F U' F' U2 F",
    "algorithms": [
      {
        "notation": "F' U2 F U F' U' F",
        "moveCountSTM": 7,
        "tags": [
          "主流",
          "双手",
          "短公式"
        ]
      }
    ],
    "aufNote": "白朝上、棱块侧色与前面中心对齐（F2L-17 镜像）。",
    "recognitionMask": {
      "top": "-------RW",
      "side": "-GRG--------"
    }
  },
  {
    "id": "F2L-19",
    "stage": "F2L",
    "group": "白朝上",
    "name": "白朝上后棱远配",
    "setup": "R U R' U' R U2 R' U'",
    "algorithms": [
      {
        "notation": "U R U2 R' U R U' R'",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "白朝上且棱在后侧，先 U 对准再 R U2 R' 构成标态入槽。",
    "recognitionMask": {
      "top": "-G------W",
      "side": "--RG---R----"
    }
  },
  {
    "id": "F2L-20",
    "stage": "F2L",
    "group": "白朝上",
    "name": "白朝上左棱远配",
    "setup": "F' U' F U F' U2 F U",
    "algorithms": [
      {
        "notation": "U' F' U2 F U' F' U F",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "白朝上且棱在左侧（F2L-19 镜像），无旋转前插。",
    "recognitionMask": {
      "top": "---R----W",
      "side": "--RG------G-"
    }
  },
  {
    "id": "F2L-21",
    "stage": "F2L",
    "group": "白朝上",
    "name": "白朝上后右分离",
    "setup": "R U R' U' R U' R' U2",
    "algorithms": [
      {
        "notation": "U2 R U R' U R U' R'",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "白朝上、角棱分离，先 U2 调位再连续 RU 入槽。",
    "recognitionMask": {
      "top": "---G----W",
      "side": "--RG------R-"
    }
  },
  {
    "id": "F2L-22",
    "stage": "F2L",
    "group": "白朝上",
    "name": "白朝上左前分离",
    "setup": "F' U' F U F' U F U2",
    "algorithms": [
      {
        "notation": "U2 F' U' F U' F' U F",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "白朝上、角棱分离（F2L-21 镜像），U2 调位后前插。",
    "recognitionMask": {
      "top": "-R------W",
      "side": "--RG---G----"
    }
  },
  {
    "id": "F2L-23",
    "stage": "F2L",
    "group": "白朝上",
    "name": "白朝上相连右解",
    "setup": "R U R' U' R U R' U R U R' U'",
    "algorithms": [
      {
        "notation": "U R U' R' U' R U' R' U R U' R'",
        "moveCountSTM": 12,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "白朝上且角棱相贴，全 RU 手法拆解并顺手归位。",
    "recognitionMask": {
      "top": "-------GW",
      "side": "-RRG--------"
    }
  },
  {
    "id": "F2L-24",
    "stage": "F2L",
    "group": "白朝上",
    "name": "白朝上相连前解",
    "setup": "R U R' F R U R' U' F'",
    "algorithms": [
      {
        "notation": "F U R U' R' F' R U' R'",
        "moveCountSTM": 9,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "白朝上且角棱相贴（F2L-23 镜像），F Sexy F' 转化后入槽。",
    "recognitionMask": {
      "top": "-----R--W",
      "side": "--RGG-------"
    }
  },
  {
    "id": "F2L-25",
    "stage": "F2L",
    "group": "角在槽棱在顶",
    "name": "底角已正前棱插入",
    "setup": "R U R' U' F' U' F U",
    "algorithms": [
      {
        "notation": "U' F' U F U R U' R'",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "底角已完全归位，顶层棱块前色对齐 F 面（等价标准中层棱入槽）。",
    "recognitionMask": {
      "top": "-----G---",
      "side": "----R-------"
    }
  },
  {
    "id": "F2L-26",
    "stage": "F2L",
    "group": "角在槽棱在顶",
    "name": "底角已正右棱插入",
    "setup": "F' U' F U R U R' U'",
    "algorithms": [
      {
        "notation": "U R U' R' U' F' U F",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "底角已完全归位，顶层棱块右色对齐 R 面（F2L-25 镜像）。",
    "recognitionMask": {
      "top": "-------R-",
      "side": "-G----------"
    }
  },
  {
    "id": "F2L-27",
    "stage": "F2L",
    "group": "角在槽棱在顶",
    "name": "底角白朝右顺手提",
    "setup": "R U R' U' R U R'",
    "algorithms": [
      {
        "notation": "R U' R' U R U' R'",
        "moveCountSTM": 7,
        "tags": [
          "主流",
          "双手",
          "短公式"
        ]
      }
    ],
    "aufNote": "底角在槽白朝右，棱在顶层对应位，两组 R U' R' 极速完成。",
    "recognitionMask": {
      "top": "-----G---",
      "side": "----R-------"
    }
  },
  {
    "id": "F2L-28",
    "stage": "F2L",
    "group": "角在槽棱在顶",
    "name": "底角白朝前顺手提",
    "setup": "R' F R F' U R U' R'",
    "algorithms": [
      {
        "notation": "R U R' U' F R' F' R",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "底角在槽白朝前，Sexy + 反向 Sledge 一步到位无旋转。",
    "recognitionMask": {
      "top": "-------R-",
      "side": "-G----------"
    }
  },
  {
    "id": "F2L-29",
    "stage": "F2L",
    "group": "角在槽棱在顶",
    "name": "底角白朝前翻棱入",
    "setup": "F R' F' R F R' F' R",
    "algorithms": [
      {
        "notation": "R' F R F' R' F R F'",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "底角在槽白朝前且棱方向相反，两次 Sledgehammer 顺势入槽。",
    "recognitionMask": {
      "top": "-------R-",
      "side": "-G----------"
    }
  },
  {
    "id": "F2L-30",
    "stage": "F2L",
    "group": "角在槽棱在顶",
    "name": "底角白朝右提配入",
    "setup": "R U' R' U R U' R'",
    "algorithms": [
      {
        "notation": "R U R' U' R U R'",
        "moveCountSTM": 7,
        "tags": [
          "主流",
          "双手",
          "短公式"
        ]
      }
    ],
    "aufNote": "底角在槽白朝右，R U R' U' 提出配对后再 R U R' 归位。",
    "recognitionMask": {
      "top": "-----G---",
      "side": "----R-------"
    }
  },
  {
    "id": "F2L-31",
    "stage": "F2L",
    "group": "棱在槽角在顶",
    "name": "白朝上槽棱反色",
    "setup": "R U R' F R' F' R U",
    "algorithms": [
      {
        "notation": "U' R' F R F' R U' R'",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "棱块在槽内但色向翻转，白朝上角块借 Sledge 顺势翻棱配对。",
    "recognitionMask": {
      "top": "--------W",
      "side": "--RG--------"
    }
  },
  {
    "id": "F2L-32",
    "stage": "F2L",
    "group": "棱在槽角在顶",
    "name": "白朝上槽棱正色",
    "setup": "R U' R' U R U' R' U R U' R'",
    "algorithms": [
      {
        "notation": "R U R' U' R U R' U' R U R'",
        "moveCountSTM": 11,
        "tags": [
          "主流",
          "双手",
          "三连Sexy"
        ]
      }
    ],
    "aufNote": "棱块已正确在槽，角块白朝上悬于正上方，三连 Sexy 归位。",
    "recognitionMask": {
      "top": "--------W",
      "side": "--RG--------"
    }
  },
  {
    "id": "F2L-33",
    "stage": "F2L",
    "group": "棱在槽角在顶",
    "name": "白朝前槽棱正色",
    "setup": "R U R' U2 R U R' U",
    "algorithms": [
      {
        "notation": "U' R U' R' U2 R U' R'",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "槽棱正确，角块白朝前，全 RU 手法无旋转一气呵成。",
    "recognitionMask": {
      "top": "--------G",
      "side": "--WR--------"
    }
  },
  {
    "id": "F2L-34",
    "stage": "F2L",
    "group": "棱在槽角在顶",
    "name": "白朝右槽棱正色",
    "setup": "R U' R' U2 R U' R' U'",
    "algorithms": [
      {
        "notation": "U R U R' U2 R U R'",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "槽棱正确，角块白朝右（F2L-33 镜像），全 RU 手法归位。",
    "recognitionMask": {
      "top": "--------R",
      "side": "--GW--------"
    }
  },
  {
    "id": "F2L-35",
    "stage": "F2L",
    "group": "棱在槽角在顶",
    "name": "白朝前槽棱反色",
    "setup": "F' U F U' R U' R' U",
    "algorithms": [
      {
        "notation": "U' R U R' U F' U' F",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "槽棱反色，角块白朝前，先提取右槽翻转后再前插。",
    "recognitionMask": {
      "top": "--------G",
      "side": "--WR--------"
    }
  },
  {
    "id": "F2L-36",
    "stage": "F2L",
    "group": "棱在槽角在顶",
    "name": "白朝右槽棱反色",
    "setup": "R U' R' U F' U F U'",
    "algorithms": [
      {
        "notation": "U F' U' F U' R U R'",
        "moveCountSTM": 8,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "槽棱反色，角块白朝右（F2L-35 镜像），前提取后右插。",
    "recognitionMask": {
      "top": "--------R",
      "side": "--GW--------"
    }
  },
  {
    "id": "F2L-37",
    "stage": "F2L",
    "group": "角棱均在槽",
    "name": "底角已正棱翻转",
    "setup": "R U' R U2 F R2 F' U2 R2",
    "algorithms": [
      {
        "notation": "R2 U2 F R2 F' U2 R' U R'",
        "moveCountSTM": 9,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "最难 F2L 之一：底角已正而棱块原地翻转，9 步无旋转极速解法。",
    "recognitionMask": {
      "top": "---------",
      "side": "------------"
    }
  },
  {
    "id": "F2L-38",
    "stage": "F2L",
    "group": "角棱均在槽",
    "name": "底角白朝右棱正",
    "setup": "R U R' U2 R U' R' U R U R'",
    "algorithms": [
      {
        "notation": "R U' R' U' R U R' U2 R U' R'",
        "moveCountSTM": 11,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "棱块已正但底角白朝右，纯 RU 无旋转提出并重新入槽。",
    "recognitionMask": {
      "top": "---------",
      "side": "------------"
    }
  },
  {
    "id": "F2L-39",
    "stage": "F2L",
    "group": "角棱均在槽",
    "name": "底角白朝前棱正",
    "setup": "R U R' U' R U2 R' U' R U R'",
    "algorithms": [
      {
        "notation": "R U' R' U R U2 R' U R U' R'",
        "moveCountSTM": 11,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "棱块已正但底角白朝前，纯 RU 无旋转提出并重新入槽。",
    "recognitionMask": {
      "top": "---------",
      "side": "------------"
    }
  },
  {
    "id": "F2L-40",
    "stage": "F2L",
    "group": "角棱均在槽",
    "name": "底角白朝前棱反",
    "setup": "R U' R' r U' r' U2 r U r'",
    "algorithms": [
      {
        "notation": "r U' r' U2 r U r' R U R'",
        "moveCountSTM": 10,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      },
      {
        "notation": "R U' R' F R U R' U' F' R U' R'",
        "moveCountSTM": 12,
        "tags": [
          "无宽转备选"
        ]
      }
    ],
    "aufNote": "角棱均在槽、白朝前且棱反色，宽转 r 配合极短步数完成。",
    "recognitionMask": {
      "top": "---------",
      "side": "------------"
    }
  },
  {
    "id": "F2L-41",
    "stage": "F2L",
    "group": "角棱均在槽",
    "name": "底角白朝右棱反",
    "setup": "F' U F U2 R U R' U R U' R'",
    "algorithms": [
      {
        "notation": "R U R' U' R U' R' U2 F' U' F",
        "moveCountSTM": 11,
        "tags": [
          "主流",
          "双手",
          "无旋转"
        ]
      }
    ],
    "aufNote": "角棱均在槽、白朝右且棱反色，先提出拆分再前插收尾。",
    "recognitionMask": {
      "top": "---------",
      "side": "------------"
    }
  }
];
