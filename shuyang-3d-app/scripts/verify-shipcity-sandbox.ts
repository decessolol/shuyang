/* 3D 船城沙盘收口校验脚本（史实红线、无打卡残留、过桥过渡与俯仰单测、安全白名单、音频映射）
   运行：npm.cmd run verify */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { sanitizeReturnUrl } from '../src/App';
import { projectAgentOntoBridge, type BridgeSpanSpec } from '../src/shipCity3d/ShipCityEngine';
import { CITY_LANDMARKS, SHIP_CITY_UI_PALETTE } from '../src/shipCity3d/types';

const ROOT = process.cwd();
const read = (rel: string) => readFileSync(resolve(ROOT, rel), 'utf8');

const checks: Array<{ name: string; ok: boolean; detail?: string }> = [];
const check = (name: string, cond: boolean, detail?: string) =>
  checks.push({ name, ok: cond, detail });

// 1. 地标唯一性与史实红线校验
const ids = new Set(CITY_LANDMARKS.map((l) => l.id));
const yingxun = CITY_LANDMARKS.find((l) => l.id === 'gate_yingxun');
const laifoan = CITY_LANDMARKS.find((l) => l.id === 'lm_laifoan');
const yingen = CITY_LANDMARKS.find((l) => l.id === 'lm_yingen_bridge');
check(
  'CITY_LANDMARKS 数量 >= 15 且 id 全局唯一',
  CITY_LANDMARKS.length >= 15 && ids.size === CITY_LANDMARKS.length,
  `count=${CITY_LANDMARKS.length}`,
);
check(
  '迎薰门史实红线：含 21.05 m / 20.7 m 双口径，无万历二十四年误记、无北门',
  Boolean(yingxun) &&
    yingxun!.dimensionNote.includes('21.05 m / 20.7 m') &&
    CITY_LANDMARKS.every((l) => !l.eraSummary.includes('万历二十四年') && !l.dimensionNote.includes('万历二十四年')) &&
    !CITY_LANDMARKS.some((l) => l.name.includes('北门') && !l.name.includes('无北门')),
);
check(
  '来佛庵已解除误借程家大院 siteId，且全部带 siteId 地标均有对应本地解说 MP3',
  Boolean(laifoan) &&
    !laifoan!.siteId &&
    CITY_LANDMARKS.filter((l) => Boolean(l.siteId)).every((l) =>
      existsSync(resolve(ROOT, `public/audio/narration/site_${l.siteId}.mp3`)),
    ),
);

check(
  '迎恩桥考据红线：东关圩内上寺镇何家口，跨上寺河，长 10 米、宽 4 米',
  Boolean(yingen) &&
    yingen!.subtitle.includes('上寺河') &&
    yingen!.dimensionNote.includes('10 米') &&
    yingen!.dimensionNote.includes('4 米'),
);

