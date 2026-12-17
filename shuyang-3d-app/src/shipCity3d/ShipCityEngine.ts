import { topsoil } from './floodplain';
import * as THREE from 'three';
import { FramePacing } from './framePacing';
import { makeGroundWear, MAP_W, MAP_H, siteExclusions } from './groundWear';
import { traceLanes, layLanes, type Lane } from './wallLanes';
import { marketWalks } from './marketCrowd';
import { buildStreetPlan, type StreetPlan } from './streetPlan';
import { RoofClearance } from './roofClearance';
import { CityVisibility } from './cityVisibility';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { restoreGateStairs } from './gateStairs';
import { restoreBridgeDecks, WalkSurface } from './walkSurface';
import {
  ATMOSPHERE_CONFIGS,
  CITY_CAMERA_PRESETS,
  CROSS_STREET,
  CITY_LANDMARKS,
  type AtmosphereMode,
  type CityCameraPresetId,
  type CityLayerVisibility,
  type CityLoadStats,
  type ProjectedLandmarkMarker,
} from './types';
import {
  buildRealisticTreeGeometryParts,
  createChimneySmokeMaterial,
  createCityBirdsAssets,
  createFoliageCardTextures,
  createInkMountainRingMaterial,
  createReedClusterAssets,
  createShipCityWaterMaterial,
  createShopBannerAssets,
  createSkyDomeMaterial,
  createWindFoliageMaterial,
  createWisteriaPetalsAssets,
  enhanceBannerClothMaterial,
  enhanceCityArchMaterial,
  enhanceLivingNpcMaterial,
  enhanceWindowInteriorMaterial,
  type CityArchShaderRole,
  type TreeSpeciesKind,
} from './shaders';
import {
  buildArticulatedCarts,
  buildUpgradedWalkingPeople,
  flushArticulatedCarts,
  mountCharacters1766,
  mountWildlife1766,
  stepWildlifeAnimations,
  syncUpgradedWalkingPeople,
  type ArticulatedCartRig,
  type EcologyAnimationHandle,
  type UpgradedWalkerGroup,
} from './charactersAndEcology';
import {
  mountArchVariants1766,
  mountContactShadows,
  mountSceneDetailsAndFarmland,
  partitionBuildingVariants,
  sampleGroundY,
  sanitizeBuildingPlacements,
  dryEastBank,
  mountLanternBrackets,
  type TransformTuple,
} from './archAndLandscape';
import {
  fetchCachedArrayBuffer,
  fetchCachedInstancesJson,
  SHIP_CITY_PRELOAD_URLS,
} from './preload';
import { type V22ArchShaderUniforms } from './v22ArchShader';
import { loadV22Ktx2Bundle, type V22Ktx2TextureBundle } from './v22Ktx2Loader';
import { V22LodStreamingController, type CityChunkHandle } from './v22LodStreaming';

const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _colA = new THREE.Color();
const _colB = new THREE.Color();
const _tPos = new THREE.Vector3();
const _tEuler = new THREE.Euler();
const _tQuat = new THREE.Quaternion();
const _tScale = new THREE.Vector3();
const _tMat4 = new THREE.Matrix4();

