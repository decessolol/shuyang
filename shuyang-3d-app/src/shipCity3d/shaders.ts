import { fields } from './floodplain';
import { MAP_W, MAP_H } from './groundWear';
import * as THREE from 'three';

/**
 * Dynamic atmospheric sky dome with Rayleigh/Mie horizon glow, wispy clouds,
 * sun/moon disc, and twinkling stars for night illumination.
 */
export function createSkyDomeMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uTopColor: { value: new THREE.Color('#3a7496') },
      uHorizonColor: { value: new THREE.Color('#d7e3db') },
      uBottomColor: { value: new THREE.Color('#e6e2d3') },
      uSunColor: { value: new THREE.Color('#fff4dc') },
      uSunDir: { value: new THREE.Vector3(0.55, 0.72, 0.42).normalize() },
      uNightFactor: { value: 0.0 },
      uCloudOpacity: { value: 0.26 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uBottomColor;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform float uNightFactor;
      uniform float uCloudOpacity;
      varying vec3 vWorldDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = p * 2.07 + vec2(1.7, 9.2);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = dir.y;

        // 水墨青绿远雾与行云留白（柔和衔接宣纸地平线）
        vec3 sky = mix(uHorizonColor, uTopColor, pow(clamp(h, 0.0, 1.0), 0.56));
        sky = mix(uBottomColor, sky, smoothstep(-0.16, 0.06, h));

        // Sun / Moon disc & Mie atmospheric scattering glow
        float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
        float mie = pow(sunDot, 7.0) * 0.30 + pow(sunDot, 42.0) * 0.48;
        float disc = smoothstep(0.9982, 0.9994, sunDot);
        sky += uSunColor * (mie * (1.0 - 0.55 * uNightFactor) + disc * 1.35);

        // Soft stretched cirrus cloud bands above horizon (Song ink-wash wispy clouds)
        if (h > 0.03) {
          vec2 cloudUv = dir.xz / (h + 0.26) * 1.12;
          cloudUv.x += uTime * 0.007;
          cloudUv.y -= uTime * 0.003;
          float c1 = fbm(cloudUv * vec2(1.4, 0.65));
          float c2 = fbm(cloudUv * vec2(2.6, 1.2) + vec2(3.1, -1.4));
          float cloud = smoothstep(0.49, 0.80, c1 * 0.68 + c2 * 0.32);
          float horizonFade = smoothstep(0.03, 0.24, h) * smoothstep(0.95, 0.35, h);
          vec3 cloudCol = mix(uHorizonColor * 1.06, uSunColor * 1.05, pow(sunDot, 3.0) * 0.5);
          sky = mix(sky, cloudCol, cloud * horizonFade * uCloudOpacity);
        }

        // Subtle stars at night
        if (uNightFactor > 0.05 && h > 0.08) {
          vec2 starUv = floor(dir.xz / (h + 0.15) * 180.0);
          float star = step(0.9965, hash(starUv));
          float twinkle = 0.65 + 0.35 * sin(uTime * 2.5 + hash(starUv + 4.2) * 30.0);
          sky += vec3(0.85, 0.91, 1.0) * star * twinkle * uNightFactor * smoothstep(0.08, 0.35, h);
        }

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
}

/**
 * Custom animated GLSL shader for the Old Shu River Moat (古沭河):
 * layered ripples, Fresnel sky reflection, jade-emerald depth tint,
 * sun/moon glints, and warm architectural lantern shimmer at dusk/night.
 */
export function createMoatWaterMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uDeepColor: { value: new THREE.Color('#133e42') },
      uShallowColor: { value: new THREE.Color('#286464') },
      uSkyColor: { value: new THREE.Color('#a8cbe4') },
      uSpecColor: { value: new THREE.Color('#fff6e0') },
      uSunDir: { value: new THREE.Vector3(0.55, 0.72, 0.42).normalize() },
      uLanternGlow: { value: 0.25 },
      uFogColor: { value: new THREE.Color('#b7cedd') },
      uFogDensity: { value: 0.0036 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float w1 = sin(pos.x * 0.32 + uTime * 1.15) * 0.045;
        float w2 = cos(pos.y * 0.48 - uTime * 0.92) * 0.035;
        pos.z += w1 + w2;
        vec4 wp = modelMatrix * vec4(pos, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      uniform vec3 uSkyColor;
      uniform vec3 uSpecColor;
      uniform vec3 uSunDir;
      uniform float uLanternGlow;
      uniform vec3 uFogColor;
      uniform float uFogDensity;

      varying vec3 vWorldPos;
      varying vec2 vUv;

      float waveHeight(vec2 p, float t) {
        float h = 0.0;
        h += sin(p.x * 0.85 + p.y * 0.35 + t * 1.45) * 0.28;
        h += sin(p.x * -0.55 + p.y * 1.12 + t * 1.05) * 0.22;
        h += sin(p.x * 2.15 - p.y * 1.65 + t * 2.1) * 0.11;
        h += cos(p.x * 3.4 + p.y * 2.7 - t * 2.6) * 0.06;
        return h;
      }

      void main() {
        vec2 p = vWorldPos.xz;
        float eps = 0.14;
        float h0 = waveHeight(p, uTime);
        float hx = waveHeight(p + vec2(eps, 0.0), uTime);
        float hz = waveHeight(p + vec2(0.0, eps), uTime);
        vec3 normal = normalize(vec3((h0 - hx) * 0.36, 1.0, (h0 - hz) * 0.36));

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float ndotv = clamp(dot(normal, viewDir), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 3.6);

        // Bank edge shallowness using UV.y (0 and 1 are banks, 0.5 is center channel)
        float bankDist = min(vUv.y, 1.0 - vUv.y);
        float shallowMask = smoothstep(0.0, 0.24, bankDist);
        vec3 baseWater = mix(uShallowColor, uDeepColor, shallowMask);

        // Subtle flow highlight
        vec3 col = mix(baseWater, uSkyColor * 0.92, clamp(fresnel * 0.72 + 0.08, 0.0, 0.82));

        // Sun / Moon specular shimmer
        vec3 sunDir = normalize(uSunDir);
        vec3 halfVec = normalize(sunDir + viewDir);
        float spec = pow(max(dot(normal, halfVec), 0.0), 88.0);
        col += uSpecColor * spec * 1.15;

        // Warm reflected glow from Yingxunmen & bridge lanterns on water at dusk/night
        float gateAlign = exp(-pow(vWorldPos.x * 0.065, 2.0));
        float rippleGlow = 0.65 + 0.35 * sin(vWorldPos.z * 2.4 + uTime * 3.2 + h0 * 4.0);
        col += vec3(1.0, 0.56, 0.22) * gateAlign * rippleGlow * uLanternGlow * 0.16;

        // Subtle bank foam line
        float foam = (1.0 - smoothstep(0.0, 0.028, bankDist)) * (0.4 + 0.6 * sin(p.x * 1.9 + uTime * 1.8));
        col = mix(col, vec3(0.84, 0.88, 0.86), clamp(foam * 0.22, 0.0, 0.25));

        // Match exponential scene fog
        float dist = length(cameraPosition - vWorldPos);
        float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
        col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

        gl_FragColor = vec4(col, 0.94);
      }
    `,
  });
}

/**
 * Weather / Atmosphere GPU particle system:
 * Supports snowfall (mode 3), river mist wisps (mode 2),
 * dusk/night fireflies (mode 1), and sunlit drifting pollen/leaves (mode 0).
 */
export function createWeatherParticles(count = 900): {
  points: THREE.Points;
  material: THREE.ShaderMaterial;
} {
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 140;
    positions[i * 3 + 1] = Math.random() * 34;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 140 + 10;

    seeds[i * 3] = Math.random();
    seeds[i * 3 + 1] = Math.random();
    seeds[i * 3 + 2] = 0.5 + Math.random() * 1.2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uMode: { value: 0 }, // 0=pollen, 1=firefly, 2=mist, 3=snow
      uColor: { value: new THREE.Color('#fff5dc') },
      uSizeScale: { value: 1.0 },
      uOpacity: { value: 0.35 },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aSeed;
      uniform float uTime;
      uniform float uMode;
      uniform float uSizeScale;
      varying float vAlpha;

      void main() {
        vec3 p = position;
        float t = uTime;

        if (uMode > 2.5) {
          // Winter snow: falling diagonally with gentle wind swirl
          float fallSpeed = 2.4 + aSeed.x * 2.2;
          p.y = mod(p.y - t * fallSpeed, 34.0);
          p.x += sin(t * 0.9 + aSeed.y * 12.0) * 2.4 + mod(t * 1.6, 140.0);
          p.x = mod(p.x + 70.0, 140.0) - 70.0;
          p.z += cos(t * 0.7 + aSeed.x * 10.0) * 1.8;
          vAlpha = 0.85 * smoothstep(0.0, 2.0, p.y);
        } else if (uMode > 1.5) {
          // Morning mist wisps drifting slowly low over the moat and courtyard
          p.y = 0.8 + aSeed.x * 9.5 + sin(t * 0.3 + aSeed.y * 6.28) * 0.7;
          p.x = mod(p.x + t * (1.2 + aSeed.z * 0.5) + 70.0, 140.0) - 70.0;
          vAlpha = 0.24 * (0.6 + 0.4 * sin(t * 0.6 + aSeed.y * 10.0));
        } else if (uMode > 0.5) {
          // Dusk / night glowing fireflies & warm lantern motes
          p.y = 1.2 + aSeed.x * 14.0 + sin(t * 1.1 + aSeed.y * 12.0) * 1.2;
          p.x += sin(t * 0.55 + aSeed.x * 15.0) * 2.2;
          p.z += cos(t * 0.48 + aSeed.y * 15.0) * 2.2;
          vAlpha = 0.45 + 0.55 * sin(t * 2.8 + aSeed.z * 20.0);
        } else {
          // Clear day gentle drifting sunlit pollen
          p.y = 1.5 + aSeed.x * 18.0 + sin(t * 0.5 + aSeed.y * 8.0) * 1.0;
          p.x = mod(p.x + t * 0.85 + 70.0, 140.0) - 70.0;
          vAlpha = 0.32;
        }

        vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
        float baseSize = uMode > 2.5 ? 24.0 : (uMode > 1.5 ? 95.0 : (uMode > 0.5 ? 20.0 : 14.0));
        gl_PointSize = clamp(baseSize * aSeed.z * uSizeScale * (32.0 / max(1.0, -mvPos.z)), 2.0, 48.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float soft = smoothstep(0.5, 0.08, d);
        gl_FragColor = vec4(uColor, soft * vAlpha * uOpacity);
      }
    `,
  });

  const points = new THREE.Points(geo, material);
  points.frustumCulled = false;
  return { points, material };
}

/**
 * 程序化生成 2 张无缝可平铺（strictly periodic 2π）水波法线贴图：
 * - normalMapA：宽幅缓涌主波，表现前沭河与环城濠缓流势态
 * - normalMapB：细密交叉波鳞，与 A 反向斜角滚动并正弦交替融合（cross-fade）
 */
