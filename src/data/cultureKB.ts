/* 自动生成：源自 public/data/shuyang_history_culture_kb.json（v2.1.0），由 scripts/build-culture-kb.ts 生成。
   17 期建制沿革 / 7 位人物 / 14 项遗产 + 4 地理水陆节点 + 4 考据进程节点。
   统一本体：nodeType + 五维 tagAxes + 结构化 edges；建制条目带 modernTownships。
   地图字段（superior/capitalSiteId/color/summary/activeSites/migrationPath）与扁平 tags 为本地兼容映射。 */

export type KbRelation =
  | 'BELONGS_TO_ERA'
  | 'LOCATED_IN_SPACE'
  | 'CONNECTED_BY_ROUTE'
  | 'CAUSED_OR_SHIFTED_BY'
  | 'ASSOCIATED_WITH_PERSON'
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

export interface KbNodeMeta {
  module: 'era' | 'figure' | 'heritage' | 'geo' | 'event';
  name: string;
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
  // v2.1.0 本体与关系
  nodeType: string;
  tagAxes: KbTagAxes;
  edges: KbEdge[];
  modernTownships: string[];
}


export const CULTURE_ERAS: CultureEra[] = [
  {
    "eraId": "SY-01",
    "name": "秦代",
    "yearRange": "公元前221年—公元前207年",
    "startYear": -221,
    "endYear": -207,
    "ancientNames": [],
    "modernLocation": "今沭阳境域（秦未置县）",
    "affiliation": "薛郡 → 郯郡",
    "notes": "西汉武帝时始置厚丘县，属东海郡（县治厚镇），为沭阳建县之始；秦代仅为境域归属，尚未置县。",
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
    "notes": "境域分属多县；景帝封卫缩于建陵、宣帝封鲁孝王子于建陵、成帝封楚孝王子于阴平，境内首立侯国。",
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
    "name": "东汉·三国魏",
    "yearRange": "公元25年—265年",
    "startYear": 25,
    "endYear": 265,
    "ancientNames": [
      "厚丘县",
      "阴平县",
      "建陵县",
      "僮县（东部）",
      "东海国（魏）"
    ],
    "modernLocation": "厚丘（城北）、阴平（县北）",
    "affiliation": "东海郡 / 下邳国 → 东海国（魏）",
    "notes": "县志载东汉废侯国后，置阴平、建陵二县；三国魏黄初年间立东海国，领厚丘、阴平、建陵等十一县，境域跨东海、下邳二郡。",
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
    "notes": "县志载西晋武帝裁阴平县、封鲁芝于阴平为采邑；建制大体沿袭三国魏格局。",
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
    "notes": "北方流民南迁导致侨置州郡极多；梁天监五年（506年）置僮阳郡，东魏武定七年（549年）改僮阳郡为沭阳郡并置怀文县，「沭阳」作为政区名始见于史；南朝陈太建五年（573年）占领沭阳郡。",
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
    "notes": "北周建德七年（578年）改怀文县为沭阳县（因治所位于沭水之北，水北为阳而得名），县名正式定型并沿用至今。",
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
    "notes": "武德初复置厚丘县，武德八年（625年）省入沭阳；总章元年（668年）改属泗州，咸亨五年（674年）复属海州，此后境域长期稳定。",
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
    "notes": "南宋建炎后沦为宋金拉锯战区，政权数度易手；金天德年间定属山东东路海州。",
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
    "notes": "清初沿袭明制属淮安府海州；雍正二年（1724年）海州升为直隶州，沭阳脱离淮安府直属江苏省（旧志作海州府）。",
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
      "泗沭县（边区政权）",
      "东海县（边区政权）",
      "灌云县（边区政权）"
    ],
    "modernLocation": "今沭城街道、潼阳镇一带",
    "affiliation": "江苏省第八行政督察区 / 淮海区 / 盐阜区",
    "notes": "1933年起属江苏省第八行政督察区；战时国共政权并存，中共淮海区、盐阜区先后析置潼阳、泗沭、东海、灌云等县民主政府（1942—1949年间曾析沭阳北部与东海南部置潼阳县）。",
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
    "notes": "1949年属苏北行署区淮阴专区；1953年江苏省恢复建制后属淮阴专区；1983年实行市管县体制，属地级淮阴市；1996年7月19日国务院批准设立地级宿迁市，8月沭阳正式划归。",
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
    "notes": "1996年7月19日经国务院批准设立地级宿迁市，8月沭阳县正式划归宿迁市代管；2011年11月列为江苏省直管县试点；2013年撤沭城镇设沭城、梦溪、南湖、七雄、章集、十字6街道；截至2025年末辖6个街道、23个镇、1个乡及1个国家级经开区。",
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
        "1996年划归宿迁",
        "2011年省直管县试点",
        "2013年六街道",
        "2025年区划"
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
  // v2.1.0 本体与关系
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
    "nativePlace": "浙江钱塘人（至和元年/1054年出任沭阳主簿，为其仕途起点）",
    "keyAchievements": [
      "中国古代最伟大的综合性科学家之一，《梦溪笔谈》作者",
      "24岁初任沭阳主簿时亲自踏勘地势、疏浚沭水河道、修筑防洪堤坝，成功平息水患"
    ],
    "culturalLegacy": "沭阳基层治水实践为其日后在《梦溪笔谈》中记载地形测绘与水利工程积累了第一手经验，当地留有“千年八庙沈括遗存”的治水口碑。",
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
    "culturalLegacy": "中国古代早期抗击西方殖民侵略的民族英雄与火器革新先驱，新河镇留有胡琏墓及家族遗存。",
    "relatedHeritageIds": [
      "SY-C-12"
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
    "nativePlace": "今沭阳县耿圩镇（原北丁集乡）人（原籍安徽盱眙，迁居沭阳）",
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
    "name": "胡简斋及塘沟胡氏先祖",
    "courtesyName": null,
    "era": "清代乾隆至嘉庆年间",
    "birthDeath": "清代中期",
    "category": "士绅造园家 / 藏书家族",
    "nativePlace": "沭阳县塘沟镇人",
    "keyAchievements": [
      "延请江南园林能工巧匠，结合苏北水网特色营造占地数十亩的“胡家花园”",
      "广藏典籍数万卷，邀集徐淮海名士雅集讲学，推动清代地方文风兴盛"
    ],
    "culturalLegacy": "缔造了素有“苏北小苏州”之称的胡家花园，留下苏北平原保存最完好的古典园林孤本。",
    "relatedHeritageIds": [
      "SY-C-08"
    ],
    "tags": [
      "苏北小苏州",
      "耕读传家",
      "古典园林",
      "塘沟镇"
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
  // v2.1.0 本体与关系
  nodeType: string;
  tagAxes: KbTagAxes;
  edges: KbEdge[];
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
    "title": "胡家花园（胡家大院）",
    "category": "古建筑 / 传统园林（省级文物保护单位）",
    "heritageLevel": "省级文物保护单位",
    "originPeriod": "清代乾隆至嘉庆年间",
    "coreArea": "沭阳县塘沟镇",
    "description": "清代沭阳望族胡氏营建的私家古典园林，融江南园林精巧与苏北水乡疏朗于一体，素有“苏北小苏州”之称，集假山、水榭、藏书楼与百年古紫藤于一园。",
    "representativeWorks": [
      "假山水榭建筑群",
      "百年古紫藤与名木古树",
      "清代藏书楼与回廊"
    ],
    "relatedFigureIds": [
      "SY-P-07"
    ],
    "tags": [
      "古典园林",
      "文物保护单位",
      "苏北小苏州",
      "塘沟镇"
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
      }
    ]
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
      }
    ]
  },
  {
    "id": "SY-C-10",
    "originEraId": "SY-09",
    "title": "千年八庙与沈括治水遗存",
    "category": "古代水利史迹",
    "heritageLevel": "地方重要历史文化遗存",
    "originPeriod": "北宋至和元年（1054年）",
    "coreArea": "沭阳县章集街道八庙街及老沭河沿岸",
    "description": "见证北宋科学家沈括出任沭阳主簿期间疏浚沭水、修筑防洪堤坝的历史地标，千年以来承载着当地百姓纪念先贤治水的民俗记忆。",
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
    "heritageLevel": "县级文物保护单位 / 古树名木保护对象",
    "originPeriod": "清代乾隆年间（1742—1744）",
    "coreArea": "沭城街道（原旧县衙遗址）",
    "description": "清代文学家袁枚任沭阳知县时亲手栽植于县衙内的古紫藤，历经近三百年依然苍劲茂盛，是《重到沭阳图记》官民深情的活文物见证。",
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
      }
    ]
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
      }
    ]
  },
  {
    "id": "SY-C-14",
    "originEraId": "SY-01",
    "title": "厚丘/阴平秦汉故城与古硕项湖地理遗存",
    "category": "古遗址与历史地理遗迹",
    "heritageLevel": "县级文物保护单位",
    "originPeriod": "秦汉至宋元",
    "coreArea": "沭城北郊、潼阳镇（原阴平乡）、桑墟镇（原茆圩乡厚邱村）、青伊湖镇",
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
  }
];


/** 地理与水陆节点：水系群 / 河网 / 城池街巷 / 驿道商道 */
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
    "summary": "围绕《春秋》《左传》所载“中城”故址，历代考据存在“曲阜说”（鲁国腹地）与“沭阳说”（结合《水经注》及方志考证认为涉古代沭水/厚丘建陵一带）两种观点，需双侧客观呈现。",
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
    "title": "沭阳书院文脉与崇山、厚丘书院",
    "kind": "古代教育与文化传承脉络",
    "summary": "在官方文庙（学宫）之外，清代崇山书院与晚清由吴棠捐资扩建的厚丘书院支撑起地方讲学与科举文脉。",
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
      }
    ]
  }
];

/** 关系边 target 反查表：id → { module, name } */
export const KB_NODE_INDEX: Record<string, KbNodeMeta> = {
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
    "name": "东汉·三国魏"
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
    "name": "胡简斋及塘沟胡氏先祖"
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
    "name": "胡家花园（胡家大院）"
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
    "name": "沭阳书院文脉与崇山、厚丘书院"
  }
};
