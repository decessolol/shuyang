/* 自动生成：源自 public/data/shuyang_history_culture_kb.json（v2.5.1），由 scripts/build-culture-kb.ts 生成。
   核心 5 模块：18 期建制沿革 / 13 位人物 / 28 项遗产 / 6 地理水陆节点 / 6 考据进程节点。
   扩展 5 模块（船城专题、28 处地标、3 条实测校验、9 条县志原文、15 条刊误）见 src/data/cultureKBExtended.ts。
   地图字段（superior/capitalSiteId/color/summary/activeSites/migrationPath）与扁平 tags 为本地兼容映射。 */

export const KB_VERSION = "2.5.1" as const;
export const KB_DATASET_NAME = "沭阳历史文化全量静态知识库（1997版《沭阳县志》全卷校勘刊误版）" as const;

export type KbRelation =
  | 'BELONGS_TO_ERA'
  | 'LOCATED_IN_SPACE'
  | 'CONNECTED_BY_ROUTE'
  | 'CAUSED_OR_SHIFTED_BY'
  | 'ASSOCIATED_WITH_PERSON'
  | 'ASSOCIATED_WITH_SITE'
  | 'BORN_IN'
  | 'GEO_LOCATED_AT'
  | 'RELATED_TO'
  | 'REPRESENTS'
  | 'NEAR'
  | 'MEASURES'
  | 'VALIDATES'
  | 'CORRECTS'
  | 'HAS_MEASUREMENT'
  | 'DEBATED_IN';

export interface KbEdge {
  relation: KbRelation;
  target: string;
}

/** 五维正交标签：朝代 / 空间 / 历史功能 / 考据状态 / 用户视角 */
export interface KbTagAxes {
  era_tag: string[];
  space_tag: string[];
  theme_tag: string[];
  evidence_tag: string[];
  lens_tag: string[];
}

export type KbNodeModule =
  | 'era'
  | 'figure'
  | 'heritage'
  | 'geo'
  | 'event'
  | 'citywall'
  | 'landmark'
  | 'measurement'
  | 'source'
  | 'errata';

export interface KbNodeMeta {
  module: KbNodeModule;
  name: string;
}

export interface CultureMediaItem {
  file: string;
  url: string;
  role: string;
  verified: string;
  sourcePage: string;
  originalUrl: string;
  note?: string;
}

export interface CultureMediaBundle {
  count: number;
  dir?: string;
  rights?: string;
  items: CultureMediaItem[];
}


export interface CultureEra {
  eraId: string;
  name: string;
  yearRange: string;
  startYear: number;
  endYear: number;
  ancientNames: string[];
  modernLocation: string;
  affiliation: string;
  notes: string;
  relatedFigureIds: string[];
  relatedHeritageIds: string[];
  // 地图映射字段
  superior: string;
  capitalSiteId: string;
  color: string;
  summary: string;
  activeSites: string[];
  migrationPath: [number, number][];
  // 本体与关系
  nodeType: string;
  tagAxes: KbTagAxes;
  edges: KbEdge[];
  modernTownships: string[];
}


