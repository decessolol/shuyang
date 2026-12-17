/* 外部生成内容校验与 incoming/ 自动入库脚本
   校验模式：npm.cmd run verify:content
   自动入库：npm.cmd run gemini:import */
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

export const APP_ROOT = process.cwd();
export const INCOMING_DIR = resolve(APP_ROOT, 'incoming');

export type ExternalAssetKey =
  | 'town_profiles.json'
  | 'checkin_nodes.json'
  | 'download.html'
  | 'wechat_auto_replies.json';

export const TARGET_MAP: Record<ExternalAssetKey, string> = {
  'town_profiles.json': resolve(APP_ROOT, 'public/data/town_profiles.json'),
  'checkin_nodes.json': resolve(APP_ROOT, 'public/data/checkin_nodes.json'),
  'download.html': resolve(APP_ROOT, 'public/download.html'),
  'wechat_auto_replies.json': resolve(APP_ROOT, 'docs/wechat_auto_replies.json'),
};

const REDLINES: Array<{ pattern: RegExp; message: string }> = [
  {
    pattern: /万历二十四年.{0,12}(?:建|筑|始建|改筑).{0,6}砖城/,
    message: '史实红线 ERR-13：明万历砖城建于万历四十四年（1616），万历二十四年（1596）为知县杜从心莅任年',
  },
  {
    pattern: /八庙村.{0,12}(?:属|归|位于).{0,6}沭城/,
    message: '史实红线 ERR-05：沈括治水遗存“八庙村”属章集街道，不属沭城街道',
  },
  {
    pattern: /沭阳闸.{0,10}九孔|九孔.{0,10}沭阳闸/,
    message: '史实红线 ERR-14/15：沭阳闸为25孔，九孔闸为南偏泓闸，二者不可混淆',
  },
  {
    pattern: /(?<![非勿误纠禁])塘沟(?:镇)?胡家花园|胡家花园[（(]塘沟[^）)]*[）)]|胡家花园[^。！？\n非勿误纠禁]{0,12}(?:位于|坐落于|属|在)[^。！？\n非勿误纠禁]{0,6}塘沟|塘沟胡氏(?:营建|先祖)[^。！？\n非勿误纠禁]{0,20}胡家花园/,
    message: '史实红线 ERR-07：沭阳胡家花园位于新河镇周圈村（3A 景区），严禁误归塘沟镇',
  },
];

function checkNoBomAndRead(filePath: string): { text?: string; error?: string } {
  if (!existsSync(filePath)) {
    return { error: `文件不存在：${filePath}` };
  }
  const buf = readFileSync(filePath);
  if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
    return { error: `禁止 UTF-8 BOM 头，请另存为 UTF-8 无 BOM：${filePath}` };
  }
  return { text: buf.toString('utf8') };
}

function checkRedlines(text: string, label: string, errors: string[]): void {
  for (const rule of REDLINES) {
    const match = text.match(rule.pattern);
    if (match) {
      errors.push(`${label}: ${rule.message}（命中「${match[0]}」）`);
    }
  }
}

export function loadExpectedTownships(): Array<{ geoId: string; townCode: string; name: string }> {
  const srcPath = resolve(APP_ROOT, 'src/data/shuyangTownshipsGeoJson.ts');
  const raw = readFileSync(srcPath, 'utf8');
  const matches = [...raw.matchAll(/id:\s*'(geo_(?:sub|town|township)_([a-z]+))'[\s\S]*?name:\s*'([^']+)'/g)];
  const result: Array<{ geoId: string; townCode: string; name: string }> = [];
  const seen = new Set<string>();
  for (const m of matches) {
    const geoId = m[1];
    const townCode = m[2];
    const name = m[3];
    if (!seen.has(geoId)) {
      seen.add(geoId);
      result.push({ geoId, townCode, name });
    }
  }
  return result;
}

export function loadValidKbIds(): { nodeIds: Set<string>; errataIds: Set<string> } {
  const kbPath = resolve(APP_ROOT, 'public/data/shuyang_history_culture_kb.json');
  const kb = JSON.parse(readFileSync(kbPath, 'utf8')) as Record<string, unknown>;
  const nodeIds = new Set<string>();
  const errataIds = new Set<string>();

  const arrayKeys = [
    'timeline_divisions',
    'historical_figures',
    'cultural_heritage',
    'geo_features',
    'debates_and_events',
    'landmark_geodata',
    'measurement_log',
  ];
  for (const key of arrayKeys) {
    const list = kb[key];
    if (Array.isArray(list)) {
      for (const item of list) {
        if (item && typeof item === 'object' && typeof (item as { id?: unknown }).id === 'string') {
          nodeIds.add((item as { id: string }).id);
        }
      }
    }
  }
  if (kb.city_wall_ship_city) {
    nodeIds.add('CITY-WALL-SHIP-CITY');
  }
  if (Array.isArray(kb.errata_log)) {
    for (const err of kb.errata_log) {
      if (err && typeof err === 'object' && typeof (err as { errata_id?: unknown }).errata_id === 'string') {
        errataIds.add((err as { errata_id: string }).errata_id);
      }
    }
  }
  return { nodeIds, errataIds };
}

