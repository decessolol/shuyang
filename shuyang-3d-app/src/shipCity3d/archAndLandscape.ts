import * as THREE from 'three';
import { buildStreetMarket, type ShopFront } from './streetMarket';
import { marketZ, retreatFromRoad, type Plot, type StreetPlan } from './streetPlan';
import { loosenHamlets, linkFarmsteads, homesteadSites } from './hamlets';
import { dressYards } from './yardDetails';
import { releaseExclusions, imprintYards, MAP_H, MAP_W } from './groundWear';
import { HouseFabric, fabricFor } from './houseFabric';
import { carpentry, strawFringe } from './carpentry';
import { marketRoof, removeOldCoping } from './marketRoofs';
import { mountCourts, roofTemplates, roofVolumes } from './roofscape';
import type { CityVisibility } from './cityVisibility';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  attachV22InstancedAttributes,
  attachV22VertexAttributes,
  enhanceV22BatchArchMaterial,
  type V22ArchShaderUniforms,
  type V22BuildingVariationAttr,
} from './v22ArchShader';
import type { CityChunkHandle } from './v22LodStreaming';

export interface BridgeSpanSpec {
  cx: number;
  cz: number;
  yaw: number;
  length: number;
  width: number;
  archRise: number;
}

export type TransformTuple = [number, number, number, number, number];

export interface VariantBuckets {
  keptTransforms: TransformTuple[];
  variantTransforms: Map<string, TransformTuple[]>;
}

const _colTmp = new THREE.Color();

function hash01(x: number, z: number, salt = 0): number {
  const v = Math.sin(x * 12.9898 + z * 78.233 + salt * 37.719) * 43758.5453;
  return v - Math.floor(v);
}

// The low floodplain south of the Cheng estate contains overlapping water and
// terrain surfaces. Use the base geometry (not the animated flood level) to
// reject unsupported generic scenery. Authored landmarks never enter this pass.
export function dryEastBank(
  terrain: THREE.Group,
  input: Record<string, TransformTuple[]>,
): Record<string, TransformTuple[]> {
  const surfaces: THREE.Mesh[] = [];
  terrain.updateWorldMatrix(true, true);
  terrain.traverse(obj => {
    if (obj instanceof THREE.Mesh && ['TW_earth', 'TW_water', 'TW_shangsi_earth', 'TW_city_ground',
      'TW_bridges_refined', 'TW_road_stone', 'TW_road_dirt', 'TW_road_cobble'].includes(obj.name)) surfaces.push(obj);
  });
  const wet = surfaces.filter(mesh => mesh.name === 'TW_water');
  const land = surfaces.filter(mesh => mesh.name === 'TW_earth' || mesh.name === 'TW_shangsi_earth');
  const raised = surfaces.filter(mesh => !wet.includes(mesh) && !land.includes(mesh));
  if (!wet.length) return input;
  const ray = new THREE.Raycaster();
  ray.ray.direction.set(0, -1, 0);
  const result = { ...input };
  for (const [key, sites] of Object.entries(input)) {
    if (!/^KIT_(shop_|house_|warehouse|courtyard_|rural_|cottage_|lantern|tree_|stall_|wheelbarrow|props_)/.test(key)) continue;
    result[key] = sites.filter(([x, , z]) => {
      if (x < 650 || x > 870 || z < 66 || z > 205) return true;
      ray.ray.origin.set(x, 15, z);
      const water = ray.intersectObjects(wet, false)[0];
      if (!water) return true;
      const earth = ray.intersectObjects(land, false)[0];
      if (earth && earth.distance <= water.distance) return true;
      const deck = ray.intersectObjects(raised, false)[0];
      return !!deck && deck.distance <= water.distance;
    });
  }
  return result;
}

/**
 * 统一精确地表/路面/拱桥高程查询函数：
 * 根治“人物/动物/摊位脚踝或半身陷入石板路与桥坡”的问题。
 */
export function sampleGroundY(x: number, z: number, bridges?: BridgeSpanSpec[]): number {
  // 1. 若落于 5 座石拱桥范围内，精确按抛物线拱高抬升
  if (bridges && bridges.length > 0) {
    for (const b of bridges) {
      const dx = x - b.cx;
      const dz = z - b.cz;
      const cosY = Math.cos(b.yaw);
      const sinY = Math.sin(b.yaw);
      const along = dx * sinY + dz * cosY;
      const across = Math.abs(dx * cosY - dz * sinY);
      const halfL = b.length * 0.5;
      if (Math.abs(along) <= halfL && across <= b.width * 0.58) {
        const u = (along + halfL) / Math.max(0.1, b.length);
        return 0.14 + Math.sin(u * Math.PI) * b.archRise;
      }
    }
  }
  // 主街与北侧县署前的支路分别取高，避免把支路误认为东西大街。
  const onSouthNorthAxis = z > -18 && z < 218 && Math.abs(x + 8) < 6.4;
  const onEastWestAxis = x > -660 && x < 630 && Math.abs(z - marketZ(x)) < 6.4;
  const onEastSuburbAxis = x > 620 && x < 1040 && Math.abs(z - 59) < 10.5;
  if (onSouthNorthAxis || onEastWestAxis || onEastSuburbAxis) {
    return 0.16;
  }
  // 3. 城内里巷石板/青砖路与关厢路面 +0.11m，其余地表 +0.04m
  if (x > -680 && x < 650 && z > -245 && z < 235) {
    return 0.11;
  }
  return 0.04;
}

/**
 * 单 DrawCall 软边径向接触阴影贴片系统（0.01 MB 显存，几乎零 GPU 开销）：
 * 在关闭小人物/动物/摊位实时阴影投射后，为脚底提供真实接地暗影，彻底消除“飘在地上”的割裂感。
 */