export const CULTURE_ERAS: CultureEra[] = [
  {
    "eraId": "SY-00",
    "name": "史前至先秦（新石器时代—战国）",
    "yearRange": "约公元前5000年—公元前222年",
    "startYear": -5000,
    "endYear": -222,
    "ancientNames": [
      "东夷古聚落",
      "中城邑（春秋鲁南境）",
      "小营城（鲁哀公三年）"
    ],
    "modernLocation": "今沭阳县万北、东柳、阴平、庙头、韩山、吕台等遗址群",
    "affiliation": "夏商属徐州 / 周属青州 / 春秋末属鲁国南境 / 战国属楚国",
    "notes": "据1997版《沭阳县志》概述、大事记及文物胜迹卷载，早在7000年前先民即在此繁衍生息，境内发现新石器时代文化遗址11处、商周文化遗址7处（涵盖青莲岗、大汶口、龙山、岳石及商周文化层）。鲁成公九年（前582年）建中城邑（今县城至庙头之间，清乾隆后因洪水冲刷难寻），鲁哀公三年（前492年）宋司马桓魋作乱筑小营城（治南3里）。",
    "relatedFigureIds": [],
    "relatedHeritageIds": [
      "SY-C-14",
      "SY-C-15",
      "SY-C-16",
      "SY-C-17"
    ],
    "superior": "夏商徐州 / 周青州 / 春秋鲁南 / 战国楚境",
    "capitalSiteId": "site_zhongcheng",
    "color": "#7a5c3a",
    "summary": "7000年前万北等新石器先民繁衍，春秋鲁成公九年（前582）建中城邑、鲁哀公三年（前492）筑小营城。",
    "activeSites": [
      "site_zhongcheng"
    ],
    "migrationPath": [],
    "nodeType": "EraDivision",
    "tagAxes": {
      "era_tag": [
        "先秦春秋战国"
      ],
      "space_tag": [
        "县域全域",
        "北部丘陵与边区"
      ],
      "theme_tag": [
        "政区建制",
        "郡县沿革"
      ],
      "evidence_tag": [
        "志书明确记载",
        "学界存在争议"
      ],
      "lens_tag": [
        "考据深潜",
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-15"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-16"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-17"
      },
      {
        "relation": "DEBATED_IN",
        "target": "SY-E-02"
      }
    ],
    "modernTownships": [
      "万匹乡",
      "阴平镇",
      "庙头镇",
      "韩山镇",
      "桑墟镇"
    ]
  },
  {
    "eraId": "SY-01",
    "name": "秦代",
    "yearRange": "公元前221年—公元前207年",
    "startYear": -221,
    "endYear": -207,
    "ancientNames": [
      "厚丘县"
    ],
    "modernLocation": "今沭阳县城北郊一带",
    "affiliation": "薛郡 / 郯郡 / 东海郡（史料记载有异）",
    "notes": "秦统一六国后置厚丘县，为沭阳境内有明确行政建制之始。【刊误与版本校注】关于秦代属郡，1997版《沭阳县志》大事记（第40页）与建置沿革（第126页）作“初属薛郡，后改属郯郡”；汉高祖五年（前202年）后置东海郡，部分文献径作“秦东海郡”系沿袭汉代郡名。",
    "relatedFigureIds": [
      "SY-P-02"
    ],
    "relatedHeritageIds": [
      "SY-C-03",
      "SY-C-09",
      "SY-C-14"
    ],
    "superior": "薛郡 → 郯郡",
    "capitalSiteId": "",
    "color": "#8c2d19",
    "summary": "秦统一后境域初属薛郡、后属郯郡，尚未置县。",
    "activeSites": [],
    "migrationPath": [],
    "nodeType": "EraDivision",
    "tagAxes": {
      "era_tag": [
        "秦汉"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "政区建制",
        "郡县沿革"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-02"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-03"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-09"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-14"
      }
    ],
    "modernTownships": []
  },
  {
    "eraId": "SY-02",
    "name": "西汉",
    "yearRange": "公元前202年—公元8年",
    "startYear": -202,
    "endYear": 8,
    "ancientNames": [
      "厚丘县",
      "建陵县",
      "阴平县",
      "僮县（东部）"
    ],
    "modernLocation": "厚丘（城北）、建陵（县西北）、阴平（县北）",
    "affiliation": "东海郡 / 临淮郡",
    "notes": "境域分属多县；汉武帝元朔年间曾分封出厚丘、建陵、阴平等侯国。",
    "relatedFigureIds": [
      "SY-P-02"
    ],
    "relatedHeritageIds": [
      "SY-C-03",
      "SY-C-09",
      "SY-C-14"
    ],
    "superior": "东海郡 / 临淮郡",
    "capitalSiteId": "site_houqiu",
    "color": "#8c2d19",
    "summary": "武帝时始置厚丘县，属东海郡（治厚镇），为沭阳建县之始。",
    "activeSites": [
      "site_houqiu",
      "site_zhongcheng",
      "site_yinping"
    ],
    "migrationPath": [
      [
        118.79,
        34.3
      ],
      [
        118.6,
        34.26
      ],
      [
        118.69,
        34.24
      ]
    ],
    "nodeType": "EraDivision",
    "tagAxes": {
      "era_tag": [
        "秦汉"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "政区建制",
        "郡县沿革"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-02"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-03"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-09"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-14"
      }
    ],
    "modernTownships": [
      "阴平镇"
    ]
  },
  {
    "eraId": "SY-03",
    "name": "东汉",
    "yearRange": "公元25年—220年",
    "startYear": 25,
    "endYear": 220,
    "ancientNames": [
      "厚丘县",
      "阴平县",
      "僮县（东部）"
    ],
    "modernLocation": "厚丘（城北）、阴平（县北）",
    "affiliation": "东海郡 / 下邳国",
    "notes": "建陵县并入厚丘县，东汉末年战乱导致政区省并加剧。",
    "relatedFigureIds": [],
    "relatedHeritageIds": [
      "SY-C-14"
    ],
    "superior": "东海郡 / 下邳国 → 东海国（魏）",
    "capitalSiteId": "site_houqiu",
    "color": "#946b3a",
    "summary": "废侯国置阴平、建陵二县；三国魏立东海国领十一县。",
    "activeSites": [
      "site_houqiu",
      "site_yinping"
    ],
    "migrationPath": [
      [
        118.79,
        34.3
      ],
      [
        118.69,
        34.24
      ]
    ],
    "nodeType": "EraDivision",
    "tagAxes": {
      "era_tag": [
        "秦汉"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "政区建制",
        "郡县沿革"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-14"
      }
    ],
    "modernTownships": [
      "阴平镇"
    ]
  },
  {
    "eraId": "SY-04",
    "name": "西晋",
    "yearRange": "公元265年—316年",
    "startYear": 265,
    "endYear": 316,
    "ancientNames": [
      "厚丘县",
      "阴平县",
      "僮县（东部）"
    ],
    "modernLocation": "厚丘（城北）、阴平（县北）",
    "affiliation": "徐州东海郡 / 临淮郡",
    "notes": "基本沿袭东汉建制格局。",
    "relatedFigureIds": [],
    "relatedHeritageIds": [],
    "superior": "徐州东海郡 / 临淮郡",
    "capitalSiteId": "site_houqiu",
    "color": "#946b3a",
    "summary": "西晋裁阴平县，封鲁芝于阴平，县变为采邑。",
    "activeSites": [
      "site_houqiu",
      "site_yinping"
    ],
    "migrationPath": [
      [
        118.79,
        34.3
      ],
      [
        118.69,
        34.24
      ]
    ],
    "nodeType": "EraDivision",
    "tagAxes": {
      "era_tag": [
        "魏晋南北朝"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "政区建制",
        "郡县沿革"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [],
    "modernTownships": [
      "阴平镇"
    ]
  },
  {
    "eraId": "SY-05",
    "name": "东晋南朝",
    "yearRange": "公元317年—577年",
    "startYear": 317,
    "endYear": 577,
    "ancientNames": [
      "僮阳郡",
      "南东莞郡",
      "沭阳郡",
      "怀文县"
    ],
    "modernLocation": "今沭城街道一带",
    "affiliation": "南徐州 / 北徐州 / 东徐州",
    "notes": "北方流民南迁导致侨置州郡极多；南朝梁天监五年（506年）置僮阳郡，后改沭阳郡（领怀文县），“沭阳”作为政区名首次出现；东魏武定七年（549年）改设怀文县。",
    "relatedFigureIds": [
      "SY-P-06"
    ],
    "relatedHeritageIds": [],
    "superior": "南徐州 / 北徐州 / 东徐州",
    "capitalSiteId": "site_huaiwen_old",
    "color": "#2b506e",
    "summary": "梁置僮阳郡；东魏武定七年（549年）改沭阳郡并置怀文县。",
    "activeSites": [
      "site_tongxian",
      "site_huaiwen_old",
      "site_shucheng"
    ],
    "migrationPath": [
      [
        118.77,
        34.08
      ],
      [
        118.764,
        34.122
      ],
      [
        118.7746,
        34.1351
      ]
    ],
    "nodeType": "EraDivision",
    "tagAxes": {
      "era_tag": [
        "魏晋南北朝"
      ],
      "space_tag": [
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "政区建制",
        "郡县沿革"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-06"
      }
    ],
    "modernTownships": [
      "沭城街道"
    ]
  },
  {
    "eraId": "SY-06",
    "name": "北周",
    "yearRange": "公元578年—581年",
    "startYear": 578,
    "endYear": 581,
    "ancientNames": [
      "沭阳县"
    ],
    "modernLocation": "今沭城街道",
    "affiliation": "海州",
    "notes": "北周建德七年（578年）改怀文县为沭阳县（因治所位于沭水之北，水北为阳而得名），县名正式定型并沿用至今。【刊误与版本校注】1997版《沭阳县志》大事记（第42页）与建置沿革（第126页）均作“北周武帝建德七年（578）”，同书治所简介·怀文故城条（第134页）误作“北周建德六年（577）”，应以正史及建置沿革“建德七年（578）”为准。",
    "relatedFigureIds": [],
    "relatedHeritageIds": [
      "SY-C-13"
    ],
    "superior": "海州",
    "capitalSiteId": "site_huaiwen_old",
    "color": "#2b506e",
    "summary": "北周建德七年（578年）改怀文县为沭阳县（因治所位于沭水之北，水北为阳而得名），县名正式定型并沿用至今。",
    "activeSites": [
      "site_huaiwen_old",
      "site_shucheng"
    ],
    "migrationPath": [
      [
        118.764,
        34.122
      ],
      [
        118.7746,
        34.1351
      ]
    ],
    "nodeType": "EraDivision",
    "tagAxes": {
      "era_tag": [
        "魏晋南北朝",
        "578年北周定名"
      ],
      "space_tag": [
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "政区建制",
        "郡县沿革"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-13"
      }
    ],
    "modernTownships": [
      "沭城街道"
    ]
  },
  {
    "eraId": "SY-07",
    "name": "隋代",
    "yearRange": "公元581年—618年",
    "startYear": 581,
    "endYear": 618,
    "ancientNames": [
      "沭阳县"
    ],
    "modernLocation": "今沭城街道",
    "affiliation": "海州（大业年间改称东海郡）",
    "notes": "隋初废郡存州，大业三年（607年）改海州为东海郡。",
    "relatedFigureIds": [],
    "relatedHeritageIds": [],
    "superior": "海州（大业年间改称东海郡）",
    "capitalSiteId": "site_shucheng",
    "color": "#2d5e43",
    "summary": "隋初废郡存州，大业三年（607年）改海州为东海郡。",
    "activeSites": [
      "site_shucheng",
      "site_huaiwen_old"
    ],
    "migrationPath": [
      [
        118.7746,
        34.1351
      ],
      [
        118.764,
        34.122
      ]
    ],
    "nodeType": "EraDivision",
    "tagAxes": {
      "era_tag": [
        "隋唐五代"
      ],
      "space_tag": [
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "政区建制",
        "郡县沿革"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [],
    "modernTownships": [
      "沭城街道"
    ]
  },
  {
    "eraId": "SY-08",
    "name": "唐代",
    "yearRange": "公元618年—907年",
    "startYear": 618,
    "endYear": 907,
    "ancientNames": [
      "沭阳县",
      "厚丘县（短暂复置）"
    ],
    "modernLocation": "今沭城街道",
    "affiliation": "河南道海州",
    "notes": "武德四年（621年）曾短暂析置厚丘县，武德六年即废入沭阳县，此后境域长期稳定。",
    "relatedFigureIds": [],
    "relatedHeritageIds": [],
    "superior": "河南道海州",
    "capitalSiteId": "site_shucheng",
    "color": "#2d5e43",
    "summary": "武德初复置厚丘县，八年（625年）省入沭阳。",
    "activeSites": [
      "site_shucheng",
      "site_houqiu"
    ],
    "migrationPath": [
      [
        118.7746,
        34.1351
      ],
      [
        118.79,
        34.3
      ]
    ],
    "nodeType": "EraDivision",
    "tagAxes": {
      "era_tag": [
        "隋唐五代"
      ],
      "space_tag": [
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "政区建制",
        "郡县沿革"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [],
    "modernTownships": [
      "沭城街道"
    ]
  },
  {
    "eraId": "SY-09",
    "name": "北宋",
    "yearRange": "公元960年—1127年",
    "startYear": 960,
    "endYear": 1127,
    "ancientNames": [
      "沭阳县"
    ],
    "modernLocation": "今沭城街道",
    "affiliation": "淮南东路海州",
    "notes": "所辖境域与现代沭阳县基本吻合；宋仁宗至和元年（1054年）科学家沈括曾任沭阳主簿并治理沭水。",
    "relatedFigureIds": [
      "SY-P-01"
    ],
    "relatedHeritageIds": [
      "SY-C-10",
      "SY-C-13"
    ],
    "superior": "淮南东路海州",
    "capitalSiteId": "site_shucheng",
    "color": "#3d6b57",
    "summary": "所辖境域与现代沭阳县基本吻合；宋仁宗至和元年（1054年）科学家沈括曾任沭阳主簿并治理沭水。",
    "activeSites": [
      "site_shucheng"
    ],
    "migrationPath": [
      [
        118.7746,
        34.1351
      ]
    ],
    "nodeType": "EraDivision",
    "tagAxes": {
      "era_tag": [
        "宋元",
        "1054年沈括治水"
      ],
      "space_tag": [
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "政区建制",
        "郡县沿革"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-01"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-10"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-13"
      }
    ],
    "modernTownships": [
      "沭城街道"
    ]
  },
  {
    "eraId": "SY-10",
    "name": "金代（南宋同期）",
    "yearRange": "公元1128年—1234年",
    "startYear": 1128,
    "endYear": 1234,
    "ancientNames": [
      "沭阳县"
    ],
    "modernLocation": "今沭城街道",
    "affiliation": "山东东路海州",
    "notes": "南宋建炎后沦为宋金拉锯战区，政权数度易手；金天德年间定属山东东路海州。【刊误与版本校注】1997版《沭阳县志》大事记（第43页）建炎三年（1129年）金兵南下占领沭阳，前期入库所标“1128年”系黄河夺淮及宋室南渡整体时间起点，具体金军攻占沭阳在建炎三年（1129年）。",
    "relatedFigureIds": [],
    "relatedHeritageIds": [
      "SY-C-05",
      "SY-C-14"
    ],
    "superior": "山东东路海州",
    "capitalSiteId": "site_shucheng",
    "color": "#3d6b57",
    "summary": "南宋建炎后沦为宋金拉锯战区，政权数度易手；金天德年间定属山东东路海州。",
    "activeSites": [
      "site_shucheng"
    ],
    "migrationPath": [
      [
        118.7746,
        34.1351
      ]
    ],
    "nodeType": "EraDivision",
    "tagAxes": {
      "era_tag": [
        "宋元",
        "1128年黄河夺淮"
      ],
      "space_tag": [
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "政区建制",
        "郡县沿革"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-05"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-14"
      }
    ],
    "modernTownships": [
      "沭城街道"
    ]
  },
  {
    "eraId": "SY-11",
    "name": "元代",
    "yearRange": "公元1271年—1368年",
    "startYear": 1271,
    "endYear": 1368,
    "ancientNames": [
      "沭阳县"
    ],
    "modernLocation": "今沭城街道",
    "affiliation": "河南江北行省淮安路海宁州",
    "notes": "改海州为海宁州，降为散州隶属淮安路。",
    "relatedFigureIds": [],
    "relatedHeritageIds": [
      "SY-C-05"
    ],
    "superior": "河南江北行省淮安路海宁州",
    "capitalSiteId": "site_shucheng",
    "color": "#4a6b80",
    "summary": "改海州为海宁州，降为散州隶属淮安路。",
    "activeSites": [
      "site_shucheng"
    ],
    "migrationPath": [
      [
        118.7746,
        34.1351
      ]
    ],
    "nodeType": "EraDivision",
    "tagAxes": {
      "era_tag": [
        "宋元"
      ],
      "space_tag": [
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "政区建制",
        "郡县沿革"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-05"
      }
    ],
    "modernTownships": [
      "沭城街道"
    ]
  },
  {
    "eraId": "SY-12",
    "name": "明代",
    "yearRange": "公元1368年—1644年",
    "startYear": 1368,
    "endYear": 1644,
    "ancientNames": [
      "沭阳县"
    ],
    "modernLocation": "今沭城街道",
    "affiliation": "南直隶淮安府海州",
    "notes": "明初废海宁州复称海州，形成“淮安府—海州—沭阳县”三级管辖体制。",
    "relatedFigureIds": [
      "SY-P-04"
    ],
    "relatedHeritageIds": [
      "SY-C-02",
      "SY-C-04",
      "SY-C-05",
      "SY-C-07",
      "SY-C-11",
      "SY-C-12",
      "SY-C-13"
    ],
    "superior": "南直隶淮安府海州",
    "capitalSiteId": "site_shucheng",
    "color": "#485966",
    "summary": "明初废海宁州复称海州，形成“淮安府—海州—沭阳县”三级管辖体制。",
    "activeSites": [
      "site_shucheng"
    ],
    "migrationPath": [
      [
        118.7746,
        34.1351
      ]
    ],
    "nodeType": "EraDivision",
    "tagAxes": {
      "era_tag": [
        "明代"
      ],
      "space_tag": [
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "政区建制",
        "郡县沿革"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-04"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-02"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-04"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-05"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-07"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-11"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-12"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-13"
      }
    ],
    "modernTownships": [
      "沭城街道"
    ]
  },
  {
    "eraId": "SY-13",
    "name": "清代",
    "yearRange": "公元1644年—1911年",
    "startYear": 1644,
    "endYear": 1911,
    "ancientNames": [
      "沭阳县"
    ],
    "modernLocation": "今沭城街道",
    "affiliation": "江苏省海州直隶州",
    "notes": "清初沿袭明制属淮安府海州；雍正二年（1724年）海州升为直隶州，脱离淮安府直隶于江苏省。【刊误与版本校注】1997版《沭阳县志》建置沿革（第127页）作“雍正二年（1724）改属海州府（直隶州）”，而同书大事记（第49页）误刊为“雍正二年（1724）沭阳划归淮安府”，系编纂笔误，已予刊正。",
    "relatedFigureIds": [
      "SY-P-03",
      "SY-P-05",
      "SY-P-07"
    ],
    "relatedHeritageIds": [
      "SY-C-01",
      "SY-C-02",
      "SY-C-04",
      "SY-C-05",
      "SY-C-06",
      "SY-C-07",
      "SY-C-08",
      "SY-C-11",
      "SY-C-13"
    ],
    "superior": "江苏省海州直隶州",
    "capitalSiteId": "site_shucheng",
    "color": "#485966",
    "summary": "清初沿袭明制属淮安府海州；雍正二年（1724年）海州升为直隶州，沭阳脱离淮安府直属江苏省（旧志作海州府）。",
    "activeSites": [
      "site_shucheng",
      "site_zhongcheng",
      "site_houqiu",
      "site_yinping"
    ],
    "migrationPath": [],
    "nodeType": "EraDivision",
    "tagAxes": {
      "era_tag": [
        "清代",
        "1724年海州升直隶州"
      ],
      "space_tag": [
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "政区建制",
        "郡县沿革",
        "府州直隶"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-03"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-05"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-07"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-01"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-02"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-04"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-05"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-06"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-07"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-08"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-11"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-13"
      }
    ],
    "modernTownships": [
      "沭城街道"
    ]
  },
  {
    "eraId": "SY-14",
    "name": "民国前期",
    "yearRange": "1912年—1932年",
    "startYear": 1912,
    "endYear": 1932,
    "ancientNames": [
      "沭阳县"
    ],
    "modernLocation": "今沭城街道",
    "affiliation": "江苏省 / 江苏省徐海道（1914-1927）",
    "notes": "1912年废府州制直属江苏省；1914年设徐海道；1927年国民政府定都南京后废道复直属省。",
    "relatedFigureIds": [],
    "relatedHeritageIds": [
      "SY-C-01",
      "SY-C-02",
      "SY-C-08"
    ],
    "superior": "江苏省 / 江苏省徐海道（1914-1927）",
    "capitalSiteId": "site_shucheng",
    "color": "#6b5a48",
    "summary": "1912年废府州制直属江苏省；1914年设徐海道；1927年国民政府定都南京后废道复直属省。",
    "activeSites": [
      "site_shucheng"
    ],
    "migrationPath": [],
    "nodeType": "EraDivision",
    "tagAxes": {
      "era_tag": [
        "民国时期"
      ],
      "space_tag": [
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "政区建制",
        "郡县沿革"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-01"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-02"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-08"
      }
    ],
    "modernTownships": [
      "沭城街道"
    ]
  },
  {
    "eraId": "SY-15",
    "name": "民国后期（抗战及解放战争时期）",
    "yearRange": "1933年—1949年",
    "startYear": 1933,
    "endYear": 1949,
    "ancientNames": [
      "沭阳县",
      "潼阳县（边区政权）",
      "宿沭县（边区政权）"
    ],
    "modernLocation": "今沭城街道、潼阳镇一带",
    "affiliation": "江苏省第八行政督察区 / 淮海区 / 盐阜区",
    "notes": "1933年起属江苏省第八行政督察区；战时国共政权并存，中共淮海区于1942—1949年间曾析沭阳北部与东海南部置潼阳县。",
    "relatedFigureIds": [],
    "relatedHeritageIds": [
      "SY-C-01",
      "SY-C-08"
    ],
    "superior": "江苏省第八行政督察区 / 淮海区 / 盐阜区",
    "capitalSiteId": "site_shucheng",
    "color": "#8c2d19",
    "summary": "1933年起属江苏省第八行政督察区；战时国共政权并存，中共淮海区、盐阜区先后析置潼阳、泗沭、东海、灌云等县民主政府（1942—1949年间曾析沭阳北部与东海南部置潼阳县）。",
    "activeSites": [
      "site_shucheng",
      "site_tongxian"
    ],
    "migrationPath": [],
    "nodeType": "EraDivision",
    "tagAxes": {
      "era_tag": [
        "民国时期"
      ],
      "space_tag": [
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "政区建制",
        "郡县沿革"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-01"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-08"
      }
    ],
    "modernTownships": [
      "沭城街道",
      "潼阳镇"
    ]
  },
  {
    "eraId": "SY-16",
    "name": "中华人民共和国（淮阴管辖期）",
    "yearRange": "1949年—1996年7月",
    "startYear": 1949,
    "endYear": 1996,
    "ancientNames": [
      "沭阳县"
    ],
    "modernLocation": "今沭城街道",
    "affiliation": "苏北行署区淮阴专区 -> 江苏省淮阴专区 -> 淮阴地区 -> 地级淮阴市",
    "notes": "1949年属苏北行署区淮阴专区；1953年江苏省恢复建制后属淮阴专区；1983年实行市管县体制，属地级淮阴市。",
    "relatedFigureIds": [],
    "relatedHeritageIds": [
      "SY-C-01",
      "SY-C-02",
      "SY-C-05",
      "SY-C-08"
    ],
    "superior": "苏北行署区淮阴专区 -> 江苏省淮阴专区 -> 淮阴地区 -> 地级淮阴市",
    "capitalSiteId": "site_shucheng",
    "color": "#8c2d19",
    "summary": "1949年属苏北行署区淮阴专区；1953年江苏省恢复建制后属淮阴专区；1983年实行市管县体制，属地级淮阴市；1996年7月19日国务院批准设立地级宿迁市，8月沭阳正式划归。",
    "activeSites": [
      "site_shucheng"
    ],
    "migrationPath": [],
    "nodeType": "EraDivision",
    "tagAxes": {
      "era_tag": [
        "当代（1949至今）"
      ],
      "space_tag": [
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "政区建制",
        "郡县沿革"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-01"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-02"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-05"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-08"
      }
    ],
    "modernTownships": [
      "沭城街道"
    ]
  },
  {
    "eraId": "SY-17",
    "name": "中华人民共和国（宿迁管辖期）",
    "yearRange": "1996年7月—至今",
    "startYear": 1996,
    "endYear": 2026,
    "ancientNames": [
      "沭阳县"
    ],
    "modernLocation": "今沭城街道",
    "affiliation": "江苏省宿迁市",
    "notes": "1996年7月19日经国务院批准设立地级宿迁市，原属淮阴市的沭阳县划归宿迁市代管至今。",
    "relatedFigureIds": [],
    "relatedHeritageIds": [
      "SY-C-01",
      "SY-C-02",
      "SY-C-03",
      "SY-C-04",
      "SY-C-05",
      "SY-C-06",
      "SY-C-07",
      "SY-C-08",
      "SY-C-09",
      "SY-C-10",
      "SY-C-11",
      "SY-C-12",
      "SY-C-13",
      "SY-C-14"
    ],
    "superior": "江苏省宿迁市",
    "capitalSiteId": "site_shucheng",
    "color": "#8c2d19",
    "summary": "1996年7月19日经国务院批准设立地级宿迁市，8月沭阳县正式划归宿迁市代管；2011年11月列为江苏省直管县试点；2013年撤沭城镇设沭城、梦溪、南湖、七雄、章集、十字6街道；截至2025年末辖6个街道、23个镇、1个乡及1个国家级经开区。",
    "activeSites": [
      "site_shucheng",
      "site_zhongcheng",
      "site_houqiu"
    ],
    "migrationPath": [],
    "nodeType": "EraDivision",
    "tagAxes": {
      "era_tag": [
        "当代（1949至今）",
        "1996年划归宿迁"
      ],
      "space_tag": [
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "政区建制",
        "郡县沿革"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-01"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-02"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-03"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-04"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-05"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-06"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-07"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-08"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-09"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-10"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-11"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-12"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-13"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-14"
      }
    ],
    "modernTownships": [
      "沭城街道"
    ]
  }
];


export interface CultureFigure {
  id: string;
  eraIds: string[];
  influenceRank: number;
  influenceTier: string;
  name: string;
  courtesyName: string | null;
  era: string;
  birthDeath: string;
  category: string;
  nativePlace: string;
  keyAchievements: string[];
  culturalLegacy: string;
  relatedHeritageIds: string[];
  tags: string[];
  nodeType: string;
  tagAxes: KbTagAxes;
  edges: KbEdge[];
}


export const CULTURE_FIGURES: CultureFigure[] = [
  {
    "id": "SY-P-01",
    "eraIds": [
      "SY-09"
    ],
    "influenceRank": 1,
    "influenceTier": "第一梯队：全国性历史文化/科技巨擘",
    "name": "沈括（主政沭阳）",
    "courtesyName": "存中（号梦溪丈人）",
    "era": "北宋仁宗年间",
    "birthDeath": "1031年—1095年",
    "category": "科学家 / 政治家 / 治水名臣",
    "nativePlace": "浙江钱塘人（北宋皇祐六年/至和元年，即1054年出任沭阳主簿，为其仕途起点）",
    "keyAchievements": [
      "中国古代最伟大的综合性科学家之一，《梦溪笔谈》作者",
      "24岁初任沭阳主簿时亲自踏勘地势、疏浚沭水河道、修筑防洪堤坝，成功平息水患"
    ],
    "culturalLegacy": "沭阳基层治水实践为其日后在《梦溪笔谈》中记载地形测绘与水利工程积累了第一手经验，当地留有“千年八庙沈括遗存”的治水口碑。 【刊误与版本校注】1054年三月宋仁宗改元，故1997版《沭阳县志》大事记（第43页）作“皇佑（祐）六年（1054）”，人物卷作“至和元年（1054）”，实为同年改元。",
    "relatedHeritageIds": [
      "SY-C-10"
    ],
    "tags": [
      "梦溪笔谈",
      "科学巨匠",
      "沭阳主簿",
      "治水先贤"
    ],
    "nodeType": "Person",
    "tagAxes": {
      "era_tag": [
        "宋元",
        "1054年沈括治水"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "人物事功",
        "治水工程"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-09"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-C-10"
      }
    ]
  },
  {
    "id": "SY-P-02",
    "eraIds": [
      "SY-01",
      "SY-02"
    ],
    "influenceRank": 2,
    "influenceTier": "第一梯队：全国性历史文化/科技巨擘",
    "name": "虞姬",
    "courtesyName": null,
    "era": "秦末汉初",
    "birthDeath": "？—公元前202年",
    "category": "历史传奇人物",
    "nativePlace": "今沭阳县颜集镇一带（古称下相/厚丘境域）",
    "keyAchievements": [
      "西楚霸王项羽爱妾，随项羽征战南北",
      "垓下之围时拔剑起舞、唱和《和垓下歌》后自刎殉情，留下“霸王别姬”千古绝唱"
    ],
    "culturalLegacy": "颜集镇至今留存虞姬沟、霸王桥、九龙口等遗迹与民间传说，“虞姬故里”成为沭阳最核心的人文名片。",
    "relatedHeritageIds": [
      "SY-C-03",
      "SY-C-09"
    ],
    "tags": [
      "楚汉文化",
      "虞姬故里",
      "颜集镇"
    ],
    "nodeType": "Person",
    "tagAxes": {
      "era_tag": [
        "秦汉"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "人物事功"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-01"
      },
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-02"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-C-03"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-C-09"
      }
    ]
  },
  {
    "id": "SY-P-03",
    "eraIds": [
      "SY-13"
    ],
    "influenceRank": 3,
    "influenceTier": "第一梯队：全国性历史文化/科技巨擘",
    "name": "袁枚（主政及寓居）",
    "courtesyName": "子才（号随园老人）",
    "era": "清代乾隆年间",
    "birthDeath": "1716年—1797年",
    "category": "文学巨匠 / 清代循吏",
    "nativePlace": "浙江钱塘人（乾隆七年至九年任沭阳知县）",
    "keyAchievements": [
      "清代文坛“乾隆三大家”之一，性灵派诗学领袖，《随园诗话》作者",
      "主政沭阳期间兴修水利、秉公理案、赈济灾荒，离任39年后重访写下《重到沭阳图记》"
    ],
    "culturalLegacy": "在旧县衙手植紫藤（尊称“袁公藤”），留下“白发老妪持鸡卵相赠”的千古官民佳话。",
    "relatedHeritageIds": [
      "SY-C-05",
      "SY-C-11"
    ],
    "tags": [
      "乾隆三大家",
      "重到沭阳",
      "袁公藤",
      "清代名宦"
    ],
    "nodeType": "Person",
    "tagAxes": {
      "era_tag": [
        "清代",
        "1724年海州升直隶州"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "人物事功"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-13"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-C-05"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-C-11"
      }
    ]
  },
  {
    "id": "SY-P-04",
    "eraIds": [
      "SY-12"
    ],
    "influenceRank": 4,
    "influenceTier": "第二梯队：沭阳本土走出的国家栋梁与封疆大吏",
    "name": "胡琏",
    "courtesyName": "重器（号南津）",
    "era": "明代正德至嘉靖年间",
    "birthDeath": "约1468年—1542年",
    "category": "抗葡民族英雄 / 火炮改良先驱",
    "nativePlace": "沭阳县新河人（弘治十八年/1505年进士）",
    "keyAchievements": [
      "任闽广兵备道期间在屯门、西草湾等地多次击退葡萄牙殖民舰队，捍卫东南海疆",
      "主持对缴获的西方“佛郎机”后装滑膛炮进行拆解仿制与工艺改良，推动明军火器升级"
    ],
    "culturalLegacy": "中国古代早期抗击西方殖民侵略的民族英雄与火器革新先驱，新河镇留有胡琏墓及家族遗存。 另据1997版《沭阳县志》第319页载，明嘉靖年间胡琏于新河乡周圈栽树种花、雇用花工造型，奠定周圈花园与新河花木产业源头。",
    "relatedHeritageIds": [
      "SY-C-12",
      "SY-C-20"
    ],
    "tags": [
      "抗葡名臣",
      "佛郎机炮",
      "明代进士",
      "新河镇"
    ],
    "nodeType": "Person",
    "tagAxes": {
      "era_tag": [
        "明代"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "人物事功"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-12"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-C-12"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-C-20"
      }
    ]
  },
  {
    "id": "SY-P-05",
    "eraIds": [
      "SY-13"
    ],
    "influenceRank": 5,
    "influenceTier": "第二梯队：沭阳本土走出的国家栋梁与封疆大吏",
    "name": "吴棠",
    "courtesyName": "仲宣",
    "era": "清代咸丰至同治年间",
    "birthDeath": "1813年—1876年",
    "category": "清代一品封疆大吏 / 兴学先贤",
    "nativePlace": "原籍安徽盱眙，迁居清代海州沭阳县北丁集（今沭阳县耿圩镇（原北丁集乡））",
    "keyAchievements": [
      "历任清河知县、漕运总督、江苏巡抚、闽浙总督、四川总督，官至一品",
      "任内整顿盐茶税政、兴修都江堰水利，并多次捐俸重修沭阳文庙、扩建厚丘书院"
    ],
    "culturalLegacy": "清代沭阳籍官员中官位最高、声望最著的代表，清廷曾敕建“吴公祠”与功德牌坊。",
    "relatedHeritageIds": [
      "SY-C-13"
    ],
    "tags": [
      "总督名臣",
      "地方兴学",
      "北丁集"
    ],
    "nodeType": "Person",
    "tagAxes": {
      "era_tag": [
        "清代",
        "1724年海州升直隶州"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "人物事功"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-13"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-C-13"
      }
    ]
  },
  {
    "id": "SY-P-06",
    "eraIds": [
      "SY-05"
    ],
    "influenceRank": 6,
    "influenceTier": "第三梯队：影响区域文脉与园林艺术的文士名家",
    "name": "鲍照",
    "courtesyName": "明远",
    "era": "南朝宋元嘉年间",
    "birthDeath": "约414年—466年",
    "category": "文学家（元嘉三大家之一）",
    "nativePlace": "东海郡人（南北朝时沭阳属东海/僮阳境域，曾往来怀文一带）",
    "keyAchievements": [
      "与谢灵运、颜延之并称“元嘉三大家”，尤擅乐府诗，著有《拟行路难》等名篇",
      "其俊逸豪放的诗风对唐代李白、杜甫、岑参产生过深远影响"
    ],
    "culturalLegacy": "东海与沭水流域苍茫壮阔的平原地理风貌融入其诗赋，奠定了早期淮海文学的雄浑基调。",
    "relatedHeritageIds": [],
    "tags": [
      "元嘉三大家",
      "乐府诗魂",
      "淮海文脉"
    ],
    "nodeType": "Person",
    "tagAxes": {
      "era_tag": [
        "魏晋南北朝"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "人物事功"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-05"
      }
    ]
  },
  {
    "id": "SY-P-07",
    "eraIds": [
      "SY-13"
    ],
    "influenceRank": 7,
    "influenceTier": "第三梯队：影响区域文脉与园林艺术的文士名家",
    "name": "新河胡氏造园先贤（胡琏、胡简敬一脉；附纠「塘沟胡简斋」误传）",
    "courtesyName": null,
    "era": "明嘉靖至清康熙年间",
    "birthDeath": "明中期至清初",
    "category": "乡贤造园家 / 花木先驱",
    "nativePlace": "沭阳县新河镇周圈村、山荡村一带",
    "keyAchievements": [
      "明弘治十八年进士胡琏于新河周圈栽树种花，始建胡家花园（淮海第一园）",
      "清顺治进士、康熙《沭阳县志》总纂胡简敬于康熙初年扩建周圈花园，奠定沭阳花木之乡根基"
    ],
    "culturalLegacy": "明弘治十八年进士胡琏于新河周圈栽树种花始建胡家花园，清顺治进士、康熙《沭阳县志》总纂胡简敬续建扩园，奠定沭阳花木之乡根基。【刊误校注】早期网文误将胡简敬作「胡简斋」并误归塘沟镇，实均属新河镇胡氏一脉（见 ERR-07）。",
    "relatedHeritageIds": [
      "SY-C-08",
      "SY-C-20"
    ],
    "tags": [
      "淮海第一园",
      "花木渊源",
      "古典园林",
      "新河镇"
    ],
    "nodeType": "Person",
    "tagAxes": {
      "era_tag": [
        "明代",
        "清代"
      ],
      "space_tag": [
        "新河镇"
      ],
      "theme_tag": [
        "人物事功",
        "古典园林"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-13"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-C-08"
      }
    ]
  },
  {
    "id": "SY-P-08",
    "eraIds": [
      "SY-05"
    ],
    "influenceRank": 8,
    "influenceTier": "第二梯队：沭阳本土走出的国家栋梁与封疆大吏",
    "name": "赵伦之、赵伯符（及孝穆皇后赵安）",
    "courtesyName": "赵伯符字润远",
    "era": "东晋至南朝宋",
    "birthDeath": "赵安（？—363）、赵伦之（？—428）",
    "category": "开国元勋 / 皇室外戚与将领",
    "nativePlace": "沭阳县西人（赵安嫁彭城刘翘生宋武帝刘裕，追尊孝穆皇后）",
    "keyAchievements": [
      "赵伦之随外甥刘裕起兵北伐有功，南朝宋建国后封霄城县侯，官至领军将军、光禄大夫，谥元侯",
      "赵伦之之子赵伯符袭爵，历任徐州、兖州刺史及领军将军、丹阳尹"
    ],
    "culturalLegacy": "据1997版《沭阳县志》人物传（第910—911页）及万历志序“元侯之勋烈”，赵氏外戚集团是南北朝时期沭阳籍影响全国政局的最高门第。",
    "relatedHeritageIds": [],
    "tags": [
      "人物事功",
      "县域全域"
    ],
    "nodeType": "Person",
    "tagAxes": {
      "era_tag": [
        "魏晋南北朝"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "人物事功"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-05"
      }
    ]
  },
  {
    "id": "SY-P-09",
    "eraIds": [
      "SY-07"
    ],
    "influenceRank": 9,
    "influenceTier": "第三梯队：影响区域文脉与园林艺术的文士名家",
    "name": "由吾道荣",
    "courtesyName": null,
    "era": "北齐至隋开皇年间",
    "birthDeath": "卒年85岁",
    "category": "高道 / 方技名士",
    "nativePlace": "沭阳人（早年隐居张仓山由吾洞及琅琊山修炼）",
    "keyAchievements": [
      "精研道术与方技，隋文帝开皇初年备礼征用，授谏议大夫",
      "随晋王杨广平陈有功，封沭阳公，辞官归隐故里"
    ],
    "culturalLegacy": "据1997版《沭阳县志》宗教卷（第853页）及人物传（第911页），张仓山（今属新沂）留有由吾洞遗迹，为隋代受封“沭阳公”的本土代表人物。",
    "relatedHeritageIds": [
      "SY-C-18"
    ],
    "tags": [
      "人物事功",
      "县域全域",
      "北部丘陵与边区"
    ],
    "nodeType": "Person",
    "tagAxes": {
      "era_tag": [
        "隋唐五代"
      ],
      "space_tag": [
        "县域全域",
        "北部丘陵与边区"
      ],
      "theme_tag": [
        "人物事功"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-07"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-C-18"
      }
    ]
  },
  {
    "id": "SY-P-10",
    "eraIds": [
      "SY-12"
    ],
    "influenceRank": 10,
    "influenceTier": "第三梯队：影响区域文脉与园林艺术的文士名家",
    "name": "郁游",
    "courtesyName": null,
    "era": "明洪武至永乐年间",
    "birthDeath": "明初",
    "category": "名臣 / 明代沭阳首名进士",
    "nativePlace": "沭阳人（明洪武三十年/1397年进士）",
    "keyAchievements": [
      "明开国以来沭阳首位进士，永乐年间授给事中，升任鸿胪寺少卿",
      "办事干练严密，被誉为“警敏有吏才”，敢于匡正弊端，深得明成祖信任"
    ],
    "culturalLegacy": "据1997版《沭阳县志》人物传（第911页），开明代沭阳科举及第风气之先。",
    "relatedHeritageIds": [
      "SY-C-19"
    ],
    "tags": [
      "人物事功",
      "书院文脉",
      "古船城与城区",
      "沭城街道"
    ],
    "nodeType": "Person",
    "tagAxes": {
      "era_tag": [
        "明代"
      ],
      "space_tag": [
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "人物事功",
        "书院文脉"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-12"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-C-19"
      }
    ]
  },
  {
    "id": "SY-P-11",
    "eraIds": [
      "SY-13"
    ],
    "influenceRank": 11,
    "influenceTier": "第三梯队：影响区域文脉与园林艺术的文士名家",
    "name": "胡简敬",
    "courtesyName": "又弓",
    "era": "清顺治至康熙年间",
    "birthDeath": "清初",
    "category": "方志总纂 / 翰林院侍读",
    "nativePlace": "沭阳县新河山荡村人（清顺治年间进士）",
    "keyAchievements": [
      "官至翰林院侍读，丁忧在家期间与知县张奇抱共修康熙十三年（1674）《沭阳县志》（现存最早县志）并任总纂",
      "在周集建庄园（小胡庄），并在新河老家故居广植花木、捐助重修儒学并撰碑记"
    ],
    "culturalLegacy": "据1997版《沭阳县志》大事记（第48页）、林牧副渔（第319页）及文物胜迹（第791、793页），既奠定沭阳方志学根基，其周集庄园“小胡庄”亦成为抗战时期中共淮海区党委与军分区驻地。",
    "relatedHeritageIds": [
      "SY-C-19",
      "SY-C-20"
    ],
    "tags": [
      "人物事功",
      "书院文脉",
      "花木与电商",
      "县域全域"
    ],
    "nodeType": "Person",
    "tagAxes": {
      "era_tag": [
        "清代",
        "民国时期"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "人物事功",
        "书院文脉",
        "花木与电商"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜",
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-13"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-C-19"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-C-20"
      }
    ]
  },
  {
    "id": "SY-P-12",
    "eraIds": [
      "SY-13"
    ],
    "influenceRank": 12,
    "influenceTier": "第三梯队：影响区域文脉与园林艺术的文士名家",
    "name": "吴甸华、徐璈（OCR误作徐磅）、王钦霖、徐子容（清代文史书画群贤）",
    "courtesyName": "吴甸华字南畇；徐璈字映华号积村（亦作梓村）；王钦霖字雨亭",
    "era": "清乾隆至道光年间",
    "birthDeath": "1733年—1847年",
    "category": "科举名臣 / 词章学者 / 山水画家",
    "nativePlace": "沭阳县（龙庙、东关等地）",
    "keyAchievements": [
      "吴甸华（1733—1834）：乾隆四十五年（1780）庚子科“连中三元”进士（1997版县志OCR第918页“字南，”漏印“畇”字），历任歙县、合肥、阜阳知县及无为州知州，清丈虚田1700余亩",
      "徐璈（1775—1829，1997版县志OCR第918页将“璈”误识为“磅”）：嘉庆六年拔贡，著《易旨》《天爵堂集》等12种，吴铁秋誉其“近三百年来沭阳才子第一”",
      "王钦霖（1800—1847）：道光六年进士，官吏部考功司主事，著《王吏部遗集》等8种；徐子容（1782—1847，原名广绪）：嘉道间著名山水画家，倡“多看真山真水”，淮阴博物院藏其六幅山水手卷"
    ],
    "culturalLegacy": "据1997版《沭阳县志》人物传（第918—919页）并校正OCR形近误字（“徐磅”正为“徐璈”、“字南”补正为“字南畇”），集中体现清代中后期沭阳科举、经史词章与山水画论高峰。",
    "relatedHeritageIds": [
      "SY-C-19"
    ],
    "tags": [
      "人物事功",
      "书院文脉",
      "县域全域",
      "古船城与城区"
    ],
    "nodeType": "Person",
    "tagAxes": {
      "era_tag": [
        "清代"
      ],
      "space_tag": [
        "县域全域",
        "古船城与城区"
      ],
      "theme_tag": [
        "人物事功",
        "书院文脉"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-13"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-C-19"
      }
    ]
  },
  {
    "id": "SY-P-13",
    "eraIds": [
      "SY-14",
      "SY-15",
      "SY-16"
    ],
    "influenceRank": 13,
    "influenceTier": "第二梯队：全国性专业领域代表人物（v2.5.0 起扩展此档口径）",
    "name": "吴印咸",
    "courtesyName": "—",
    "era": "1900—1994",
    "birthDeath": "1900—1994",
    "category": "摄影家 / 电影摄影师 / 摄影教育家",
    "nativePlace": "江苏沭阳（沭城城内大街，故居存八角楼）",
    "keyAchievements": [
      "1920—30 年代在上海从事电影摄影，参与《马路天使》等影片拍摄",
      "1938 年赴延安，主持延安电影团，拍摄大量抗战与边区影像",
      "抗战胜利后赴东北参与创建东北电影制片厂，后长期执教电影教育机构",
      "著有摄影用光、构图等教材，为中国摄影教育体系奠基者之一"
    ],
    "culturalLegacy": "1923 年在沭阳承晖门内外拍摄《晓市》，为本地现存最早的城市影像之一；故居（八角楼）2018 年复原扩建为纪念馆，2021 年列入沭阳首批历史建筑。",
    "relatedHeritageIds": [
      "SY-C-25",
      "SY-L-16",
      "SY-L-02"
    ],
    "tags": [
      "文化名人",
      "影像史料",
      "古船城与城区",
      "县域全域"
    ],
    "nodeType": "PersonNode",
    "tagAxes": {
      "era_tag": [
        "民国时期",
        "当代（1949至今）"
      ],
      "space_tag": [
        "古船城与城区",
        "县域全域"
      ],
      "theme_tag": [
        "文化名人",
        "影像史料"
      ],
      "evidence_tag": [
        "志书明确记载",
        "地方口碑"
      ],
      "lens_tag": [
        "空间寻访",
        "乡土归心"
      ]
    },
    "edges": [
      {
        "relation": "ASSOCIATED_WITH_SITE",
        "target": "SY-C-25"
      },
      {
        "relation": "BORN_IN",
        "target": "SY-L-16"
      }
    ]
  }
];


export interface CultureHeritage {
  id: string;
  originEraId: string;
  title: string;
  category: string;
  heritageLevel: string;
  originPeriod: string;
  coreArea: string;
  description: string;
  representativeWorks: string[];
  relatedFigureIds: string[];
  tags: string[];
  nodeType: string;
  tagAxes: KbTagAxes;
  edges: KbEdge[];
  geoRef?: string;
  media?: CultureMediaBundle;
}


export const CULTURE_HERITAGE: CultureHeritage[] = [
  {
    "id": "SY-C-01",
    "originEraId": "SY-13",
    "title": "淮海戏（拉魂腔）",
    "category": "传统戏剧（国家级非物质文化遗产）",
    "heritageLevel": "国家级",
    "originPeriod": "清代乾隆年间",
    "coreArea": "沭阳全境（重点分布于沭城、颜集、扎下等乡镇）",
    "description": "由苏北民间小调、猎户号子及香火戏演变而来，唱腔婉转高亢、尾音拉长，极具感染力，故民间俗称“拉魂腔”。",
    "representativeWorks": [
      "《樊梨花点兵》",
      "《三拜堂》",
      "《皮秀英四告》",
      "《小包公》"
    ],
    "relatedFigureIds": [],
    "tags": [
      "国家级非遗",
      "地方戏曲",
      "拉魂腔"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "清代",
        "1724年海州升直隶州"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "非遗技艺"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-13"
      }
    ]
  },
  {
    "id": "SY-C-02",
    "originEraId": "SY-12",
    "title": "沭派盆景技艺",
    "category": "传统美术 / 园林技艺（省级非物质文化遗产）",
    "heritageLevel": "省级",
    "originPeriod": "明末清初",
    "coreArea": "扎下镇、颜集镇、庙头镇、新河镇",
    "description": "融合苏派盆景的清秀典雅与扬派盆景的层次分明，尤善以黑松、雀舌罗汉松、榔榆为材，造型讲究“清、奇、古、雅”。",
    "representativeWorks": [
      "黑松云片造型",
      "雀舌罗汉松文人树盆景"
    ],
    "relatedFigureIds": [],
    "tags": [
      "花木之乡",
      "沭派盆景",
      "省级非遗"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "明代"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "非遗技艺"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-12"
      }
    ]
  },
  {
    "id": "SY-C-03",
    "originEraId": "SY-01",
    "title": "虞姬传说",
    "category": "民间文学（省级非物质文化遗产）",
    "heritageLevel": "省级",
    "originPeriod": "秦汉以来",
    "coreArea": "颜集镇及周边乡镇",
    "description": "围绕虞姬生平、项羽择偶、霸王桥、虞姬沟及垓下别离形成的口头文学体系，蕴含忠贞不渝与英雄惜别的情感内核。",
    "representativeWorks": [
      "《虞姬沟的传说》",
      "《九龙口招亲》",
      "《虞美人的由来》"
    ],
    "relatedFigureIds": [
      "SY-P-02"
    ],
    "tags": [
      "民间文学",
      "楚汉遗风",
      "虞姬故里"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "秦汉"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "非遗技艺"
      ],
      "evidence_tag": [
        "志书明确记载",
        "民俗/传说衍生"
      ],
      "lens_tag": [
        "空间寻访",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-01"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-02"
      }
    ]
  },
  {
    "id": "SY-C-04",
    "originEraId": "SY-12",
    "title": "沭阳花木产业与“花木+电商”生态",
    "category": "特色地标产业 / 现代商业文化",
    "heritageLevel": "国家地理标志保护产品（沭阳花木）",
    "originPeriod": "明末清初发轫，21世纪初电商转型",
    "coreArea": "扎下、颜集、新河、庙头、耿圩等核心花木乡镇",
    "description": "拥有六十余万亩花木种植面积，品种超3000种，是全国最大的花木集散中心之一，也是全国知名的“淘宝村”集群典范。",
    "representativeWorks": [
      "中国花木城",
      "新河镇淘宝村集群",
      "沭阳国际花木节"
    ],
    "relatedFigureIds": [],
    "tags": [
      "地理标志",
      "县域经济",
      "花木电商"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "明代"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "花木与电商"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-12"
      }
    ]
  },
  {
    "id": "SY-C-05",
    "originEraId": "SY-10",
    "title": "沂沭泗治水文化与水利遗存",
    "category": "地域生态历史 / 水利工程文化",
    "heritageLevel": "地方核心历史文脉",
    "originPeriod": "南宋黄河夺淮（1128年）至今",
    "coreArea": "新沂河、沭河、柴米河、古硕项湖流域",
    "description": "黄河夺淮后沭阳长期处于“洪水走廊”下游，明清治水与建国后“导沂整沭”工程塑造了当地坚韧务实、敢闯敢拼的地域精神。",
    "representativeWorks": [
      "新沂河水利枢纽",
      "老沭河风光带",
      "古硕项湖遗迹"
    ],
    "relatedFigureIds": [
      "SY-P-01",
      "SY-P-03"
    ],
    "tags": [
      "治水史诗",
      "新沂河",
      "苏北地理"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "宋元",
        "1128年黄河夺淮"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "治水工程"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-10"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-01"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-03"
      }
    ]
  },
  {
    "id": "SY-C-06",
    "originEraId": "SY-13",
    "title": "钱集老鹅与沭阳传统美食技艺",
    "category": "传统技艺 / 地方饮食文化",
    "heritageLevel": "市县级非物质文化遗产",
    "originPeriod": "清代",
    "coreArea": "钱集镇及沭阳城区",
    "description": "选用本地草鹅，辅以二十余种天然香辛料与百年老卤慢火焖煮，肉质紧实、咸香微辣，是苏北最具代表性的卤味名吃之一。",
    "representativeWorks": [
      "钱集老鹅",
      "沭阳朝牌烧饼",
      "颜集桂花糕",
      "潼阳酱豆"
    ],
    "relatedFigureIds": [],
    "tags": [
      "苏北美食",
      "非遗技艺",
      "地理风味"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "清代",
        "1724年海州升直隶州"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "非遗技艺"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-13"
      }
    ]
  },
  {
    "id": "SY-C-07",
    "originEraId": "SY-12",
    "title": "沭阳端阳龙舟竞渡与庙会民俗",
    "category": "民俗（市县级非物质文化遗产）",
    "heritageLevel": "市县级",
    "originPeriod": "明清时期",
    "coreArea": "沭河沿岸、马厂镇、青伊湖镇",
    "description": "依托沭阳水网密布的自然条件，每年端午及传统农闲庙会期间举行龙舟竞渡、舞龙舞狮与淮海戏踩街展演。",
    "representativeWorks": [
      "沭河端午龙舟赛",
      "青伊湖渔家庙会"
    ],
    "relatedFigureIds": [],
    "tags": [
      "水乡民俗",
      "传统节庆",
      "非遗传承"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "明代"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "非遗技艺"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-12"
      }
    ]
  },
  {
    "id": "SY-C-08",
    "originEraId": "SY-13",
    "title": "胡家花园（淮海第一园）",
    "category": "历史园林 / 花木文化地标（国家 3A 级旅游景区）",
    "heritageLevel": "国家 3A 级旅游景区",
    "originPeriod": "明嘉靖年间始建，清康熙初年扩建",
    "coreArea": "沭阳县新河镇周圈村",
    "description": "位于沭阳县新河镇周圈村，由明弘治十八年进士胡琏始建、清康熙初年胡简敬扩建，素称「淮海第一园」，为沭阳「中国花木之乡」发源地，园内见揽月楼、南津书院及古地柏盆景「卧牛望月」（见 ERR-07）。",
    "representativeWorks": [
      "揽月楼与环宅水系",
      "古地柏盆景「卧牛望月」「二龙戏珠」",
      "南津书院与花木栽培传统"
    ],
    "relatedFigureIds": [
      "SY-P-07"
    ],
    "tags": [
      "古典园林",
      "3A景区",
      "淮海第一园",
      "新河镇"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "明代",
        "清代"
      ],
      "space_tag": [
        "新河镇",
        "西部花木产区"
      ],
      "theme_tag": [
        "古典园林"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-13"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-07"
      },
      {
        "relation": "GEO_LOCATED_AT",
        "target": "SY-L-13"
      }
    ],
    "geoRef": "SY-L-13"
  },
  {
    "id": "SY-C-09",
    "originEraId": "SY-01",
    "title": "虞姬公园与颜集虞姬故里遗迹群",
    "category": "历史遗迹 / 文化地标",
    "heritageLevel": "市县级文物保护单位 / 国家AAA级景区",
    "originPeriod": "秦汉遗存，明清至近现代重修",
    "coreArea": "沭阳城区、颜集镇",
    "description": "依托明清古城墙遗址与旧护城河改建，涵盖虞姬庙、霸王桥、项王亭、咏虞碑廊及颜集虞姬沟、九龙口等楚汉文化遗迹。",
    "representativeWorks": [
      "虞姬庙",
      "霸王桥",
      "颜集虞姬沟",
      "九龙口"
    ],
    "relatedFigureIds": [
      "SY-P-02"
    ],
    "tags": [
      "历史遗迹",
      "楚汉文化",
      "虞姬故里"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "秦汉"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "政区建制"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-01"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-02"
      },
      {
        "relation": "GEO_LOCATED_AT",
        "target": "SY-L-12"
      }
    ],
    "geoRef": "SY-L-12"
  },
  {
    "id": "SY-C-10",
    "originEraId": "SY-09",
    "title": "千年八庙与沈括治水遗存",
    "category": "古代水利史迹",
    "heritageLevel": "地方重要历史文化遗存",
    "originPeriod": "北宋至和元年（1054年）",
    "coreArea": "沭阳县章集街道（原章集乡）八庙村及老沭河沿岸",
    "description": "见证北宋科学家沈括出任沭阳主簿期间疏浚沭水、修筑防洪堤坝的历史地标，千年以来承载着当地百姓纪念先贤治水的民俗记忆。 【刊误与版本校注】早期条目误作“胡集镇八庙村”，据1997版《沭阳县志》建置区划（第133页）及乡镇篇（第157页），八庙村属章集乡（今章集街道），已予更正。",
    "representativeWorks": [
      "八庙古村落",
      "老沭河古堤遗存"
    ],
    "relatedFigureIds": [
      "SY-P-01"
    ],
    "tags": [
      "沈括治水",
      "北宋遗存",
      "水利史迹"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "宋元",
        "1054年沈括治水"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "治水工程"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-09"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-01"
      }
    ]
  },
  {
    "id": "SY-C-11",
    "originEraId": "SY-13",
    "title": "“袁公藤”与沭阳旧县衙遗迹",
    "category": "古树名木 / 清代循吏文化遗存",
    "heritageLevel": "宿迁市重点文物保护单位 / 古树名木保护对象",
    "originPeriod": "清乾隆八年（1743年，任期乾隆八至十年）",
    "coreArea": "沭城街道城内大街155号北侧、公园西路南侧（今紫藤花园小区）",
    "description": "清乾隆八年（1743年）文学家袁枚任沭阳知县时于县衙院内亲手栽植的古紫藤（历经近三百年依然苍劲茂盛，为宿迁市重点文物保护单位），是《重到沭阳图记》官民深情的活文物见证。",
    "representativeWorks": [
      "百年袁公藤",
      "旧县衙历史碑刻"
    ],
    "relatedFigureIds": [
      "SY-P-03"
    ],
    "tags": [
      "袁枚",
      "袁公藤",
      "清代循吏",
      "活文物"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "清代",
        "1724年海州升直隶州"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "政区建制"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-13"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-03"
      },
      {
        "relation": "GEO_LOCATED_AT",
        "target": "SY-L-17"
      }
    ],
    "geoRef": "SY-L-17"
  },
  {
    "id": "SY-C-12",
    "originEraId": "SY-12",
    "title": "胡琏墓及新河明代遗存",
    "category": "古墓葬与名人纪念遗迹",
    "heritageLevel": "市县级文物保护单位",
    "originPeriod": "明代嘉靖年间",
    "coreArea": "沭阳县新河镇",
    "description": "纪念明代抗击葡萄牙殖民侵略、改良佛郎机火炮的名臣胡琏的历史遗迹，留存胡琏墓葬、家族碑刻及相关文献史料。",
    "representativeWorks": [
      "胡琏墓冢",
      "明代家族碑刻"
    ],
    "relatedFigureIds": [
      "SY-P-04"
    ],
    "tags": [
      "抗葡英雄",
      "明代遗存",
      "新河镇"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "明代"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "政区建制"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-12"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-04"
      }
    ]
  },
  {
    "id": "SY-C-13",
    "originEraId": "SY-12",
    "title": "沭城“城内大街”历史街区与文庙旧址",
    "category": "历史文化街区与古代学宫遗址",
    "heritageLevel": "地方核心历史街区",
    "originPeriod": "宋代始建，明清鼎盛",
    "coreArea": "沭城街道（东关、城内、西关大街轴线）",
    "description": "沭阳千年古邑城市格局核心轴线，汇聚明清宅院与老字号；周边文庙（学宫）始建于宋代、清代总督吴棠捐资重修，见证海州属县文教盛况。",
    "representativeWorks": [
      "城内大街古街区",
      "沭阳文庙（学宫）旧址",
      "古沭河渡口"
    ],
    "relatedFigureIds": [
      "SY-P-05"
    ],
    "tags": [
      "千年古邑",
      "文庙学宫",
      "城内大街"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "明代"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "政区建制"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-12"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-05"
      },
      {
        "relation": "GEO_LOCATED_AT",
        "target": "SY-L-20"
      }
    ],
    "geoRef": "SY-L-20"
  },
  {
    "id": "SY-C-14",
    "originEraId": "SY-01",
    "title": "厚丘/阴平秦汉故城与古硕项湖地理遗存",
    "category": "古遗址与历史地理遗迹",
    "heritageLevel": "县级文物保护单位",
    "originPeriod": "秦汉至宋元",
    "coreArea": "沭城街道、潼阳镇（原阴平乡）、桑墟镇（原茆圩乡厚邱村）、庙头镇",
    "description": "秦厚丘县与汉阴平县故城地下留存汉代砖瓦、五铢钱及汉墓群；北部青伊湖（古硕项湖）与潼阳马陵古道记录了黄河夺淮淤湖与古代驿道变迁。",
    "representativeWorks": [
      "厚丘/阴平故城地下遗存",
      "青伊湖古湖盆",
      "潼阳马陵古道"
    ],
    "relatedFigureIds": [],
    "tags": [
      "秦汉遗址",
      "历史地理",
      "古驿道"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "秦汉"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "政区建制"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-01"
      }
    ]
  },
  {
    "id": "SY-C-15",
    "originEraId": "SY-00",
    "title": "万北新石器至商周文化遗址与古墓葬群",
    "category": "古遗址与古墓葬（省级文物保护单位）",
    "heritageLevel": "省级文物保护单位",
    "originPeriod": "新石器时代（距今约7000年）至商周、北宋",
    "coreArea": "沭阳县万匹乡万北村东北",
    "description": "据1997版《沭阳县志》（第787、789页）载，文化层厚约4.5米，下层接近北辛文化，上层介于大汶口文化刘林期与花厅之间；1987年江苏省考古队试掘万北古墓葬群（面积约10万平方米），发现青莲岗、大汶口、岳石文化及商周土坑墓与砖室墓，出土陶鼎、鬲、铜戈、铜矛及石器、骨器约300件。",
    "representativeWorks": [
      "万北文化遗址文化层",
      "万北商周及新石器墓葬群出土陶铜石器"
    ],
    "relatedFigureIds": [],
    "tags": [
      "政区建制",
      "县域全域"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "先秦春秋战国",
        "宋元"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "政区建制"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜",
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-00"
      }
    ]
  },
  {
    "id": "SY-C-16",
    "originEraId": "SY-00",
    "title": "阴平、耿圩、韩山史前至两汉遗址及画像石墓群",
    "category": "古遗址与汉画像石墓群",
    "heritageLevel": "市县级文物保护单位",
    "originPeriod": "新石器时代（大汶口/龙山文化）至西周、两汉",
    "coreArea": "阴平镇（铁架岭、臧墩、宝墩、长墩）、耿圩乡（马厂、小宅子）、韩山镇（小山头）、茆圩乡（黑鸦墩）",
    "description": "据1997版《沭阳县志》（第787—790页）载，1987年省考古队普查确认全县新石器遗址11处、商周遗址7处、汉代遗址19处。代表点位含阴平铁架岭（新石器）、臧墩（龙山及西周）、宝墩（汉代神兽铜镜、铁剑）及阴平北长墩汉画像石墓（出土15块画像石，刻车马出行、奇禽异兽、金乌、蟾蜍、生活宴享，刀法接近南阳画像石），另有耿圩马厂遗址、小宅子汉代遗址与画像石墓群、茆圩黑鸦墩战国墓。",
    "representativeWorks": [
      "长墩汉画像石（15块）",
      "臧墩龙山与西周遗存",
      "小宅子汉画像石墓群",
      "黑鸦墩战国铜兽辖壶"
    ],
    "relatedFigureIds": [],
    "tags": [
      "政区建制",
      "军事古道",
      "北部丘陵与边区",
      "阴平镇"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "先秦春秋战国",
        "秦汉"
      ],
      "space_tag": [
        "北部丘陵与边区",
        "阴平镇",
        "耿圩乡",
        "韩山镇"
      ],
      "theme_tag": [
        "政区建制",
        "军事古道"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜",
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-00"
      },
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-02"
      }
    ]
  },
  {
    "id": "SY-C-17",
    "originEraId": "SY-00",
    "title": "春秋鲁南“中城遗址”",
    "category": "先秦城邑遗址",
    "heritageLevel": "文献与历史地理考证遗址",
    "originPeriod": "春秋鲁成公九年（公元前582年）",
    "coreArea": "今沭阳县城至庙头镇之间（古代东海厚邱县西南）",
    "description": "据1997版《沭阳县志》（第789页）引《中国历史地名辞典》及杜预《春秋左氏传集解》（“中城，鲁极南境，在东海厚邱县西南”），清乾隆年间遗址尚存，后因洪水冲刷侵蚀已难寻地面遗迹，谭其骧考证其地望大约位于县城至庙头之间。",
    "representativeWorks": [
      "《春秋左氏传集解》中城条",
      "清乾隆前地面残址记载"
    ],
    "relatedFigureIds": [],
    "tags": [
      "郡县沿革",
      "县域全域",
      "北部丘陵与边区"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "先秦春秋战国"
      ],
      "space_tag": [
        "县域全域",
        "北部丘陵与边区"
      ],
      "theme_tag": [
        "郡县沿革"
      ],
      "evidence_tag": [
        "志书明确记载",
        "学界存在争议",
        "地貌/古迹已变迁"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-00"
      },
      {
        "relation": "DEBATED_IN",
        "target": "SY-E-02"
      }
    ]
  },
  {
    "id": "SY-C-18",
    "originEraId": "SY-11",
    "title": "招德寺、城隍庙、紫阳观与明清十八处坛庙祠祀",
    "category": "古寺观与明清官方坛庙祠祀",
    "heritageLevel": "地方历史名刹与明清礼制坛庙",
    "originPeriod": "北宋至元大德二年（1298年）、明洪武定制及清代重修",
    "coreArea": "沭城街道及县域四境（城内大街中段南侧城隍庙、西郊社稷坛、西南山川坛等十八处）",
    "description": "据《康熙重修沭阳县志》《民国重修沭阳县志》《淮安府志》及《古今图书集成·职方典》卷748载，明清沭阳遵循“前庙后学、左庙右社”礼制，建有社稷坛（治西三里）、风云雷雨山川坛（治西南半里）、邑厉坛（洪武九年陈本立建，治北半里/治西一里并存）、城隍庙（治南半里，城内大街中段南侧原老沭城派出所及老公安局驻地，洪武初封鉴察司民城隍显佑伯，清中期绅商增建后大殿及东西两庑前厢楼，同治十年万叶封重修，1920前后戏台演新戏，1928改办公）、名宦祠、乡贤祠、文昌祠、𧈢蜡庙、土地祠、马神庙、旗纛庙、楚王庙（东北六十里韩山下）、龙王庙（治西五里张家沟）、关帝庙（城内东北草巷口街北）、清源真君庙（治西六十余步）、东岳庙（阴平镇等四处）、以北九十里处泰山行宫、三官庙共十八处坛庙祠祀；并汇载1997版《沭阳县志》（第790、793、851—853页）招德寺（“招德晓钟”及明成化十二年铜钟）、紫阳观（宋建明修）、城内大街清真寺及万匹清凉社。",
    "representativeWorks": [
      "招德寺（“招德晓钟”及明成化铜钟）",
      "紫阳观（张三丰修真传说）",
      "城内大街清真寺",
      "万匹清凉社"
    ],
    "relatedFigureIds": [
      "SY-P-09"
    ],
    "tags": [
      "政区建制",
      "非遗技艺",
      "古船城与城区",
      "沭城街道"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "宋元",
        "明代",
        "清代"
      ],
      "space_tag": [
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "政区建制",
        "非遗技艺"
      ],
      "evidence_tag": [
        "志书明确记载",
        "地貌/古迹已变迁",
        "民俗/传说衍生"
      ],
      "lens_tag": [
        "考据深潜",
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-11"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-09"
      },
      {
        "relation": "GEO_LOCATED_AT",
        "target": "SY-L-15"
      }
    ],
    "geoRef": "SY-L-15"
  },
  {
    "id": "SY-C-19",
    "originEraId": "SY-12",
    "title": "沭阳学宫（儒学）、怀文书院与明代社学体系",
    "category": "古代教育与科举建筑遗存",
    "heritageLevel": "地方核心文教史迹",
    "originPeriod": "明洪武三年（1370年）草创，嘉靖四年（1525）入城、万历三十三年（1605）复城南，清康熙十二年（1673）至道光鼎盛",
    "coreArea": "沭城街道城内大街与四老巷交汇处东侧（扬州路北侧学宫旧址，1948建陵小学旧址）、后街怀文书院旧址",
    "description": "据《康熙重修沭阳县志》《淮安府志》《职方典》及1997版《沭阳县志》载：沭阳儒学“庙学合一”，呈典型“前庙后学（前大成殿、后明伦堂，东西分设教谕署与训导署，戟门附名宦祠与乡贤祠）”格局。明洪武三年知县冯益草创于沭河南岸旧址，洪武八年马希颜（《职方典》作冯希颜）初修，天顺元年孙忱、正德七年易瓒继修；嘉靖四年（1525）蒋旸迁入城内聚奎门北，万历三十三年（1605）萧鸣盛复迁城南故址（今城内大街与四老巷交汇处东侧、扬州路北侧一带）；清顺治十年增魁星楼，康熙七年地震倾圮，康熙十二年张奇抱鼎建（胡简敬撰碑记），乾隆/道光重修；1948年秋沭阳县立建陵小学（今沭阳实验小学前身）迁入原学宫办学，1951年迁往公园西路。另有万历二十二年徐可达创社学8所，清乾隆二十九年钱汝恭建厚丘书院后改怀文书院（光绪五年主讲为“王翊”，志书首句误排“王谢”应作“王翊”）。",
    "representativeWorks": [
      "沭阳学宫（大成殿、尊经阁、明伦堂）",
      "怀文书院（原厚丘书院）与考棚",
      "万历八所社学",
      "城北公园魁星楼碑"
    ],
    "relatedFigureIds": [
      "SY-P-10",
      "SY-P-11",
      "SY-P-12"
    ],
    "tags": [
      "书院文脉",
      "政区建制",
      "古船城与城区",
      "沭城街道"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "宋元",
        "明代",
        "清代"
      ],
      "space_tag": [
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "书院文脉",
        "政区建制"
      ],
      "evidence_tag": [
        "志书明确记载",
        "地貌/古迹已变迁"
      ],
      "lens_tag": [
        "考据深潜",
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-12"
      },
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-13"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-11"
      },
      {
        "relation": "GEO_LOCATED_AT",
        "target": "SY-L-08"
      }
    ],
    "geoRef": "SY-L-08"
  },
  {
    "id": "SY-C-20",
    "originEraId": "SY-12",
    "title": "新河周圈花园与明清园林花木遗存",
    "category": "历史名园与花木产业发源地",
    "heritageLevel": "地方特色文化与产业地标",
    "originPeriod": "明朝嘉靖年间（1522—1566年）",
    "coreArea": "沭阳县新河镇周圈村、山荡村",
    "description": "据1997版《沭阳县志》林牧副渔篇（第319页）考证，明朝嘉靖年间新河进士胡琏在周圈栽树种花，雇用花工致力于花卉栽培与造型，“非苏非扬，自成体系”，花卉自此在新河、颜集一带繁衍并走向商品化；清康熙初山荡村进士胡简敬在故居周围遍植花木，使周圈花园成为全县花卉生产发源地。",
    "representativeWorks": [
      "新河周圈花园",
      "非苏非扬花木造型传统",
      "1983年后“南引北销”花木基地"
    ],
    "relatedFigureIds": [
      "SY-P-04",
      "SY-P-11"
    ],
    "tags": [
      "花木与电商",
      "古典园林",
      "西部花木产区",
      "新河镇"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "明代",
        "清代",
        "当代（1949至今）"
      ],
      "space_tag": [
        "西部花木产区",
        "新河镇"
      ],
      "theme_tag": [
        "花木与电商",
        "古典园林"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访",
        "风物初识",
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-12"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-04"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-11"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-04"
      }
    ],
    "media": {
      "count": 2,
      "rights": "公开网络配图，版权归原作者/发布机构；仅作形制与比例参考",
      "items": [
        {
          "file": "media/胡家花园/H02_县志插页_周圈花园花木.jpg",
          "url": "/kb-media/media/胡家花园/H02_县志插页_周圈花园花木.jpg",
          "role": "《沭阳县志》1997 插页 p9：新河乡周圈花园，花木苗圃与红花景观",
          "verified": "已核图注；画面为园圃，非徽派宅院本体",
          "sourcePage": "《沭阳县志》(1997)，江苏科学技术出版社，插页照片",
          "originalUrl": "本地扫描件 沭阳县志.pdf",
          "note": "县志插页 p9 原题「新河乡周圈花园」，与 SY-C-08 / SY-L-13 新河镇周圈村胡家花园一脉相承，物理路径保持不变"
        },
        {
          "file": "media/胡家花园/H03_县志插页_周圈花园园路.jpg",
          "url": "/kb-media/media/胡家花园/H03_县志插页_周圈花园园路.jpg",
          "role": "《沭阳县志》1997 插页 p9：周圈花园园路、苏铁与林木，园林种植格局",
          "verified": "已核图注；画面为园圃，非徽派宅院本体",
          "sourcePage": "《沭阳县志》(1997)，江苏科学技术出版社，插页照片",
          "originalUrl": "本地扫描件 沭阳县志.pdf",
          "note": "县志插页 p9 原题「新河乡周圈花园」，与 SY-C-08 / SY-L-13 新河镇周圈村胡家花园一脉相承，物理路径保持不变"
        }
      ]
    }
  },
  {
    "id": "SY-C-21",
    "originEraId": "SY-12",
    "title": "文峰塔遗址与城南文运建筑序列",
    "category": "塔祠园林 / 古代文教建筑",
    "heritageLevel": "已毁（无存，仅存地名与遗事）",
    "originPeriod": "明万历二十九年（1601）",
    "coreArea": "沭城街道城南（今「文峰巷」一带，旧升仙墩高地）",
    "description": "据1997版《沭阳县志》大事记（书页12）载：万历二十九年（1601），知县李化春为避沭河水患迁儒学于城东，同时建文峰塔，七层砖塔。塔踞城南高墩，为平原上数十里可见的地标，与聚奎门、奎星楼、文峰桥共同构成沭阳「文运」建筑序列。民国13年（1924）沭河暴涨，城南文峰桥被冲毁。塔之拆毁年份与原因，1997版县志大事记与文物胜迹卷均未载；「1938 年因避日机定位而拆」之说见于今人回忆与地方文史文章，本包标为待考，不作志书实录引用。",
    "representativeWorks": [
      "文峰塔（七层砖塔）",
      "文峰巷地名",
      "文峰桥遗事"
    ],
    "relatedFigureIds": [],
    "tags": [
      "塔祠园林",
      "官署文教",
      "文运建筑",
      "古船城与城区",
      "沭城街道"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "明代",
        "民国时期"
      ],
      "space_tag": [
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "塔祠园林",
        "官署文教",
        "文运建筑"
      ],
      "evidence_tag": [
        "志书明确记载",
        "地貌/古迹已变迁"
      ],
      "lens_tag": [
        "考据深潜",
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-12"
      },
      {
        "relation": "RELATED_TO",
        "target": "SY-C-19"
      },
      {
        "relation": "GEO_LOCATED_AT",
        "target": "SY-L-11"
      },
      {
        "relation": "RELATED_TO",
        "target": "SY-L-04"
      }
    ]
  },
  {
    "id": "SY-C-22",
    "originEraId": "SY-16",
    "title": "沭阳闸与沂沭泗治理工程遗存",
    "category": "水利工程遗产",
    "heritageLevel": "市级文物保护单位",
    "originPeriod": "1958-08-16 开工；1959-10-15 竣工（工具书另作 1959 年 9 月建成，并列）",
    "coreArea": "沭城西南约 9 公里，十字社区张圩，淮沭河尾部",
    "description": "「上闸下涵」式水利立交：上层淮沭河节制闸全长 288.15 m、25 孔，调节枯水季水位、防新沂河倒灌；下层柴米河地下节制闸全长 357.5 m、22 孔（孔径高 3 m、宽 3 m），承接淮沭河西部雨水入柴米河下海。按地震烈度八度设计，投资 1243 万元。2009 年列市级文物保护单位，2021 年入选江苏省首批省级水利遗产名录。",
    "representativeWorks": [
      "上层淮沭河节制闸（25孔）",
      "下层柴米河地下节制闸（22孔）"
    ],
    "relatedFigureIds": [],
    "tags": [
      "水利工程",
      "治水文化",
      "当代地标",
      "新沂河沿线",
      "沭城街道"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "当代（1949至今）"
      ],
      "space_tag": [
        "新沂河沿线",
        "沭城街道"
      ],
      "theme_tag": [
        "水利工程",
        "治水文化",
        "当代地标"
      ],
      "evidence_tag": [
        "地貌/古迹已变迁"
      ],
      "lens_tag": [
        "空间寻访",
        "乡土归心"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-16"
      },
      {
        "relation": "RELATED_TO",
        "target": "SY-C-05"
      },
      {
        "relation": "GEO_LOCATED_AT",
        "target": "SY-L-18"
      }
    ]
  },
  {
    "id": "SY-C-23",
    "originEraId": "SY-16",
    "title": "新沂河大桥与南北交通恢复",
    "category": "水利交通工程遗产",
    "heritageLevel": "市级文物保护单位",
    "originPeriod": "1967-05 始建；竣工 1969-06 与 1979-07 两说并列",
    "coreArea": "城北跨新沂河（老 205 国道线位）",
    "description": "跨新沂河公路桥，位于沭城西北首，接续被洪水反复中断的南北官道。全长 1269.26 m，总宽 8.5 m，双曲拱上部结构、浆砌块石桥台与钢筋混凝土灌注桩，每六孔设一组锚固桥墩便于战时快速修复。孔数有 39 孔（百科/卫星图资料）与 30 孔（地名志文章）两说；1988 年批准建复线桥，1991 年通车，2018 年拓宽改造。",
    "representativeWorks": [
      "新沂河双曲拱大桥（老桥）",
      "1991 年复线桥",
      "2018 年拓宽后主桥"
    ],
    "relatedFigureIds": [],
    "tags": [
      "水利工程",
      "交通",
      "当代地标",
      "新沂河沿线"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "当代（1949至今）"
      ],
      "space_tag": [
        "新沂河沿线"
      ],
      "theme_tag": [
        "水利工程",
        "交通",
        "当代地标"
      ],
      "evidence_tag": [
        "地貌/古迹已变迁"
      ],
      "lens_tag": [
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-16"
      },
      {
        "relation": "RELATED_TO",
        "target": "SY-G-02"
      },
      {
        "relation": "GEO_LOCATED_AT",
        "target": "SY-L-19"
      }
    ]
  },
  {
    "id": "SY-C-24",
    "originEraId": "SY-16",
    "title": "沭中大礼堂（1961）",
    "category": "近现代校园公共建筑",
    "heritageLevel": "沭阳首批历史建筑（2021）",
    "originPeriod": "1961 年",
    "coreArea": "沭阳中学",
    "description": "1961 年建，20 世纪 60 年代校园礼堂类公共建筑，列入沭阳首批历史建筑（2021）。木屋架、墙体与屋顶的具体做法未见原始档案，本包不描述形制细节。",
    "representativeWorks": [
      "沭中大礼堂主体"
    ],
    "relatedFigureIds": [],
    "tags": [
      "近现代建筑",
      "官署文教",
      "古船城与城区"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "当代（1949至今）"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "近现代建筑",
        "官署文教"
      ],
      "evidence_tag": [
        "地方口碑"
      ],
      "lens_tag": [
        "风物初识",
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-16"
      },
      {
        "relation": "GEO_LOCATED_AT",
        "target": "SY-L-23"
      }
    ]
  },
  {
    "id": "SY-C-25",
    "originEraId": "SY-14",
    "title": "吴印咸故居（八角楼）",
    "category": "名人故居 / 近现代文化纪念地",
    "heritageLevel": "沭阳首批历史建筑（2021）",
    "originPeriod": "1910 年代原宅；2018 年复原扩建",
    "coreArea": "沭城街道城内大街",
    "description": "摄影家吴印咸出生地，原宅存八角楼形制，2018 年复原扩建为纪念馆。吴印咸 1923 年在承晖门内外拍摄《晓市》，为沭阳现存最早的城市影像之一。原宅始建年份与营造做法未见档案，本包不作推定。",
    "representativeWorks": [
      "八角楼",
      "吴印咸纪念馆",
      "1923 年《晓市》"
    ],
    "relatedFigureIds": [
      "SY-P-13"
    ],
    "tags": [
      "名人故居",
      "影像史料",
      "古船城与城区",
      "沭城街道"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "民国时期",
        "当代（1949至今）"
      ],
      "space_tag": [
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "名人故居",
        "影像史料"
      ],
      "evidence_tag": [
        "志书明确记载",
        "地方口碑"
      ],
      "lens_tag": [
        "空间寻访",
        "乡土归心"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-14"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-13"
      },
      {
        "relation": "GEO_LOCATED_AT",
        "target": "SY-L-16"
      }
    ]
  },
  {
    "id": "SY-C-26",
    "originEraId": "SY-17",
    "title": "南湖公园与崇孝园",
    "category": "当代主题园林",
    "heritageLevel": "—",
    "originPeriod": "2012 年",
    "coreArea": "城南南湖公园",
    "description": "2012 年建的当代城市公园，崇孝园为其孝文化展示区，以二十四孝浮雕、孝贤廊等载体转译地方伦理叙事。反映沭阳当代公共空间建设中「以传统伦理塑造城市景观」的取向，与虞姬传说、袁枚循吏记忆同属地方道德资源的不同用法。",
    "representativeWorks": [
      "崇孝园孝文化浮雕",
      "南湖水面与环湖绿道"
    ],
    "relatedFigureIds": [],
    "tags": [
      "当代地标",
      "民俗",
      "沭城街道"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "当代（1949至今）"
      ],
      "space_tag": [
        "沭城街道"
      ],
      "theme_tag": [
        "当代地标",
        "民俗"
      ],
      "evidence_tag": [
        "地方口碑"
      ],
      "lens_tag": [
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-17"
      },
      {
        "relation": "GEO_LOCATED_AT",
        "target": "SY-L-27"
      }
    ]
  },
  {
    "id": "SY-C-27",
    "originEraId": "SY-16",
    "title": "老城近现代公共与商业建筑群（首批历史建筑）",
    "category": "近现代建筑群 / 工业与商业遗产",
    "heritageLevel": "沭阳首批历史建筑（2021）",
    "originPeriod": "1950—1998 年",
    "coreArea": "沭城街道老城中心及西关",
    "description": "沭阳首批历史建筑名录中的近现代组群：沭阳宾馆（1952）、原沭阳酒厂（1950）、五交化大楼（1970—80 年代）、百货大楼（1985）、青少年广场塔（1998）。它们记录了县城从建政初期公共建筑、计划经济商业空间到改革开放零售地标的完整序列，是「非文物类」城市记忆的法定载体。",
    "representativeWorks": [
      "沭阳宾馆",
      "原沭阳酒厂",
      "五交化大楼",
      "百货大楼",
      "青少年广场塔"
    ],
    "relatedFigureIds": [],
    "tags": [
      "近现代建筑",
      "工业遗产",
      "当代地标",
      "古船城与城区",
      "沭城街道"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "当代（1949至今）"
      ],
      "space_tag": [
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "近现代建筑",
        "工业遗产",
        "当代地标"
      ],
      "evidence_tag": [
        "地方口碑"
      ],
      "lens_tag": [
        "风物初识",
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-16"
      },
      {
        "relation": "GEO_LOCATED_AT",
        "target": "SY-L-22"
      },
      {
        "relation": "GEO_LOCATED_AT",
        "target": "SY-L-24"
      },
      {
        "relation": "GEO_LOCATED_AT",
        "target": "SY-L-25"
      },
      {
        "relation": "GEO_LOCATED_AT",
        "target": "SY-L-26"
      },
      {
        "relation": "GEO_LOCATED_AT",
        "target": "SY-L-21"
      }
    ]
  },
  {
    "id": "SY-C-28",
    "originEraId": "SY-16",
    "title": "南偏泓闸（九孔闸）与沂沭泗枢纽",
    "category": "水利工程遗产",
    "heritageLevel": "2024 年宿迁市地名文化遗产名录",
    "originPeriod": "1959-11 始建（单孔）；1967 年移建现址并改九孔",
    "coreArea": "新沂河大桥西南约 2 公里，新沂河大堤下",
    "description": "新沂河沭阳枢纽组成部分。原闸在现址下游约 1.8 km，1959 年 11 月兴建、次年 5 月建成，为单孔闸；1967 年因新沂河、淮沭河交汇处总体布局调整上移现址，改为九孔，沭阳人因称「九孔闸」。用于防洪、灌溉、向连云港供水，保障下游沭阳、灌云、灌南三县新沂河滩地 30 余万亩耕地麦收。",
    "representativeWorks": [
      "九孔闸闸体",
      "新沂河南偏泓大堤"
    ],
    "relatedFigureIds": [],
    "tags": [
      "水利工程",
      "地名文化遗产",
      "新沂河沿线"
    ],
    "nodeType": "HeritageOrSite",
    "tagAxes": {
      "era_tag": [
        "当代（1949至今）"
      ],
      "space_tag": [
        "新沂河沿线"
      ],
      "theme_tag": [
        "水利工程",
        "地名文化遗产"
      ],
      "evidence_tag": [
        "政府公示资料"
      ],
      "lens_tag": [
        "空间寻访",
        "乡土归心"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-16"
      },
      {
        "relation": "GEO_LOCATED_AT",
        "target": "SY-L-28"
      }
    ],
    "media": {
      "count": 1,
      "rights": "公开网络配图，版权归原作者；仅作形制参考",
      "items": [
        {
          "file": "media/沭阳闸/S01_九孔闸开闸行洪.jpg",
          "url": "/kb-media/media/沭阳闸/S01_九孔闸开闸行洪.jpg",
          "role": "航拍闸室与开闸行洪，画面文字\"沭阳九孔闸都会开闸行洪\"",
          "verified": "待核",
          "sourcePage": "沭阳这个地方,不但可以免费洗车,还能体验亲水大自然美景",
          "originalUrl": "https://5b0988e595225.cdn.sohucs.com/images/20181020/d2d531189adf40509dc81569930ab4d7.jpeg",
          "note": "图面文字为「沭阳九孔闸」，据县政府资料九孔闸实为南偏泓闸，非沭阳闸（25孔）；原误挂于 沭阳闸，物理路径保持不变"
        }
      ]
    }
  }
];


