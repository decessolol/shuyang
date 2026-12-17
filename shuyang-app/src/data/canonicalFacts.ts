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

/** 逐镇专属的 Slogan 定稿：覆盖全县 30 镇街，去行政化、立足真实地望与风物 */
export const CANONICAL_TOWN_SLOGANS: Record<string, string> = {
  // 6 街道
  geo_sub_shucheng: '千年县治核心 · 古船城所在',
  geo_sub_mengxi: '城东新城 · 以北宋沈括号得名',
  geo_sub_nanhu: '南关水乡旧韵 · 生态宜居新城',
  geo_sub_shizi: '城东南水陆通衢 · 经开区枢纽',
  geo_sub_qixiong: '新沂河南岸 · 老沭河东段沃野',
  geo_sub_zhangji: '柴米河畔古集 · 八庙治水遗存',
  // 23 镇 + 1 乡
  geo_town_tongyang: '县西古邑 · 建陵与阴平文脉带',
  geo_town_yanji: '虞姬故里 · 花木颜集',
  geo_town_xinhe: '新河胡家花园 · 绿海周圈花乡',
  geo_town_zhaxia: '花木名镇 · 沭派盆景技艺高地',
  geo_town_miaotou: '古阴平岗岭 · 县西北花木通衢',
  geo_town_longmiao: '孤山万山近邻 · 县北古驿名镇',
  geo_town_xianguan: '万北古遗址畔 · 县北木业强镇',
  geo_town_hanshan: '全县最高峰 · 蓝晶石矿与抗战热土',
  geo_town_huachong: '沭新河穿境 · 县东北水陆要道',
  geo_town_yuelai: '西南水网沃野 · 导沭整沂粮仓',
  geo_town_qingyihu: '康熙县志北界 · 青伊湖稻渔水乡',
  geo_town_sangxu: '厚丘古邑 · 1121年宋江夺船处',
  geo_town_gaoxu: '沭东二墟之一 · 新沂河下游渡口',
  geo_town_liheng: '两河冲积良田 · 城东丰饶粮乡',
  geo_town_gengxu: '西乡圩田旧俗 · 多肉蝴蝶兰花海',
  geo_town_yitao: '沂沭水文古镇 · 县东南门户',
  geo_town_wuji: '沭新河古码头 · 东北乡商贸旧集',
  geo_town_qianji: '县境古南界东端 · 钱集老鹅之乡',
  geo_town_tanggou: '淮北水乡古集 · 京沪南出通衢',
  geo_town_huji: '南六塘河古界 · 县南通淮咽喉',
  geo_town_machang: '苏北革命老区 · 作家白夜故里',
  geo_town_liuji: '北六塘河畔 · 古南界西段地标',
  geo_town_longji: '西南平原大集 · 进城通衢门户',
  geo_township_xixu: '全县唯一建制乡 · 苏北田园水圩',
};

/** 30 镇街「一镇一签」未定位题跋短句：立足真实风物与典故，不冒充定位、不与正文首句重复 */
export const CANONICAL_TOWN_POETIC_LINES: Record<string, string> = {
  geo_sub_shucheng: '千载古船城，袁藤老街映文枢',
  geo_sub_mengxi: '梦溪清韵远，一城新绿接东关',
  geo_sub_nanhu: '迎薰门外水，旧日南关入画来',
  geo_sub_shizi: '十字古桥畔，通衢四达见新章',
  geo_sub_qixiong: '老沭河东岸，长堤烟树望平川',
  geo_sub_zhangji: '柴米河波暖，八庙犹传治水功',
  geo_town_tongyang: '建陵阴平地，岗岭犹存两汉风',
  geo_town_yanji: '虞溪留旧韵，十里花海醉春风',
  geo_town_xinhe: '一河分南北，绿海周圈万树春',
  geo_town_zhaxia: '腊梅银杏里，匠心一脉沭派枝',
  geo_town_miaotou: '古道穿岗岭，一路花香北去长',
  geo_town_longmiao: '北望孤山近，驿路平畴稻麦深',
  geo_town_xianguan: '万北千年土，北疆林海木香浓',
  geo_town_hanshan: '一峰凌平楚，蓝晶映日浩气存',
  geo_town_huachong: '沭新河水阔，东北古集帆影长',
  geo_town_yuelai: '水网纵横处，今朝千里稻花香',
  geo_town_qingyihu: '青伊湖水碧，三县交界一水标',
  geo_town_sangxu: '厚丘两千载，湖荡曾闻古渡声',
  geo_town_gaoxu: '二墟连海气，下游水土沃平川',
  geo_town_liheng: '两河滋沃土，东翼丰年万顷秋',
  geo_town_gengxu: '昔年圩堤地，今日繁花锦绣乡',
  geo_town_yitao: '名留沂沭涛，东南水阔见沧桑',
  geo_town_wuji: '昔日粮船渡，东北新畴岁月长',
  geo_town_qianji: '六塘南界阔，古集鹅香醉客心',
  geo_town_tanggou: '塘渠绕古集，一脉水乡岁月幽',
  geo_town_huji: '南界六塘水，古道通淮车马连',
  geo_town_machang: '星火燃淮北，一纸风云志气豪',
  geo_town_liuji: '西接宿泗地，南界平川麦浪深',
  geo_town_longji: '西南平阔地，古集新风入画廊',
  geo_township_xixu: '一乡留古意，水圩田园梦故园',
};

/** 两汉满白文缪篆入印正体繁体映射（方案 B：契合沭阳两汉东海郡建县渊源，汉印不用简体） */
export const CANONICAL_SEAL_TRADITIONAL: Record<string, string> = {
  沭阳之印: '沭陽之印',
  沭水归心: '沭水歸心',
  问俗沭阳: '問俗沭陽',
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
  {
    pattern: /(?<![非勿误纠禁])塘沟(?:镇)?胡家花园|胡家花园[（(]塘沟[^）)]*[）)]|胡家花园[^。！？\n非勿误纠禁]{0,12}(?:位于|坐落于|属|在)[^。！？\n非勿误纠禁]{0,6}塘沟|塘沟胡氏(?:营建|先祖)[^。！？\n非勿误纠禁]{0,20}胡家花园/,
    why: 'ERR-07：沭阳胡家花园位于新河镇周圈村（3A 景区），严禁误归塘沟镇',
  },
  {
    pattern: /袁公藤[^。！？\n]{0,16}(?:乾隆十年|1745)[^。！？\n]{0,8}栽植/,
    why: '袁枚手植藤栽植于清乾隆八年（1743），而非乾隆十年（1745）',
  },
  {
    pattern: /(?<![非勿误纠从])城隍庙[^。！？\n]{0,12}县署西侧/,
    why: '方志载城隍庙位于「县治南半里」（城内大街中段南侧），而非县署西侧',
  },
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