export function createWaterNormalTextures(): {
  normalMapA: THREE.CanvasTexture;
  normalMapB: THREE.CanvasTexture;
} {
  const makeNormalTex = (
    size: number,
    waves: Array<[number, number, number, number]>,
    strength: number,
  ): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const img = ctx.createImageData(size, size);
      const data = img.data;
      const heights = new Float32Array(size * size);
      const twoPi = Math.PI * 2;

      for (let y = 0; y < size; y++) {
        const v = (y / size) * twoPi;
        for (let x = 0; x < size; x++) {
          const u = (x / size) * twoPi;
          let h = 0;
          for (let w = 0; w < waves.length; w++) {
            const [fx, fy, amp, phase] = waves[w];
            h += Math.sin(u * fx + v * fy + phase) * amp;
          }
          heights[y * size + x] = h;
        }
      }

      for (let y = 0; y < size; y++) {
        const yPrev = (y - 1 + size) % size;
        const yNext = (y + 1) % size;
        for (let x = 0; x < size; x++) {
          const xPrev = (x - 1 + size) % size;
          const xNext = (x + 1) % size;
          const dx = (heights[y * size + xNext] - heights[y * size + xPrev]) * strength;
          const dy = (heights[yNext * size + x] - heights[yPrev * size + x]) * strength;
          let nx = -dx;
          let ny = -dy;
          let nz = 1.0;
          const invLen = 1.0 / Math.hypot(nx, ny, nz);
          nx *= invLen;
          ny *= invLen;
          nz *= invLen;

          const idx = (y * size + x) * 4;
          data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
          data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
          data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
          data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
    return tex;
  };

  // 图 A：宽波缓涌（低中频周期谐波）
  const normalMapA = makeNormalTex(
    256,
    [
      [1, 2, 0.34, 0.2],
      [2, -1, 0.28, 1.3],
      [3, 2, 0.16, 2.7],
      [-2, 4, 0.12, 4.1],
      [5, -3, 0.07, 0.9],
    ],
    2.4,
  );

  // 图 B：细密波鳞（中高频交叉涟漪）
  const normalMapB = makeNormalTex(
    256,
    [
      [3, -4, 0.24, 0.5],
      [-5, -2, 0.2, 2.1],
      [6, 5, 0.14, 3.8],
      [-7, 4, 0.1, 1.2],
      [9, -6, 0.06, 4.9],
      [-4, 8, 0.07, 2.9],
    ],
    2.8,
  );

  return { normalMapA, normalMapB };
}

/**
 * 全城 3D 沙盘双贴图交替动态水面 GLSL 材质：
 * - 两张无缝水波法线贴图反向斜角滚动 + 正弦交替融合（cross-fade），杜绝单图死板滑动
 * - 按世界坐标采样，前沭河、护城河与北苑荷池水波密度完全一致
 * - 菲涅尔天光反射 + 深浅青碧渐变 + 晴日碎金波光 + 暮夜城头灯火倒影 + 指数雾效
 */
export function createShipCityWaterMaterial(): {
  material: THREE.ShaderMaterial;
  textures: THREE.Texture[];
} {
  const { normalMapA, normalMapB } = createWaterNormalTextures();

  const material = new THREE.ShaderMaterial({
    transparent: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uNormalMapA: { value: normalMapA },
      uNormalMapB: { value: normalMapB },
      uDeepColor: { value: new THREE.Color('#164b4e') },
      uShallowColor: { value: new THREE.Color('#3b847c') },
      uSkyColor: { value: new THREE.Color('#d7e3db') },
      uSpecColor: { value: new THREE.Color('#fff6df') },
      uSunDir: { value: new THREE.Vector3(0.55, 0.72, 0.42).normalize() },
      uLanternGlow: { value: 0.25 },
      uFogColor: { value: new THREE.Color('#d8e0d6') },
      uFogDensity: { value: 0.00051 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform sampler2D uNormalMapA;
      uniform sampler2D uNormalMapB;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      uniform vec3 uSkyColor;
      uniform vec3 uSpecColor;
      uniform vec3 uSunDir;
      uniform float uLanternGlow;
      uniform vec3 uFogColor;
      uniform float uFogDensity;

      varying vec3 vWorldPos;

      vec3 unpackNormalXZ(vec3 mapSample, float scale) {
        vec3 n = mapSample * 2.0 - 1.0;
        return normalize(vec3(n.x * scale, 1.0, n.y * scale));
      }

      void main() {
        vec2 p = vWorldPos.xz;

        // 双层错速顺流波纹：主层顺流速度 0.045，次层偏转 18°、速度 0.028、尺度 1.7x，体现护城河/沭河清晰流向
        vec2 flowDir1 = vec2(0.96, 0.28);
        vec2 flowDir2 = vec2(0.84, 0.54); // 相对主层偏转 ~18°
        vec2 uvA1 = p * 0.017 - flowDir1 * (uTime * 0.045);
        vec2 uvA2 = (mat2(0.951, -0.309, 0.309, 0.951) * p) * 0.0289 - flowDir2 * (uTime * 0.028);
        vec2 uvB1 = p * 0.036 - flowDir1 * (uTime * 0.052);
        vec2 uvB2 = (mat2(0.951, 0.309, -0.309, 0.951) * p) * 0.048 - flowDir2 * (uTime * 0.032);

        vec3 nA1 = unpackNormalXZ(texture2D(uNormalMapA, uvA1).rgb, 0.44);
        vec3 nA2 = unpackNormalXZ(texture2D(uNormalMapA, uvA2).rgb, 0.36);
        vec3 nB1 = unpackNormalXZ(texture2D(uNormalMapB, uvB1).rgb, 0.32);
        vec3 nB2 = unpackNormalXZ(texture2D(uNormalMapB, uvB2).rgb, 0.26);

        // 叠加一层大尺度慢速水流丝带感，让高空俯视也能一眼看出水系流向
        float ribbonFlow = 0.5 + 0.5 * sin(dot(p, vec2(-0.28, 0.96)) * 0.14 + sin(dot(p, flowDir1) * 0.03 - uTime * 0.65) * 2.2);
        float altWave = 0.5 + 0.5 * sin(uTime * 0.58 + p.x * 0.011 - p.y * 0.009);
        float altFine = 0.5 + 0.5 * cos(uTime * 0.76 - p.x * 0.014 + p.y * 0.013);
        vec3 nPrimary = normalize(mix(nA1, nA2, 0.42 + 0.18 * altWave));
        vec3 nSecondary = normalize(mix(nB1, nB2, altFine));
        vec3 normal = normalize(mix(nPrimary, nSecondary, 0.36 + 0.24 * altWave));

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float ndotv = clamp(dot(normal, viewDir), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 3.2);

        // 估算河道中心至驳岸的相对浅深带（利用水体波纹尺度与微起伏近似近岸浅滩 + 深水沉墨 #1E3635）
        float shoreWave = clamp(0.46 + nPrimary.x * 0.85 + nSecondary.z * 0.48 + (ribbonFlow - 0.5) * 0.18, 0.0, 1.0);
        float pseudoDepth = clamp(0.35 + shoreWave * 0.95 + (ribbonFlow - 0.5) * 0.25, 0.15, 1.55);
        float shallowMask = 1.0 - smoothstep(0.18, 0.62, pseudoDepth);
        vec3 deepInkWater = vec3(0.118, 0.212, 0.208); // 深石青/黛绿 #1E3635
        vec3 shallowClear = vec3(0.34, 0.42, 0.32);   // 浅清黄绿透底感
        float waveShade = clamp(0.5 + normal.x * 1.55 + normal.z * 1.25, 0.0, 1.0);
        vec3 baseWater = mix(deepInkWater, mix(uDeepColor * 0.92, uShallowColor, 0.30 + 0.52 * waveShade), 0.55 + 0.25 * ribbonFlow);
        baseWater = mix(baseWater, shallowClear, shallowMask * 0.34);

        // 压低菲涅尔天光泛白比例（俯瞰显石绿深邃，平视温和映天光，杜绝“河被天覆盖”）
        vec3 col = mix(baseWater, uSkyColor * 0.92, clamp(fresnel * 0.30 + 0.04, 0.0, 0.34));

        // 暖宣纸淡白宋画水墨涟漪勾线（浅滩与波峰处柔和呈现）
        // 用两层法线的局部波峰形成碎光，拉远后淡出，避免等深线状闭环。
        float nearWater = 1.0 - smoothstep(45.0, 320.0, length(cameraPosition - vWorldPos));
        float inkRipple = smoothstep(0.075, 0.18, dot(normal.xz, flowDir1) + nSecondary.z * 0.32);
        float fleck = texture2D(uNormalMapA, vec2(dot(p,flowDir1)*0.003, dot(p,vec2(-0.28,0.96))*0.019) - uTime*vec2(0.005,0.009)).x;
        float glint = smoothstep(0.55, 0.82, fleck) * (0.018 + ribbonFlow * 0.045);
        col = mix(col, vec3(0.86, 0.84, 0.78), glint + inkRipple * (0.035 + 0.095 * nearWater));

        // Broken, wind-aligned reflections. Avoid contour rings at aerial distances.
        float wash = texture2D(uNormalMapB, vec2(p.x * 0.0018, p.y * 0.004) + uTime * 0.001).g;
        col = mix(col, vec3(0.37,0.52,0.49), (0.09 + 0.17 * smoothstep(0.29, 0.72, wash)) * (1.0 - uLanternGlow * 0.42));
        col += uSpecColor * smoothstep(0.51, 0.78, fleck) * (0.027 + 0.012 * nearWater);
        // 5 座桥梁桥洞下深暗倒影压暗（文峰桥、聚奎桥、东兴桥、西关桥、迎恩桥）
        float b1 = smoothstep(16.0, 4.0, abs(p.x + 8.05)) * smoothstep(48.0, 20.0, abs(p.y - 260.0));
        float b2 = smoothstep(14.0, 3.5, abs(p.x - 324.81)) * smoothstep(42.0, 16.0, abs(p.y - 161.93));
        float b3 = smoothstep(26.0, 8.0, abs(p.x - 644.1)) * smoothstep(14.0, 4.0, abs(p.y - 59.32));
        float b4 = smoothstep(26.0, 8.0, abs(p.x + 671.72)) * smoothstep(13.0, 3.5, abs(p.y - 59.32));
        float b5 = smoothstep(14.0, 3.0, abs(p.x - 960.0)) * smoothstep(12.0, 3.0, abs(p.y - 62.0));
        float underBridge = clamp(b1 + b2 + b3 + b4 + b5, 0.0, 1.0);
        col *= (1.0 - underBridge * 0.46);

        // 日光/月光双层碎金波鳞高光（桥洞下自动熄灭高光）
        vec3 sunDir = normalize(uSunDir);
        vec3 halfVec = normalize(sunDir + viewDir);
        float specBroad = pow(max(dot(normal, halfVec), 0.0), 34.0) * 0.24 * (1.0 - underBridge * 0.85);
        float specSharp = pow(max(dot(normal, halfVec), 0.0), 140.0) * 0.95 * (1.0 - underBridge * 0.92);
        col += uSpecColor * (specBroad + specSharp);

        // 暮色/夜景城头与桥畔暖金灯火波影
        float cityProximity = exp(-dot(p - vec2(0.0, 120.0), p - vec2(0.0, 120.0)) / 420000.0);
        float lanternRipple = 0.55 + 0.45 * sin(p.x * 0.16 + p.y * 0.12 + uTime * 2.6 + normal.x * 6.0);
        col += vec3(1.0, 0.58, 0.24) * cityProximity * lanternRipple * uLanternGlow * 0.11;

        // 匹配 THREE.FogExp2 指数距离雾（轻微保色，防止近中景水域发灰泛白）
        float dist = length(cameraPosition - vWorldPos);
        float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
        col = mix(col, uFogColor, clamp(fogFactor * 0.92, 0.0, 0.96));

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  return { material, textures: [normalMapA, normalMapB] };
}

/**
 * 程序化生成 2 张写实透明叶簇贴图（带自然 Alpha 镂空叶隙、深浅叶色层次与细枝）：
 * - willowTex：护城河垂柳（垂挂细长柳丝 + 嫩绿碎叶）
 * - canopyTex：古槐/古柏浓荫叶簇（错落叶团 + 锯齿自然边缘）
 */
export type TreeSpeciesKind = 'willow' | 'cypress' | 'scholar' | 'pine' | 'blossom';

export function createFoliageCardTextures(): {
  willowTex: THREE.CanvasTexture;
  canopyTex: THREE.CanvasTexture;
  pineTex: THREE.CanvasTexture;
  blossomTex: THREE.CanvasTexture;
} {
  const mulberry32 = (seed: number) => {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const toFoliageTexture = (canvas: HTMLCanvasElement): THREE.CanvasTexture => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  };

  // 贴图 A：垂柳细丝叶幕（256×256 透明底）
  const willowCanvas = document.createElement('canvas');
  willowCanvas.width = 256;
  willowCanvas.height = 256;
  const wCtx = willowCanvas.getContext('2d');
  if (wCtx) {
    const rand = mulberry32(176601);
    wCtx.clearRect(0, 0, 256, 256);

    // 顶部隐约细枝框架
    wCtx.strokeStyle = 'rgba(72, 60, 44, 0.72)';
    wCtx.lineCap = 'round';
    for (let b = 0; b < 7; b++) {
      const bx = 54 + b * 24 + (rand() - 0.5) * 14;
      wCtx.lineWidth = 2.2;
      wCtx.beginPath();
      wCtx.moveTo(128, 72);
      wCtx.quadraticCurveTo((128 + bx) * 0.5, 22 + rand() * 18, bx, 64 + rand() * 26);
      wCtx.stroke();
    }

    // 多条自然下垂的柳枝与成串柳叶
    const leafColors = ['#3f6132', '#4f763b', '#638c46', '#7ba352', '#90b45f'];
    for (let s = 0; s < 38; s++) {
      const t = s / 37;
      const sx = 24 + t * 208 + (rand() - 0.5) * 14;
      const crownArch = Math.pow((sx - 128) / 118, 2);
      const startY = 20 + crownArch * 56 + rand() * 16;
      const strandLen = 110 + (1 - crownArch * 0.55) * 98 + rand() * 28;
      const sway = (rand() - 0.5) * 26;

      // 细柳丝主脉
      wCtx.strokeStyle = 'rgba(84, 114, 56, 0.58)';
      wCtx.lineWidth = 1.25;
      wCtx.beginPath();
      wCtx.moveTo(sx, startY);
      wCtx.quadraticCurveTo(sx + sway * 0.6, startY + strandLen * 0.52, sx + sway, Math.min(248, startY + strandLen));
      wCtx.stroke();

      // 沿柳丝密布细长披针形柳叶
      const leafSteps = 12 + Math.floor(rand() * 8);
      for (let k = 0; k < leafSteps; k++) {
        const f = k / leafSteps;
        const inv = 1 - f;
        const lx = inv * inv * sx + 2 * inv * f * (sx + sway * 0.6) + f * f * (sx + sway);
        const ly = startY + f * Math.min(248 - startY, strandLen);
        const side = k % 2 === 0 ? 1 : -1;
        const ang = Math.PI * 0.5 + side * (0.28 + rand() * 0.32);
        const len = 8 + rand() * 6;
        const wid = 2.3 + rand() * 1.4;
        // 顶部受光偏亮、底部阴影略深
        const colIdx = Math.min(
          leafColors.length - 1,
          Math.max(0, Math.floor((1 - f * 0.65) * leafColors.length + (rand() - 0.45) * 1.4)),
        );
        wCtx.save();
        wCtx.translate(lx + side * 2.2, ly);
        wCtx.rotate(ang);
        wCtx.fillStyle = leafColors[colIdx];
        wCtx.beginPath();
        wCtx.ellipse(0, 0, len * 0.5, wid * 0.5, 0, 0, Math.PI * 2);
        wCtx.fill();
        wCtx.restore();
      }
    }
  }
  const willowTex = new THREE.CanvasTexture(willowCanvas);
  willowTex.colorSpace = THREE.SRGBColorSpace;
  willowTex.minFilter = THREE.LinearMipmapLinearFilter;
  willowTex.magFilter = THREE.LinearFilter;
  willowTex.needsUpdate = true;

  // 贴图 B：浓密古槐/古柏叶簇（256×256 透明底）
  const canopyCanvas = document.createElement('canvas');
  canopyCanvas.width = 256;
  canopyCanvas.height = 256;
  const cCtx = canopyCanvas.getContext('2d');
  if (cCtx) {
    const rand = mulberry32(176602);
    cCtx.clearRect(0, 0, 256, 256);

    // 底部中心小枝干
    cCtx.strokeStyle = 'rgba(68, 52, 38, 0.85)';
    cCtx.lineCap = 'round';
    cCtx.lineWidth = 4.5;
    cCtx.beginPath();
    cCtx.moveTo(128, 240);
    cCtx.lineTo(128, 128);
    cCtx.stroke();
    for (let b = 0; b < 5; b++) {
      const ang = -Math.PI * 0.82 + (b / 4) * Math.PI * 0.64;
      cCtx.lineWidth = 2.4;
      cCtx.beginPath();
      cCtx.moveTo(128, 165 - b * 8);
      cCtx.lineTo(128 + Math.cos(ang) * 58, 155 + Math.sin(ang) * 58);
      cCtx.stroke();
    }

    // 7 组错落叶团，由暗底叶到亮顶叶分层点画，呈现蓬松叶隙
    const clusters: Array<[number, number, number]> = [
      [128, 72, 54],
      [82, 108, 48],
      [174, 106, 48],
      [68, 156, 44],
      [188, 154, 44],
      [128, 146, 56],
      [112, 188, 38],
      [152, 186, 38],
    ];
    const palette = ['#253d28', '#314f31', '#3e6438', '#507b42', '#68934e', '#7fa85c'];

    for (let layer = 0; layer < 2; layer++) {
      for (const [cx, cy, r] of clusters) {
        const count = layer === 0 ? 48 : 34;
        for (let i = 0; i < count; i++) {
          const a = rand() * Math.PI * 2;
          const dist = Math.sqrt(rand()) * r;
          const lx = cx + Math.cos(a) * dist;
          const ly = cy + Math.sin(a) * dist * 0.92;
          const rx = 5.5 + rand() * 7.5;
          const ry = 3.2 + rand() * 4.5;
          const rot = rand() * Math.PI;
          // 顶部及外侧偏亮，底部及内侧偏暗
          const lightScore = (1 - ly / 245) * 0.72 + layer * 0.25 + (rand() - 0.4) * 0.25;
          const ci = Math.min(palette.length - 1, Math.max(0, Math.floor(lightScore * palette.length)));
          cCtx.save();
          cCtx.translate(lx, ly);
          cCtx.rotate(rot);
          cCtx.fillStyle = palette[ci];
          cCtx.beginPath();
          cCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          cCtx.fill();
          cCtx.restore();
        }
      }
    }
  }
  const canopyTex = toFoliageTexture(canopyCanvas);

  // 贴图 C：古松/宝塔松柏层叠针叶枝盘（256×256 透明底）
  const pineCanvas = document.createElement('canvas');
  pineCanvas.width = 256;
  pineCanvas.height = 256;
  const pCtx = pineCanvas.getContext('2d');
  if (pCtx) {
    const rand = mulberry32(176603);
    pCtx.clearRect(0, 0, 256, 256);
    pCtx.strokeStyle = 'rgba(60, 44, 34, 0.88)';
    pCtx.lineCap = 'round';
    pCtx.lineWidth = 4;
    pCtx.beginPath();
    pCtx.moveTo(128, 242);
    pCtx.lineTo(128, 72);
    pCtx.stroke();

    const tiers: Array<[number, number, number, number]> = [
      [128, 48, 34, 18],
      [96, 86, 48, 22],
      [160, 88, 46, 22],
      [82, 134, 58, 26],
      [174, 136, 56, 25],
      [128, 128, 52, 24],
      [108, 180, 62, 26],
      [154, 182, 58, 25],
    ];
    const pinePalette = ['#1d3426', '#264230', '#315239', '#3f6443', '#4e774f'];
    for (const [cx, cy, rx0, ry0] of tiers) {
      for (let i = 0; i < 44; i++) {
        const ang = rand() * Math.PI * 2;
        const rad = Math.sqrt(rand());
        const px = cx + Math.cos(ang) * rx0 * rad;
        const py = cy + Math.sin(ang) * ry0 * rad;
        const needleAngle = -Math.PI * 0.5 + (rand() - 0.5) * 2.1;
        const len = 7 + rand() * 8;
        const ci = Math.min(pinePalette.length - 1, Math.max(0, Math.floor((1 - py / 245) * 3.8 + rand() * 1.4)));
        pCtx.strokeStyle = pinePalette[ci];
        pCtx.lineWidth = 1.6 + rand() * 0.8;
        pCtx.beginPath();
        pCtx.moveTo(px, py);
        pCtx.lineTo(px + Math.cos(needleAngle) * len, py + Math.sin(needleAngle) * len);
        pCtx.stroke();
      }
    }
  }
  const pineTex = toFoliageTexture(pineCanvas);

  // 贴图 D：沭阳花木/海棠嫩叶缀淡粉花簇（256×256 透明底）
  const blossomCanvas = document.createElement('canvas');
  blossomCanvas.width = 256;
  blossomCanvas.height = 256;
  const bCtx = blossomCanvas.getContext('2d');
  if (bCtx) {
    const rand = mulberry32(176604);
    bCtx.clearRect(0, 0, 256, 256);
    bCtx.strokeStyle = 'rgba(84, 66, 50, 0.8)';
    bCtx.lineCap = 'round';
    bCtx.lineWidth = 3;
    bCtx.beginPath();
    bCtx.moveTo(128, 240);
    bCtx.lineTo(128, 134);
    bCtx.stroke();
    for (let b = 0; b < 4; b++) {
      const a = -Math.PI * 0.8 + (b / 3) * Math.PI * 0.6;
      bCtx.lineWidth = 1.8;
      bCtx.beginPath();
      bCtx.moveTo(128, 168 - b * 6);
      bCtx.lineTo(128 + Math.cos(a) * 64, 158 + Math.sin(a) * 64);
      bCtx.stroke();
    }
    const leafGreens = ['#4f7843', '#638f4d', '#7aa45a', '#92b66c'];
    const flowerColors = ['#f6efe9', '#eed7d7', '#e7c3ca', '#dfd2eb'];
    for (let i = 0; i < 165; i++) {
      const a = rand() * Math.PI * 2;
      const d = Math.sqrt(rand()) * 84;
      const lx = 128 + Math.cos(a) * d;
      const ly = 124 + Math.sin(a) * d * 0.86;
      bCtx.save();
      bCtx.translate(lx, ly);
      bCtx.rotate(rand() * Math.PI);
      bCtx.fillStyle = leafGreens[Math.floor(rand() * leafGreens.length)];
      bCtx.beginPath();
      bCtx.ellipse(0, 0, 5 + rand() * 5, 2.8 + rand() * 2.5, 0, 0, Math.PI * 2);
      bCtx.fill();
      bCtx.restore();
    }
    for (let i = 0; i < 72; i++) {
      const a = rand() * Math.PI * 2;
      const d = Math.sqrt(rand()) * 80;
      const fx = 128 + Math.cos(a) * d;
      const fy = 116 + Math.sin(a) * d * 0.82;
      bCtx.fillStyle = flowerColors[Math.floor(rand() * flowerColors.length)];
      bCtx.beginPath();
      bCtx.arc(fx, fy, 2.4 + rand() * 2.6, 0, Math.PI * 2);
      bCtx.fill();
    }
  }
  const blossomTex = toFoliageTexture(blossomCanvas);

  return { willowTex, canopyTex, pineTex, blossomTex };
}

/** 将若干简单 BufferGeometry 合并为单个非索引 BufferGeometry（保持 position / normal / uv 完整） */
function mergeSimpleGeometries(geometries: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const nonIndexed = geometries.map((g) => (g.index ? g.toNonIndexed() : g.clone()));
  let totalVerts = 0;
  for (const g of nonIndexed) {
    totalVerts += g.attributes.position.count;
  }

  const posArr = new Float32Array(totalVerts * 3);
  const normArr = new Float32Array(totalVerts * 3);
  const uvArr = new Float32Array(totalVerts * 2);

  let vOffset = 0;
  for (const g of nonIndexed) {
    if (!g.attributes.normal) g.computeVertexNormals();
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const i3 = (vOffset + i) * 3;
      const i2 = (vOffset + i) * 2;
      posArr[i3] = p.getX(i);
      posArr[i3 + 1] = p.getY(i);
      posArr[i3 + 2] = p.getZ(i);
      normArr[i3] = n.getX(i);
      normArr[i3 + 1] = n.getY(i);
      normArr[i3 + 2] = n.getZ(i);
      if (u) {
        uvArr[i2] = u.getX(i);
        uvArr[i2 + 1] = u.getY(i);
      }
    }
    vOffset += p.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normArr, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  return merged;
}

/**
 * 构建写实交叉叶簇树原型几何（树干分枝 + 两套交替角度的透明叶簇卡片群）：
 * - 叶簇层 A（0°/60°/120° + 穹顶斜片）绑定贴图 A
 * - 叶簇层 B（30°/90°/150° + 错位顶片）绑定贴图 B
 * 两张叶簇贴图交错排布，鸟瞰和低空漫游均饱满立体、无纸片感且 Draw Call 极低
 */
export function buildRealisticTreeGeometryParts(kind: TreeSpeciesKind): {
  trunkGeo: THREE.BufferGeometry;
  leafGeoA: THREE.BufferGeometry;
  leafGeoB: THREE.BufferGeometry;
} {
  const trunkParts: THREE.BufferGeometry[] = [];
  const makeCard = (
    w: number,
    h: number,
    rotY: number,
    tiltX: number,
    posY: number,
    radialOffset: number,
    offsetX = 0,
    offsetZ = 0,
  ): THREE.BufferGeometry => {
    const g = new THREE.PlaneGeometry(w, h, 1, 1);
    if (tiltX !== 0) g.rotateX(tiltX);
    g.rotateY(rotY);
    g.translate(
      offsetX + Math.sin(rotY) * radialOffset,
      posY,
      offsetZ + Math.cos(rotY) * radialOffset,
    );
    return g;
  };
  const makeCap = (size: number, rotX: number, rotY: number, posY: number, ox = 0, oz = 0): THREE.BufferGeometry => {
    const cap = new THREE.PlaneGeometry(size, size, 1, 1);
    cap.rotateX(rotX);
    cap.rotateY(rotY);
    cap.translate(ox, posY, oz);
    return cap;
  };

  const partsA: THREE.BufferGeometry[] = [];
  const partsB: THREE.BufferGeometry[] = [];

  if (kind === 'willow') {
    // 垂柳：弯斜主干 + 宽幅低垂帘状柳丝
    const trunkH = 4.4;
    const mainTrunk = new THREE.CylinderGeometry(0.16, 0.34, trunkH, 6);
    mainTrunk.rotateZ(0.08);
    mainTrunk.translate(0.15, trunkH * 0.5, 0);
    trunkParts.push(mainTrunk);
    for (let b = 0; b < 3; b++) {
      const ang = (b / 3) * Math.PI * 2 + 0.3;
      const branch = new THREE.CylinderGeometry(0.06, 0.13, 2.8, 5);
      branch.translate(0, 1.4, 0);
      branch.rotateZ(0.6);
      branch.rotateY(ang);
      branch.translate(0.15, trunkH * 0.78, 0);
      trunkParts.push(branch);
    }
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI;
      partsA.push(makeCard(7.8, 6.8, a, 0.12, 5.4, 0.45));
      partsB.push(makeCard(7.1, 6.2, a + Math.PI / 6, -0.14, 5.9, -0.35));
    }
    partsA.push(makeCap(7.2, -Math.PI * 0.42, 0.35, 7.7));
    partsB.push(makeCap(6.4, -Math.PI * 0.46, 1.9, 8.2));
  } else if (kind === 'cypress') {
    // 宝塔古柏：笔直高瘦主干 + 下宽中收上尖塔冠（贴合坛庙庄严）
    const trunkH = 5.0;
    const mainTrunk = new THREE.CylinderGeometry(0.12, 0.3, trunkH, 6);
    mainTrunk.translate(0, trunkH * 0.5, 0);
    trunkParts.push(mainTrunk);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI;
      partsA.push(makeCard(4.6, 8.8, a, 0.05, 6.4, 0.16));
      partsB.push(makeCard(3.8, 7.4, a + Math.PI / 6, -0.05, 7.8, -0.12));
    }
    partsA.push(makeCap(4.4, -Math.PI * 0.46, 0.4, 6.6));
    partsB.push(makeCap(3.2, -Math.PI * 0.48, 1.8, 9.2));
    partsA.push(makeCap(2.1, -Math.PI * 0.49, 0.9, 10.7));
  } else if (kind === 'scholar') {
    // 古槐/老榆：粗壮曲折 4 分叉老干 + 宽阔不规则多团块高伞冠
    const trunkH = 4.6;
    const mainTrunk = new THREE.CylinderGeometry(0.24, 0.46, trunkH, 7);
    mainTrunk.rotateX(0.05);
    mainTrunk.translate(0, trunkH * 0.5, 0);
    trunkParts.push(mainTrunk);
    for (let b = 0; b < 4; b++) {
      const ang = (b / 4) * Math.PI * 2 + 0.45;
      const bLen = 3.2 + (b % 2) * 0.45;
      const branch = new THREE.CylinderGeometry(0.09, 0.18, bLen, 5);
      branch.translate(0, bLen * 0.5, 0);
      branch.rotateZ(0.64);
      branch.rotateY(ang);
      branch.translate(0, trunkH * 0.78, 0);
      trunkParts.push(branch);
    }
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI;
      partsA.push(makeCard(7.8, 6.4, a, 0.1, 6.8, 0.4));
      partsB.push(makeCard(7.2, 5.8, a + Math.PI / 5, -0.12, 7.6, -0.3));
    }
    partsA.push(makeCap(7.4, -Math.PI * 0.44, 0.3, 8.9, 0.4, 0.2));
    partsB.push(makeCap(6.6, -Math.PI * 0.46, 1.7, 9.7, -0.5, -0.25));
  } else if (kind === 'pine') {
    // 迎客古松：斜展主干 + 3 盘高低错落平展松针盘
    const trunkH = 5.4;
    const mainTrunk = new THREE.CylinderGeometry(0.16, 0.34, trunkH, 6);
    mainTrunk.rotateZ(-0.14);
    mainTrunk.translate(-0.26, trunkH * 0.5, 0);
    trunkParts.push(mainTrunk);
    for (let b = 0; b < 3; b++) {
      const ang = b * 2.1 + 0.4;
      const branch = new THREE.CylinderGeometry(0.07, 0.13, 2.7, 5);
      branch.translate(0, 1.35, 0);
      branch.rotateZ(0.95);
      branch.rotateY(ang);
      branch.translate(-0.2, 3.6 + b * 0.85, 0);
      trunkParts.push(branch);
    }
    partsA.push(makeCard(6.2, 4.4, 0.4, 0.08, 5.6, 0.5, 0.5, 0));
    partsB.push(makeCard(5.8, 4.0, 1.9, -0.08, 6.8, 0.4, -0.4, 0.3));
    partsA.push(makeCard(5.2, 3.8, 1.0, 0.06, 8.1, 0.2));
    partsA.push(makeCap(6.4, -Math.PI * 0.48, 0.2, 6.4, 0.7, 0.1));
    partsB.push(makeCap(5.6, -Math.PI * 0.47, 1.5, 7.7, -0.5, 0.2));
    partsA.push(makeCap(4.8, -Math.PI * 0.49, 2.4, 9.2, 0.1, -0.2));
  } else {
    // 花木/海棠：低矮多枝小乔木 + 轻盈圆润花冠
    const trunkH = 3.0;
    const mainTrunk = new THREE.CylinderGeometry(0.11, 0.22, trunkH, 6);
    mainTrunk.translate(0, trunkH * 0.5, 0);
    trunkParts.push(mainTrunk);
    for (let b = 0; b < 3; b++) {
      const ang = (b / 3) * Math.PI * 2 + 0.9;
      const branch = new THREE.CylinderGeometry(0.05, 0.1, 2.1, 5);
      branch.translate(0, 1.05, 0);
      branch.rotateZ(0.55);
      branch.rotateY(ang);
      branch.translate(0, trunkH * 0.72, 0);
      trunkParts.push(branch);
    }
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI;
      partsA.push(makeCard(5.2, 4.6, a, 0.1, 4.3, 0.2));
      partsB.push(makeCard(4.7, 4.2, a + Math.PI / 6, -0.1, 4.8, -0.15));
    }
    partsA.push(makeCap(5.0, -Math.PI * 0.44, 0.6, 5.9));
    partsB.push(makeCap(4.3, -Math.PI * 0.47, 2.1, 6.4));
  }

  return {
    trunkGeo: mergeSimpleGeometries(trunkParts),
    leafGeoA: mergeSimpleGeometries(partsA),
    leafGeoB: mergeSimpleGeometries(partsB),
  };
}

/**
 * 带微风轻摆（顶点着色器）的透明叶簇材质：
 * - alphaTest 裁剪透明叶隙，兼容深度缓冲与阴影投射，无透明排序穿透问题
 * - 树根固定、树梢按实例世界坐标异相轻摆
 */
export function createWindFoliageMaterial(
  map: THREE.Texture,
  windTimeUniform: { value: number },
  tintHex: string,
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    map,
    color: new THREE.Color(tintHex),
    alphaTest: 0.34,
    side: THREE.DoubleSide,
    roughness: 0.86,
    metalness: 0.0,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = windTimeUniform;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uWindTime;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float canopyWeight = clamp((position.y - 1.8) * 0.14, 0.0, 1.0);
        float instPhase = 0.0;
        #ifdef USE_INSTANCING
          instPhase = instanceMatrix[3].x * 0.09 + instanceMatrix[3].z * 0.11;
        #endif
        float swayX = sin(uWindTime * 1.45 + instPhase + position.y * 0.35) * 0.24 * canopyWeight;
        float swayZ = cos(uWindTime * 1.12 + instPhase * 1.3 + position.x * 0.3) * 0.18 * canopyWeight;
        transformed.x += swayX;
        transformed.z += swayZ;`,
      );
  };
  mat.customProgramCacheKey = () => 'shipcity-wind-foliage-v1';

  return mat;
}

/**
 * 青绿水墨远山环 ShaderMaterial（360° 无缝山脊轮廓 + 宋画石青/石绿矿彩渐变 + 底部宣纸雾霭融接）
 */
export function createInkMountainRingMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    fog: false,
    uniforms: {
      uFarRidgeColor: { value: new THREE.Color('#6f969d') },
      uMidRidgeColor: { value: new THREE.Color('#5a867c') },
      uFogColor: { value: new THREE.Color('#d8e0d6') },
      uOpacity: { value: 0.76 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uFarRidgeColor;
      uniform vec3 uMidRidgeColor;
      uniform vec3 uFogColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      float hash2(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash2(i), hash2(i + vec2(1.0, 0.0)), u.x),
          mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm2(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise2(p);
          p = p * 2.05 + vec2(2.3, 5.7);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 dirXZ = normalize(vWorldPos.xz + vec2(1e-5, 0.0));
        // 环绕圆周连续坐标，避免接缝
        vec2 pFar = dirXZ * 3.1 + vec2(1.4, -2.1);
        vec2 pMid = dirXZ * 5.6 + vec2(-3.2, 4.7);

        float farRidge = 0.24 + 0.34 * fbm2(pFar) + 0.07 * sin(dirXZ.x * 5.0 + dirXZ.y * 3.0);
        float midRidge = 0.14 + 0.24 * fbm2(pMid) + 0.04 * cos(dirXZ.y * 7.0 - dirXZ.x * 4.0);

        float farMask = smoothstep(farRidge + 0.015, farRidge - 0.015, vUv.y);
        float midMask = smoothstep(midRidge + 0.012, midRidge - 0.012, vUv.y);
        float ridgeAlpha = max(farMask * 0.72, midMask * 0.96);
        if (ridgeAlpha <= 0.005) discard;

        // 山脚向地平线宣纸雾平滑融合，山峰略带水墨晕染
        float baseMist = smoothstep(0.02, 0.22, vUv.y);
        vec3 colFar = mix(uFogColor, uFarRidgeColor, 0.45 + 0.45 * baseMist);
        vec3 colMid = mix(uFogColor, uMidRidgeColor, 0.35 + 0.65 * baseMist);
        vec3 finalCol = mix(colFar, colMid, midMask);
        finalCol = mix(uFogColor, finalCol, smoothstep(0.0, 0.14, vUv.y));

        gl_FragColor = vec4(finalCol, ridgeAlpha * uOpacity);
      }
    `,
  });
}

