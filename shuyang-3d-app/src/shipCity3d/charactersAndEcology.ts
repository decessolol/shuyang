import { MAP_W, MAP_H } from './groundWear';
import * as THREE from 'three';
import { marketGroups } from './marketCrowd';
import { retreatFromRoad } from './streetPlan';
import type { WalkSurface } from './walkSurface';
import { sampleGroundY } from './archAndLandscape';
import {
  enhanceDogGaitMaterial,
  enhanceFowlPeckMaterial,
  enhanceHorseTrotMaterial,
  enhanceLivingNpcMaterial,
  enhanceWalkingGaitMaterial,
} from './shaders';

export type TransformTuple = [number, number, number, number, number]; // [x, y, z, yaw, scale]

export interface CharacterPlacementSpec {
  nodeName: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  scale?: number;
  tint?: string;
}

export interface WaterMoverSpec {
  pathPts: Array<[number, number]>;
  t: number;
  dir: 1 | -1;
  speed: number;
  laneOffset: number;
  phase: number;
  scale: number;
  depthOffset: number;
  wiggleAmp: number;
  wiggleFreq: number;
  fixedWaterY?: number;
}

export interface LandWalkerSpec {
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  t: number;
  dir: 1 | -1;
  speed: number;
  phase: number;
  scale: number;
  travelDist?: number;
}

export interface EcologyAnimationHandle {
  waterY: number;
  fishSpecs: WaterMoverSpec[];
  fishMeshes: THREE.InstancedMesh[];
  duckSpecs: WaterMoverSpec[];
  duckMeshes: THREE.InstancedMesh[];
  dogWalkSpecs: LandWalkerSpec[];
  dogWalkMeshes: THREE.InstancedMesh[];
  dogStateBuf: Float32Array;
  dogStateAttrs: THREE.InstancedBufferAttribute[];
  tmpBuf: Float32Array;
}

const _colTmp = new THREE.Color();

function collectMeshesByPrefix(root: THREE.Object3D, prefix: string): THREE.Mesh[] {
  const out: THREE.Mesh[] = [];
  root.traverse((obj) => {
    if (obj.name === prefix) {
      if (obj instanceof THREE.Mesh) out.push(obj);
      else obj.traverse((ch) => { if (ch instanceof THREE.Mesh) out.push(ch); });
    }
  });
  if (out.length === 0) {
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.name.startsWith(prefix)) out.push(obj);
    });
  }
  return out;
}

function buildStaticInstancedFromSpecs(
  meshes: THREE.Mesh[],
  specs: Array<{ x: number; y: number; z: number; yaw: number; scale: number; tint?: string }>,
  parent: THREE.Group,
  windTimeUniform: { value: number },
  castShadow: boolean,
  isSoftwareGl: boolean,
  animatedSway = true,
): void {
  if (meshes.length === 0 || specs.length === 0) return;
  const count = specs.length;
  const mats = new Float32Array(count * 16);
  for (let i = 0; i < count; i++) {
    const s = specs[i];
    const cy = Math.cos(s.yaw) * s.scale;
    const sy = Math.sin(s.yaw) * s.scale;
    const o = i * 16;
    mats[o] = cy;
    mats[o + 1] = 0;
    mats[o + 2] = -sy;
    mats[o + 3] = 0;
    mats[o + 4] = 0;
    mats[o + 5] = s.scale;
    mats[o + 6] = 0;
    mats[o + 7] = 0;
    mats[o + 8] = sy;
    mats[o + 9] = 0;
    mats[o + 10] = cy;
    mats[o + 11] = 0;
    mats[o + 12] = s.x;
    mats[o + 13] = s.y;
    mats[o + 14] = s.z;
    mats[o + 15] = 1;
  }

  for (const proto of meshes) {
    let mat: THREE.Material | THREE.Material[] = proto.material;
    if (animatedSway && mat instanceof THREE.MeshStandardMaterial) {
      // 必须 clone 隔离共享材质（如 M_Eco_Base），避免农夫呼吸/转头动画污染马车车篷等刚体模型
      const clonedMat = mat.clone();
      proto.geometry.computeBoundingBox();
      enhanceLivingNpcMaterial(clonedMat, windTimeUniform, proto.geometry.boundingBox?.max.y);
      mat = clonedMat;
    }
    const inst = new THREE.InstancedMesh(proto.geometry, mat, count);
    inst.castShadow = castShadow && !isSoftwareGl;
    inst.receiveShadow = !isSoftwareGl;
    inst.frustumCulled = false;
    (inst.instanceMatrix.array as Float32Array).set(mats);
    inst.instanceMatrix.needsUpdate = true;

    let hasTint = false;
    for (let i = 0; i < count; i++) {
      if (specs[i].tint) {
        hasTint = true;
        break;
      }
    }
    if (hasTint) {
      for (let i = 0; i < count; i++) {
        _colTmp.set(specs[i].tint ?? '#ffffff');
        inst.setColorAt(i, _colTmp);
      }
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    }
    inst.userData.__v22SmallProp = true;
    parent.add(inst);
  }
}

/**
 * 构建 N-01 ~ N-14 全套精细古风角色城内分布：
 * 依据迎薰门/四门工地、县衙广场、十字街、文庙厚邱书院、招德寺、来佛庵及南门码头等真实坐标锚点精准布设。
 */
