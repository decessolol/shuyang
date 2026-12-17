import * as THREE from 'three';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';

/**
 * 《3D 沭阳船城 V2.2》双 2K 共享 PBR 材质 KTX2 解码与绑定模块
 * -------------------------------------------------------------------------
 * - 解码器完全离线部署于 /basis/ (basis_transcoder.js + basis_transcoder.wasm)
 * - 图集 A：4 × 1024x1024 无缝平铺（青砖、老灰墙、小青瓦、青石板）
 * - 图集 B：2048x2048 Trim Sheet（台基、门窗、梁柱、瓦脊）
 * - Albedo 使用 SRGBColorSpace (ETC1S+BasisLZ)，Normal/ORM 使用 NoColorSpace (UASTC+Zstd / ETC1S)
 */

export interface V22Ktx2Stats {
  loadedCount: number;
  totalCount: number;
  transferBytes: number;
  estimatedGpuMemoryMB: number;
  ready: boolean;
  error?: string;
}

export interface V22Ktx2TextureBundle {
  stats: V22Ktx2Stats;
  atlasArrayAlbedo: THREE.DataArrayTexture | null;
  textures: Map<string, THREE.CompressedTexture>;
  applyToSceneMaterials: (root: THREE.Object3D) => void;
  dispose: () => void;
}

const BASE_URL = (import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/');

// V2.4 纯代码世界空间程序化 PBR 架构：不再加载易产生 UV 拉伸畸变的外部大图 KTX2，
// 全部砖缝、小青瓦瓦垄、错缝青石板与车辙泥路均由世界空间米制 GLSL 着色器零拉伸实时生成。
const KTX2_ENTRIES: ReadonlyArray<{
  key: string;
  file: string;
  srgb: boolean;
  bytes: number;
  targetMatPrefixes: string[];
  channel: 'map' | 'normalMap' | 'roughnessMap';
  tintHex?: number;
}> = [];

let sharedKtx2Loader: KTX2Loader | null = null;

export function loadV22Ktx2Bundle(
  renderer: THREE.WebGLRenderer,
  onReady?: (bundle: V22Ktx2TextureBundle) => void,
): V22Ktx2TextureBundle {
  const textures = new Map<string, THREE.CompressedTexture>();
  const stats: V22Ktx2Stats = {
    loadedCount: 0,
    totalCount: KTX2_ENTRIES.length,
    transferBytes: 0,
    estimatedGpuMemoryMB: 0,
    ready: false,
  };

  if (!sharedKtx2Loader) {
    sharedKtx2Loader = new KTX2Loader();
    sharedKtx2Loader.setTranscoderPath(`${BASE_URL}basis/`);
    sharedKtx2Loader.detectSupport(renderer);
  }

  const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy() || 1);
  let disposed = false;

  const applyToSceneMaterials = (root: THREE.Object3D) => {
    if (disposed || textures.size === 0) return;
    root.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!(m instanceof THREE.MeshStandardMaterial)) continue;
        for (const entry of KTX2_ENTRIES) {
          if (!entry.targetMatPrefixes.some((p) => m.name.includes(p))) continue;
          const tex = textures.get(entry.key);
          if (!tex) continue;
          if (entry.channel === 'map' && m.map !== tex) {
            m.map = tex;
            // 按材质角色微调宋式温润明度（尤其压沉小青瓦至烟墨黛青，凸显粉墙黛瓦层次）
            m.color.setHex(entry.tintHex ?? 0xffffff);
            m.needsUpdate = true;
          } else if (entry.channel === 'normalMap' && m.normalMap !== tex) {
            m.normalMap = tex;
            m.normalScale.set(1.25, 1.25);
            m.needsUpdate = true;
          }
        }
      }
    });
  };

  const bundle: V22Ktx2TextureBundle = {
    stats,
    atlasArrayAlbedo: null,
    textures,
    applyToSceneMaterials,
    dispose: () => {
      disposed = true;
      for (const t of textures.values()) t.dispose();
      textures.clear();
    },
  };

  // 异步解码全部双 2K 核心 KTX2 贴图（绝不阻塞首帧交互）
  void Promise.all(
    KTX2_ENTRIES.map(
      (entry) =>
        new Promise<void>((resolve) => {
          const url = `${BASE_URL}textures/ship_city_v22/${entry.file}`;
          sharedKtx2Loader!.load(
            url,
            (tex) => {
              if (disposed) {
                tex.dispose();
                resolve();
                return;
              }
              tex.colorSpace = entry.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
              tex.wrapS = THREE.RepeatWrapping;
              tex.wrapT = THREE.RepeatWrapping;
              tex.anisotropy = maxAniso;
              tex.needsUpdate = true;
              textures.set(entry.key, tex);
              stats.loadedCount += 1;
              stats.transferBytes += entry.bytes;
              // 4×1024 + 2048×2048 压缩态在 GPU 端约 1.0~1.3 MB/张（BC7/ASTC/ETC2）
              stats.estimatedGpuMemoryMB = Number((textures.size * 1.15).toFixed(2));
              resolve();
            },
            undefined,
            (err) => {
              stats.error = err instanceof Error ? err.message : String(err);
              resolve();
            },
          );
        }),
    ),
  ).then(() => {
    if (disposed) return;
    stats.ready = textures.size > 0;
    onReady?.(bundle);
  });

  return bundle;
}
