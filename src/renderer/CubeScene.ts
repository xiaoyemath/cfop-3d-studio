import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  invertMove,
  type FaceSymbol,
  type LayerCoord,
  type ParsedMove,
  type RotationAxis,
} from '../core/parser';

export type FaceKey = FaceSymbol;
export type { ParsedMove, LayerCoord, RotationAxis };
export { invertMove as invertParsedMove };

export type CubeMaskMode = 'none' | 'f2l' | 'oll' | 'pll';

export interface CubeColorPalette {
  readonly U: number;
  readonly D: number;
  readonly F: number;
  readonly B: number;
  readonly R: number;
  readonly L: number;
  readonly body: number;
  readonly masked: number;
  readonly background: number;
}

export interface CubeSceneOptions {
  readonly colors: CubeColorPalette;
  readonly transparentBackground: boolean;
  readonly defaultStepDurationMs: number;
  readonly minZoomDistance: number;
  readonly maxZoomDistance: number;
  readonly initialCameraPosition: readonly [number, number, number];
  readonly maskMode: CubeMaskMode;
  readonly mirrorView: boolean;
  readonly onStateChange?: (snapshot: CubePlaybackSnapshot) => void;
}

export interface CubePlaybackSnapshot {
  readonly isAnimating: boolean;
  readonly executedCount: number;
  readonly remainingCount: number;
  readonly canStepBackward: boolean;
  readonly canStepForward: boolean;
}

/**
 * 统一魔方 3D 渲染器适配器接口（预留切换 cubing.js 等渲染后端的解耦契约）
 */
export interface ICubeRendererAdapter {
  setState(moves: readonly ParsedMove[]): void;
  loadSequence(moves: readonly ParsedMove[]): void;
  enqueueMoves(moves: readonly ParsedMove[], durationMs: number): Promise<void>;
  stepForward(durationMs?: number): Promise<void>;
  stepBackward(durationMs?: number): Promise<void>;
  setMaskMode(mode: CubeMaskMode): void;
  setMirrorView(enabled: boolean): void;
  resetCamera(): void;
  reset(): void;
  dispose(): void;
}

interface DiscreteCoord {
  x: LayerCoord;
  y: LayerCoord;
  z: LayerCoord;
}

interface StickerRecord {
  readonly mesh: THREE.Mesh;
  readonly homeFace: FaceKey;
}

interface CubieRecord {
  readonly id: string;
  readonly group: THREE.Group;
  readonly homeCoord: Readonly<DiscreteCoord>;
  coord: DiscreteCoord;
  readonly stickers: readonly StickerRecord[];
}

type QueueCommand =
  | {
      readonly kind: 'move';
      readonly move: ParsedMove;
      readonly durationMs: number;
      readonly resolve: () => void;
    }
  | {
      readonly kind: 'stepForward';
      readonly durationMs: number;
      readonly resolve: () => void;
    }
  | {
      readonly kind: 'stepBackward';
      readonly durationMs: number;
      readonly resolve: () => void;
    };

interface ActiveAnimation {
  readonly kind: 'move' | 'stepForward' | 'stepBackward';
  readonly appliedMove: ParsedMove;
  readonly historyMove: ParsedMove;
  readonly axisVector: THREE.Vector3;
  readonly targetAngleRad: number;
  readonly durationMs: number;
  readonly startTimeMs: number;
  readonly cubies: readonly CubieRecord[];
  readonly resolve: () => void;
}

const CUBIE_SPACING = 1.0;
const CUBIE_SIZE = 0.96;
const CUBIE_BEVEL_RADIUS = 0.08;
const CUBIE_BEVEL_SEGMENTS = 4;
const STICKER_SIZE = 0.78;
const STICKER_CORNER_RADIUS = 0.08;
const STICKER_SURFACE_OFFSET = CUBIE_SIZE * 0.5 + 0.004;
const HALF_PI = Math.PI * 0.5;
const BASE_ROTATE_SPEED = 0.85;

export const DEFAULT_COLOR_PALETTE: CubeColorPalette = {
  U: 0xfacc15,
  D: 0xf8fafc,
  F: 0x16a34a,
  B: 0x2563eb,
  R: 0xdc2626,
  L: 0xf97316,
  body: 0x14171d,
  masked: 0x3b4252,
  background: 0x0b101b,
};