export function mountCharacters1766(
  charScene: THREE.Object3D,
  instances: Record<string, TransformTuple[]>,
  parentGroup: THREE.Group,
  windTimeUniform: { value: number },
  isSoftwareGl: boolean,
  surface?: WalkSurface,
): Array<{ x: number; y: number; z: number; radius: number }> {
  const byRole = new Map<string, Array<{ x: number; y: number; z: number; yaw: number; scale: number; tint?: string }>>();
  const add = (role: string, x: number, y: number, z: number, yaw: number, scale = 1.0, tint?: string) => {
    const arr = byRole.get(role) || [];
    arr.push({ x, y, z, yaw, scale, tint });
    byRole.set(role, arr);
  };
  const faceTo = (fx: number, fz: number, tx: number, tz: number) => Math.atan2(-(tx - fx), -(tz - fz));

  // N-01 倪学洙（1766 知县）：迎薰门修城工地视察 + 县衙正堂前广场巡视 + 学宫礼察
  add('CHAR_N01_nixuezhu', -13.5, 0, 186, faceTo(-13.5, 186, -8, 199), 1.04);
  add('CHAR_N01_nixuezhu', -115, 0, -68, 0.0, 1.04); // 县衙广场前，面朝南 (+Z -> yaw=Math.PI)
  add('CHAR_N01_nixuezhu', -115, 1.45, -96.5, Math.PI, 1.04);
  add('CHAR_N01_nixuezhu', 224, 1.3, 91.5, Math.PI, 1.03);

  // N-02 迎薰门守城门军：四门门洞站岗 + 城内兵房巡查（直接接管全城守军点位，替换为精细绿营兵精模）
  const oldGuards = instances.KIT_npc_guard || [];
  if (oldGuards.length > 0) {
    for (const [gx, gy, gz, gyaw, gsc] of oldGuards) {
      add('CHAR_N02_gate_guard', gx, gy, gz, gyaw + Math.PI, Math.max(1.0, gsc));
    }
  } else {
    const fallbackGuards: Array<[number, number, number, number]> = [
      [-11.8, 0, 207.8, Math.PI],
      [-4.2, 0, 207.8, Math.PI],
      [-11.6, 0, 190.2, 0],
      [-4.4, 0, 190.2, 0],
    ];
    for (const [gx, gy, gz, gyaw] of fallbackGuards) {
      add('CHAR_N02_gate_guard', gx, gy, gz, gyaw, 1.02);
    }
  }
  add('CHAR_N02_gate_guard', -16.2, 0, 202.0, faceTo(-16.2, 202, -8, 202), 1.02);

  // N-03 筑城瓦匠/石匠：1766 乾隆三十一年修筑砖城工地（迎薰门东西侧内墙基、聚奎门、承晖门、宣义门）
  const masonPts: Array<[number, number, number, number]> = [
    [-26, 0, 191, 0.2], [-34, 0, 191.5, -0.3], [12, 0, 191, -0.4], [22, 0, 191.2, 0.25],
    [-18, 0, 185, 1.2], [308, 0, 99, 0.5], [340, 0, 98, -0.4],
    [608, 0, 44, 1.4], [609, 0, 74, 1.7], [-634, 0, 44, -1.5], [-635, 0, 75, -1.4],
    [52, 0, -242, 0.1], [68, 0, -242, -0.2],
  ];
  for (const [mx, my, mz, myaw] of masonPts) {
    add('CHAR_N03_mason', mx, my, mz, myaw, 1.0);
  }

  // N-04 县衙捕快/皂隶：县衙门前广场与十字街盘查巡逻
  const constablePts: Array<[number, number, number, number]> = [
    [-121, 0, -78, Math.PI], [-109, 0, -78, Math.PI],
    [-124, 0, -64, Math.PI - 0.3], [-106, 0, -64, Math.PI + 0.3],
    [-12, 0, 168, Math.PI * 0.5], [-4, 0, 152, -Math.PI * 0.5],
    [-13, 0, 76, 0.8], [-3, 0, 68, -0.9],
    [16, 0, -10, -Math.PI * 0.5],
  ];
  for (const [cx, cy, cz, cyaw] of constablePts) {
    add('CHAR_N04_constable', cx, cy, cz, cyaw, 1.02);
  }

  // N-05 沭河/柴米河船夫：南门迎薰桥下码头、东兴桥码头、来佛庵水泊渡口、柴米河沿线
  const boatmanPts: Array<[number, number, number, number]> = [
    [-18, 0, 226, Math.PI], [-2, 0, 228, Math.PI - 0.3], [14, 0, 224, -2.5],
    [-13, 0, 308, 0.2], [-2, 0, 306, -0.3],
    [682, 0, 20, -1.5], [688, 0, -52, 1.6], [622, 0, -238, 0.1],
    [322, 0, 128, Math.PI], [330, 0, 130, Math.PI - 0.2],
    [-695, 0, 66, 0.4], [-820, 0, 64, -0.2],
  ];
  for (const [bx, by, bz, byaw] of boatmanPts) {
    add('CHAR_N05_boatman', bx, by, bz, byaw, 1.01);
  }

  // N-06 城关货郎/菜农：十字街、迎薰门大街、南关集市及西关集市
  const vendorPts: Array<[number, number, number, number]> = [
    [-13, 0, 132, -Math.PI * 0.5], [-3, 0, 118, Math.PI * 0.5],
    [-14, 0, 82, -1.2], [2, 0, 62, 1.3],
    [32, 0, -14, Math.PI], [86, 0, -8, 0],
    [-11.9, 0, 270, -1.4], [-4.1, 0, 282, 1.2],
    [-780, 0, 56, 0.2], [-860, 0, 68, Math.PI],
  ];
  for (const [vx, vy, vz, vyaw] of vendorPts) {
    add('CHAR_N06_vendor', vx, vy, vz, vyaw, 0.99);
  }

  // N-07 茶肆/客栈店小二：迎薰门茶肆、十字街口、县衙前街与东兴桥头茶棚
  const waiterPts: Array<[number, number, number, number]> = [
    [-15, 0, 174, -Math.PI * 0.5], [-1, 0, 162, Math.PI * 0.5],
    [-15, 0, 96, -Math.PI * 0.5], [1, 0, 44, Math.PI * 0.5],
    [-68, 0, -14, Math.PI], [126, 0, -15, Math.PI],
    [612, 0, 66, -1.2], [680, 0, 42, 1.5],
  ];
  for (const [wx, wy, wz, wyaw] of waiterPts) {
    add('CHAR_N07_waiter', wx, wy, wz, wyaw, 0.98);
  }

  // N-08 城内老郎中：药铺街、善堂、城隍庙西侧与十字街北巷
  const physicianPts: Array<[number, number, number, number]> = [
    [-14, 0, 112, -1.3], [1, 0, 86, 1.4],
    [-76, 0, 128, -0.6], [64, 0, -6, 2.8],
    [182, 0, 48, -1.5], [240, 0, 62, 1.8],
  ];
  for (const [px, py, pz, pyaw] of physicianPts) {
    add('CHAR_N08_physician', px, py, pz, pyaw, 0.98);
  }

  // N-09 招德寺僧人：城隍庙/招德寺、来佛庵、紫阳观与街巷化缘
  const monkAnchors = instances.KIT_npc_monk || [];
  for (let i = 0; i < monkAnchors.length; i++) {
    const [mx, my, mz, myaw, msc] = monkAnchors[i];
    add('CHAR_N09_monk', mx, my, mz, myaw + Math.PI, msc);
  }
  add('CHAR_N09_monk', -12, 0, 138, 1.2, 1.0);
  add('CHAR_N09_monk', 608, 0, -252, 0.4, 1.0);

  // N-10 苏北花农/苗木匠（手捧松树盆景）：十字街花木市集、县衙紫藤侧、西关花木片区
  const gardenerPts: Array<[number, number, number, number]> = [
    [-14, 0, 146, -1.5], [1, 0, 124, 1.4],
    [-132, 0, -70, 1.1], [-102, 0, -65, -1.2],
    [198, 0, -158, 0.4], [220, 0, -158, -0.5],
    [-710, 0, 56, 0.1], [-760, 0, 66, Math.PI],
  ];
  for (const [gx, gy, gz, gyaw] of gardenerPts) {
    add('CHAR_N10_gardener', gx, gy, gz, gyaw, 1.0);
  }

  // N-11 苏北布衣妇人（主妇，多套素雅裙色实例散落街巷与民居门前）
  const womanColors = ['#ffffff', '#e6edf5', '#f2e8df', '#dfe8df', '#e8dff0'];
  const coreShops = (instances.KIT_shop_2story_narrow || []).filter(
    ([x, , z]) => x > -380 && x < 420 && z > -160 && z < 195,
  );
  for (let i = 0; i < coreShops.length && i < 28; i += 2) {
    const [x, , z, syaw] = coreShops[i];
    const [sx,sz] = retreatFromRoad(x,z);
    const fx = sx + Math.sin(syaw) * 5.05;
    const fz = sz + Math.cos(syaw) * 5.05;
    add('CHAR_N11_woman', fx, 0, fz, syaw + Math.PI + ((i % 3) - 1) * 0.3, 0.96, womanColors[i % womanColors.length]);
  }
  const yards = (instances.KIT_courtyard_1jin_std || []).slice(0, 18);
  for (let i = 0; i < yards.length; i++) {
    const [yx, , yz, yyaw] = yards[i];
    add('CHAR_N11_woman', yx + Math.sin(yyaw) * 2.5, 0, yz + Math.cos(yyaw) * 2.5, yyaw, 0.96, womanColors[(i + 2) % womanColors.length]);
  }

  // N-12 苏北年轻姑娘/绣娘：绣坊、商铺门前、城北荷池园林及巷口
  const maidenPts: Array<[number, number, number, number]> = [
    [-13.5, 0, 102, -1.3], [1.5, 0, 92, 1.6],
    [168, 0, -10, 0.5], [186, 0, 12, -1.1],
    [206, 0, -155, -0.3], [216, 0, -154, 0.4],
    [248, 0, -10, Math.PI], [752, 0, -24, 0.8],
  ];
  for (const [mx, my, mz, myaw] of maidenPts) {
    add('CHAR_N12_maiden', mx, my, mz, myaw, 0.96);
  }

  // N-13 厚邱书院童生（15 岁青衿学子）：文庙、厚邱书院、书铺街巷（接管既有文人学子坐标并加密）
  const oldScholars = instances.KIT_npc_scholar || [];
  for (let i = 0; i < oldScholars.length; i++) {
    const [sx, sy, sz, syaw, ssc] = oldScholars[i];
    add('CHAR_N13_student', sx, sy, sz, syaw + Math.PI, Math.min(1.0, ssc));
  }
  const studentPts: Array<[number, number, number, number]> = [
    [220, 0, 82, 0.2], [228, 0, 82, -0.2], [224, 0, 74, Math.PI],
    [278, 0, 82, 0.4], [286, 0, 84, -0.3], [292, 0, 78, 1.2],
  ];
  for (const [sx, sy, sz, syaw] of studentPts) {
    add('CHAR_N13_student', sx, sy, sz, syaw, 0.96);
  }

  // N-14 城关孩童（8 岁幼童，迎薰门内广场、十字街、荷池旁与坊巷空地）
  const childPts: Array<[number, number, number, number]> = [
    [-11, 0, 178, 0.7], [-5, 0, 175, -0.9],
    [-12, 0, 88, 1.2], [-4, 0, 79, -1.1],
    [-108, 0, -68, 0.5], [195, 0, -152, 1.8],
    [232, 0, 68, -0.4], [618, 0, 48, 1.4],
  ];
  for (const [kx, ky, kz, kyaw] of childPts) {
    add('CHAR_N14_child', kx, ky, kz, kyaw, 0.98);
  }

  // 微剧情簇：2~3 人围成 1.25m 直径对视交谈 + 迎薰门1766修城工地 + 县衙门前 + 文庙书院 + 袁公藤赏花
  const chatClusters: Array<{ cx: number; cz: number; roles: string[] }> = [
    { cx: -6.2, cz: 170, roles: ['CHAR_N06_vendor', 'CHAR_N11_woman', 'CHAR_N13_student'] },
    { cx: -10.4, cz: 124, roles: ['CHAR_N07_waiter', 'CHAR_N08_physician'] },
    { cx: -3.5, cz: 62, roles: ['CHAR_N11_woman', 'CHAR_N12_maiden', 'CHAR_N06_vendor'] },
    { cx: 184, cz: 46, roles: ['CHAR_N10_gardener', 'CHAR_N11_woman'] },
    // 迎薰门西侧 1766 知县倪学洙修城工地微剧场
    { cx: -32, cz: 194, roles: ['CHAR_N01_nixuezhu', 'CHAR_N03_mason', 'CHAR_N03_mason'] },
    // 县衙门前捕快与百姓
    { cx: -108, cz: -84, roles: ['CHAR_N04_constable', 'CHAR_N08_physician', 'CHAR_N11_woman'] },
    // 文庙与厚丘书院讲学簇
    { cx: 215, cz: 92, roles: ['CHAR_N13_student', 'CHAR_N13_student', 'CHAR_N08_physician'] },
    // 县署后院袁公藤赏花文人
    { cx: -136, cz: -120, roles: ['CHAR_N13_student', 'CHAR_N08_physician'] },
    // 东关码头与迎恩桥头
    { cx: 316, cz: 112, roles: ['CHAR_N05_boatman', 'CHAR_N06_vendor', 'CHAR_N07_waiter'] },
    { cx: 944, cz: 60, roles: ['CHAR_N06_vendor', 'CHAR_N11_woman'] },
  ];
  for (const cl of chatClusters) {
    const n = cl.roles.length;
    const rad = n === 2 ? 0.62 : 0.72;
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + 0.35;
      const px = cl.cx + Math.cos(ang) * rad;
      const pz = cl.cz + Math.sin(ang) * rad;
      const faceYaw = Math.atan2(px - cl.cx, pz - cl.cz);
      add(cl.roles[i], px, 0, pz, faceYaw, 0.97 + (i % 2) * 0.04);
    }
  }

  // 完整恢复 14 类 1766 精雕历史人物守位（全城核心打卡点与街巷各司其职）
  const shoppers=marketGroups();
  const clusters=Array.from(byRole.values()).flat();
  let added=0;
  for(const p of shoppers) {
    if(clusters.some(q=>(q.x-p.x)**2+(q.z-p.z)**2<.72**2)) continue;
    add(p.role,p.x,0,p.z,p.yaw,p.scale,womanColors[added%womanColors.length]);
    added++;
  }
  parentGroup.userData.marketPeople=added;
  const shadows: Array<{ x: number; y: number; z: number; radius: number }> = [];
  for (const [roleKey, list] of byRole.entries()) {
    for (const item of list) {
      const groundY = (surface?.height(item.x, item.z) ?? sampleGroundY(item.x, item.z)) + .005;
      if (item.y < groundY) item.y = groundY;
    }
    const meshes = collectMeshesByPrefix(charScene, roleKey);
    if (!meshes.length) continue;
    // Stream by camera distance so conversations later in the list are not silently lost.
    buildStaticInstancedFromSpecs(meshes, list, parentGroup, windTimeUniform, false, isSoftwareGl, true);
    for (const { x, y, z, scale } of list) {
      if (y < 0.5) shadows.push({ x, y, z, radius: 0.62 * scale });
    }
  }
  return shadows;
}

