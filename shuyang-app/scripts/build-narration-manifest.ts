/**
 * 生成全站语音导览清单。
 * 输出：
 * - src/data/narrationManifest.ts（前端只读字段）
 * - scripts/narration-items.json（音频生成脚本使用的完整文本）
 */
import fs from 'node:fs';
import {waterReadings} from '../src/data/waterReadings.ts';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ADMIN_CHRONOLOGY,
  COMMERCIAL_PROSPERITY_ERAS,
  COMMERCIAL_ZONES,
  DEBATE_LIST,
  GAZETTEER_MONUMENTS,
  HISTORICAL_FIGURES,
  HISTORICAL_SITES,
  SHUYANG_ERAS,
  SONG_JIANG_STAGES,
  TOWN_ROOT_PROFILES,
  WALL_CHRONICLE,
} from '../src/data/shuyangData.ts';
import { CULTURE_ERAS, CULTURE_FIGURES, CULTURE_HERITAGE } from '../src/data/cultureKB.ts';
import { HISTORICAL_STORYLINES } from '../src/data/storyTheaterData.ts';
import { SHUYANG_30_TOWNSHIP_SEEDS } from '../src/data/shuyangTownshipsGeoJson.ts';
import { SHUYANG_BAJING } from '../src/data/bajingData.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

interface NarrationSource {
  id: string;
  category: string;
  title: string;
  subtitle?: string;
  text: string;
}

const join = (parts: Array<string | undefined | null>) =>
  parts.filter((p): p is string => Boolean(p && p.trim())).join('。').replace(/。+/g, '。').trim();

const items: NarrationSource[] = [];
const add = (item: NarrationSource) => {
  if (!item.text.trim()) return;
  items.push({ ...item, text: item.text.trim() });
};

// 1. 历史时期（含 SY-00 史前至先秦 + SY-01~SY-17 全部 18 期）
const coveredEraIds = new Set<string>();
CULTURE_ERAS.forEach((era) => {
  coveredEraIds.add(era.eraId);
  add({
    id: `era_${era.eraId}`,
    category: '历史时期',
    title: `${era.name} · ${era.yearRange}`,
    subtitle: era.superior,
    text: join([
      `${era.name}，${era.yearRange}。`,
      era.summary,
      // summary 与 notes 同源时避免整段重复朗读
      era.notes === era.summary ? undefined : era.notes,
    ]),
  });
});
SHUYANG_ERAS.forEach((era) => {
  if (coveredEraIds.has(era.eraId)) return;
  add({
    id: `era_${era.eraId}`,
    category: '历史时期',
    title: `${era.name} · ${era.yearRange}`,
    subtitle: era.superior,
    text: join([
      `${era.name}，${era.yearRange}。`,
      era.summary,
    ]),
  });
});

// 2. 历史遗址
Object.values(HISTORICAL_SITES).forEach((site) => {
  add({
    id: `site_${site.id}`,
    category: '历史遗址',
    title: site.name,
    subtitle: `${site.eraLabel} · ${site.modernRef}`,
    text: join([
      `${site.name}，${site.eraLabel}。`,
      site.intro,
      site.anecdote,
      site.arts ? `艺文与民谣：${site.arts}` : undefined,
    ]),
  });
});

// 3. 知识库人物
CULTURE_FIGURES.forEach((figure) => {
  add({
    id: `figure_${figure.id}`,
    category: '文化人物',
    title: figure.name,
    subtitle: `${figure.era} · ${figure.category}`,
    text: join([
      `${figure.name}，${figure.birthDeath}，${figure.category}。`,
      figure.nativePlace,
      ...figure.keyAchievements,
      figure.culturalLegacy,
    ]),
  });
});

// 4. 文化遗产
CULTURE_HERITAGE.forEach((heritage) => {
  add({
    id: `heritage_${heritage.id}`,
    category: '文化遗产',
    title: heritage.title,
    subtitle: `${heritage.heritageLevel} · ${heritage.originPeriod}`,
    text: join([
      `${heritage.title}，${heritage.category}，${heritage.heritageLevel}。`,
      `核心区域：${heritage.coreArea}。`,
      heritage.description,
      ...heritage.representativeWorks,
    ]),
  });
});

// 5. 历史人物
HISTORICAL_FIGURES.forEach((figure) => {
  add({
    id: `person_${figure.id}`,
    category: '人物志',
    title: figure.name,
    subtitle: `${figure.lifespan} · ${figure.role}`,
    text: join([
      `${figure.name}，${figure.lifespan}，${figure.role}。`,
      figure.origin,
      figure.summary,
      figure.sourceNote,
    ]),
  });
});

// 6. 30 镇街
SHUYANG_30_TOWNSHIP_SEEDS.forEach((town) => {
  add({
    id: `township_${town.id}`,
    category: '镇街沿革',
    title: town.name,
    subtitle: town.modernFeature,
    text: join([
      `${town.name}。历史沿革：${town.ancientLineage}。`,
      `当代特征：${town.modernFeature}。`,
      `方志札记：${town.gazetteerNote}`,
    ]),
  });
});

// 7. 寻根名片
TOWN_ROOT_PROFILES.forEach((profile) => {
  add({
    id: `roots_${profile.id}`,
    category: '寻根名片',
    title: profile.name,
    subtitle: profile.subtitle,
    text: join([
      `${profile.name}，${profile.subtitle}。`,
      `春秋：${profile.chunqiu}。`,
      `两汉：${profile.han}。`,
      `南北朝：${profile.nanbeichao}。`,
      `明清：${profile.mingqing}。`,
      `故事：${profile.story}。`,
      `地标：${profile.landmarkNote}`,
    ]),
  });
});

