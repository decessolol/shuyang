/**
 * 清代《沭阳县志》「古沭八景」考据数据、2D/3D 穿景配置、镇街联名映射与集印打卡账本。
 */
import type { AtmosphereMode, CityCameraPresetId } from '../utils/shipCity3dBridge';

export interface ShuyangBajingItem {
  id: string;
  /** 对应 narrationManifest 的本景吟诵语音 ID（bajing_xxx） */
  narrationId: string;
  /** 所属镇街的沿革讲解语音 ID（township_xxx），需与本景吟诵双双完整听完方可集印 */
  townshipNarrationId: string;
  name: string;
  sealText: string;
  seasonMood: string;
  modernLocation: string;
  /** 所属或最密切关联的现代镇街 ID（供与「镇街寻根海报」深度联名） */
  townshipId: string;
  townshipName: string;
  /** 2D 舆图定位坐标 [lng, lat] */
  coord: [number, number];
  mapZoom: number;
  /** 若可直飞 3D 船城实景，指定 3D 地标/镜头与自动切换的天色氛围 */
  scene3d?: {
    landmarkId?: string;
    presetId?: CityCameraPresetId;
    atmosphere: AtmosphereMode;
    label: string;
  };
  /** 传世诗句或方志题咏 */
  poem: string;
  poemSource: string;
  /** 简明风物释义（用于折子卡片、集印长图与语音解说） */
  description: string;
  /** 宋元青绿水墨原画路径（public/assets/bajing/） */
  imageUrl: string;
}