/**
 * 构建 7 种水陆动物与农耕生态：
 * 河鱼 (90)、野鸭/白鹅 (28)、中华田园犬 (24 含动态漫步)、猫 (18)、家鸡 (48)、耕地水牛 (6)、劳作农夫 (24)
 */
export function mountWildlife1766(
  ecoScene: THREE.Object3D,
  instances: Record<string, TransformTuple[]>,
  paths: Array<Array<[number, number]>>,
  waterY: number,
  staticParent: THREE.Group,
  animParent: THREE.Group,
  windTimeUniform: { value: number },
  isSoftwareGl: boolean,
  groundWear?: THREE.DataTexture,
): EcologyAnimationHandle {
  // 1. 构建安全建筑足迹网格加速空间查询，防止农夫/水牛/家鸡穿入屋舍
  const houseOccupied: Array<[number, number]> = [];
  for (const [k, arr] of Object.entries(instances)) {
    if (
      k.startsWith('KIT_house_') ||
      k.startsWith('KIT_courtyard_') ||
      k.startsWith('KIT_shop_') ||
      k.startsWith('KIT_rural_') ||
      k.startsWith('KIT_cottage_')
    ) {
      for (const [hx, , hz] of arr) {
        houseOccupied.push([hx, hz]);
      }
    }
  }
  const isClearOfHouses = (px: number, pz: number, minDistSq: number): boolean => {
    // Layout is final by the time ecology is mounted. Include shifted farms,
    // attached sheds and worn footpaths, even after kit arrays were consumed.
    if(groundWear && Math.abs(px)<MAP_W/2-3 && Math.abs(pz)<MAP_H/2-3) {
      const grid=groundWear.image.data as Uint8Array;
      const id=2*((Math.floor(pz)+MAP_H/2)*MAP_W+Math.floor(px)+MAP_W/2);
      for(const k of [0,2,-2,2*MAP_W,-2*MAP_W]) if(grid[id+k+1]>144) return false;
    }
    for (let i = 0; i < houseOccupied.length; i++) {
      const dx = px - houseOccupied[i][0];
      const dz = pz - houseOccupied[i][1];
      if (dx * dx + dz * dz < minDistSq) return false;
    }
    return true;
  };

  // 2. 护城河（path 6 与 path 9）+ 城北荷池环形水道
  const riverPathSouth = paths[6] || [[-650, 210], [-8, 222], [324, 150], [640, 62]];
  const riverPathNorth = paths[9] || [[-520, -108], [60, -255], [588, -162]];
  const lotusPondLoop: Array<[number, number]> = [];
  for (let s = 0; s < 12; s++) {
    const a = (s / 12) * Math.PI * 2;
    lotusPondLoop.push([210 + Math.cos(a) * 32, -168 + Math.sin(a) * 18]);
  }
  lotusPondLoop.push(lotusPondLoop[0]);

  const waterTracks = [riverPathSouth, riverPathNorth, lotusPondLoop];

  // 3. 河鱼（48 条：锦鲤橙红与鲫鱼青灰混游）
  const fishSpecs: WaterMoverSpec[] = [];
  const fishColors: string[] = [];
  for (let i = 0; i < 48; i++) {
    const tIdx = i % 3 === 2 ? 2 : i % 2;
    const pts = waterTracks[tIdx];
    const isPond = tIdx === 2;
    fishSpecs.push({
      pathPts: pts,
      t: (i * 0.137) % 0.96 + 0.02,
      dir: i % 2 === 0 ? 1 : -1,
      speed: isPond ? 1.4 + (i % 4) * 0.35 : 2.1 + (i % 5) * 0.45,
      laneOffset: isPond ? ((i % 5) - 2) * 2.2 : ((i % 7) - 3) * 2.6,
      phase: i * 1.17,
      scale: 0.9 + (i % 4) * 0.18,
      depthOffset: isPond ? -0.02 : -0.22 - (i % 3) * 0.08,
      wiggleAmp: 0.22,
      wiggleFreq: 6.5,
      fixedWaterY: isPond ? 0.26 : undefined,
    });
    fishColors.push(i % 3 === 0 ? '#e87846' : i % 5 === 0 ? '#f0b86e' : '#8ea3a8');
  }

  const fishProtoMeshes = collectMeshesByPrefix(ecoScene, 'ECO_fish');
  const fishMeshes: THREE.InstancedMesh[] = [];
  for (const proto of fishProtoMeshes) {
    const inst = new THREE.InstancedMesh(proto.geometry, proto.material, fishSpecs.length);
    inst.castShadow = false;
    inst.receiveShadow = false;
    inst.frustumCulled = false;
    for (let i = 0; i < fishSpecs.length; i++) {
      _colTmp.set(fishColors[i]);
      inst.setColorAt(i, _colTmp);
    }
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    animParent.add(inst);
    fishMeshes.push(inst);
  }

  // 4. 水禽野鸭/白鹅（24 只，漂浮水面并随水位实时升降）
  const duckSpecs: WaterMoverSpec[] = [];
  const duckColors: string[] = [];
  for (let i = 0; i < 24; i++) {
    const isPond = i % 4 === 0;
    const tIdx = isPond ? 2 : i % 2;
    const pts = waterTracks[tIdx];
    duckSpecs.push({
      pathPts: pts,
      t: (i * 0.19) % 0.94 + 0.03,
      dir: i % 2 === 0 ? 1 : -1,
      speed: 0.75 + (i % 3) * 0.25,
      laneOffset: ((i % 5) - 2) * 2.4,
      phase: i * 1.9,
      scale: isPond ? 1.25 : 0.95,
      depthOffset: isPond ? 0.01 : -0.02,
      wiggleAmp: 0.06,
      wiggleFreq: 2.2,
      fixedWaterY: isPond ? 0.27 : undefined,
    });
    duckColors.push(isPond ? '#f6f2e8' : '#b89f82');
  }

  const duckProtoMeshes = collectMeshesByPrefix(ecoScene, 'ECO_duck');
  const duckMeshes: THREE.InstancedMesh[] = [];
  for (const proto of duckProtoMeshes) {
    const inst = new THREE.InstancedMesh(proto.geometry, proto.material, duckSpecs.length);
    inst.castShadow = false;
    inst.receiveShadow = !isSoftwareGl;
    inst.frustumCulled = false;
    for (let i = 0; i < duckSpecs.length; i++) {
      _colTmp.set(duckColors[i]);
      inst.setColorAt(i, _colTmp);
    }
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    animParent.add(inst);
    duckMeshes.push(inst);
  }

  // 5. 中华田园犬：60% 蜷卧趴地晒太阳（墙根/铺门石阶/茶棚下）+ 40% 沿巷慢走停顿嗅地（四足对角步态，绝不僵尸跳）
  const dogStaticSpecs: Array<{ x: number; y: number; z: number; yaw: number; scale: number; tint?: string }> = [];
  const dogTints = ['#ffffff', '#b88c5c', '#544336', '#e0c69a'];
  const staticDogAnchors: Array<[number, number, number]> = [
    [-14.5, 178, -1.2], [-1.5, 148, 1.4], [-14.2, 92, -1.5], [2.2, 54, 1.7],
    [-108, -74, Math.PI], [188, -14, 0.2], [322, 62, -1.2], [618, 52, -1.5],
  ];
  staticDogAnchors.forEach(([dx, dz, dyaw], idx) => {
    dogStaticSpecs.push({ x: dx, y: 0, z: dz, yaw: dyaw, scale: 0.98, tint: dogTints[idx % dogTints.length] });
  });
  const ruralYards = instances.KIT_rural_adobe_yard || [];
  for (let i = 0; i < ruralYards.length && dogStaticSpecs.length < 16; i += 45) {
    const [rx, , rz, ryaw] = ruralYards[i];
    const px = rx + Math.sin(ryaw) * 4.5;
    const pz = rz + Math.cos(ryaw) * 4.5;
    if (isClearOfHouses(px, pz, 4.0)) {
      dogStaticSpecs.push({ x: px, y: 0, z: pz, yaw: ryaw, scale: 0.95, tint: dogTints[i % dogTints.length] });
    }
  }
  const dogSleepMeshesAll = collectMeshesByPrefix(ecoScene, 'ECO_dog_sleep');
  const dogMeshesAll = collectMeshesByPrefix(ecoScene, 'ECO_dog');
  const staticDogProtos = dogSleepMeshesAll.length > 0 ? dogSleepMeshesAll : dogMeshesAll;
  for (const proto of staticDogProtos) {
    const mat =
      proto.material instanceof THREE.MeshStandardMaterial
        ? proto.material.clone()
        : proto.material;
    if (mat instanceof THREE.MeshStandardMaterial) {
      enhanceDogGaitMaterial(mat, windTimeUniform, false);
    }
    const inst = new THREE.InstancedMesh(proto.geometry, mat, dogStaticSpecs.length);
    inst.castShadow = false;
    inst.receiveShadow = !isSoftwareGl;
    inst.frustumCulled = false;
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const pos = new THREE.Vector3();
    const scl = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < dogStaticSpecs.length; i++) {
      const sp = dogStaticSpecs[i];
      pos.set(sp.x, sampleGroundY(sp.x, sp.z), sp.z);
      q.setFromAxisAngle(up, sp.yaw);
      scl.setScalar(sp.scale);
      m4.compose(pos, q, scl);
      inst.setMatrixAt(i, m4);
      _colTmp.set(sp.tint || '#ffffff');
      inst.setColorAt(i, _colTmp);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    staticParent.add(inst);
  }

  const dogWalkSpecs: LandWalkerSpec[] = [
    { x0: -12.5, z0: 162, x1: -12.5, z1: 118, t: 0.2, dir: 1, speed: 1.15, phase: 0.3, scale: 0.96, travelDist: 0 },
    { x0: -3.0, z0: 82, x1: -3.0, z1: 35, t: 0.6, dir: -1, speed: 1.05, phase: 1.5, scale: 0.94, travelDist: 1.2 },
    { x0: -96, z0: -14, x1: -28, z1: -14, t: 0.4, dir: 1, speed: 1.2, phase: 2.1, scale: 1.0, travelDist: 2.4 },
    { x0: 55, z0: -11, x1: 135, z1: -11, t: 0.7, dir: -1, speed: 1.1, phase: 3.4, scale: 0.95, travelDist: 3.1 },
    { x0: 175, z0: 10, x1: 175, z1: 54, t: 0.1, dir: 1, speed: 1.0, phase: 0.8, scale: 0.98, travelDist: 0.6 },
    { x0: 215, z0: 57, x1: 295, z1: 57, t: 0.5, dir: -1, speed: 1.15, phase: 4.0, scale: 0.92, travelDist: 4.0 },
    { x0: -13, z0: 235, x1: -13, z1: 278, t: 0.3, dir: 1, speed: 1.0, phase: 2.6, scale: 0.95, travelDist: 1.9 },
    { x0: 678, z0: 46, x1: 678, z1: -8, t: 0.8, dir: -1, speed: 1.08, phase: 5.1, scale: 0.97, travelDist: 5.2 },
  ];
  const dogStateBuf = new Float32Array(dogWalkSpecs.length * 4);
  for (let i = 0; i < dogWalkSpecs.length; i++) {
    dogStateBuf[i * 4] = (dogWalkSpecs[i].phase / 6.2831) % 1;
    dogStateBuf[i * 4 + 1] = dogWalkSpecs[i].travelDist || 0;
    dogStateBuf[i * 4 + 2] = dogWalkSpecs[i].speed;
    dogStateBuf[i * 4 + 3] = 0;
  }
  const dogStateAttrs: THREE.InstancedBufferAttribute[] = [];
  const dogWalkMeshes: THREE.InstancedMesh[] = [];
  for (const proto of dogMeshesAll) {
    const clonedGeo = proto.geometry.clone();
    const stateAttr = new THREE.InstancedBufferAttribute(dogStateBuf, 4);
    stateAttr.setUsage(THREE.DynamicDrawUsage);
    clonedGeo.setAttribute('aDogState', stateAttr);
    dogStateAttrs.push(stateAttr);

    const mat =
      proto.material instanceof THREE.MeshStandardMaterial
        ? proto.material.clone()
        : proto.material;
    if (mat instanceof THREE.MeshStandardMaterial) {
      enhanceDogGaitMaterial(mat, windTimeUniform, true);
    }

    const inst = new THREE.InstancedMesh(clonedGeo, mat, dogWalkSpecs.length);
    inst.castShadow = false;
    inst.receiveShadow = !isSoftwareGl;
    inst.frustumCulled = false;
    for (let i = 0; i < dogWalkSpecs.length; i++) {
      _colTmp.set(dogTints[i % dogTints.length]);
      inst.setColorAt(i, _colTmp);
    }
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    animParent.add(inst);
    dogWalkMeshes.push(inst);
  }

  // 6. 屋檐/墙头/巷口猫（18 只）
  const catColors = ['#ffffff', '#f2bd74', '#6d6b68', '#d9985b', '#3a3634'];
  const catSpecs: Array<{ x: number; y: number; z: number; yaw: number; scale: number; tint?: string }> = [
    { x: -14.8, y: 0, z: 182, yaw: 1.4, scale: 1.0, tint: catColors[0] },
    { x: -1.4, y: 0, z: 158, yaw: -1.5, scale: 0.96, tint: catColors[1] },
    { x: -14.8, y: 0, z: 105, yaw: 1.2, scale: 1.0, tint: catColors[2] },
    { x: -1.2, y: 0, z: 68, yaw: -1.3, scale: 0.95, tint: catColors[3] },
    { x: -120, y: 1.45, z: -96, yaw: 3.14, scale: 1.0, tint: catColors[0] }, // 县衙门石阶上趴猫
    { x: 204, y: 0, z: -156, yaw: 0.6, scale: 1.0, tint: catColors[1] },
    { x: 244, y: 0, z: -2, yaw: 3.0, scale: 0.96, tint: catColors[4] },
    { x: 758, y: 0, z: -22, yaw: 2.2, scale: 0.96, tint: catColors[3] },
  ];
  const catMeshes = collectMeshesByPrefix(ecoScene, 'ECO_cat');
  const ecoShops = (instances.KIT_shop_2story_narrow || []).filter(
    ([x, , z]) => x > -380 && x < 420 && z > -160 && z < 195,
  );
  for (let i = 0; i < 10 && i * 7 < ecoShops.length; i++) {
    const [sx, , sz, syaw] = ecoShops[i * 7];
    catSpecs.push({
      x: sx + Math.sin(syaw) * 2.5 + 1.2,
      y: 0,
      z: sz + Math.cos(syaw) * 2.5,
      yaw: syaw + Math.PI,
      scale: 0.95,
      tint: catColors[i % catColors.length],
    });
  }
  buildStaticInstancedFromSpecs(catMeshes, catSpecs, staticParent, windTimeUniform, false, isSoftwareGl, false);

  // 7. 农院散养家鸡（48 只，采用头颈脉冲啄地着色器，绝不僵尸跳）
  const chickenSpecs: Array<{ x: number; y: number; z: number; yaw: number; scale: number; tint?: string }> = [];
  const chickenTints = ['#ffffff', '#fbf7f0', '#f4ede2', '#fcfaf5'];
  const thatchHuts = instances.KIT_rural_thatch_hut || [];
  for (let i = 0; i < thatchHuts.length && chickenSpecs.length < 30; i += 12) {
    const [hx, , hz, hyaw] = thatchHuts[i];
    for (let k = 0; k < 2 && chickenSpecs.length < 30; k++) {
      const ang = hyaw + k * 0.9;
      const cx = hx + Math.sin(ang) * (5.2 + k * 1.4);
      const cz = hz + Math.cos(ang) * (5.2 + k * 1.4);
      if (isClearOfHouses(cx, cz, 3.2)) {
        chickenSpecs.push({
          x: cx,
          y: 0,
          z: cz,
          yaw: (i + k) * 1.3,
          scale: 0.95 + (k % 2) * 0.14,
          tint: chickenTints[(i + k) % chickenTints.length],
        });
      }
    }
  }
  const chickenMeshes = collectMeshesByPrefix(ecoScene, 'ECO_chicken').map((m) => {
    const cloned = m.clone();
    if (cloned.material instanceof THREE.MeshStandardMaterial) {
      const mat = cloned.material.clone();
      enhanceFowlPeckMaterial(mat, windTimeUniform);
      cloned.material = mat;
    }
    return cloned;
  });
  buildStaticInstancedFromSpecs(chickenMeshes, chickenSpecs, staticParent, windTimeUniform, false, isSoftwareGl, false);

  // 7b. 水畔/城北荷池旁大白鹅（10 只 AI 高精实体白鹅，头颈啄食与微摆）
  const gooseSpecs: Array<{ x: number; y: number; z: number; yaw: number; scale: number }> = [
    { x: 184, y: 0.15, z: -156, yaw: 0.9, scale: 1.0 },
    { x: 189, y: 0.15, z: -158, yaw: 1.3, scale: 0.95 },
    { x: 234, y: 0.15, z: -154, yaw: -2.1, scale: 1.02 },
    { x: 238, y: 0.15, z: -158, yaw: -1.7, scale: 0.96 },
    { x: 696, y: 0.15, z: 26, yaw: 0.6, scale: 1.0 },   // 程家花园南池岸旁
    { x: 702, y: 0.15, z: -84, yaw: 2.3, scale: 0.98 },  // 程家内院莲池旁
    { x: -19, y: 0.05, z: 226, yaw: 1.4, scale: 1.0 },   // 南门迎薰桥下浅滩
    { x: -16, y: 0.05, z: 230, yaw: 1.9, scale: 0.94 },
    { x: 325, y: 0.05, z: 129, yaw: -1.2, scale: 1.0 },
    { x: -692, y: 0.05, z: 65, yaw: 0.4, scale: 0.96 },
  ];
  const gooseMeshes = collectMeshesByPrefix(ecoScene, 'ECO_goose').map((m) => {
    const cloned = m.clone();
    if (cloned.material instanceof THREE.MeshStandardMaterial) {
      const mat = cloned.material.clone();
      enhanceFowlPeckMaterial(mat, windTimeUniform);
      cloned.material = mat;
    }
    return cloned;
  });
  buildStaticInstancedFromSpecs(gooseMeshes, gooseSpecs, staticParent, windTimeUniform, false, isSoftwareGl, false);

  // 8. 城外农田劳作农夫（24 人）与耕地水牛（6 头）——仅落于远离城墙河道及屋宇的安全农田区
  const farmerSpecs: Array<{ x: number; y: number; z: number; yaw: number; scale: number }> = [];
  const oxSpecs: Array<{ x: number; y: number; z: number; yaw: number; scale: number }> = [];
  const fieldCandidates: Array<[number, number]> = [
    [-420, 380], [-360, 410], [-280, 440], [180, 390], [260, 420], [340, 450],
    [560, 290], [640, 340], [740, 360], [-560, -280], [-420, -340], [340, -310],
    [460, -340], [620, -360], [-820, -240], [-740, 320], [820, 260], [900, -240],
    [-220, -360], [160, -390], [490, 410], [-640, 420], [720, -320], [-950, 290],
  ];
  for (let i = 0; i < fieldCandidates.length; i++) {
    const [fx, fz] = fieldCandidates[i];
    if (isClearOfHouses(fx, fz, 16.0)) {
      farmerSpecs.push({ x: fx, y: 0, z: fz, yaw: (i * 1.1) % (Math.PI * 2), scale: 1.0 });
      if (i % 4 === 0 && oxSpecs.length < 6 && isClearOfHouses(fx + 3.2, fz + 2.0, 16.0)) {
        oxSpecs.push({ x: fx + 3.2, y: 0, z: fz + 2.0, yaw: (i * 1.1) % (Math.PI * 2), scale: 1.04 });
      }
    }
  }
  const farmerMeshes = collectMeshesByPrefix(ecoScene, 'ECO_farmer_work');
  buildStaticInstancedFromSpecs(farmerMeshes, farmerSpecs, staticParent, windTimeUniform, false, isSoftwareGl, true);

  const oxMeshes = collectMeshesByPrefix(ecoScene, 'ECO_ox');
  buildStaticInstancedFromSpecs(oxMeshes, oxSpecs, staticParent, windTimeUniform, false, isSoftwareGl, false);

  return {
    waterY,
    fishSpecs,
    fishMeshes,
    duckSpecs,
    duckMeshes,
    dogWalkSpecs,
    dogWalkMeshes,
    dogStateBuf,
    dogStateAttrs,
    tmpBuf: new Float32Array(Math.max(fishSpecs.length, duckSpecs.length, dogWalkSpecs.length) * 16),
  };
}