export type CityArchShaderRole = 'building' | 'roof' | 'wall' | 'ground' | 'stone';

/**
 * 零额外贴图内存的建筑/屋瓦/城墙/道路宏观细节与百年风化注入：
 * - building：三段式重风化（檐下黑褐色竖向雨水垂流渍 + 中段灰皮剥落露旧青砖 + 墙脚 0..1.15m 泥碱暗苔）
 * - roof：小青瓦焦墨/旧铅灰/北坡青苔破色 + 蓝色通道硬钳位（roofCol.b <= roofCol.r + 0.035，彻底杜绝塑料蓝顶）
 * - wall：青砖民居与明砖城墙竖向雨渍、砖缝冷暖微差与墙基微苔
 * - stone：古街青石板微潮光泽变化（粗糙度贴图调制）+ 路缘靠墙根青苔泥灰压暗
 * - ground：城外官道车辙压实带 + 路心枯绿野草带 + 细碎砂砾土晕
 */
export function enhanceCityArchMaterial(
  mat: THREE.MeshStandardMaterial,
  role: CityArchShaderRole,
  windTimeUniform?: { value: number },
  wetnessUniform?: { value: number },
  groundWear?: THREE.Texture,
  soil?: THREE.Texture,
): void {
  if (mat.userData.__cityArchEnhanced) return;
  mat.userData.__cityArchEnhanced = true;

  const isField = mat.name.includes('M_City_TerrainEarth');
  const isGround = role === 'ground';
  const isRoad = mat.name.includes('M_City_Road');
  const useWear=!!groundWear && !!soil && (isRoad || isField || mat.name.includes('M_City_UrbanGround'));
  const isWall = role === 'wall';
  const isRoof = role === 'roof';
  const isStone = role === 'stone';
  const isDirtRoad = isGround && (mat.name.includes('RoadDirt') || mat.name.includes('Dirt'));
  if (isRoof && mat.normalMap) {
    mat.normalScale.set(1.5, 1.5);
  }
  const mossStrength = isGround || isRoof ? 0.0 : isWall ? 0.24 : isStone ? 0.16 : 0.14;
  const macroContrast = isGround ? 0.16 : isWall ? 0.13 : isRoof ? 0.14 : 0.10;

  mat.onBeforeCompile = (shader) => {
    if(useWear) {
      shader.uniforms.uGroundWear={value:groundWear};
      shader.uniforms.uSoil={value:soil};
    }
    shader.uniforms.uCloudTime = windTimeUniform || { value: 0 };
    shader.uniforms.uWetness = wetnessUniform || { value: 0 };
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uCloudTime;
        uniform float uWetness;
        varying vec3 vCityWorldPos;
        varying vec3 vCityWorldNormal;
        varying vec3 vCityLocalPos;
        varying vec2 vCityUv;`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vCityLocalPos = position;
        #ifdef USE_UV
          vCityUv = uv;
        #else
          vCityUv = vec2(0.5);
        #endif
        vec4 cityWp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          cityWp = instanceMatrix * cityWp;
        #endif
        cityWp = modelMatrix * cityWp;
        vCityWorldPos = cityWp.xyz;
        vec3 cityWn = objectNormal;
        #ifdef USE_INSTANCING
          cityWn = mat3(instanceMatrix) * cityWn;
        #endif
        vCityWorldNormal = normalize(mat3(modelMatrix) * cityWn);`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uCloudTime;
        uniform float uWetness;
        varying vec3 vCityWorldPos;
        varying vec3 vCityWorldNormal;
        varying vec3 vCityLocalPos;
        varying vec2 vCityUv;
        ${useWear ? 'uniform sampler2D uGroundWear; uniform sampler2D uSoil;' : ''}
        float cityMacroHash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float cityMacroNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(cityMacroHash(i), cityMacroHash(i + vec2(1.0, 0.0)), u.x),
            mix(cityMacroHash(i + vec2(0.0, 1.0)), cityMacroHash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }
        float cityMacroFbm(vec2 p) {
          return cityMacroNoise(p) * 0.65 + cityMacroNoise(p * 2.13 + vec2(4.1, 7.3)) * 0.35;
        }`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float m24 = cityMacroFbm(vCityWorldPos.xz * 0.042);
        float m76 = cityMacroNoise(vCityWorldPos.xz * 0.013 + vec2(11.3, 5.7));
        float macroShade = 1.0 + (m24 - 0.5) * ${macroContrast.toFixed(3)} + (m76 - 0.5) * ${(macroContrast * 0.7).toFixed(3)};
        diffuseColor.rgb *= macroShade;

        #ifdef USE_COLOR
          float vCityAO = clamp(vColor.r, 0.25, 1.0);
        #else
          float vCityAO = 1.0;
        #endif

        ${isRoof ? `
        // 小青瓦/旧瓦面双频斑驳破色（焦墨炭、旧铅灰、北坡青苔）+ 严锁蓝通道杜绝塑料蓝顶
        float roofMacro = cityMacroFbm(vCityWorldPos.xz * 0.14);
        float roofMicro = cityMacroFbm(vCityWorldPos.xz * 1.40);
        vec3 darkTile  = vec3(0.060, 0.076, 0.086);
        vec3 dustyTile = vec3(0.185, 0.192, 0.179);
        vec3 mossTile  = vec3(0.22, 0.25, 0.19);
        vec3 roofCol = mix(darkTile, dustyTile, smoothstep(0.25, 0.78, roofMacro * 0.7 + roofMicro * 0.3));
        float northFacing = clamp(-vCityWorldNormal.z * 0.5 + 0.5, 0.0, 1.0);
        roofCol = mix(roofCol, mossTile, smoothstep(0.58, 0.85, roofMacro) * (0.25 + 0.45 * northFacing));
        // 混合原材质贴图细节（瓦垄法线与底色）和程序化旧瓦水墨层次
        diffuseColor.rgb = mix(diffuseColor.rgb, roofCol, 0.74);
        diffuseColor.b = min(diffuseColor.b, diffuseColor.r + 0.035);` : ''}

        ${isWall ? `
        // 1616 明代旧砖暗苔 × 1766 乾隆重修新补青砖拼补色块 + 竖向雨水垂流渍 + 墙根泥碱暗苔
        float repairPatch = step(0.66, cityMacroHash(floor(vCityWorldPos.xz * 0.065) + floor(vec2(vCityWorldPos.y * 0.35))));
        // Retain texture, compress the light mortar towards aged blue-grey.
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.125, 0.144, 0.15), 0.19);
        diffuseColor.rgb *= mix(0.84, 0.99, repairPatch);
        float rainBand = cityMacroNoise(vec2(vCityWorldPos.x * 0.72 + vCityWorldPos.z * 0.72, vCityWorldPos.y * 0.12));
        float eaveRain = (1.0 - smoothstep(0.30, 0.88, vCityAO)) * smoothstep(0.34, 0.78, rainBand);
        float rainStreak = smoothstep(0.42, 0.85, rainBand) * (1.0 - smoothstep(0.5, 5.5, vCityWorldPos.y) * 0.55);
        float masonryCourse = sin(vCityWorldPos.y * 14.5) * 0.025 + sin((vCityWorldPos.x + vCityWorldPos.z) * 5.8 + floor(vCityWorldPos.y * 2.3) * 1.6) * 0.022;
        diffuseColor.rgb *= clamp(1.0 - rainStreak * 0.14 - eaveRain * 0.28 + masonryCourse, 0.68, 1.10);
        float brickBaseNoise = cityMacroFbm(vCityWorldPos.xz * 0.65) * 0.40;
        float brickBaseMask = (1.0 - smoothstep(0.10, 1.10 + brickBaseNoise, max(0.0, vCityLocalPos.y))) * clamp(1.0 - abs(vCityWorldNormal.y), 0.0, 1.0);
        vec3 brickMudCol = mix(vec3(0.32, 0.28, 0.21), vec3(0.20, 0.25, 0.17), rainBand);
        diffuseColor.rgb = mix(diffuseColor.rgb, brickMudCol, brickBaseMask * 0.44);` : ''}

        ${role === 'building' ? `
        // 粉墙/夯土三段式百年重风化：檐下黑褐雨水垂流渍 + 中段灰皮剥落露青砖 + 墙脚 0..1.15m 泥碱暗苔
        float unitSeed = cityMacroHash(floor(vCityWorldPos.xz * 0.095));
        float wallAgeFactor = mix(0.25, 0.90, unitSeed);
        vec3 warmShift = mix(vec3(0.95, 0.96, 0.97), vec3(1.03, 0.99, 0.93), unitSeed);
        float verticalWall = clamp(1.0 - abs(vCityWorldNormal.y), 0.0, 1.0);
        float streakNoise = cityMacroFbm(vec2(vCityWorldPos.x * 0.85 + vCityWorldPos.z * 0.85, vCityWorldPos.y * 0.12));
        float eaveStainMask = (1.0 - smoothstep(0.28, 0.92, vCityAO)) * smoothstep(0.32, 0.78, streakNoise) * verticalWall;
        float peelNoise = cityMacroFbm(vCityWorldPos.xz * 0.32 + vec2(vCityWorldPos.y * 0.45));
        float peelMask = smoothstep(0.64, 0.72, peelNoise) * wallAgeFactor * verticalWall * smoothstep(0.35, 1.0, max(0.0, vCityLocalPos.y));
        float baseNoise = cityMacroFbm(vCityWorldPos.xz * 0.65) * 0.45;
        float baseDirtyMask = (1.0 - smoothstep(0.15, 1.15 + baseNoise, max(0.0, vCityLocalPos.y))) * verticalWall;

        vec3 exposedBrickColor = vec3(0.24, 0.24, 0.23);
        vec3 rainStreakColor   = vec3(0.16, 0.15, 0.13);
        vec3 baseMudMossColor  = mix(vec3(0.36, 0.31, 0.22), vec3(0.22, 0.26, 0.18), streakNoise);

        vec3 wallCol = diffuseColor.rgb * warmShift;
        wallCol = mix(wallCol, exposedBrickColor, peelMask * 0.72);
        wallCol = mix(wallCol, rainStreakColor, eaveStainMask * 0.58);
        wallCol = mix(wallCol, baseMudMossColor, baseDirtyMask * 0.62);
        diffuseColor.rgb = wallCol;` : ''}

        ${isStone ? `
        // 世界空间错缝长条青石板古街（0.95m × 0.48m，无 UV 接缝、无方格断层）+ 砖缝苔灰 + 踩踏包浆
        float stoneDust = cityMacroFbm(vCityWorldPos.xz * 0.24 + vec2(3.7, 9.1));
        vec2 tile = vCityWorldPos.xz / vec2(1.12, 0.56);
        float row = floor(tile.y);
        tile.x += 0.50 * mod(row, 2.0) + 0.12 * cityMacroHash(vec2(row, 2.0));
        vec2 edge = 0.5 - abs(fract(tile) - 0.5);
        float footprint = max(fwidth(tile.x), fwidth(tile.y));
        float seam = (1.0 - smoothstep(0.004, 0.021 + min(footprint,0.12),
          min(edge.x * 2.0, edge.y))) * (1.0 - smoothstep(0.04, 0.42, footprint));
        float stTone = cityMacroHash(floor(tile));
        vec3 slab = mix(vec3(0.201, 0.214, 0.211), vec3(0.303, 0.304, 0.28), stTone);
        float shoulder = smoothstep(3.15, 6.75, abs(vCityWorldPos.x + 8.0)) *
          (1.0 - smoothstep(6.75, 8.7, abs(vCityWorldPos.x + 8.0))) *
          smoothstep(74.0, 94.0, vCityWorldPos.z) * (1.0 - smoothstep(180.0, 194.0, vCityWorldPos.z));
        slab *= (0.74 + 0.45 * stoneDust) * (1.0 - 0.27 * seam);
        slab = mix(slab, vec3(0.166,0.135,0.095), shoulder * stoneDust * 0.83);
        float pavingMask = smoothstep(0.55, 0.96, vCityWorldNormal.y);
        diffuseColor.rgb = mix(diffuseColor.rgb * vec3(0.67,0.68,0.65), slab, 0.86 * pavingMask);` : ''}

        ${isGround ? `
        // 土地与城外官道：细碎砂砾微变调${isDirtRoad ? ' + 独轮车/马车常年碾压双车辙与路心枯绿野草带' : ''}
        float soilGrain = cityMacroNoise(vCityWorldPos.xz * 0.65);
        diffuseColor.rgb *= mix(0.72, 0.98, soilGrain);
        ${isDirtRoad ? `
        float rutL = exp(-pow((vCityUv.x - 0.28) * 11.0, 2.0));
        float rutR = exp(-pow((vCityUv.x - 0.72) * 11.0, 2.0));
        float ruts = clamp(rutL + rutR, 0.0, 1.0);
        float midGrass = exp(-pow((vCityUv.x - 0.50) * 9.0, 2.0)) * cityMacroFbm(vCityWorldPos.xz * 1.6);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.72, ruts * 0.65);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.35, 0.21), midGrass * 0.45);` : ''}` : ''}

        ${useWear ? `
        // Use the same soil on both sides of each pavement boundary.
        vec2 q=vCityWorldPos.xz;
        float span=max(length(dFdx(q)),length(dFdy(q)));
        // Filter grains before foreshortening makes the soil sparkle.
        vec2 fine=mat2(.8,-.6,.6,.8)*q;
        vec4 flecks=texture(uSoil,fine/10.7);
        vec4 soilBits=texture(uSoil,fine/83.);
        vec4 clumps=texture(uSoil,q/401.+soilBits.zw*.00041);
        float pebbles=.52*flecks.r+.48*flecks.b;
        float grit=soilBits.g;
        float clods=.60*clumps.x+.27*soilBits.x+.13*flecks.g;
        float drift=texture(uSoil,q/1400.+vec2(.11,.037)).b;
        vec2 jitter=vec2(clods-.5,grit-.5)*.69+vec2(drift-.5,.5-clods)*.45;
        vec2 wearUv=clamp(.5+(q+jitter)/vec2(${MAP_W}.,${MAP_H}.),.001,.999);
        vec2 wear=textureLod(uGroundWear,wearUv,1.23).rg;
        float density=wear.r+(clods-.5)*.085;
        vec3 sand=mix(vec3(.124,.089,.056),vec3(.31,.234,.152),.65*clods+.35*drift);
        sand*=.64+.4*grit+.31*pebbles+.16*flecks.z;
        sand=mix(sand,vec3(.098,.071,.043),smoothstep(.72,.95,soilBits.a)*.57);
        sand+=vec3(.068,.056,.043)*smoothstep(.75,.96,flecks.y);
        sand=mix(sand,vec3(.31,.284,.213),smoothstep(.81,.97,pebbles)*.26);
        float verge=1.-smoothstep(.59,.97,density);
        ${isRoad ? `
        float worn=smoothstep(.38,.88,clods*.67+drift*.33);
        diffuseColor.rgb=mix(diffuseColor.rgb,sand,verge+(1.-verge)*(.13+.28*worn));` : `
        float yard=textureLod(uGroundWear,wearUv,.34).g;
        float walked=smoothstep(.065,.87,mix(wear.g,yard,.73)+.34*(clods-.5)+.15*(grit-.5));
        float scatter=smoothstep(.49,.81,clods*.44+drift*.56)*(1.-walked);
        ${isField ? fields : `
        vec3 soil=mix(sand,vec3(.092,.107,.036),scatter*.82);
        diffuseColor.rgb=mix(diffuseColor.rgb,soil,.71+.24*walked);`}

        diffuseColor.rgb=mix(diffuseColor.rgb,sand,smoothstep(.035,.405,density));`}
        ` : ''}

        // 墙根接触 AO 与微苔（仅建筑/城墙/石作，避开高处屋顶或水面）
        ${!isRoof && !isGround ? `
        float baseBand = 1.0 - smoothstep(0.05, 1.35, vCityWorldPos.y);
        float verticalMask = clamp(1.0 - abs(vCityWorldNormal.y), 0.0, 1.0);
        float mossNoise = cityMacroFbm(vCityWorldPos.xz * 0.35 + vec2(vCityWorldPos.y * 0.4));
        float baseAo = 1.0 - baseBand * verticalMask * 0.16;
        diffuseColor.rgb *= baseAo;
        diffuseColor.rgb = mix(
          diffuseColor.rgb,
          vec3(0.20, 0.28, 0.19),
          clamp(baseBand * verticalMask * smoothstep(0.45, 0.78, mossNoise) * ${mossStrength.toFixed(3)}, 0.0, 0.35)
        );` : ''}

        // Local light falloff under the passage, with daylight at both ends.
        ${isStone || isWall || isGround ? `
        float passage = (1.0 - smoothstep(1.0, 7.0, abs(vCityWorldPos.z - 199.0)))
          * (1.0 - smoothstep(9.0, 11.5, abs(vCityWorldPos.x + 8.0)))
          * (1.0 - smoothstep(4.8, 6.5, vCityWorldPos.y));
        diffuseColor.rgb *= 1.0 - 0.49 * passage;` : ''}
        // 水际 y < 0.85m 潮湿暗化
        float wetMask = (1.0 - smoothstep(-1.4, 0.85, vCityWorldPos.y)) * 0.26;
        diffuseColor.rgb *= (1.0 - wetMask);

        // 朝天法线柔和宋画石青天光润色（屋瓦强制不增蓝）
        float skyUp = smoothstep(0.35, 0.95, vCityWorldNormal.y);
        ${isRoof ? `
        diffuseColor.rgb *= mix(1.0, 0.96, skyUp * 0.20);
        diffuseColor.b = min(diffuseColor.b, diffuseColor.r + 0.035);` : `
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.95, 1.01, 1.03), skyUp * 0.24);`}
        float cloudWave = cityMacroFbm(vCityWorldPos.xz * 0.0045 + vec2(uCloudTime * 0.018, uCloudTime * 0.009));
        float cloudShade = mix(0.94, 1.02, smoothstep(0.32, 0.72, cloudWave));
        diffuseColor.rgb *= cloudShade;
        // 烟雨微茫雨后湿润深色微调 + 低空水汽空气透视（近清远润）
        diffuseColor.rgb *= (1.0 - uWetness * ${isStone || isRoof ? '0.14' : '0.06'});
        float lowMistH = (1.0 - smoothstep(-1.0, 14.0, vCityWorldPos.y)) * smoothstep(140.0, 680.0, length(cameraPosition - vCityWorldPos));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.84, 0.86, 0.82), lowMistH * (0.044 + uWetness * 0.28));`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        float cityWetRough = 1.0 - smoothstep(-1.4, 0.75, vCityWorldPos.y);
        roughnessFactor = clamp(mix(roughnessFactor, roughnessFactor * 0.62, cityWetRough * 0.55), 0.14, 0.98);
        ${isStone ? `
        // 主街石板局部微潮反光 + 烟雨模式下雨后湿润天光微反光
        float stoneDampMask = clamp(smoothstep(0.58, 0.76, cityMacroFbm(vCityWorldPos.xz * 0.22)) + uWetness * 0.68, 0.0, 1.0);
        roughnessFactor = mix(roughnessFactor, 0.22, stoneDampMask * 0.72);` : ''}
        ${isRoof ? `
        // 烟雨模式下小青瓦泛出湿润微光
        roughnessFactor = mix(roughnessFactor, 0.42, uWetness * 0.65);` : ''}`,
      );
  };
  mat.customProgramCacheKey = () => `shipcity-arch-v5-${role}-${useWear ? isRoad ? "road" : "soil" : "plain"}-${isField ? 'field' : isDirtRoad ? 'dirt' : 'std'}`;
  mat.needsUpdate = true;
}

/**
 * 构建 3 片交叉星形低模芦苇丛几何体与透明绘叶材质（单 DrawCall InstancedMesh）。
 */
export function createReedClusterAssets(windTimeUniform: { value: number }): {
  geometry: THREE.BufferGeometry;
  material: THREE.MeshStandardMaterial;
  texture: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 128);

  // 绘制数枝交错细长翠青芦叶与顶穗淡赭芦花
  const blades = [
    { x0: 64, x1: 28, top: 24, w: 4.5, col: '#4a6b49', plume: false },
    { x0: 62, x1: 48, top: 8, w: 4.0, col: '#567852', plume: true },
    { x0: 64, x1: 66, top: 4, w: 4.2, col: '#4d704c', plume: true },
    { x0: 66, x1: 86, top: 12, w: 4.0, col: '#5c7e54', plume: true },
    { x0: 68, x1: 102, top: 30, w: 4.4, col: '#466544', plume: false },
    { x0: 60, x1: 38, top: 42, w: 4.6, col: '#5e7e55', plume: false },
    { x0: 70, x1: 92, top: 46, w: 4.5, col: '#506f48', plume: false },
  ];
  for (const b of blades) {
    ctx.strokeStyle = b.col;
    ctx.lineWidth = b.w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(b.x0, 126);
    ctx.quadraticCurveTo((b.x0 + b.x1) * 0.5, (126 + b.top) * 0.48, b.x1, b.top);
    ctx.stroke();
    if (b.plume) {
      ctx.fillStyle = '#d4c8aa';
      ctx.beginPath();
      ctx.ellipse(b.x1, b.top + 6, 4.5, 11, (b.x1 - b.x0) * 0.015, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  // 3 片交叉 60° 竖向片元，每丛仅 6 个三角形
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const hw = 0.72;
  const h = 1.48;
  for (let i = 0; i < 3; i++) {
    const ang = (Math.PI / 3) * i;
    const dx = Math.cos(ang) * hw;
    const dz = Math.sin(ang) * hw;
    const nx = -Math.sin(ang);
    const nz = Math.cos(ang);
    const base = i * 4;
    positions.push(-dx, -0.05, -dz, dx, -0.05, dz, dx, h, dz, -dx, h, -dz);
    normals.push(nx, 0.25, nz, nx, 0.25, nz, nx, 0.25, nz, nx, 0.25, nz);
    uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);

  const material = new THREE.MeshStandardMaterial({
    map: texture,
    alphaTest: 0.35,
    side: THREE.DoubleSide,
    roughness: 0.88,
    metalness: 0.0,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = windTimeUniform;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uWindTime;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float reedH = clamp(position.y / 1.48, 0.0, 1.0);
        float rPhase = 0.0;
        #ifdef USE_INSTANCING
          rPhase = instanceMatrix[3].x * 0.17 + instanceMatrix[3].z * 0.13;
        #endif
        transformed.x += sin(uWindTime * 2.1 + rPhase + position.y) * 0.19 * reedH * reedH;
        transformed.z += cos(uWindTime * 1.7 + rPhase * 1.2) * 0.14 * reedH * reedH;`,
      );
  };
  material.customProgramCacheKey = () => 'shipcity-reed-wind-v1';

  return { geometry, material, texture };
}

