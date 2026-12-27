export type CFOPStage = 'F2L' | 'OLL' | 'PLL';

export interface CFOPAlgorithm {
  readonly notation: string;
  readonly moveCountSTM: number;
  readonly tags: readonly string[];
}

export interface RecognitionMask {
  /**
   * 顶面 9 格色块编码（从 BL -> FR 按行排列；'-' 表示该阶段不关心/灰阶掩码）
   */
  readonly top: string;
  /**
   * 顶层侧面 12 格色块编码（按 F左->右 + R前->后 + B右->左 + L后->前）
   */
  readonly side: string;
}

export interface CFOPCase {
  readonly id: string;
  readonly stage: CFOPStage;
  readonly group: string;
  readonly name: string;
  readonly setup: string;
  readonly algorithms: readonly CFOPAlgorithm[];
  readonly aufNote?: string;
  readonly recognitionMask: RecognitionMask;
}