function samplePolyline(
  pts: Array<[number, number]>,
  tNorm: number,
  laneOffset: number,
  dir: 1 | -1,
): [number, number, number] {
  if (pts.length < 2) return [pts[0]?.[0] ?? 0, pts[0]?.[1] ?? 0, 0];
  const segCount = pts.length - 1;
  const f = THREE.MathUtils.clamp(tNorm, 0, 0.9999) * segCount;
  const idx = Math.min(segCount - 1, Math.floor(f));
  const localT = f - idx;
  const [x0, z0] = pts[idx];
  const [x1, z1] = pts[idx + 1];
  const dx = x1 - x0;
  const dz = z1 - z0;
  const len = Math.max(0.001, Math.hypot(dx, dz));
  const nx = -dz / len;
  const nz = dx / len;
  const px = x0 + dx * localT + nx * laneOffset;
  const pz = z0 + dz * localT + nz * laneOffset;
  // glTF 前向为 -Z，故绕 Y 轴朝向 (dx*dir, dz*dir) 为 atan2(-dx*dir, -dz*dir)
  const yaw = Math.atan2(-dx * dir, -dz * dir);
  return [px, pz, yaw];
}

export function stepWildlifeAnimations(
  handle: EcologyAnimationHandle | null,
  dt: number,
  elapsed: number,
  waterLevelOffset: number,
): void {
  if (!handle) return;
  const buf = handle.tmpBuf;

  const updateWaterGroup = (specs: WaterMoverSpec[], meshes: THREE.InstancedMesh[]) => {
    if (specs.length === 0 || meshes.length === 0) return;
    for (let i = 0; i < specs.length; i++) {
      const sp = specs[i];
      sp.t += (sp.speed * dt * sp.dir) / 420;
      if (sp.t > 0.97) {
        sp.t = 0.97;
        sp.dir = -1;
      } else if (sp.t < 0.03) {
        sp.t = 0.03;
        sp.dir = 1;
      }
      const [px, pz, baseYaw] = samplePolyline(sp.pathPts, sp.t, sp.laneOffset, sp.dir);
      const yaw = baseYaw + Math.sin(elapsed * sp.wiggleFreq + sp.phase) * sp.wiggleAmp;
      const baseWater = sp.fixedWaterY !== undefined ? sp.fixedWaterY : handle.waterY + waterLevelOffset;
      const py = baseWater + sp.depthOffset + Math.sin(elapsed * 2.1 + sp.phase) * 0.025;
      const sc = sp.scale;
      const cy = Math.cos(yaw) * sc;
      const sy = Math.sin(yaw) * sc;
      const o = i * 16;
      buf[o] = cy; buf[o + 1] = 0; buf[o + 2] = -sy; buf[o + 3] = 0;
      buf[o + 4] = 0; buf[o + 5] = sc; buf[o + 6] = 0; buf[o + 7] = 0;
      buf[o + 8] = sy; buf[o + 9] = 0; buf[o + 10] = cy; buf[o + 11] = 0;
      buf[o + 12] = px; buf[o + 13] = py; buf[o + 14] = pz; buf[o + 15] = 1;
    }
    const slice = buf.subarray(0, specs.length * 16);
    for (const m of meshes) {
      (m.instanceMatrix.array as Float32Array).set(slice);
      m.instanceMatrix.needsUpdate = true;
    }
  };

  updateWaterGroup(handle.fishSpecs, handle.fishMeshes);
  updateWaterGroup(handle.duckSpecs, handle.duckMeshes);

  if (handle.dogWalkSpecs.length > 0 && handle.dogWalkMeshes.length > 0) {
    const specs = handle.dogWalkSpecs;
    const stateBuf = handle.dogStateBuf;
    for (let i = 0; i < specs.length; i++) {
      const d = specs[i];
      const len = Math.max(1, Math.hypot(d.x1 - d.x0, d.z1 - d.z0));
      // 慢走 6s -> 停顿 3.5s 低头嗅地 -> 继续慢走，完全由着色器做四足对角交替步态与低头嗅地，绝不整体上下僵尸跳
      const cycle = (elapsed + d.phase * 2.1) % 9.5;
      const isPaused = cycle > 6.0;
      const effSpeed = isPaused ? 0.0 : d.speed;
      const stepDist = effSpeed * dt;
      d.travelDist = (d.travelDist || 0) + stepDist;
      d.t += (stepDist * d.dir) / len;
      if (d.t > 0.98) {
        d.t = 0.98;
        d.dir = -1;
      } else if (d.t < 0.02) {
        d.t = 0.02;
        d.dir = 1;
      }
      const px = d.x0 + (d.x1 - d.x0) * d.t;
      const pz = d.z0 + (d.z1 - d.z0) * d.t;
      const dx = (d.x1 - d.x0) * d.dir;
      const dz = (d.z1 - d.z0) * d.dir;
      const yaw = Math.atan2(-dx, -dz);
      const sc = d.scale;
      const cy = Math.cos(yaw) * sc;
      const sy = Math.sin(yaw) * sc;
      const o = i * 16;
      buf[o] = cy; buf[o + 1] = 0; buf[o + 2] = -sy; buf[o + 3] = 0;
      buf[o + 4] = 0; buf[o + 5] = sc; buf[o + 6] = 0; buf[o + 7] = 0;
      buf[o + 8] = sy; buf[o + 9] = 0; buf[o + 10] = cy; buf[o + 11] = 0;
      const py = sampleGroundY(px, pz);
      buf[o + 12] = px; buf[o + 13] = py; buf[o + 14] = pz; buf[o + 15] = 1;

      stateBuf[i * 4 + 1] = d.travelDist;
      stateBuf[i * 4 + 2] = effSpeed;
    }
    const slice = buf.subarray(0, specs.length * 16);
    for (const m of handle.dogWalkMeshes) {
      (m.instanceMatrix.array as Float32Array).set(slice);
      m.instanceMatrix.needsUpdate = true;
    }
    for (const sa of handle.dogStateAttrs) sa.needsUpdate = true;
  }
}