export const SHUYANG_BAJING: ShuyangBajingItem[] = [
  {
    id: 'ziyang',
    narrationId: 'bajing_ziyang',
    townshipNarrationId: 'township_geo_sub_shucheng',
    name: '紫阳夕照',
    sealText: '紫阳夕照',
    seasonMood: '暮色残阳 · 3D 联动',
    modernLocation: '迎薰门外南关紫阳观 · 前沭河南岸',
    townshipId: 'geo_sub_shucheng',
    townshipName: '沭城街道',
    coord: [118.774, 34.132],
    mapZoom: 15.2,
    scene3d: {
      landmarkId: 'lm_ziyang',
      atmosphere: 'dusk',
      label: '入 3D 暮色紫阳观',
    },
    poem: '暮霭映孤观，霞光落沭川；渔舟归晚岸，塔影接城垣。',
    poemSource: '清代县志风物题咏意境',
    description:
      '明清沭城迎薰门外前沭河南岸筑有宋建明修之紫阳观。每值夕阳西下，晚霞染红前沭河碧波，倒映古观飞檐与文峰桥影，为古船城南郊最富诗意的黄昏胜景。',
    imageUrl: '/assets/bajing/bajing_ziyang.jpg',
  },
  {
    id: 'xiabu',
    narrationId: 'bajing_xiabu',
    townshipNarrationId: 'township_geo_town_yitao',
    name: '下埠春潮',
    sealText: '下埠春潮',
    seasonMood: '春水初生 · 硕项古湖',
    modernLocation: '今沂涛镇古硕项湖港埠 · 太平巷一带',
    townshipId: 'geo_town_yitao',
    townshipName: '沂涛镇',
    coord: [119.115, 34.064],
    mapZoom: 12.6,
    poem: '题诗记得临流处，酷似钱塘八月声。',
    poemSource: '明·仲昌（进士、刑部主事）咏下埠春潮',
    description:
      '下埠镇（今沂涛镇一带）昔为硕项湖滨商贸港埠，湖心小岛唤作太平巷。每逢仲春水涨潮涌，春涛奔雷穿过下埠长虹石桥，声震数里，明人仲昌叹其酷似钱塘大潮。',
    imageUrl: '/assets/bajing/bajing_xiabu.jpg',
  },
  {
    id: 'shushui',
    narrationId: 'bajing_shushui',
    townshipNarrationId: 'township_geo_sub_shucheng',
    name: '沭水渔舟',
    sealText: '沭水渔舟',
    seasonMood: '暮波渔火 · 3D 联动',
    modernLocation: '老城环城前沭河段 · 文峰桥至东兴桥',
    townshipId: 'geo_sub_shucheng',
    townshipName: '沭城街道',
    coord: [118.7768, 34.1325],
    mapZoom: 15.0,
    scene3d: {
      presetId: 'southMoat',
      atmosphere: 'dusk',
      label: '入 3D 前沭河渔舟',
    },
    poem: '一水绕船城，轻舟漾晚晴；芦汀渔火起，桨声入古城。',
    poemSource: '古沭河水乡意境题咏',
    description:
      '前沭河如玉带紧贴船城南垣东流，两岸垂柳成荫。傍晚时分，满载归航的乌篷渔船沿河泊岸，舱中渔火点点与水中晚霞相映，尽展淮北少见的江南水乡韵致。',
    imageUrl: '/assets/bajing/bajing_shushui.jpg',
  },
  {
    id: 'tashan',
    narrationId: 'bajing_tashan',
    townshipNarrationId: 'township_geo_sub_nanhu',
    name: '塔山樵唱',
    sealText: '塔山樵唱',
    seasonMood: '晴岚古塔 · 3D 联动',
    modernLocation: '老城东南升仙墩七层文峰塔一带',
    townshipId: 'geo_sub_nanhu',
    townshipName: '南湖街道',
    coord: [118.7795, 34.1302],
    mapZoom: 14.8,
    scene3d: {
      landmarkId: 'lm_wenfeng_pagoda',
      atmosphere: 'day',
      label: '入 3D 升仙墩文峰塔',
    },
    poem: '七级凌空矗巽方，松风岗上暮樵忙；遥闻山唱穿林出，隔水犹呼聚奎堂。',
    poemSource: '明万历文峰塔风物题咏',
    description:
      '明万历二十九年（1601）建七层八角文峰塔于城南升仙墩高阜，松柏苍郁。旧时近郊樵夫采薪归来，行吟唱和穿林越水，与高耸古塔构成悠然田园画卷。',
    imageUrl: '/assets/bajing/bajing_tashan.jpg',
  },
  {
    id: 'chentun',
    narrationId: 'bajing_chentun',
    townshipNarrationId: 'township_geo_sub_shizi',
    name: '陈屯晚渡',
    sealText: '陈屯晚渡',
    seasonMood: '斜阳古渡 · 乡野水韵',
    modernLocation: '沭阳古陈屯渡口水域',
    townshipId: 'geo_sub_shizi',
    townshipName: '十字街道',
    coord: [118.808, 34.061],
    mapZoom: 12.6,
    poem: '落日荒津横小艇，秋芦风起唤归人；一篙撑破寒潭月，烟水茫茫接古屯。',
    poemSource: '沭阳古渡风物题咏',
    description:
      '昔日沭阳水网纵横，陈屯渡口为乡民赶集归返必经津渡。夕阳西斜、秋芦翻浪之际，摆渡木船穿梭碧波，孤亭候客、归声相闻，留存最质朴的淮北水乡记忆。',
    imageUrl: '/assets/bajing/bajing_chentun.jpg',
  },
  {
    id: 'gushan',
    narrationId: 'bajing_gushan',
    townshipNarrationId: 'township_geo_town_hanshan',
    name: '孤山白云',
    sealText: '孤山白云',
    seasonMood: '山岚出岫 · 平原独秀',
    modernLocation: '今韩山镇孤山（古武都山 / 韩山）',
    townshipId: 'geo_town_hanshan',
    townshipName: '韩山镇',
    coord: [118.983, 34.228],
    mapZoom: 12.6,
    poem: '平畴突起一峰青，终日白云绕翠屏；莫道淮东无峻岳，孤山秀色接沧溟。',
    poemSource: '韩山孤峰风物题咏',
    description:
      '沭阳地处苏北平畴，唯东北韩山（古称孤山、武都山）拔地而起、峰峦玲珑。晨昏之际常有白云缭绕山腰，宛若海上仙山，亦留存丰富两汉历史遗迹。',
    imageUrl: '/assets/bajing/bajing_gushan.jpg',
  },
  {
    id: 'jinhu',
    narrationId: 'bajing_jinhu',
    townshipNarrationId: 'township_geo_town_qianji',
    name: '金湖落雁',
    sealText: '金湖落雁',
    seasonMood: '秋水芦荡 · 雁阵南飞',
    modernLocation: '今钱集镇古金湖一带（后因水患淤平）',
    townshipId: 'geo_town_qianji',
    townshipName: '钱集镇',
    coord: [118.915, 33.916],
    mapZoom: 12.4,
    poem: '金湖秋色接苍茫，十里芦花映水光；忽见宾鸿排阵下，数声清唳满斜阳。',
    poemSource: '钱集古金湖风物题咏',
    description:
      '沭阳东南钱集一带旧有万顷金湖，芦苇绵延、水天一色。每到深秋，南迁大雁结阵盘旋、落羽平沙，形成壮阔灵动的「金湖落雁」奇观，后因六塘河决口渐次淤平。',
    imageUrl: '/assets/bajing/bajing_jinhu.jpg',
  },
  {
    id: 'zhaode',
    narrationId: 'bajing_zhaode',
    townshipNarrationId: 'township_geo_sub_mengxi',
    name: '昭德晓钟',
    sealText: '昭德晓钟',
    seasonMood: '晨雾梵音 · 古刹砖塔',
    modernLocation: '老城东郊元代昭德寺旧址（今虞姬生态园附近）',
    townshipId: 'geo_sub_mengxi',
    townshipName: '梦溪街道',
    coord: [118.818, 34.124],
    mapZoom: 13.6,
    poem: '晓雾迷离古寺深，砖浮屠畔动清音；一声撞破东关梦，十里霜风入沭阴。',
    poemSource: '元代昭德寺风物题咏',
    description:
      '昭德寺始建于元代大德年间，踞沭城东郊，寺内曾耸立高大砖塔与洪钟。拂晓撞钟时清越浑厚、声闻十里，唤醒整座船城与东关商市，清康熙地震后重修，惜近代湮没。',
    imageUrl: '/assets/bajing/bajing_zhaode.jpg',
  },
];