/** 地理与水陆节点：水系群 / 河网 / 城池街巷 / 驿道商道 / 古潼水 / 五湖十八荡 */
export interface CultureGeoFeature {
  id: string;
  nodeType: string;
  name: string;
  geoRole: string;
  modernTownships: string[];
  summary: string;
  tagAxes: KbTagAxes;
  edges: KbEdge[];
}


export const CULTURE_GEO_FEATURES: CultureGeoFeature[] = [
  {
    "id": "SY-G-01",
    "nodeType": "GeoFeature",
    "name": "硕项湖与桑墟湖、青伊湖水系群",
    "geoRole": "古湖泊与水系演变载体",
    "modernTownships": [
      "青伊湖镇",
      "桑墟镇",
      "沭阳县东部及跨县域"
    ],
    "summary": "宋前硕项湖为广阔天然大湖，后受黄河夺淮（1128年）泥沙淤积与桑墟湖浸灌扩展影响，青伊湖与硕项湖在洪水期曾相接漫溢，后经泥沙淤积、黄河北徙及建国后水利围垦逐步陆地化。",
    "tagAxes": {
      "era_tag": [
        "宋元",
        "1128年黄河夺淮",
        "明代",
        "清代",
        "当代（1949至今）"
      ],
      "space_tag": [
        "跨县域湖泊/古道",
        "青伊湖镇",
        "桑墟镇"
      ],
      "theme_tag": [
        "湖泊演变",
        "泥沙淤积",
        "水患避险"
      ],
      "evidence_tag": [
        "志书明确记载",
        "地貌/古迹已变迁"
      ],
      "lens_tag": [
        "考据深潜",
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-10"
      },
      {
        "relation": "CAUSED_OR_SHIFTED_BY",
        "target": "SY-E-01"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-14"
      }
    ]
  },
  {
    "id": "SY-G-02",
    "nodeType": "GeoFeature",
    "name": "新沂河、老沭河与柴米河水网",
    "geoRole": "行洪泄道、古河道与内河水网",
    "modernTownships": [
      "沭城街道",
      "章集街道",
      "县域全域"
    ],
    "summary": "涵盖北宋沈括治水疏浚“百渠九堰”的老沭河与章集八庙街“八堰庙”故地、内河柴米河，以及建国后“导沂整沭”开凿的人工行洪大动脉新沂河。",
    "tagAxes": {
      "era_tag": [
        "宋元",
        "1054年沈括治水",
        "明代",
        "清代",
        "当代（1949至今）"
      ],
      "space_tag": [
        "县域全域",
        "古船城与城区",
        "章集街道（八庙街）",
        "沭城街道"
      ],
      "theme_tag": [
        "治水工程",
        "水患避险"
      ],
      "evidence_tag": [
        "志书明确记载",
        "民俗/传说衍生"
      ],
      "lens_tag": [
        "空间寻访",
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-09"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-01"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-05"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-10"
      }
    ]
  },
  {
    "id": "SY-G-03",
    "nodeType": "GeoFeature",
    "name": "沭阳船形砖城与迎恩桥、城内十字街",
    "geoRole": "船形城郭、礼仪桥梁与城内主轴",
    "modernTownships": [
      "沭城街道"
    ],
    "summary": "据康熙、光绪、民国《沭阳县志》记载，沭城如船形故无北门，设正东承晖、正西宣义、正南迎薰、小南聚奎四门；县东迎恩桥（明洪武八年建）为接诏迎官之所，城内由东西街与南街交汇成十字街。",
    "tagAxes": {
      "era_tag": [
        "明代",
        "清代",
        "民国时期"
      ],
      "space_tag": [
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "船形城郭",
        "礼仪地标",
        "南北官驿",
        "东西商道"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜",
        "空间寻访",
        "乡土归心"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-12"
      },
      {
        "relation": "CONNECTED_BY_ROUTE",
        "target": "SY-G-04"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-13"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "CITY-WALL-SHIP-CITY"
      }
    ]
  },
  {
    "id": "SY-G-04",
    "nodeType": "GeoFeature",
    "name": "海淮官驿、马陵古道与东西水陆商道",
    "geoRole": "南北官驿、军事古道与水陆联运路线",
    "modernTownships": [
      "阴平镇",
      "沭城街道",
      "钱集镇",
      "潼阳镇",
      "颜集镇",
      "扎下镇"
    ],
    "summary": "南北向串联阴平铺、沭城（迎恩桥接诏/承晖门入城/十字街/迎薰门南下）、钱集铺接海州与淮安府；北部潼阳镇一带为马陵古道与军事要冲；东西向衔接老沭河渡口、城内大街与颜集、扎下花木西运商道。",
    "tagAxes": {
      "era_tag": [
        "先秦春秋战国",
        "秦汉",
        "明代",
        "清代",
        "民国时期"
      ],
      "space_tag": [
        "跨县域湖泊/古道",
        "北部丘陵与边区",
        "潼阳镇",
        "阴平镇",
        "钱集镇",
        "颜集镇",
        "扎下镇"
      ],
      "theme_tag": [
        "南北官驿",
        "东西商道",
        "军事古道",
        "水陆渡口"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-12"
      },
      {
        "relation": "CONNECTED_BY_ROUTE",
        "target": "SY-G-03"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-06"
      }
    ]
  },
  {
    "id": "SY-G-05",
    "nodeType": "GeoFeature",
    "name": "古“潼水”脉络与潼阳、阴平北部地理走廊",
    "geoRole": "北部古河道说法、丘陵分水岭与边区重镇空间载体",
    "modernTownships": [
      "潼阳镇",
      "茆圩乡",
      "阴平镇"
    ],
    "summary": "地方地名与水文沿革中存在“潼水”及“沭水夺潼水”的说法，称“潼阳”为潼水之北；北部马陵山余脉与马陵古道构成苏北少见低山丘陵与古驿军道空间，今潼阳镇驻阴平街，承袭西汉阴平县/阴平侯国故地与1940—1949年抗战潼阳县建制记忆。",
    "tagAxes": {
      "era_tag": [
        "秦汉",
        "魏晋南北朝",
        "民国时期",
        "当代（1949至今）"
      ],
      "space_tag": [
        "北部丘陵与边区",
        "潼阳镇",
        "阴平镇"
      ],
      "theme_tag": [
        "湖泊演变",
        "军事古道",
        "边区政权",
        "政区建制"
      ],
      "evidence_tag": [
        "志书明确记载",
        "民俗/传说衍生"
      ],
      "lens_tag": [
        "考据深潜",
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-02"
      },
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-15"
      },
      {
        "relation": "CONNECTED_BY_ROUTE",
        "target": "SY-G-04"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-14"
      }
    ]
  },
  {
    "id": "SY-G-06",
    "nodeType": "GeoFeature",
    "name": "“五湖十八荡”湖荡洼地与明清古桥驿铺网络",
    "geoRole": "古湖荡群落、明初古桥群与清代南北递铺系统",
    "modernTownships": [
      "沭城街道",
      "桑墟镇",
      "青伊湖镇",
      "十字街道",
      "扎下镇",
      "塘沟镇",
      "韩山镇"
    ],
    "summary": "据1997版《沭阳县志》水利篇（第360页）、城乡建设篇（第226页）与交通/邮电篇（第397、418页）载：境内易涝洼地91.38万亩，分布青伊湖、桑墟湖、佃湖、小陆湖等“五湖十八荡”（占耕地13.2%）；明初建桑墟桥（洪武三年冯益建）、迎恩桥（洪武八年东关圩内上寺镇何家口，跨上寺河，长10米宽4米）、文峰桥（永乐四年建，原名紫阳桥/迎薰桥，顺治十年王国泰东迁改名文峰桥）；明洪武设潼阳驿与桑墟铺，清康熙分南北递道（南路经生流、蒲沟、读书铺达桃源案河铺；北路经扎下、官庄、宣差、桑墟铺至州前总铺）。",
    "tagAxes": {
      "era_tag": [
        "明代",
        "清代",
        "民国时期",
        "当代（1949至今）"
      ],
      "space_tag": [
        "县域全域",
        "古船城与城区",
        "沭城街道",
        "桑墟镇",
        "青伊湖镇",
        "扎下镇"
      ],
      "theme_tag": [
        "湖泊演变",
        "南北官驿",
        "东西商道",
        "礼仪地标",
        "治水工程"
      ],
      "evidence_tag": [
        "志书明确记载",
        "地貌/古迹已变迁"
      ],
      "lens_tag": [
        "考据深潜",
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-12"
      },
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-13"
      },
      {
        "relation": "CONNECTED_BY_ROUTE",
        "target": "SY-G-03"
      },
      {
        "relation": "CONNECTED_BY_ROUTE",
        "target": "SY-G-04"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-G-01"
      }
    ]
  }
];