export function mountContactShadows(
  spots: Array<{ x: number; y: number; z: number; radius: number }>,
  parentGroup: THREE.Group,
  customTextures: THREE.Texture[],
): THREE.InstancedMesh | null {
  if (spots.length === 0) return null;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    grad.addColorStop(0, 'rgba(18, 16, 13, 0.56)');
    grad.addColorStop(0.55, 'rgba(20, 18, 14, 0.28)');
    grad.addColorStop(1, 'rgba(20, 18, 14, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  customTextures.push(tex);

  const geo = new THREE.PlaneGeometry(1, 1);
  geo.rotateX(-Math.PI * 0.5);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const inst = new THREE.InstancedMesh(geo, mat, spots.length);
  inst.renderOrder = 1;
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  for (let i = 0; i < spots.length; i++) {
    const s = spots[i];
    pos.set(s.x, s.y + 0.025, s.z);
    scl.set(s.radius * 2, 1, s.radius * 2);
    m4.compose(pos, q, scl);
    inst.setMatrixAt(i, m4);
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.computeBoundingSphere();
  inst.frustumCulled = true;
  parentGroup.add(inst);
  return inst;
}

/**
 * 路—桥—屋几何清洗：
 * 1. 剔除落入 5 座桥梁两端引坡缓冲区（12.5m）内的压桥建筑；
 * 2. 依据两条主街中心线退让住宅、商铺和院落。
 */
export function sanitizeBuildingPlacements(
  kitKey: string,
  transforms: TransformTuple[],
  bridges: BridgeSpanSpec[],
): TransformTuple[] {
  const bridgeEnds: Array<[number, number]> = [];
  for (const b of bridges) {
    const half = b.length * 0.5;
    const dx = Math.sin(b.yaw);
    const dz = Math.cos(b.yaw);
    bridgeEnds.push([b.cx + dx * (half + 2.5), b.cz + dz * (half + 2.5)]);
    bridgeEnds.push([b.cx - dx * (half + 2.5), b.cz - dz * (half + 2.5)]);
    bridgeEnds.push([b.cx, b.cz]);
  }

  const out: TransformTuple[] = [];
  for (let i = 0; i < transforms.length; i++) {
    let [x, y, z, yaw, sc] = transforms[i];
    let nearBridge = false;
    for (let k = 0; k < bridgeEnds.length; k++) {
      const d = Math.hypot(x - bridgeEnds[k][0], z - bridgeEnds[k][1]);
      if (d < 12.0) {
        nearBridge = true;
        break;
      }
    }
    if (nearBridge) continue;

    [x,z] = retreatFromRoad(x,z);
    // Keep the shorter street in front of the county offices open as well.
    if (x > -340 && x < 185 && Math.abs(z + 12) < 5.8 && !kitKey.startsWith('KIT_shop_')) {
      z += z >= -12 ? 1.3 : -1.3;
    }

    out.push([x, y, z, yaw, sc]);
  }
  return out;
}

const VARIANT_POOLS: Record<string, string[]> = {
  KIT_shop_2story_narrow: [
    'VAR_shop_2story_narrow',
    'VAR_shop_brick_corner',
    'VAR_shop_hip_tall',
    'VAR_shop_gallery_stilt',
  ],
  KIT_house_single_row: [
    'VAR_house_brick_simple',
    'VAR_house_brick_wing',
    'VAR_house_brick_2story',
    'VAR_house_brick_lean',
    'VAR_house_brick_long',
    'VAR_house_brick_step',
    'VAR_house_plaster_gable',
    'VAR_house_plaster_matou',
  ],
  KIT_cottage_suburb: [
    'VAR_house_brick_simple',
    'VAR_house_brick_lean',
    'VAR_house_plaster_gable',
    'VAR_rural_tile_barn',
  ],
  KIT_courtyard_1jin_std: ['VAR_yard_brick_gate', 'VAR_yard_u_shape', 'VAR_house_brick_step'],
  KIT_courtyard_1jin_l: ['VAR_yard_brick_gate', 'VAR_house_brick_wing'],
  KIT_courtyard_2jin: ['VAR_yard_grand_2courtyard', 'VAR_yard_u_shape'],
  KIT_courtyard_3jin: ['VAR_yard_grand_2courtyard', 'VAR_yard_u_shape'],
  KIT_warehouse_pier: ['VAR_shop_gallery_stilt', 'VAR_house_brick_long', 'VAR_rural_tile_barn'],
  KIT_rural_adobe_yard: ['VAR_rural_adobe_yard', 'VAR_rural_tile_barn'],
  KIT_rural_thatch_hut: ['VAR_rural_thatch_hut', 'VAR_rural_adobe_yard'],
};

/**
 * 将房屋实例 100% 切换至新版 18 套 1766 清乾隆苏北写实建筑造型，彻底淘汰旧盒子民居。
 */
export function partitionBuildingVariants(
  kitKey: string,
  transforms: TransformTuple[],
): VariantBuckets {
  const pool = VARIANT_POOLS[kitKey];
  const keptTransforms: TransformTuple[] = [];
  const variantTransforms = new Map<string, TransformTuple[]>();

  if (!pool || pool.length === 0) {
    return { keptTransforms: transforms, variantTransforms };
  }

  for (let i = 0; i < transforms.length; i++) {
    const tr = transforms[i];
    const h = hash01(tr[0], tr[2], 1);
    const idx = Math.min(pool.length - 1, Math.floor(h * pool.length));
    const vKey = pool[idx];
    const arr = variantTransforms.get(vKey);
    if (arr) arr.push(tr);
    else variantTransforms.set(vKey, [tr]);
  }
  return { keptTransforms, variantTransforms };
}

function collectMeshes(root: THREE.Object3D, name: string): THREE.Mesh[] {
  const out: THREE.Mesh[] = [];
  root.traverse((obj) => {
    if (obj.name === name) {
      if (obj instanceof THREE.Mesh) out.push(obj);
      else obj.traverse((c) => { if (c instanceof THREE.Mesh) out.push(c); });
    }
  });
  if (out.length === 0) {
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.name.startsWith(name)) out.push(obj);
    });
  }
  return out;
}

interface NormalizedProto {
  geo: THREE.BufferGeometry;
  ao: Float32Array;
  mat: THREE.Material;
  matKey: string;
  role: 0 | 1 | 2 | 3 | 4;
  isRoof: boolean;
  isWall: boolean;
  isWindow: boolean;
}

function normalizeProtoGeometry(rawGeo: THREE.BufferGeometry): { geo: THREE.BufferGeometry; ao: Float32Array } {
  const geo = rawGeo.clone();
  const pos = geo.getAttribute('position');
  const vCount = pos ? pos.count : 0;

  if (!geo.getAttribute('normal')) {
    geo.computeVertexNormals();
  }
  if (!geo.getAttribute('uv')) {
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(vCount * 2), 2));
  }
  if (!geo.index) {
    const idx = new Uint32Array(vCount);
    for (let i = 0; i < vCount; i++) idx[i] = i;
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
  } else if (!(geo.index.array instanceof Uint32Array)) {
    geo.setIndex(new THREE.BufferAttribute(new Uint32Array(geo.index.array), 1));
  }

  const ao = new Float32Array(vCount);
  const colAttr = geo.getAttribute('color');
  if (colAttr) {
    for (let i = 0; i < vCount; i++) {
      const l = (colAttr.getX(i) + colAttr.getY(i) + colAttr.getZ(i)) / 3.0;
      ao[i] = Math.min(1.0, Math.max(0.72, l * 1.35));
    }
  } else {
    ao.fill(0.95);
  }

  // 严格只保留 position / normal / uv，确保跨变体 mergeGeometries 100% 属性对齐
  for (const attrName of Object.keys(geo.attributes)) {
    if (attrName !== 'position' && attrName !== 'normal' && attrName !== 'uv') {
      geo.deleteAttribute(attrName);
    }
  }
  return { geo, ao };
}