export const DEFAULT_SCENE_OPTIONS: CubeSceneOptions = {
  colors: DEFAULT_COLOR_PALETTE,
  transparentBackground: false,
  defaultStepDurationMs: 260,
  minZoomDistance: 4.2,
  maxZoomDistance: 12.0,
  initialCameraPosition: [4.6, 3.8, 5.2],
  maskMode: 'none',
  mirrorView: false,
};

const AXIS_VECTORS: Readonly<Record<RotationAxis, THREE.Vector3>> = {
  x: new THREE.Vector3(1, 0, 0),
  y: new THREE.Vector3(0, 1, 0),
  z: new THREE.Vector3(0, 0, 1),
};

const FACE_ORIENTATIONS: Readonly<
  Record<FaceKey, { readonly offset: readonly [number, number, number]; readonly quat: THREE.Quaternion }>
> = {
  F: {
    offset: [0, 0, STICKER_SURFACE_OFFSET],
    quat: new THREE.Quaternion(),
  },
  B: {
    offset: [0, 0, -STICKER_SURFACE_OFFSET],
    quat: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI),
  },
  R: {
    offset: [STICKER_SURFACE_OFFSET, 0, 0],
    quat: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), HALF_PI),
  },
  L: {
    offset: [-STICKER_SURFACE_OFFSET, 0, 0],
    quat: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -HALF_PI),
  },
  U: {
    offset: [0, STICKER_SURFACE_OFFSET, 0],
    quat: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -HALF_PI),
  },
  D: {
    offset: [0, -STICKER_SURFACE_OFFSET, 0],
    quat: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), HALF_PI),
  },
};

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function clampLayer(value: number): LayerCoord {
  if (value <= -1) {
    return -1;
  }
  if (value >= 1) {
    return 1;
  }
  return 0;
}

function createRoundedStickerGeometry(size: number, radius: number, curveSegments: number): THREE.ShapeGeometry {
  const half = size * 0.5;
  const r = Math.min(radius, half * 0.45);
  const shape = new THREE.Shape();

  shape.moveTo(-half + r, -half);
  shape.lineTo(half - r, -half);
  shape.quadraticCurveTo(half, -half, half, -half + r);
  shape.lineTo(half, half - r);
  shape.quadraticCurveTo(half, half, half - r, half);
  shape.lineTo(-half + r, half);
  shape.quadraticCurveTo(-half, half, -half, half - r);
  shape.lineTo(-half, -half + r);
  shape.quadraticCurveTo(-half, -half, -half + r, -half);

  return new THREE.ShapeGeometry(shape, curveSegments);
}

/**
 * 将单个近正交向量投影到最近的符号坐标轴（±X / ±Y / ±Z），可排除已占用的轴索引
 */
function snapToCardinalAxis(vec: THREE.Vector3, excludedAxisIndex: number): number {
  const x = vec.x;
  const y = vec.y;
  const z = vec.z;
  let bestIndex = 0;
  let bestAbs = -1;
  let bestVal = 0;

  if (excludedAxisIndex !== 0 && Math.abs(x) > bestAbs) {
    bestAbs = Math.abs(x);
    bestIndex = 0;
    bestVal = x;
  }
  if (excludedAxisIndex !== 1 && Math.abs(y) > bestAbs) {
    bestAbs = Math.abs(y);
    bestIndex = 1;
    bestVal = y;
  }
  if (excludedAxisIndex !== 2 && Math.abs(z) > bestAbs) {
    bestAbs = Math.abs(z);
    bestIndex = 2;
    bestVal = z;
  }

  const sign = bestVal >= 0 ? 1 : -1;
  vec.set(
    bestIndex === 0 ? sign : 0,
    bestIndex === 1 ? sign : 0,
    bestIndex === 2 ? sign : 0
  );
  return bestIndex;
}

export class CubeScene implements ICubeRendererAdapter {
  private readonly container: HTMLElement;
  private readonly options: CubeSceneOptions;

  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly controls: OrbitControls;

  private readonly cubeRoot: THREE.Group;
  private readonly pivot: THREE.Object3D;

  private readonly baseGeometry: RoundedBoxGeometry;
  private readonly stickerGeometry: THREE.ShapeGeometry;
  private readonly baseMaterial: THREE.MeshStandardMaterial;
  private readonly faceMaterials: Readonly<Record<FaceKey, THREE.MeshStandardMaterial>>;
  private readonly maskedMaterial: THREE.MeshStandardMaterial;