/**
 * 构建沿街商铺挑杆招幌/酒旗资产（单 DrawCall InstancedMesh + GPU 迎风轻拂）。
 */
export function createShopBannerAssets(windTimeUniform: { value: number }): {
  geometry: THREE.BufferGeometry;
  material: THREE.MeshStandardMaterial;
  texture: THREE.CanvasTexture;
} {
  // 4×2 招幌图集（512×512）：酒 / 茶 / 藥 / 布 / 糧 / 當 / 鹽 / 棧
  const BANNER_CHARS = ['酒', '茶', '藥', '布', '糧', '當', '鹽', '棧'];
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const cellW = 128;
  const cellH = 256;
  for (let idx = 0; idx < BANNER_CHARS.length; idx++) {
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    const ox = col * cellW;
    const oy = row * cellH;

    // 底部宣白布旗（通过 instanceColor 染朱红/靛青/赭黄），上部深褐挑杆区域
    ctx.fillStyle = '#f2ead8';
    ctx.fillRect(ox, oy, cellW, cellH);
    // 旗边绣框
    ctx.strokeStyle = '#c89b54';
    ctx.lineWidth = 6;
    ctx.strokeRect(ox + 10, oy + 22, cellW - 20, cellH - 44);
    // 中心圆形纹徽
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.arc(ox + 64, oy + 118, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7e2a20';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#382419';
    ctx.font = 'bold 40px "KaiTi", "STKaiti", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(BANNER_CHARS[idx], ox + 64, oy + 118);
    // 旗顶挑杆扣条
    ctx.fillStyle = '#5c4b3a';
    ctx.fillRect(ox, oy, cellW, 18);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  // 组合：水平挑杆顶/底双面 (沿 +Z 挑出 0..1.18m) + 背靠背双薄面悬垂旗布（FrontSide 确保左右两侧皆正立正读无镜像）
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // 挑杆顶面（法线 +Y）与底面（法线 -Y）
  const pTopBase = 0;
  positions.push(-0.04, 0.04, 1.18, 0.04, 0.04, 1.18, 0.04, 0.04, 0.0, -0.04, 0.04, 0.0);
  normals.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0);
  uvs.push(0.2, 0.96, 0.8, 0.96, 0.8, 0.99, 0.2, 0.99);
  indices.push(pTopBase, pTopBase + 1, pTopBase + 2, pTopBase, pTopBase + 2, pTopBase + 3);

  const pBotBase = positions.length / 3;
  positions.push(-0.04, 0.02, 0.0, 0.04, 0.02, 0.0, 0.04, 0.02, 1.18, -0.04, 0.02, 1.18);
  normals.push(0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0);
  uvs.push(0.2, 0.96, 0.8, 0.96, 0.8, 0.99, 0.2, 0.99);
  indices.push(pBotBase, pBotBase + 1, pBotBase + 2, pBotBase, pBotBase + 2, pBotBase + 3);

  const segY = 4;
  // +X 朝向面（观察者从 +X 看 -X 时，左侧为 +Z=1.02，右侧为 -Z=0.34）
  const posFaceBase = positions.length / 3;
  for (let iy = 0; iy <= segY; iy++) {
    const v = 0.90 - (iy / segY) * 0.86;
    const py = -(iy / segY) * 1.38;
    positions.push(0.014, py, 1.02, 0.014, py, 0.34);
    normals.push(1, 0, 0, 1, 0, 0);
    uvs.push(0.04, v, 0.96, v);
  }
  for (let iy = 0; iy < segY; iy++) {
    const a = posFaceBase + iy * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, c, d, a, d, b);
  }

  // -X 朝向面（观察者从 -X 看 +X 时，左侧为 -Z=0.34，右侧为 +Z=1.02）
  const negFaceBase = positions.length / 3;
  for (let iy = 0; iy <= segY; iy++) {
    const v = 0.90 - (iy / segY) * 0.86;
    const py = -(iy / segY) * 1.38;
    positions.push(-0.014, py, 0.34, -0.014, py, 1.02);
    normals.push(-1, 0, 0, -1, 0, 0);
    uvs.push(0.04, v, 0.96, v);
  }
  for (let iy = 0; iy < segY; iy++) {
    const a = negFaceBase + iy * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, c, d, a, d, b);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);

  const material = new THREE.MeshStandardMaterial({
    map: texture,
    side: THREE.FrontSide,
    roughness: 0.85,
    metalness: 0.0,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = windTimeUniform;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uWindTime;
        attribute float aKind;`,
      )
      .replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
        #ifdef USE_MAP
          float kindIdx = mod(floor(aKind + 0.5), 8.0);
          float kindCol = mod(kindIdx, 4.0);
          float kindRow = floor(kindIdx / 4.0);
          vMapUv = vec2((vMapUv.x + kindCol) * 0.25, (vMapUv.y + (1.0 - kindRow)) * 0.5);
        #endif`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float hang = clamp(-position.y / 1.38, 0.0, 1.0);
        float bPhase = 0.0;
        #ifdef USE_INSTANCING
          bPhase = instanceMatrix[3].x * 0.21 + instanceMatrix[3].z * 0.17;
        #endif
        transformed.x += sin(uWindTime * 2.8 + bPhase + position.z * 2.4) * 0.18 * hang * hang;
        transformed.z += cos(uWindTime * 1.9 + bPhase) * 0.05 * hang;`,
      );
  };
  material.customProgramCacheKey = () => 'shipcity-banner-wind-v3';

  return { geometry, material, texture };
}

/**
 * 创建民居袅袅炊烟柔和消散材质（配合交叉双面上升平面 InstancedMesh，单 DrawCall）。
 */
export function createChimneySmokeMaterial(windTimeUniform: { value: number }): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: windTimeUniform,
      uSmokeColor: { value: new THREE.Color('#efeae0') },
      uOpacity: { value: 0.32 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      varying float vLife;
      void main() {
        vUv = uv;
        float instSeed = 0.0;
        #ifdef USE_INSTANCING
          instSeed = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453) * 6.283;
        #endif
        float h = uv.y;
        vec3 p = position;
        // 随高度袅袅微向右南飘散与扩宽
        float sway = sin(uTime * 1.15 + instSeed + h * 4.5) * 0.55 * h;
        p.x *= (1.0 + h * 1.45);
        p.z *= (1.0 + h * 1.45);
        p.x += sway + h * 0.9;
        p.z += cos(uTime * 0.9 + instSeed + h * 3.8) * 0.40 * h + h * 0.45;
        vLife = h;

        vec4 wp = vec4(p, 1.0);
        #ifdef USE_INSTANCING
          wp = instanceMatrix * wp;
        #endif
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSmokeColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying float vLife;

      float sHash(vec2 p) {
        return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453);
      }
      float sNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(sHash(i), sHash(i + vec2(1.0, 0.0)), u.x),
          mix(sHash(i + vec2(0.0, 1.0)), sHash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        float xDist = abs(vUv.x - 0.5) * 2.0;
        float widthMask = smoothstep(1.0, 0.15, xDist);
        float verticalMask = smoothstep(0.0, 0.18, vLife) * smoothstep(1.0, 0.25, vLife);
        float wisp = sNoise(vec2(vUv.x * 3.5, vUv.y * 4.2 - uTime * 0.55));
        float alpha = widthMask * verticalMask * smoothstep(0.28, 0.78, wisp) * uOpacity;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(uSmokeColor, alpha);
      }
    `,
  });
}