/** 镇街 ID → 最匹配的默认古沭八景（用于「镇街寻根海报」水墨联名版自动匹配，其余乡镇也可自由任选八景） */
export const DEFAULT_BAJING_BY_TOWNSHIP: Record<string, string> = {
  geo_sub_shucheng: 'ziyang',
  geo_sub_nanhu: 'tashan',
  geo_sub_mengxi: 'zhaode',
  geo_sub_shizi: 'chentun',
  geo_sub_qixiong: 'zhaode',
  geo_sub_zhangji: 'shushui',
  geo_town_yitao: 'xiabu',
  geo_town_hanshan: 'gushan',
  geo_town_qianji: 'jinhu',
  geo_town_machang: 'xiabu',
  geo_town_tanggou: 'jinhu',
  geo_town_huji: 'jinhu',
  geo_town_wuji: 'xiabu',
  geo_town_longmiao: 'gushan',
  geo_town_huachong: 'gushan',
  geo_town_gaoxu: 'gushan',
  geo_town_sangxu: 'shushui',
  geo_town_qingyihu: 'xiabu',
};

export function getDefaultBajingForTownship(townshipId: string): ShuyangBajingItem {
  const id = DEFAULT_BAJING_BY_TOWNSHIP[townshipId] || 'shushui';
  return SHUYANG_BAJING.find((b) => b.id === id) || SHUYANG_BAJING[0];
}

// === 八景严苛集印账本（必须完整听完「本景吟诵」+「所属镇街讲解」两段语音方可自动盖印） ===
const BAJING_AUDIO_DONE_KEY = 'shuyang_bajing_completed_audio_v2';
const stampListeners = new Set<() => void>();
let lastUnlockedBajingId: string | null = null;

export interface BajingUnlockStatus {
  sceneHeard: boolean;
  townHeard: boolean;
  stamped: boolean;
}

export function getCompletedBajingAudioIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(BAJING_AUDIO_DONE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function getBajingUnlockStatus(
  item: ShuyangBajingItem,
  completedIds: string[] = getCompletedBajingAudioIds(),
): BajingUnlockStatus {
  const sceneHeard = completedIds.includes(item.narrationId);
  const townHeard = completedIds.includes(item.townshipNarrationId);
  return {
    sceneHeard,
    townHeard,
    stamped: sceneHeard && townHeard,
  };
}

/** 仅返回同时完整听完「本景吟诵 + 所属镇街讲解」而正式集得的八景印章 ID 列表 */
export function getStampedBajingIds(
  completedIds: string[] = getCompletedBajingAudioIds(),
): string[] {
  return SHUYANG_BAJING.filter((item) => getBajingUnlockStatus(item, completedIds).stamped).map(
    (item) => item.id,
  );
}

export function hasCollectedAllBajing(
  completedIds: string[] = getCompletedBajingAudioIds(),
): boolean {
  return getStampedBajingIds(completedIds).length >= SHUYANG_BAJING.length;
}

export function getLastUnlockedBajingId(): string | null {
  return lastUnlockedBajingId;
}

export function clearLastUnlockedBajingId(): void {
  if (lastUnlockedBajingId === null) return;
  lastUnlockedBajingId = null;
  stampListeners.forEach((fn) => fn());
}

/**
 * 由全站语音播放器在真实 audio `ended` 事件触发时调用：
 * 仅当完整听完八景吟诵或其所属镇街讲解后才写入账本；若恰好凑齐双音频，自动点亮对应朱砂印章。
 */
export function recordCompletedNarration(audioId: string | null): string[] {
  if (!audioId) return getStampedBajingIds();
  const isRelevant = SHUYANG_BAJING.some(
    (item) => item.narrationId === audioId || item.townshipNarrationId === audioId,
  );
  if (!isRelevant) return getStampedBajingIds();

  const prevAudio = getCompletedBajingAudioIds();
  if (prevAudio.includes(audioId)) return getStampedBajingIds(prevAudio);

  const prevStamps = getStampedBajingIds(prevAudio);
  const nextAudio = [...prevAudio, audioId];
  try {
    window.localStorage.setItem(BAJING_AUDIO_DONE_KEY, JSON.stringify(nextAudio));
  } catch {
    // ignore storage quota errors
  }

  const nextStamps = getStampedBajingIds(nextAudio);
  const newlyUnlocked = nextStamps.find((id) => !prevStamps.includes(id)) ?? null;
  if (newlyUnlocked) {
    lastUnlockedBajingId = newlyUnlocked;
  }
  stampListeners.forEach((fn) => fn());
  return nextStamps;
}

export function subscribeBajingStamps(listener: () => void): () => void {
  stampListeners.add(listener);
  return () => stampListeners.delete(listener);
}