export function validateExternalFile(assetKey: ExternalAssetKey, filePath: string): string[] {
  const errors: string[] = [];
  const { text, error } = checkNoBomAndRead(filePath);
  if (error || text === undefined) {
    errors.push(error ?? `无法读取 ${filePath}`);
    return errors;
  }

  checkRedlines(text, assetKey, errors);

  if (assetKey === 'download.html') {
    if (!/MicroMessenger/i.test(text)) {
      errors.push('download.html 缺少微信内置浏览器 User-Agent（MicroMessenger）检测逻辑');
    }
    if (!/URLSearchParams/.test(text) || !/town_profiles\.json/.test(text)) {
      errors.push('download.html 缺少 ?town= 参数解析或 ./data/town_profiles.json 读取逻辑');
    }
    return errors;
  }

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(text) as Record<string, unknown>;
  } catch (e) {
    errors.push(`${assetKey} 不是合法 JSON：${(e as Error).message}`);
    return errors;
  }

  const expectedTowns = loadExpectedTownships();
  const expectedByCode = new Map(expectedTowns.map((t) => [t.townCode, t]));

  if (assetKey === 'town_profiles.json') {
    const towns = parsed.towns;
    if (!Array.isArray(towns)) {
      errors.push('town_profiles.json 缺少 towns 数组');
      return errors;
    }
    if (towns.length !== expectedTowns.length) {
      errors.push(`town_profiles.json 镇街数量应为 ${expectedTowns.length} 个，实际为 ${towns.length} 个`);
    }
    const seenCodes = new Set<string>();
    for (const item of towns) {
      if (!item || typeof item !== 'object') {
        errors.push('town_profiles.json 存在非对象条目');
        continue;
      }
      const entry = item as Record<string, unknown>;
      const code = String(entry.townCode ?? '');
      const geoId = String(entry.geoId ?? '');
      const name = String(entry.name ?? '');
      const exp = expectedByCode.get(code);
      if (!exp) {
        errors.push(`未知 townCode: "${code}"`);
        continue;
      }
      if (seenCodes.has(code)) {
        errors.push(`重复 townCode: "${code}"`);
      }
      seenCodes.add(code);
      if (geoId !== exp.geoId) {
        errors.push(`townCode "${code}" 的 geoId 应为 "${exp.geoId}"，实际为 "${geoId}"`);
      }
      if (name !== exp.name) {
        errors.push(`townCode "${code}" 的 name 应为 "${exp.name}"，实际为 "${name}"`);
      }
      if (!entry.welcomeTitle || !entry.welcomeSubtitle) {
        errors.push(`townCode "${code}" 缺少 welcomeTitle 或 welcomeSubtitle`);
      }
      if (!Array.isArray(entry.highlightCheckinIds) || entry.highlightCheckinIds.length === 0) {
        errors.push(`townCode "${code}" 的 highlightCheckinIds 不能为空数组`);
      }
    }
    for (const exp of expectedTowns) {
      if (!seenCodes.has(exp.townCode)) {
        errors.push(`town_profiles.json 缺失镇街：${exp.townCode}（${exp.name}）`);
      }
    }
  } else if (assetKey === 'checkin_nodes.json') {
    const volumes = parsed.volumes;
    const nodes = parsed.nodes;
    if (!Array.isArray(volumes) || volumes.length !== 4) {
      errors.push('checkin_nodes.json 的 volumes 必须严格包含四卷');
    }
    if (!Array.isArray(nodes) || nodes.length === 0) {
      errors.push('checkin_nodes.json 的 nodes 不能为空');
      return errors;
    }
    const volumeIds = new Set(
      Array.isArray(volumes)
        ? volumes.map((v) => String((v as Record<string, unknown>)?.id ?? ''))
        : [],
    );
    const { nodeIds: validKbIds, errataIds: validErrataIds } = loadValidKbIds();
    const seenIds = new Set<string>();
    for (const rawNode of nodes) {
      if (!rawNode || typeof rawNode !== 'object') {
        errors.push('checkin_nodes.json 存在非对象节点');
        continue;
      }
      const n = rawNode as Record<string, unknown>;
      const id = String(n.id ?? '');
      const volumeId = String(n.volumeId ?? '');
      if (!id) errors.push('存在缺少 id 的打卡节点');
      if (seenIds.has(id)) errors.push(`重复节点 id: "${id}"`);
      seenIds.add(id);
      if (!volumeIds.has(volumeId)) {
        errors.push(`节点 "${id}" 的 volumeId "${volumeId}" 未在 volumes 中定义`);
      }
      if (typeof n.h5Unlocked !== 'boolean') {
        errors.push(`节点 "${id}" 缺少布尔字段 h5Unlocked`);
      }
      if (!Array.isArray(n.kbIds) || n.kbIds.length === 0) {
        errors.push(`节点 "${id}" 的 kbIds 不能为空`);
      } else {
        for (const kbId of n.kbIds) {
          if (!validKbIds.has(String(kbId))) {
            errors.push(`节点 "${id}" 引用了知识库中不存在的 kbId: "${String(kbId)}"`);
          }
        }
      }
      if (Array.isArray(n.errataRefs)) {
        for (const ref of n.errataRefs) {
          if (!validErrataIds.has(String(ref))) {
            errors.push(`节点 "${id}" 引用了知识库中不存在的 errataRef: "${String(ref)}"`);
          }
        }
      }
    }
  } else if (assetKey === 'wechat_auto_replies.json') {
    if (!parsed.subscribeReply || !Array.isArray(parsed.keywordReplies)) {
      errors.push('wechat_auto_replies.json 必须包含 subscribeReply 与 keywordReplies 数组');
      return errors;
    }
    const covered = new Set<string>();
    for (const rawItem of parsed.keywordReplies) {
      const item = rawItem as Record<string, unknown>;
      const code = String(item?.townCode ?? '');
      if (!expectedByCode.has(code)) {
        errors.push(`wechat_auto_replies.json 出现未知 townCode: "${code}"`);
      } else {
        covered.add(code);
      }
      if (!item?.replyText || !String(item.replyText).includes(code)) {
        errors.push(`wechat_auto_replies.json 中 "${code}" 的 replyText 需包含 ?town=${code} 参数链接`);
      }
    }
    if (covered.size !== expectedTowns.length) {
      errors.push(`wechat_auto_replies.json 仅覆盖 ${covered.size}/${expectedTowns.length} 个镇街`);
    }
  }

  return errors;
}

