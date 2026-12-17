/* 撤并乡镇完整逻辑断言：一对多承接 / 统一选择入口 / 名片文案规则 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import {
  ABOLISHED_TOWNSHIPS_POST1949,
  abolishedKindLabel,
} from '../src/data/canonicalFacts';
import { SHUYANG_30_TOWNSHIP_SEEDS } from '../src/data/shuyangTownshipsGeoJson';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8').replace(/\r\n/g, '\n');
const roots = ['components/RootsCardView.tsx','roots/Footprint.tsx','roots/print.ts','roots/identity.ts','roots/Picker.tsx','components/roots.css'].map(f=>read('src/'+f)).join('\n');
const facts = read('src/data/canonicalFacts.ts');

const checks: { name: string; ok: boolean }[] = [];
const ok = (name: string, pass: boolean) => checks.push({ name, ok: pass });
const has = (name: string, needle: string) => ok(name, roots.includes(needle));
const no = (name: string, needle: string) => ok(name, !roots.includes(needle));

const byName = (name: string) => ABOLISHED_TOWNSHIPS_POST1949.find((t) => t.name === name)!;
const validIds = new Set(SHUYANG_30_TOWNSHIP_SEEDS.map((s) => s.id));

// ===== 1. 数据结构：承接者一对多、类型分类、年份语义 =====
ok('撤并条目 12 条', ABOLISHED_TOWNSHIPS_POST1949.length === 12);
ok('每条都有承接者', ABOLISHED_TOWNSHIPS_POST1949.every((t) => t.successors.length > 0));
ok('承接者均为现行 30 镇街', ABOLISHED_TOWNSHIPS_POST1949.every((t) => t.successors.every((id) => validIds.has(id))));
ok('沭城镇分设 6 街道', byName('沭城镇').successors.length === 6 && byName('沭城镇').kind === 'split');
ok('南关乡分属 2 街道', byName('南关乡').successors.length === 2 && byName('南关乡').successors.includes('geo_sub_nanhu'));
ok('撤并类型仅保留 merge/split', ['merge', 'split'].every((k) => ABOLISHED_TOWNSHIPS_POST1949.some((t) => t.kind === k)));
ok('类型中文口径正确', abolishedKindLabel('split') === '拆分' && abolishedKindLabel('merge') === '撤并');
ok('旧字段已移除', !facts.includes('successorId:'));
ok('数据文件定义 successors 与 kind', facts.includes('successors: string[];') && facts.includes('kind: AbolishedKind;'));
ok('同名旧称表已移除', !facts.includes('SAME_DOMAIN_OLD_NAMES') && !facts.includes('SameDomainOldName'));
ok('撤并表不含同名旧地与农场', ['青伊湖农场', '七雄镇', '章集镇', '十字镇'].every((n) => !ABOLISHED_TOWNSHIPS_POST1949.some((t) => t.name === n)));

import {byId,derive,short} from '../src/roots/identity';
import {CITY_COORDS} from '../src/data/cityCoords';
const away=CITY_COORDS.find(c=>c.name==='上海')!;
for (const old of ABOLISHED_TOWNSHIPS_POST1949) {
 if(old.kind==='split'){
  const c=derive({old},away)
  ok('保留原名 '+old.name,!c.blocked&&!c.town&&!c.distance&&c.from===away&&c.line.endsWith('老'+old.name))
 }
 for(const id of old.successors){
  const town=byId(id)!
  const c=derive({town,old},town)
  ok(old.name+' 不自动认定回家',!c.blocked&&!c.line.includes('我回家了')&&c.line.includes(short(old.name))&&c.relation.includes(town.name))
  const normal=derive({town},null)
  ok('现行选择不继承旧名',!normal.blocked&&!normal.old)
 }
}
has('多地可保留旧称','只保留老')
has('旧名有年份和来历','card.old.note')
no('不按经度猜朝代','lng < 118.7')

const failed = checks.filter((c) => !c.ok);
console.log(`撤并逻辑断言 ${checks.length - failed.length}/${checks.length} 通过`);
if (failed.length) {
  failed.forEach((c) => console.error('  ✗ ' + c.name));
  process.exit(1);
}