export interface UpgradedWalkerGroup {
  slot: number;
  stride: number;
  selected: Int32Array;
  scores: Float32Array;
  chosen: Int32Array;
  count: number;
  meshes: THREE.InstancedMesh[];
  buf: Float32Array;
  phaseBuf: Float32Array;
  ampBuf: Float32Array;
  grade?: THREE.InstancedBufferAttribute;
  phaseAttrs: THREE.InstancedBufferAttribute[];
  ampAttrs: THREE.InstancedBufferAttribute[];
}

/**
 * 用妇人、货郎与童生的精细角色替换街心柱状低模行人，
 * 并注入独立克隆几何与 GPU 解剖学步态摆腿摆臂属性。
 */
export function buildUpgradedWalkingPeople(
  charScene: THREE.Object3D,
  totalCount: number,
  livingGroup: THREE.Group,
  oldMeshes: THREE.InstancedMesh[],
  _windTimeUniform: { value: number },
  isSoftwareGl: boolean,
  capacity = 54,
): UpgradedWalkerGroup[] {
  const activeWalkCount = Math.min(totalCount, capacity);
  if (activeWalkCount <= 0) return [];
  const roleKeys = [
    'CHAR_N11_woman',
    'CHAR_N06_vendor',
    'CHAR_N13_student',
    'CHAR_N12_maiden',
    'CHAR_N07_waiter',
    'CHAR_N10_gardener',
  ];
  const stride = roleKeys.length;
  const groups: UpgradedWalkerGroup[] = [];

  for (let slot = 0; slot < stride; slot++) {
    let slotCount = 0;
    for (let i = slot; i < activeWalkCount; i += stride) slotCount++;
    if (slotCount === 0) continue;

    const protos = collectMeshesByPrefix(charScene, roleKeys[slot]);
    if (protos.length === 0) continue;
    const phaseBuf = new Float32Array(slotCount);
    const ampBuf = new Float32Array(slotCount).fill(1.0);
    const grade = new THREE.InstancedBufferAttribute(new Float32Array(slotCount*2), 2);
    grade.setUsage(THREE.DynamicDrawUsage);
    const phaseAttrs: THREE.InstancedBufferAttribute[] = [];
    const ampAttrs: THREE.InstancedBufferAttribute[] = [];
    const meshes: THREE.InstancedMesh[] = [];

    for (const proto of protos) {
      const clonedGeo = proto.geometry.clone();
      const phaseAttr = new THREE.InstancedBufferAttribute(phaseBuf, 1);
      phaseAttr.setUsage(THREE.DynamicDrawUsage);
      const ampAttr = new THREE.InstancedBufferAttribute(ampBuf, 1);
      ampAttr.setUsage(THREE.DynamicDrawUsage);
      clonedGeo.setAttribute('aWalkPhase', phaseAttr);
      clonedGeo.setAttribute('aWalkAmp', ampAttr);
      clonedGeo.setAttribute('aWalkGrade', grade);
      phaseAttrs.push(phaseAttr);
      ampAttrs.push(ampAttr);

      const mat =
        proto.material instanceof THREE.MeshStandardMaterial
          ? proto.material.clone()
          : proto.material;
      if (mat instanceof THREE.MeshStandardMaterial) {
        clonedGeo.computeBoundingBox();
        enhanceWalkingGaitMaterial(mat, _windTimeUniform, clonedGeo.boundingBox?.max.y);
      }

      const inst = new THREE.InstancedMesh(clonedGeo, mat, slotCount);
      inst.castShadow = false;
      inst.receiveShadow = !isSoftwareGl;
      inst.frustumCulled = false;
      livingGroup.add(inst);
      meshes.push(inst);
    }
    groups.push({
      slot,
      stride,
      selected: new Int32Array(slotCount).fill(-1),
      scores: new Float32Array(slotCount),
      chosen: new Int32Array(slotCount),
      count: slotCount,
      meshes,
      buf: new Float32Array(slotCount * 16),
      phaseBuf,
      ampBuf,
      grade,
      phaseAttrs,
      ampAttrs,
    });
  }

  if (groups.length > 0) {
    for (const old of oldMeshes) {
      old.visible = false;
      livingGroup.remove(old);
    }
  }
  return groups;
}