/** Near and distant representations share lot ownership and orientation. */
export function mountArchVariants1766(
  variantScene: THREE.Object3D,
  variantBuckets: Map<string, TransformTuple[]>,
  parentGroup: THREE.Group,
  isSoftwareGl: boolean,
  registerHook?: (mat: THREE.Material) => void,
  v22Uniforms?: V22ArchShaderUniforms,
  castNearShadows = false,
  visibility?: CityVisibility,
  textures?: THREE.Texture[],
  plan?: StreetPlan,
  extraTrees?: TransformTuple[],
  groundWear?: THREE.DataTexture,
  grove?: Parameters<typeof dressYards>[4],
): CityChunkHandle[] {
  const propChimneys: TransformTuple[] = [];
  const propRacks: TransformTuple[] = [];
  const propVats: TransformTuple[] = [];
  const propHaystacks: TransformTuple[] = [];
  const propIvies: TransformTuple[] = [];
  const propWallGrass: TransformTuple[] = [];

  const CHUNK_W = 84;
  const CHUNK_D = 76;
  type BatchChunkBucket = {
    cxSum: number;
    czSum: number;
    count: number;
    houses: {
      finish: V22BuildingVariationAttr['surfaceRole'];
      protos: NormalizedProto[];
      transform: THREE.Matrix4;
      wallColor: [number, number, number];
      roofColor: [number, number, number];
      weathering: number;
      variationSeed: number;
    }[];
    lod2Indices: number[];
  };
  const chunkBuckets = new Map<string, BatchChunkBucket>();
  const lod2WallMatrices: number[] = [];
  const lod2WallAttrs: V22BuildingVariationAttr[] = [];
  const lod2RoofAttrs: V22BuildingVariationAttr[] = [];
  const matPool = new Map<string, THREE.Material>();
  const lots: Plot[] = [];
  const fabricMat=new THREE.MeshStandardMaterial({name:'HouseFabric',roughness:.94,side:THREE.DoubleSide});
  if (v22Uniforms) enhanceV22BatchArchMaterial(fabricMat,v22Uniforms,false,true);
  const fabricCount:Record<number,number>={};

  function addShell(matrix: THREE.Matrix4, spec: V22BuildingVariationAttr) {
    lod2WallMatrices.push(...matrix.elements);
    lod2WallAttrs.push(spec);
    lod2RoofAttrs.push({ ...spec, surfaceRole: spec.surfaceRole===5 ? 6 : 2 });
  }

  const _m4 = new THREE.Matrix4();
  const _pos = new THREE.Vector3();
  const _quat = new THREE.Quaternion();
  const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
  const _scl = new THREE.Vector3();

  const countryside=groundWear && plan && visibility && textures ? loosenHamlets(variantBuckets,groundWear) : undefined;
  // Each stable style reuses one prototype across a neighbourhood. Main and
  // secondary geometry are altered together, never by camera distance.
  const styles:{varKey:string;transforms:TransformTuple[];style:number}[]=[];
  for(const [varKey,sites] of variantBuckets) {
    // Fallback shells without authored openings must retain their original
    // instance order for the paired wall and roof visibility masks.
    const hasJoinery=sites.length>16 && !!v22Uniforms && collectMeshes(variantScene,varKey)
      .some(p=>/WarmWindow|WoodAged/.test((p.material as THREE.Material).name));
    const count=!hasJoinery ? 1 : varKey.startsWith('VAR_rural_') ? 3 :
      /^VAR_(house_|shop_)/.test(varKey) ? 2 : 1;
    const batches:TransformTuple[][]=Array.from({length:count},()=>[]);
    for(const t of sites) {
      const feature=t[0]===295.47 && t[2]===412.97;
      const crossing=Math.abs(t[0]+8)<30 && Math.abs(t[2]-72)<17;
      const i=feature && count===3 ? 1 : crossing?0:Math.floor(hash01(t[0],t[2],321)*count);
      batches[i].push(t);
    }
    batches.forEach((transforms,style)=>styles.push({varKey,transforms,style}));
  }
  for (const {varKey,transforms,style} of styles) {
    if (transforms.length === 0) continue;
    const rawProtos = collectMeshes(variantScene, varKey);
    if (rawProtos.length === 0) continue;

    // 仅普通建筑 VAR_* 走分区静态合批 + LOD2 底座；PROP_*（城墙藤草等）保持 InstancedMesh
    if (!varKey.startsWith('VAR_')) continue;

    const isRural = varKey.startsWith('VAR_rural_');
    const isShop = varKey.startsWith('VAR_shop_');
    const isHouse = varKey.startsWith('VAR_house_');
    const isYard = varKey.startsWith('VAR_yard_');

    const protos: NormalizedProto[] = [];
    const fabric=new HouseFabric();
    const joinery=carpentry(varKey,rawProtos,fabric,style);
    // Make roof profile changes relative to the eaves, leaving the threshold
    // and joinery heights unchanged. Modify gables and roof trim in lockstep.
    const pitch=isRural ? [1,1.19,.82][style] : isHouse && style ? 1.11 : 1;
    const spring=isRural?2.88:varKey.endsWith('2story')?6:3.29;
    const shape=(g:THREE.BufferGeometry)=>{
      if(pitch===1) return;
      const p=g.getAttribute('position'),n=g.getAttribute('normal');
      const v=new THREE.Vector3();
      for(let j=0;j<p.count;j++) if(p.getY(j)>spring) {
        p.setY(j,spring+pitch*(p.getY(j)-spring));
        if(n) {
          v.fromBufferAttribute(n,j);v.y/=pitch;v.normalize();
          n.setXYZ(j,v.x,v.y,v.z);
        }
      }
    };
    const persistent=!!joinery && !!v22Uniforms;
    const volumes = persistent ? [] : roofVolumes(varKey);
    const bounds = new THREE.Box3();
    for (const rp of rawProtos) {
      const m = rp.material as THREE.Material;
      const matName = Array.isArray(m) ? '' : m.name || 'M_City_Default';
      const isRoof = matName.includes('Roof');
      const isPlaster = matName.includes('Plaster');
      const isBrick = matName.includes('Brick') || matName.includes('Rammed');
      const isStone = matName.includes('Bluestone');
      const isWindow = matName.includes('WarmWindow');
      if (persistent && (isWindow || matName.includes('WoodAged'))) continue;
      const role: 0 | 1 | 2 | 3 | 4 = isRoof ? 2 : isPlaster ? 1 : isBrick ? 0 : isStone ? 3 : 4;

      if (v22Uniforms && !isWindow && m instanceof THREE.MeshStandardMaterial) {
        m.vertexColors = false;
        enhanceV22BatchArchMaterial(m, v22Uniforms, false);
      } else if (registerHook) {
        if (m instanceof THREE.MeshStandardMaterial) m.vertexColors = false;
        registerHook(m);
      }
      if (!matPool.has(matName)) matPool.set(matName, m);
      const norm = normalizeProtoGeometry(rp.geometry);
      shape(norm.geo);
      norm.geo.computeBoundingBox();
      bounds.union(norm.geo.boundingBox!);
      if (isShop && (isRoof || isStone)) removeOldCoping(norm.geo);
      if (isRural && isStone) {
        // Leave sills and thresholds at their original height, lower the tall
        // dressed base courses below a mud wall.
        const positions=norm.geo.getAttribute('position');
        for(let j=0;j<positions.count;j++) {
          const y=positions.getY(j);
          if(y>.17 && y<.63) positions.setY(j,.17+(y-.17)*.41);
        }
      }
      const surface=matName.includes('RidgeMortar') ? 13 : isPlaster ? 0 : role;
      if (persistent && !fabric.split(norm.geo,surface,norm.ao,
        m instanceof THREE.MeshStandardMaterial ? m.color : undefined)) continue;
      protos.push({
        geo: norm.geo,
        ao: norm.ao,
        mat: matPool.get(matName)!,
        matKey: matName,
        role,
        isRoof,
        isWall: isPlaster || isBrick,
        isWindow,
      });
    }

    if (isShop || persistent) {
      const key='MarketRoofAndJoinery';
      if (!matPool.has(key)) matPool.set(key,new THREE.MeshStandardMaterial({
        name:key,vertexColors:true,side:THREE.DoubleSide,roughness:.89,
      }));
      const extras:THREE.BufferGeometry[]=[];
      if (isShop) {
        const roof=marketRoof(varKey);
        if (!persistent || fabric.split(roof,11)) extras.push(roof);
      }
      if (persistent) extras.push(joinery);
      for (const geo of extras) {
        if (!geo.index) geo.setIndex(Array.from({length:geo.getAttribute('position').count},(_,i)=>i));
        protos.push({geo,ao:new Float32Array(0),mat:matPool.get(key)!,matKey:key,
          role:4,isRoof:false,isWall:false,isWindow:false});
      }
    }
    const fringe=persistent ? strawFringe(varKey) : undefined;
    const strawParts=fringe ? [...protos,{...protos[protos.length-1],geo:fringe}] : protos;
    if(persistent) {
      // split() moves most of the original vertices to the permanent buffers.
      // Compact the remaining references once, before copying them per lot.
      for(const p of strawParts) {
        const source=p.geo;
        if(p.ao.length) source.setAttribute('bakedAO',new THREE.BufferAttribute(p.ao,1));
        p.geo=mergeVertices(source,1e-5);
        if(p.ao.length) {
          p.ao=p.geo.getAttribute('bakedAO').array as Float32Array;
          p.geo.deleteAttribute('bakedAO');
        }
        source.dispose();
      }
    }
    const extent=bounds.getSize(new THREE.Vector3()), center=bounds.getCenter(new THREE.Vector3());
    for (let i = 0; i < transforms.length; i++) {
      const [x, y, z, yaw, sc] = transforms[i];
      const hA = hash01(x, z, 2);
      const hB = hash01(x, z, 3);
      const h1 = hash01(x, z, 4);
      const h2 = hash01(x, z, 5);
      const h3 = hash01(x, z, 7);
      const sx = sc * (isShop ? 0.96 + hA * 0.06 : isRural ? 0.83 + hA * 0.235 : 0.94 + hA * 0.10);
      const sz = sc * (isShop ? 0.96 + hB * 0.06 : isRural ? 0.87 + hB * 0.16 : 0.94 + hB * 0.10);
      const sy = isRural ? THREE.MathUtils.clamp(sc*(.98+hB*.13),.93,1.095)
        : THREE.MathUtils.clamp(sc*(isShop?.93+hA*.16:.925+hA*.19),.91,1.19);

      _pos.set(x, y, z);
      _euler.set(0, yaw, 0, 'YXZ');
      _quat.setFromEuler(_euler);
      _scl.set(sx, sy, sz);
      _m4.compose(_pos, _quat, _scl);

      const gx = Math.floor((x + CHUNK_W * 0.5) / CHUNK_W);
      const gz = Math.floor((z + CHUNK_D * 0.5) / CHUNK_D);
      const cKey = `${gx}_${gz}`;
      let cb = chunkBuckets.get(cKey);
      if (!cb) {
        cb = { cxSum: 0, czSum: 0, count: 0, houses: [], lod2Indices: [] };
        chunkBuckets.set(cKey, cb);
      }
      cb.cxSum += x;
      cb.czSum += z;
      cb.count += 1;

      const wLuma = 0.84 + h1 * 0.31;
      const rLuma = isRural ? 0.92 + h1 * 0.14 : 0.86 + h1 * 0.16;
      const wallColor: [number, number, number] = [
        wLuma * (0.98 + (h2 - 0.5) * 0.08),
        wLuma * (0.96 + (h2 - 0.5) * 0.04),
        wLuma * (0.90 - (h2 - 0.5) * 0.08),
      ];
      const roofColor: [number, number, number] = [
        rLuma * (0.94 + (h3 - 0.5) * 0.10),
        rLuma * (0.95 + (h3 - 0.5) * 0.08),
        rLuma * (isRural ? 0.84 : 0.93 - (h3 - 0.5) * 0.08),
      ];
      const varSeed = hash01(x, z, 11);
      const weathering = 0.24 + h3 * 0.72;

      // 先保存变换及共享原型。街区首次进入近景时才创建合批顶点缓冲。
      const finish=fabricFor(varKey,hash01(x,z,47),z < -300 || z > 358 || Math.abs(x)>1000);
      if(persistent) {
        fabric.add(_m4,{wallColor,roofColor,weathering,variationSeed:varSeed,surfaceRole:finish});
        fabricCount[finish]=(fabricCount[finish]||0)+1;
      }
      cb.houses.push({ finish, protos:finish===5 ? strawParts : protos, transform: _m4.clone(), wallColor, roofColor, weathering, variationSeed: varSeed });

      // Use the same roof height, plot and setbacks during a zoom.
      lots.push({ x:x+center.x*sx*Math.cos(yaw)+center.z*sz*Math.sin(yaw),
        z:z-center.x*sx*Math.sin(yaw)+center.z*sz*Math.cos(yaw), yaw, w:extent.x*sx,d:extent.z*sz });

      // Only legacy kits without apertures need the old fallback shell.
      for(const [u,v,width,depth,ridge,turn=0] of volumes) {
        _pos.set(x+u*sx*Math.cos(yaw)+v*sz*Math.sin(yaw), y, z-u*sx*Math.sin(yaw)+v*sz*Math.cos(yaw));
        _quat.setFromEuler(_euler.set(0,yaw+turn,0,'YXZ'));
        _scl.set(width*(turn ? sz : sx)/8,ridge*sy/4.45,depth*(turn ? sx : sz)/6.7);
        cb.lod2Indices.push(lod2WallAttrs.length);
        addShell(_m4.compose(_pos,_quat,_scl),{
          wallColor, roofColor, weathering,
          variationSeed:varSeed, surfaceRole:finish,
        });
      }

      if (isHouse && !varKey.includes('2story') && hB > 0.72) {
        propChimneys.push([x - Math.cos(yaw) * 2.1, y + 3.1 * sy, z + Math.sin(yaw) * 2.1, yaw, 0.95]);
      } else if (isRural && hA > 0.65) {
        const edge=(center.x-extent.x*.5)*sx-1.12;
        const hx = x + Math.cos(yaw) * edge + Math.sin(yaw) * 1.4;
        const hz = z - Math.sin(yaw) * edge + Math.cos(yaw) * 1.4;
        propHaystacks.push([hx, 0, hz, yaw + hB, 0.85 + hA * 0.3]);
      } else if ((isHouse || isRural) && hA < 0.18) {
        const offset=(center.z+extent.z*.5)*sz+1.12;
        const rx = x + Math.sin(yaw)*offset - Math.cos(yaw)*2.2*sx;
        const rz = z + Math.cos(yaw)*offset + Math.sin(yaw)*2.2*sx;
        propRacks.push([rx, 0, rz, yaw, 0.95]);
      } else if (isShop && hB < 0.22) {
        const vx = x + Math.cos(yaw) * 3.5 + Math.sin(yaw) * 2.9;
        const vz = z - Math.sin(yaw) * 3.5 + Math.cos(yaw) * 2.9;
        propVats.push([vx, 0, vz, yaw, 1.0]);
      }

      if ((isHouse || isYard) && hA > 0.68 && hB < 0.48) {
        const sideSign = hA > 0.84 ? 1 : -1;
        const wallHalfW = isYard ? 4.7 * sx : 3.95 * sx;
        const ix = x + Math.cos(yaw) * wallHalfW * sideSign;
        const iz = z - Math.sin(yaw) * wallHalfW * sideSign;
        propIvies.push([ix, y, iz, yaw + (sideSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5), 0.78 + hB * 0.45]);
      }
      if ((isHouse || isRural || isYard) && hB > 0.82) {
        const gx = x + Math.cos(yaw) * (3.6 * sx) + Math.sin(yaw) * 2.35;
        const gz = z - Math.sin(yaw) * (3.6 * sx) + Math.cos(yaw) * 2.35;
        propWallGrass.push([gx, y, gz, yaw + hA * 3.14, 0.85 + hA * 0.4]);
      }
    }
    if (persistent) {
      const mesh=fabric.mesh(style ? varKey+'_joinery'+style : varKey,fabricMat);
      mesh.castShadow=castNearShadows;
      mesh.receiveShadow=!isSoftwareGl;
      parentGroup.add(mesh);
      visibility?.addInstances(mesh);
    }
  }
  parentGroup.userData.fabricCount=fabricCount;

  // Auxiliary wings remain instanced at every distance.
  if (plan && visibility && textures && lots.length) {
    const { wings, trees, walls } = plan.fill(lots);
    extraTrees?.push(...trees);
    for(const p of wings) {
      const t=.74+p.seed*.3;
      _pos.set(p.x,0,p.z);
      _quat.setFromEuler(_euler.set(0,p.yaw,0,'YXZ'));
      _scl.set(p.w/8,p.h/4.45,p.d/6.7);
      addShell(_m4.compose(_pos,_quat,_scl), {
        wallColor:[t,t*.97,t*.9],roofColor:[t*.77,t*.84,t*.85],variationSeed:p.seed,
        weathering:.52+p.seed*.36,surfaceRole:p.seed>.88 ? 0 : 7,
      });
    }
    if(groundWear) {
      imprintYards(groundWear,[...lots,...wings]);
      if(countryside) {
        const {paths,walks}=linkFarmsteads(groundWear,lots);
        parentGroup.userData.villageWalks=walks;
        const yards=homesteadSites(groundWear,lots,countryside.clearings);
        dressYards(parentGroup,yards,visibility,isSoftwareGl,grove);
        releaseExclusions(groundWear.image.data as Uint8Array);
        parentGroup.userData.hamlets={
          clusters:countryside.clusters, moved:countryside.adjusted, open:countryside.clearings.length, paths, walkers:walks.length,
          trees:yards.trees.length, beds:yards.beds.length, meadow:yards.meadow.length, railings:yards.fences.length, work:yards.work.length,
        };
      }
    }
    mountCourts(parentGroup,[...lots,...wings],walls,visibility,textures);
    parentGroup.userData.streetPlan = { lots:lots.length, wings:wings.length, trees:trees.length, courts:walls.length/4 };
  }

  const totalLod2Count = lod2WallAttrs.length;
  let lod2WallInst: THREE.InstancedMesh | null = null;
  let lod2RoofInst: THREE.InstancedMesh | null = null;
  const lod2OrigMatArr = new Float32Array(lod2WallMatrices);
  const hidden = visibility ? new Uint8Array(totalLod2Count) : undefined;

  if (totalLod2Count > 0) {
    // Shared materials for minor wings and featureless fallback kits.
    const wallInstMat = new THREE.MeshStandardMaterial({
      name: 'M_V22_Lod2Wall',
      color: '#d5cabb',
      roughness: 0.90,
      metalness: 0.0,
    });
    wallInstMat.vertexColors = false;
    if (v22Uniforms) enhanceV22BatchArchMaterial(wallInstMat, v22Uniforms, true);

    const roofInstMat = new THREE.MeshStandardMaterial({
      name: 'M_V22_Lod2Roof',
      color: '#353d42',
      roughness: 0.84,
      metalness: 0.0,
    });
    roofInstMat.vertexColors = false;
    if (v22Uniforms) enhanceV22BatchArchMaterial(roofInstMat, v22Uniforms, true);

    const { wall: instWallGeo, roof: instRoofGeo } = roofTemplates();
    attachV22InstancedAttributes(instWallGeo, lod2WallAttrs);
    lod2WallInst = new THREE.InstancedMesh(instWallGeo, wallInstMat, totalLod2Count);
    lod2WallInst.castShadow = false;
    lod2WallInst.receiveShadow = !isSoftwareGl;
    lod2WallInst.frustumCulled = false;
    (lod2WallInst.instanceMatrix.array as Float32Array).set(lod2OrigMatArr);
    lod2WallInst.instanceMatrix.needsUpdate = true;
    parentGroup.add(lod2WallInst);

    attachV22InstancedAttributes(instRoofGeo, lod2RoofAttrs);
    lod2RoofInst = new THREE.InstancedMesh(instRoofGeo, roofInstMat, totalLod2Count);
    lod2RoofInst.castShadow = false;
    lod2RoofInst.receiveShadow = !isSoftwareGl;
    lod2RoofInst.frustumCulled = false;
    (lod2RoofInst.instanceMatrix.array as Float32Array).set(lod2OrigMatArr);
    lod2RoofInst.instanceMatrix.needsUpdate = true;
    parentGroup.add(lod2RoofInst);
    visibility?.addInstances(lod2WallInst, hidden);
    visibility?.addInstances(lod2RoofInst, hidden);
  }


  // 每种材质只留一个隐藏样本，使异步编译能提前识别尚未生成的近景建筑顶点格式。
  const warmMaterials = new Set<THREE.Material>();
  const chunkHandles: CityChunkHandle[] = [];
  const cached = new Set<THREE.Group>();
  const cacheLimit = 16;

  function partGeometry(house: BatchChunkBucket['houses'][number], p: NormalizedProto) {
    const geo = p.geo.clone().applyMatrix4(house.transform);
    if (p.matKey === 'MarketRoofAndJoinery') return geo;
    const { wallColor, roofColor, weathering, variationSeed } = house;
    const earthen=house.finish===5 || house.finish===10;
    const role = p.isRoof && house.finish===5 ? 6 : p.isWall ? house.finish :
      earthen && (p.role===3 || p.matKey.includes('RidgeMortar')) ? 12 : p.role;
    return attachV22VertexAttributes(geo, v22Uniforms && !p.isWindow
      ? { wallColor, roofColor, weathering, variationSeed, surfaceRole: role }
      : { wallColor: [1,1,1], roofColor: [1,1,1], weathering: 0.2, variationSeed, surfaceRole: 4 }, p.ao);
  }

  for (const cb of chunkBuckets.values()) {
    const lod0Group = new THREE.Group();
    for (const house of cb.houses) {
      for (const p of house.protos) {
        if (warmMaterials.has(p.mat)) continue;
        warmMaterials.add(p.mat);
        const sample = new THREE.Mesh(partGeometry(house, p), p.mat);
        sample.visible = false;
        parentGroup.add(sample);
      }
    }

    const ensureLod0 = () => {
      if (cached.delete(lod0Group)) {
        cached.add(lod0Group);
        return;
      }
      const parts = new Map<THREE.Material, THREE.BufferGeometry[]>();
      for (const house of cb.houses) {
        for (const p of house.protos) {
          let list = parts.get(p.mat);
          if (!list) {
            list = [];
            parts.set(p.mat, list);
          }
          list.push(partGeometry(house, p));
        }
      }
      for (const [material, list] of parts) {
        const merged = list.length === 1 ? list[0] : mergeGeometries(list, false);
        if (merged && list.length > 1) for (const g of list) g.dispose();
        // 合批失败时按单体绘制，避免街面缺屋。
        for (const geo of merged ? [merged] : list) {
          geo.computeBoundingSphere();
          const mesh = new THREE.Mesh(geo, material);
          mesh.castShadow = castNearShadows;
          mesh.receiveShadow = !isSoftwareGl;
          lod0Group.add(mesh);
        }
      }
      cached.add(lod0Group);
      if (cached.size > cacheLimit) {
        for (const old of cached) {
          if (old.visible || old === lod0Group) continue;
          for (const child of old.children) {
            if (child instanceof THREE.Mesh) child.geometry.dispose();
          }
          old.clear();
          cached.delete(old);
          break;
        }
      }
    };

    lod0Group.visible = false;
    parentGroup.add(lod0Group);

    const indices = cb.lod2Indices;
    chunkHandles.push({
      sites: cb.houses.map(({transform})=>[transform.elements[12],transform.elements[14]]),
      cx: cb.cxSum / Math.max(1, cb.count),
      cz: cb.czSum / Math.max(1, cb.count),
      lod0Group,
      ensureLod0,
      lod2Group: null,
      isLod0: false,
      setLod2Visible: (visible: boolean) => {
        if (!lod2WallInst || !lod2RoofInst || indices.length === 0) return;
        if (hidden) {
          for (const i of indices) hidden[i] = visible ? 0 : 1;
          return;
        }
        const wArr = lod2WallInst.instanceMatrix.array as Float32Array;
        const rArr = lod2RoofInst.instanceMatrix.array as Float32Array;
        for (let k = 0; k < indices.length; k++) {
          const base = indices[k] * 16;
          if (visible) {
            for (let e = 0; e < 16; e++) {
              const v = lod2OrigMatArr[base + e];
              wArr[base + e] = v;
              rArr[base + e] = v;
            }
          } else {
            for (let e = 0; e < 16; e++) {
              wArr[base + e] = 0;
              rArr[base + e] = 0;
            }
          }
        }
        lod2WallInst.instanceMatrix.needsUpdate = true;
        lod2RoofInst.instanceMatrix.needsUpdate = true;
      },
    });
  }

  // 针对非 VAR_ 传入的城墙藤草等 PROP_ 直接按 InstancedMesh 挂载
  const mountProp = (propKey: string, list: TransformTuple[], castSh: boolean) => {
    if (list.length === 0) return;
    const protos = collectMeshes(variantScene, propKey);
    if (protos.length === 0) return;
    const mats = new Float32Array(list.length * 16);
    for (let i = 0; i < list.length; i++) {
      const [x, y, z, yaw, sc] = list[i];
      const cy = Math.cos(yaw) * sc;
      const sy = Math.sin(yaw) * sc;
      const o = i * 16;
      mats[o] = cy; mats[o + 1] = 0; mats[o + 2] = -sy; mats[o + 3] = 0;
      mats[o + 4] = 0; mats[o + 5] = sc; mats[o + 6] = 0; mats[o + 7] = 0;
      mats[o + 8] = sy; mats[o + 9] = 0; mats[o + 10] = cy; mats[o + 11] = 0;
      mats[o + 12] = x; mats[o + 13] = y; mats[o + 14] = z; mats[o + 15] = 1;
    }
    for (const proto of protos) {
      const m = proto.material as THREE.MeshStandardMaterial;
      const isEnhanced = Boolean(m?.userData?.__v22BatchArchEnhanced);
      if (!isEnhanced && registerHook) registerHook(m);
      const isAwningPole = propKey === 'PROP_shop_awning' && m.name.includes('Bamboo');
      const instGeo = isEnhanced || isAwningPole ? proto.geometry.clone() : proto.geometry;
      // Reach the sloped outer seam of the canvas without moving the post feet.
      if (isAwningPole) instGeo.scale(1, 1.13, 1);
      if (isEnhanced) {
        const specs: V22BuildingVariationAttr[] = new Array(list.length);
        for (let i = 0; i < list.length; i++) {
          const [x, , z] = list[i];
          specs[i] = {
            wallColor: [0.95, 0.94, 0.90],
            roofColor: [0.92, 0.93, 0.91],
            weathering: 0.45,
            variationSeed: hash01(x, z, 13),
            surfaceRole: 4,
          };
        }
        attachV22InstancedAttributes(instGeo, specs);
      }
      const inst = new THREE.InstancedMesh(instGeo, proto.material, list.length);
      if (propKey === 'PROP_shop_awning' && m.name.includes('CanvasAwning')) {
        const cloth = ['#cc975c', '#94abac', '#d1bd90', '#a86454'];
        for (let i = 0; i < list.length; i++) inst.setColorAt(i, new THREE.Color(cloth[i % cloth.length]));
      }
      inst.castShadow = castSh && !isSoftwareGl;
      inst.receiveShadow = !isSoftwareGl;
      inst.frustumCulled = false;
      (inst.instanceMatrix.array as Float32Array).set(mats);
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      inst.frustumCulled = true;
      if (propKey !== 'PROP_boat_canopy' && propKey !== 'PROP_boat_barge') {
        inst.userData.__v22SmallProp = true;
      }
      parentGroup.add(inst);
    }
  };

  for (const [k, list] of variantBuckets.entries()) {
    if (!k.startsWith('VAR_') && list.length > 0) {
      mountProp(k, list, false);
    }
  }

  // 完整恢复全套清代市井实体挂件（烟囱、晾衣架、草垛、陶水缸、攀援爬山虎、墙脚野草）
  mountProp('PROP_chimney', propChimneys.slice(0, 180), false);
  mountProp('PROP_drying_rack', propRacks.slice(0, 90), false);
  mountProp('PROP_haystack', propHaystacks.slice(0, 90), false);
  mountProp('PROP_water_vat', propVats.slice(0, 110), false);
  mountProp('PROP_ivy_vine', propIvies.slice(0, 240), false);
  mountProp('PROP_wall_grass', propWallGrass.slice(0, 180), false);

  // 沿街商铺“市井四件套”挂件（酒幌、竹竿凉棚、溢街酒坛粮箩）+ 路口青石拴马桩/石敢当 + 河面乌篷船/驳船/荷叶簇
  const frontage: ShopFront[] = [];
  const shopBanners: TransformTuple[] = [];
  const shopAwnings: TransformTuple[] = [];
  const shopWares: TransformTuple[] = [];
  for (const [k, list] of variantBuckets.entries()) {
    if (!k.startsWith('VAR_shop')) continue;
    for (let i = 0; i < list.length; i++) {
      const [x, , z, yaw, sc] = list[i];
      const h1 = hash01(x, z, 31);
      const h2 = hash01(x, z, 37);
      const fwdX = Math.sin(yaw);
      const fwdZ = Math.cos(yaw);
      const rightX = Math.cos(yaw);
      const rightZ = -Math.sin(yaw);
      const onSouthStreet = Math.abs(Math.abs(x + 8) - 10.8) < 0.85 && z >= 91 && z <= 171;
      const onCross = Math.abs(z-marketZ(x)) < 15 && Math.abs(x+8)<64;
      const awning = (onSouthStreet && z >= 102 && (h2 > 0.32 || z > 160)) || (onCross && h2>.58);
      if ((onSouthStreet || onCross) && textures) {
        const [halfWidth, depth] = k.includes('brick_corner') ? [4.21,3.85] :
          k.includes('hip_tall') ? [4.49,3.89] : k.includes('gallery_stilt') ? [3.96,3.4] : [3.5,3.6];
        const a = hash01(x,z,2), b = hash01(x,z,3);
        const trade = onCross ? Math.floor(hash01(x,z,6)*8) : (Math.round((165 - z) / 9.4) * 3 + (x < -8 ? 8 : 11)) % 8;
        frontage.push({ x, z, yaw, depth: depth * sc * (.96 + b * .06),
          width: halfWidth * sc * (.96 + a * .06), height: THREE.MathUtils.clamp(sc*(.93+a*.16),.91,1.19), trade, awning });
      } else if (h1 > 0.35) {
        const bx = x + fwdX * (2.9 * sc) + rightX * (1.8 * sc);
        const bz = z + fwdZ * (2.9 * sc) + rightZ * (1.8 * sc);
        shopBanners.push([bx, sampleGroundY(bx, bz) + 0.1, bz, yaw, 0.95 + h2 * 0.15]);
      }
      // The sample block uses the existing shop frontage. Keep displays out of
      // the carriageway, reserve the side alleys and leave gaps between stalls.
      if (awning) {
        const ax = x + fwdX * (4.33 * sc);
        const az = z + fwdZ * (4.33 * sc);
        shopAwnings.push([ax, sampleGroundY(ax, az), az, yaw + Math.PI, sc * 0.88]);
        const wx = ax - rightX * 0.63 + fwdX * 0.19;
        const wz = az - rightZ * 0.63 + fwdZ * 0.19;
        shopWares.unshift([wx, sampleGroundY(wx, wz), wz, yaw, sc * 0.82]);
      } else if (h1 < 0.58) {
        const wx = x + fwdX * (2.6 * sc) - rightX * (1.4 * sc);
        const wz = z + fwdZ * (2.6 * sc) - rightZ * (1.4 * sc);
        shopWares.push([wx, sampleGroundY(wx, wz), wz, yaw, 0.95]);
      }
    }
  }
  if (textures && frontage.length) {
    const { root, footings } = buildStreetMarket(frontage, textures);
    parentGroup.add(root);
    mountContactShadows(footings, root, textures);
  }
  mountProp('PROP_shop_awning', shopAwnings, castNearShadows);
  mountProp('PROP_shop_banner', shopBanners, false);
  mountProp('PROP_shop_wares', shopWares.slice(0, 160), false);

  // 路口转角与桥头小尺度石作锚点（拴马桩、泰山石敢当、防撞石墩），精确贴地
  const streetBollards: TransformTuple[] = ([
    [-14.2, 194, 0], [-1.8, 194, 3.14],
    [-14.2, 128, 0.2], [-1.8, 62, -0.2],
    [-112, -90, 0], [192, 38, 1.57],
    [318, 114, 0.5], [-16, 224, 0],
    [948, 56, 0.2], [972, 68, -2.8],
  ] as Array<[number, number, number]>).map(([bx, bz, byaw]) => [bx, sampleGroundY(bx, bz), bz, byaw, 1.0]);
  mountProp('PROP_street_bollard', streetBollards, false);

  // 河道码头停泊乌篷客船、平底运粮木驳船与缓湾浮萍荷叶簇
  const canopyBoats: TransformTuple[] = [
    [-34, -1.25, 242, 0.25, 1.0], [-56, -1.25, 248, 0.18, 0.96],
    [336, -1.25, 144, -0.55, 1.02], [358, -1.25, 132, -0.42, 0.95],
    [42, -1.25, 238, -0.12, 1.0], [118, -1.25, 224, -0.28, 0.98],
  ];
  const bargeBoats: TransformTuple[] = [
    [312, -1.25, 152, -0.48, 1.05], [-74, -1.25, 255, 0.22, 1.02],
    [168, -1.25, 206, -0.35, 1.0], [-168, -1.25, 232, 0.31, 0.98],
  ];
  const waterLilies: TransformTuple[] = [
    [194, -0.92, -158, 0.4, 1.2], [214, -0.92, -162, 1.7, 1.35],
    [232, -0.92, -156, 2.5, 1.15], [696, -0.92, 34, 0.9, 1.25],
    [704, -0.92, -82, 2.1, 1.2], [-28, -1.26, 232, 0.8, 1.1],
    [330, -1.26, 135, 1.4, 1.15],
  ];
  mountProp('PROP_boat_canopy', canopyBoats, false);
  mountProp('PROP_boat_barge', bargeBoats, false);
  mountProp('PROP_water_lily', waterLilies, false);
  return chunkHandles;
}