/** 考据争议与历史进程节点 */
export interface CultureDebateEvent {
  id: string;
  nodeType: string;
  title: string;
  kind: string;
  summary: string;
  tagAxes: KbTagAxes;
  edges: KbEdge[];
}


export const CULTURE_DEBATES_EVENTS: CultureDebateEvent[] = [
  {
    "id": "SY-E-01",
    "nodeType": "HistoricalDebateOrEvent",
    "title": "黄河夺淮与沂沭泗水系剧变",
    "kind": "历史地理事件",
    "summary": "1128年黄河夺淮入海后，泥沙倒灌致使沂沭泗水系紊乱、湖泊淤积与水患频仍；这一生态压力既促成明清与现代治水工程，也催生了耐水湿苗木与花木避险农业。",
    "tagAxes": {
      "era_tag": [
        "1128年黄河夺淮",
        "宋元",
        "明代",
        "清代",
        "当代（1949至今）"
      ],
      "space_tag": [
        "县域全域",
        "跨县域湖泊/古道"
      ],
      "theme_tag": [
        "湖泊演变",
        "泥沙淤积",
        "治水工程",
        "水患避险",
        "花木与电商"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-10"
      },
      {
        "relation": "CAUSED_OR_SHIFTED_BY",
        "target": "SY-G-01"
      },
      {
        "relation": "CAUSED_OR_SHIFTED_BY",
        "target": "SY-C-04"
      }
    ]
  },
  {
    "id": "SY-E-02",
    "nodeType": "HistoricalDebateOrEvent",
    "title": "曲阜与沭阳“中城之辩”",
    "kind": "古典地理考据争议",
    "summary": "围绕《春秋》《左传》所载“中城”故址，历代考据存在“曲阜说”（鲁国腹地）与“沭阳说”（结合《水经注》及方志考证认为涉古代沭水/厚丘建陵一带）两种观点，需双侧客观呈现。 1997版《沭阳县志》大事记（第40页）及文物胜迹卷（第789页）引《中国历史地名辞典》、杜预《春秋左氏传集解》（“中城，鲁极南境，在东海厚邱县西南”）及谭其骧考证，认为故址大约位于县城至庙头之间，清乾隆后因洪水冲刷地面已无存。",
    "tagAxes": {
      "era_tag": [
        "先秦春秋战国"
      ],
      "space_tag": [
        "县域全域",
        "跨县域湖泊/古道"
      ],
      "theme_tag": [
        "郡县沿革"
      ],
      "evidence_tag": [
        "学界存在争议",
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "DEBATED_IN",
        "target": "SY-01"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-17"
      }
    ]
  },
  {
    "id": "SY-E-03",
    "nodeType": "HistoricalDebateOrEvent",
    "title": "明初“洪武赶散”与苏州阊门移民",
    "kind": "人口迁徙与宗族社会进程",
    "summary": "元末战乱与水患导致淮海人口锐减，明初推行移民垦殖，大量苏南（含苏州阊门一带）移民迁入沭阳，影响当地宗族姓氏源流、农耕技艺与江淮官话词汇交融。",
    "tagAxes": {
      "era_tag": [
        "明代",
        "清代"
      ],
      "space_tag": [
        "县域全域"
      ],
      "theme_tag": [
        "移民宗族",
        "政区建制"
      ],
      "evidence_tag": [
        "志书明确记载",
        "民俗/传说衍生"
      ],
      "lens_tag": [
        "考据深潜",
        "乡土归心"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-12"
      }
    ]
  },
  {
    "id": "SY-E-04",
    "nodeType": "HistoricalDebateOrEvent",
    "title": "沭阳学宫、怀文（厚丘）书院与社学文脉",
    "kind": "古代教育与文化传承脉络",
    "summary": "据1997版《沭阳县志》教育篇（第700—701页）载：宋代沭河南岸已有县学，明洪武三年重建学宫，明代五百年间三迁二十修，清乾隆十六年定址县署东侧（城内大街34号）；明万历二十二年知县徐可达创办社学8所并设学田；清乾隆二十九年知县钱汝恭捐俸建厚丘书院（吴九龄捐膏火银千两），后改怀文书院，道光间知县王梦龄移建城内后街西首并建东西考棚，光绪间聘王翊主讲，培养出张庚铭、李映庚等进士。",
    "tagAxes": {
      "era_tag": [
        "清代",
        "1724年海州升直隶州"
      ],
      "space_tag": [
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "书院文脉",
        "人物事功"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-13"
      },
      {
        "relation": "ASSOCIATED_WITH_PERSON",
        "target": "SY-P-05"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-13"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-19"
      }
    ]
  },
  {
    "id": "SY-E-05",
    "nodeType": "HistoricalDebateOrEvent",
    "title": "“潼水”水系说法与“僮阳—潼阳县—潼阳镇”地名演变",
    "kind": "地方地名与水文考据边界",
    "summary": "梳理沭阳北部“潼水”及“沭水夺潼水”的地方地名沿革说法，区分南朝侨置“僮阳郡”（字作“僮”）、1940—1949年抗日民主政权“潼阳县”（字作“潼”，驻阴平街一带）及2000年阴平乡更名“潼阳镇”的三层演变，并明确标注须核对《沭阳县志》及历史地名保护名录原文、避免与其他地域“潼水”混淆。",
    "tagAxes": {
      "era_tag": [
        "魏晋南北朝",
        "民国时期",
        "当代（1949至今）"
      ],
      "space_tag": [
        "北部丘陵与边区",
        "潼阳镇",
        "阴平镇"
      ],
      "theme_tag": [
        "政区建制",
        "边区政权",
        "湖泊演变"
      ],
      "evidence_tag": [
        "志书明确记载",
        "学界存在争议",
        "民俗/传说衍生"
      ],
      "lens_tag": [
        "考据深潜",
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-05"
      },
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-15"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-G-05"
      }
    ]
  },
  {
    "id": "SY-E-06",
    "nodeType": "HistoricalDebateOrEvent",
    "title": "江淮次方言过渡带与水乡民俗肌理",
    "kind": "方言地理与非遗民俗脉络",
    "summary": "据1997版《沭阳县志》风俗宗教篇（第851页）及方言篇（第860页）载：沭阳方言属北方方言中江淮次方言，处北方话与江淮话过渡带，保留部分古入声字（5个声调），以沭城镇方言为代表，西南陇集、悦来、颜集带北方话特征，东南周集、张圩江淮话明显，东北青伊湖、高墟、西圩受海州灌云影响称“海灌腔”；民间亦留存丰富的“船家语言忌讳”（忌说“帆/翻”“盛/沉”“搁筷子”等）反映水网生活传统。",
    "tagAxes": {
      "era_tag": [
        "明代",
        "清代",
        "民国时期",
        "当代（1949至今）"
      ],
      "space_tag": [
        "县域全域",
        "古船城与城区",
        "沭城街道"
      ],
      "theme_tag": [
        "非遗技艺",
        "移民宗族"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜",
        "乡土归心",
        "风物初识"
      ]
    },
    "edges": [
      {
        "relation": "BELONGS_TO_ERA",
        "target": "SY-13"
      },
      {
        "relation": "LOCATED_IN_SPACE",
        "target": "SY-C-01"
      }
    ]
  }
];