/** 将 stepGroup 计算出的全部行人矩阵（原前向 +Z）翻转 π 对齐精模前向 -Z，保持角色、步态相位与驻足振幅一致 */
export function syncUpgradedWalkingPeople(
  groups: UpgradedWalkerGroup[],
  allMatrices: Float32Array,
  walkPhases: Float32Array,
  walkAmps: Float32Array,
  totalCount: number,
  camera: THREE.Vector3,
  onFootprint?: (x:number, y:number, z:number, yaw:number, width:number, length:number) => void,
  surface?: WalkSurface,
): void {
  for (const g of groups) {
    // Rank only within a role. A slight preference for the previous selection
    // prevents two walkers at the same distance from flickering back and forth.
    g.scores.fill(Infinity);
    g.chosen.fill(-1);
    for (let i = g.slot; i < totalCount; i += g.stride) {
      const offset = i * 16;
      if (allMatrices[offset + 15] !== 1) continue;
      const dx = allMatrices[offset + 12] - camera.x;
      const dz = allMatrices[offset + 14] - camera.z;
      const score = (dx*dx + dz*dz) * (g.selected.includes(i) ? .78 : 1);
      if (score >= g.scores[g.count - 1]) continue;
      let k = g.count - 1;
      while (k > 0 && g.scores[k - 1] > score) {
        g.scores[k] = g.scores[k - 1];
        g.chosen[k] = g.chosen[k - 1];
        k--;
      }
      g.chosen[k] = i;
      g.scores[k] = score;
    }
    g.selected.set(g.chosen);
    let dst = 0;
    for (const i of g.selected) {
      if (i < 0) break;
      const s = i * 16;
      const d = dst * 16;
      g.buf[d] = -allMatrices[s];
      g.buf[d + 1] = allMatrices[s + 1];
      g.buf[d + 2] = -allMatrices[s + 2];
      g.buf[d + 3] = 0;
      g.buf[d + 4] = -allMatrices[s + 4];
      g.buf[d + 5] = allMatrices[s + 5];
      g.buf[d + 6] = -allMatrices[s + 6];
      g.buf[d + 7] = 0;
      g.buf[d + 8] = -allMatrices[s + 8];
      g.buf[d + 9] = allMatrices[s + 9];
      g.buf[d + 10] = -allMatrices[s + 10];
      g.buf[d + 11] = 0;
      g.buf[d + 12] = allMatrices[s + 12];
      g.buf[d + 13] = allMatrices[s + 13];
      g.buf[d + 14] = allMatrices[s + 14];
      g.buf[d + 15] = 1;
      if (g.grade && surface) {
        const grade = surface.footing(g.buf[d+12],g.buf[d+14],g.buf[d+8],g.buf[d+10]);
        g.grade.setXY(dst,grade.dx,grade.dz);
        g.buf[d+13] = grade.y;
      }
      if (onFootprint) {
        const scale = g.buf[d+5];
        onFootprint(g.buf[d+12], g.buf[d+13], g.buf[d+14],
          Math.atan2(allMatrices[s+8], allMatrices[s+10]), scale*.93, scale*1.14);
      }
      g.phaseBuf[dst] = walkPhases[i] ?? 0;
      g.ampBuf[dst] = walkAmps[i] ?? 1.0;
      dst++;
    }
    for (const m of g.meshes) {
      m.count = dst;
      (m.instanceMatrix.array as Float32Array).set(g.buf);
      m.instanceMatrix.needsUpdate = true;
    }
    for (const pa of g.phaseAttrs) pa.needsUpdate = true;
    if (g.grade) g.grade.needsUpdate = true;
    for (const aa of g.ampAttrs) aa.needsUpdate = true;
  }
}