// 8. 中城之辩
DEBATE_LIST.forEach((debate) => {
  add({
    id: `debate_${debate.id}`,
    category: '考据专题',
    title: `${debate.tag} · ${debate.school === 'shuyang' ? '沭阳说' : '曲阜说'}`,
    subtitle: `${debate.book} · ${debate.year}`,
    text: join([`${debate.tag}。${debate.book}，${debate.year}。`, debate.quote, debate.desc]),
  });
});

// 9. 城垣沿革
WALL_CHRONICLE.forEach((event, i) => {
  add({
    id: `wall_${String(i + 1).padStart(2, '0')}`,
    category: '城垣沿革',
    title: `${event.year} · ${event.title}`,
    subtitle: `${event.reign} · ${event.leader}`,
    text: join([`${event.year}，${event.reign}，${event.leader}。${event.title}。`, event.detail]),
  });
});

// 10. 宋江路线
SONG_JIANG_STAGES.forEach((stage, i) => {
  add({
    id: `sjstage_${String(i + 1).padStart(2, '0')}`,
    category: '剧场路线',
    title: stage.title,
    subtitle: `${stage.time} · ${stage.place}`,
    text: join([`${stage.time}，${stage.place}。${stage.title}。`, stage.detail, stage.source]),
  });
});

// 11. 商贸片区（按时代拆分）
COMMERCIAL_ZONES.forEach((zone) => {
  (Object.keys(zone.eras) as Array<keyof typeof zone.eras>).forEach((eraId) => {
    const record = zone.eras[eraId];
    add({
      id: `zone_${zone.id}_${eraId}`,
      category: '商贸繁华',
      title: `${zone.name} · ${eraId}`,
      subtitle: record.headline,
      text: join([`${zone.name}，${eraId}。${record.headline}。`, record.record, `来源：${record.source}`]),
    });
  });
});

COMMERCIAL_PROSPERITY_ERAS.forEach((era) => {
  add({
    id: `commercera_${era.id}`,
    category: '商贸繁华',
    title: era.label,
    subtitle: era.period,
    text: join([`${era.label}，${era.period}。`, era.summary]),
  });
});

// 12. 文物古迹
GAZETTEER_MONUMENTS.forEach((monument) => {
  add({
    id: `monument_${monument.id}`,
    category: '文物古迹',
    title: monument.name,
    subtitle: `${monument.era} · ${monument.locationNote}`,
    text: join([
      `${monument.name}，${monument.era}。${monument.locationNote}。`,
      monument.summary,
      monument.anecdote,
      monument.scholarlyNote,
      ...monument.primaryQuotes.map((q) => `${q.book}：${q.quote}`),
    ]),
  });
});

// 13. 剧场四幕（朗读：叙事 + 引文；今地参照仅界面展示，不朗读）
HISTORICAL_STORYLINES.forEach((story) => {
  story.acts.forEach((act) => {
    add({
      id: `story_${story.id}_${act.id}`,
      category: '时空剧场',
      title: `${story.shortTitle} · ${act.title}`,
      subtitle: `${act.yearLabel} · ${act.placeName}`,
      text: join([
        `${story.title}，${act.title}。${act.yearLabel}，${act.placeName}。`,
        act.narrative,
        act.quote,
      ]),
    });
  });
});

// 14. 行政建制（补充）
ADMIN_CHRONOLOGY.forEach((record, i) => {
  add({
    id: `admin_${String(i + 1).padStart(2, '0')}`,
    category: '行政建制',
    title: record.period,
    text: join([`${record.period}。`, record.detail]),
  });
});

// 15. 清代《沭阳县志》古沭八景诗画吟诵与地望解说
SHUYANG_BAJING.forEach((scene) => {
  add({
    id: scene.narrationId,
    category: '古沭八景',
    title: `古沭八景 · ${scene.name}`,
    subtitle: scene.modernLocation,
    text: join([
      `古沭八景，${scene.name}。位于${scene.modernLocation}。`,
      scene.poem,
      scene.description,
    ]),
  });
});

waterReadings.forEach(({year,name,text})=>add({
  id:'water_'+year, category:'水系变迁',title:name+' · '+year, text
}));

const voice = 'zh-CN-YunyangNeural';
const narrations = items.map((item) => ({
  ...item,
  file: `/audio/narration/${item.id}.mp3`,
  voice,
}));

const jsonPath = path.join(root, 'scripts', 'narration-items.json');
fs.writeFileSync(jsonPath, `${JSON.stringify(narrations, null, 2)}\n`, 'utf8');

const clientItems = narrations.map(({ id, category, title, subtitle, file, voice: v }) => ({
  id,
  category,
  title,
  subtitle,
  file,
  voice: v,
}));

const tsPath = path.join(root, 'src', 'data', 'narrationManifest.ts');
const tsContent = `/* 自动生成：由 scripts/build-narration-manifest.ts 生成，请勿手改 */
export interface NarrationItem {
  id: string;
  category: string;
  title: string;
  subtitle?: string;
  file: string;
  voice: string;
}

export const NARRATION_VOICE = '${voice}';
export const NARRATION_ITEMS: NarrationItem[] = ${JSON.stringify(clientItems, null, 2)};
`;
fs.writeFileSync(tsPath, tsContent, 'utf8');

const maxLen = Math.max(...narrations.map((n) => n.text.length));
console.log(
  JSON.stringify(
    {
      count: narrations.length,
      categories: Array.from(new Set(narrations.map((n) => n.category))),
      maxTextLength: maxLen,
      totalTextLength: narrations.reduce((sum, n) => sum + n.text.length, 0),
      jsonPath: path.relative(root, jsonPath),
      tsPath: path.relative(root, tsPath),
    },
    null,
    2,
  ),
);
