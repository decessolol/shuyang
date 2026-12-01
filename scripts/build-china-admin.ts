/* 生成 src/data/chinaAdminPlaces.ts：国家 → 省 → 市 → 区县 四级真实行政区划。
   数据源：xiangyuecn/AreaCity-JsSpider-StatsGov 的 ok_data_level4.csv（民政部区划代码，deep=0/1/2）。
   运行：npx tsx scripts/build-china-admin.ts
   区县坐标沿用所属地级市中心，approx=true，只用于直线距离量级估算，不伪造精确坐标。
   按用户约定：宿迁市下不列沭阳县（沭阳镇街在寻根名片内单独选择）。 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CITY_COORDS, OVERSEAS_PLACES } from '../src/data/cityCoords';

const CSV_URL =
  'https://raw.githubusercontent.com/xiangyuecn/AreaCity-JsSpider-StatsGov/master/src/%E9%87%87%E9%9B%86%E5%88%B0%E7%9A%84%E6%95%B0%E6%8D%AE/ok_data_level4.csv';

interface RawRow { id: string; pid: string; deep: number; name: string; fullName: string; extId: string }

function parseCsv(text: string): RawRow[] {
  return text
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => {
      // 字段：id,pid,deep,name,pinyin_prefix,pinyin,ext_id,ext_name
      const fields: string[] = [];
      let cur = '';
      let quoted = false;
      for (const ch of line) {
        if (ch === '"') { quoted = !quoted; continue; }
        if (ch === ',' && !quoted) { fields.push(cur); cur = ''; continue; }
        cur += ch;
      }
      fields.push(cur);
      return {
        id: fields[0] ?? '',
        pid: fields[1] ?? '',
        deep: Number(fields[2] ?? -1),
        name: fields[3] ?? '',
        extId: fields[6] ?? '',
        fullName: fields[7] ?? '',
      };
    })
    .filter((r) => r.deep >= 0 && r.deep <= 2 && r.name && r.fullName);
}

function provinceCapital(province: string) {
  return (
    CITY_COORDS.find((c) => c.province === province && !c.approx) ??
    CITY_COORDS.find((c) => c.province === province) ??
    CITY_COORDS[0]
  );
}

async function main() {
  let csv: string;
  try {
    const response = await fetch(CSV_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    csv = await response.text();
  } catch (err) {
    // 网络抖动时用已下载的同一份源数据缓存（/tmp/ok_data_level4.csv），内容仍来自同一 URL
    try {
      csv = readFileSync('/tmp/ok_data_level4.csv', 'utf8');
      console.warn('[china-admin] 在线读取失败，改用本地同源缓存', (err as Error).message);
    } catch {
      throw err;
    }
  }
  const rows = parseCsv(csv);
  const provinces = new Map(rows.filter((r) => r.deep === 0).map((r) => [r.id, r]));
  const cityRows = rows.filter((r) => r.deep === 1);
  const districtRows = rows.filter((r) => r.deep === 2);

  // 港澳台已有合规名称与坐标，优先复用既有条目，绝不把北京坐标冒充当地坐标
  const specialProvinces: Record<string, string> = {
    台湾省: '中国台湾',
    香港特别行政区: '中国香港',
    澳门特别行政区: '中国澳门',
  };
  const placeOf = (adcode: string, fullName: string, province: string) => {
    const special = OVERSEAS_PLACES.find((c) => c.name === specialProvinces[province]);
    if (special) return { coord: special, exact: false };
    const exact =
      CITY_COORDS.find((c) => c.id === adcode) ??
      CITY_COORDS.find((c) => c.fullName === fullName && c.province === province);
    if (exact) return { coord: exact, exact: true };
    return { coord: provinceCapital(province), exact: false };
  };

  interface Out {
    id: string; name: string; fullName: string; province: string; city: string;
    group: string; region: string; level: 'city' | 'district';
    lng: number; lat: number; approx: boolean;
  }
  const out: Out[] = [];
  const seen = new Set<string>();
  const cityById = new Map<string, Out>();

  const push = (p: Out) => {
    if (seen.has(p.id)) return;
    seen.add(p.id);
    out.push(p);
  };

  for (const row of cityRows) {
    const provinceRow = provinces.get(row.pid);
    if (!provinceRow) continue;
    const province = provinceRow.fullName;
    const adcode = row.extId.slice(0, 6);
    const { coord, exact } = placeOf(adcode, row.fullName, province);
    const cityLabel = row.name.includes('直辖县级') ? province : row.fullName;
    const p: Out = {
      id: adcode,
      name: row.name,
      fullName: row.fullName,
      province,
      city: cityLabel,
      group: province,
      region: specialProvinces[province] ? '中国港澳台地区' : coord.region,
      level: 'city',
      lng: coord.lng,
      lat: coord.lat,
      approx: coord.approx || !exact,
    };
    push(p);
    cityById.set(row.id, p);
  }

  for (const row of districtRows) {
    const city = cityById.get(row.pid);
    const provinceRow = city ? provinces.get(cityRows.find((c) => c.id === row.pid)!.pid) : undefined;
    if (!city || !provinceRow) continue;
    // 用户约定：宿迁下不列沭阳，沭阳各镇街在县域打卡图与家乡选择器中单独维护
    if (city.fullName === '宿迁市' && row.fullName === '沭阳县') continue;
    const adcode = row.extId.slice(0, 6);
    push({
      id: adcode,
      name: row.name,
      fullName: row.fullName,
      province: city.province,
      city: city.city,
      group: city.province,
      region: city.region,
      level: 'district',
      lng: city.lng,
      lat: city.lat,
      approx: true,
    });
  }

  const cityCount = out.filter((p) => p.level === 'city').length;
  const districtCount = out.filter((p) => p.level === 'district').length;
  if (out.some((p) => p.fullName === '沭阳县')) throw new Error('宿迁下的沭阳县未被排除');
  if (districtCount < 3000) throw new Error(`区县数量异常：${districtCount}`);

  // 大数组若写成对象字面量会触发 TS7「union type too complex」；以 JSON 文本解析规避，数据不变
  const body = JSON.stringify(out);
  const file =
    `/* 自动生成，请勿手改。数据源：民政部行政区划代码（ok_data_level4.csv deep=0/1/2）。\n` +
    `   省 ${provinces.size} · 市 ${cityCount} · 区县 ${districtCount}。区县坐标沿用所属市中心（approx=true）。\n` +
    `   宿迁市下已排除沭阳县；沭阳镇街在县域打卡图与家乡选择器中单独维护。 */\n` +
    `export interface AdminPlace {\n` +
    `  id: string;\n  name: string;\n  fullName: string;\n  province: string;\n  city: string;\n  group: string;\n  region: string;\n` +
    `  level: 'city' | 'district';\n  lng: number;\n  lat: number;\n  approx: boolean;\n}\n\n` +
    'export const CHINA_ADMIN_PLACES: AdminPlace[] = JSON.parse(`' + body + '`) as AdminPlace[];\n';
  writeFileSync(resolve(process.cwd(), 'src/data/chinaAdminPlaces.ts'), file, 'utf8');
  console.log(`[china-admin] 生成省 ${provinces.size} · 市 ${cityCount} · 区县 ${districtCount}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