// Farmland is continuous on TW_earth. Keep the people, field props, paving
// and garden assets without stamping isolated checkerboard quads over ponds.
export function mountSceneDetailsAndFarmland(
  detailScene: THREE.Object3D,
  variantScene: THREE.Object3D | null,
  instances: Record<string, TransformTuple[]>,
  bridges: BridgeSpanSpec[],
  landmarksParent: THREE.Group,
  terrainParent: THREE.Group,
  _customTextures: THREE.Texture[],
  isSoftwareGl: boolean,
  groundWear?: THREE.DataTexture,
): void {
  // 1. 城北水塘荷池园林（[210, 0, -168]）
  const lotusMeshes = collectMeshes(detailScene, 'SCENE_north_lotus_garden');
  for (const proto of lotusMeshes) {
    const m = new THREE.Mesh(proto.geometry, proto.material);
    m.position.set(210, 0.0, -168);
    m.castShadow = !isSoftwareGl;
    m.receiveShadow = !isSoftwareGl;
    landmarksParent.add(m);
  }

  // 1b. 程家大院水榭青石驳岸与假山（全局坐标系，挂在 [0, 0, 0]）
  const chengjiaMeshes = collectMeshes(detailScene, 'SCENE_chengjia_bank');
  for (const proto of chengjiaMeshes) {
    const m = new THREE.Mesh(proto.geometry, proto.material);
    m.castShadow = !isSoftwareGl;
    m.receiveShadow = !isSoftwareGl;
    landmarksParent.add(m);
  }

  // 1c. 县署后院「袁公藤」（精准对齐 [-140.5, 0, -122.0] 百年老藤与 78 串紫花穗 + 乾隆八年碑）
  const wisteriaMeshes = collectMeshes(detailScene, 'SCENE_yuanmei_wisteria');
  for (const proto of wisteriaMeshes) {
    const m = new THREE.Mesh(proto.geometry, proto.material);
    m.position.set(-140.5, 0.0, -122.0);
    m.castShadow = !isSoftwareGl;
    m.receiveShadow = !isSoftwareGl;
    landmarksParent.add(m);
  }

  // 1d. 原 V2.0 SCENE_landmark_interiors 中含错置于 z=245 迎薰门外半空之黑漆屏风桌案，V2.2 改由建筑暗室着色器表现，跳过挂载消除浮空黑块

  // 2. 桥头缓冲扇形广场茶棚（放置于每座桥的引坡两端，桥向与桥头朝向精确匹配）
  const plazaTransforms: TransformTuple[] = [];
  for (const b of bridges) {
    const half = b.length * 0.5;
    const dx = Math.sin(b.yaw);
    const dz = Math.cos(b.yaw);
    // 桥向在 +dx,+dz：广场需向桥外朝向（Blender -Y -> Three +Z，因此 +yaw 对应向 bridge 方向对准 -Z 时需 +Math.PI）
    plazaTransforms.push([b.cx + dx * (half + 4.5), 0.01, b.cz + dz * (half + 4.5), b.yaw + Math.PI, 1.0]);
    plazaTransforms.push([b.cx - dx * (half + 4.5), 0.01, b.cz - dz * (half + 4.5), b.yaw, 1.0]);
  }
  const plazaProtos = collectMeshes(detailScene, 'SCENE_bridge_plaza');
  if (plazaProtos.length > 0 && plazaTransforms.length > 0) {
    const mats = new Float32Array(plazaTransforms.length * 16);
    for (let i = 0; i < plazaTransforms.length; i++) {
      const [x, y, z, yaw, sc] = plazaTransforms[i];
      const cy = Math.cos(yaw) * sc;
      const sy = Math.sin(yaw) * sc;
      const o = i * 16;
      mats[o] = cy; mats[o + 1] = 0; mats[o + 2] = -sy; mats[o + 3] = 0;
      mats[o + 4] = 0; mats[o + 5] = sc; mats[o + 6] = 0; mats[o + 7] = 0;
      mats[o + 8] = sy; mats[o + 9] = 0; mats[o + 10] = cy; mats[o + 11] = 0;
      mats[o + 12] = x; mats[o + 13] = y; mats[o + 14] = z; mats[o + 15] = 1;
    }
    for (const proto of plazaProtos) {
      const mName = Array.isArray(proto.material) ? '' : proto.material.name || '';
      // 过滤掉无贴图且发黑的旧茶棚木立牌（M_Detail_Wood），仅保留素雅青石引桥扇形广场基座
      if (mName.includes('M_Detail_Wood')) continue;
      const inst = new THREE.InstancedMesh(proto.geometry, proto.material, plazaTransforms.length);
      inst.castShadow = false;
      inst.receiveShadow = !isSoftwareGl;
      inst.frustumCulled = false;
      (inst.instanceMatrix.array as Float32Array).set(mats);
      inst.instanceMatrix.needsUpdate = true;
      landmarksParent.add(inst);
    }
  }

  // 3. 7 处核心城内交叉路口青石倒角过渡板块
  const junctions: Array<[number, number, number]> = [
    [-8, 184, 0],
    [-8, 72, 0],
    [-8, -12, 0],
    [-115, -12, 0],
    [178, -12, 0],
    [178, 58, 0],
    [325, 84, 0],
  ];
  const jProtos = collectMeshes(detailScene, 'SCENE_road_junction');
  if (jProtos.length > 0) {
    const mats = new Float32Array(junctions.length * 16);
    for (let i = 0; i < junctions.length; i++) {
      const [jx, jz, jyaw] = junctions[i];
      const cy = Math.cos(jyaw);
      const sy = Math.sin(jyaw);
      const o = i * 16;
      mats[o] = cy; mats[o + 1] = 0; mats[o + 2] = -sy; mats[o + 3] = 0;
      mats[o + 4] = 0; mats[o + 5] = 1; mats[o + 6] = 0; mats[o + 7] = 0;
      mats[o + 8] = sy; mats[o + 9] = 0; mats[o + 10] = cy; mats[o + 11] = 0;
      mats[o + 12] = jx; mats[o + 13] = 0.02; mats[o + 14] = jz; mats[o + 15] = 1;
    }
    for (const proto of jProtos) {
      const inst = new THREE.InstancedMesh(proto.geometry, proto.material, junctions.length);
      inst.castShadow = false;
      inst.receiveShadow = !isSoftwareGl;
      inst.frustumCulled = false;
      (inst.instanceMatrix.array as Float32Array).set(mats);
      inst.instanceMatrix.needsUpdate = true;
      terrainParent.add(inst);
    }
  }

  // Field props use the final occupancy mask in addition to the road reserve.
  const houseOccupied: Array<[number, number]> = [];
  for (const [k, arr] of Object.entries(instances)) {
    if (
      k.startsWith('KIT_house_') ||
      k.startsWith('KIT_courtyard_') ||
      k.startsWith('KIT_shop_') ||
      k.startsWith('KIT_rural_') ||
      k.startsWith('KIT_cottage_')
    ) {
      for (const [hx, , hz] of arr) houseOccupied.push([hx, hz]);
    }
  }
  const isClearField = (fx: number, fz: number, radius: number) => {
    // 避开城墙内（椭圆内）与主轴公路帯
    if ((fx * fx) / (710 * 710) + (fz * fz) / (290 * 290) < 1.05) return false;
    if (Math.abs(fx + 8) < 48 || Math.abs(fz - 62) < 42) return false;
    const rSq = radius * radius;
    for (let i = 0; i < houseOccupied.length; i++) {
      const dx = fx - houseOccupied[i][0];
      const dz = fz - houseOccupied[i][1];
      if (dx * dx + dz * dz < rSq) return false;
    }
    return true;
  };

  const fieldBlocks: Array<[number, number, number, number]> = []; // [x, z, size, yaw]
  const candidates: Array<[number, number, number]> = [
    [-460, 390, 86], [-350, 415, 92], [-230, 450, 80], [190, 395, 88], [295, 435, 94],
    [410, 445, 88], [580, 300, 84], [690, 355, 90], [820, 275, 86], [-620, 340, 88],
    [-760, 330, 92], [-880, 360, 84], [-620, -290, 86], [-480, -345, 90], [-340, -370, 84],
    [-210, -375, 82], [170, -385, 88], [310, -335, 92], [450, -350, 86], [590, -370, 90],
    [730, -320, 88], [890, -250, 84], [-860, -255, 90], [-980, 310, 86], [960, 310, 88],
    [-420, 505, 90], [240, 520, 86], [520, -455, 88], [-540, -445, 90], [680, 455, 84],
    [-780, -385, 92], [840, -380, 88],
  ];
  for (let i = 0; i < candidates.length; i++) {
    const [cx, cz, sz] = candidates[i];
    if (isClearField(cx, cz, 32)) {
      fieldBlocks.push([cx, cz, sz, (i % 4) * 0.08 - 0.12]);
    }
  }

  if (fieldBlocks.length > 0) {
    const waterwheels: TransformTuple[] = [];
    const scarecrows: TransformTuple[] = [];

    for (let i = 0; i < fieldBlocks.length; i++) {
      const [fx,fz,,yaw]=fieldBlocks[i];
      const available=(x:number,z:number)=>{
        if(!groundWear) return true;
        const cells=groundWear.image.data as Uint8Array;
        const offset=2*((Math.floor(z)+MAP_H/2)*MAP_W+Math.floor(x)+MAP_W/2);
        return !cells[offset] && cells[offset+1]<63;
      };
      if(i%3===0 && available(fx+8,fz-6)) scarecrows.push([fx+8,.04,fz-6,yaw+.5,1]);
      if(i%4===0 && available(fx-4,fz+2)) waterwheels.push([fx-4,.04,fz+2,yaw,1.1]);
    }

    // 农田田埂旁配套水车与稻草人
    if (variantScene) {
      const mountFieldProp = (key: string, list: TransformTuple[]) => {
        if (list.length === 0) return;
        const protos = collectMeshes(variantScene, key);
        if (protos.length === 0) return;
        const pMats = new Float32Array(list.length * 16);
        for (let i = 0; i < list.length; i++) {
          const [x, y, z, yaw, sc] = list[i];
          const cy = Math.cos(yaw) * sc;
          const sy = Math.sin(yaw) * sc;
          const o = i * 16;
          pMats[o] = cy; pMats[o + 1] = 0; pMats[o + 2] = -sy; pMats[o + 3] = 0;
          pMats[o + 4] = 0; pMats[o + 5] = sc; pMats[o + 6] = 0; pMats[o + 7] = 0;
          pMats[o + 8] = sy; pMats[o + 9] = 0; pMats[o + 10] = cy; pMats[o + 11] = 0;
          pMats[o + 12] = x; pMats[o + 13] = y; pMats[o + 14] = z; pMats[o + 15] = 1;
        }
        for (const proto of protos) {
          const inst = new THREE.InstancedMesh(proto.geometry, proto.material, list.length);
          inst.castShadow = !isSoftwareGl;
          inst.receiveShadow = !isSoftwareGl;
          inst.frustumCulled = false;
          (inst.instanceMatrix.array as Float32Array).set(pMats);
          inst.instanceMatrix.needsUpdate = true;
          terrainParent.add(inst);
        }
      };
      mountFieldProp('PROP_waterwheel', waterwheels);
      mountFieldProp('PROP_scarecrow', scarecrows);
    }
  }
}