export interface ArticulatedCartRig {
  count: number;
  horseMeshes: THREE.InstancedMesh[];
  bodyMeshes: THREE.InstancedMesh[];
  wheelMeshes: THREE.InstancedMesh[];
  horseBuf: Float32Array;
  bodyBuf: Float32Array;
  wheelBuf: Float32Array;
  phaseBuf: Float32Array;
  ampBuf: Float32Array;
  phaseAttrs: THREE.InstancedBufferAttribute[];
  ampAttrs: THREE.InstancedBufferAttribute[];
}

/**
 * 构建 3 段机械铰接马车（AI 精模挽马 GPU 四蹄快步 + 车辕车身 + 16 辐条实时滚动双轮），
 * 并替换原 KIT_cart_horse 僵硬单体网格。
 */
export function buildArticulatedCarts(
  ecoScene: THREE.Object3D,
  count: number,
  livingGroup: THREE.Group,
  oldCartMeshes: THREE.InstancedMesh[],
  isSoftwareGl: boolean,
): ArticulatedCartRig | null {
  if (count <= 0) return null;
  const hProtos = collectMeshesByPrefix(ecoScene, 'CART_horse');
  const bProtos = collectMeshesByPrefix(ecoScene, 'CART_body');
  const wProtos = collectMeshesByPrefix(ecoScene, 'CART_wheels');
  if (hProtos.length === 0 || bProtos.length === 0 || wProtos.length === 0) {
    return null;
  }

  const phaseBuf = new Float32Array(count);
  const ampBuf = new Float32Array(count).fill(1.0);
  const phaseAttrs: THREE.InstancedBufferAttribute[] = [];
  const ampAttrs: THREE.InstancedBufferAttribute[] = [];

  const horseMeshes: THREE.InstancedMesh[] = [];
  for (const proto of hProtos) {
    const geo = proto.geometry.clone();
    const pAttr = new THREE.InstancedBufferAttribute(phaseBuf, 1);
    pAttr.setUsage(THREE.DynamicDrawUsage);
    const aAttr = new THREE.InstancedBufferAttribute(ampBuf, 1);
    aAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aWalkPhase', pAttr);
    geo.setAttribute('aWalkAmp', aAttr);
    phaseAttrs.push(pAttr);
    ampAttrs.push(aAttr);

    const mat =
      proto.material instanceof THREE.MeshStandardMaterial
        ? proto.material.clone()
        : proto.material;
    if (mat instanceof THREE.MeshStandardMaterial) {
      enhanceHorseTrotMaterial(mat);
    }
    const inst = new THREE.InstancedMesh(geo, mat, count);
    inst.castShadow = false;
    inst.receiveShadow = !isSoftwareGl;
    inst.frustumCulled = false;
    livingGroup.add(inst);
    horseMeshes.push(inst);
  }

  const makeSimplePart = (protos: THREE.Mesh[], castSh: boolean): THREE.InstancedMesh[] =>
    protos.map((proto) => {
      const mat =
        proto.material instanceof THREE.MeshStandardMaterial
          ? proto.material.clone()
          : proto.material;
      const inst = new THREE.InstancedMesh(proto.geometry, mat, count);
      inst.castShadow = castSh && !isSoftwareGl;
      inst.receiveShadow = !isSoftwareGl;
      inst.frustumCulled = false;
      livingGroup.add(inst);
      return inst;
    });

  const bodyMeshes = makeSimplePart(bProtos, true);
  const wheelMeshes = makeSimplePart(wProtos, false);

  for (const old of oldCartMeshes) {
    old.visible = false;
    livingGroup.remove(old);
  }

  return {
    count,
    horseMeshes,
    bodyMeshes,
    wheelMeshes,
    horseBuf: new Float32Array(count * 16),
    bodyBuf: new Float32Array(count * 16),
    wheelBuf: new Float32Array(count * 16),
    phaseBuf,
    ampBuf,
    phaseAttrs,
    ampAttrs,
  };
}

export function flushArticulatedCarts(rig: ArticulatedCartRig): void {
  for (const m of rig.horseMeshes) {
    (m.instanceMatrix.array as Float32Array).set(rig.horseBuf);
    m.instanceMatrix.needsUpdate = true;
  }
  for (const m of rig.bodyMeshes) {
    (m.instanceMatrix.array as Float32Array).set(rig.bodyBuf);
    m.instanceMatrix.needsUpdate = true;
  }
  for (const m of rig.wheelMeshes) {
    (m.instanceMatrix.array as Float32Array).set(rig.wheelBuf);
    m.instanceMatrix.needsUpdate = true;
  }
  for (const pa of rig.phaseAttrs) pa.needsUpdate = true;
  for (const aa of rig.ampAttrs) aa.needsUpdate = true;
}