// 2. Check the current hex palette for warm paper and readable ink.
// Artistic proportions and the final rendered appearance require visual review.
function checkPaperPalette(palette: Record<keyof typeof SHIP_CITY_UI_PALETTE, string>): boolean {
  const { paperBg, cardBg, inkText, ochreAccent, vermilionSeal } = palette;
  const colors = [paperBg, cardBg, inkText, ochreAccent, vermilionSeal];
  if (!colors.every((c) => /^#[0-9a-f]{6}$/i.test(c))) return false;
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const luminance = (hex: string) => {
    const [r, g, b] = rgb(hex).map((byte) => {
      const v = byte / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ink = luminance(inkText);
  return [paperBg, cardBg].every((bg) => {
    const [r, g, b] = rgb(bg);
    return r >= g && g >= b && (luminance(bg) + 0.05) / (ink + 0.05) >= 4.5;
  }) && ochreAccent.toLowerCase() !== vermilionSeal.toLowerCase() &&
    [ochreAccent, vermilionSeal].every((c) => {
      const [r, g, b] = rgb(c);
      return r > g && r > b && luminance(c) < Math.min(luminance(paperBg), luminance(cardBg));
    });
}
check('暖纸底与墨字对比度至少 4.5:1，保留两种不同的暖色强调', checkPaperPalette(SHIP_CITY_UI_PALETTE));

// 3. 过桥平滑过渡与俯仰数学校验（从实例清单读取真实 5 座桥）
const instJson = JSON.parse(read('public/models/ship_city/ship_city_instances.json')) as {
  animated?: { bridges?: BridgeSpanSpec[] };
};
const bridges = instJson.animated?.bridges || [];
const bridgeYingen = bridges[4];
check(
  'instances JSON 包含 5 座桥梁元数据且迎恩桥为长 10 m × 宽 4 m 单孔桥',
  bridges.length === 5 &&
    Boolean(bridgeYingen) &&
    bridgeYingen.length === 10.0 &&
    bridgeYingen.width === 4.0,
  `actual=${bridges.length}`,
);

const yingenNarrowHit = projectAgentOntoBridge(bridgeYingen.cx, bridgeYingen.cz + 3.5, 0.0, Math.PI * 0.5, bridges);
check(
  '迎恩桥 4 m 窄桥能捕获 laneOffset=3.5 m 行人并收束进 ±1.2 m 桥面车道',
  Math.abs(yingenNarrowHit.z - bridgeYingen.cz) <= 1.21 && yingenNarrowHit.y > 0.8,
);

const bridgeWenfeng = bridges[0];
const halfLen = bridgeWenfeng.length * 0.5;
const edgeEnter = projectAgentOntoBridge(-5.0, bridgeWenfeng.cz - (halfLen + 8.0), 0.0, 0, bridges);
const rampMid = projectAgentOntoBridge(-5.0, bridgeWenfeng.cz - (halfLen + 4.0), 0.0, 0, bridges);
const bridgePeak = projectAgentOntoBridge(-5.0, bridgeWenfeng.cz, 0.0, 0, bridges);
const uphill = projectAgentOntoBridge(-8.05, bridgeWenfeng.cz - 20.0, 0.0, 0, bridges); // 向南上坡(+Z)
const downhill = projectAgentOntoBridge(-8.05, bridgeWenfeng.cz + 20.0, 0.0, 0, bridges); // 向南下坡(+Z)
const offBridge = projectAgentOntoBridge(200.0, -200.0, 0.0, 0, bridges);

check(
  '聚奎桥 8 m 窄桥桥头过渡带连续，无横向瞬移与台阶',
  (() => {
    const bridgeJukui = bridges[1];
    const jHalf = bridgeJukui.length * 0.5;
    const jOuter = projectAgentOntoBridge(bridgeJukui.cx + 3.3, bridgeJukui.cz - (jHalf + 8.0), 0, 0, bridges);
    const jInner = projectAgentOntoBridge(bridgeJukui.cx + 3.3, bridgeJukui.cz - (jHalf + 4.0), 0, 0, bridges);
    return (
      Math.abs(jOuter.x - (bridgeJukui.cx + 3.3)) < 1e-6 &&
      Math.abs(jOuter.y) < 1e-6 &&
      jInner.x < bridgeJukui.cx + 3.3 &&
      jInner.x > bridgeJukui.cx + 2.65
    );
  })(),
);
check(
  '文峰桥桥头平滑、桥顶抬升正确且上下坡俯仰符号正确',
  Math.abs(edgeEnter.y) < 1e-6 &&
    rampMid.y > 0.01 &&
    Math.abs(bridgePeak.y - (bridgeWenfeng.archRise + 0.08)) < 1e-4 &&
    Math.abs(bridgePeak.pitch) < 1e-5 &&
    uphill.pitch < -0.02 && // 上坡抬头（R_x(pitch) 使局部 +Z 上扬）
    downhill.pitch > 0.02 && // 下坡低头
    offBridge.x === 200.0 &&
    offBridge.y === 0.0 &&
    offBridge.pitch === 0,
);

// 4. returnUrl 开放重定向防护白名单
check(
  'sanitizeReturnUrl 允许同源/本机/私网/配置域名并拦截外部域名与伪协议',
  sanitizeReturnUrl('http://192.168.1.21:4173/?tab=map', '192.168.1.21', null) !== null &&
    sanitizeReturnUrl('http://localhost:3005/', '192.168.1.21', null) !== null &&
    sanitizeReturnUrl('https://2d.shuyang.example.com/map', '3d.shuyang.example.com', 'https://2d.shuyang.example.com') !== null &&
    sanitizeReturnUrl('https://evil.example/phish', '192.168.1.21', null) === null &&
    sanitizeReturnUrl('javascript:alert(1)', '192.168.1.21', null) === null,
);

// 5. 反向源码断言：确认打卡与过时拆解/截屏代码彻底清除，新能力到位
const engineSrc = read('src/shipCity3d/ShipCityEngine.ts');
const viewSrc = read('src/shipCity3d/ShipCity3DView.tsx');
const typesSrc = read('src/shipCity3d/types.ts');
const forbidden = [
  'mainCityCheckins',
  'stampMainCityCheckin',
  'checkinRings',
  'proximityCheckin',
  'captureCleanScreenshot',
  'canInspectDetail',
];
check(
  '引擎、视图与类型定义中已无打卡/截屏/拆解字段残留',
  forbidden.every((tok) => !engineSrc.includes(tok) && !viewSrc.includes(tok) && !typesSrc.includes(tok)),
);
check(
  'ShipCity3DView 接入 stopSharedNarration 与 21.05 m / 20.7 m 并列口径，且删除 mainCityCheckins.ts',
  viewSrc.includes('stopSharedNarration') &&
    viewSrc.includes('21.05 m / 20.7 m') &&
    !existsSync(resolve(ROOT, 'src/shipCity3d/mainCityCheckins.ts')),
);

// 6. 高精材质着色器增强、烘焙报告与三大微景观实例检查
const instancesRaw = JSON.parse(read('public/models/ship_city/ship_city_instances.json'));
const qaRaw = JSON.parse(read('public/models/ship_city/qa_report.json'));
check(
  'ShipCityEngine 已接入宏观着色器、各向异性过滤及芦苇/酒幌/炊烟三大微景观',
  engineSrc.includes('enhanceCityArchMaterial') &&
    engineSrc.includes('anisotropy') &&
    engineSrc.includes('createReedClusterAssets') &&
    engineSrc.includes('createShopBannerAssets') &&
    engineSrc.includes('createChimneySmokeMaterial'),
);
const yamen = CITY_LANDMARKS.find((l) => l.id === 'lm_yamen');
const wenmiao = CITY_LANDMARKS.find((l) => l.id === 'lm_wenmiao');
const chenghuang = CITY_LANDMARKS.find((l) => l.id === 'lm_chenghuang');
check(
  '明清礼制方位与史实校准：1743袁公藤、文庙居四老巷东侧南岸、城隍庙居县治南半里、三坛三庙齐备',
  Boolean(yamen) &&
    yamen!.eraSummary.includes('1743') &&
    !yamen!.eraSummary.includes('乾隆十年（1745）') &&
    Boolean(wenmiao) &&
    wenmiao!.anchor[0] > 178 &&
    wenmiao!.anchor[2] > 65 &&
    Boolean(chenghuang) &&
    chenghuang!.anchor[2] > 80 &&
    ['lm_shejitan', 'lm_shanchuantan', 'lm_yilitan', 'lm_qingyuan_temple', 'lm_guandi_temple', 'lm_bala_temple'].every((id) =>
      ids.has(id),
    ),
);

check(
  'Blender 烘焙产物通过 QA、零建筑压路/撞地标/船搁浅、>=200固定NPC且记录了有效烘焙资源体积',
  qaRaw.pass === true &&
    Number(qaRaw.road_overlap_count ?? -1) === 0 &&
    Number(qaRaw.landmark_road_conflict ?? -1) === 0 &&
    Number(qaRaw.props_in_landmark ?? -1) === 0 &&
    Number(qaRaw.boats_on_land ?? -1) === 0 &&
    Number(qaRaw.npc_static_count ?? 0) >= 200 &&
    ['KIT_npc_official', 'KIT_npc_guard', 'KIT_npc_scholar', 'KIT_npc_monk', 'KIT_person'].every((k) =>
      Array.isArray(instancesRaw.instances?.[k]) && instancesRaw.instances[k].length > 0,
    ) &&
    ['lm_chenghuang', 'lm_shejitan', 'lm_shanchuantan', 'lm_yilitan', 'lm_qingyuan_temple', 'lm_guandi_temple', 'lm_bala_temple', 'lm_ziyang', 'lm_cross_street'].every(
      (id) => {
        const lm = CITY_LANDMARKS.find((l) => l.id === id);
        return Boolean(lm && (lm.siteId || lm.site2dId));
      },
    ) &&
    Number(qaRaw.intra_wall_houses ?? 0) >= 1200 &&
    Number(qaRaw.outer_rural_houses ?? 0) >= 200 &&
    Number.isFinite(qaRaw.total_download_mb) && qaRaw.total_download_mb > 0 &&
    Array.isArray(instancesRaw.animated?.reeds) &&
    instancesRaw.animated.reeds.length > 100 &&
    Array.isArray(instancesRaw.animated?.banners) &&
    instancesRaw.animated.banners.length > 20 &&
    Array.isArray(instancesRaw.animated?.smokes) &&
    instancesRaw.animated.smokes.length > 20,
  `mb=${qaRaw.total_download_mb}, roadOverlap=${qaRaw.road_overlap_count}, lmRoad=${qaRaw.landmark_road_conflict}, propsLm=${qaRaw.props_in_landmark}, boatLand=${qaRaw.boats_on_land}, npc=${qaRaw.npc_static_count}`,
);

// Blender reports asset estimates. Only a cold network capture can verify the first screen.
console.log(`烘焙报告 total_download_mb=${qaRaw.total_download_mb}。H5 首屏传输量 unverified，另用 check-first-screen.mjs 或等效实测核对。`);
const failed = checks.filter((c) => !c.ok);
console.log(`3D 沙盘收口断言 ${checks.length - failed.length}/${checks.length} 通过`);
if (failed.length > 0) {
  failed.forEach((f) => console.error(`  ✗ ${f.name}${f.detail ? ` (${f.detail})` : ''}`));
  process.exit(1);
}