/**
 * 构建水乡白鹭飞鸟低模资产（每只 4 个三角双翼，顶点着色器按相位独立扇翅）。
 */
export function createCityBirdsAssets(windTimeUniform: { value: number }): {
  geometry: THREE.BufferGeometry;
  material: THREE.MeshBasicMaterial;
} {
  // 中心细身脊 + 左右双折轻翼（翼展 ±0.78m，头朝 +Z）
  const positions = new Float32Array([
    // 左内翼
    0.0, 0.0, 0.34,
    0.0, -0.02, -0.32,
    -0.42, 0.06, 0.02,
    // 左外翼
    -0.42, 0.06, 0.02,
    0.0, -0.02, -0.32,
    -0.78, 0.02, -0.18,
    // 右内翼
    0.0, 0.0, 0.34,
    0.42, 0.06, 0.02,
    0.0, -0.02, -0.32,
    // 右外翼
    0.42, 0.06, 0.02,
    0.78, 0.02, -0.18,
    0.0, -0.02, -0.32,
  ]);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.computeVertexNormals();

  const material = new THREE.MeshBasicMaterial({
    color: '#faf6ec',
    side: THREE.DoubleSide,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = windTimeUniform;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uWindTime;
        attribute float aBirdPhase;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float wingSpan = clamp(abs(position.x) / 0.78, 0.0, 1.0);
        float flap = sin(uWindTime * 7.2 + aBirdPhase);
        transformed.y += flap * 0.38 * wingSpan * wingSpan;`,
      );
  };
  material.customProgramCacheKey = () => 'shipcity-birds-v1';

  return { geometry, material };
}

/**
 * 构建县署后院「袁公藤」飘落紫藤花瓣轻量粒子系统（单 DrawCall Points，精确锚定于后园棚架 [-140.5, -122.0]）。
 */
export function createWisteriaPetalsAssets(windTimeUniform: { value: number }): {
  points: THREE.Points;
  geometry: THREE.BufferGeometry;
  material: THREE.ShaderMaterial;
} {
  const count = 180;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const h1 = Math.sin(i * 12.9898) * 43758.5453;
    const f1 = h1 - Math.floor(h1);
    const h2 = Math.sin(i * 78.233) * 43758.5453;
    const f2 = h2 - Math.floor(h2);
    const h3 = Math.sin(i * 39.425) * 43758.5453;
    const f3 = h3 - Math.floor(h3);

    positions[i * 3] = -140.5 + (f1 - 0.5) * 16.0;
    positions[i * 3 + 1] = 0.9 + f2 * 5.6;
    positions[i * 3 + 2] = -122.0 + (f3 - 0.5) * 14.0;

    seeds[i * 3] = f1;
    seeds[i * 3 + 1] = f2;
    seeds[i * 3 + 2] = 0.7 + f3 * 0.85;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: windTimeUniform,
    },
    vertexShader: /* glsl */ `
      attribute vec3 aSeed;
      uniform float uTime;
      varying float vAlpha;
      varying float vTint;
      void main() {
        vec3 p = position;
        float t = uTime;
        p.y = 0.9 + mod((p.y - 0.9) - t * (0.38 + aSeed.z * 0.18), 5.6);
        p.x += sin(t * 1.15 + aSeed.x * 12.0) * 1.1;
        p.z += cos(t * 0.95 + aSeed.y * 12.0) * 0.95;
        vAlpha = smoothstep(0.9, 1.8, p.y) * smoothstep(6.5, 5.5, p.y);
        vTint = aSeed.x;
        vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp((19.0 * aSeed.z) * (24.0 / max(1.0, -mvPos.z)), 2.5, 11.5);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vAlpha;
      varying float vTint;
      void main() {
        vec2 c = gl_PointCoord - vec2(0.5);
        float d = length(c);
        if (d > 0.5) discard;
        float alpha = smoothstep(0.5, 0.14, d) * 0.78 * vAlpha;
        vec3 petalCol = mix(vec3(0.64, 0.44, 0.84), vec3(0.84, 0.72, 0.95), vTint);
        gl_FragColor = vec4(petalCol, alpha);
      }
    `,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  return { points, geometry, material };
}

/**
 * 为静态站岗 NPC 与市井人物注入轻量上半身微风呼吸/微晃着色器（脚底锚定地面，零额外 CPU 开销）。
 */
export function enhanceLivingNpcMaterial(
  mat: THREE.MeshStandardMaterial,
  windTimeUniform: { value: number },
  stature = 1.70,
): void {
  if (mat.userData.__npcLivingEnhanced) return;
  mat.userData.__npcLivingEnhanced = true;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uStature = { value: stature };
    shader.uniforms.uWindTime = windTimeUniform;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uWindTime;
        uniform float uStature;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        // 站立/待机人物四层微动作（胸腔呼吸 + 重心左右微晃 + 停顿式自然张望点头 + 交谈抬手 + 长袍下摆拂风）
        float seed = 0.0;
        float idleType = 0.6;
        #ifdef USE_INSTANCING
          seed = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453) * 6.2831;
          idleType = fract(sin(dot(instanceMatrix[3].xz, vec2(39.346, 11.135))) * 24634.6345);
        #endif
        float chestMask = smoothstep(0.90, 1.15, position.y) * (1.0 - smoothstep(0.70, 0.79, position.y / uStature));
        transformed.z += sin(uWindTime * 1.75 + seed) * 0.012 * chestMask;

        float upperMask = smoothstep(0.65, 1.15, position.y);
        transformed.x += sin(uWindTime * 0.62 + seed * 1.7) * 0.024 * upperMask;

        float headMask = smoothstep(0.72, 0.795, position.y / uStature);
        float gazeRaw = sin(uWindTime * 0.42 + seed * 2.3);
        float headYaw = (smoothstep(-0.28, 0.28, gazeRaw) * 2.0 - 1.0) * 0.22;
        float headNod = sin(uWindTime * 2.1 + seed) * 0.03 * step(0.55, sin(uWindTime * 0.35 + seed));
        float cy = cos(headYaw * headMask), sy = sin(headYaw * headMask);
        transformed.xz = mat2(cy, -sy, sy, cy) * transformed.xz;
        transformed.z += (position.y - 0.79 * uStature) * headNod * headMask;

        float armMask = smoothstep(0.14, 0.24, abs(position.x)) * smoothstep(0.75, 1.05, position.y) * (1.0 - smoothstep(1.25, 1.38, position.y));
        float gesture = sin(uWindTime * 2.6 + seed) * step(0.45, idleType);
        transformed.y += gesture * 0.045 * armMask;
        transformed.z += gesture * 0.035 * armMask;

        float hemMask = smoothstep(0.05, 0.18, position.y) * (1.0 - smoothstep(0.45, 0.62, position.y));
        transformed.x += sin(uWindTime * 2.2 + seed * 1.3) * 0.018 * hemMask;`,
      );
  };
  mat.customProgramCacheKey = () => 'shipcity-npc-living-v3';
  mat.needsUpdate = true;
}

let cachedWindowInteriorAtlas: THREE.CanvasTexture | null = null;

/**
 * 程序化生成 512x512 清代县城四格室内陈设图集（堂屋屏风太师椅、书房博古架条幅、商铺药柜瓷罐、民居八仙桌茶具），
 * 用于窗格 Interior Mapping 视差纵深映射（昼暗幽深，暮夜按户错峰暖亮）。
 */
function getWindowInteriorAtlas(): THREE.CanvasTexture {
  if (cachedWindowInteriorAtlas) return cachedWindowInteriorAtlas;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const drawRoom = (
    ox: number,
    oy: number,
    wallCol: string,
    wainscotCol: string,
    drawFurniture: () => void,
  ) => {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.fillStyle = wallCol;
    ctx.fillRect(0, 0, 256, 256);
    // 透视侧壁微暗压影，增强进深空间感
    const grad = ctx.createRadialGradient(128, 128, 30, 128, 128, 180);
    grad.addColorStop(0, 'rgba(255,255,255,0.06)');
    grad.addColorStop(1, 'rgba(8,6,4,0.68)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    // 木地板与护墙裙
    ctx.fillStyle = wainscotCol;
    ctx.fillRect(0, 178, 256, 78);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(0, 178, 256, 4);
    drawFurniture();
    ctx.restore();
  };

  // [0,0] 堂屋：山水屏风 + 条案 + 两侧太师椅
  drawRoom(0, 0, '#4a3d33', '#2d2119', () => {
    ctx.fillStyle = '#d9cfb8';
    ctx.fillRect(68, 42, 120, 118);
    ctx.strokeStyle = '#332216';
    ctx.lineWidth = 6;
    ctx.strokeRect(68, 42, 120, 118);
    ctx.fillStyle = '#5c7268';
    ctx.beginPath();
    ctx.moveTo(76, 146);
    ctx.lineTo(106, 94);
    ctx.lineTo(132, 122);
    ctx.lineTo(158, 82);
    ctx.lineTo(182, 146);
    ctx.fill();
    // 条案与太师椅
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(58, 152, 140, 22);
    ctx.fillRect(28, 142, 34, 48);
    ctx.fillRect(194, 142, 34, 48);
    // 案头青花瓷瓶
    ctx.fillStyle = '#b4c4ce';
    ctx.fillRect(122, 132, 12, 20);
  });

  // [1,0] 书斋：中堂立轴 + 博古架书匣 + 书桌
  drawRoom(256, 0, '#504538', '#2a1f18', () => {
    ctx.fillStyle = '#e2d7bd';
    ctx.fillRect(104, 24, 48, 108);
    ctx.fillStyle = '#3d3932';
    ctx.fillRect(114, 42, 28, 64);
    // 左侧博古架
    ctx.strokeStyle = '#3c2516';
    ctx.lineWidth = 5;
    ctx.strokeRect(18, 56, 62, 122);
    ctx.beginPath();
    ctx.moveTo(18, 96);
    ctx.lineTo(80, 96);
    ctx.moveTo(18, 136);
    ctx.lineTo(80, 136);
    ctx.stroke();
    ctx.fillStyle = '#8b6844';
    ctx.fillRect(26, 74, 16, 20);
    ctx.fillStyle = '#6f857a';
    ctx.fillRect(52, 114, 18, 20);
    // 书桌与烛台
    ctx.fillStyle = '#382214';
    ctx.fillRect(88, 154, 108, 30);
  });

  // [0,1] 沿街商铺：百子药柜 / 酒坛货架 + 柜台
  drawRoom(0, 256, '#483b30', '#2e2118', () => {
    ctx.fillStyle = '#3a2416';
    ctx.fillRect(22, 36, 212, 118);
    ctx.fillStyle = '#68462c';
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 6; c++) {
        ctx.fillRect(30 + c * 33, 44 + r * 26, 27, 20);
      }
    }
    ctx.fillStyle = '#2b1a10';
    ctx.fillRect(16, 166, 224, 28);
    // 陶罐酒坛
    ctx.fillStyle = '#7b5839';
    ctx.beginPath();
    ctx.arc(70, 156, 12, 0, Math.PI * 2);
    ctx.arc(112, 156, 12, 0, Math.PI * 2);
    ctx.arc(178, 156, 13, 0, Math.PI * 2);
    ctx.fill();
  });

  // [1,1] 民居正屋：八仙桌 + 圆形方凳 + 门帘框
  drawRoom(256, 256, '#524438', '#312319', () => {
    ctx.fillStyle = '#734d33';
    ctx.fillRect(16, 28, 34, 150);
    ctx.fillRect(206, 28, 34, 150);
    ctx.fillStyle = '#3d2618';
    ctx.fillRect(80, 140, 96, 48);
    ctx.fillRect(46, 162, 28, 28);
    ctx.fillRect(182, 162, 28, 28);
    // 桌心茶壶青瓷
    ctx.fillStyle = '#b9c6ba';
    ctx.fillRect(122, 126, 12, 14);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  cachedWindowInteriorAtlas = tex;
  return tex;
}

/**
 * 为木格窗户注入「日间幽暗纵深室景 + 暮夜错峰烛火」Interior Mapping 着色器：
 * 彻底消除白天窗面泛黄亮灯观感，并在拉近窗框时可见屋脊进深处的屏风/书架/桌椅轮廓。
 */
export function enhanceWindowInteriorMaterial(
  mat: THREE.MeshStandardMaterial,
  windowGlowUniform: { value: number },
): void {
  if (mat.userData.__windowInteriorEnhanced) return;
  mat.userData.__windowInteriorEnhanced = true;

  const atlas = getWindowInteriorAtlas();
  // 清零白昼高亮底色，保留木棂深色基底
  mat.color.set('#3d3228');
  mat.emissive.set('#000000');
  mat.emissiveIntensity = 0.0;
  mat.roughness = 0.42;
  mat.metalness = 0.05;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uInteriorAtlas = { value: atlas };
    shader.uniforms.uWindowGlow = windowGlowUniform;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vWinWorldPos;
        varying vec3 vWinWorldNormal;`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vec4 winWp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          winWp = instanceMatrix * winWp;
        #endif
        winWp = modelMatrix * winWp;
        vWinWorldPos = winWp.xyz;
        vec3 winWn = objectNormal;
        #ifdef USE_INSTANCING
          winWn = mat3(instanceMatrix) * winWn;
        #endif
        vWinWorldNormal = normalize(mat3(modelMatrix) * winWn);`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform sampler2D uInteriorAtlas;
        uniform float uWindowGlow;
        varying vec3 vWinWorldPos;
        varying vec3 vWinWorldNormal;
        float winHash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        // 距离 LOD + 单遍计算：大于 190m 直接使用深暗木框底色，近景才计算切线视差内景陈设
        float _winDist = length(cameraPosition - vWinWorldPos);
        vec3 woodLatticeCol = vec3(0.16, 0.11, 0.08);
        vec3 _winRoomTex = vec3(0.03, 0.028, 0.026);
        float _winPaneMask = 0.0;
        if (_winDist <= 190.0) {
          vec3 nrm = normalize(vWinWorldNormal);
          vec3 viewDirW = normalize(vWinWorldPos - cameraPosition);
          vec3 tangU = normalize(abs(nrm.y) > 0.85 ? vec3(1.0, 0.0, 0.0) : cross(vec3(0.0, 1.0, 0.0), nrm));
          vec3 tangV = normalize(cross(nrm, tangU));
          vec2 winLocal = fract(vec2(dot(vWinWorldPos, tangU) * 0.62, vWinWorldPos.y * 0.62));
          float frameOuter = step(0.08, winLocal.x) * step(winLocal.x, 0.92) * step(0.08, winLocal.y) * step(winLocal.y, 0.92);
          vec2 subGrid = fract(winLocal * vec2(3.0, 4.0));
          float latticeBar = step(0.11, subGrid.x) * step(subGrid.x, 0.89) * step(0.11, subGrid.y) * step(subGrid.y, 0.89);
          _winPaneMask = frameOuter * latticeBar;

          vec2 rayParallax = vec2(dot(viewDirW, tangU), dot(viewDirW, tangV)) / max(0.32, abs(dot(viewDirW, -nrm)));
          vec2 roomUv = clamp(winLocal + rayParallax * 0.36, vec2(0.04), vec2(0.96));
          float cellRand = winHash(floor(vWinWorldPos.xz * 0.25) + floor(vec2(vWinWorldPos.y * 0.35)));
          float quadIdx = floor(cellRand * 4.0);
          vec2 atlasCell = vec2(mod(quadIdx, 2.0), floor(quadIdx * 0.5)) * 0.5;
          _winRoomTex = texture2D(uInteriorAtlas, atlasCell + roomUv * 0.48 + vec2(0.01)).rgb;
        }
        vec3 darkInteriorCol = _winRoomTex * 0.24 + vec3(0.02, 0.025, 0.028);
        diffuseColor.rgb = mix(woodLatticeCol, darkInteriorCol, _winPaneMask);`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        // 直接复用上步结果；仅黄昏/夜色且在近中景（或泛灯远景）下点亮 68% 错峰烛火
        if (uWindowGlow > 0.01) {
          float litSeed = winHash(floor(vWinWorldPos.xz * 0.22) + vec2(floor(vWinWorldPos.y * 0.32), 7.1));
          float isLitHousehold = step(0.32, litSeed);
          float farMask = _winDist <= 190.0 ? _winPaneMask : 0.45;
          vec3 glowSample = _winDist <= 190.0 ? _winRoomTex : vec3(0.45, 0.35, 0.22);
          totalEmissiveRadiance = glowSample * vec3(1.18, 0.84, 0.46) * (uWindowGlow * isLitHousehold * farMask * 1.45);
        } else {
          totalEmissiveRadiance = vec3(0.0);
        }`,
      );
  };

  mat.customProgramCacheKey = () => 'shipcity-window-interior-v1';
  mat.needsUpdate = true;
}