  private readonly cubies: readonly CubieRecord[];

  private readonly tmpMatrix = new THREE.Matrix4();
  private readonly tmpAxisX = new THREE.Vector3();
  private readonly tmpAxisY = new THREE.Vector3();
  private readonly tmpAxisZ = new THREE.Vector3();

  private readonly resizeObserver: ResizeObserver;
  private readonly handleContextLost: (event: Event) => void;
  private readonly handleContextRestored: () => void;

  private maskMode: CubeMaskMode;
  private mirrorView: boolean;
  private executedMoves: ParsedMove[] = [];
  private futureMoves: ParsedMove[] = [];
  private queue: QueueCommand[] = [];
  private activeAnimation: ActiveAnimation | null = null;
  private rafId: number | null = null;
  private disposed = false;

  constructor(container: HTMLElement, options: Partial<CubeSceneOptions> = {}) {
    this.container = container;
    this.options = {
      ...DEFAULT_SCENE_OPTIONS,
      ...options,
      colors: {
        ...DEFAULT_COLOR_PALETTE,
        ...(options.colors ?? {}),
      },
    };
    this.maskMode = this.options.maskMode;
    this.mirrorView = this.options.mirrorView;

    const initialWidth = Math.max(container.clientWidth, 1);
    const initialHeight = Math.max(container.clientHeight, 1);

    this.scene = new THREE.Scene();
    if (!this.options.transparentBackground) {
      this.scene.background = new THREE.Color(this.options.colors.background);
    }

    this.camera = new THREE.PerspectiveCamera(38, initialWidth / initialHeight, 0.1, 100);
    const [camX, camY, camZ] = this.options.initialCameraPosition;
    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: this.options.transparentBackground,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(initialWidth, initialHeight, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false;
    this.controls.enableZoom = true;
    this.controls.minDistance = this.options.minZoomDistance;
    this.controls.maxDistance = this.options.maxZoomDistance;
    this.controls.rotateSpeed = BASE_ROTATE_SPEED;
    this.controls.target.set(0, 0, 0);
    this.controls.update();

    this.applyMirrorTransform();
    this.setupLighting();

    this.cubeRoot = new THREE.Group();
    this.cubeRoot.name = 'CubeRoot';
    this.scene.add(this.cubeRoot);

    this.pivot = new THREE.Object3D();
    this.pivot.name = 'RotationPivot';
    this.cubeRoot.add(this.pivot);

    this.baseGeometry = new RoundedBoxGeometry(
      CUBIE_SIZE,
      CUBIE_SIZE,
      CUBIE_SIZE,
      CUBIE_BEVEL_SEGMENTS,
      CUBIE_BEVEL_RADIUS
    );
    this.stickerGeometry = createRoundedStickerGeometry(STICKER_SIZE, STICKER_CORNER_RADIUS, 4);

    this.baseMaterial = new THREE.MeshStandardMaterial({
      color: this.options.colors.body,
      roughness: 0.42,
      metalness: 0.08,
    });

    this.maskedMaterial = this.createStickerMaterial(this.options.colors.masked);
    this.faceMaterials = {
      U: this.createStickerMaterial(this.options.colors.U),
      D: this.createStickerMaterial(this.options.colors.D),
      F: this.createStickerMaterial(this.options.colors.F),
      B: this.createStickerMaterial(this.options.colors.B),
      R: this.createStickerMaterial(this.options.colors.R),
      L: this.createStickerMaterial(this.options.colors.L),
    };

    this.cubies = this.createCubies();
    this.applyStickerMaterials();

    this.resizeObserver = new ResizeObserver(() => {
      this.handleResize();
    });
    this.resizeObserver.observe(this.container);

    this.handleContextLost = (event: Event) => {
      event.preventDefault();
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    };
    this.handleContextRestored = () => {
      if (!this.disposed && this.rafId === null) {
        this.startRenderLoop();
      }
    };

    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost, false);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored, false);

