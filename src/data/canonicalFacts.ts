/* 单一事实源（SSOT）：经《沭阳县志》与官方历史沿革核实过的定稿表述。
   任何新增点位/人物/路线写入知识库前，须先用 assertNoStaleWording 校验，
   防止已修正的旧表述回流。此文件为手工维护的校据基准，非自动生成。 */

/** 逐镇通用的四条沿革定稿（宣纸名片用例） */
export const CANONICAL_HISTORY_LINES = {
  chunqiu: '鲁楚交会，淮北膏腴之地',
  han: '东海郡厚丘县故地',
  nanbeichao: '南朝梁置僮阳郡，东魏改沭阳郡，北周定名沭阳',
  mingqing: '明代属淮安府，清雍正后属海州',
} as const;

export type CanonicalHistoryKey = keyof typeof CANONICAL_HISTORY_LINES;

/** 逐镇专属的 Slogan 定稿：仅覆盖有明确地方纪念物的镇，其余沿用各镇 subtitle */
export const CANONICAL_TOWN_SLOGANS: Record<string, string> = {
  geo_town_yanji: '虞姬故里 · 花木颜集',
};

/** 已修正的错误表述 —— 出现即视为旧稿回流 */
const STALE_WORDING_PATTERNS: ReadonlyArray<{ pattern: RegExp; why: string }> = [
  { pattern: /徐楚边陲与淮北农耕带/, why: '「农耕带」为现代学术地理词，已改「膏腴之地」' },
  { pattern: /农耕之源/, why: '非定稿，春秋属鲁、战国属楚，用「鲁楚交会」' },
  { pattern: /明属淮安府、清雍正后属海州直隶州/, why: '明代属淮安府、清雍正后属海州，已拆为两句' },
  { pattern: /明清属海州直隶州/, why: '明代属淮安府、清雍正后才属海州，「明清属海州」不通' },
  { pattern: /南朝宋梁侨置僮县\/僮阳郡/, why: '梁置僮阳郡、东魏改沭阳郡，侨置者为刘宋僮县' },
  { pattern: /建制重镇 · 虞姬故里/, why: '「建制重镇」行政化，颜集已改「虞姬故里 · 花木颜集」' },
  { pattern: /花木发源乡/, why: '颜集为花木发轫地之一，不可写「发源乡」' },
  { pattern: /虞姬真故里/, why: '正史未载籍贯，「真」会把传说写成定论' },
  { pattern: /船形砖城有北门|迎恩门为北门|迎恩门（北门）/, why: '方志载船形砖城无北门，迎恩为县东之桥' },
  { pattern: /青伊湖包含桑墟湖/, why: '桑墟湖浸灌而成青伊湖，与硕项湖相接而非包含' },
];

export interface StaleFinding {
  why: string;
  matched: string;
}

/** 返回文本中命中的旧表述；无命中表示通过 */
export function findStaleWording(text: string): StaleFinding[] {
  const findings: StaleFinding[] = [];
  for (const { pattern, why } of STALE_WORDING_PATTERNS) {
    const match = text.match(pattern);
    if (match) findings.push({ why, matched: match[0] });
  }
  return findings;
}

/** 校验失败即抛错，供构建期或数据写入期调用 */
export function assertNoStaleWording(text: string, label = '文本'): void {
  const findings = findStaleWording(text);
  if (findings.length) {
    const detail = findings.map((f) => `「${f.matched}」：${f.why}`).join('；');
    throw new Error(`[SSOT] ${label} 含已废止表述 —— ${detail}`);
  }
}

/** 校验一组定稿字段，返回全部问题而不抛错（便于批量报告） */
export function auditCanonicalLines(lines: Record<string, string>): StaleFinding[] {
  const findings: StaleFinding[] = [];
  for (const [key, value] of Object.entries(lines)) {
    for (const finding of findStaleWording(value)) {
      findings.push({ why: `${key} — ${finding.why}`, matched: finding.matched });
    }
  }
  return findings;
}

/**
 * 1949 年后沭阳已撤销/合并的乡镇级建制。
 * 不含单纯的「撤乡设镇」更名，也不含旧名与今地同名/同域的旧称。
 * 依据：沭阳县政府沭政发〔2021〕8 号、宿迁市政府宿政发〔2021〕17 号、
 * 《沭阳县各乡、镇、街道的前世今生》沿革梳理。
 *
 * successors 指向现行 30 镇街，可以是一对多：
 * - merge：整体并入单一镇街；
 * - split：辖域分属多个镇街（如沭城镇分设 6 街道）。
 * year 一律表示该建制的撤销/合并年份。
 */
export type AbolishedKind = 'merge' | 'split';

export interface AbolishedTownship {
  name: string;
  year: number;
  successors: string[];
  kind: AbolishedKind;
  note: string;
  /** 一对多时的今属文字，缺省由 successors 对应的现行镇街名拼接 */
  successorLabel?: string;
}

export const ABOLISHED_TOWNSHIPS_POST1949: AbolishedTownship[] = [
  { name: '环城乡', year: 1958, successors: ['geo_sub_shucheng'], kind: 'merge', note: '并入沭城镇（今沭城街道一带）' },
  { name: '南关乡', year: 2000, successors: ['geo_sub_shucheng', 'geo_sub_nanhu'], kind: 'split', note: '撤销建制，辖域并入沭城镇；今分属沭城、南湖两街道', successorLabel: '沭城街道、南湖街道' },
  { name: '沭城镇', year: 2013, successors: ['geo_sub_shucheng', 'geo_sub_mengxi', 'geo_sub_nanhu', 'geo_sub_qixiong', 'geo_sub_zhangji', 'geo_sub_shizi'], kind: 'split', note: '撤销镇建制，分设沭城、梦溪、南湖、七雄、章集、十字 6 街道', successorLabel: '沭城、梦溪、南湖、七雄、章集、十字 6 街道' },
  { name: '东小店乡', year: 2021, successors: ['geo_sub_zhangji'], kind: 'merge', note: '与章集街道合并为新的章集街道' },
  { name: '张圩乡', year: 2021, successors: ['geo_town_qianji'], kind: 'merge', note: '与钱集镇合并为新的钱集镇' },
  { name: '周集乡', year: 2021, successors: ['geo_town_tanggou'], kind: 'merge', note: '与塘沟镇合并为新的塘沟镇' },
  { name: '官墩乡', year: 2021, successors: ['geo_town_hanshan'], kind: 'merge', note: '与韩山镇合并为新的韩山镇' },
  { name: '茆圩乡', year: 2021, successors: ['geo_town_sangxu'], kind: 'merge', note: '与桑墟镇合并为新的桑墟镇；厚邱村即古厚丘县治所在' },
  { name: '汤涧镇', year: 2021, successors: ['geo_town_liheng'], kind: 'merge', note: '与李恒镇合并为新的李恒镇' },
  { name: '湖东镇', year: 2021, successors: ['geo_town_gaoxu'], kind: 'merge', note: '与高墟镇合并为新的高墟镇' },
  { name: '北丁集乡', year: 2021, successors: ['geo_town_gengxu'], kind: 'merge', note: '与耿圩镇合并为新的耿圩镇' },
  { name: '万匹乡', year: 2021, successors: ['geo_town_xianguan'], kind: 'merge', note: '与贤官镇合并为新的贤官镇' },
];

/** 撤并类型中文口径：同名复设已移出本表，不再需要「并入后复设」分支 */
export function abolishedKindLabel(kind: AbolishedKind): string {
  return kind === 'split' ? '拆分' : '撤并';
}