/**
 * 为游走人群材质注入 GPU 解剖学步态变形着色器（依赖实例属性 aWalkPhase 与 aWalkAmp）：
 * - 按身体高度与左右偏置绕髋枢轴 (y=0.85) 前后交替摆腿并微抬足尖；
 * - 绕肩枢轴 (y=1.38) 反向摆臂、躯干微 2x 韵律微动，驻足观察摊位时 aWalkAmp=0 完全静止，根除僵尸原地跳跃。
 */
export function enhanceWalkingGaitMaterial(
  mat: THREE.MeshStandardMaterial,
  windTimeUniform?: { value: number },
  stature = 1.70,
): void {
  if (mat.userData.__walkGaitEnhanced) return;
  mat.userData.__walkGaitEnhanced = true;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uStature = { value: stature };
    shader.uniforms.uWindTime = windTimeUniform || { value: 0 };
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uWindTime;
        uniform float uStature;
        attribute float aWalkPhase;
        attribute float aWalkAmp;
        attribute vec2 aWalkGrade;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float walkAmp = clamp(aWalkAmp, 0.0, 1.4);
        float walkW = smoothstep(0.03, 0.22, walkAmp);
        float idleW = 1.0 - walkW;
        float seed = 0.0;
        #ifdef USE_INSTANCING
          seed = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453) * 6.2831;
        #endif

        // 1. 胸腔呼吸（行走与待机全时段生效）
        float chestMask = smoothstep(0.90, 1.15, position.y) * (1.0 - smoothstep(0.70, 0.79, position.y / uStature));
        transformed.z += sin(uWindTime * 1.75 + seed) * 0.012 * chestMask;

        // 2. 行走步态（解耦于待机权重）
        if (walkW > 0.001) {
          float phase = aWalkPhase;
          float legSide = position.x >= 0.0 ? 1.0 : -1.0;
          float legMask = 1.0 - smoothstep(0.62, 0.86, position.y);
          float legAng = sin(phase) * 0.42 * walkAmp * legSide;
          float pivotDist = max(0.0, 0.85 - position.y);
          transformed.z += sin(legAng) * pivotDist * legMask * walkW;
          float footLift = max(0.0, -cos(phase) * legSide) * 0.075 * walkAmp * (1.0 - smoothstep(0.05, 0.45, position.y));
          transformed.y += footLift * walkW;

          float armMask = smoothstep(0.82, 0.96, position.y) * (1.0 - smoothstep(1.32, 1.44, position.y)) * smoothstep(0.13, 0.21, abs(position.x));
          float armSide = position.x >= 0.0 ? 1.0 : -1.0;
          float armAng = -sin(phase) * 0.30 * walkAmp * armSide;
          transformed.z += sin(armAng) * max(0.0, 1.38 - position.y) * armMask * walkW;

          float bodyMask = smoothstep(0.75, 1.08, position.y);
          transformed.y += (cos(phase * 2.0) * 0.015 - 0.015) * walkAmp * bodyMask * walkW;
          transformed.x += sin(phase) * 0.020 * walkAmp * bodyMask * walkW;
        }

        // 3. 驻足待机四层微动作（停顿张望 + 重心微晃 + 交谈手势 + 衣摆微风）
        if (idleW > 0.001) {
          float upperMask = smoothstep(0.65, 1.15, position.y);
          transformed.x += sin(uWindTime * 0.62 + seed * 1.7) * 0.024 * upperMask * idleW;

          float headMask = smoothstep(0.72, 0.795, position.y / uStature);
          float gazeRaw = sin(uWindTime * 0.42 + seed * 2.3);
          float headYaw = (smoothstep(-0.28, 0.28, gazeRaw) * 2.0 - 1.0) * 0.22 * idleW;
          float headNod = sin(uWindTime * 2.1 + seed) * 0.03 * step(0.6, sin(uWindTime * 0.35 + seed)) * idleW;
          float cy = cos(headYaw * headMask), sy = sin(headYaw * headMask);
          transformed.xz = mat2(cy, -sy, sy, cy) * transformed.xz;
          transformed.z += (position.y - 0.79 * uStature) * headNod * headMask;

          float idleArmMask = smoothstep(0.14, 0.24, abs(position.x)) * smoothstep(0.75, 1.05, position.y) * (1.0 - smoothstep(1.25, 1.38, position.y));
          float gesture = sin(uWindTime * 2.6 + seed) * step(0.5, fract(seed)) * idleW;
          transformed.y += gesture * 0.045 * idleArmMask;
          transformed.z += gesture * 0.035 * idleArmMask;
        }
        float hemMask = smoothstep(0.05, 0.18, position.y) * (1.0 - smoothstep(0.45, 0.62, position.y));
        transformed.x += sin(uWindTime * 2.2 + seed) * 0.018 * hemMask;
        #ifdef USE_INSTANCING
          vec2 offset = (mat3(instanceMatrix) * vec3(transformed.x, 0.0, transformed.z)).xz;
          transformed.y += dot(aWalkGrade, offset) * (1.0 - smoothstep(0.06, 0.70, position.y)) / instanceMatrix[1].y;
        #endif`,
      );
  };
  mat.customProgramCacheKey = () => 'shipcity-walk-gait-v3';
  mat.needsUpdate = true;
}