// Supplemental lighting fixtures are interpretive scenery. The source lantern
// cap is at y=0.27 in model space. Use one batch for the supports, not one
// scene node per lantern. Offset posts away from the main travel axis.
export function mountLanternBrackets(lamps: TransformTuple[], group: THREE.Group) {
  if (!lamps.length) return;
  const posts = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial({ color: '#563c29', roughness: 0.9 }),
    lamps.length * 3,
  );
  const part = new THREE.Matrix4();
  let i = 0;
  for (const [x, y, z, , scale] of lamps) {
    const alongStreet = Math.abs(x + 8) < 10 && z > -40 && z < 200;
    const dx = alongStreet ? Math.sign(x + 8) || 1 : 0;
    const dz = alongStreet ? 0 : Math.sign(z - (z > 32 ? 59 : -12)) || 1;
    const reach = 0.66 * scale;
    const top = y + 0.48 * scale;
    const foot = sampleGroundY(x + reach * dx, z + reach * dz) - 0.17;
    posts.setMatrixAt(i++, part.makeScale(0.10, top - foot + 0.12, 0.10)
      .setPosition(x + reach * dx, (top + foot) / 2, z + reach * dz));
    posts.setMatrixAt(i++, part.makeScale(0.12 + Math.abs(dx) * reach * 1.35, 0.085, 0.12 + Math.abs(dz) * reach * 1.35)
      .setPosition(x + reach * dx * 0.5, top, z + reach * dz * 0.5));
    posts.setMatrixAt(i++, part.makeScale(0.025, 0.25 * scale, 0.025)
      .setPosition(x, y + 0.37 * scale, z));
  }
  posts.name = 'LanternSupports';
  group.add(posts);
}