/** 共享多线程 DRACOLoader 单例：避免每次开/关 3D 重复启动 Web Workers 和编译 WASM */
let sharedDracoLoader: DRACOLoader | null = null;
function getSharedDracoLoader(): DRACOLoader {
  if (!sharedDracoLoader) {
    const baseUrl = (import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/');
    sharedDracoLoader = new DRACOLoader();
    sharedDracoLoader.setDecoderPath(`${baseUrl}draco/`);
    const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 2 : 2;
    sharedDracoLoader.setWorkerLimit(Math.min(4, Math.max(2, cores)));
    sharedDracoLoader.preload();
  }
  return sharedDracoLoader;
}

export interface BridgeSpanSpec {
  cx: number;
  cz: number;
  yaw: number;
  length: number;
  width: number;
  archRise: number;
}

export interface BridgeProjectionResult {
  x: number;
  y: number;
  z: number;
  pitch: number;
}

/**
 * 纯函数：将桥头/桥身坐标按 C1 smoothstep 过渡吸附至拱桥车道并计算顺坡俯仰角
 * - 桥头 ±8 m 过渡带消除横向缩窄瞬移与高度台阶
 * - 按拱桥导数计算俯仰角 pitch（上坡抬头、下坡低头）
 */
export function projectAgentOntoBridge(
  x: number,
  z: number,
  baseY: number,
  agentYaw: number,
  bridges: BridgeSpanSpec[],
): BridgeProjectionResult {
  const rampPad = 8.0;
  for (const b of bridges) {
    const dx = x - b.cx;
    const dz = z - b.cz;
    const cos = Math.cos(b.yaw);
    const sin = Math.sin(b.yaw);
    const lx = dx * cos - dz * sin;
    const lz = dx * sin + dz * cos;
    const halfLen = b.length * 0.5;
    const absLz = Math.abs(lz);
    if (absLz <= halfLen + rampPad && Math.abs(lx) <= Math.max(b.width * 0.72, 4.2)) {
      let blend = 1.0;
      if (absLz > halfLen) {
        const u = Math.max(0, Math.min(1, 1.0 - (absLz - halfLen) / rampPad));
        blend = u * u * (3 - 2 * u);
      }
      const halfInner = Math.max(1.2, b.width * 0.5 - 1.35);
      const clampedLx = Math.max(-halfInner, Math.min(halfInner, lx));
      const outLx = lx + (clampedLx - lx) * blend;
      const t = Math.max(-0.5, Math.min(0.5, lz / b.length));
      const rawDeckY = b.archRise * Math.cos(t * Math.PI) + 0.08;
      const outY = baseY + Math.max(0, rawDeckY - baseY) * blend;
      const outX = b.cx + outLx * cos + lz * sin;
      const outZ = b.cz - outLx * sin + lz * cos;

      const dyDlz = -(b.archRise * Math.PI / b.length) * Math.sin(t * Math.PI);
      const dirSign = Math.sin(agentYaw) * sin + Math.cos(agentYaw) * cos;
      const pitch = -Math.atan(dyDlz * dirSign * blend);
      return { x: outX, y: outY, z: outZ, pitch };
    }
  }
  return { x, y: baseY, z, pitch: 0 };
}

interface AnimatedAgentSpec {
  pathIdx: number;
  t: number;
  speed: number;
  laneOffset: number;
  dir: number;
  scale: number;
  phase: number;
  pauseUntil?: number;
  walkPhase?: number;
  walkAmp?: number;
  nextStopAt?: number;
  cartWheelAngle?: number;
}

interface PolylineTrack {
  pts: Array<[number, number]>;
  cumLen: number[];
  totalLen: number;
}

interface InstancesJsonPayload {
  meta: {
    era: string;
    perimeterMeters: number;
    crenellationCount: number;
    houseCount: number;
    treeCount: number;
    lanternCount: number;
    peopleCount?: number;
    cartCount?: number;
    boatCount?: number;
  };
  instances: Record<string, Array<[number, number, number, number, number]>>;
  animated?: {
    waterY: number;
    paths: Array<Array<[number, number]>>;
    walkingPeople: Array<[number, number, number, number, number, number]>;
    movingCarts: Array<[number, number, number, number, number, number]>;
    sailingBoats: Array<[number, number, number, number, number, number]>;
    bridges?: BridgeSpanSpec[];
    reeds?: Array<[number, number, number, number, number]>;
    banners?: Array<[number, number, number, number, number, number]>;
    smokes?: Array<[number, number, number, number, number]>;
  };
}

export interface ShipCityEngineCallbacks {
  onProgress?: (pct: number, stage: string) => void;
  onLoaded?: (stats: CityLoadStats) => void;
  onError?: (msg: string) => void;
  onDetailReady?: () => void;
  onMarkersUpdate?: (markers: ProjectedLandmarkMarker[]) => void;
  onLandmarkClick?: (landmarkId: string) => void;
  onHeadingChange?: (northDeg: number) => void;
  onPresetManualCancel?: () => void;
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

const QING_CLOTH_PALETTE = [
  '#355070', // 靛蓝长衫
  '#706c64', // 灰布短打
  '#2c3c52', // 藏青马褂
  '#6d4e38', // 赭褐粗布
  '#4e6352', // 竹青布衣
  '#978b76', // 素麻米白
  '#564552', // 绛灰长袍
];

const ROAD_MEANDER_ANCHORS: ReadonlyArray<[number, number]> = [
  [-8, -245], [-8, 228], [-580, -45], [585, -42],
  [-8, -184], [-8, -72], [-8, 12], [-115, 12],
  [178, 12], [178, -58], [325, -84],
  [-610, -110], [620, -85], [-8, -310], [-8, 310],
];

/** 与地形 GLB 道路蜿蜒脚本保持同一位移场，确保行人/马车贴合微弯路面（参数为 Three.js x, z） */
function roadMeanderOffsetThree(x: number, z: number): [number, number] {
  const yb = -z;
  let w = 1.0;
  for (let i = 0; i < ROAD_MEANDER_ANCHORS.length; i++) {
    const d = Math.hypot(x - ROAD_MEANDER_ANCHORS[i][0], yb - ROAD_MEANDER_ANCHORS[i][1]);
    if (d < 26.0) {
      const t = Math.max(0.0, (d - 8.0) / 18.0);
      const s = t * t * (3.0 - 2.0 * t);
      if (s < w) w = s;
    }
  }
  if (w <= 1e-4) return [0, 0];
  const isRural = (x * x) / (680 * 680) + (yb * yb) / (265 * 265);
  const amp = isRural < 1.0 ? 0.95 : Math.min(2.4, 0.95 + (isRural - 1.0) * 1.4);
  const dx = Math.sin(yb * 0.024 + x * 0.005) * amp * w;
  const dy = Math.cos(x * 0.021 - yb * 0.006) * amp * w;
  return [dx, -dy];
}

const TRUE_NORTH_OFFSET_DEG = 38.9;

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class ShipCityEngine {
  private container: HTMLElement;
  private callbacks: ShipCityEngineCallbacks;
  private isSoftwareGl: boolean;
  private isMobilePerf: boolean;
  private lowPowerMode = false;
  private cityVisibility = new CityVisibility();
  private roofs = new RoofClearance();
  private framePacing = new FramePacing();
  private renderedFrames = 0;
  private movingShadows: THREE.InstancedMesh | null = null;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private skyMaterial: THREE.ShaderMaterial;
  private mountainMaterial: THREE.ShaderMaterial;

  // Lighting
  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private rimLight: THREE.DirectionalLight;
  private fog: THREE.FogExp2;
  private currentSunDir = new THREE.Vector3(0.55, 0.72, 0.42).normalize();
  private currentShadowHalfExtent = 720;

  // Scene layer groups
  private terrainWallGroup = new THREE.Group();
  private landmarksGroup = new THREE.Group();
  private residentialGroup = new THREE.Group();
  private livingGroup = new THREE.Group();
  private staticLivingGroup = new THREE.Group();
  private crenellationsGroup = new THREE.Group();
  private treesGroup = new THREE.Group();
  private lanternsGroup = new THREE.Group();
  private labelsVisible = true;

  // 动态市井生灵（沿街行人、双轮骡马车、前沭河乌篷船）
  private animTracks: PolylineTrack[] = [];
  private animBridges: BridgeSpanSpec[] = [];
  private animWaterY = -1.29;
  private walkSurface?: WalkSurface;
  private animPeopleSpecs: AnimatedAgentSpec[] = [];
  private animPeopleMeshes: THREE.InstancedMesh[] = [];
  private animCartSpecs: AnimatedAgentSpec[] = [];
  private animCartMeshes: THREE.InstancedMesh[] = [];
  private animBoatSpecs: AnimatedAgentSpec[] = [];
  private animBoatMeshes: THREE.InstancedMesh[] = [];
  private animTmpBuf: Float32Array | null = null;
  private animPeoplePhases: Float32Array = new Float32Array(0);
  private animPeopleAmps: Float32Array = new Float32Array(0);
  private birdInst: THREE.InstancedMesh | null = null;
  private birdSpecs: Array<{
    cx: number;
    cy: number;
    cz: number;
    rx: number;
    rz: number;
    speed: number;
    phase: number;
    scale: number;
  }> = [];
  private wisteriaPetals: THREE.Points | null = null;
  private wildlifeHandle: EcologyAnimationHandle | null = null;
  private upgradedWalkers: UpgradedWalkerGroup[] = [];
  private articulatedCarts: ArticulatedCartRig | null = null;
  private waterMeshes: Array<{ mesh: THREE.Mesh; baseY: number }> = [];
  private waterLevelOffset = 0;
  private targetWaterLevelOffset = 0;
  private waterTimeAcc = 0;

  // 射线拾取（点击 3D 建筑本体直选地标）与实时罗盘方位角
  private raycaster = new THREE.Raycaster();
  private pointerDownXY: [number, number] | null = null;
  private lastReportedHeading = Number.NaN;

  // Dynamic materials for day/dusk/night mood
  private cityWaterMaterial: THREE.ShaderMaterial;
  private smokeMaterial: THREE.ShaderMaterial | null = null;
  private groundWear?:THREE.DataTexture;
  private soil?:THREE.DataTexture;
  private customTextures: THREE.Texture[] = [];
  private windTimeUniform = { value: 0 };
  private windowGlowUniform = { value: 0 };
  private wetnessUniform = { value: 0 };
  private v22ArchUniforms: V22ArchShaderUniforms;
  private ktx2Bundle: V22Ktx2TextureBundle | null = null;
  private v22Lod: V22LodStreamingController;
  private cityChunks: CityChunkHandle[] = [];
  private userLayerVis = { residential: true, trees: true, lanterns: true, crenellations: true };
  private pageHidden = false;
  private animThrottleAcc = 0;
  private willowFoliageMats: THREE.MeshStandardMaterial[] = [];
  private cypressFoliageMats: THREE.MeshStandardMaterial[] = [];
  private waterMaterials: THREE.MeshStandardMaterial[] = [];
  private windowMaterials: THREE.MeshStandardMaterial[] = [];
  private lanternMaterials: THREE.MeshStandardMaterial[] = [];

  // Camera & animation state
  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;
  private elapsed = 0;
  private currentMode: AtmosphereMode = 'day';
  private transitioningCamera = false;
  private wideTarget = true;
  private firstSceneReady = false;
  private detailLayers = new THREE.Group();
  private tourActive = false;
  private tourProgress = 0;
  private tourCurve: THREE.CatmullRomCurve3;
  private streetWalkActive = false;
  private walkPaused = false;
  private gateFramed = false;
  private crossFramed = false;
  private planFramed = false;
  private detailFramed:CityCameraPresetId|null=null;
  private readonly reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  private streetWalkProgress = 0;
  private streetWalkCurve: THREE.CatmullRomCurve3;
  private targetCamPos = new THREE.Vector3(60, 680, 1020);
  private targetLookAt = new THREE.Vector3(40, 8, 55);
  private targetFov = 42;

  private resizeObserver: ResizeObserver;
  private dracoLoader: DRACOLoader;
  private lastMarkerCamKey = '';
  private lastMarkerViewportKey = '';

  constructor(container: HTMLElement, callbacks: ShipCityEngineCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();
    this.isMobilePerf =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches || window.innerWidth < 768);
    this.v22ArchUniforms = { uTime: this.windTimeUniform, uWetness: this.wetnessUniform };
    this.v22Lod = new V22LodStreamingController(this.isMobilePerf);

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const disableShadows = this.isSoftwareGl || this.isMobilePerf;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: this.isMobilePerf ? 'default' : 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl || this.isMobilePerf ? 1 : Math.min(window.devicePixelRatio, 1.25),
    );
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.shadowMap.enabled = !disableShadows;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    container.appendChild(this.renderer.domElement);

    document.addEventListener('visibilitychange', this.handleVisibilityChange);

    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost, false);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored, false);
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown, false);
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUp, false);

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2('#b7cedd', 0.00062);
    this.scene.fog = this.fog;
    this.scene.background = new THREE.Color('#a8cbe4');

    // Outdoor scene uses the existing hemisphere, sun and rim. Avoid generating
    // an indoor reflection probe (and compiling its passes) before first paint.
    this.camera = new THREE.PerspectiveCamera(42, width / height, 1.5, 8500);
    this.camera.position.set(60, 680, 1020);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(40, 8, 55);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.065;
    // 方案 A：总览态默认锁定舒适高空俯视区间（可 360° 环视与适度缩放，不钻入远郊低模街区）
    this.controls.maxPolarAngle = Math.PI * 0.42;
    this.controls.minDistance = 24;
    this.controls.maxDistance = 1950;
    this.controls.addEventListener('start', () => {
      this.gateFramed = this.crossFramed = this.planFramed = false;
      this.detailFramed=null;
      if (this.streetWalkActive && this.walkPaused) return;
      if (this.transitioningCamera || this.tourActive || this.streetWalkActive) {
        this.transitioningCamera = false;
        this.tourActive = false;
        this.streetWalkActive = false;
        this.callbacks.onPresetManualCancel?.();
      }
    });

    // Lighting rig tuned for 1.5km full-city + east suburb scale
    this.sunLight = new THREE.DirectionalLight('#fff4dc', 2.95);
    this.sunLight.position.set(480, 620, 360);
    if (!this.isSoftwareGl && !this.isMobilePerf) {
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.set(1024, 1024);
      this.sunLight.shadow.camera.near = 60;
      this.sunLight.shadow.camera.far = 2200;
      const d = this.currentShadowHalfExtent;
      this.sunLight.shadow.camera.left = -d;
      this.sunLight.shadow.camera.right = d;
      this.sunLight.shadow.camera.top = d;
      this.sunLight.shadow.camera.bottom = -d;
      this.sunLight.shadow.bias = -0.00012;
      this.sunLight.shadow.normalBias = 0.035;
    }
    this.scene.add(this.sunLight, this.sunLight.target);

    this.hemiLight = new THREE.HemisphereLight('#c7ddd8', '#6f6b58', 0.98);
    this.scene.add(this.hemiLight);

    this.rimLight = new THREE.DirectionalLight('#d9eae3', 0.58);
    this.rimLight.position.set(-480, 260, -340);
    this.scene.add(this.rimLight);

    // Sky dome + 360° 青绿水墨远山轮廓环（外扩至 4800m / 3600m，彻底杜绝广角边角处天幕或水面穿帮）
    this.skyMaterial = createSkyDomeMaterial();
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(4800, 32, 20), this.skyMaterial);
    // Opaque skyline last. Ground, buildings and water have already filled
    // depth, so covered sky fragments never run the atmospheric shader.
    skyDome.renderOrder = 40;
    this.scene.add(skyDome);

    this.mountainMaterial = createInkMountainRingMaterial();
    const mountainRing = new THREE.Mesh(
      new THREE.CylinderGeometry(3600, 3600, 460, 96, 1, true),
      this.mountainMaterial,
    );
    mountainRing.position.set(0, 185, 0);
    mountainRing.renderOrder = -5;
    this.scene.add(mountainRing);

    // 全城双法线贴图交替流动水面材质（前沭河 + 三面护城河 + 城北荷池共享）
    const waterPack = createShipCityWaterMaterial();
    this.cityWaterMaterial = waterPack.material;
    this.customTextures.push(...waterPack.textures);

    // Scene layer hierarchy
    this.scene.add(
      this.terrainWallGroup,
      this.landmarksGroup,
      this.detailLayers,
    );
    this.detailLayers.visible = false;
    this.detailLayers.add(
      this.residentialGroup,
      this.livingGroup,
      this.staticLivingGroup,
      this.crenellationsGroup,
      this.treesGroup,
      this.lanternsGroup
    );

    // Aerial orbit tour spline around the 3,042m shuttle-shaped ship-city
    this.tourCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(65, 360, 680),
        new THREE.Vector3(680, 195, 440),
        new THREE.Vector3(960, 138, 120),
        new THREE.Vector3(580, 200, -440),
        new THREE.Vector3(20, 255, -560),
        new THREE.Vector3(-640, 185, -390),
        new THREE.Vector3(-850, 138, 145),
        new THREE.Vector3(-520, 195, 510),
      ],
      true
    );

    // 1.85m 真实行人视角「入城漫步」巡游样条（穿迎薰门→十字街→县署广场→四老巷→吕府文庙→承晖门东兴桥→程宅大水泊→迎恩桥）
    this.streetWalkCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-8, 2.05, 242),
        new THREE.Vector3(-8, 1.95, 199),
        new THREE.Vector3(-8, 1.85, 145),
        // Limit spline overshoot at right-angle turns. Stay on the paving through both junctions.
        new THREE.Vector3(-8, 1.85, 95),
        new THREE.Vector3(CROSS_STREET.x, 1.85, CROSS_STREET.z),
        new THREE.Vector3(-8, 1.85, 24),
        new THREE.Vector3(-8, 1.85, -6),
        new THREE.Vector3(-10, 1.85, -11),
        new THREE.Vector3(-19, 1.85, -12),
        new THREE.Vector3(-115, 1.90, -11),
        new THREE.Vector3(40, 1.85, -12),
        new THREE.Vector3(167, 1.85, -13),
        new THREE.Vector3(177, 1.85, -11),
        new THREE.Vector3(178, 1.85, -2),
        new THREE.Vector3(178, 1.85, 54),
        new THREE.Vector3(180, 1.85, 61),
        new THREE.Vector3(191, 1.85, 62),
        new THREE.Vector3(327, 1.90, 58),
        new THREE.Vector3(625, 1.95, 60),
        new THREE.Vector3(766, 1.90, 61),
        new THREE.Vector3(960, 2.55, 62),
        new THREE.Vector3(686, 2.20, 22),
        new THREE.Vector3(686, 2.20, -56),
        new THREE.Vector3(410, 7.5, 65),
        new THREE.Vector3(-8, 7.5, 275),
      ],
      true
    );

    // 晴日/烟雨/暮色全时段直出原生硬件 MSAA 抗锯齿（告别离屏 Bloom 糊感与多遍后处理开销）
    this.dracoLoader = getSharedDracoLoader();
    this.ktx2Bundle = loadV22Ktx2Bundle(this.renderer, () => {
      this.applyKtx2BundleToScene();
    });

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    this.applyAtmosphereImmediate('day');
    void this.loadCityAssets();
    this.animate();
  }

  private ensureComposer(): void {
    // 方案 A 三时滤镜全时段直出原生硬件 MSAA，已停用离屏 Bloom 后处理以大幅降低配置需求
  }

  private async loadCityAssets(): Promise<void> {
    const loader = new GLTFLoader();
    loader.setDRACOLoader(this.dracoLoader);

    try {
      this.callbacks.onProgress?.(16, '加载一河三濠水系与 3.04 km 梭舟形大砖城墙…');

      // 并行触发全部 4 个缓存预取（若此前空闲/悬停已预热，此处 0ms 瞬时命中内存）
      performance.mark('shipcity:request');
      const terrainBufP = fetchCachedArrayBuffer(SHIP_CITY_PRELOAD_URLS.terrainWall);
      const landmarksBufP = fetchCachedArrayBuffer(SHIP_CITY_PRELOAD_URLS.landmarks);
      const instanceData=fetchCachedInstancesJson<InstancesJsonPayload>();
      const kits = Promise.all([
        fetchCachedArrayBuffer(SHIP_CITY_PRELOAD_URLS.kitModules),
        instanceData,
      ]);
      // Keep early rejections handled while the core geometry loads.
      void kits.catch(() => {});

      // 阶段 1（渐进首帧）：先多线程解析地形城墙 + 四城门与核心地标，立刻显现可交互首帧
      const [terrainBuf, landmarksBuf, layout] = await Promise.all([terrainBufP, landmarksBufP, instanceData]);
      if (this.disposed) return;

      this.callbacks.onProgress?.(54, '多线程解码砖城墙、三关土圩与四大城门…');
      const [twGltf, lmGltf] = await Promise.all([
        loader.parseAsync(terrainBuf.slice(0), '/models/ship_city/'),
        loader.parseAsync(landmarksBuf.slice(0), '/models/ship_city/'),
      ]);
      if (this.disposed) return;

      performance.mark('shipcity:core-decoded');
      const routes=traceLanes(layout.instances.KIT_crenellation);
      layLanes(twGltf.scene,routes);
      restoreGateStairs(lmGltf.scene);
      restoreBridgeDecks(twGltf.scene, layout.animated?.bridges ?? []);
      this.walkSurface = new WalkSurface(twGltf.scene, lmGltf.scene);
      this.groundWear=makeGroundWear(twGltf.scene,lmGltf.scene);
      this.soil=topsoil();
      this.customTextures.push(this.groundWear,this.soil);
      this.prepareLoadedGroup(twGltf.scene, false, true, true);
      this.terrainWallGroup.add(twGltf.scene);

      this.prepareLoadedGroup(lmGltf.scene, true, true);
      this.landmarksGroup.add(lmGltf.scene);
      const plan = buildStreetPlan(this.terrainWallGroup, this.landmarksGroup);
      lmGltf.scene.traverse(node => {
        if (node.visible && node instanceof THREE.Mesh && node.name.startsWith('LM_')) {
          this.cityVisibility.addLandmark(node);
        }
      });
      this.applyKtx2BundleToScene();

      this.applyAtmosphereImmediate(this.currentMode);
      // Let the browser keep drawing the progress UI while the first programs link.
      // Do not issue the first draw before linking, which can stall the main thread.
      const archBufP = fetchCachedArrayBuffer(SHIP_CITY_PRELOAD_URLS.archVariants1766).catch(() => null);
      const detailBufP = fetchCachedArrayBuffer(SHIP_CITY_PRELOAD_URLS.sceneDetails1766).catch(() => null);
      this.callbacks.onProgress?.(78, '准备城墙、河道与门楼光影…');
      await this.preparePrograms(this.scene);
      if (this.disposed) return;
      performance.mark('shipcity:core-programs-ready');
      this.firstSceneReady = true;
      // 城墙与四门已就绪，立即撤掉全屏遮罩允许用户自由漫游，同时后台无感挂入坊巷民居与城垛
      this.renderer.shadowMap.needsUpdate = true;
      this.callbacks.onProgress?.(100, '船城城廓已就绪，正在补充街巷');
      this.callbacks.onLoaded?.({
        perimeterMeters: 3042,
        crenellationCount: 1882,
        houseCount: 4130,
        treeCount: 0,
        lanternCount: 0,
        drawCalls: this.renderer.info.render.calls,
      });

      // Let the browser present the controllable base scene before assembling streets.
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      if (this.disposed) return;
      // 阶段 2（后台无缝补全）：并行拉取民居套件、18 套异化建筑变体与实例化清单，同帧完整注入
      const [[kitBuf, instData], archBuf] = await Promise.all([kits, archBufP]);
      if (this.disposed) return;

      const [kitGltf, archGltf] = await Promise.all([
        loader.parseAsync(kitBuf.slice(0), '/models/ship_city/'),
        archBuf ? loader.parseAsync(archBuf.slice(0), '/models/ship_city/') : Promise.resolve(null),
      ]);
      if (this.disposed) return;

      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      if (this.disposed) return;

      performance.mark('shipcity:assemble-start');
      const dryInstances = dryEastBank(this.terrainWallGroup, instData.instances);
      this.buildInstancedKits(
        kitGltf.scene,
        dryInstances,
        instData.animated,
        archGltf ? archGltf.scene : null,
        plan, routes,
      );
      this.applyKtx2BundleToScene();
      this.applyAtmosphereImmediate(this.currentMode);

      performance.mark('shipcity:assemble-end');
      this.v22Lod.invalidate();
      // Keep the base scene interactive while the browser links the near-detail shaders.
      void this.preparePrograms(this.detailLayers).then(() => {
        if (this.disposed) return;
        performance.mark('shipcity:detail-ready');
        this.detailLayers.visible = true;
        this.callbacks.onDetailReady?.();
        this.renderer.shadowMap.needsUpdate = true;
        this.v22Lod.invalidate();
      });

      // 阶段 3 异步加载角色、水陆生态、园林和农田。
      void Promise.all([
        fetchCachedArrayBuffer(SHIP_CITY_PRELOAD_URLS.characters1766).then((buf) =>
          loader.parseAsync(buf.slice(0), '/models/ship_city/'),
        ),
        fetchCachedArrayBuffer(SHIP_CITY_PRELOAD_URLS.wildlife1766).then((buf) =>
          loader.parseAsync(buf.slice(0), '/models/ship_city/'),
        ),
        detailBufP.then((buf) =>
          buf ? loader.parseAsync(buf.slice(0), '/models/ship_city/') : null,
        ),
      ])
        .then(([charGltf, ecoGltf, detailGltf]) => {
          if (this.disposed) return;
          // 分 4 帧错峰挂载 Stage 3 资产，避免单帧同步触发大量 WebGL 着色器编译导致浏览器卡顿/TDR 死机
          const nextFrame = (fn: () => void) => {
            window.requestAnimationFrame(() => {
              if (!this.disposed) fn();
            });
          };
          nextFrame(() => {
            if (detailGltf) {
              mountSceneDetailsAndFarmland(
                detailGltf.scene,
                archGltf ? archGltf.scene : null,
                dryInstances,
                instData.animated?.bridges || [],
                this.landmarksGroup,
                this.terrainWallGroup,
                this.customTextures,
                this.isSoftwareGl,
                this.groundWear,
              );
            }
            nextFrame(() => {
              const people = mountCharacters1766(
                charGltf.scene,
                dryInstances,
                this.staticLivingGroup,
                this.windTimeUniform,
                this.isSoftwareGl,
                this.walkSurface,
              );
              const feet = mountContactShadows(people, this.staticLivingGroup, this.customTextures);
              if (feet) feet.userData.__v22SmallProp = true;
              nextFrame(() => {
                this.upgradedWalkers = buildUpgradedWalkingPeople(
                  charGltf.scene,
                  this.animPeopleSpecs.length,
                  this.livingGroup,
                  this.animPeopleMeshes,
                  this.windTimeUniform,
                  this.isSoftwareGl,
                  this.isMobilePerf ? 36 : 54,
                );
                // animTmpBuf is reused by boats and carts. Recompute walker transforms first.
                this.updateLivingCityAnimation(0);
                nextFrame(() => {
                  this.wildlifeHandle = mountWildlife1766(
                    ecoGltf.scene,
                    dryInstances,
                    instData.animated?.paths || [],
                    instData.animated?.waterY ?? -1.29,
                    this.staticLivingGroup,
                    this.livingGroup,
                    this.windTimeUniform,
                    this.isSoftwareGl,
                    this.groundWear,
                  );
                  this.articulatedCarts = buildArticulatedCarts(
                    ecoGltf.scene,
                    this.animCartSpecs.length,
                    this.livingGroup,
                    this.animCartMeshes,
                    this.isSoftwareGl,
                  );
                  const count = this.animPeopleSpecs.length + this.animCartSpecs.length * 2;
                  this.movingShadows = mountContactShadows(
                    Array.from({ length: count }, () => ({ x: 0, y: 0, z: 0, radius: 0.5 })),
                    this.livingGroup, this.customTextures,
                  );
                  if (this.movingShadows) {
                    this.movingShadows.frustumCulled = false;
                    this.movingShadows.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
                  }
                  this.updateLivingCityAnimation(0);
                  void this.preparePrograms(this.livingGroup);
                  void this.preparePrograms(this.staticLivingGroup);
                });
              });
            });
          });
        })
        .catch(() => {
          // 扩展生态资产容错，保障既有城池不受影响
        });

      this.renderer.shadowMap.needsUpdate = true;
      this.callbacks.onLoaded?.({
        perimeterMeters: instData.meta.perimeterMeters,
        crenellationCount: instData.meta.crenellationCount,
        houseCount: this.residentialGroup.userData.streetPlan?.lots ?? instData.meta.houseCount,
        treeCount: this.treesGroup.userData.treeCount ?? instData.meta.treeCount,
        lanternCount: instData.meta.lanternCount,
        drawCalls: this.renderer.info.render.calls,
      });
    } catch (err) {
      if (!this.disposed) {
        const message = err instanceof Error ? err.message : String(err);
        this.callbacks.onError?.(message);
      }
    }
  }

  // Include hidden LOD groups with the actual scene lights, without moving the camera.
  private async preparePrograms(root: THREE.Object3D): Promise<void> {
    if (this.disposed || this.isSoftwareGl || !this.renderer.extensions.has('KHR_parallel_shader_compile')) return;
    let timeout: number | undefined;
    try {
      // Some drivers never signal completion after a context reset. Fall back to drawing.
      await Promise.race([
        this.renderer.compileAsync(root, this.camera, this.scene),
        new Promise<void>(resolve => { timeout = window.setTimeout(resolve, 4000); }),
      ]);
    } catch (error) {
      if (!this.disposed) console.warn('船城材质预热失败，将按需加载', error);
    } finally {
      window.clearTimeout(timeout);
    }
  }

  private prepareLoadedGroup(
    root: THREE.Object3D,
    castShadow: boolean,
    receiveShadow: boolean,
    collectFloodWater = false,
  ): void {
    root.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      // The moat mesh continues beneath almost the entire city. Shade it
      // only where no opaque pavement or dry land is in front of it.
      if(node.name==='TW_water') node.renderOrder=30;
      else if(node.name==='TW_earth') node.renderOrder=20;
      else if(node.name==='TW_city_ground' || node.name==='TW_shangsi_earth') node.renderOrder=12;
      else if(node.name.startsWith('TW_road_')) node.renderOrder=6;
      if (node.name.includes('LM_wisteria_bloom') || node.name.includes('TW_road_curbs')) {
        node.visible = false;
        return;
      }
      // 遵循方志实录：彻底剔除 landmarks 合批网格中残留于十字街口 (x∈[-17,1], z∈[65,79]) 的无史载旧牌楼三角面
      if (castShadow && !collectFloodWater && node.name.startsWith('LM_')) {
        const geo = node.geometry;
        const pos = geo.getAttribute('position');
        const idx = geo.index;
        if (pos && idx) {
          const arr = idx.array;
          let kept = 0;
          let removedTris = 0;
          for (let i = 0; i < arr.length; i += 3) {
            const a = arr[i], b = arr[i + 1], c = arr[i + 2];
            const cx = (pos.getX(a) + pos.getX(b) + pos.getX(c)) / 3;
            const cy = (pos.getY(a) + pos.getY(b) + pos.getY(c)) / 3;
            const cz = (pos.getZ(a) + pos.getZ(b) + pos.getZ(c)) / 3;
            if (cx >= -17.0 && cx <= 1.0 && cz >= 65.0 && cz <= 79.0 && cy >= 0.05) {
              removedTris++;
              continue;
            }
            arr[kept++] = a; arr[kept++] = b; arr[kept++] = c;
          }
          if (removedTris > 0) {
            geo.setIndex(new THREE.BufferAttribute(arr.slice(0, kept), 1));
          }
        }
      }
      // 道路高程已通过 14-bit Draco 量化固化于 ship_city_terrain_wall.glb，无需运行时二次抬升
      // 拦截前沭河 / 环城护城河 / 城北荷池水面，切换为双法线贴图交替流动 GLSL 材质
      let isWaterMesh = false;
      if (Array.isArray(node.material)) {
        node.material = node.material.map((m) => {
          if (m.name.includes('M_City_MoatWater')) {
            isWaterMesh = true;
            m.dispose();
            return this.cityWaterMaterial;
          }
          return m;
        });
      } else if (node.material && node.material.name.includes('M_City_MoatWater')) {
        isWaterMesh = true;
        node.material.dispose();
        node.material = this.cityWaterMaterial;
      }

      if (isWaterMesh && collectFloodWater) {
        this.waterMeshes.push({ mesh: node, baseY: node.position.y });
      }

      const CAST_SHADOW_LANDMARKS = new Set([
        'LM_brick', 'LM_roof_imperial', 'LM_roof_tile', 'LM_stone', 'LM_timber_ochre',
      ]);
      const allowLandmarkCast = !castShadow
        ? false
        : !node.name.startsWith('LM_') && !node.name.startsWith('HERO_')
          ? false
          : CAST_SHADOW_LANDMARKS.has(node.name) || node.name.startsWith('HERO_');
      node.castShadow = !isWaterMesh && (allowLandmarkCast || node.name === 'TW_brick') && !this.isSoftwareGl;
      node.receiveShadow = !isWaterMesh && receiveShadow && !this.isSoftwareGl;
      this.registerMaterialHooks(node.material);
    });
  }

  private registerMaterialHooks(matOrArr: THREE.Material | THREE.Material[]): void {
    const mats = Array.isArray(matOrArr) ? matOrArr : [matOrArr];
    const maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy() || 1);
    for (const m of mats) {
      if (!(m instanceof THREE.MeshStandardMaterial)) continue;

      // 启用各向异性过滤，消除斜视城墙/屋瓦/青石路面的远距糊边
      for (const tex of [m.map, m.normalMap, m.emissiveMap, m.roughnessMap]) {
        if (tex && tex.anisotropy < maxAniso) {
          tex.anisotropy = maxAniso;
          tex.needsUpdate = true;
        }
      }

      if (m.name.includes('M_City_Plaque')) {
        // 牌匾书法贴图开启多边形负偏移，双重防范 Draco 量化与远景深度冲突
        m.polygonOffset = true;
        m.polygonOffsetFactor = -2;
        m.polygonOffsetUnits = -2;
      }

      if (m.name.includes('M_City_MoatWater')) {
        m.roughness = 0.14;
        m.metalness = 0.12;
        if (!this.waterMaterials.includes(m)) this.waterMaterials.push(m);
      } else if (m.name.includes('M_City_WarmWindow')) {
        // 日间保持幽暗纵深室内与深褐雕花木棂，暮夜错峰亮起烛火内景
        enhanceWindowInteriorMaterial(m, this.windowGlowUniform);
        if (!this.windowMaterials.includes(m)) this.windowMaterials.push(m);
      } else if (m.name.includes('M_City_RedLantern')) {
        m.emissive = new THREE.Color('#ff551e');
        m.emissiveIntensity = 0.0;
        if (!this.lanternMaterials.includes(m)) this.lanternMaterials.push(m);
      } else if (m.name.includes('M_City_PlaqueYingxunMain')) {
        // 石刻书法牌匾保持温润石灰石底色与粗糙度，避免黄昏光下高光过曝泛白
        m.color.multiplyScalar(0.90);
        m.roughness = 0.76;
      } else if (m.name.includes('M_City_PlaqueStone')) {
        m.color.set('#ccc5b8');
        m.roughness = 0.78;
      } else {
        // 为建筑、城墙、地面与石作注入零额外显存的宏观 FBM 墨韵与墙基苔痕着色器（避开牌匾/木构/金饰/人畜）
        let role: CityArchShaderRole | null = null;
        if (
          m.name.includes('M_City_RoofTile') ||
          m.name.includes('M_City_TempleRoof') ||
          m.name.includes('M_City_ThatchRoof')
        ) {
          role = 'roof';
        } else if (
          m.name.includes('M_City_QingBrick') ||
          m.name.includes('M_City_DarkBrick')
        ) {
          role = 'wall';
        } else if (
          m.name.includes('M_City_PlasterWall') ||
          m.name.includes('M_City_RammedEarth') ||
          m.name.includes('M_City_RammedAdobe') ||
          m.name.includes('M_City_CanvasAwning')
        ) {
          role = 'building';
        } else if (
          m.name.includes('M_City_TerrainEarth') ||
          m.name.includes('M_City_UrbanGround') ||
          m.name.includes('M_City_GardenTurf') ||
          m.name.includes('M_City_RoadDirt')
        ) {
          role = 'ground';
        } else if (
          m.name.includes('M_City_Bluestone') ||
          m.name.includes('M_City_RoadStone') ||
          m.name.includes('M_City_RoadCobble')
        ) {
          role = 'stone';
        }
        if (role) {
          const maxAniso = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
          if (m.map) m.map.anisotropy = maxAniso;
          if (m.normalMap) m.normalMap.anisotropy = maxAniso;
          enhanceCityArchMaterial(m, role, this.windTimeUniform, this.wetnessUniform,this.groundWear,this.soil);
        }
        if (m.name.includes('M_City_Npc') || m.name.includes('M_City_PersonCloth')) {
          enhanceLivingNpcMaterial(m, this.windTimeUniform);
        } else if (m.name.includes('M_City_ShopBanner')) {
          enhanceBannerClothMaterial(m, this.windTimeUniform);
        }
      }
    }
  }

  private buildInstancedKits(
    kitScene: THREE.Object3D,
    instancesMap: Record<string, Array<[number, number, number, number, number]>>,
    animated?: InstancesJsonPayload['animated'],
    archVariantScene: THREE.Object3D | null = null,
    plan?: StreetPlan,
    routes: Lane[] = [],
  ): void {
    // 收集原型节点（包含静态与动态所需的所有 KIT_* 原型）
    const protoMeshesByKit = new Map<string, THREE.Mesh[]>();
    const allKitKeys = new Set<string>([
      ...Object.keys(instancesMap),
      'KIT_person',
      'KIT_npc_official',
      'KIT_npc_guard',
      'KIT_npc_scholar',
      'KIT_npc_monk',
      'KIT_cart_horse',
      'KIT_boat',
    ]);

    for (const kitKey of allKitKeys) {
      const meshes: THREE.Mesh[] = [];
      kitScene.traverse((node) => {
        if (node.name === kitKey) {
          if (node instanceof THREE.Mesh) {
            meshes.push(node);
          } else {
            node.traverse((child) => {
              if (child instanceof THREE.Mesh) meshes.push(child);
            });
          }
        }
      });
      // 回退前缀匹配（适配 glTF 对多材质 primitive 自动加 _1/_2 后缀）
      if (meshes.length === 0) {
        kitScene.traverse((node) => {
          if (node instanceof THREE.Mesh && node.name.startsWith(kitKey)) {
            meshes.push(node);
          }
        });
      }
      protoMeshesByKit.set(kitKey, meshes);
    }

    // 懒创建 4 套写实叶簇贴图（垂柳细丝 + 古槐浓荫 + 松柏针叶 + 沭阳花木），供 5 树种交叉混搭
    let foliagePack: {
      willowTex: THREE.CanvasTexture;
      canopyTex: THREE.CanvasTexture;
      pineTex: THREE.CanvasTexture;
      blossomTex: THREE.CanvasTexture;
    } | null = null;
    const ensureFoliagePack = () => {
      if (!foliagePack) {
        foliagePack = createFoliageCardTextures();
        this.customTextures.push(
          foliagePack.willowTex,
          foliagePack.canopyTex,
          foliagePack.pineTex,
          foliagePack.blossomTex,
        );
      }
      return foliagePack;
    };

    const _tPos = new THREE.Vector3();
    const _tQuat = new THREE.Quaternion();
    const _tEuler = new THREE.Euler(0, 0, 0, 'YXZ');
    const _tScale = new THREE.Vector3();
    const _tMat4 = new THREE.Matrix4();
    const variantBucketsAll = new Map<string, TransformTuple[]>();

    // Group parcels before trees. The same reserved ground is used for
    // permanent wings, the two levels of detail and courtyard planting.
    const extraTrees: TransformTuple[] = [];
    instancesMap = { ...instancesMap };
    // The pair beside the old arch belongs at the edges of the junction.
    instancesMap.KIT_lantern = (instancesMap.KIT_lantern ?? []).map(lamp => {
      const [x,,z] = lamp;
      if (Math.abs(z-CROSS_STREET.z)<2 && Math.abs(x-CROSS_STREET.x)<6)
        return [x < CROSS_STREET.x ? -15.9 : -.1,4.25,80.45,0,.92];
      return lamp;
    });
    // Keep the Jukui stair foot and the Xuanyi secondary arch unobstructed.
    instancesMap.KIT_stall_canopy = (instancesMap.KIT_stall_canopy ?? []).map(site =>
      Math.hypot(site[0]-331.9,site[2]-88)<.5 ? [339,site[1],80,site[3],site[4]] : site);
    instancesMap.KIT_wheelbarrow = (instancesMap.KIT_wheelbarrow ?? []).map(site =>
      Math.hypot(site[0]+641.1,site[2]-67.7)<.5 ? [-627,site[1],67,site[3],site[4]] : site);
    plan?.clearPassage(instancesMap);
    plan?.reserve(instancesMap);
    if (archVariantScene) {
      // Art direction at the four corners. Stagger eaves and leave the
      // original two vendor stalls, pedestrians and carriageway clear.
      variantBucketsAll.set('VAR_shop_hip_tall',[[-22.4,0,59.1,-.026,.99]]);
      variantBucketsAll.set('VAR_shop_brick_corner',[[6.6,0,58.8,.049,.96]]);
      variantBucketsAll.set('VAR_shop_2story_narrow',[
        [-22.1,0,83.6,Math.PI-.024,.91], [-32.2,0,59.8,-.02,.92],
      ]);
      variantBucketsAll.set('VAR_shop_gallery_stilt',[[6.5,0,83.6,Math.PI+.046,.94]]);
    }
    for (const [key,raw] of Object.entries(instancesMap)) {
      if (!/^KIT_(house_|courtyard_|shop_|warehouse|cottage_|rural_)/.test(key)) continue;
      const safe = sanitizeBuildingPlacements(key,raw,animated?.bridges ?? []);
      if (!archVariantScene) { instancesMap[key]=safe; continue; }
      const { keptTransforms, variantTransforms } = partitionBuildingVariants(key,safe);
      instancesMap[key]=keptTransforms;
      for(const [vk,list] of variantTransforms) {
        const prev=variantBucketsAll.get(vk);
        if(prev) prev.push(...list);
        else variantBucketsAll.set(vk,list);
      }
    }

    if (archVariantScene && variantBucketsAll.size > 0) {
      if(plan) this.residentialGroup.userData.laneFit=plan.fit(variantBucketsAll,routes);
      // Reserve trunks, stalls and fixed figures before grouping farmyards.
      const occupied=this.groundWear && siteExclusions(this.groundWear.image.data as Uint8Array);
      if(occupied) for(const [key,list] of Object.entries(instancesMap)) {
        if(!/^KIT_(tree_|npc_|person|stall_|props_)/.test(key)) continue;
        for(const [x,,z] of list) if(Math.abs(x)<MAP_W/2 && Math.abs(z)<MAP_H/2)
          occupied[(Math.floor(z)+MAP_H/2)*MAP_W+Math.floor(x)+MAP_W/2]=1;
      }
      const groveMat=createWindFoliageMaterial(ensureFoliagePack().canopyTex,this.windTimeUniform,'#c2ce92');
      this.cypressFoliageMats.push(groveMat);
      this.cityChunks = mountArchVariants1766(
        archVariantScene,
        variantBucketsAll,
        this.residentialGroup,
        this.isSoftwareGl,
        (mat) => this.registerMaterialHooks(mat),
        this.v22ArchUniforms,
        !this.isMobilePerf && !this.isSoftwareGl,
        this.cityVisibility,
        this.customTextures,
        plan,
        extraTrees,
        this.groundWear,
        {group:this.treesGroup,material:groveMat,shadows:!this.isMobilePerf && !this.isSoftwareGl},
      );
    }

    for(const child of this.residentialGroup.children) {
      if(child instanceof THREE.InstancedMesh && (child.name.startsWith('Fabric_') || child.material.name==='M_V22_Lod2Roof')) {
        this.roofs.add(child);
      }
    }
    if (extraTrees.length) instancesMap.KIT_tree_cypress = [...(instancesMap.KIT_tree_cypress ?? []), ...extraTrees];
    this.treesGroup.userData.treeCount = (this.residentialGroup.userData.hamlets?.trees ?? 0)+(instancesMap.KIT_tree_cypress?.length ?? 0)+(instancesMap.KIT_tree_willow?.length ?? 0);

    for (const [kitKey, rawTransforms] of Object.entries(instancesMap)) {
      if (!rawTransforms || rawTransforms.length === 0) continue;
      // 彻底清理全部已淘汰的旧低模假人/旧马/旧船/旧马车（统一由新版 14 AI 角色+3静姿母体+乌篷船+铰接马车接管）
      if (
        kitKey === 'KIT_person' ||
        kitKey === 'KIT_npc_official' ||
        kitKey === 'KIT_npc_guard' ||
        kitKey === 'KIT_npc_monk' ||
        kitKey === 'KIT_npc_scholar' ||
        kitKey === 'KIT_horse_only' ||
        kitKey === 'KIT_boat' ||
        kitKey === 'KIT_cart_horse'
      ) {
        continue;
      }
      const isTreeKit = kitKey === 'KIT_tree_willow' || kitKey === 'KIT_tree_cypress';
      const transforms = rawTransforms;
      const protoMeshes = protoMeshesByKit.get(kitKey) || [];
      if (!isTreeKit && protoMeshes.length === 0) continue;

      let targetGroup = this.residentialGroup;
      let castShadow = true;
      const isStaticLivingKit =
        kitKey === 'KIT_stall_canopy' ||
        kitKey === 'KIT_props_cluster' ||
        kitKey === 'KIT_wheelbarrow' ||
        kitKey === 'KIT_horse_only' ||
        kitKey === 'KIT_boat' ||
        kitKey === 'KIT_person' ||
        kitKey === 'KIT_npc_official' ||
        kitKey === 'KIT_npc_guard' ||
        kitKey === 'KIT_npc_scholar' ||
        kitKey === 'KIT_npc_monk';
      if (kitKey === 'KIT_crenellation') {
        targetGroup = this.crenellationsGroup;
        castShadow = false;
      } else if (isTreeKit) {
        targetGroup = this.treesGroup;
        castShadow = true;
      } else if (kitKey === 'KIT_lantern') {
        targetGroup = this.lanternsGroup;
        mountLanternBrackets(transforms, targetGroup);
        castShadow = false;
      } else if (isStaticLivingKit) {
        targetGroup = this.staticLivingGroup;
        castShadow =
          !kitKey.startsWith('KIT_npc_') &&
          kitKey !== 'KIT_person' &&
          kitKey !== 'KIT_props_cluster';
      }

      const isHouseKit =
        kitKey.startsWith('KIT_house_') ||
        kitKey.startsWith('KIT_courtyard_') ||
        kitKey.startsWith('KIT_shop_') ||
        kitKey.startsWith('KIT_warehouse') ||
        kitKey.startsWith('KIT_cottage_') ||
        kitKey.startsWith('KIT_rural_');

      // 每个 kitKey 仅计算 1 次连续 Float32Array 变换矩阵；对房屋注入不改变占地中心的安全体量/天际线微差
      const count = transforms.length;
      const sharedMatrices = new Float32Array(count * 16);
      for (let i = 0; i < count; i++) {
        const [x, y, z, yaw, sc] = transforms[i];
        let sx = sc;
        let sy = sc;
        let sz = sc;
        if (isHouseKit) {
          const hA = Math.sin(x * 0.21 + z * 0.37) * 0.5 + 0.5;
          const hB = Math.cos(x * 0.14 - z * 0.29) * 0.5 + 0.5;
          if (kitKey.startsWith('KIT_shop_')) {
            sx = sc * (0.98 + hA * 0.04);
            sz = sc * (0.98 + hB * 0.04);
            sy = sc * (0.90 + hA * 0.24);
          } else if (kitKey.startsWith('KIT_rural_') || kitKey.startsWith('KIT_cottage_')) {
            sx = sc * (0.92 + hA * 0.13);
            sz = sc * (0.92 + hB * 0.13);
            sy = sc * (0.88 + hB * 0.24);
          } else {
            sx = sc * (0.95 + hA * 0.09);
            sz = sc * (0.95 + hB * 0.09);
            sy = sc * (0.92 + hA * 0.18);
          }
        } else if (kitKey === 'KIT_crenellation') {
          const hC = Math.sin(x * 0.41 + z * 0.59) * 0.5 + 0.5;
          const hD = Math.cos(x * 0.29 - z * 0.47) * 0.5 + 0.5;
          sx = sc * (0.96 + hC * 0.08);
          sy = sc * (0.90 + hD * 0.18);
          sz = sc * (0.96 + hD * 0.08);
        }
        const c = Math.cos(yaw);
        const s = Math.sin(yaw);
        const o = i * 16;
        sharedMatrices[o] = c * sx;
        sharedMatrices[o + 1] = 0;
        sharedMatrices[o + 2] = -s * sx;
        sharedMatrices[o + 3] = 0;
        sharedMatrices[o + 4] = 0;
        sharedMatrices[o + 5] = sy;
        sharedMatrices[o + 6] = 0;
        sharedMatrices[o + 7] = 0;
        sharedMatrices[o + 8] = s * sz;
        sharedMatrices[o + 9] = 0;
        sharedMatrices[o + 10] = c * sz;
        sharedMatrices[o + 11] = 0;
        sharedMatrices[o + 12] = x;
        sharedMatrices[o + 13] = y;
        sharedMatrices[o + 14] = z;
        sharedMatrices[o + 15] = 1;
      }

      // 树木专项：按坐标哈希拆分为 5 树种（垂柳/花木/古槐/古柏/迎客松），赋 360°偏航 + 非等比高宽 + 倾角 + 色差
      if (isTreeKit) {
        const isWillowGroup = kitKey === 'KIT_tree_willow';
        const { willowTex, canopyTex, pineTex, blossomTex } = ensureFoliagePack();
        const buckets = new Map<TreeSpeciesKind, Array<[number, number, number, number, number]>>();
        for (let i = 0; i < count; i++) {
          const tr = transforms[i];
          const [tx, , tz] = tr;
          const hash = Math.abs(Math.sin(tx * 12.9898 + tz * 78.233) * 43758.5453) % 1;
          let species: TreeSpeciesKind;
          if (isWillowGroup) {
            species = hash < 0.62 ? 'willow' : 'blossom';
          } else {
            species = hash < 0.42 ? 'scholar' : hash < 0.72 ? 'cypress' : 'pine';
          }
          const arr = buckets.get(species);
          if (arr) arr.push(tr);
          else buckets.set(species, [tr]);
        }

        for (const [species, list] of buckets.entries()) {
          const { trunkGeo, leafGeoA, leafGeoB } = buildRealisticTreeGeometryParts(species);
          const trunkMat = new THREE.MeshStandardMaterial({
            color: species === 'pine' ? '#4f3a2c' : species === 'blossom' ? '#5c4b3c' : species === 'willow' ? '#544637' : '#46392e',
            roughness: 0.94,
            metalness: 0.0,
          });
          const texPair =
            species === 'willow'
              ? [willowTex, canopyTex, '#d6ebbf', '#b8d4a2']
              : species === 'blossom'
                ? [blossomTex, willowTex, '#f4e8e8', '#e6d3d6']
                : species === 'scholar'
                  ? [canopyTex, willowTex, '#bed6b4', '#9ec293']
                  : species === 'pine'
                    ? [pineTex, canopyTex, '#93b897', '#74987a']
                    : [pineTex, canopyTex, '#8eb392', '#6f9276'];

          const leafMatA = createWindFoliageMaterial(
            texPair[0] as THREE.CanvasTexture,
            this.windTimeUniform,
            texPair[2] as string,
          );
          const leafMatB = createWindFoliageMaterial(
            texPair[1] as THREE.CanvasTexture,
            this.windTimeUniform,
            texPair[3] as string,
          );

          if (species === 'willow' || species === 'blossom') {
            this.willowFoliageMats.push(leafMatA, leafMatB);
          } else {
            this.cypressFoliageMats.push(leafMatA, leafMatB);
          }

          const sCount = list.length;
          const speciesMatrices = new Float32Array(sCount * 16);
          for (let i = 0; i < sCount; i++) {
            const [x, y, z, yaw, sc] = list[i];
            const h1 = Math.abs(Math.sin(x * 0.37 + z * 0.71) * 43758.5453) % 1;
            const h2 = Math.abs(Math.cos(x * 0.63 - z * 0.41) * 24634.6345) % 1;
            const h3 = Math.abs(Math.sin(x * 0.19 - z * 0.83) * 19283.4123) % 1;
            const randYaw = yaw + h1 * Math.PI * 2;
            const tiltX = (h2 - 0.5) * 0.14;
            const tiltZ = (h3 - 0.5) * 0.14;
            const wScale = sc * (0.84 + h2 * 0.40);
            const hScale = sc * (0.80 + h1 * 0.50);
            _tPos.set(x, y, z);
            _tEuler.set(tiltX, randYaw, tiltZ, 'YXZ');
            _tQuat.setFromEuler(_tEuler);
            _tScale.set(wScale, hScale, wScale);
            _tMat4.compose(_tPos, _tQuat, _tScale);
            speciesMatrices.set(_tMat4.elements, i * 16);
          }

          const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, sCount);
          trunkInst.castShadow = false;
          trunkInst.receiveShadow = !this.isSoftwareGl;
          trunkInst.frustumCulled = false;
          (trunkInst.instanceMatrix.array as Float32Array).set(speciesMatrices);
          trunkInst.instanceMatrix.needsUpdate = true;
          targetGroup.add(trunkInst);

          const leafInsts = [
            new THREE.InstancedMesh(leafGeoA, leafMatA, sCount),
            new THREE.InstancedMesh(leafGeoB, leafMatB, sCount),
          ];
          for (let layerIdx = 0; layerIdx < leafInsts.length; layerIdx++) {
            const leafInst = leafInsts[layerIdx];
            leafInst.castShadow = false;
            leafInst.receiveShadow = !this.isSoftwareGl;
            leafInst.frustumCulled = false;
            if (layerIdx === 1) leafInst.userData.__v22SecondaryFoliage = true;
            (leafInst.instanceMatrix.array as Float32Array).set(speciesMatrices);
            leafInst.instanceMatrix.needsUpdate = true;

            for (let i = 0; i < sCount; i++) {
              const [x, , z] = list[i];
              const h = Math.sin(x * 0.13 + z * 0.19 + layerIdx * 2.1) * 0.5 + 0.5;
              const shade = species === 'pine' || species === 'cypress' ? 0.80 + h * 0.24 : 0.88 + h * 0.22;
              const warmShift = (Math.cos(x * 0.07 - z * 0.11) * 0.5 + 0.5) * 0.10;
              if (species === 'blossom') {
                _colA.setRGB(1.12 + warmShift * 0.6, 0.88 + warmShift * 0.2, 0.92 + warmShift * 0.2);
              } else if (species === 'scholar') {
                _colA.setRGB(shade + warmShift * 0.78, shade + warmShift * 0.52, shade - warmShift * 0.36);
              } else if (species === 'pine') {
                _colA.setRGB(0.66 + h * 0.14, 0.82 + h * 0.14, 0.68 + h * 0.10);
              } else {
                _colA.setRGB(shade + warmShift * 0.52, shade + warmShift * 0.34, shade - warmShift * 0.38);
              }
              leafInst.setColorAt(i, _colA);
            }
            if (leafInst.instanceColor) leafInst.instanceColor.needsUpdate = true;
            targetGroup.add(leafInst);
          }
        }
        continue;
      }

      const isPersonKit = kitKey === 'KIT_person';

      for (const proto of protoMeshes) {
        this.registerMaterialHooks(proto.material);
        const inst = new THREE.InstancedMesh(proto.geometry, proto.material, count);
        inst.castShadow = castShadow && !this.isSoftwareGl;
        inst.receiveShadow = !this.isSoftwareGl;
        inst.frustumCulled = false;

        (inst.instanceMatrix.array as Float32Array).set(sharedMatrices);
        inst.instanceMatrix.needsUpdate = true;
        inst.computeBoundingSphere();
        inst.frustumCulled = true;

        // 按「建筑规制 × 材质角色」赋予多档宋式风化色彩分化，消除城内外千屋一面
        if (isHouseKit || kitKey === 'KIT_stall_canopy') {
          const matName = Array.isArray(proto.material) ? '' : proto.material.name || '';
          const isRoofTile = matName.includes('M_City_RoofTile');
          const isThatch = matName.includes('M_City_ThatchRoof');
          const isPlaster = matName.includes('M_City_PlasterWall');
          const isBrick = matName.includes('M_City_DarkBrick') || matName.includes('M_City_QingBrick');
          const isEarth = matName.includes('M_City_RammedEarth') || matName.includes('M_City_RammedAdobe');
          const isWood = matName.includes('M_City_WoodAged') || matName.includes('M_City_DarkTimber') || matName.includes('M_City_OchreTimber');
          const isCanopy = kitKey === 'KIT_stall_canopy' || matName.includes('M_City_CanvasAwning');

          const isGentryYard = kitKey === 'KIT_courtyard_2jin' || kitKey === 'KIT_courtyard_3jin';
          const isShop = kitKey.startsWith('KIT_shop_') || kitKey === 'KIT_warehouse_pier';
          const isRural = kitKey.startsWith('KIT_rural_') || kitKey.startsWith('KIT_cottage_');

          const canopyPalette = ['#4b657d', '#9e6243', '#dcd2be', '#9c4131'];

          for (let i = 0; i < count; i++) {
            const [x, , z] = transforms[i];
            const h1 = Math.sin(x * 0.17 + z * 0.23) * 0.5 + 0.5;
            const h2 = Math.cos(x * 0.09 - z * 0.13) * 0.5 + 0.5;
            const styleBucket = Math.floor((Math.abs(Math.sin(x * 0.43 + z * 0.67)) * 3) % 3);

            if (isCanopy) {
              _colA.set(canopyPalette[(i + styleBucket) % canopyPalette.length]);
            } else if (isRoofTile) {
              if (isGentryYard) {
                // 乡绅大院：沉稳烟墨青黛筒瓦（去蓝泛白，显古朴青灰）
                const luma = 0.72 + h1 * 0.16;
                _colA.setRGB(luma * 0.91, luma * 0.93, luma * 0.94);
              } else if (isShop) {
                // 商肆货栈：烟墨灰瓦带暖旧感
                const luma = 0.78 + h1 * 0.20;
                _colA.setRGB(luma * 0.96, luma * 0.95, luma * 0.91);
              } else if (isRural) {
                // 乡野混瓦：偏褐灰风化瓦
                const luma = 0.74 + h1 * 0.22;
                _colA.setRGB(luma * 1.01, luma * 0.95, luma * 0.85);
              } else {
                // 普通民居：3 阶青烟墨 / 苔青灰 / 苍褐瓦分化
                const luma = 0.73 + h1 * 0.24;
                if (styleBucket === 0) _colA.setRGB(luma * 0.90, luma * 0.93, luma * 0.95);
                else if (styleBucket === 1) _colA.setRGB(luma * 0.92, luma * 0.96, luma * 0.89);
                else _colA.setRGB(luma * 0.96, luma * 0.93, luma * 0.86);
              }
            } else if (isThatch) {
              // 茅草顶：枯麦黄 / 旧稻草褐 / 晒白草 3 阶
              const luma = 0.86 + h1 * 0.22;
              if (styleBucket === 0) _colA.setRGB(luma * 1.08, luma * 0.98, luma * 0.78);
              else if (styleBucket === 1) _colA.setRGB(luma * 0.96, luma * 0.86, luma * 0.68);
              else _colA.setRGB(luma * 1.04, luma * 1.00, luma * 0.88);
            } else if (isPlaster) {
              // 陈旧白灰粉墙：暖米麻灰 / 素宣旧灰 / 浅麦灰，避免刺眼纯白墙
              const luma = 0.80 + h1 * 0.14;
              if (styleBucket === 0) _colA.setRGB(luma * 1.00, luma * 0.97, luma * 0.90);
              else if (styleBucket === 1) _colA.setRGB(luma * 0.93, luma * 0.94, luma * 0.93);
              else _colA.setRGB(luma * 0.98, luma * 0.93, luma * 0.84);
            } else if (isBrick) {
              const luma = 0.82 + h1 * 0.20;
              _colA.setRGB(luma * (0.94 + h2 * 0.08), luma * 0.95, luma * (1.02 - h2 * 0.08));
            } else if (isEarth) {
              const luma = 0.84 + h1 * 0.22;
              _colA.setRGB(luma * (1.06 + (h2 - 0.5) * 0.10), luma * 0.95, luma * 0.80);
            } else if (isWood) {
              const luma = isShop ? 0.78 + h1 * 0.22 : 0.85 + h1 * 0.18;
              _colA.setRGB(luma * 1.04, luma * 0.92, luma * 0.82);
            } else {
              const luma = 0.86 + h1 * 0.18;
              const warm = (h2 - 0.5) * 0.09;
              _colA.setRGB(luma + warm * 0.9, luma + warm * 0.35, luma - warm * 0.55);
            }
            inst.setColorAt(i, _colA);
          }
          if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
        } else if (kitKey === 'KIT_crenellation') {
          for (let i = 0; i < count; i++) {
            const [x, , z] = transforms[i];
            const h1 = Math.sin(x * 0.31 + z * 0.53) * 0.5 + 0.5;
            const h2 = Math.cos(x * 0.19 - z * 0.29) * 0.5 + 0.5;
            const luma = 0.78 + h1 * 0.24;
            _colA.setRGB(luma * (0.95 + h2 * 0.08), luma * 0.96, luma * (1.00 - h2 * 0.06));
            inst.setColorAt(i, _colA);
          }
          if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
        } else if (isPersonKit) {
          const matName = Array.isArray(proto.material) ? '' : proto.material.name || '';
          if (matName.includes('M_City_PersonCloth')) {
            for (let i = 0; i < count; i++) {
              _colA.set(QING_CLOTH_PALETTE[i % QING_CLOTH_PALETTE.length]);
              inst.setColorAt(i, _colA);
            }
            if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
          }
        }

        targetGroup.add(inst);
      }
    }

    for (const group of [this.treesGroup, this.crenellationsGroup, this.lanternsGroup, this.staticLivingGroup]) {
      for (const mesh of group.children) {
        if (mesh instanceof THREE.InstancedMesh && mesh.count >= 24 && !mesh.userData.__v22SmallProp) {
          this.cityVisibility.addInstances(mesh);
        }
      }
    }

    // 沿全城明代城墙（KIT_crenellation 周界点）挂载攀援常春藤与墙脚苔草，告别光秃重复长墙
    const wallCrens = instancesMap.KIT_crenellation || [];
    if (archVariantScene && wallCrens.length > 0) {
      const wallGreeneryBuckets = new Map<string, Array<[number, number, number, number, number]>>();
      const ivyList: Array<[number, number, number, number, number]> = [];
      const grassList: Array<[number, number, number, number, number]> = [];
      const spoutList: Array<[number, number, number, number, number]> = [];
      for (let i = 0; i < wallCrens.length; i += 6) {
        const [wx, , wz, wyaw] = wallCrens[i];
        const h = Math.abs(Math.sin(wx * 0.27 + wz * 0.43) * 43758.5) % 1;
        const nx = Math.cos(wyaw);
        const nz = -Math.sin(wyaw);
        if (h > 0.83 && Math.hypot(wx + 8, wz - 199) > 100) {
          const side = h > 0.50 ? 1 : -1;
          ivyList.push([wx + nx * side * 2.58, 0.0, wz + nz * side * 2.58, wyaw + (side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5), 0.48 + h * 0.19]);
        } else {
          const side = (i % 12 === 0) ? 1 : -1;
          grassList.push([wx + nx * side * 2.85, 0.0, wz + nz * side * 2.85, wyaw + h * 3.14, 0.7 + h * 0.3]);
        }
        if (i % 18 === 0) {
          spoutList.push([wx + nx * 2.1, 5.25, wz + nz * 2.1, wyaw, 1.0]);
        }
      }
      wallGreeneryBuckets.set('PROP_ivy_vine', ivyList);
      wallGreeneryBuckets.set('PROP_wall_grass', grassList);
      wallGreeneryBuckets.set('PROP_wall_spout', spoutList);
      mountArchVariants1766(
        archVariantScene,
        wallGreeneryBuckets,
        this.crenellationsGroup,
        this.isSoftwareGl,
        (mat) => this.registerMaterialHooks(mat),
        this.v22ArchUniforms,
      );
    }

    const contactSpots = ['KIT_wheelbarrow', 'KIT_props_cluster', 'KIT_stall_canopy'].flatMap(kit =>
      (instancesMap[kit] || []).map(([x, , z, , scale]) => ({
        x, z, y: sampleGroundY(x, z, animated?.bridges), radius: scale * (kit === 'KIT_stall_canopy' ? 2.1 : 1.1),
      }))
    );
    mountContactShadows(contactSpots, this.staticLivingGroup, this.customTextures);

    // 过城交通与街市短程客流共用角色、步态和桥面采样。
    if (animated && animated.paths.length > 0) {
      this.animWaterY = animated.waterY;
      this.animBridges = animated.bridges || [];
      const market=marketWalks(animated.paths,this.isMobilePerf);
      const rural:[number,number][][]=this.residentialGroup.userData.villageWalks ?? [];
      rural.forEach((route,i)=>{
        if(this.isMobilePerf && i%3===2) return;
        const id=market.paths.push(route)-1;
        market.walkers.push([id,.18+.13*(i%6),.83+.065*(i%5),0,i%2?1:-1,.935+.024*(i%4)]);
      });
      this.animTracks = market.paths.map((pts) => {
        const cumLen = [0];
        let totalLen = 0;
        for (let i = 1; i < pts.length; i++) {
          totalLen += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
          cumLen.push(totalLen);
        }
        return { pts, cumLen, totalLen: Math.max(1, totalLen) };
      });

      const parseSpecs = (raw: Array<[number, number, number, number, number, number]>): AnimatedAgentSpec[] =>
        raw.map(([pathIdx, t, speed, laneOffset, dir, scale], idx) => ({
          pathIdx,
          t,
          speed,
          laneOffset,
          dir,
          scale,
          phase: idx * 1.73,
          walkPhase: idx * 2.1,
          walkAmp: 1.0,
          nextStopAt: 7.0 + (idx % 17) * 1.35,
          cartWheelAngle: idx * 0.8,
        }));

      const buildDynamicInst = (
        kitKey: string,
        specs: AnimatedAgentSpec[],
        colorizeCloth: boolean,
        castSh: boolean,
      ): THREE.InstancedMesh[] => {
        const protos = protoMeshesByKit.get(kitKey) || [];
        if (protos.length === 0 || specs.length === 0) return [];
        const created: THREE.InstancedMesh[] = [];
        for (const proto of protos) {
          this.registerMaterialHooks(proto.material);
          const inst = new THREE.InstancedMesh(proto.geometry, proto.material, specs.length);
          inst.castShadow = castSh && !this.isSoftwareGl;
          inst.receiveShadow = !this.isSoftwareGl;
          inst.frustumCulled = false;
          if (colorizeCloth) {
            const matName = Array.isArray(proto.material) ? '' : proto.material.name || '';
            if (matName.includes('M_City_PersonCloth')) {
              for (let i = 0; i < specs.length; i++) {
                _colA.set(QING_CLOTH_PALETTE[(i * 3 + 1) % QING_CLOTH_PALETTE.length]);
                inst.setColorAt(i, _colA);
              }
              if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
            }
          }
          this.livingGroup.add(inst);
          created.push(inst);
        }
        return created;
      };

      // 移动端自动抽稀 50% 动态巡行实体，大幅降低手机 GPU/CPU 负担同时保持街市鲜活感
      const stride = this.isMobilePerf ? 2 : 1;
      const thinRaw = (raw: Array<[number, number, number, number, number, number]>) =>
        stride > 1 ? raw.filter((_, idx) => idx % stride === 0) : raw;

      this.animPeopleSpecs = parseSpecs([...thinRaw(animated.walkingPeople || []),...market.walkers]);
      this.animPeoplePhases = new Float32Array(this.animPeopleSpecs.length);
      this.animPeopleAmps = new Float32Array(this.animPeopleSpecs.length).fill(1.0);
      this.animCartSpecs = parseSpecs(thinRaw((animated.movingCarts || []).slice(0, 12)));
      this.animBoatSpecs = parseSpecs(thinRaw(animated.sailingBoats || []));

      const maxCount = Math.max(
        this.animPeopleSpecs.length,
        this.animCartSpecs.length,
        this.animBoatSpecs.length,
        1,
      );
      this.animTmpBuf = new Float32Array(maxCount * 16);

      this.animPeopleMeshes = [];
      this.animCartMeshes = [];
      // 巡航木船升级为新版江淮乌篷船 PROP_boat_canopy（完全淘汰旧 KIT_boat）
      const newBoatProtos: THREE.Mesh[] = [];
      if (archVariantScene) {
        archVariantScene.traverse((obj) => {
          if (obj.name === 'PROP_boat_canopy') {
            if (obj instanceof THREE.Mesh) newBoatProtos.push(obj);
            else obj.traverse((ch) => { if (ch instanceof THREE.Mesh) newBoatProtos.push(ch); });
          }
        });
      }
      if (newBoatProtos.length > 0 && this.animBoatSpecs.length > 0) {
        this.animBoatMeshes = newBoatProtos.map((proto) => {
          this.registerMaterialHooks(proto.material);
          const inst = new THREE.InstancedMesh(proto.geometry, proto.material, this.animBoatSpecs.length);
          inst.castShadow = false;
          inst.receiveShadow = !this.isSoftwareGl;
          inst.frustumCulled = false;
          this.livingGroup.add(inst);
          return inst;
        });
      } else {
        this.animBoatMeshes = buildDynamicInst('KIT_boat', this.animBoatSpecs, false, false);
      }
      this.updateLivingCityAnimation(0);
    }

    // 装配 3 组单 DrawCall 微景观实例：河岸芦苇丛 + 沿街酒旗茶幌 + 民居炊烟
    const dummyObj = new THREE.Object3D();
    const reedsRaw = animated?.reeds || [];
    if (reedsRaw.length > 0) {
      const reedAssets = createReedClusterAssets(this.windTimeUniform);
      this.customTextures.push(reedAssets.texture);
      const reedInst = new THREE.InstancedMesh(reedAssets.geometry, reedAssets.material, reedsRaw.length);
      reedInst.receiveShadow = !this.isSoftwareGl;
      reedInst.frustumCulled = false;
      for (let i = 0; i < reedsRaw.length; i++) {
        const [rx, ry, rz, ryaw, rs] = reedsRaw[i];
        dummyObj.position.set(rx, ry, rz);
        dummyObj.rotation.set(0, ryaw, 0);
        dummyObj.scale.setScalar(rs);
        dummyObj.updateMatrix();
        reedInst.setMatrixAt(i, dummyObj.matrix);
        _colA.setHex(i % 3 === 0 ? 0xd9e8cf : i % 3 === 1 ? 0xc2d9b8 : 0xe4e8c9);
        reedInst.setColorAt(i, _colA);
      }
      reedInst.instanceMatrix.needsUpdate = true;
      if (reedInst.instanceColor) reedInst.instanceColor.needsUpdate = true;
      this.treesGroup.add(reedInst);
    }

    const bannersRaw = animated?.banners || [];
    if (bannersRaw.length > 0) {
      const bannerAssets = createShopBannerAssets(this.windTimeUniform);
      this.customTextures.push(bannerAssets.texture);
      const kindAttr = new Float32Array(bannersRaw.length);
      for (let i = 0; i < bannersRaw.length; i++) {
        kindAttr[i] = Math.abs((bannersRaw[i][5] ?? 0) | 0) % 8;
      }
      bannerAssets.geometry.setAttribute('aKind', new THREE.InstancedBufferAttribute(kindAttr, 1));
      const bannerInst = new THREE.InstancedMesh(bannerAssets.geometry, bannerAssets.material, bannersRaw.length);
      bannerInst.castShadow = !this.isSoftwareGl;
      bannerInst.frustumCulled = false;
      const BANNER_TINTS = ['#c84836', '#325a72', '#c48d3a'];
      for (let i = 0; i < bannersRaw.length; i++) {
        const [bx, by, bz, byaw, bs, bkind] = bannersRaw[i];
        dummyObj.position.set(bx, by, bz);
        dummyObj.rotation.set(0, byaw, 0);
        dummyObj.scale.setScalar(bs);
        dummyObj.updateMatrix();
        bannerInst.setMatrixAt(i, dummyObj.matrix);
        _colA.set(BANNER_TINTS[Math.abs(bkind | 0) % BANNER_TINTS.length]);
        bannerInst.setColorAt(i, _colA);
      }
      bannerInst.instanceMatrix.needsUpdate = true;
      if (bannerInst.instanceColor) bannerInst.instanceColor.needsUpdate = true;
      this.staticLivingGroup.add(bannerInst);
    }

    const smokesRaw = animated?.smokes || [];
    if (smokesRaw.length > 0) {
      const smokeGeo = new THREE.BufferGeometry();
      // 十字双交竖直炊烟面（y: 0..6.5m, 宽 1.6m），确保任意水平角度皆可见且平滑消散
      const sh = 6.5;
      const sw = 0.8;
      smokeGeo.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
          [
            -sw, 0, 0, sw, 0, 0, sw, sh, 0, -sw, sh, 0,
            0, 0, -sw, 0, 0, sw, 0, sh, sw, 0, sh, -sw,
          ],
          3,
        ),
      );
      smokeGeo.setAttribute(
        'uv',
        new THREE.Float32BufferAttribute(
          [
            0, 0, 1, 0, 1, 1, 0, 1,
            0, 0, 1, 0, 1, 1, 0, 1,
          ],
          2,
        ),
      );
      smokeGeo.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
      this.smokeMaterial = createChimneySmokeMaterial(this.windTimeUniform);
      const smokeInst = new THREE.InstancedMesh(smokeGeo, this.smokeMaterial, smokesRaw.length);
      smokeInst.frustumCulled = false;
      for (let i = 0; i < smokesRaw.length; i++) {
        const [sx, sy, sz, ss, sphase] = smokesRaw[i];
        dummyObj.position.set(sx, sy, sz);
        dummyObj.rotation.set(0, sphase, 0);
        dummyObj.scale.setScalar(ss);
        dummyObj.updateMatrix();
        smokeInst.setMatrixAt(i, dummyObj.matrix);
      }
      smokeInst.instanceMatrix.needsUpdate = true;
      this.livingGroup.add(smokeInst);
    }

    // 装配 18 只盘旋水乡白鹭（前沭河 / 东北大水泊 / 升仙墩文峰塔三群）+ 县署后院飘落紫藤花瓣
    const birdCount = 18;
    const birdAssets = createCityBirdsAssets(this.windTimeUniform);
    const birdPhaseAttr = new Float32Array(birdCount);
    const flocks: Array<{ cx: number; cy: number; cz: number; rx: number; rz: number }> = [
      { cx: -8, cy: 19, cz: 215, rx: 46, rz: 28 },
      { cx: 642, cy: 22, cz: -158, rx: 52, rz: 44 },
      { cx: 405, cy: 36, cz: 305, rx: 38, rz: 38 },
    ];
    this.birdSpecs = [];
    for (let i = 0; i < birdCount; i++) {
      const f = flocks[i % flocks.length];
      birdPhaseAttr[i] = i * 1.47;
      this.birdSpecs.push({
        cx: f.cx + ((i % 3) - 1) * 8,
        cy: f.cy + (i % 5) * 1.8,
        cz: f.cz + (((i + 1) % 3) - 1) * 8,
        rx: f.rx + (i % 4) * 5,
        rz: f.rz + (i % 3) * 6,
        speed: 0.24 + (i % 4) * 0.045,
        phase: (i / birdCount) * Math.PI * 2,
        scale: 0.85 + (i % 3) * 0.16,
      });
    }
    birdAssets.geometry.setAttribute('aBirdPhase', new THREE.InstancedBufferAttribute(birdPhaseAttr, 1));
    const birdInst = new THREE.InstancedMesh(birdAssets.geometry, birdAssets.material, birdCount);
    birdInst.frustumCulled = false;
    this.birdInst = birdInst;
    this.livingGroup.add(birdInst);

    const wisteriaPack = createWisteriaPetalsAssets(this.windTimeUniform);
    this.wisteriaPetals = wisteriaPack.points;
    this.livingGroup.add(wisteriaPack.points);
  }

  private sampleTrack(
    track: PolylineTrack,
    t01: number,
    laneOffset: number,
    dir: number,
    applyMeander = false,
  ): [number, number, number] {
    const dist = THREE.MathUtils.clamp(t01, 0, 1) * track.totalLen;
    const pts = track.pts;
    const cum = track.cumLen;
    let seg = 0;
    for (let i = 1; i < cum.length; i++) {
      if (cum[i] >= dist || i === cum.length - 1) {
        seg = i - 1;
        break;
      }
    }
    const segLen = Math.max(1e-4, cum[seg + 1] - cum[seg]);
    const f = (dist - cum[seg]) / segLen;
    const ax = pts[seg][0];
    const az = pts[seg][1];
    const bx = pts[seg + 1][0];
    const bz = pts[seg + 1][1];
    const dx = bx - ax;
    const dz = bz - az;
    const tx = (dx / segLen) * dir;
    const tz = (dz / segLen) * dir;
    const nx = -dz / segLen;
    const nz = dx / segLen;
    let x = ax + dx * f + nx * laneOffset;
    let z = az + dz * f + nz * laneOffset;
    if (applyMeander) {
      const [mdx, mdz] = roadMeanderOffsetThree(x, z);
      x += mdx;
      z += mdz;
    }
    const yaw = Math.atan2(tx, tz);
    return [x, z, yaw];
  }

  private updateLivingCityAnimation(dt: number): void {
    const buf = this.animTmpBuf;
    if (!buf || this.animTracks.length === 0) return;

    const shadows = this.movingShadows;
    let shadowCount = 0;
    const footprint = (x: number, y: number, z: number, yaw: number, width: number, length: number) => {
      if (!shadows || (x - this.camera.position.x) ** 2 + (z - this.camera.position.z) ** 2 > 125 ** 2) return;
      // Shadow stays on the road as feet lift. Never cast a flat quad across a sloping bridge.
      if (y > 0.22) return;
      _tMat4.makeRotationY(yaw).scale(_tScale.set(width, 1, length));
      _tMat4.setPosition(x, (this.walkSurface?.height(x, z, y) ?? y) + 0.018, z);
      shadows.setMatrixAt(shadowCount++, _tMat4);
    };
    const stepGroup = (
      specs: AnimatedAgentSpec[],
      meshes: THREE.InstancedMesh[],
      baseY: number,
      bobAmp: number,
      bobFreq: number,
      snapToBridge: boolean,
      applyPitch: boolean,
      dockWait = false,
      isWalkers = false,
    ) => {
      if (specs.length === 0) return;
      if (!isWalkers && meshes.length === 0) return;
      for (let i = 0; i < specs.length; i++) {
        const sp = specs[i];
        const track = this.animTracks[sp.pathIdx];
        if (!track) continue;

        let effAmp = sp.walkAmp ?? 1.0;
        if (sp.pauseUntil && this.elapsed < sp.pauseUntil) {
          effAmp = THREE.MathUtils.lerp(effAmp, 0.0, Math.min(1.0, dt * 5.0));
        } else {
          if (sp.pauseUntil) {
            sp.pauseUntil = undefined;
            if (isWalkers) sp.nextStopAt = this.elapsed + 14.0 + (i % 13) * 1.4;
          }
          effAmp = THREE.MathUtils.lerp(effAmp, 1.0, Math.min(1.0, dt * 4.5));
          const moved = sp.speed * effAmp * dt;
          sp.t += (moved * sp.dir) / track.totalLen;
          sp.walkPhase = (sp.walkPhase ?? 0) + moved * 3.7;
          const isFerry = dockWait && (sp.pathIdx === 7 || sp.pathIdx === 8);
          if (sp.t > 0.99) {
            sp.t = 0.99;
            sp.dir = -1;
            if (isFerry) sp.pauseUntil = this.elapsed + 2.8;
          } else if (sp.t < 0.01) {
            sp.t = 0.01;
            sp.dir = 1;
            if (isFerry) sp.pauseUntil = this.elapsed + 2.8;
          } else if (isWalkers && sp.nextStopAt && this.elapsed > sp.nextStopAt && i % 3 !== 2) {
            // 沿街部分行人顺滑减速并在摊位/门前短暂停步观望，随后自然继续迈步
            sp.pauseUntil = this.elapsed + 2.4 + (i % 4) * 0.65;
          }
        }
        sp.walkAmp = effAmp;
        if (isWalkers && i < this.animPeoplePhases.length) {
          this.animPeoplePhases[i] = sp.walkPhase ?? 0;
          this.animPeopleAmps[i] = effAmp;
        }

        const [rawX, rawZ, yaw] = this.sampleTrack(track, sp.t, sp.laneOffset, sp.dir, snapToBridge);
        const projected = snapToBridge
          ? projectAgentOntoBridge(rawX, rawZ, baseY, yaw, this.animBridges)
          : { x: rawX, y: baseY, z: rawZ, pitch: 0 };
        const y =
          projected.y + (bobAmp > 0 ? Math.abs(Math.sin(this.elapsed * bobFreq + sp.phase)) * bobAmp : 0);
        const sc = sp.scale;
        const cy = Math.cos(yaw);
        const sy = Math.sin(yaw);
        const pitch = applyPitch ? projected.pitch : 0;
        const cp = Math.cos(pitch);
        const spPitch = Math.sin(pitch);
        const o = i * 16;
        // R_y(yaw) * R_x(pitch) * S(sc) 列主序矩阵
        buf[o] = cy * sc;
        buf[o + 1] = 0;
        buf[o + 2] = -sy * sc;
        buf[o + 3] = 0;
        buf[o + 4] = sy * spPitch * sc;
        buf[o + 5] = cp * sc;
        buf[o + 6] = cy * spPitch * sc;
        buf[o + 7] = 0;
        buf[o + 8] = sy * cp * sc;
        buf[o + 9] = -spPitch * sc;
        buf[o + 10] = cy * cp * sc;
        buf[o + 11] = 0;
        buf[o + 12] = projected.x;
        buf[o + 13] = y;
        buf[o + 14] = projected.z;
        buf[o + 15] = 1;
      }
      const slice = buf.subarray(0, specs.length * 16);
      for (const m of meshes) {
        (m.instanceMatrix.array as Float32Array).set(slice);
        m.instanceMatrix.needsUpdate = true;
      }
    };

    // Match the road surface and bridge slopes before selecting visible walkers.
    stepGroup(this.animPeopleSpecs, this.animPeopleMeshes, 0.10, 0.0, 0.0, true, false, false, true);
    if (this.upgradedWalkers.length > 0) {
      syncUpgradedWalkingPeople(
        this.upgradedWalkers,
        buf,
        this.animPeoplePhases,
        this.animPeopleAmps,
        this.animPeopleSpecs.length,
        this.camera.position,
        footprint,
        this.walkSurface,
      );
    }
    if (this.articulatedCarts && this.animCartSpecs.length > 0) {
      const rig = this.articulatedCarts;
      for (let i = 0; i < this.animCartSpecs.length && i < rig.count; i++) {
        const sp = this.animCartSpecs[i];
        const track = this.animTracks[sp.pathIdx];
        if (!track) continue;
        const moved = sp.speed * dt;
        sp.t += (moved * sp.dir) / track.totalLen;
        if (sp.t > 0.985) {
          sp.t = 0.985;
          sp.dir = -1;
        } else if (sp.t < 0.015) {
          sp.t = 0.015;
          sp.dir = 1;
        }
        sp.walkPhase = (sp.walkPhase ?? 0) + moved * 3.1;
        sp.cartWheelAngle = (sp.cartWheelAngle ?? 0) + moved / 0.56;

        // 2 点样条牵引铰接：马头领先车轴中心约 2.30m，弯道时车厢顺车辕自然转向随动
        const tHorse = THREE.MathUtils.clamp(sp.t + (sp.dir * 1.20) / track.totalLen, 0.005, 0.995);
        const tAxle = THREE.MathUtils.clamp(sp.t - (sp.dir * 1.10) / track.totalLen, 0.005, 0.995);
        const [hxRaw, hzRaw, horseYaw] = this.sampleTrack(track, tHorse, sp.laneOffset, sp.dir, true);
        const [axRaw, azRaw] = this.sampleTrack(track, tAxle, sp.laneOffset, sp.dir, true);
        const hProj = projectAgentOntoBridge(hxRaw, hzRaw, 0.0, horseYaw, this.animBridges);
        const hitchDx = hProj.x - axRaw;
        const hitchDz = hProj.z - azRaw;
        const cartYaw =
          Math.hypot(hitchDx, hitchDz) > 0.25 ? Math.atan2(hitchDx, hitchDz) : horseYaw;
        const cProj = projectAgentOntoBridge(axRaw, azRaw, 0.0, cartYaw, this.animBridges);
        const sc = sp.scale;

        footprint(hProj.x, hProj.y, hProj.z, horseYaw, 1.36 * sc, 2.65 * sc);
        footprint(cProj.x, cProj.y, cProj.z, cartYaw, 2.45 * sc, 3.5 * sc);
        // 1. 挽马位置与快步相位
        _tPos.set(hProj.x, hProj.y, hProj.z);
        _tEuler.set(hProj.pitch, horseYaw, 0, 'YXZ');
        _tQuat.setFromEuler(_tEuler);
        _tScale.set(sc, sc, sc);
        _tMat4.compose(_tPos, _tQuat, _tScale);
        rig.horseBuf.set(_tMat4.elements, i * 16);
        rig.phaseBuf[i] = sp.walkPhase;
        rig.ampBuf[i] = 1.0;

        // 2. 车厢与车夫主体
        _tPos.set(cProj.x, cProj.y, cProj.z);
        _tEuler.set(cProj.pitch, cartYaw, 0, 'YXZ');
        _tQuat.setFromEuler(_tEuler);
        _tScale.set(sc, sc, sc);
        _tMat4.compose(_tPos, _tQuat, _tScale);
        rig.bodyBuf.set(_tMat4.elements, i * 16);

        // 3. 16 辐条木车轮（轴心在 y=0.56*sc，按里程滚转 wheelAngle）
        _tPos.set(cProj.x, cProj.y + 0.56 * sc, cProj.z);
        _tEuler.set(cProj.pitch + sp.cartWheelAngle, cartYaw, 0, 'YXZ');
        _tQuat.setFromEuler(_tEuler);
        _tMat4.compose(_tPos, _tQuat, _tScale);
        rig.wheelBuf.set(_tMat4.elements, i * 16);
      }
      flushArticulatedCarts(rig);
    } else {
      stepGroup(this.animCartSpecs, this.animCartMeshes, 0.0, 0.03, 5.0, true, true);
    }
    stepGroup(this.animBoatSpecs, this.animBoatMeshes, this.animWaterY + this.waterLevelOffset, 0.09, 2.2, false, false, true);

    if (this.birdInst && this.birdSpecs.length > 0) {
      for (let i = 0; i < this.birdSpecs.length; i++) {
        const b = this.birdSpecs[i];
        const ang = b.phase + this.elapsed * b.speed;
        const bx = b.cx + Math.cos(ang) * b.rx;
        const bz = b.cz + Math.sin(ang) * b.rz;
        const by = b.cy + Math.sin(this.elapsed * 0.9 + b.phase) * 1.4;
        const tx = -Math.sin(ang) * b.rx;
        const tz = Math.cos(ang) * b.rz;
        const yaw = Math.atan2(tx, tz);
        const cy = Math.cos(yaw) * b.scale;
        const sy = Math.sin(yaw) * b.scale;
        const o = i * 16;
        buf[o] = cy;
        buf[o + 1] = 0;
        buf[o + 2] = -sy;
        buf[o + 3] = 0;
        buf[o + 4] = 0;
        buf[o + 5] = b.scale;
        buf[o + 6] = 0;
        buf[o + 7] = 0;
        buf[o + 8] = sy;
        buf[o + 9] = 0;
        buf[o + 10] = cy;
        buf[o + 11] = 0;
        buf[o + 12] = bx;
        buf[o + 13] = by;
        buf[o + 14] = bz;
        buf[o + 15] = 1;
      }
      (this.birdInst.instanceMatrix.array as Float32Array).set(buf.subarray(0, this.birdSpecs.length * 16));
      this.birdInst.instanceMatrix.needsUpdate = true;
    }

    if (shadows) {
      shadows.count = shadowCount;
      if (shadowCount) shadows.instanceMatrix.needsUpdate = true;
    }
    stepWildlifeAnimations(this.wildlifeHandle, dt, this.elapsed, this.waterLevelOffset);
  }

  public setFloodLevel(mode: 'normal' | 'flood'): void {
    this.targetWaterLevelOffset = mode === 'flood' ? 0.95 : 0.0;
  }

  public setWalkPaused(paused: boolean) {
    if (this.streetWalkActive) this.walkPaused = paused;
  }

  public setCameraPreset(id: CityCameraPresetId): void {
    this.detailFramed=null;
    this.gateFramed = this.crossFramed = this.planFramed = false;
    this.walkPaused = false;
    if (id === 'aerialTour') {
      this.tourActive = true;
      this.streetWalkActive = false;
      this.transitioningCamera = false;
      return;
    }
    if (id === 'streetWalk') {
      // Walking from overview must not inherit its 260 m orbit floor.
      this.controls.minDistance = 2;
      this.controls.maxDistance = 1950;
      this.controls.maxPolarAngle = Math.PI * 0.499;
      this.streetWalkActive = true;
      this.streetWalkProgress = 0;
      this.tourActive = false;
      this.transitioningCamera = false;
      return;
    }
    const preset = CITY_CAMERA_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    if (id === 'streetPlan') {
      // Long axis follows the long side of the screen, respecting the compass.
      const portrait=this.camera.aspect<.9;
      const height=portrait ? 1930 : Math.min(1940,Math.max(974,1890/this.camera.aspect));
      this.flyTo(portrait ? [-42,height,-20] : [-12,height,0],preset.target,portrait ? 49 : 42,true);
      this.planFramed=true;
      return;
    }
    if (id==='marketDetail' || id==='hamlet' || id==='village') {
      const narrow=THREE.MathUtils.smoothstep(.84-this.camera.aspect,0,.415);
      const [x,y,z]=preset.position;
      const [tx,ty,tz]=preset.target;
      const across=id==='marketDetail'?5.92:id==='hamlet'?300.45:x;
      const back=id==='marketDetail'?5.05:id==='hamlet'?4.62:18;
      const up=id==='marketDetail'?1.45:id==='hamlet'?.76:14;
      this.flyTo([THREE.MathUtils.lerp(x,across,narrow),y+up*narrow,z+back*narrow],
        [tx+(id==='hamlet'?.41*narrow:0),ty,tz],(preset.fov ?? 52)+narrow*14);
      this.detailFramed=id;
      return;
    }
    this.flyTo(preset.position, preset.target, preset.fov ?? 42, id === 'overview');
  }

  public flyTo(position: [number, number, number], target: [number, number, number], fov = 42, isOverview = false): void {
    this.tourActive = false;
    this.streetWalkActive = false;
    this.planFramed=false;
    this.detailFramed=null;
    this.targetCamPos.set(...position);
    this.targetLookAt.set(...target);
    // Retain the side arches and bridge in portrait, even when opened from search.
    this.gateFramed = target[0] === -8 && target[2] === 200;
    this.crossFramed = target[0] === CROSS_STREET.x && target[2] === CROSS_STREET.z;
    if (this.crossFramed && this.camera.aspect < .85) {
      const range = Math.max(1, .79 / this.camera.aspect);
      this.targetCamPos.set(CROSS_STREET.x + 11 * range,54 * range,CROSS_STREET.z + 42 * range);
    }
    if (this.gateFramed && this.camera.aspect < 0.8) {
      this.targetLookAt.y = 8.5;
      this.targetCamPos.set(9, 21, 200 + Math.max(75, 40 / this.camera.aspect));
    }
    this.targetFov = fov;
    this.transitioningCamera = true;
    this.wideTarget = isOverview || position[1] >= 420;
    // Zoom continuously from one storefront to the entire city.
    this.controls.minDistance = Math.min(24, this.camera.position.distanceTo(this.controls.target),this.targetCamPos.distanceTo(this.targetLookAt)*.6);
    this.controls.maxDistance = 1950;
    this.controls.maxPolarAngle = Math.PI * (this.wideTarget ? .42 : .478);
  }

  public setAtmosphere(mode: AtmosphereMode): void {
    this.currentMode = mode;
  }

  private applyKtx2BundleToScene(): void {
    if (!this.ktx2Bundle) return;
    this.ktx2Bundle.applyToSceneMaterials(this.terrainWallGroup);
    this.ktx2Bundle.applyToSceneMaterials(this.landmarksGroup);
    this.ktx2Bundle.applyToSceneMaterials(this.residentialGroup);
  }

  public setLayerVisibility(vis: CityLayerVisibility): void {
    this.userLayerVis = {
      residential: vis.residential,
      trees: vis.trees,
      lanterns: vis.residential,
      crenellations: vis.crenellations,
    };
    if (this.landmarksGroup.visible !== vis.landmarks || this.residentialGroup.visible !== vis.residential ||
        this.crenellationsGroup.visible !== vis.crenellations || this.treesGroup.visible !== vis.trees) {
      this.renderer.shadowMap.needsUpdate = true;
    }
    this.landmarksGroup.visible = vis.landmarks;
    this.residentialGroup.visible = vis.residential;
    this.staticLivingGroup.visible = vis.residential;
    this.livingGroup.visible = vis.residential && !this.lowPowerMode;
    this.crenellationsGroup.visible = vis.crenellations;
    this.treesGroup.visible = vis.trees;
    this.lanternsGroup.visible = vis.residential;
    this.v22Lod.invalidate();
    const prevLabels = this.labelsVisible;
    this.labelsVisible = vis.labels;
    if (!prevLabels && vis.labels) {
      this.lastMarkerCamKey = '';
      this.emitProjectedMarkers();
    }
  }

  /** 手动切换「流畅省电模式」（适配老核显办公电脑与低端手机：降像素比、关实时阴影、隐藏动态人群车船） */
  public setLowPowerMode(on: boolean): void {
    this.lowPowerMode = on;
    this.framePacing.reset();
    this.v22Lod.invalidate();
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    const dpr = on
      ? this.isMobilePerf ? .85 : 1
      : this.isSoftwareGl
        ? 1
        : Math.min(window.devicePixelRatio, this.isMobilePerf ? 1 : 1.25);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);
    const enableShadows = !on && !this.isSoftwareGl && !this.isMobilePerf;
    this.renderer.shadowMap.enabled = enableShadows;
    this.renderer.shadowMap.needsUpdate = true;
    this.sunLight.castShadow = enableShadows;
    this.updateDynamicShadowFrustum(true);
    this.staticLivingGroup.visible = this.residentialGroup.visible;
    this.livingGroup.visible = this.residentialGroup.visible && !on;
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (m instanceof THREE.MeshStandardMaterial) m.needsUpdate = true;
        }
      }
    });
    if (!on) {
      this.updateLivingCityAnimation(0);
    }
  }

  /** 一键平滑旋回「地理正北朝上」（含船城 38.9° 真实偏角校正），保持当前观察目标与视距不变 */
  public resetNorth(): void {
    const offset = _vA.subVectors(this.camera.position, this.controls.target);
    const horizDist = Math.max(25, Math.hypot(offset.x, offset.z));
    const northRad = THREE.MathUtils.degToRad(TRUE_NORTH_OFFSET_DEG);
    // 相机置于目标点南偏西对应方向，使屏幕正上方对准地理正北
    const targetX = this.controls.target.x - Math.sin(northRad) * horizDist;
    const targetZ = this.controls.target.z + Math.cos(northRad) * horizDist;
    this.flyTo(
      [targetX, this.camera.position.y, targetZ],
      [this.controls.target.x, this.controls.target.y, this.controls.target.z],
      this.camera.fov,
    );
  }

  private getMountainColors(mode: AtmosphereMode): [string, string, number] {
    if (mode === 'dusk') return ['#7a6874', '#5b4b53', 0.80];
    if (mode === 'mist') return ['#9db3ae', '#839d98', 0.62];
    return ['#6f969d', '#5a867c', 0.78];
  }

  private cityHaze(density: number) {
    // Do not look through an entire extra kilometre of ground fog in the
    // overview. Retain the colours and differences of all three weather modes.
    const overhead=THREE.MathUtils.smoothstep(this.camera.position.y,110,780);
    return density * (.16 - .084 * overhead);
  }

  private applyAtmosphereImmediate(mode: AtmosphereMode): void {
    const cfg = ATMOSPHERE_CONFIGS[mode];
    this.skyMaterial.uniforms.uTopColor.value.set(cfg.skyTop);
    this.skyMaterial.uniforms.uHorizonColor.value.set(cfg.skyHorizon);
    this.skyMaterial.uniforms.uBottomColor.value.set(cfg.skyBottom);
    this.skyMaterial.uniforms.uSunColor.value.set(cfg.sunColor);
    this.currentSunDir.set(...cfg.sunDir).normalize();
    this.skyMaterial.uniforms.uSunDir.value.copy(this.currentSunDir);
    this.skyMaterial.uniforms.uNightFactor.value = 0.0;
    this.wetnessUniform.value = cfg.wetness;

    this.sunLight.color.set(cfg.sunColor);
    this.sunLight.intensity = cfg.sunIntensity;
    this.updateDynamicShadowFrustum(true);

    this.hemiLight.color.set(cfg.hemiSky);
    this.hemiLight.groundColor.set(cfg.hemiGround);
    this.hemiLight.intensity = cfg.hemiIntensity;

    this.rimLight.color.set(cfg.rimColor);
    this.rimLight.intensity = cfg.rimIntensity;

    this.fog.color.set(cfg.fogColor);
    this.fog.density = this.cityHaze(cfg.fogDensity);
    this.scene.background = new THREE.Color(cfg.fogColor);
    this.renderer.toneMappingExposure = cfg.exposure;

    const [farMtn, midMtn, mtnOpacity] = this.getMountainColors(mode);
    const mu = this.mountainMaterial.uniforms;
    mu.uFarRidgeColor.value.set(farMtn);
    mu.uMidRidgeColor.value.set(midMtn);
    mu.uFogColor.value.set(cfg.fogColor);
    mu.uOpacity.value = mtnOpacity;

    if (this.bloomPass) {
      this.bloomPass.strength = 0;
    }

    for (const wm of this.waterMaterials) {
      wm.color.set(cfg.waterDeep).lerp(_colA.set(cfg.waterShallow), 0.35);
    }

    // 同步双法线贴图水面着色器参数
    const wu = this.cityWaterMaterial.uniforms;
    wu.uDeepColor.value.set(cfg.waterDeep);
    wu.uShallowColor.value.set(cfg.waterShallow);
    wu.uSkyColor.value.set(cfg.skyHorizon);
    wu.uSpecColor.value.set(cfg.waterSpec);
    wu.uSunDir.value.set(...cfg.sunDir).normalize();
    wu.uLanternGlow.value = cfg.lanternGlow;
    wu.uFogColor.value.set(cfg.fogColor);
    wu.uFogDensity.value = this.fog.density;

    // 同步 5 气候叶簇色温（覆盖全部异化树种实例）
    const [willowTintA, willowTintB, cypressTintA, cypressTintB] = this.getFoliageTints(mode);
    this.willowFoliageMats.forEach((m, idx) => m.color.set(idx % 2 === 0 ? willowTintA : willowTintB));
    this.cypressFoliageMats.forEach((m, idx) => m.color.set(idx % 2 === 0 ? cypressTintA : cypressTintB));

    this.windowGlowUniform.value = cfg.windowGlow;
    for (const win of this.windowMaterials) {
      win.emissiveIntensity = 0.0;
    }
    for (const lan of this.lanternMaterials) {
      lan.emissiveIntensity = cfg.lanternGlow * 1.35;
    }
  }

  private getFoliageTints(mode: AtmosphereMode): [string, string, string, string] {
    if (mode === 'dusk') {
      return ['#e2bd7c', '#c69e63', '#b8a472', '#95845d'];
    }
    if (mode === 'mist') {
      return ['#b8ceb9', '#9eb6a2', '#98b2a2', '#7e988c'];
    }
    // 宋画石绿/苍翠矿彩叶簇色调
    return ['#cfe6b8', '#a6cba0', '#96c29d', '#74a382'];
  }

  /** 相机焦点跟随按需刷新阴影（避免每帧重绘 ShadowMap 拖垮帧率）：仅当焦点大幅移动或视距变化时触发重烘 */
  private updateDynamicShadowFrustum(force = false): void {
    if (!this.renderer.shadowMap.enabled || !this.sunLight.castShadow) {
      if (force) this.sunLight.position.copy(this.currentSunDir).multiplyScalar(760).add(this.sunLight.target.position);
      return;
    }
    const tx = Math.round(this.controls.target.x / 48) * 48;
    const tz = Math.round(this.controls.target.z / 48) * 48;
    const moved = Math.hypot(tx - this.sunLight.target.position.x, tz - this.sunLight.target.position.z) >= 40;
    const camDist = this.camera.position.distanceTo(this.controls.target);
    const nextD = Math.round(THREE.MathUtils.clamp(camDist * 0.62, 130, 680));
    const extentChanged = Math.abs(nextD - this.currentShadowHalfExtent) >= 45;
    if (!force && !moved && !extentChanged) return;

    this.sunLight.target.position.set(tx, 0, tz);
    this.sunLight.position.set(
      tx + this.currentSunDir.x * 760,
      Math.max(90, this.currentSunDir.y * 760),
      tz + this.currentSunDir.z * 760,
    );
    this.sunLight.target.updateMatrixWorld();

    if (extentChanged) {
      this.currentShadowHalfExtent = nextD;
      const sc = this.sunLight.shadow.camera;
      sc.left = -nextD;
      sc.right = nextD;
      sc.top = nextD;
      sc.bottom = -nextD;
      sc.updateProjectionMatrix();
    }
    this.renderer.shadowMap.needsUpdate = true;
  }

  private updateAtmosphereSmooth(dt: number): void {
    const cfg = ATMOSPHERE_CONFIGS[this.currentMode];
    const k = 1 - Math.exp(-dt * 3.0);

    this.skyMaterial.uniforms.uTopColor.value.lerp(_colA.set(cfg.skyTop), k);
    this.skyMaterial.uniforms.uHorizonColor.value.lerp(_colA.set(cfg.skyHorizon), k);
    this.skyMaterial.uniforms.uBottomColor.value.lerp(_colA.set(cfg.skyBottom), k);
    this.skyMaterial.uniforms.uSunColor.value.lerp(_colA.set(cfg.sunColor), k);
    _vA.set(...cfg.sunDir).normalize();
    this.currentSunDir.lerp(_vA, k).normalize();
    const sunOffset = _vB.subVectors(this.sunLight.position, this.sunLight.target.position).normalize();
    // Refresh static shadows only as the lighting direction actually changes.
    if (sunOffset.dot(this.currentSunDir) < 0.9995) this.updateDynamicShadowFrustum(true);
    this.renderer.toneMappingExposure = THREE.MathUtils.lerp(this.renderer.toneMappingExposure, cfg.exposure, k);
    this.skyMaterial.uniforms.uSunDir.value.copy(this.currentSunDir);
    this.skyMaterial.uniforms.uNightFactor.value = 0.0;
    this.wetnessUniform.value = THREE.MathUtils.lerp(this.wetnessUniform.value, cfg.wetness, k);

    this.sunLight.color.lerp(_colA.set(cfg.sunColor), k);
    this.sunLight.intensity = THREE.MathUtils.lerp(this.sunLight.intensity, cfg.sunIntensity, k);
    this.rimLight.color.lerp(_colA.set(cfg.rimColor), k);
    this.rimLight.intensity = THREE.MathUtils.lerp(this.rimLight.intensity, cfg.rimIntensity, k);

    this.hemiLight.color.lerp(_colA.set(cfg.hemiSky), k);
    this.hemiLight.groundColor.lerp(_colB.set(cfg.hemiGround), k);
    this.hemiLight.intensity = THREE.MathUtils.lerp(this.hemiLight.intensity, cfg.hemiIntensity, k);

    this.fog.color.lerp(_colA.set(cfg.fogColor), k);
    this.fog.density = THREE.MathUtils.lerp(this.fog.density, this.cityHaze(cfg.fogDensity), k);
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.copy(this.fog.color);
    }

    const [farMtn, midMtn, mtnOpacity] = this.getMountainColors(this.currentMode);
    const mu = this.mountainMaterial.uniforms;
    mu.uFarRidgeColor.value.lerp(_colA.set(farMtn), k);
    mu.uMidRidgeColor.value.lerp(_colA.set(midMtn), k);
    mu.uFogColor.value.copy(this.fog.color);
    mu.uOpacity.value = THREE.MathUtils.lerp(mu.uOpacity.value, mtnOpacity, k);

    if (this.bloomPass) {
      this.bloomPass.strength = 0;
    }

    const shimmer = 0.12 + 0.03 * Math.sin(this.elapsed * 1.8);
    for (const wm of this.waterMaterials) {
      wm.color.lerp(_colA.set(cfg.waterDeep).lerp(_colB.set(cfg.waterShallow), 0.35), k);
      wm.roughness = shimmer;
    }

    // 平滑更新双贴图交替水面着色器与微风叶色
    const wu = this.cityWaterMaterial.uniforms;
    wu.uDeepColor.value.lerp(_colA.set(cfg.waterDeep), k);
    wu.uShallowColor.value.lerp(_colA.set(cfg.waterShallow), k);
    wu.uSkyColor.value.lerp(_colA.set(cfg.skyHorizon), k);
    wu.uSpecColor.value.lerp(_colA.set(cfg.waterSpec), k);
    wu.uSunDir.value.copy(this.skyMaterial.uniforms.uSunDir.value);
    wu.uLanternGlow.value = THREE.MathUtils.lerp(wu.uLanternGlow.value, cfg.lanternGlow, k);
    wu.uFogColor.value.copy(this.fog.color);
    wu.uFogDensity.value = this.fog.density;

    const [willowTintA, willowTintB, cypressTintA, cypressTintB] = this.getFoliageTints(this.currentMode);
    this.willowFoliageMats.forEach((m, idx) => m.color.lerp(_colA.set(idx % 2 === 0 ? willowTintA : willowTintB), k));
    this.cypressFoliageMats.forEach((m, idx) => m.color.lerp(_colA.set(idx % 2 === 0 ? cypressTintA : cypressTintB), k));

    this.windowGlowUniform.value = THREE.MathUtils.lerp(this.windowGlowUniform.value, cfg.windowGlow, k);
    for (const win of this.windowMaterials) {
      win.emissiveIntensity = 0.0;
    }
    for (const lan of this.lanternMaterials) {
      lan.emissiveIntensity = THREE.MathUtils.lerp(lan.emissiveIntensity, cfg.lanternGlow * 1.35, k);
    }
    if (this.smokeMaterial) {
      const targetSmokeAlpha = this.currentMode === 'dusk' ? 0.26 : this.currentMode === 'mist' ? 0.22 : 0.30;
      this.smokeMaterial.uniforms.uOpacity.value = THREE.MathUtils.lerp(
        this.smokeMaterial.uniforms.uOpacity.value,
        targetSmokeAlpha,
        k,
      );
      this.smokeMaterial.uniforms.uSmokeColor.value.lerp(_colA.set(cfg.fogColor), k);
    }
  }

  private emitProjectedMarkers(): void {
    if (!this.labelsVisible || !this.callbacks.onMarkersUpdate) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (width <= 0 || height <= 0) return;

    // 相机与视口均未变化时跳过 React state 派发，降低静止帧主线程占用
    const p = this.camera.position;
    const t = this.controls.target;
    const camKey = `${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}|${t.x.toFixed(2)},${t.y.toFixed(2)},${t.z.toFixed(2)}|${this.camera.fov.toFixed(2)}`;
    const vpKey = `${width}x${height}`;
    if (camKey === this.lastMarkerCamKey && vpKey === this.lastMarkerViewportKey) return;
    this.lastMarkerCamKey = camKey;
    this.lastMarkerViewportKey = vpKey;

    const MOBILE_PRIMARY_LANDMARKS = new Set([
      'gate_yingxun',
      'gate_chenghui',
      'gate_xuanyi',
      'gate_jukui',
      'lm_yamen',
      'lm_wenmiao',
      'lm_lyufu',
      'lm_wenfeng_pagoda',
      'lm_ziyang',
      'lm_north_garden',
      'north_enemy_platform',
      'lm_chengjia',
    ]);
    const camDistToCenter = Math.hypot(p.x, p.y, p.z);
    const mobileFarFilter = width < 768 && camDistToCenter > 480;

    const markers: ProjectedLandmarkMarker[] = [];
    for (const lm of CITY_LANDMARKS) {
      if (mobileFarFilter && !MOBILE_PRIMARY_LANDMARKS.has(lm.id)) {
        markers.push({ id: lm.id, x: 0, y: 0, visible: false, distance: camDistToCenter });
        continue;
      }
      _vA.set(lm.anchor[0], lm.anchor[1], lm.anchor[2]);
      const dist = this.camera.position.distanceTo(_vA);
      _vA.project(this.camera);
      const visible = _vA.z >= -1 && _vA.z <= 1 && _vA.x >= -1.05 && _vA.x <= 1.05 && _vA.y >= -1.05 && _vA.y <= 1.05;
      markers.push({
        id: lm.id,
        x: (_vA.x * 0.5 + 0.5) * width,
        y: (-_vA.y * 0.5 + 0.5) * height,
        visible,
        distance: dist,
      });
    }
    this.callbacks.onMarkersUpdate(markers);
  }

  private handleVisibilityChange = (): void => {
    this.pageHidden = document.hidden;
    if (!this.pageHidden) {
      this.framePacing.reset();
      if (this.isMobilePerf && !this.lowPowerMode) this.renderer.setPixelRatio(1);
      this.clock.getDelta();
    }
  };

  private animate = (now = performance.now()): void => {
    if (this.disposed) return;
    this.frameId = requestAnimationFrame(this.animate);
    if (this.pageHidden || !this.firstSceneReady || !this.framePacing.shouldDraw(now, this.lowPowerMode)) return;
    if (this.isMobilePerf && !this.lowPowerMode && this.detailLayers.visible && this.framePacing.sample(now)) {
      this.renderer.setPixelRatio(this.framePacing.ratio);
    }

    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;
    this.skyMaterial.uniforms.uTime.value = this.elapsed;
    this.windTimeUniform.value = this.elapsed;

    // 水位平滑涨落（平水 0.0m ↔ 汛期 +0.95m）及水流增速
    if (Math.abs(this.waterLevelOffset - this.targetWaterLevelOffset) > 0.002) {
      this.waterLevelOffset = THREE.MathUtils.lerp(
        this.waterLevelOffset,
        this.targetWaterLevelOffset,
        1 - Math.exp(-dt * 2.4),
      );
      for (const w of this.waterMeshes) {
        w.mesh.position.y = w.baseY + this.waterLevelOffset;
      }
    }
    const flowMul = 1.0 + Math.max(0, this.waterLevelOffset / 0.95) * 0.85;
    this.waterTimeAcc += dt * flowMul;
    this.cityWaterMaterial.uniforms.uTime.value = this.waterTimeAcc;

    if (this.streetWalkActive && !this.walkPaused) {
      this.streetWalkProgress = (this.streetWalkProgress + dt * (this.reduceMotion ? 0.0035 : 0.0075)) % 1;
      const pos = this.streetWalkCurve.getPointAt(this.streetWalkProgress);
      const look = this.streetWalkCurve.getPointAt((this.streetWalkProgress + 0.018) % 1);
      const nearMonument =
        Math.hypot(pos.x - (-8), pos.z - 199) < 34 ||
        Math.hypot(pos.x - (-115), pos.z - (-10)) < 38 ||
        Math.hypot(pos.x - 625, pos.z - 60) < 34;
      // 叠加柔和步行呼吸微晃（1.85m 真实人眼漫步代入感）
      const bobY = this.reduceMotion ? 0 : Math.sin(this.elapsed * 5.2) * 0.028;
      _vA.set(look.x, look.y + (nearMonument ? 2.4 : 0.35), look.z);
      _vB.set(pos.x, pos.y + bobY, pos.z);
      this.camera.position.lerp(_vB, 1 - Math.exp(-dt * 2.6));
      this.controls.target.lerp(_vA, 1 - Math.exp(-dt * 2.6));
      if (Math.abs(this.camera.fov - 50) > 0.1) {
        this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, 50, 1 - Math.exp(-dt * 2.5));
        this.camera.updateProjectionMatrix();
      }
    } else if (this.tourActive) {
      this.tourProgress = (this.tourProgress + dt * 0.022) % 1;
      const pos = this.tourCurve.getPointAt(this.tourProgress);
      this.camera.position.lerp(pos, 1 - Math.exp(-dt * 2.5));
      this.controls.target.lerp(_vA.set(0, 12, 10), 1 - Math.exp(-dt * 2.2));
      if (Math.abs(this.camera.fov - 42) > 0.1) {
        this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, 42, 1 - Math.exp(-dt * 2.5));
        this.camera.updateProjectionMatrix();
      }
    } else if (this.transitioningCamera) {
      const k = 1 - Math.exp(-dt * 4.2);
      this.camera.position.lerp(this.targetCamPos, k);
      this.controls.target.lerp(this.targetLookAt, k);
      if (Math.abs(this.camera.fov - this.targetFov) > 0.08) {
        this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, this.targetFov, k);
        this.camera.updateProjectionMatrix();
      }
      if (
        this.camera.position.distanceTo(this.targetCamPos) < 0.8 &&
        this.controls.target.distanceTo(this.targetLookAt) < 0.8
      ) {
        this.transitioningCamera = false;
        const isWide = this.wideTarget;
        this.controls.minDistance = Math.min(24,this.targetCamPos.distanceTo(this.targetLookAt)*.6);
        this.controls.maxPolarAngle = isWide ? Math.PI * .42 : Math.PI * .478;
        this.controls.maxDistance = 1950;
      }
    }

    this.controls.update();
    // 相机防钻地保护：最低高度不低于当前地表高程 + 1.2m
    const minCamY = sampleGroundY(this.camera.position.x, this.camera.position.z, this.animBridges) + 1.2;
    const eye=this.camera.position;
    const guard=eye.y<17 && !this.tourActive && !this.streetWalkActive && !this.transitioningCamera
      && this.userLayerVis.residential;
    const bottom=guard ? Math.max(minCamY,this.roofs.minimumEye(eye,this.controls.target)) : minCamY;
    if(eye.y<bottom) {
      eye.y=bottom;
      this.camera.lookAt(this.controls.target);
    }

    if (!this.lowPowerMode) {
      // 高空全景 (y > 180m) 降频休眠地面小动物与行人微步态矩阵上传，省电省显卡
      const highAltitude = this.camera.position.y > 180;
      this.animThrottleAcc += dt;
      if (!highAltitude || this.animThrottleAcc >= 0.08) {
        this.updateLivingCityAnimation(highAltitude ? this.animThrottleAcc : dt);
        this.animThrottleAcc = 0;
      }
    }
    this.updateAtmosphereSmooth(dt);
    this.updateDynamicShadowFrustum();
    const before = this.v22Lod.chunkRevision;
    const lodTier = this.v22Lod.update(
      this.elapsed,
      this.camera,
      this.controls.target,
      {
        residentialGroup: this.residentialGroup,
        treesGroup: this.treesGroup,
        lanternsGroup: this.lanternsGroup,
        staticLivingGroup: this.staticLivingGroup,
        livingGroup: this.livingGroup,
        crenellationsGroup: this.crenellationsGroup,
      },
      this.userLayerVis,
      this.cityChunks,
      this.lowPowerMode,
      this.transitioningCamera,
    );
    if (before !== this.v22Lod.chunkRevision && this.renderer.shadowMap.enabled) {
      this.renderer.shadowMap.needsUpdate = true;
    }
    this.cityVisibility.setViewportHeight(this.renderer.domElement.height);
    this.cityVisibility.update(this.camera, this.v22Lod.chunkRevision,
      this.renderer.shadowMap.enabled && this.renderer.shadowMap.needsUpdate ? this.sunLight : undefined);
    this.emitHeadingIfChanged();

    // 全时段直出原生硬件 MSAA（告别多遍 Bloom 离屏后处理开销，画面更锐利流畅）
    this.renderer.render(this.scene, this.camera);

    if (typeof window !== 'undefined') {
      const kStats = this.ktx2Bundle?.stats;
      (window as unknown as Record<string, unknown>).__SHUYANG_V22_PERF__ = {
        tier: lodTier,
        renderedFrames: ++this.renderedFrames,
        pixelRatio: this.renderer.getPixelRatio(),
        powerSaver: this.lowPowerMode,
        mobile: this.isMobilePerf,
        activeLod0Chunks: this.v22Lod.getActiveLod0Chunks(),
        totalChunks: this.cityChunks.length,
        detailReady: this.detailLayers.visible,
        drawCalls: this.renderer.info.render.calls,
        triangles: this.renderer.info.render.triangles,
        geometries: this.renderer.info.memory.geometries,
        textures: this.renderer.info.memory.textures,
        ktx2Loaded: kStats?.loadedCount ?? 0,
        ktx2Total: kStats?.totalCount ?? 0,
        ktx2TransferMB: Number(((kStats?.transferBytes ?? 0) / (1024 * 1024)).toFixed(3)),
        ktx2GpuMemMB: kStats?.estimatedGpuMemoryMB ?? 0,
      };
    }

    this.emitProjectedMarkers();
  };

  private emitHeadingIfChanged(): void {
    if (!this.callbacks.onHeadingChange) return;
    const dx = this.controls.target.x - this.camera.position.x;
    const dz = this.controls.target.z - this.camera.position.z;
    if (Math.hypot(dx, dz) < 0.01) return;
    // 镜头朝向角（-Z 为船城北，叠加 38.9° 真实地理偏角得到指向地理正北的罗盘指针旋转角）
    const camAzimuthDeg = THREE.MathUtils.radToDeg(Math.atan2(dx, -dz));
    const northNeedleDeg = TRUE_NORTH_OFFSET_DEG - camAzimuthDeg;
    if (Number.isNaN(this.lastReportedHeading) || Math.abs(northNeedleDeg - this.lastReportedHeading) > 0.45) {
      this.lastReportedHeading = northNeedleDeg;
      this.callbacks.onHeadingChange(northNeedleDeg);
    }
  }

  private handlePointerDown = (e: PointerEvent): void => {
    if (e.button !== 0) return;
    this.pointerDownXY = [e.clientX, e.clientY];
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (!this.pointerDownXY || !this.callbacks.onLandmarkClick) return;
    const [sx, sy] = this.pointerDownXY;
    this.pointerDownXY = null;
    const tapTolerance = this.isMobilePerf ? 11 : 6;
    if (Math.hypot(e.clientX - sx, e.clientY - sy) > tapTolerance) return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), this.camera);

    const targets = [...this.landmarksGroup.children, ...this.terrainWallGroup.children];
    const hits = this.raycaster.intersectObjects(targets, true);
    if (hits.length === 0) return;
    let pt: THREE.Vector3 | null = null;
    for (const hit of hits) {
      let node: THREE.Object3D | null = hit.object;
      let isFromTerrain = false;
      while (node) {
        if (node === this.terrainWallGroup) {
          isFromTerrain = true;
          break;
        }
        node = node.parent;
      }
      if (!isFromTerrain) {
        pt = hit.point;
        break;
      }
      // 迎恩桥建于 terrainWallGroup 内，仅在其桥体范围内响应点击，避免地面误触
      if (Math.hypot(hit.point.x - 960, hit.point.z - 62) <= 18 && hit.point.y >= 0.4) {
        pt = hit.point;
        break;
      }
    }
    if (!pt) return;

    const LOW_LEVEL_LANDMARKS = new Set([
      'lm_yingen_bridge',
      'lm_north_garden',
      'north_enemy_platform',
      'lm_laifoan',
      'lm_shejitan',
      'lm_shanchuantan',
      'lm_yilitan',
    ]);
    const LARGE_COURTYARDS = new Set(['lm_yamen', 'lm_lyufu', 'lm_wenmiao', 'lm_chenghuang']);
    if (pt.y < 1.2) {
      const nearLowLm = CITY_LANDMARKS.some(
        (lm) => LOW_LEVEL_LANDMARKS.has(lm.id) && Math.hypot(pt.x - lm.anchor[0], pt.z - lm.anchor[2]) <= 42,
      );
      if (!nearLowLm) return;
    }

    let bestId: string | null = null;
    let bestNorm = 1.0;
    for (const lm of CITY_LANDMARKS) {
      const radius = lm.id === 'lm_chengjia' ? 108.0 : LARGE_COURTYARDS.has(lm.id) ? 64.0 : 40.0;
      const norm = Math.hypot(pt.x - lm.anchor[0], pt.z - lm.anchor[2]) / radius;
      if (norm <= bestNorm) {
        bestNorm = norm;
        bestId = lm.id;
      }
    }
    if (bestId) {
      this.callbacks.onLandmarkClick(bestId);
    }
  };

  private handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    if (this.gateFramed) this.setCameraPreset('yingxun');
    else if (this.crossFramed) this.setCameraPreset('crossStreet');
    else if (this.planFramed) this.setCameraPreset('streetPlan');
    else if (this.detailFramed) this.setCameraPreset(this.detailFramed);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.composer?.setSize(width, height);
  }

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    cancelAnimationFrame(this.frameId);
    this.callbacks.onContextLost?.();
  };

  private handleContextRestored = (): void => {
    if (this.disposed) return;
    cancelAnimationFrame(this.frameId);
    this.clock.getDelta();
    this.renderer.shadowMap.needsUpdate = true;
    if (this.composer) {
      this.composer.dispose();
      this.composer = null;
      this.bloomPass = null;
    }
    this.callbacks.onContextRestored?.();
    this.animate();
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    this.resizeObserver.disconnect();
    this.cityVisibility.clear();
    this.roofs.clear();
    this.controls.dispose();
    this.composer?.dispose();
    // 保留 sharedDracoLoader 单例与已热身的 Worker 池，供下次秒开复用
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp);

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material?.dispose();
        }
      }
    });
    for (const tex of this.customTextures) {
      tex.dispose();
    }
    this.customTextures = [];
    this.groundWear=undefined;
    this.soil=undefined;
    this.waterMeshes = [];
    this.waterLevelOffset = 0;
    this.targetWaterLevelOffset = 0;
    this.birdInst = null;
    this.birdSpecs = [];
    this.wisteriaPetals = null;
    this.cityWaterMaterial.dispose();
    this.mountainMaterial.dispose();
    this.skyMaterial.dispose();
    this.ktx2Bundle?.dispose();
    this.ktx2Bundle = null;

    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