/**
 * 为中华田园犬注入零骨骼四足对角交替步态 + 迈步抬爪 + 极微躯干起伏(<=1.8cm) + 高频摇尾 + 待机低头嗅地着色器。
 * 彻底消除“狗像僵尸一样整体弹跳”。
 */
export function enhanceDogGaitMaterial(
  mat: THREE.MeshStandardMaterial,
  windTimeUniform: { value: number },
  isDynamicWalk: boolean,
): void {
  const key = isDynamicWalk ? '__dogWalkEnhanced' : '__dogIdleEnhanced';
  if (mat.userData[key]) return;
  mat.userData[key] = true;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = windTimeUniform;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uWindTime;
        ${isDynamicWalk ? 'attribute vec4 aDogState;' : ''}`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        ${isDynamicWalk ? `
        float moveW = smoothstep(0.05, 0.30, aDogState.z);
        float idleW = 1.0 - moveW;
        float seed  = aDogState.x * 6.2831;
        float gaitPhase = aDogState.y * 7.8 + seed;` : `
        float moveW = 0.0;
        float idleW = 1.0;
        float seed = 0.0;
        #ifdef USE_INSTANCING
          seed = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453) * 6.2831;
        #endif
        float gaitPhase = seed;`}

        // 1. 四腿对角交替步态（仅运动时生效，蹬地贴地、迈步抬爪）
        if (moveW > 0.001) {
          float pivotY = 0.26;
          float legFactor = clamp((pivotY - position.y) / pivotY, 0.0, 1.0);
          float diagOffset = (position.x * position.z > 0.0) ? 0.0 : 3.1415926;
          float legPhase = gaitPhase + diagOffset;
          float swingZ = sin(legPhase) * 0.14 * legFactor * moveW;
          float liftY  = max(0.0, cos(legPhase)) * 0.045 * legFactor * moveW;
          transformed.z += swingZ;
          transformed.y += liftY;
          // 躯干起伏严控 <= 1.5cm，绝不僵尸跳
          transformed.y += abs(sin(gaitPhase)) * 0.015 * moveW;
        }

        // 2. 脊背呼吸（待机/趴卧柔和起伏）
        float backMask = smoothstep(0.18, 0.38, position.y) * (1.0 - smoothstep(0.18, 0.32, abs(position.z)));
        transformed.y += sin(uWindTime * 2.4 + seed) * 0.008 * backMask * idleW;

        // 3. 高频欢快摇尾（z < -0.18 且高于地面）
        float tailMask = smoothstep(-0.18, -0.36, position.z) * smoothstep(0.14, 0.30, position.y);
        float wagFreq = mix(5.5, 9.5, moveW);
        transformed.x += sin(uWindTime * wagFreq + seed * 3.0) * 0.075 * tailMask;

        // 4. 驻足低头嗅地（z > 0.16）
        float headMask = smoothstep(0.16, 0.32, position.z);
        float sniff = smoothstep(0.35, 0.92, sin(uWindTime * 0.9 + seed)) * idleW;
        transformed.y -= sniff * 0.12 * headMask;
        transformed.z += sniff * 0.035 * headMask;`,
      );
  };
  mat.customProgramCacheKey = () => `shipcity-dog-gait-v1-${isDynamicWalk ? 'walk' : 'idle'}`;
  mat.needsUpdate = true;
}