    this.startRenderLoop();
    this.notifyStateChange();
  }

  /**
   * 瞬时应用前置状态（无动画）：重置为还原态后依次瞬时执行每个转动
   */
  public setState(moves: readonly ParsedMove[]): void {
    this.assertNotDisposed();
    this.cancelPendingOperations();
    this.resetCubiesToSolved();
    this.executedMoves = [];
    this.futureMoves = [];

    for (const move of moves) {
      this.applyMoveInstant(move);
    }

    this.notifyStateChange();
  }

  /**
   * 加载待演练的公式步骤序列（不改动当前魔方状态），配合 stepForward / stepBackward 使用
   */
  public loadSequence(moves: readonly ParsedMove[]): void {
    this.assertNotDisposed();
    this.cancelPendingOperations();
    this.executedMoves = [];
    this.futureMoves = [...moves];
    this.notifyStateChange();
  }

  /**
   * 将一组转动加入动画队列顺序执行，全部完成后 resolve
   */
  public enqueueMoves(moves: readonly ParsedMove[], durationMs: number): Promise<void> {
    this.assertNotDisposed();
    if (moves.length === 0) {
      return Promise.resolve();
    }

    const safeDuration = Math.max(0, durationMs);
    const promises = moves.map(
      (move) =>
        new Promise<void>((resolve) => {
          this.queue.push({
            kind: 'move',
            move,
            durationMs: safeDuration,
            resolve,
          });
        })
    );

    this.processQueue();
    return Promise.all(promises).then(() => undefined);
  }

  /**
   * 执行待播序列中的下一步（或重做已被 stepBackward 撤销的一步）
   */
  public stepForward(durationMs?: number): Promise<void> {
    this.assertNotDisposed();
    const effectiveDuration = Math.max(0, durationMs ?? this.options.defaultStepDurationMs);

    return new Promise<void>((resolve) => {
      this.queue.push({
        kind: 'stepForward',
        durationMs: effectiveDuration,
        resolve,
      });
      this.processQueue();
    });
  }

  /**
   * 执行当前已执行步的逆操作，并将原步退回待播队列头部以支持再次前进
   */
  public stepBackward(durationMs?: number): Promise<void> {
    this.assertNotDisposed();
    const effectiveDuration = Math.max(0, durationMs ?? this.options.defaultStepDurationMs);

    return new Promise<void>((resolve) => {
      this.queue.push({
        kind: 'stepBackward',
        durationMs: effectiveDuration,
        resolve,
      });
      this.processQueue();
    });
  }

  /**
   * 设置 CFOP 阶段掩码模式（none / f2l / oll / pll）
   */
  public setMaskMode(mode: CubeMaskMode): void {
    this.assertNotDisposed();
    if (this.maskMode === mode) {
      return;
    }
    this.maskMode = mode;
    this.applyStickerMaterials();
  }

  /**
   * 切换水平镜像视角（用于左手镜像练习或镜面观察），同步保持 OrbitControls 拖拽方向自然一致
   */
  public setMirrorView(enabled: boolean): void {
    this.assertNotDisposed();
    if (this.mirrorView === enabled) {
      return;
    }
    this.mirrorView = enabled;
    this.applyMirrorTransform();
  }

  /**
   * 复位相机视角至初始等轴观察位
   */
  public resetCamera(): void {
    this.assertNotDisposed();
    const [camX, camY, camZ] = this.options.initialCameraPosition;
    this.camera.position.set(camX, camY, camZ);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }

  /**
   * 重置魔方至初始还原态，并清空所有动画队列与步骤历史
   */
  public reset(): void {
    this.assertNotDisposed();
    this.cancelPendingOperations();
    this.resetCubiesToSolved();
    this.executedMoves = [];
    this.futureMoves = [];
    this.notifyStateChange();
  }

  /**
   * 获取当前播放状态快照
   */
  public getPlaybackSnapshot(): CubePlaybackSnapshot {
    return {
      isAnimating: this.activeAnimation !== null || this.queue.length > 0,
      executedCount: this.executedMoves.length,
      remainingCount: this.futureMoves.length,
      canStepBackward: this.executedMoves.length > 0,
      canStepForward: this.futureMoves.length > 0,
    };
  }

  /**
   * 彻底释放 WebGL 上下文、几何体、材质、控制器与全部事件监听器
   */
  public dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    this.cancelPendingOperations();
    this.resizeObserver.disconnect();

    const canvas = this.renderer.domElement;
    canvas.removeEventListener('webglcontextlost', this.handleContextLost, false);
    canvas.removeEventListener('webglcontextrestored', this.handleContextRestored, false);

    this.controls.dispose();

    this.baseGeometry.dispose();
    this.stickerGeometry.dispose();
    this.baseMaterial.dispose();
    this.maskedMaterial.dispose();
    (Object.values(this.faceMaterials) as THREE.MeshStandardMaterial[]).forEach((mat) => {
      mat.dispose();
    });

    this.scene.clear();

    this.renderer.dispose();
    this.renderer.forceContextLoss();

    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }

  private applyMirrorTransform(): void {
    this.renderer.domElement.style.transform = this.mirrorView ? 'scaleX(-1)' : '';
    this.controls.rotateSpeed = this.mirrorView ? -BASE_ROTATE_SPEED : BASE_ROTATE_SPEED;
  }

  private setupLighting(): void {
    const ambient = new THREE.AmbientLight(0xffffff, 0.72);
    this.scene.add(ambient);

    const hemisphere = new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 0.65);
    hemisphere.position.set(0, 10, 0);
    this.scene.add(hemisphere);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.05);
    keyLight.position.set(7, 11, 8);
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe2e8f0, 0.52);
    fillLight.position.set(-8, -5, -7);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf1f5f9, 0.35);
    rimLight.position.set(-6, 7, -8);
    this.scene.add(rimLight);
  }

  private createStickerMaterial(colorHex: number): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({
      color: colorHex,
      roughness: 0.24,
      metalness: 0.04,
      side: THREE.FrontSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
  }

  private createCubies(): readonly CubieRecord[] {
    const records: CubieRecord[] = [];
    const coords: readonly LayerCoord[] = [-1, 0, 1];

    for (const x of coords) {
      for (const y of coords) {
        for (const z of coords) {
          if (x === 0 && y === 0 && z === 0) {
            continue;
          }

          const group = new THREE.Group();
          const id = `cubie_${x}_${y}_${z}`;
          group.name = id;
          group.position.set(x * CUBIE_SPACING, y * CUBIE_SPACING, z * CUBIE_SPACING);
          group.quaternion.identity();

          const bodyMesh = new THREE.Mesh(this.baseGeometry, this.baseMaterial);
          bodyMesh.name = `${id}_body`;
          group.add(bodyMesh);

          const exposedFaces: FaceKey[] = [];
          if (y === 1) exposedFaces.push('U');
          if (y === -1) exposedFaces.push('D');
          if (z === 1) exposedFaces.push('F');
          if (z === -1) exposedFaces.push('B');
          if (x === 1) exposedFaces.push('R');
          if (x === -1) exposedFaces.push('L');

          const stickers: StickerRecord[] = [];
          for (const face of exposedFaces) {
            const orientation = FACE_ORIENTATIONS[face];
            const stickerMesh = new THREE.Mesh(this.stickerGeometry, this.faceMaterials[face]);
            stickerMesh.name = `${id}_sticker_${face}`;
            stickerMesh.position.set(
              orientation.offset[0],
              orientation.offset[1],
              orientation.offset[2]
            );
            stickerMesh.quaternion.copy(orientation.quat);
            group.add(stickerMesh);
            stickers.push({ mesh: stickerMesh, homeFace: face });
          }

          this.cubeRoot.add(group);
          records.push({
            id,
            group,
            homeCoord: { x, y, z },
            coord: { x, y, z },
            stickers,
          });
        }
      }
    }

    return records;
  }

  private applyStickerMaterials(): void {
    for (const cubie of this.cubies) {
      const { y } = cubie.homeCoord;
      for (const sticker of cubie.stickers) {
        let visible = true;

        if (this.maskMode === 'oll') {
          if (y === 1) {
            visible = sticker.homeFace === 'U';
          }
        } else if (this.maskMode === 'f2l') {
          if (y === 1) {
            visible = false;
          }
        }

        sticker.mesh.material = visible
          ? this.faceMaterials[sticker.homeFace]
          : this.maskedMaterial;
      }
    }
  }

  private selectLayerCubies(axis: RotationAxis, layers: readonly LayerCoord[]): CubieRecord[] {
    return this.cubies.filter((cubie) => layers.includes(cubie.coord[axis]));
  }

  /**
   * 瞬时执行单步转动：挂载至 pivot -> 施加精确四元数 -> 释放回 cubeRoot -> 坐标取整与矩阵正交对齐
   */
  private applyMoveInstant(move: ParsedMove): void {
    const affected = this.selectLayerCubies(move.axis, move.layers);
    if (affected.length === 0) {
      return;
    }

    this.pivot.position.set(0, 0, 0);
    this.pivot.quaternion.identity();
    this.cubeRoot.updateMatrixWorld(true);

    for (const cubie of affected) {
      this.pivot.attach(cubie.group);
    }

    const axisVector = AXIS_VECTORS[move.axis];
    this.pivot.quaternion.setFromAxisAngle(axisVector, move.angleRad);
    this.pivot.updateMatrixWorld(true);

    for (const cubie of affected) {
      this.cubeRoot.attach(cubie.group);
      this.snapAndOrthogonalizeCubie(cubie);
    }

    this.pivot.quaternion.identity();
    this.pivot.position.set(0, 0, 0);
    this.cubeRoot.updateMatrixWorld(true);
  }

  /**
   * 消除浮点漂移：
   * 1. 将 cubie 坐标严格四舍五入至离散网格 {-1, 0, 1}
   * 2. 提取旋转矩阵基向量并投影至最近的右手正交符号置换矩阵 SO(3, Z)（90° 精确倍数）
   */
  private snapAndOrthogonalizeCubie(cubie: CubieRecord): void {
    const sx = clampLayer(Math.round(cubie.group.position.x / CUBIE_SPACING));
    const sy = clampLayer(Math.round(cubie.group.position.y / CUBIE_SPACING));
    const sz = clampLayer(Math.round(cubie.group.position.z / CUBIE_SPACING));

    cubie.group.position.set(sx * CUBIE_SPACING, sy * CUBIE_SPACING, sz * CUBIE_SPACING);
    cubie.coord = { x: sx, y: sy, z: sz };

    this.tmpMatrix.makeRotationFromQuaternion(cubie.group.quaternion);
    this.tmpMatrix.extractBasis(this.tmpAxisX, this.tmpAxisY, this.tmpAxisZ);

    const xAxisIndex = snapToCardinalAxis(this.tmpAxisX, -1);
    snapToCardinalAxis(this.tmpAxisY, xAxisIndex);
    this.tmpAxisZ.crossVectors(this.tmpAxisX, this.tmpAxisY);

    this.tmpMatrix.makeBasis(this.tmpAxisX, this.tmpAxisY, this.tmpAxisZ);
    cubie.group.quaternion.setFromRotationMatrix(this.tmpMatrix).normalize();
    cubie.group.scale.set(1, 1, 1);
  }

  private resetCubiesToSolved(): void {
    this.pivot.position.set(0, 0, 0);
    this.pivot.quaternion.identity();

    for (const cubie of this.cubies) {
      if (cubie.group.parent !== this.cubeRoot) {
        this.cubeRoot.add(cubie.group);
      }
      const { x, y, z } = cubie.homeCoord;
      cubie.coord = { x, y, z };
      cubie.group.position.set(x * CUBIE_SPACING, y * CUBIE_SPACING, z * CUBIE_SPACING);
      cubie.group.quaternion.identity();
      cubie.group.scale.set(1, 1, 1);
    }

    this.cubeRoot.updateMatrixWorld(true);
  }

  private cancelPendingOperations(): void {
    if (this.activeAnimation !== null) {
      const active = this.activeAnimation;
      this.activeAnimation = null;

      this.pivot.quaternion.identity();
      this.pivot.position.set(0, 0, 0);
      this.pivot.updateMatrixWorld(true);

      for (const cubie of active.cubies) {
        if (cubie.group.parent === this.pivot) {
          this.cubeRoot.attach(cubie.group);
          this.snapAndOrthogonalizeCubie(cubie);
        }
      }

      this.cubeRoot.updateMatrixWorld(true);
      active.resolve();
    }

    if (this.queue.length > 0) {
      const pending = this.queue;
      this.queue = [];
      for (const item of pending) {
        item.resolve();
      }
    }
  }

  private processQueue(): void {
    while (this.activeAnimation === null && this.queue.length > 0 && !this.disposed) {
      const command = this.queue.shift();
      if (!command) {
        break;
      }

      if (command.kind === 'move') {
        this.futureMoves = [];
        this.startOrApplyMove('move', command.move, command.move, command.durationMs, command.resolve);
        continue;
      }

      if (command.kind === 'stepForward') {
        const nextMove = this.futureMoves[0];
        if (!nextMove) {
          command.resolve();
          continue;
        }
        this.startOrApplyMove('stepForward', nextMove, nextMove, command.durationMs, command.resolve);
        continue;
      }

      if (command.kind === 'stepBackward') {
        const lastMove = this.executedMoves[this.executedMoves.length - 1];
        if (!lastMove) {
          command.resolve();
          continue;
        }
        const inverseMove = invertMove(lastMove);
        this.startOrApplyMove('stepBackward', inverseMove, lastMove, command.durationMs, command.resolve);
      }
    }
  }

  private startOrApplyMove(
    kind: 'move' | 'stepForward' | 'stepBackward',
    appliedMove: ParsedMove,
    historyMove: ParsedMove,
    durationMs: number,
    resolve: () => void
  ): void {
    if (durationMs <= 0) {
      this.applyMoveInstant(appliedMove);
      this.commitHistoryTransition(kind, historyMove);
      this.notifyStateChange();
      resolve();
      return;
    }

    const affected = this.selectLayerCubies(appliedMove.axis, appliedMove.layers);
    if (affected.length === 0) {
      this.commitHistoryTransition(kind, historyMove);
      this.notifyStateChange();
      resolve();
      return;
    }

    this.pivot.position.set(0, 0, 0);
    this.pivot.quaternion.identity();
    this.cubeRoot.updateMatrixWorld(true);

    for (const cubie of affected) {
      this.pivot.attach(cubie.group);
    }

    this.activeAnimation = {
      kind,
      appliedMove,
      historyMove,
      axisVector: AXIS_VECTORS[appliedMove.axis],
      targetAngleRad: appliedMove.angleRad,
      durationMs,
      startTimeMs: performance.now(),
      cubies: affected,
      resolve,
    };

    this.notifyStateChange();
  }

  private commitHistoryTransition(
    kind: 'move' | 'stepForward' | 'stepBackward',
    historyMove: ParsedMove
  ): void {
    if (kind === 'move') {
      this.executedMoves.push(historyMove);
    } else if (kind === 'stepForward') {
      this.futureMoves.shift();
      this.executedMoves.push(historyMove);
    } else {
      this.executedMoves.pop();
      this.futureMoves.unshift(historyMove);
    }
  }

  private finalizeActiveAnimation(anim: ActiveAnimation): void {
    this.activeAnimation = null;

    this.pivot.quaternion.setFromAxisAngle(anim.axisVector, anim.targetAngleRad);
    this.pivot.updateMatrixWorld(true);

    for (const cubie of anim.cubies) {
      this.cubeRoot.attach(cubie.group);
      this.snapAndOrthogonalizeCubie(cubie);
    }

    this.pivot.quaternion.identity();
    this.pivot.position.set(0, 0, 0);
    this.cubeRoot.updateMatrixWorld(true);

    this.commitHistoryTransition(anim.kind, anim.historyMove);
    this.notifyStateChange();
    anim.resolve();
    this.processQueue();
  }

  private startRenderLoop(): void {
    const tick = (nowMs: number) => {
      if (this.disposed) {
        return;
      }

      this.rafId = requestAnimationFrame(tick);

      if (this.activeAnimation !== null) {
        const anim = this.activeAnimation;
        const elapsed = nowMs - anim.startTimeMs;
        const rawProgress = Math.min(Math.max(elapsed / anim.durationMs, 0), 1);

        if (rawProgress >= 1) {
          this.finalizeActiveAnimation(anim);
        } else {
          const eased = easeInOutCubic(rawProgress);
          this.pivot.quaternion.setFromAxisAngle(anim.axisVector, anim.targetAngleRad * eased);
        }
      }

      this.controls.update();
      this.renderer.render(this.scene, this.camera);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  private handleResize(): void {
    if (this.disposed) {
      return;
    }
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  private notifyStateChange(): void {
    if (this.options.onStateChange) {
      this.options.onStateChange(this.getPlaybackSnapshot());
    }
  }

  private assertNotDisposed(): void {
    if (this.disposed) {
      throw new Error('CubeScene instance has already been disposed.');
    }
  }
}