/** 关系边 target 反查表：id → { module, name } */
export const KB_NODE_INDEX: Record<string, KbNodeMeta> = {
  "SY-00": {
    "module": "era",
    "name": "史前至先秦（新石器时代—战国）"
  },
  "SY-01": {
    "module": "era",
    "name": "秦代"
  },
  "SY-02": {
    "module": "era",
    "name": "西汉"
  },
  "SY-03": {
    "module": "era",
    "name": "东汉"
  },
  "SY-04": {
    "module": "era",
    "name": "西晋"
  },
  "SY-05": {
    "module": "era",
    "name": "东晋南朝"
  },
  "SY-06": {
    "module": "era",
    "name": "北周"
  },
  "SY-07": {
    "module": "era",
    "name": "隋代"
  },
  "SY-08": {
    "module": "era",
    "name": "唐代"
  },
  "SY-09": {
    "module": "era",
    "name": "北宋"
  },
  "SY-10": {
    "module": "era",
    "name": "金代（南宋同期）"
  },
  "SY-11": {
    "module": "era",
    "name": "元代"
  },
  "SY-12": {
    "module": "era",
    "name": "明代"
  },
  "SY-13": {
    "module": "era",
    "name": "清代"
  },
  "SY-14": {
    "module": "era",
    "name": "民国前期"
  },
  "SY-15": {
    "module": "era",
    "name": "民国后期（抗战及解放战争时期）"
  },
  "SY-16": {
    "module": "era",
    "name": "中华人民共和国（淮阴管辖期）"
  },
  "SY-17": {
    "module": "era",
    "name": "中华人民共和国（宿迁管辖期）"
  },
  "SY-P-01": {
    "module": "figure",
    "name": "沈括（主政沭阳）"
  },
  "SY-P-02": {
    "module": "figure",
    "name": "虞姬"
  },
  "SY-P-03": {
    "module": "figure",
    "name": "袁枚（主政及寓居）"
  },
  "SY-P-04": {
    "module": "figure",
    "name": "胡琏"
  },
  "SY-P-05": {
    "module": "figure",
    "name": "吴棠"
  },
  "SY-P-06": {
    "module": "figure",
    "name": "鲍照"
  },
  "SY-P-07": {
    "module": "figure",
    "name": "新河胡氏造园先贤（胡琏、胡简敬一脉；附纠「塘沟胡简斋」误传）"
  },
  "SY-P-08": {
    "module": "figure",
    "name": "赵伦之、赵伯符（及孝穆皇后赵安）"
  },
  "SY-P-09": {
    "module": "figure",
    "name": "由吾道荣"
  },
  "SY-P-10": {
    "module": "figure",
    "name": "郁游"
  },
  "SY-P-11": {
    "module": "figure",
    "name": "胡简敬"
  },
  "SY-P-12": {
    "module": "figure",
    "name": "吴甸华、徐璈（OCR误作徐磅）、王钦霖、徐子容（清代文史书画群贤）"
  },
  "SY-P-13": {
    "module": "figure",
    "name": "吴印咸"
  },
  "SY-C-01": {
    "module": "heritage",
    "name": "淮海戏（拉魂腔）"
  },
  "SY-C-02": {
    "module": "heritage",
    "name": "沭派盆景技艺"
  },
  "SY-C-03": {
    "module": "heritage",
    "name": "虞姬传说"
  },
  "SY-C-04": {
    "module": "heritage",
    "name": "沭阳花木产业与“花木+电商”生态"
  },
  "SY-C-05": {
    "module": "heritage",
    "name": "沂沭泗治水文化与水利遗存"
  },
  "SY-C-06": {
    "module": "heritage",
    "name": "钱集老鹅与沭阳传统美食技艺"
  },
  "SY-C-07": {
    "module": "heritage",
    "name": "沭阳端阳龙舟竞渡与庙会民俗"
  },
  "SY-C-08": {
    "module": "heritage",
    "name": "胡家花园（淮海第一园）"
  },
  "SY-C-09": {
    "module": "heritage",
    "name": "虞姬公园与颜集虞姬故里遗迹群"
  },
  "SY-C-10": {
    "module": "heritage",
    "name": "千年八庙与沈括治水遗存"
  },
  "SY-C-11": {
    "module": "heritage",
    "name": "“袁公藤”与沭阳旧县衙遗迹"
  },
  "SY-C-12": {
    "module": "heritage",
    "name": "胡琏墓及新河明代遗存"
  },
  "SY-C-13": {
    "module": "heritage",
    "name": "沭城“城内大街”历史街区与文庙旧址"
  },
  "SY-C-14": {
    "module": "heritage",
    "name": "厚丘/阴平秦汉故城与古硕项湖地理遗存"
  },
  "SY-C-15": {
    "module": "heritage",
    "name": "万北新石器至商周文化遗址与古墓葬群"
  },
  "SY-C-16": {
    "module": "heritage",
    "name": "阴平、耿圩、韩山史前至两汉遗址及画像石墓群"
  },
  "SY-C-17": {
    "module": "heritage",
    "name": "春秋鲁南“中城遗址”"
  },
  "SY-C-18": {
    "module": "heritage",
    "name": "招德寺、城隍庙、紫阳观与明清十八处坛庙祠祀"
  },
  "SY-C-19": {
    "module": "heritage",
    "name": "沭阳学宫（儒学）、怀文书院与明代社学体系"
  },
  "SY-C-20": {
    "module": "heritage",
    "name": "新河周圈花园与明清园林花木遗存"
  },
  "SY-C-21": {
    "module": "heritage",
    "name": "文峰塔遗址与城南文运建筑序列"
  },
  "SY-C-22": {
    "module": "heritage",
    "name": "沭阳闸与沂沭泗治理工程遗存"
  },
  "SY-C-23": {
    "module": "heritage",
    "name": "新沂河大桥与南北交通恢复"
  },
  "SY-C-24": {
    "module": "heritage",
    "name": "沭中大礼堂（1961）"
  },
  "SY-C-25": {
    "module": "heritage",
    "name": "吴印咸故居（八角楼）"
  },
  "SY-C-26": {
    "module": "heritage",
    "name": "南湖公园与崇孝园"
  },
  "SY-C-27": {
    "module": "heritage",
    "name": "老城近现代公共与商业建筑群（首批历史建筑）"
  },
  "SY-C-28": {
    "module": "heritage",
    "name": "南偏泓闸（九孔闸）与沂沭泗枢纽"
  },
  "SY-G-01": {
    "module": "geo",
    "name": "硕项湖与桑墟湖、青伊湖水系群"
  },
  "SY-G-02": {
    "module": "geo",
    "name": "新沂河、老沭河与柴米河水网"
  },
  "SY-G-03": {
    "module": "geo",
    "name": "沭阳船形砖城与迎恩桥、城内十字街"
  },
  "SY-G-04": {
    "module": "geo",
    "name": "海淮官驿、马陵古道与东西水陆商道"
  },
  "SY-G-05": {
    "module": "geo",
    "name": "古“潼水”脉络与潼阳、阴平北部地理走廊"
  },
  "SY-G-06": {
    "module": "geo",
    "name": "“五湖十八荡”湖荡洼地与明清古桥驿铺网络"
  },
  "SY-E-01": {
    "module": "event",
    "name": "黄河夺淮与沂沭泗水系剧变"
  },
  "SY-E-02": {
    "module": "event",
    "name": "曲阜与沭阳“中城之辩”"
  },
  "SY-E-03": {
    "module": "event",
    "name": "明初“洪武赶散”与苏州阊门移民"
  },
  "SY-E-04": {
    "module": "event",
    "name": "沭阳学宫、怀文（厚丘）书院与社学文脉"
  },
  "SY-E-05": {
    "module": "event",
    "name": "“潼水”水系说法与“僮阳—潼阳县—潼阳镇”地名演变"
  },
  "SY-E-06": {
    "module": "event",
    "name": "江淮次方言过渡带与水乡民俗肌理"
  },
  "CITY-WALL-SHIP-CITY": {
    "module": "citywall",
    "name": "沭阳县城（别称：船城）"
  },
  "SY-L-01": {
    "module": "landmark",
    "name": "迎薰门"
  },
  "SY-L-02": {
    "module": "landmark",
    "name": "承晖门"
  },
  "SY-L-03": {
    "module": "landmark",
    "name": "宣义门"
  },
  "SY-L-04": {
    "module": "landmark",
    "name": "聚奎门"
  },
  "SY-L-05": {
    "module": "landmark",
    "name": "沭阳古城墙遗址"
  },
  "SY-L-06": {
    "module": "landmark",
    "name": "内沭河河堤（驳岸）"
  },
  "SY-L-07": {
    "module": "landmark",
    "name": "沭阳县衙旧址"
  },
  "SY-L-08": {
    "module": "landmark",
    "name": "文庙·学宫（大成殿）旧址"
  },
  "SY-L-09": {
    "module": "landmark",
    "name": "怀文书院·考棚"
  },
  "SY-L-10": {
    "module": "landmark",
    "name": "奎星楼"
  },
  "SY-L-11": {
    "module": "landmark",
    "name": "文峰塔"
  },
  "SY-L-12": {
    "module": "landmark",
    "name": "虞姬庙"
  },
  "SY-L-13": {
    "module": "landmark",
    "name": "胡家花园"
  },
  "SY-L-14": {
    "module": "landmark",
    "name": "清真寺"
  },
  "SY-L-15": {
    "module": "landmark",
    "name": "紫阳观"
  },
  "SY-L-16": {
    "module": "landmark",
    "name": "吴印咸故居"
  },
  "SY-L-17": {
    "module": "landmark",
    "name": "袁枚手植紫藤"
  },
  "SY-L-18": {
    "module": "landmark",
    "name": "沭阳闸"
  },
  "SY-L-19": {
    "module": "landmark",
    "name": "新沂河大桥"
  },
  "SY-L-20": {
    "module": "landmark",
    "name": "城内大街"
  },
  "SY-L-21": {
    "module": "landmark",
    "name": "青少年广场塔"
  },
  "SY-L-22": {
    "module": "landmark",
    "name": "沭阳宾馆"
  },
  "SY-L-23": {
    "module": "landmark",
    "name": "沭中大礼堂"
  },
  "SY-L-24": {
    "module": "landmark",
    "name": "原沭阳酒厂"
  },
  "SY-L-25": {
    "module": "landmark",
    "name": "五交化大楼"
  },
  "SY-L-26": {
    "module": "landmark",
    "name": "百货大楼"
  },
  "SY-L-27": {
    "module": "landmark",
    "name": "南湖公园·崇孝园"
  },
  "SY-L-28": {
    "module": "landmark",
    "name": "南偏泓闸（九孔闸）"
  },
  "SY-M-01": {
    "module": "measurement",
    "name": "迎薰门（2019—2020 年复建体）形制与尺寸"
  },
  "SY-M-02": {
    "module": "measurement",
    "name": "老城四门与城墙的坐标自洽性校验"
  },
  "SY-M-03": {
    "module": "measurement",
    "name": "水利地标坐标纠偏记录（v2.5.1）"
  },
  "PS-01": {
    "module": "source",
    "name": "PS-01 · 大事记 p.12"
  },
  "PS-02": {
    "module": "source",
    "name": "PS-02 · 大事记 p.12"
  },
  "PS-03": {
    "module": "source",
    "name": "PS-03 · 大事记 p.12"
  },
  "PS-04": {
    "module": "source",
    "name": "PS-04 · 大事记 p.25"
  },
  "PS-05": {
    "module": "source",
    "name": "PS-05 · 水利 p.304"
  },
  "PS-06": {
    "module": "source",
    "name": "PS-06 · 文化·地方名胜 p.757"
  },
  "PS-07": {
    "module": "source",
    "name": "PS-07 · 城乡建设 p.186"
  },
  "PS-08": {
    "module": "source",
    "name": "PS-08 · 城乡建设 p.192"
  },
  "PS-09": {
    "module": "source",
    "name": "PS-09 · 大事记 p.—"
  },
  "ERR-01": {
    "module": "errata",
    "name": "ERR-01 · 志书与通史建制口径差异"
  },
  "ERR-02": {
    "module": "errata",
    "name": "ERR-02 · 1997版《沭阳县志》内部纪年自相矛盾"
  },
  "ERR-03": {
    "module": "errata",
    "name": "ERR-03 · 1997版《沭阳县志》大事记明显笔误"
  },
  "ERR-04": {
    "module": "errata",
    "name": "ERR-04 · OCR形近字误识与漏字"
  },
  "ERR-05": {
    "module": "errata",
    "name": "ERR-05 · 现代行政区划归属笔误"
  },
  "ERR-06": {
    "module": "errata",
    "name": "ERR-06 · 1997版《沭阳县志》同段人名异写"
  },
  "ERR-07": {
    "module": "errata",
    "name": "ERR-07 · 地望与人名纠偏（胡家花园归新河周圈，纠「塘沟/胡简斋」误传）"
  },
  "ERR-08": {
    "module": "errata",
    "name": "ERR-08 · 度量衡折算与多志传抄差异"
  },
  "ERR-09": {
    "module": "errata",
    "name": "ERR-09 · 同一工程双口径数据"
  },
  "ERR-10": {
    "module": "errata",
    "name": "ERR-10 · 网络流传异说待核"
  },
  "ERR-11": {
    "module": "errata",
    "name": "ERR-11 · 史实与口碑并存"
  },
  "ERR-12": {
    "module": "errata",
    "name": "ERR-12 · 新增数据类型的使用边界"
  },
  "ERR-13": {
    "module": "errata",
    "name": "ERR-13 · 年代性质混淆（追加校注）"
  },
  "ERR-14": {
    "module": "errata",
    "name": "ERR-14 · 坐标方向错误与工程数据缺漏"
  },
  "ERR-15": {
    "module": "errata",
    "name": "ERR-15 · 配图误挂与同名异实"
  }
};