/**
 * 为鸡/鹅注入头颈脉冲啄地与微左右摆动，严禁整体上下僵尸跳。
 */
export function enhanceFowlPeckMaterial(
  mat: THREE.MeshStandardMaterial,
  windTimeUniform: { value: number },
): void {
  if (mat.userData.__fowlPeckEnhanced) return;
  mat.userData.__fowlPeckEnhanced = true;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = windTimeUniform;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uWindTime;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float seed = 0.0;
        #ifdef USE_INSTANCING
          seed = fract(sin(dot(instanceMatrix[3].xz, vec2(17.13, 63.71))) * 43758.5453) * 6.2831;
        #endif
        float headNeckMask = smoothstep(0.04, 0.16, position.z) * smoothstep(0.16, 0.36, position.y);
        float peckBurst = step(0.45, sin(uWindTime * 0.75 + seed)) * pow(max(0.0, sin(uWindTime * 5.2 + seed * 2.0)), 3.0);
        transformed.y -= peckBurst * 0.14 * headNeckMask;
        transformed.z += peckBurst * 0.06 * headNeckMask;
        transformed.x += sin(uWindTime * 1.4 + seed) * 0.012 * smoothstep(0.15, 0.40, position.y);`,
      );
  };
  mat.customProgramCacheKey = () => 'shipcity-fowl-peck-v1';
  mat.needsUpdate = true;
}

/**
 * 为沿街布酒幌、茶帘、挂布注入自然微风飘摆。
 */
export function enhanceBannerClothMaterial(
  mat: THREE.MeshStandardMaterial,
  windTimeUniform: { value: number },
): void {
  if (mat.userData.__bannerClothEnhanced) return;
  mat.userData.__bannerClothEnhanced = true;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = windTimeUniform;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uWindTime;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float seed = 0.0;
        #ifdef USE_INSTANCING
          seed = instanceMatrix[3].x * 0.19 + instanceMatrix[3].z * 0.23;
        #endif
        // 顶部挂杆固定，越往下飘摆幅度越大
        float hangW = clamp(1.0 - smoothstep(0.4, 1.35, position.y), 0.0, 1.0);
        transformed.x += sin(uWindTime * 2.6 + seed + position.y * 3.5) * 0.09 * hangW;
        transformed.z += cos(uWindTime * 2.1 + seed * 1.3 + position.y * 2.8) * 0.06 * hangW;`,
      );
  };
  mat.customProgramCacheKey = () => 'shipcity-banner-cloth-v1';
  mat.needsUpdate = true;
}

/**
 * 为铰接马车挽马注入对角线四蹄快步 + 颈首节奏点动着色器（依赖实例属性 aWalkPhase 与 aWalkAmp）。
 */
export function enhanceHorseTrotMaterial(mat: THREE.MeshStandardMaterial): void {
  if (mat.userData.__horseTrotEnhanced) return;
  mat.userData.__horseTrotEnhanced = true;

  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute float aWalkPhase;
        attribute float aWalkAmp;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float trotAmp = clamp(aWalkAmp, 0.0, 1.4);
        if (trotAmp > 0.001) {
          float p = aWalkPhase;
          float legMask = smoothstep(0.92, 0.55, position.y);
          float diag = (position.x * position.z >= 0.0) ? 1.0 : -1.0;
          float hAng = sin(p) * 0.44 * trotAmp * diag;
          float hipDist = max(0.0, 0.90 - position.y);
          transformed.z += sin(hAng) * hipDist * legMask;
          float hoofLift = max(0.0, cos(p) * diag) * 0.08 * trotAmp * smoothstep(0.45, 0.04, position.y);
          transformed.y += (cos(hAng) - 1.0) * hipDist * 0.45 * legMask + hoofLift;

          float headMask = smoothstep(0.35, 0.85, position.z) * smoothstep(0.95, 1.35, position.y);
          transformed.y += sin(p * 2.0) * 0.036 * trotAmp * headMask;
          transformed.z += cos(p * 2.0) * 0.025 * trotAmp * headMask;
        }`,
      );
  };
  mat.customProgramCacheKey = () => 'shipcity-horse-trot-v1';
  mat.needsUpdate = true;
}