export function importFromIncoming(onlyKeys?: ExternalAssetKey[]): {
  imported: ExternalAssetKey[];
  failed: Array<{ key: ExternalAssetKey; errors: string[] }>;
} {
  mkdirSync(INCOMING_DIR, { recursive: true });
  const keys = onlyKeys ?? (Object.keys(TARGET_MAP) as ExternalAssetKey[]);
  const imported: ExternalAssetKey[] = [];
  const failed: Array<{ key: ExternalAssetKey; errors: string[] }> = [];

  for (const key of keys) {
    const src = resolve(INCOMING_DIR, key);
    if (!existsSync(src)) continue;
    const errs = validateExternalFile(key, src);
    if (errs.length > 0) {
      failed.push({ key, errors: errs });
      continue;
    }
    const dest = TARGET_MAP[key];
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(src, dest);
    imported.push(key);
  }
  return { imported, failed };
}

function runCli(): void {
  const isImport = process.argv.includes('--import');
  if (isImport) {
    const { imported, failed } = importFromIncoming();
    if (imported.length === 0 && failed.length === 0) {
      console.log('[external-content] incoming/ 中暂无待导入文件，已跳过。');
      return;
    }
    for (const key of imported) {
      console.log(`[external-content] 校验通过并已归位：${key} -> ${TARGET_MAP[key]}`);
    }
    if (failed.length > 0) {
      console.error('[external-content] 以下文件未通过校验，已拒绝覆盖目标目录：');
      for (const item of failed) {
        for (const err of item.errors) {
          console.error(`  - [${item.key}] ${err}`);
        }
      }
      process.exit(1);
    }
    return;
  }

  const requiredKeys: ExternalAssetKey[] = ['town_profiles.json', 'checkin_nodes.json', 'download.html'];
  const optionalKeys: ExternalAssetKey[] = ['wechat_auto_replies.json'];
  const allErrors: string[] = [];
  let checkedCount = 0;

  for (const key of requiredKeys) {
    checkedCount += 1;
    allErrors.push(...validateExternalFile(key, TARGET_MAP[key]));
  }
  for (const key of optionalKeys) {
    if (existsSync(TARGET_MAP[key])) {
      checkedCount += 1;
      allErrors.push(...validateExternalFile(key, TARGET_MAP[key]));
    }
  }

  if (allErrors.length > 0) {
    console.error('[external-content] 校验失败：');
    for (const e of allErrors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log(`[external-content] 校验通过：共检查 ${checkedCount} 项外包落盘文件（30 镇街、KB 外键与史实红线均自洽）。`);
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  runCli();
}
