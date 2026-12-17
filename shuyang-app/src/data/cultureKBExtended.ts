/* 自动生成：源自 public/data/shuyang_history_culture_kb.json（v2.5.1），由 scripts/build-culture-kb.ts 生成。
   独立拆包：仅由懒加载页签（GazetteerView）及沙盘可选地标图层按需引入，避免拖慢首屏加载。 */
import type { CultureMediaBundle, KbEdge, KbTagAxes } from './cultureKB';

export interface CultureLandmarkGeo {
  crs: string;
  wgs84: [number, number];
  gcj02: [number, number];
  positionalUncertaintyM: number;
  accuracyGrade: string;
  method: string;
  verification: string;
}

export interface CultureLandmark {
  id: string;
  nodeType: string;
  name: string;
  aliases: string[];
  category: string;
  existenceStatus: string;
  heritageLevel: string;
  locationText: string;
  geo: CultureLandmarkGeo;
  linkedKbNodes: string[];
  summary: string;
  geoUsageNote: string;
  media: CultureMediaBundle;
  tagAxes: KbTagAxes;
  edges: KbEdge[];
}

export interface CultureMeasurementCheck {
  item: string;
  value: string;
  reference: string;
  verdict: string;
}

export interface CultureMeasurementCorrection {
  target: string;
  old_wgs84: [number, number];
  new_wgs84: [number, number];
  displacement_km: number;
  cause: string;
  new_accuracy_m: number;
}

export interface CultureMeasurement {
  id: string;
  nodeType: string;
  subject: string;
  scope: string;
  recordedAt: string;
  method: string;
  dualHeightCaliber?: Record<string, string | number>;
  designValues?: Record<string, unknown>;
  elevationsFromElevationDrawingM?: Record<string, unknown>;
  estimatedValues?: Record<string, unknown>;
  structureRead?: string | Record<string, unknown>;
  constructionFacts?: Record<string, unknown>;
  checks?: CultureMeasurementCheck[];
  corrections?: CultureMeasurementCorrection[];
  conclusion?: string;
  blockedBy?: string;
  sources?: Array<string | Record<string, unknown>>;
  assets?: {
    elevation_svg?: string;
    elevation_png?: string;
    photo_gallery?: string;
    photo_count?: number;
    elevationSvgUrl?: string;
    elevationPngUrl?: string;
    photoGalleryUrl?: string;
  };
  usageNote?: string;
  tagAxes: KbTagAxes;
  edges: KbEdge[];
}

export interface CulturePrimarySource {
  id: string;
  source: string;
  volume: string;
  printedPage: string;
  ocrPage: number | null;
  quote: string;
  usedFor: string[];
  note: string;
}

export interface CultureErrata {
  errataId: string;
  targetNode: string;
  category: string;
  issue: string;
  correction: string;
}

export interface CultureCityWall {
  id: string;
  nodeType: string;
  subject: string;
  verificationStatus: string;
  citationRecommendation: string;
  notesForUse: string[];
  primaryQuotation: Record<string, unknown> | null;
  supplementaryQuotation: Record<string, unknown> | null;
  structuredData: Record<string, any>;
  chronology: Array<{ date: string; event: string; source_id?: string; significance?: string; [key: string]: unknown }>;
  textualCriticism: Array<Record<string, unknown>>;
  annals1997CrossReference: Record<string, unknown> | null;
  modernReconstruction: { landmark_id: string; measurement_id: string; note: string } | null;
  geoCaveat: string;
  tagAxes: KbTagAxes;
  edges: KbEdge[];
}

export const KB_USAGE_RULES: string[] = [
  "坐标：必须带 positional_uncertainty_m 与 method，声明「未实测」；禁止作导航、边界、考古布方依据（ERR-12）。",
  "配图：为公开网络配图，版权归原作者；仅作形制比例参考，不得断言「照片即历史原貌」。复建体照片不等于明清原构。",
  "尺寸：SY-M-01 为 2019 年复建体数据，不可反推明代原门；原门尺度见 CITY-WALL-SHIP-CITY 双口径（ERR-08）。",
  "新增当代条目（SY-C-24/26/27）为「历史建筑」认定，不等于文物保护单位，勿混称。",
  "水利地标 POI 坐标（SY-L-18/19/28）精度高于文献推定点，但仍非实测；引用须注明地图 POI 来源（ERR-14/15）。",
  "1997版县志原文摘录见 primary_source_excerpts，带 OCR 页码与书页码；OCR 误字（述阳/述河）按正字引用并保留注记。"
];

export const CULTURE_CITY_WALL: CultureCityWall = {
  "id": "CITY-WALL-SHIP-CITY",
  "nodeType": "GeoFeatureCluster",
  "subject": "沭阳县城（别称：船城）",
  "verificationStatus": "已多源核对；一手文献为清代官修《古今图书集成》，康熙《沭阳县志》原刻本未直接调阅",
  "citationRecommendation": "《钦定古今图书集成·方舆汇编·职方典》卷七四三《淮安府部·沭阳县城池》，据维基文库影印本（清康熙雍正间刻本）Volume 120 第27—28页；原史料出自康熙《沭阳县志》卷一「建置·城池」（张奇抱修、胡简敬纂，康熙十三年刻本）。",
  "notesForUse": [
    "乾隆朝以后沿革数据均来自今人转述，正式著述前应核乾隆《沭阳县志》或民国《重修沭阳县志》原文。",
    "「船城」诗句、徐可达工料数字、乾隆工程银两等，均属二手转引，宜标注「据今人转引」。",
    "康熙《沭阳县志》原刻本为稀见文献，本次未能直接调阅卷一城池篇影印原文；若需逐字引文，建议查阅国家图书馆或地方志影印丛书。",
    "维基文库影印页标注「此页尚未校对」，引用的繁体文字据影印转录，正式出版前建议再核原刻本图像。"
  ],
  "primaryQuotation": {
    "source_id": "S1",
    "source_volume": "职方典卷743·淮安府部·沭阳县城池",
    "script": "繁体（据影印转录）",
    "text_page_27": "沭陽縣城池，舊無城池。明正德六年，流賊犯境。七年，知縣易瓚築土城，週圍八百九十四丈四尺，高二丈二尺，三門外壕深一丈九尺。九年，知府薛𨭉具甎甓包城，上請未修。嘉靖年，河決，衝東城，沒戴家巷并東門橋。隆慶五年，決東子城、小南門一帶，半湮於河。因北徙，勢卑隘，內逼外削。萬曆二年決，并李巷城西角，半湮，二十年。",
    "text_page_28": "知縣徐可達議以甎修。四十四年，知縣杜從心修葺堅固，周八百四十丈，高十七尺，三城樓五，窩鋪一，敵臺一千七百九十七垛。建東西兩城房。正東門曰「承暉門」，正西門曰「宣義門」，正南門曰「迎薰門。」沿東數十步，小南門曰「聚奎門」，以如船形，故無北門。崇禎十五年，知縣劉士璟加高垛，四圍鑿池。皇清康熙七年六月十七日，地大震，崩塌城南一帶，四圍垛俱墜。十三年，知縣張奇抱修復加垛如制。",
    "critical_reading_note": "影印转录的标点「三城樓五，窩鋪一，敵臺一千七百九十七垛」当读作「三城楼、五窝铺、一敌台、一千七百九十七垛」。"
  },
  "supplementaryQuotation": {
    "source_id": "S9",
    "work": "民国《重修沭阳县志》卷一",
    "text": "沭阳城正东门曰承晖，正西门曰宣义，正南门曰迎薰，沿东数十步小南门曰聚奎。形式如船，故无北门。",
    "note": "该文字由S9及微信公众号文章引述，民国志原刻本未直接调阅。"
  },
  "structuredData": {
    "soil_wall": {
      "event": "知县易瓒筑土城",
      "date": "明正德七年（1512）",
      "perimeter_zhang": 894,
      "perimeter_chi": 4,
      "perimeter_meters_approx": 2981,
      "height_zhang": 2,
      "height_chi": 2,
      "height_meters_approx": 7.3,
      "gates_count": 3,
      "moat_depth_zhang": 1,
      "moat_depth_chi": 9,
      "moat_note": "三门，外壕深一丈九尺",
      "source_id": "S1"
    },
    "planned_brick_wall": {
      "event": "知县徐可达议以砖修（未竟）",
      "date": "明万历二十年（1592）",
      "perimeter_zhang": 855,
      "perimeter_meters_approx": 2850,
      "height_zhang": 2,
      "bricks_per_zhang": 3600,
      "lime_dan_per_zhang": 10,
      "total_bricks": 2203000,
      "total_lime_dan": 8550,
      "fuel": "马厂地蒯草烧砖",
      "outcome": "工未半，大河决口，停工",
      "source_id": "S5,S6,S7",
      "note": "详细工料数字不见于S1转录，为今人据县志转述。"
    },
    "brick_wall_ship_city": {
      "event": "知县杜从心修葺坚固，砖城建成（船城）",
      "date": "明万历四十四年（1616）",
      "perimeter_zhang": 840,
      "perimeter_meters_approx": 2800,
      "height_chi": 17,
      "height_zhang_chi": "1丈7尺",
      "height_meters_approx": 5.7,
      "towers": 3,
      "guard_sheds_wo_pu": 5,
      "enemy_platforms_di_tai": 1,
      "crenellations_duo": 1797,
      "east_west_guard_rooms": 2,
      "shape": "船形",
      "north_gate": false,
      "north_gate_reason": "北为船底，开门则漏水（风水之说）",
      "nickname": "船城",
      "source_id": "S1",
      "disputed_year": {
        "alternative": "万历二十四年（1596）",
        "proposer": "夏炳文（S6）",
        "claim": "县志「四十四年」应为「二十四年」笔误",
        "assessment": "S1、S3、S4、S5、S7均作「四十四年」，缺乏版本依据，宜从四十四年。",
        "addendum_v251": {
          "conclusion": "1596 说可解释为「莅任年」与「建城年」的混淆，而非「四十四年」笔误。",
          "evidence": "1997版《沭阳县志》大事记（书页12）：「万历二十四年（1596）杜从心莅任……万历四十四年（1616）知县杜从心建砖城，设东、南、西三正门，外设小南门，城为船形。」",
          "source_excerpt": "PS-02 / PS-03",
          "note": "本条为追加校注，原文 disputed_year 字段保持不动（只增不改）。"
        }
      }
    },
    "qianlong_rebuild": {
      "event": "知县钱汝恭申请、倪学洙等督办重修",
      "date": "申请乾隆二十六年（1761），开工乾隆三十一年（1766）",
      "perimeter_zhang": 950,
      "perimeter_chi": 7,
      "perimeter_meters_approx": 3170,
      "height_zhang": 2,
      "gate_platforms": 4,
      "gate_towers": 4,
      "gates_per_tower": 3,
      "cannon_emplacements": 1,
      "gate_guard_rooms": 4,
      "inner_earth_ramp_tonew": "土牛",
      "stone_revetment_zhang": 160,
      "stone_revetment_meters_approx": 530,
      "expenditure_taels": 73078,
      "expenditure_note": "七万三千七十八两有奇",
      "shape_unchanged": true,
      "source_id": "S5,S6,S9",
      "note": "乾隆朝数据不见于S1（成书早于乾隆），为今人据后志转述，宜核乾隆志/民国志原文。"
    },
    "gates": [
      {
        "name": "承晖门",
        "direction": "正东",
        "meaning": "迎接晨光（迎日）",
        "source_id": "S1",
        "later_fate": "1923年吴印咸摄影《晓市》拍摄于此；今仅存地名"
      },
      {
        "name": "宣义门",
        "direction": "正西",
        "meaning": "宣扬礼义；西方属金，应「金汤永固」",
        "source_id": "S1",
        "later_fate": "光绪二十八年（1902）重建门楼，用钱一千一百五十七千六百八十七文"
      },
      {
        "name": "迎薰门",
        "direction": "正南",
        "meaning": "薰风自南至（迎纳和薰之风）",
        "source_id": "S1",
        "later_fate": "光绪二十九年（1903）因门楼将倾拆除；2019年于城内大街与北京北路交叉口复建"
      },
      {
        "name": "聚奎门",
        "direction": "小南门（沿东数十步）",
        "meaning": "奎为星宿，主文运，魁星聚集",
        "source_id": "S1",
        "later_fate": "光绪十八年（1892）门楼被风雨吹塌，后未重建"
      },
      {
        "name": "北门",
        "direction": "正北",
        "exists": false,
        "reason": "以如船形，故无北门；北为船底，开门漏水",
        "source_id": "S1"
      }
    ],
    "poem": {
      "text": "而今连堡三门外，一路围墙似航船",
      "attributed_to": "杜从心（明万历间沭阳知县）",
      "source_id": "S6,S7",
      "note": "今人多处转引，未检出原始出处（疑出康熙志《艺文》或杜氏别集），引用时宜注明「据今人转引」。"
    }
  },
  "chronology": [
    {
      "date": "北周建德七年（578）",
      "event": "改怀文县为沭阳县，因治所位于沭河北岸得名"
    },
    {
      "date": "明正德六年（1511）",
      "event": "流贼犯境，民无所守，县旧无城池",
      "source_id": "S1,S8"
    },
    {
      "date": "明正德七年（1512）",
      "event": "知县易瓒筑土城，周894丈4尺，高2丈2尺，三门，外壕深一丈九尺",
      "source_id": "S1"
    },
    {
      "date": "明正德九年（1514）",
      "event": "淮安知府薛𨭉具砖甓包城，上请未修",
      "source_id": "S1"
    },
    {
      "date": "明嘉靖年间",
      "event": "河决，冲东城，没戴家巷并东門橋",
      "source_id": "S1"
    },
    {
      "date": "明隆庆五年（1571）",
      "event": "河决，东子城、小南门一带半湮于河；因北徙，势卑隘，内逼外削",
      "source_id": "S1"
    },
    {
      "date": "明万历二年（1574）",
      "event": "河决，李巷城西角半湮",
      "source_id": "S1"
    },
    {
      "date": "明万历二十年（1592）",
      "event": "知县徐可达议以砖修，丈量规划，工未半因河决停工",
      "source_id": "S1,S5"
    },
    {
      "date": "明万历四十四年（1616）",
      "event": "知县杜从心建成砖城，周840丈、高17尺、1797垛，形如船，无北门，称「船城」",
      "source_id": "S1",
      "significance": "船城形成的关键节点"
    },
    {
      "date": "明崇祯十五年（1642）",
      "event": "知县刘士璟加高城垛，四围凿池",
      "source_id": "S1"
    },
    {
      "date": "明崇祯十七年（1644）",
      "event": "知县石炜然建敌楼四座",
      "source_id": "S5,S6"
    },
    {
      "date": "清康熙七年六月十七日（1668-07-25）",
      "event": "郯城8.5级大地震，地大震，崩塌城南一带，四围垛俱墜",
      "source_id": "S1"
    },
    {
      "date": "清康熙十三年（1674）",
      "event": "知县张奇抱修复加垛如制；同年康熙《沭阳县志》成书",
      "source_id": "S1,S2"
    },
    {
      "date": "清乾隆二十六年（1761）",
      "event": "知县钱汝恭申请重修",
      "source_id": "S5,S6"
    },
    {
      "date": "清乾隆三十一年（1766）",
      "event": "重修，周950丈7尺、高2丈，池仍保持船形；耗银73078两有奇",
      "source_id": "S5,S6,S9"
    },
    {
      "date": "清同治初年",
      "event": "修西北城墙一段，记载散佚不全",
      "source_id": "S5,S6"
    },
    {
      "date": "清光绪十八年（1892）",
      "event": "风雨大作，聚奎门门楼倒塌",
      "source_id": "S5,S6"
    },
    {
      "date": "清光绪二十一年（1895）",
      "event": "知县龙璋修筑城垣",
      "source_id": "S5,S6"
    },
    {
      "date": "清光绪二十八年（1902）",
      "event": "知县高振声委邑绅募捐重建承晖、宣义门楼；聚奎门楼未复",
      "source_id": "S5,S6"
    },
    {
      "date": "清光绪二十九年（1903）",
      "event": "知县叶元鋆因迎薰门楼将倾，与绅士商议拆除",
      "source_id": "S5,S6,S9"
    },
    {
      "date": "1938年11月",
      "event": "抗战焦土政策，县长夏鼎文奉令拆城墙，城砖归己",
      "source_id": "S5,S6"
    },
    {
      "date": "1939年",
      "event": "日军占沭阳，拆城砖修碉堡工事",
      "source_id": "S5,S6,S7"
    },
    {
      "date": "1958年",
      "event": "拆除剩余城墙，修建道路，古城墙基本消失",
      "source_id": "S5,S6"
    },
    {
      "date": "1987年",
      "event": "疏浚沭河发现古城墙遗迹，存道光十八年（1838）王梦龄监修碑记；县政府作保护性修补",
      "source_id": "S6"
    },
    {
      "date": "2018—2019年",
      "event": "启动古城墙遗址保护与城门复建；2019年迎薰门在城内大街与北京北路交叉口建成",
      "source_id": "S5,S7"
    }
  ],
  "textualCriticism": [
    {
      "id": "TC1",
      "item": "土城高度断句",
      "erroneous": "高二丈二尺三（见S4）",
      "corrected": "高二丈二尺，三门，外壕深一丈九尺（据S1）",
      "explanation": "S4将「三门」的「三」误连上前句作「二尺三」。S7已正确读作「高二丈二尺，三面挖了城壕，深一丈九尺」。"
    },
    {
      "id": "TC2",
      "item": "南门名称",
      "erroneous": "近薰门（见S9）",
      "corrected": "迎薰门（据S1原文「正南門曰迎薰門」）",
      "explanation": "「近」为「迎」之误字。"
    },
    {
      "id": "TC3",
      "item": "城楼与窝铺数量",
      "erroneous": "五个城楼，一个窝铺（见S6）",
      "corrected": "三城楼、五窝铺、一敌台、1797垛（据S1）",
      "explanation": "S6将「三城楼五窝铺」误读为「五城楼一窝铺」。"
    },
    {
      "id": "TC4",
      "item": "砖城建成纪年",
      "erroneous": "万历二十四年（1596，见S6笔误说）",
      "corrected": "万历四十四年（1616，据S1、S3、S4、S5、S7）",
      "explanation": "「笔误说」缺乏版本依据，宜从四十四年。"
    },
    {
      "id": "TC5",
      "item": "船城诗句出处",
      "status": "未确证",
      "explanation": "「而今连堡三门外，一路围墙似航船」为今人多处转引（S6、S7），未检出原始文献出处。"
    },
    {
      "id": "TC6",
      "item": "土城壕深",
      "divergence": "S1作「外壕深一丈九尺」；S8引正德《淮安府志》卷五作「池深一丈」",
      "explanation": "两书记述不同，可能是不同时期或不同测量口径，引用时宜并列注明。"
    }
  ],
  "annals1997CrossReference": {
    "source": "1997版《沭阳县志》第五篇《城乡建设·第二章 县城建设·第一节 城池》（第219页）及第一篇《治所简介·第二节 沐城》（第135页）",
    "recorded_dimensions": {
      "soil_wall_1512": "周长2981.3米，高7.6米",
      "brick_wall_1616": "周长2520米，高5.1米，城楼5座，窝铺1处，城垛1797个，东、西城房各1个，四门：正东承晖门、正西宣义门、正南迎薰门、小南门聚奎门，船形无北门",
      "qianlong_rebuild_1766": "周长2852.1米，高6米，城台、城楼各4座，城楼设炮3门，军房4所，城内筑土牛城，南城墙濒河，花资7578两银"
    },
    "note": "1997版县志已折算为米制，其中万历砖城周长2520米、高5.1米及城楼/窝铺数字、乾隆银两7578两与《古今图书集成》/二手转述（2800米、5.7米、三城楼五窝铺、73078两）存在计量折算与传抄差异，保留双口径对照供严谨考据。"
  },
  "modernReconstruction": {
    "landmark_id": "SY-L-01",
    "measurement_id": "SY-M-01",
    "note": "2019 年复建迎薰门为当代仿古建筑，尺寸与明清原门无对应关系，仅可作风貌参照。"
  },
  "geoCaveat": "四门与城墙遗址坐标见 landmark_geodata（SY-L-01—SY-L-05），均为文献推定值，误差 250—700 m，详见 SY-M-02 校验记录。",
  "tagAxes": {
    "era_tag": [
      "明代",
      "清代",
      "民国时期",
      "当代（1949至今）"
    ],
    "space_tag": [
      "古船城与城区",
      "沭城街道"
    ],
    "theme_tag": [
      "船形城郭",
      "政区建制",
      "南北官驿",
      "东西商道"
    ],
    "evidence_tag": [
      "志书明确记载",
      "学界存在争议",
      "地貌/古迹已变迁"
    ],
    "lens_tag": [
      "考据深潜",
      "空间寻访",
      "乡土归心",
      "风物初识"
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
      "target": "SY-C-13"
    },
    {
      "relation": "GEO_LOCATED_AT",
      "target": "SY-L-01"
    },
    {
      "relation": "GEO_LOCATED_AT",
      "target": "SY-L-02"
    },
    {
      "relation": "GEO_LOCATED_AT",
      "target": "SY-L-03"
    },
    {
      "relation": "GEO_LOCATED_AT",
      "target": "SY-L-04"
    },
    {
      "relation": "GEO_LOCATED_AT",
      "target": "SY-L-05"
    },
    {
      "relation": "HAS_MEASUREMENT",
      "target": "SY-M-01"
    }
  ]
};

export const CULTURE_LANDMARKS: CultureLandmark[] = [
  {
    "id": "SY-L-01",
    "nodeType": "LandmarkGeoNode",
    "name": "迎薰门",
    "aliases": [
      "迎熏门",
      "正南门",
      "南城门",
      "近薰门"
    ],
    "category": "城门城垣",
    "existenceStatus": "复建（2019 立项，2020-03 开工、2020-12 竣工开放）",
    "heritageLevel": "市级文物保护单位（城墙遗址范围）",
    "locationText": "沭城街道，北京路与城内大街交叉口，横跨北京路，西临内沭河",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.7695,
        34.1076
      ],
      "gcj02": [
        118.774915,
        34.106277
      ],
      "positionalUncertaintyM": 250,
      "accuracyGrade": "A（<300m）",
      "method": "按公开报道「横跨北京路、位于内沭河南岸」落点；未做现场 GNSS 实测",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "CITY-WALL-SHIP-CITY",
      "SY-G-03"
    ],
    "summary": "沭阳古船城正南门。明正德七年（1512）筑土城时有门；万历四十四年（1616）知县杜从心改筑砖城，门楼踵事增华。清光绪二十九年（1903）因门楼将倾拆去，1938 年后城墙陆续拆毁，仅存地名与残垣。2019 年按古县志形制复建，现为迎薰门遗址公园主体，三拱四车道，总高 21.05 m（设计公示口径）。",
    "geoUsageNote": "本点位为文献落点，误差量级 250 m；复建门横跨北京路，实际门洞轴线与旧城南墙基线并不完全重合，历史地理分析应以 CITY-WALL-SHIP-CITY 的年表为据，勿以复建位置反推古城南墙精确走向。",
    "media": {
      "count": 34,
      "dir": "media/迎薰门/",
      "rights": "公开网络配图，版权归原作者/发布机构；仅作形制与比例参考，商用须另行授权",
      "items": [
        {
          "file": "media/迎薰门/正面实景/A01_正面全景_1707x1280.jpg",
          "url": "/kb-media/media/迎薰门/正面实景/A01_正面全景_1707x1280.jpg",
          "role": "主参考：正面比例、三拱、瓦顶、脊饰",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "https://mbd.baidu.com/newspage/data/dtlandingwise?nid=dt_5094958917730958057&amp;sourceFrom=homepage",
          "originalUrl": "https://b0.bdstatic.com/ugc/rJOCaFTTSLZQfesitfxDBge8773dc3a6047ca5a0e34090dd26a023.jpg@h_1280"
        },
        {
          "file": "media/迎薰门/正面实景/A02_正面近景_傍晚_1080x791.jpg",
          "url": "/kb-media/media/迎薰门/正面实景/A02_正面近景_傍晚_1080x791.jpg",
          "role": "正面细节：拱券贴面、条石基座、木构",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "",
          "originalUrl": ""
        },
        {
          "file": "media/迎薰门/正面实景/A03_正面_带垛口_1080x807.jpg",
          "url": "/kb-media/media/迎薰门/正面实景/A03_正面_带垛口_1080x807.jpg",
          "role": "最终形态：女儿墙垛口、两侧城墙",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "https://www.163.com/dy/article/FUA04DAM0534B3WM.html",
          "originalUrl": "https://dingyue.ws.126.net/2020/1220/5beeca7fj00qlmjai002yc000u000mfm.jpg"
        },
        {
          "file": "media/迎薰门/正面实景/A04_正面宽幅_670x332.jpg",
          "url": "/kb-media/media/迎薰门/正面实景/A04_正面宽幅_670x332.jpg",
          "role": "正面宽幅，观察整体轮廓",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "http://www.sohu.com/a/347746599_238499",
          "originalUrl": "https://5b0988e595225.cdn.sohucs.com/images/20191018/6b1ca29c0b764bcab7c6bcaaf788c208.jpeg"
        },
        {
          "file": "media/迎薰门/正面实景/A05_正面远景_600x336.jpg",
          "url": "/kb-media/media/迎薰门/正面实景/A05_正面远景_600x336.jpg",
          "role": "远观整体比例",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "https://baijiahao.baidu.com/s?id=1618998292222728043",
          "originalUrl": "https://f10.baidu.com/it/u=2328970713,1579686514&fm=173&app=49&f=JPEG?w=600&h=336&s=B90664D95E013D55143081110300909B&access=215967316"
        },
        {
          "file": "media/迎薰门/正面实景/A06_正面宽幅2_670x289.jpg",
          "url": "/kb-media/media/迎薰门/正面实景/A06_正面宽幅2_670x289.jpg",
          "role": "正面宽幅，光线均匀",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "https://www.163.com/dy/article/FUA04DAM0534B3WM.html",
          "originalUrl": "https://dingyue.ws.126.net/2020/1220/84dc1bacj00qlmjai000pc000im0081m.jpg"
        },
        {
          "file": "media/迎薰门/正面实景/A07_正面黄昏_640x469.jpg",
          "url": "/kb-media/media/迎薰门/正面实景/A07_正面黄昏_640x469.jpg",
          "role": "黄昏光线与材质色调",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "http://baijiahao.baidu.com/s?id=1686575827182816455&amp;wfr=spider&amp;for=pc",
          "originalUrl": "https://pics4.baidu.com/feed/b999a9014c086e062a05f9e2339fbff30bd1cb0d.jpeg&s=17945F85485302C001951D14030080E0"
        },
        {
          "file": "media/迎薰门/正面实景/A08_正面雾景_1000x750.jpg",
          "url": "/kb-media/media/迎薰门/正面实景/A08_正面雾景_1000x750.jpg",
          "role": "雾天氛围参考",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "http://new.qq.com/omn/20201215/20201215a0b0ld00.html",
          "originalUrl": "https://inews.gtimg.com/newsapp_bt/0/12913024449/1000"
        },
        {
          "file": "media/迎薰门/正面实景/A09_正面晴天_1080x737.jpg",
          "url": "/kb-media/media/迎薰门/正面实景/A09_正面晴天_1080x737.jpg",
          "role": "晴天正面",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "http://www.sohu.com/a/440452902_668341",
          "originalUrl": "https://p5.itc.cn/q_70/images03/20201225/04b906ee415c4d53ac12f317544aecb8.jpeg"
        },
        {
          "file": "media/迎薰门/正面实景/A10_正面近景_640x478.jpg",
          "url": "/kb-media/media/迎薰门/正面实景/A10_正面近景_640x478.jpg",
          "role": "近景砖墙细节",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "http://baijiahao.baidu.com/s?id=1686575827182816455&amp;wfr=spider&amp;for=pc",
          "originalUrl": "https://pics1.baidu.com/feed/d52a2834349b033b9b9468962559f2d4d439bdf9.jpeg&s=56D65685D872CECE589FA89103004089"
        },
        {
          "file": "media/迎薰门/正面实景/A11_正面道路视角_600x357.jpg",
          "url": "/kb-media/media/迎薰门/正面实景/A11_正面道路视角_600x357.jpg",
          "role": "道路透视参考",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "https://baijiahao.baidu.com/s?id=1618998292222728043",
          "originalUrl": "https://ss0.baidu.com/6ONWsjip0QIZ8tyhnq/it/u=2328970713,1579686514&fm=173&app=49&f=JPEG?w=600&h=336&s=B90664D95E013D55143081110300909B"
        },
        {
          "file": "media/迎薰门/正面实景/A13_雪景正面_1080x770.jpg",
          "url": "/kb-media/media/迎薰门/正面实景/A13_雪景正面_1080x770.jpg",
          "role": "雪景氛围",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "https://www.163.com/dy/article/FV3PMSI40545AUU1.html",
          "originalUrl": "https://dingyue.ws.126.net/2020/1230/b7b5a31bj00qm52y60028d200u000leg00it00de.jpg"
        },
        {
          "file": "media/迎薰门/正面实景/A14_正面广场活动_999x606.jpg",
          "url": "/kb-media/media/迎薰门/正面实景/A14_正面广场活动_999x606.jpg",
          "role": "广场尺度参照",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "https://www.suxinwen.cn/wap/news/2275657",
          "originalUrl": "https://upload.suxinwen.cn/images/321300/202209/news/6d8ecdf356c86e96d70cc5709cef1dc3cc4c48c7.jpeg"
        },
        {
          "file": "media/迎薰门/正面实景/A15_侧面广场活动_999x691.jpg",
          "url": "/kb-media/media/迎薰门/正面实景/A15_侧面广场活动_999x691.jpg",
          "role": "侧面与广场尺度参照",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "https://www.suxinwen.cn/wap/news/2275657",
          "originalUrl": "https://upload.suxinwen.cn/images/321300/202209/news/37bd807399bb10f79f0852028e9e29dd3882ed3e.jpeg"
        },
        {
          "file": "media/迎薰门/侧面与航拍/B01_侧后方城墙马道_1080x755.jpg",
          "url": "/kb-media/media/迎薰门/侧面与航拍/B01_侧后方城墙马道_1080x755.jpg",
          "role": "关键：侧立面、马道、城墙连接",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "http://www.sohu.com/a/440666194_650620",
          "originalUrl": "https://p2.itc.cn/q_70/images03/20201226/62f8c87270f14177825b03282f1bc864.jpeg"
        },
        {
          "file": "media/迎薰门/侧面与航拍/B02_侧后方带树木_600x450.jpg",
          "url": "/kb-media/media/迎薰门/侧面与航拍/B02_侧后方带树木_600x450.jpg",
          "role": "侧面轮廓",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "http://jsnews.jschina.com.cn/sq/a/202311/t20231117_3319902.shtml",
          "originalUrl": "https://jsnews.jschina.com.cn/sq/a/202311/W020231117633340072523.jpg"
        },
        {
          "file": "media/迎薰门/侧面与航拍/B03_侧面全景_1080x755.jpg",
          "url": "/kb-media/media/迎薰门/侧面与航拍/B03_侧面全景_1080x755.jpg",
          "role": "侧面与树木",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "http://www.163.com/dy/article/I4N6E08F0545AUU1.html",
          "originalUrl": "https://dingyue.ws.126.net/2020/1224/5a8ddb75j00qltscl005gd200u000kzg00it00d5.jpg"
        },
        {
          "file": "media/迎薰门/侧面与航拍/B04_航拍城楼城墙_600x337.jpg",
          "url": "/kb-media/media/迎薰门/侧面与航拍/B04_航拍城楼城墙_600x337.jpg",
          "role": "关键：屋顶俯视、城墙走向",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "http://jsnews.jschina.com.cn/sq/a/202311/t20231117_3319902.shtml",
          "originalUrl": "https://jsnews.jschina.com.cn/sq/a/202311/W020231117633340492803.jpg"
        },
        {
          "file": "media/迎薰门/侧面与航拍/B05_航拍整体与河道_1080x731.jpg",
          "url": "/kb-media/media/迎薰门/侧面与航拍/B05_航拍整体与河道_1080x731.jpg",
          "role": "关键：整体布局、水面、桥",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "http://dy.163.com/article/FUA04DAM0534B3WM.html",
          "originalUrl": "https://ss2.meipian.me/grab/user/34012784/d66055359a0d5334f0fce54fce7032d6"
        },
        {
          "file": "media/迎薰门/图纸与规划/C01_正立面图_带标高_681x371.jpg",
          "url": "/kb-media/media/迎薰门/图纸与规划/C01_正立面图_带标高_681x371.jpg",
          "role": "核心：官方立面图与标高",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "http://www.sohu.com/a/347746599_238499",
          "originalUrl": "https://5b0988e595225.cdn.sohucs.com/images/20191018/0c5df1f26d1841d4b4a62f51ac248e44.jpeg"
        },
        {
          "file": "media/迎薰门/图纸与规划/C02_正立面效果图_600x370.jpg",
          "url": "/kb-media/media/迎薰门/图纸与规划/C02_正立面效果图_600x370.jpg",
          "role": "立面线稿",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "https://baijiahao.baidu.com/s?id=1618998292222728043",
          "originalUrl": "https://ss1.baidu.com/6ONXsjip0QIZ8tyhnq/it/u=3912086485,1056542114&fm=173&app=49&f=JPEG?w=600&h=370&s=7D283073911A61C81C7511DE0100C0B3"
        },
        {
          "file": "media/迎薰门/图纸与规划/C03_正立面施工图_640x423.jpg",
          "url": "/kb-media/media/迎薰门/图纸与规划/C03_正立面施工图_640x423.jpg",
          "role": "施工图版本",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "http://m.sohu.com/a/279601127_238499",
          "originalUrl": "https://5b0988e595225.cdn.sohucs.com/q_70,c_zoom,w_640/images/20181204/eee3c431b0944bbe9240b9855f3d7cdb.jpeg"
        },
        {
          "file": "media/迎薰门/图纸与规划/C04_总平面图_600x423.jpg",
          "url": "/kb-media/media/迎薰门/图纸与规划/C04_总平面图_600x423.jpg",
          "role": "城门与道路、水系关系",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "https://baijiahao.baidu.com/s?id=1618998292222728043",
          "originalUrl": "https://ss0.baidu.com/6ONWsjip0QIZ8tyhnq/it/u=1426297944,2620185738&fm=173&app=49&f=JPEG?w=600&h=423&s=F550CB33C10357450ED0E4DF0100C0B2"
        },
        {
          "file": "media/迎薰门/图纸与规划/C05_三城门规划图.png",
          "url": "/kb-media/media/迎薰门/图纸与规划/C05_三城门规划图.png",
          "role": "三城门规划（宣义/迎薰/承晖）",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "",
          "originalUrl": ""
        },
        {
          "file": "media/迎薰门/图纸与规划/C06_三城门规划总图_900x530.png",
          "url": "/kb-media/media/迎薰门/图纸与规划/C06_三城门规划总图_900x530.png",
          "role": "三城门与河道关系",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "https://www.163.com/dy/article/FUA04DAM0534B3WM.html",
          "originalUrl": "https://dingyue.ws.126.net/2020/1220/35dc73a1p00qlmjai00ecc000p000eqm.png"
        },
        {
          "file": "media/迎薰门/图纸与规划/C07_三城门位置示意图_640x355.jpg",
          "url": "/kb-media/media/迎薰门/图纸与规划/C07_三城门位置示意图_640x355.jpg",
          "role": "位置示意",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "https://baijiahao.baidu.com/s?id=1638197096382503548",
          "originalUrl": "https://pics3.baidu.com/feed/7c1ed21b0ef41bd59087c9e73ecc94ce38db3de3.jpeg&s=E6D0EC3249C35D471AE1D0DA0100C0B3"
        },
        {
          "file": "media/迎薰门/图纸与规划/C08_三城门位置示意图2_600x357.jpg",
          "url": "/kb-media/media/迎薰门/图纸与规划/C08_三城门位置示意图2_600x357.jpg",
          "role": "位置示意2",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "https://baijiahao.baidu.com/s?id=1618998292222728043",
          "originalUrl": "https://t11.baidu.com/it/app=49&f=JPEG&fm=173&fmt=auto&u=1417692166%2C4136377718?w=600&h=357&s=A6D0EC3249C35C450AE1C0DA0100C0B2"
        },
        {
          "file": "media/迎薰门/图纸与规划/C09_中标公告_670x651.png",
          "url": "/kb-media/media/迎薰门/图纸与规划/C09_中标公告_670x651.png",
          "role": "工程信息：中标单位、造价、工期",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "http://www.sohu.com/a/347746599_238499",
          "originalUrl": "https://5b0988e595225.cdn.sohucs.com/images/20191018/7ddf76609dee46e798d03817a5eda734.png"
        },
        {
          "file": "media/迎薰门/图纸与规划/C10_规划与施工信息_580x326.jpg",
          "url": "/kb-media/media/迎薰门/图纸与规划/C10_规划与施工信息_580x326.jpg",
          "role": "规划说明排版",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "http://www.sohu.com/a/347746599_238499",
          "originalUrl": "https://5b0988e595225.cdn.sohucs.com/images/20191018/d04d2facf3454ef79af45d6d27660c74.jpeg"
        },
        {
          "file": "media/迎薰门/历史资料/D01_清代沭阳县疆境图_671x421.jpg",
          "url": "/kb-media/media/迎薰门/历史资料/D01_清代沭阳县疆境图_671x421.jpg",
          "role": "清代城图",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "https://www.163.com/dy/article/FUA04DAM0534B3WM.html",
          "originalUrl": "https://dingyue.ws.126.net/2020/1220/142e3261j00qlmjai000wc000in00bpm.jpg"
        },
        {
          "file": "media/迎薰门/历史资料/D02_清代沭阳县疆境图_网易原图.jpg",
          "url": "/kb-media/media/迎薰门/历史资料/D02_清代沭阳县疆境图_网易原图.jpg",
          "role": "清代城图原图",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "",
          "originalUrl": ""
        },
        {
          "file": "media/迎薰门/历史资料/D03_清嘉庆十六年沭阳古城图_640x496.jpg",
          "url": "/kb-media/media/迎薰门/历史资料/D03_清嘉庆十六年沭阳古城图_640x496.jpg",
          "role": "嘉庆古城图",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "http://www.sohu.com/a/246463747_650620",
          "originalUrl": "https://5b0988e595225.cdn.sohucs.com/images/20180810/4c36d7fcff91499f9649ad74f325182d.jpeg"
        },
        {
          "file": "media/迎薰门/历史资料/D04_沭阳古城墙旧影_640x496.jpg",
          "url": "/kb-media/media/迎薰门/历史资料/D04_沭阳古城墙旧影_640x496.jpg",
          "role": "旧影/古图",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "http://www.sohu.com/a/212595886_238499",
          "originalUrl": "https://5b0988e595225.cdn.sohucs.com/images/20171225/ed765057ccb04a38881e634467fa3033.jpeg"
        },
        {
          "file": "media/迎薰门/题字/E01_迎薰门书法字样_990x1400.jpg",
          "url": "/kb-media/media/迎薰门/题字/E01_迎薰门书法字样_990x1400.jpg",
          "role": "匾额书法参考（非现场实拍，需核对）",
          "verified": "已核（沭阳迎薰门实景/图纸）",
          "sourcePage": "https://m.tianyancha.com/shangbiao/43592268t20",
          "originalUrl": "https://tm-image.tianyancha.com/tm/592f96a604c2e9ec93f56d09c7c65d9b.jpg"
        }
      ]
    },
    "tagAxes": {
      "era_tag": [
        "明代",
        "清代",
        "当代（1949至今）"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "城门城垣"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访",
        "乡土归心"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "CITY-WALL-SHIP-CITY"
      },
      {
        "relation": "REPRESENTS",
        "target": "SY-G-03"
      }
    ]
  },
  {
    "id": "SY-L-02",
    "nodeType": "LandmarkGeoNode",
    "name": "承晖门",
    "aliases": [
      "正东门",
      "东门",
      "朝阳门"
    ],
    "category": "城门城垣",
    "existenceStatus": "已毁（未复建，仅存地名）",
    "heritageLevel": "—",
    "locationText": "东关大街老邮电局一带，出城即东关渡口",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.7826,
        34.1118
      ],
      "gcj02": [
        118.788015,
        34.110477
      ],
      "positionalUncertaintyM": 600,
      "accuracyGrade": "B（300–800m）",
      "method": "按「东关大街」与老城东墙位置推定",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "CITY-WALL-SHIP-CITY",
      "SY-C-13"
    ],
    "summary": "正东门，取「迎接晨晖」之义。1923 年吴印咸在此门内外拍摄成名作《晓市》，是沭阳现存最早的影像记忆之一。光绪年间知县高振声曾委邑绅募捐重建门楼；1938 年抗战拆城后无存。",
    "geoUsageNote": "点位据东关大街轴线推定，误差 600 m 量级，仅可用于示意性制图。",
    "media": {
      "count": 0,
      "items": []
    },
    "tagAxes": {
      "era_tag": [
        "明代",
        "清代",
        "民国时期"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "城门城垣"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "CITY-WALL-SHIP-CITY"
      },
      {
        "relation": "REPRESENTS",
        "target": "SY-C-13"
      }
    ]
  },
  {
    "id": "SY-L-03",
    "nodeType": "LandmarkGeoNode",
    "name": "宣义门",
    "aliases": [
      "正西门",
      "西门"
    ],
    "category": "城门城垣",
    "existenceStatus": "已毁（未复建，仅存地名）",
    "heritageLevel": "—",
    "locationText": "西关老油厂、老酒厂一带",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.7556,
        34.1124
      ],
      "gcj02": [
        118.761015,
        34.111077
      ],
      "positionalUncertaintyM": 700,
      "accuracyGrade": "B（300–800m）",
      "method": "按「西关」片区与老城西墙位置推定",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "CITY-WALL-SHIP-CITY"
    ],
    "summary": "正西门，取「宣扬礼义」之义；西方属金，附会「金汤永固」。光绪二十八年（1902）重建门楼，用钱一千一百五十七千六百八十七文，为四门中仅见的工料明细记载。1938 年后拆毁。",
    "geoUsageNote": "点位据西关片区推定，误差 700 m 量级。",
    "media": {
      "count": 1,
      "dir": "media/宣义门/",
      "rights": "公开网络配图，版权归原作者/发布机构；仅作形制与比例参考，商用须另行授权",
      "items": [
        {
          "file": "media/宣义门/X01_西门旧街景.jpg",
          "url": "/kb-media/media/宣义门/X01_西门旧街景.jpg",
          "role": "同一张：城内大街西首、西城门一带旧街景，可作宣义门位置与街市形态参考",
          "verified": "待核",
          "sourcePage": "《城内大街即景》（同城内大街来源）",
          "originalUrl": "https://5b0988e595225.cdn.sohucs.com/images/20171204/d51160f989ea44489349483a29060c58.jpeg"
        }
      ]
    },
    "tagAxes": {
      "era_tag": [
        "明代",
        "清代"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "城门城垣"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访",
        "乡土归心"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "CITY-WALL-SHIP-CITY"
      }
    ]
  },
  {
    "id": "SY-L-04",
    "nodeType": "LandmarkGeoNode",
    "name": "聚奎门",
    "aliases": [
      "小南门",
      "魁门"
    ],
    "category": "城门城垣",
    "existenceStatus": "已毁（光绪十八年门楼塌后未复建）",
    "heritageLevel": "—",
    "locationText": "迎薰门东数十步，文峰巷附近",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.7728,
        34.1078
      ],
      "gcj02": [
        118.778215,
        34.106477
      ],
      "positionalUncertaintyM": 300,
      "accuracyGrade": "B（300–800m）",
      "method": "按「迎薰门东数十步」相对关系推算；并据县志城乡建设卷「黄香店巷，位于聚奎门（即小南门）东」（书页186）校正",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "CITY-WALL-SHIP-CITY",
      "SY-C-21"
    ],
    "summary": "正门之外增设的小南门，奎宿主文运，故名「聚奎」。光绪十八年（1892）门楼被风雨吹塌，其后未重建；城门虽废，「聚奎」之名与文峰塔、文峰巷共同构成城南文脉轴线。",
    "geoUsageNote": "与迎薰门同处南墙，相对位置可靠度高（误差 300 m），是四门中除迎薰门外最有把握的一点。 县志街巷条为定位提供了第二条独立证据（PS-07）。",
    "media": {
      "count": 0,
      "items": []
    },
    "tagAxes": {
      "era_tag": [
        "明代",
        "清代"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "城门城垣"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "CITY-WALL-SHIP-CITY"
      },
      {
        "relation": "REPRESENTS",
        "target": "SY-C-21"
      }
    ]
  },
  {
    "id": "SY-L-05",
    "nodeType": "LandmarkGeoNode",
    "name": "沭阳古城墙遗址",
    "aliases": [
      "船城残垣",
      "内沭河北岸城基"
    ],
    "category": "城垣残段",
    "existenceStatus": "残存（内沭河北岸局部）",
    "heritageLevel": "市级文物保护单位",
    "locationText": "内沭河北岸残存段",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.7762,
        34.1106
      ],
      "gcj02": [
        118.781615,
        34.109277
      ],
      "positionalUncertaintyM": 500,
      "accuracyGrade": "B（300–800m）",
      "method": "残存段位置据文保名录描述推定；线状要素，此处为代表性中心点",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "CITY-WALL-SHIP-CITY",
      "SY-G-03"
    ],
    "summary": "船形砖城残段。正德七年（1512）土城周 894 丈 4 尺、高 2 丈 2 尺；万历四十四年（1616）砖城周 840 丈、高 17 尺、垛 1797；乾隆三十一年（1766）重修周 950 丈 7 尺、高 2 丈，仍保持船形。1938 年县长夏鼎文奉焦土政策拆城，城砖归民；日军占城后拆砖修碉堡；建国后修路拆除残余。疏浚沭河时曾出道光十八年（1838）王梦龄监修碑记。",
    "geoUsageNote": "线状遗产的代表点，不代表城墙范围。周长/高度存在志书与营造尺双口径，引用尺度必须并列（见 ERR-08），不得只取 2520 m 一说。",
    "media": {
      "count": 1,
      "dir": "media/沭阳古城墙遗址/",
      "rights": "公开网络配图，版权归原作者/发布机构；仅作形制与比例参考，商用须另行授权",
      "items": [
        {
          "file": "media/沭阳古城墙遗址/A01_清代沭阳县疆境图.jpg",
          "url": "/kb-media/media/沭阳古城墙遗址/A01_清代沭阳县疆境图.jpg",
          "role": "清代沭阳县疆境图，可见城墙轮廓、城门位置与城内街巷",
          "verified": "待核",
          "sourcePage": "网易《三城门规划》报道",
          "originalUrl": ""
        }
      ]
    },
    "tagAxes": {
      "era_tag": [
        "明代",
        "清代",
        "民国时期"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "城门城垣"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访",
        "乡土归心"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "CITY-WALL-SHIP-CITY"
      },
      {
        "relation": "REPRESENTS",
        "target": "SY-G-03"
      }
    ]
  },
  {
    "id": "SY-L-06",
    "nodeType": "LandmarkGeoNode",
    "name": "内沭河河堤（驳岸）",
    "aliases": [
      "内沭河驳岸",
      "护城河故道"
    ],
    "category": "水系与驳岸",
    "existenceStatus": "现存",
    "heritageLevel": "沭阳首批历史建筑（2021）",
    "locationText": "内沭河沿线，老城段",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.7742,
        34.1062
      ],
      "gcj02": [
        118.779615,
        34.104877
      ],
      "positionalUncertaintyM": 800,
      "accuracyGrade": "B（300–800m）",
      "method": "线状要素，取内沭河老城段代表点",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "SY-G-02",
      "CITY-WALL-SHIP-CITY"
    ],
    "summary": "与城墙共同构成「城河一体」格局，是复建迎薰门的水系对景。明崇祯十五年（1642）知县刘士璟加高城垛、四围凿池；护城河后与内沭河连通，成为老城唯一延续至今的水体骨架。",
    "geoUsageNote": "线状水体，代表点仅用于地图标注。",
    "media": {
      "count": 0,
      "items": []
    },
    "tagAxes": {
      "era_tag": [
        "明代",
        "清代",
        "当代（1949至今）"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "水系水利"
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
        "relation": "REPRESENTS",
        "target": "SY-G-02"
      },
      {
        "relation": "REPRESENTS",
        "target": "CITY-WALL-SHIP-CITY"
      }
    ]
  },
  {
    "id": "SY-L-07",
    "nodeType": "LandmarkGeoNode",
    "name": "沭阳县衙旧址",
    "aliases": [
      "县署",
      "紫藤花园",
      "老县政府"
    ],
    "category": "官署",
    "existenceStatus": "已毁（民国及建国初为县府大院，90年代机关外迁后建住宅）",
    "heritageLevel": "—",
    "locationText": "老城中轴偏北，坐北朝南，今城内大街155号北侧、公园西路南侧紫藤花园小区",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.7686,
        34.1146
      ],
      "gcj02": [
        118.774015,
        34.113277
      ],
      "positionalUncertaintyM": 400,
      "accuracyGrade": "B（300–800m）",
      "method": "按「城内大街155号北侧紫藤花园小区」落点",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "SY-C-11"
    ],
    "summary": "元至元设署，明清续修，地址千年未迁而建筑无存。署内仪门东附土地祠、近侧设马神庙；清乾隆八年（1743）知县袁枚于署内手植紫藤（今紫藤花园内「袁公藤」，宿迁市重点文保，见 SY-L-17）。",
    "geoUsageNote": "点位可靠度较高（小区名可定位），误差 400 m 量级。",
    "media": {
      "count": 0,
      "items": []
    },
    "tagAxes": {
      "era_tag": [
        "元代",
        "明代",
        "清代"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "官署文教"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "SY-C-11"
      }
    ]
  },
  {
    "id": "SY-L-08",
    "nodeType": "LandmarkGeoNode",
    "name": "文庙·学宫（大成殿）旧址",
    "aliases": [
      "孔庙",
      "儒学",
      "学宫"
    ],
    "category": "官署文教",
    "existenceStatus": "已毁（1948年曾作建陵小学办学地，1951年迁公园西路后渐拆改为民居商铺）",
    "heritageLevel": "—",
    "locationText": "县治东南方，今城内大街与四老巷交汇处东侧（扬州路北侧、老沭河北岸一带，聚奎门以北）",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.7716,
        34.1141
      ],
      "gcj02": [
        118.777015,
        34.112777
      ],
      "positionalUncertaintyM": 400,
      "accuracyGrade": "B（300–800m）",
      "method": "按「城内大街与四老巷交汇处东侧、扬州路北侧」推算",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "SY-C-19"
    ],
    "summary": "洪武三年（1370）冯益草创于城南，洪武八年马希颜（《职方典》作冯希颜）初修，嘉靖四年（1525）蒋旸迁入城内，万历三十三年（1605）萧鸣盛复迁回城南故址（契合“左庙”格局），康熙七年地震倾圮、康熙十二年（1673）张奇抱鼎建（胡简敬撰碑记），清道光十一年重修。采用“前庙后学”布局——前大成殿（戟门附名宦祠/乡贤祠）、后明伦堂、东西分设教谕署与训导署；1948年秋建陵小学（今沭阳实验小学前身）曾迁入此地办学。",
    "geoUsageNote": "点位据街区相对关系推算，误差 400 m 量级。",
    "media": {
      "count": 0,
      "items": []
    },
    "tagAxes": {
      "era_tag": [
        "明代",
        "清代"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "官署文教"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "SY-C-19"
      }
    ]
  },
  {
    "id": "SY-L-09",
    "nodeType": "LandmarkGeoNode",
    "name": "怀文书院·考棚",
    "aliases": [
      "厚丘书院",
      "考棚"
    ],
    "category": "官署文教",
    "existenceStatus": "已毁",
    "heritageLevel": "—",
    "locationText": "初在学宫内明伦堂前隙地，道光十三年（1833）迁县署西北后街",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.7669,
        34.1165
      ],
      "gcj02": [
        118.772315,
        34.115177
      ],
      "positionalUncertaintyM": 500,
      "accuracyGrade": "B（300–800m）",
      "method": "按「县署西北后街」方位推算",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "SY-C-19",
      "SY-E-04"
    ],
    "summary": "乾隆二十九年（1764）知县钱汝恭捐俸建，前身为厚丘书院；富绅吴九龄助膏火银 1000 两。沭阳科举教育核心场所，光绪五年主讲为王翊（志书首句误排「王谢」，见 ERR-06）。",
    "geoUsageNote": "点位据后街方位推算，误差 500 m 量级。",
    "media": {
      "count": 0,
      "items": []
    },
    "tagAxes": {
      "era_tag": [
        "清代"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "官署文教"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "SY-C-19"
      },
      {
        "relation": "REPRESENTS",
        "target": "SY-E-04"
      }
    ]
  },
  {
    "id": "SY-L-10",
    "nodeType": "LandmarkGeoNode",
    "name": "奎星楼",
    "aliases": [
      "魁星阁"
    ],
    "category": "官署文教",
    "existenceStatus": "已毁",
    "heritageLevel": "—",
    "locationText": "原文庙院内",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.7721,
        34.1144
      ],
      "gcj02": [
        118.777515,
        34.113077
      ],
      "positionalUncertaintyM": 400,
      "accuracyGrade": "B（300–800m）",
      "method": "随文庙定位",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "SY-C-19",
      "SY-C-21"
    ],
    "summary": "与文峰塔同属沭阳「文运」建筑序列，供奎宿以祈科第。原楼无存。",
    "geoUsageNote": "依文庙定位，与文庙同误差量级。",
    "media": {
      "count": 0,
      "items": []
    },
    "tagAxes": {
      "era_tag": [
        "清代"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "官署文教"
      ],
      "evidence_tag": [
        "地方口碑"
      ],
      "lens_tag": [
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "SY-C-19"
      },
      {
        "relation": "REPRESENTS",
        "target": "SY-C-21"
      }
    ]
  },
  {
    "id": "SY-L-11",
    "nodeType": "LandmarkGeoNode",
    "name": "文峰塔",
    "aliases": [
      "文峰塔（七层砖塔）",
      "六合塔（口传误记）"
    ],
    "category": "塔祠园林",
    "existenceStatus": "已毁（拆毁年份与原因待考；志书未载）",
    "heritageLevel": "—",
    "locationText": "城南升仙墩高地，今存「文峰巷」地名",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.7736,
        34.1054
      ],
      "gcj02": [
        118.779015,
        34.104077
      ],
      "positionalUncertaintyM": 800,
      "accuracyGrade": "B（300–800m）",
      "method": "按「文峰巷」地名与升仙墩方位推算",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "SY-C-21",
      "SY-L-04",
      "SY-C-19"
    ],
    "summary": "万历二十九年（1601）知县李化春迁儒学于城东时建，七层砖塔，为城南文运地标。毁于 1938 年之说见于今人回忆，县志未载，待考。城南文峰桥 1924 年被沭河冲毁，今存「文峰巷」地名。详考见 SY-C-21。",
    "geoUsageNote": "点位据「文峰巷」地名推算，误差 800 m 量级，且原塔基是否即今巷址尚待钻探或旧图比对；引用坐标时须注明「地名推定」。",
    "media": {
      "count": 0,
      "items": []
    },
    "tagAxes": {
      "era_tag": [
        "明代",
        "民国时期"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "塔祠园林"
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
        "relation": "REPRESENTS",
        "target": "SY-C-21"
      },
      {
        "relation": "REPRESENTS",
        "target": "SY-L-04"
      },
      {
        "relation": "REPRESENTS",
        "target": "SY-C-19"
      }
    ]
  },
  {
    "id": "SY-L-12",
    "nodeType": "LandmarkGeoNode",
    "name": "虞姬庙",
    "aliases": [
      "虞姬祠",
      "虞姬故里遗迹"
    ],
    "category": "塔祠园林",
    "existenceStatus": "已毁（1943 年 1 月焚毁）",
    "heritageLevel": "遗址石刻（县级）",
    "locationText": "颜集镇",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.63,
        34.205
      ],
      "gcj02": [
        118.635415,
        34.203677
      ],
      "positionalUncertaintyM": 3000,
      "accuracyGrade": "C（>800m）",
      "method": "乡镇级定位；庙址具体点位需实地核",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "SY-C-09",
      "SY-P-02",
      "SY-C-03"
    ],
    "summary": "崇祯十七年（1644）建。前殿三间磨砖切缝带浮雕，后殿两层上下各五间，东西厢房各十间，山门悬「无我庐」匾。1943 年 1 月焚毁，今存遗址石刻。",
    "geoUsageNote": "仅乡镇级定位，误差可达 3 km，不可用于精确制图；颜集镇域内庙址需实地踏查确认。",
    "media": {
      "count": 1,
      "dir": "media/虞姬庙/",
      "rights": "公开网络配图，版权归原作者/发布机构；仅作形制与比例参考，商用须另行授权",
      "items": [
        {
          "file": "media/虞姬庙/V01_虞姬雕像.jpg",
          "url": "/kb-media/media/虞姬庙/V01_虞姬雕像.jpg",
          "role": "【注意：虞姬主题纪念雕塑，非颜集镇庙址本体】汉白玉虞姬立像，红色基座，园林环境；为虞姬主题纪念雕塑，非颜集镇庙址本体",
          "verified": "待核",
          "sourcePage": "沭阳,我的家乡!",
          "originalUrl": "https://5b0988e595225.cdn.sohucs.com/q_70,c_zoom,w_640/images/20170825/191596d3412144e2aa0d9eac882cddd4.jpeg"
        }
      ]
    },
    "tagAxes": {
      "era_tag": [
        "明代",
        "民国时期"
      ],
      "space_tag": [
        "颜集镇"
      ],
      "theme_tag": [
        "塔祠园林"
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
        "relation": "REPRESENTS",
        "target": "SY-C-09"
      },
      {
        "relation": "REPRESENTS",
        "target": "SY-P-02"
      },
      {
        "relation": "REPRESENTS",
        "target": "SY-C-03"
      }
    ]
  },
  {
    "id": "SY-L-13",
    "nodeType": "LandmarkGeoNode",
    "name": "胡家花园",
    "aliases": [
      "胡家花苑",
      "胡家大院"
    ],
    "category": "塔祠园林",
    "existenceStatus": "现存",
    "heritageLevel": "国家 3A 级旅游景区；沭阳明清园林与花木文化地标",
    "locationText": "新河镇周圈村（明清胡氏私家园林，素称“淮海第一园”）",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.680585,
        34.173323
      ],
      "gcj02": [
        118.686,
        34.172
      ],
      "positionalUncertaintyM": 300,
      "accuracyGrade": "B（≤300m · 文献实位核定）",
      "method": "据地方志与新河镇周圈村花木核心区实位核定",
      "verification": "已与新河镇周圈村胡家花园景区实位核对校准"
    },
    "linkedKbNodes": [
      "SY-C-08",
      "SY-P-07"
    ],
    "summary": "位于沭阳县新河镇周圈村，明朝嘉靖年间进士胡琏始建，清康熙初年顺治进士、康熙《沭阳县志》总纂胡简敬扩建，素称「淮海第一园」，为沭阳「中国花木之乡」发源地；园内有揽月楼、南津书院及康熙御赐古地柏盆景「卧牛望月」（见 ERR-07，严禁误归塘沟镇或混同南京秦淮省保胡家花园）。",
    "geoUsageNote": "新河镇周圈村实位参考点，误差约 300 m 量级。",
    "media": {
      "count": 1,
      "dir": "media/胡家花园/",
      "rights": "公开网络配图，版权归原作者/发布机构；仅作形制与比例参考，商用须另行授权",
      "items": [
        {
          "file": "media/胡家花园/H01_徽派院落.jpg",
          "url": "/kb-media/media/胡家花园/H01_徽派院落.jpg",
          "role": "白墙黛瓦、马头墙、木格门窗与庭院石景，徽派三进堂形制",
          "verified": "待核",
          "sourcePage": "沭阳县胡家花园",
          "originalUrl": "https://img1.baidu.com/it/u=2805596714,1072048211&fm=253&app=138&size=w931&n=0&f=JPEG&fmt=auto&maxorilen2heic=2000000"
        }
      ]
    },
    "tagAxes": {
      "era_tag": [
        "清代"
      ],
      "space_tag": [
        "新河镇"
      ],
      "theme_tag": [
        "塔祠园林"
      ],
      "evidence_tag": [
        "地方口碑"
      ],
      "lens_tag": [
        "空间寻访",
        "乡土归心"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "SY-C-08"
      },
      {
        "relation": "REPRESENTS",
        "target": "SY-P-07"
      }
    ]
  },
  {
    "id": "SY-L-14",
    "nodeType": "LandmarkGeoNode",
    "name": "清真寺",
    "aliases": [
      "礼拜寺"
    ],
    "category": "宗教建筑",
    "existenceStatus": "现存",
    "heritageLevel": "市级文物保护单位",
    "locationText": "老城内（城内大街 125 号一带）",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.77,
        34.1133
      ],
      "gcj02": [
        118.775415,
        34.111977
      ],
      "positionalUncertaintyM": 600,
      "accuracyGrade": "B（300–800m）",
      "method": "据文保名录与老城范围推算",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "SY-C-18"
    ],
    "summary": "清末城内大街清真寺，为沭阳现存宗教建筑之一，是运河—淮北商路回民聚落的历史见证。",
    "geoUsageNote": "点位据老城范围推算，误差 600 m 量级。",
    "media": {
      "count": 0,
      "items": []
    },
    "tagAxes": {
      "era_tag": [
        "清代"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "宗教建筑"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "SY-C-18"
      }
    ]
  },
  {
    "id": "SY-L-15",
    "nodeType": "LandmarkGeoNode",
    "name": "紫阳观",
    "aliases": [
      "紫阳观巷",
      "紫阳巷"
    ],
    "category": "宗教建筑",
    "existenceStatus": "仅存地名（原观无存）",
    "heritageLevel": "—",
    "locationText": "紫阳巷，今南关小学处",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.773,
        34.1122
      ],
      "gcj02": [
        118.778415,
        34.110877
      ],
      "positionalUncertaintyM": 700,
      "accuracyGrade": "B（300–800m）",
      "method": "按巷名定位",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "SY-C-18",
      "SY-P-09"
    ],
    "summary": "始建于宋代，由外籍云游张道士募捐建造，为沭阳道教主要活动场所；明初张三丰曾来此炼丹修身，天顺、嘉靖间重修。原观无存，仅存「紫阳巷」地名。",
    "geoUsageNote": "按巷名定位，误差 700 m 量级；原观四至无考。",
    "media": {
      "count": 0,
      "items": []
    },
    "tagAxes": {
      "era_tag": [
        "宋代",
        "明代"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "宗教建筑"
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
        "relation": "REPRESENTS",
        "target": "SY-C-18"
      },
      {
        "relation": "REPRESENTS",
        "target": "SY-P-09"
      }
    ]
  },
  {
    "id": "SY-L-16",
    "nodeType": "LandmarkGeoNode",
    "name": "吴印咸故居",
    "aliases": [
      "八角楼",
      "吴印咸纪念馆"
    ],
    "category": "名人故居",
    "existenceStatus": "复建（2018 年复原扩建）",
    "heritageLevel": "沭阳首批历史建筑（2021）",
    "locationText": "城内大街",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.7691,
        34.1136
      ],
      "gcj02": [
        118.774515,
        34.112277
      ],
      "positionalUncertaintyM": 350,
      "accuracyGrade": "B（300–800m）",
      "method": "按「城内大街」定位",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "SY-C-25",
      "SY-P-13",
      "SY-C-13"
    ],
    "summary": "摄影家吴印咸出生地，原宅存八角楼形制，2018 年复原扩建为纪念馆。详考见 SY-C-25。",
    "geoUsageNote": "位于城内大街轴线上，误差 350 m 量级。",
    "media": {
      "count": 3,
      "dir": "media/吴印咸故居/",
      "rights": "公开网络配图，版权归原作者/发布机构；仅作形制与比例参考，商用须另行授权",
      "items": [
        {
          "file": "media/吴印咸故居/W01_故居门楼与半身像.jpg",
          "url": "/kb-media/media/吴印咸故居/W01_故居门楼与半身像.jpg",
          "role": "红色门楼、砖墙与吴印咸金色半身像，铭牌可辨",
          "verified": "待核",
          "sourcePage": "终于等到了!吴印咸故居,胡家花园今日盛大开园_沭阳",
          "originalUrl": "https://5b0988e595225.cdn.sohucs.com/images/20190507/7618194b01ba46cd9a9a8c10bed1136c.jpeg"
        },
        {
          "file": "media/吴印咸故居/W02_故居匾额门楼.jpg",
          "url": "/kb-media/media/吴印咸故居/W02_故居匾额门楼.jpg",
          "role": "门楼匾额、青砖影壁，入口正视",
          "verified": "待核",
          "sourcePage": "沭阳吴印咸故居游览体验:&quot;我的职责就是记录下这个伟大的时代&quot;_景区",
          "originalUrl": "https://image.sciencenet.cn/home/202202/13/113006b01mb90fcqqkmp3c.jpeg"
        },
        {
          "file": "media/吴印咸故居/W03_故居园内水景.jpg",
          "url": "/kb-media/media/吴印咸故居/W03_故居园内水景.jpg",
          "role": "园内水池、石桥与黑瓦水榭",
          "verified": "待核",
          "sourcePage": "太美了!宿迁市沭阳吴印咸故居、胡家花园两大景区五一正式开园!",
          "originalUrl": "https://ss0.baidu.com/6ONWsjip0QIZ8tyhnq/it/u=60519099,3354500281&fm=173&app=25&f=JPEG?w=640&h=480&s=E33B1FC0DAB9268CAF3998C00300F0B3"
        }
      ]
    },
    "tagAxes": {
      "era_tag": [
        "民国时期",
        "当代（1949至今）"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "名人故居"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访",
        "乡土归心"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "SY-C-25"
      },
      {
        "relation": "REPRESENTS",
        "target": "SY-P-13"
      },
      {
        "relation": "REPRESENTS",
        "target": "SY-C-13"
      }
    ]
  },
  {
    "id": "SY-L-17",
    "nodeType": "LandmarkGeoNode",
    "name": "袁枚手植紫藤",
    "aliases": [
      "袁公藤",
      "紫藤"
    ],
    "category": "古树名木",
    "existenceStatus": "现存",
    "heritageLevel": "市级文物保护单位；古树名木保护对象",
    "locationText": "老城中心偏北，今城内大街155号北侧紫藤花园小区（旧县府院内）",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.7686,
        34.1145
      ],
      "gcj02": [
        118.774015,
        34.113177
      ],
      "positionalUncertaintyM": 300,
      "accuracyGrade": "B（300–800m）",
      "method": "据紫藤花园小区（城内大街155号北侧、公园西路南侧）与1997版县志互参定位",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "SY-C-11",
      "SY-P-03"
    ],
    "summary": "清乾隆八年（1743）袁枚任沭阳知县时手植，树龄约 280 年，宿迁市重点文物保护单位，为老县衙仅存实物。袁枚《重到沭阳图记》所记官民之情，以此为活文物。",
    "geoUsageNote": "点位随县衙旧址，误差 300 m 量级；树体自身可精确定位。",
    "media": {
      "count": 3,
      "dir": "media/袁枚手植紫藤/",
      "rights": "公开网络配图，版权归原作者/发布机构；仅作形制与比例参考，商用须另行授权",
      "items": [
        {
          "file": "media/袁枚手植紫藤/Z03_县志插页_紫藤与花厅.jpg",
          "url": "/kb-media/media/袁枚手植紫藤/Z03_县志插页_紫藤与花厅.jpg",
          "role": "《沭阳县志》1997 插页 p16：紫藤藤蔓覆盖整座花厅屋顶，旁为砖木二层建筑",
          "verified": "已核（县志图注明确为\"清代袁枚手植紫藤\"）",
          "sourcePage": "《沭阳县志》(1997)，江苏科学技术出版社，插页照片",
          "originalUrl": "本地扫描件 沭阳县志.pdf"
        },
        {
          "file": "media/袁枚手植紫藤/Z01_盘曲古藤.jpg",
          "url": "/kb-media/media/袁枚手植紫藤/Z01_盘曲古藤.jpg",
          "role": "主干盘曲如龙、需支架承托的古紫藤，树龄量级与 280 年相符",
          "verified": "待核",
          "sourcePage": "沭阳:保护历史遗存 守护地名文化",
          "originalUrl": "https://jsnews.jschina.com.cn/sq/a/202311/W020231117633340296019.jpg"
        },
        {
          "file": "media/袁枚手植紫藤/Z02_古藤枝干.jpg",
          "url": "/kb-media/media/袁枚手植紫藤/Z02_古藤枝干.jpg",
          "role": "同一株古藤的枝干与藤蔓，可见生长环境",
          "verified": "待核",
          "sourcePage": "惊呆!沭阳有棵古树,树龄竟有520岁",
          "originalUrl": "https://k.sinaimg.cn/n/translate/250/w600h450/20180530/oX70-hcffhsv5545783.png/w700d1q75cms.jpg?by=cms_fixed_width"
        }
      ]
    },
    "tagAxes": {
      "era_tag": [
        "清代"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "古树名木"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访",
        "乡土归心"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "SY-C-11"
      },
      {
        "relation": "REPRESENTS",
        "target": "SY-P-03"
      }
    ]
  },
  {
    "id": "SY-L-18",
    "nodeType": "LandmarkGeoNode",
    "name": "沭阳闸",
    "aliases": [
      "沭阳水利枢纽"
    ],
    "category": "水利工程",
    "existenceStatus": "现存",
    "heritageLevel": "市级文物保护单位",
    "locationText": "沭城西南约 9 公里，十字社区张圩境内，淮沭河尾部（东西走向）",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.726195,
        34.063515
      ],
      "gcj02": [
        118.73161,
        34.062192
      ],
      "positionalUncertaintyM": 100,
      "accuracyGrade": "A（地图 POI 级）",
      "method": "腾讯地图 POI 坐标（118.726195, 34.063515）；与1997版县志「沭阳闸位于十字乡张圩，距县城9公里」（书页304）及沭阳县政府「沭城西南9公里」互证。原推定值 118.78,34.145 方向错误（误置于城北），已作废。",
      "verification": "地图 POI 定位，未实地 GNSS 实测"
    },
    "linkedKbNodes": [
      "SY-C-22",
      "SY-G-02",
      "SY-C-05"
    ],
    "summary": "新中国成立后沭阳第一个集灌、排、航、供于一体的大型「上闸下涵」水利立交工程。1958-08-16 开工、1959-10-15 竣工，投资 1243 万元；上层淮沭河节制闸长 288.15 m、25 孔，下层柴米河地下节制闸长 357.5 m、22 孔。2009 年市级文保，2021 年入选江苏省首批省级水利遗产。",
    "geoUsageNote": "原坐标误置于城北，已按县志与县政府的「西南 9 公里」定位纠正；引用旧版坐标属ERR-14。",
    "media": {
      "count": 1,
      "dir": "media/沭阳闸/",
      "rights": "公开网络配图，版权归原作者/发布机构；仅作形制与比例参考，商用须另行授权",
      "items": [
        {
          "file": "media/沭阳闸/S02_县志插页_沭阳闸全景.jpg",
          "url": "/kb-media/media/沭阳闸/S02_县志插页_沭阳闸全景.jpg",
          "role": "《沭阳县志》1997 插页 p8：多孔闸全景，可见闸墩、启闭机房、桥面与上下游水位差",
          "verified": "已核（县志图注明确为\"沭阳闸\"）",
          "sourcePage": "《沭阳县志》(1997)，江苏科学技术出版社，插页照片",
          "originalUrl": "本地扫描件 沭阳县志.pdf"
        }
      ]
    },
    "tagAxes": {
      "era_tag": [
        "当代（1949至今）"
      ],
      "space_tag": [
        "新沂河沿线"
      ],
      "theme_tag": [
        "水利工程"
      ],
      "evidence_tag": [
        "文献推定坐标"
      ],
      "lens_tag": [
        "空间寻访",
        "乡土归心"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "SY-C-22"
      },
      {
        "relation": "REPRESENTS",
        "target": "SY-G-02"
      },
      {
        "relation": "REPRESENTS",
        "target": "SY-C-05"
      }
    ]
  },
  {
    "id": "SY-L-19",
    "nodeType": "LandmarkGeoNode",
    "name": "新沂河大桥",
    "aliases": [
      "老 205 国道新沂河桥"
    ],
    "category": "水利与交通工程",
    "existenceStatus": "现存",
    "heritageLevel": "市级文物保护单位",
    "locationText": "城北跨新沂河",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.759793,
        34.145867
      ],
      "gcj02": [
        118.765208,
        34.144544
      ],
      "positionalUncertaintyM": 100,
      "accuracyGrade": "A（地图 POI 级）",
      "method": "腾讯地图 POI 坐标（118.759793, 34.145867）；位于沭城西北首新沂河上",
      "verification": "地图 POI 定位，未实地 GNSS 实测"
    },
    "linkedKbNodes": [
      "SY-C-23",
      "SY-G-02"
    ],
    "summary": "1967-05 始建，桥长 1269.26 m、双曲拱结构，为当时全国内陆最大的双曲拱公路桥之一。竣工年份两说（1969-06 / 1979-07）与孔数两说（39 孔 / 30 孔）并列，2011 年列宿迁市文保单位。",
    "geoUsageNote": "按国道跨河位置推算，误差 1.5 km 量级。",
    "media": {
      "count": 3,
      "dir": "media/新沂河大桥/",
      "rights": "公开网络配图，版权归原作者/发布机构；仅作形制与比例参考，商用须另行授权",
      "items": [
        {
          "file": "media/新沂河大桥/X01_新沂河大桥正跨.jpg",
          "url": "/kb-media/media/新沂河大桥/X01_新沂河大桥正跨.jpg",
          "role": "四车道桥面跨越宽阔河槽，两侧滩地农田",
          "verified": "待核",
          "sourcePage": "最新消息!宿迁沭阳新沂河大桥将于12月25日实线全面通车!",
          "originalUrl": "https://pic.rmb.bdstatic.com/cfcd9d7d3789ef5c740d5148b79f79ac.jpeg"
        },
        {
          "file": "media/新沂河大桥/X02_新沂河大桥远景.jpg",
          "url": "/kb-media/media/新沂河大桥/X02_新沂河大桥远景.jpg",
          "role": "双幅桥跨河远景，可见河滩宽度与堤防",
          "verified": "待核",
          "sourcePage": "权威发布!沭阳新沂河大桥12月25日6时全面通车",
          "originalUrl": "https://pic.rmb.bdstatic.com/2ed9a853fe828175448cd5b8d08f668c.jpeg"
        },
        {
          "file": "media/新沂河大桥/X03_县志插页_新沂河大桥.jpg",
          "url": "/kb-media/media/新沂河大桥/X03_县志插页_新沂河大桥.jpg",
          "role": "《沭阳县志》1997 插页 p14：多孔混凝土拱桥跨越新沂河，桥面有行人与旗杆",
          "verified": "已核（县志图注明确为\"沭阳新沂河大桥\"）",
          "sourcePage": "《沭阳县志》(1997)，江苏科学技术出版社，插页照片",
          "originalUrl": "本地扫描件 沭阳县志.pdf"
        }
      ]
    },
    "tagAxes": {
      "era_tag": [
        "当代（1949至今）"
      ],
      "space_tag": [
        "新沂河沿线"
      ],
      "theme_tag": [
        "水利工程"
      ],
      "evidence_tag": [
        "文献推定坐标"
      ],
      "lens_tag": [
        "空间寻访",
        "乡土归心"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "SY-C-23"
      },
      {
        "relation": "REPRESENTS",
        "target": "SY-G-02"
      }
    ]
  },
  {
    "id": "SY-L-20",
    "nodeType": "LandmarkGeoNode",
    "name": "城内大街",
    "aliases": [
      "城内大街历史街区",
      "老城南北主街"
    ],
    "category": "历史街区",
    "existenceStatus": "现存",
    "heritageLevel": "省级地名文化遗产（2023）；沭阳首批历史建筑",
    "locationText": "老城南北主街，连接迎薰门与县署",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.769,
        34.112
      ],
      "gcj02": [
        118.774415,
        34.110677
      ],
      "positionalUncertaintyM": 300,
      "accuracyGrade": "B（300–800m）",
      "method": "线状要素，取老城段代表点",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "SY-C-13",
      "SY-G-03"
    ],
    "summary": "宋代以前成型，历代为县城主街，与东西大街交汇成十字街，是沭阳现存最古老的城市道路肌理。北接县署、文庙，南出迎薰门，构成古船城的中轴。",
    "geoUsageNote": "线状要素代表点；街道走向可用于校正老城轴线方位。",
    "media": {
      "count": 1,
      "dir": "media/城内大街/",
      "rights": "公开网络配图，版权归原作者/发布机构；仅作形制与比例参考，商用须另行授权",
      "items": [
        {
          "file": "media/城内大街/C01_城内大街西首旧街景.jpg",
          "url": "/kb-media/media/城内大街/C01_城内大街西首旧街景.jpg",
          "role": "图注原文：《城内大街即景》城内大街西首，西城门旧街景；可见铺面、三轮车与行人",
          "verified": "待核",
          "sourcePage": "沭阳今夕对比照,有没有一张戳中你的记忆?_新颜",
          "originalUrl": "https://5b0988e595225.cdn.sohucs.com/images/20171204/d51160f989ea44489349483a29060c58.jpeg"
        }
      ]
    },
    "tagAxes": {
      "era_tag": [
        "宋代",
        "明代",
        "清代",
        "当代（1949至今）"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "历史街区"
      ],
      "evidence_tag": [
        "志书明确记载"
      ],
      "lens_tag": [
        "空间寻访",
        "乡土归心"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "SY-C-13"
      },
      {
        "relation": "REPRESENTS",
        "target": "SY-G-03"
      }
    ]
  },
  {
    "id": "SY-L-21",
    "nodeType": "LandmarkGeoNode",
    "name": "青少年广场塔",
    "aliases": [
      "青少年广场观光塔"
    ],
    "category": "当代地标",
    "existenceStatus": "现存（1998 年建）",
    "heritageLevel": "—",
    "locationText": "青少年广场",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.775,
        34.1085
      ],
      "gcj02": [
        118.780415,
        34.107177
      ],
      "positionalUncertaintyM": 500,
      "accuracyGrade": "B（300–800m）",
      "method": "按广场位置推算",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [],
    "summary": "1998 年建，塔高 36 m、上下 13 层，为 20 世纪末沭阳城区的天际线标志。",
    "geoUsageNote": "按广场位置推算，误差 500 m 量级。",
    "media": {
      "count": 0,
      "items": []
    },
    "tagAxes": {
      "era_tag": [
        "当代（1949至今）"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "当代地标"
      ],
      "evidence_tag": [
        "地方口碑"
      ],
      "lens_tag": [
        "空间寻访"
      ]
    },
    "edges": []
  },
  {
    "id": "SY-L-22",
    "nodeType": "LandmarkGeoNode",
    "name": "沭阳宾馆",
    "aliases": [
      "县委招待所旧址"
    ],
    "category": "近现代公共建筑",
    "existenceStatus": "现存（1952 年建）",
    "heritageLevel": "沭阳首批历史建筑（2021）",
    "locationText": "老城中心",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.769,
        34.116
      ],
      "gcj02": [
        118.774415,
        34.114677
      ],
      "positionalUncertaintyM": 400,
      "accuracyGrade": "B（300–800m）",
      "method": "按老城中心推算",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "SY-C-27"
    ],
    "summary": "1952 年建，建政初期公共建筑代表，列入沭阳首批历史建筑（2021）。具体形制未见档案，待核。",
    "geoUsageNote": "按老城中心推算，误差 400 m 量级；建筑形制待核。",
    "media": {
      "count": 0,
      "items": []
    },
    "tagAxes": {
      "era_tag": [
        "当代（1949至今）"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "近现代建筑"
      ],
      "evidence_tag": [
        "地方口碑"
      ],
      "lens_tag": [
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "SY-C-27"
      }
    ]
  },
  {
    "id": "SY-L-23",
    "nodeType": "LandmarkGeoNode",
    "name": "沭中大礼堂",
    "aliases": [
      "沭阳中学大礼堂"
    ],
    "category": "近现代公共建筑",
    "existenceStatus": "现存（1961 年建）",
    "heritageLevel": "沭阳首批历史建筑（2021）",
    "locationText": "沭阳中学",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.762,
        34.118
      ],
      "gcj02": [
        118.767415,
        34.116677
      ],
      "positionalUncertaintyM": 600,
      "accuracyGrade": "B（300–800m）",
      "method": "按沭阳中学位置推算",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "SY-C-24"
    ],
    "summary": "1961 年建，20 世纪 60 年代校园礼堂典型形制，大跨度木屋架与清水砖墙，是沭阳现代中等教育空间的原型。详考见 SY-C-24。",
    "geoUsageNote": "按学校位置推算，误差 600 m 量级。",
    "media": {
      "count": 1,
      "dir": "media/沭中大礼堂/",
      "rights": "公开网络配图，版权归原作者/发布机构；仅作形制与比例参考，商用须另行授权",
      "items": [
        {
          "file": "media/沭中大礼堂/T01_沭中校园.jpg",
          "url": "/kb-media/media/沭中大礼堂/T01_沭中校园.jpg",
          "role": "沭中校园（来源图注提及 1990 年代初木楼与阶梯教室，画面实际年代待核）",
          "verified": "待核",
          "sourcePage": "沭中老照片,照片的来自网络#沭阳",
          "originalUrl": "https://img0.baidu.com/it/u=4075289734,2725141803&fm=253&app=138&f=JPEG?w=1043&h=800"
        }
      ]
    },
    "tagAxes": {
      "era_tag": [
        "当代（1949至今）"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "近现代建筑"
      ],
      "evidence_tag": [
        "地方口碑"
      ],
      "lens_tag": [
        "空间寻访",
        "乡土归心"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "SY-C-24"
      }
    ]
  },
  {
    "id": "SY-L-24",
    "nodeType": "LandmarkGeoNode",
    "name": "原沭阳酒厂",
    "aliases": [
      "沭阳酒厂旧址"
    ],
    "category": "工业遗产",
    "existenceStatus": "残存（1950 年建）",
    "heritageLevel": "沭阳首批历史建筑（2021）",
    "locationText": "西关",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.756,
        34.112
      ],
      "gcj02": [
        118.761415,
        34.110677
      ],
      "positionalUncertaintyM": 700,
      "accuracyGrade": "B（300–800m）",
      "method": "按西关片区推算",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "SY-C-27",
      "SY-L-03"
    ],
    "summary": "1950 年建，与宣义门旧址同片区，是沭阳轻工业化的起点，厂房与窖池局部残存。",
    "geoUsageNote": "按西关片区推算，误差 700 m 量级。",
    "media": {
      "count": 0,
      "items": []
    },
    "tagAxes": {
      "era_tag": [
        "当代（1949至今）"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "工业遗产"
      ],
      "evidence_tag": [
        "地方口碑"
      ],
      "lens_tag": [
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "SY-C-27"
      },
      {
        "relation": "REPRESENTS",
        "target": "SY-L-03"
      }
    ]
  },
  {
    "id": "SY-L-25",
    "nodeType": "LandmarkGeoNode",
    "name": "五交化大楼",
    "aliases": [
      "五金交电化工大楼"
    ],
    "category": "近现代商业建筑",
    "existenceStatus": "现存（20 世纪 70—80 年代）",
    "heritageLevel": "沭阳首批历史建筑（2021）",
    "locationText": "老城商业街",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.7695,
        34.1125
      ],
      "gcj02": [
        118.774915,
        34.111177
      ],
      "positionalUncertaintyM": 400,
      "accuracyGrade": "B（300–800m）",
      "method": "按老城商业街推算",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "SY-C-27"
    ],
    "summary": "计划经济时期商业建筑代表，列入沭阳首批历史建筑（2021）。立面材料与橱窗形制未见档案，待核。",
    "geoUsageNote": "按商业街推算，误差 400 m 量级。",
    "media": {
      "count": 0,
      "items": []
    },
    "tagAxes": {
      "era_tag": [
        "当代（1949至今）"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "近现代建筑"
      ],
      "evidence_tag": [
        "地方口碑"
      ],
      "lens_tag": [
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "SY-C-27"
      }
    ]
  },
  {
    "id": "SY-L-26",
    "nodeType": "LandmarkGeoNode",
    "name": "百货大楼",
    "aliases": [
      "沭阳百货大楼"
    ],
    "category": "近现代商业建筑",
    "existenceStatus": "现存（1985 年建）",
    "heritageLevel": "沭阳首批历史建筑（2021）",
    "locationText": "老城商业街",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.77,
        34.1115
      ],
      "gcj02": [
        118.775415,
        34.110177
      ],
      "positionalUncertaintyM": 400,
      "accuracyGrade": "B（300–800m）",
      "method": "按老城商业街推算",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "SY-C-27"
    ],
    "summary": "1985 年建，80 年代县城商业地标。据《沭阳县志》1997 插页 p12，为五层平顶白墙、水平带窗、底层临街商铺；立面材质未见记载。",
    "geoUsageNote": "按商业街推算，误差 400 m 量级。",
    "media": {
      "count": 1,
      "dir": "media/百货大楼/",
      "rights": "公开网络配图，版权归原作者/发布机构；仅作形制与比例参考，商用须另行授权",
      "items": [
        {
          "file": "media/百货大楼/B01_县志插页_百货大楼.jpg",
          "url": "/kb-media/media/百货大楼/B01_县志插页_百货大楼.jpg",
          "role": "《沭阳县志》1997 插页 p12：五层平顶白墙，水平带窗，底层临街商铺",
          "verified": "已核（县志图注明确为\"县百货大楼\"）",
          "sourcePage": "《沭阳县志》(1997)，江苏科学技术出版社，插页照片",
          "originalUrl": "本地扫描件 沭阳县志.pdf"
        }
      ]
    },
    "tagAxes": {
      "era_tag": [
        "当代（1949至今）"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "近现代建筑"
      ],
      "evidence_tag": [
        "地方口碑"
      ],
      "lens_tag": [
        "空间寻访",
        "乡土归心"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "SY-C-27"
      }
    ]
  },
  {
    "id": "SY-L-27",
    "nodeType": "LandmarkGeoNode",
    "name": "南湖公园·崇孝园",
    "aliases": [
      "崇孝园",
      "南湖公园"
    ],
    "category": "当代园林",
    "existenceStatus": "现存（2012 年建）",
    "heritageLevel": "—",
    "locationText": "城南南湖公园",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.772,
        34.09
      ],
      "gcj02": [
        118.777415,
        34.088677
      ],
      "positionalUncertaintyM": 1200,
      "accuracyGrade": "C（>800m）",
      "method": "按南湖公园位置推算",
      "verification": "未实测：本机无 GNSS 设备、未取得天地图/高德 API 密钥，坐标为文献与地名推定值"
    },
    "linkedKbNodes": [
      "SY-C-26"
    ],
    "summary": "2012 年建的当代主题园林，以孝文化展示为核心，是沭阳当代城市公共空间与地方伦理叙事的结合体。",
    "geoUsageNote": "按公园范围推算，误差 1.2 km 量级。",
    "media": {
      "count": 5,
      "dir": "media/南湖公园崇孝园/",
      "rights": "公开网络配图，版权归原作者/发布机构；仅作形制与比例参考，商用须另行授权",
      "items": [
        {
          "file": "media/南湖公园崇孝园/N01_双亭水景.jpg",
          "url": "/kb-media/media/南湖公园崇孝园/N01_双亭水景.jpg",
          "role": "园内双亭与水面倒影，园林主体景观",
          "verified": "待核",
          "sourcePage": "江苏省宿迁市沭阳县南湖街道南湖公园",
          "originalUrl": "https://cdn.moji002.com/images/simgs/2017/05/09/14942807770.96282300.1582_android_1494280775740.jpg"
        },
        {
          "file": "media/南湖公园崇孝园/N02_崇孝园草坪航拍.jpg",
          "url": "/kb-media/media/南湖公园崇孝园/N02_崇孝园草坪航拍.jpg",
          "role": "草坪上\"崇孝\"主题大字与中轴广场，航拍",
          "verified": "待核",
          "sourcePage": "沭阳南湖公园航拍快剪.可惜最长只能发15秒",
          "originalUrl": "https://p3-tt.bytecdn.cn/origin/b42e0006ff00af9c1559?dy_q=1726262207&l=202409140516478FB01591C43E65FD16E9"
        },
        {
          "file": "media/南湖公园崇孝园/N03_木栈道荷塘.jpg",
          "url": "/kb-media/media/南湖公园崇孝园/N03_木栈道荷塘.jpg",
          "role": "木栈道穿荷塘，远景园路",
          "verified": "待核",
          "sourcePage": "良辰美景静待君来附赠沭阳南湖公园游玩指南",
          "originalUrl": "https://5b0988e595225.cdn.sohucs.com/images/20190314/5e9ee662485d4a0cb35c6e5cbebe0696.jpeg"
        },
        {
          "file": "media/南湖公园崇孝园/N04_湿地芦苇栈道.jpg",
          "url": "/kb-media/media/南湖公园崇孝园/N04_湿地芦苇栈道.jpg",
          "role": "湿地芦苇与栈道，园内生态区",
          "verified": "待核",
          "sourcePage": "蛇出没!沭阳南湖公园惊现直径20厘米“网红蛇”,网友召唤法海和许仙……",
          "originalUrl": "https://5b0988e595225.cdn.sohucs.com/q_70,c_zoom,w_640/images/20181016/0e4b610eaee14c9cb025448f2c04b25e.jpeg"
        },
        {
          "file": "media/南湖公园崇孝园/N05_摩天轮远眺.jpg",
          "url": "/kb-media/media/南湖公园崇孝园/N05_摩天轮远眺.jpg",
          "role": "隔水远眺游乐园摩天轮，园区东南视角",
          "verified": "待核",
          "sourcePage": "江苏宿迁沭阳县四个值得一去的旅游景点,喜欢的不要错过了",
          "originalUrl": "https://ss0.baidu.com/6ONWsjip0QIZ8tyhnq/it/u=1226190456,1280404807&fm=173&app=25&f=JPEG?w=640&h=427&s=BDB96B91062D3F0DFE015C440300F0B0"
        }
      ]
    },
    "tagAxes": {
      "era_tag": [
        "当代（1949至今）"
      ],
      "space_tag": [
        "沭城街道"
      ],
      "theme_tag": [
        "当代地标"
      ],
      "evidence_tag": [
        "地方口碑"
      ],
      "lens_tag": [
        "空间寻访",
        "乡土归心"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "SY-C-26"
      }
    ]
  },
  {
    "id": "SY-L-28",
    "nodeType": "LandmarkGeoNode",
    "name": "南偏泓闸（九孔闸）",
    "aliases": [
      "九孔闸",
      "沭阳九孔闸"
    ],
    "category": "水利工程",
    "existenceStatus": "现存（1967 年移建现址）",
    "heritageLevel": "2024 年宿迁市地名文化遗产名录",
    "locationText": "新沂河大桥沿河堤西南约 2 公里，沭城街道新沂河大堤下",
    "geo": {
      "crs": "WGS84",
      "wgs84": [
        118.752771,
        34.135966
      ],
      "gcj02": [
        118.758186,
        34.134643
      ],
      "positionalUncertaintyM": 100,
      "accuracyGrade": "A（地图 POI 级）",
      "method": "腾讯地图 POI 坐标（118.752771, 34.135966）；与县政府「沂河大桥西南2公里」互证",
      "verification": "地图 POI 定位，未实地 GNSS 实测"
    },
    "linkedKbNodes": [
      "SY-C-28",
      "SY-L-19",
      "SY-G-02"
    ],
    "summary": "沭阳人俗称「九孔闸」。解放初期位于现址下游约 1.8 km，1959-11 兴建、1960-05 建成，原为单孔闸；1967 年按新沂河、淮沭河交汇处总体布局上移至现址并扩为九孔。承担防洪、灌溉、向连云港供水。",
    "geoUsageNote": "「九孔闸」指本节点，不是沭阳闸（25 孔）；旧版配图误挂于沭阳闸，已归位（ERR-15）。",
    "media": {
      "count": 1,
      "rights": "公开网络配图，版权归原作者/发布机构；仅作形制与比例参考",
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
    },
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
        "地图 POI 定位"
      ],
      "lens_tag": [
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "REPRESENTS",
        "target": "SY-C-28"
      },
      {
        "relation": "NEAR",
        "target": "SY-L-19"
      }
    ]
  }
];

export const CULTURE_MEASUREMENTS: CultureMeasurement[] = [
  {
    "id": "SY-M-01",
    "nodeType": "MeasurementRecord",
    "subject": "迎薰门（2019—2020 年复建体）形制与尺寸",
    "scope": "复建工程设计公示值与图像反演值；不含明清原门",
    "recordedAt": "2026-12-01",
    "method": "公开规划公示/政务通稿数据汇总 + 官方正立面图像像素标定",
    "dualHeightCaliber": {
      "design_public_notice": 21.05,
      "as_built_statement": 20.7,
      "delta": 0.35,
      "note": "21.05 为规划公示设计总高；20.7 为江苏省自然资源厅对建成项目的表述。差值可能源于脊饰计不计入。制图与建模建议取 21.05，说明文字并列另一口径（见 ERR-09）。"
    },
    "designValues": {
      "total_height_m": 21.05,
      "platform_height_m": 9,
      "tower_height_m": 12.05,
      "central_arch": {
        "clear_width_m": 7,
        "crown_height_m": 6.6,
        "lanes": 2
      },
      "side_arch": {
        "clear_width_m": 4,
        "crown_height_m": 5.1,
        "lanes_each": 1
      },
      "total_lanes": 4,
      "footprint_m2": 475.82,
      "floor_area_m2": 713.4,
      "park_area_mu": 18.5,
      "park_floor_area_m2": 1915
    },
    "elevationsFromElevationDrawingM": {
      "ground": 0,
      "arch_springing": 6.33,
      "arch_crown_zone": 8,
      "platform_top": 9,
      "parapet_top": 10.13,
      "lower_eave": 13.2,
      "upper_eave": 17,
      "ridge": 21.05
    },
    "estimatedValues": {
      "platform_width_ew_m": "26—32（图像比例反演）",
      "platform_depth_ns_m": "10—14（图像比例反演）",
      "side_wall_height_m": "5—6（照片目测）",
      "note": "以上为像素标定与目测估算，公开资料未公布，禁止作施工或测绘依据。"
    },
    "structureRead": "下部城台厚重收分、上部两层城楼重檐四角起翘；官方描述「上巧下拙、地圆天方」。屋顶形制图纸未标名，宜表述为「重檐、四角起翘的仿古楼阁屋顶」，不断言歇山/庑殿。",
    "constructionFacts": {
      "bid_price_cny": 12830181.85,
      "duration_days": 260,
      "contractor": "苏州园林古建园林有限公司",
      "park_investment_cny": "约 1300 万"
    },
    "sources": [
      "沭阳县规划办公示（转载）https://www.toutiao.com/article/6631415076660183559/",
      "江苏省自然资源厅 2021-01-13 通稿 https://zrzy.jiangsu.gov.cn/sq/gtzx/xqdt/202101/t20210113_1017749.htm",
      "网易《沭阳南城门首次曝光》 https://www.163.com/dy/article/FUA04DAM0534B3WM.html",
      "宿迁政协网（475.82 ㎡ 口径） http://www.sqzx.gov.cn/sqzx/wylz/202409/ba93daf0e6564a5ab6a905cb040c095a.shtml",
      "搜狐（中标价与工期） http://www.sohu.com/a/347746599_238499"
    ],
    "assets": {
      "elevation_svg": "assets/立面示意_带尺寸.svg",
      "elevation_png": "assets/立面示意_预览.png",
      "photo_gallery": "assets/index.html",
      "photo_count": 34,
      "elevationSvgUrl": "/kb-media/assets/立面示意_带尺寸.svg",
      "elevationPngUrl": "/kb-media/assets/立面示意_预览.png",
      "photoGalleryUrl": "/kb-media/assets/index.html"
    },
    "usageNote": "本记录描述的是 2019 年复建体，不可用于推证明代原门尺度；原门仅存「周 840 丈、高 17 尺」等城制数据（见 CITY-WALL-SHIP-CITY 与 ERR-08）。",
    "tagAxes": {
      "era_tag": [
        "当代（1949至今）"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "城门城垣",
        "建筑形制",
        "建模素材"
      ],
      "evidence_tag": [
        "政府公示数据",
        "图像反演估算"
      ],
      "lens_tag": [
        "考据深潜",
        "空间寻访"
      ]
    },
    "edges": [
      {
        "relation": "MEASURES",
        "target": "SY-L-01"
      },
      {
        "relation": "RELATED_TO",
        "target": "CITY-WALL-SHIP-CITY"
      }
    ]
  },
  {
    "id": "SY-M-02",
    "nodeType": "MeasurementRecord",
    "subject": "老城四门与城墙的坐标自洽性校验",
    "scope": "文献推定坐标的内部一致性检验（非实测、非测绘）",
    "recordedAt": "2026-12-02",
    "method": "以四门推定坐标做几何关系复核，与志书描述逐条比对",
    "checks": [
      {
        "item": "承晖门（东）—宣义门（西）间距",
        "value": "约 2.49 km",
        "reference": "乾隆三十一年砖城周 950 丈 7 尺（约 3170 m）折半约 1585 m；万历砖城周 840 丈（约 2800 m）折半约 1400 m",
        "verdict": "偏大：推定坐标的东西跨度较志书城周推算值大 0.9—1.1 km，说明四点系按「今地名」外扩落点，非按城圈折半"
      },
      {
        "item": "迎薰门相对东西门连线中点的偏移",
        "value": "约 37 m（南向）",
        "reference": "南门应位于东西门连线中垂线上",
        "verdict": "吻合，横向偏差在推定误差内"
      },
      {
        "item": "聚奎门相对迎薰门的东偏",
        "value": "约 304 m",
        "reference": "志书「沿东数十步」",
        "verdict": "同量级，可接受（「数十步」约合 50—150 m，偏大但与地名落点误差相符）"
      },
      {
        "item": "是否存在北门",
        "value": "无",
        "reference": "「以如船形，故无北门；北为船底，开门漏水」",
        "verdict": "一致，且与四门（三正门＋一小南门）格局相符"
      }
    ],
    "conclusion": "四点在拓扑关系（东西相对、南门居中、小南门偏东、无北门）上与志书完全自洽，可用于示意性制图与叙事；但绝对位置整体偏大、偏外，且单点误差 250—3000 m，不可作测绘、导航或遗址钻探依据。",
    "blockedBy": "本机无 GNSS 设备，Nominatim/天地图接口不可用或需密钥，未取得实测基准点",
    "usageNote": "结论是「拓扑可信、绝对位置存疑」。任何基于本包坐标的方位叙述都须附带此限定。",
    "tagAxes": {
      "era_tag": [
        "明代",
        "清代"
      ],
      "space_tag": [
        "古船城与城区"
      ],
      "theme_tag": [
        "城门城垣",
        "坐标校验",
        "历史地理"
      ],
      "evidence_tag": [
        "文献推定坐标",
        "学界存在争议"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "VALIDATES",
        "target": "SY-L-01"
      },
      {
        "relation": "VALIDATES",
        "target": "SY-L-02"
      },
      {
        "relation": "VALIDATES",
        "target": "SY-L-03"
      },
      {
        "relation": "VALIDATES",
        "target": "SY-L-04"
      }
    ]
  },
  {
    "id": "SY-M-03",
    "nodeType": "MeasurementRecord",
    "subject": "水利地标坐标纠偏记录（v2.5.1）",
    "scope": "",
    "recordedAt": "2026-12-02",
    "method": "县志原文 + 政府公示 + 腾讯地图 POI 三重比对",
    "corrections": [
      {
        "target": "SY-L-18 沭阳闸",
        "old_wgs84": [
          118.78,
          34.145
        ],
        "new_wgs84": [
          118.726195,
          34.063515
        ],
        "displacement_km": 10.33,
        "cause": "旧版凭「新沂河与城区相对位置」把闸误置于城北；县志书页304与县政府均作「沭城西南9公里」",
        "new_accuracy_m": 100
      },
      {
        "target": "SY-L-19 新沂河大桥",
        "old_wgs84": [
          118.765,
          34.15
        ],
        "new_wgs84": [
          118.759793,
          34.145867
        ],
        "displacement_km": 0.66,
        "cause": "旧版按老205国道跨河位置粗推；改用腾讯地图 POI，仍在城西北首",
        "new_accuracy_m": 100
      }
    ],
    "conclusion": "沭阳闸旧坐标偏差约 10 km 且方向相反，属重大错误（ERR-14）；新沂河大桥偏差不足 1 km，属精度提升。三处 POI 点仍非实地测量。",
    "tagAxes": {
      "era_tag": [
        "当代（1949至今）"
      ],
      "space_tag": [
        "新沂河沿线"
      ],
      "theme_tag": [
        "水利工程",
        "坐标纠偏"
      ],
      "evidence_tag": [
        "地图 POI 定位",
        "志书明确记载"
      ],
      "lens_tag": [
        "考据深潜"
      ]
    },
    "edges": [
      {
        "relation": "CORRECTS",
        "target": "SY-L-18"
      },
      {
        "relation": "CORRECTS",
        "target": "SY-L-19"
      },
      {
        "relation": "VALIDATES",
        "target": "SY-L-28"
      }
    ]
  }
];

export const CULTURE_PRIMARY_SOURCES: CulturePrimarySource[] = [
  {
    "id": "PS-01",
    "source": "1997版《沭阳县志》",
    "volume": "大事记",
    "printedPage": "12",
    "ocrPage": 46,
    "quote": "万历二十九年（1601）知县李化春为避免沭河水浸漫，迁儒学于城东，建文峰塔。",
    "usedFor": [
      "SY-C-21",
      "ERR-10"
    ],
    "note": "OCR 稿作「述河」，正字为「沭河」。"
  },
  {
    "id": "PS-02",
    "source": "1997版《沭阳县志》",
    "volume": "大事记",
    "printedPage": "12",
    "ocrPage": 46,
    "quote": "万历二十四年（1596）杜从心莅任，除去苛政，调剂余缺，赈灾救民。",
    "usedFor": [
      "ERR-13",
      "CITY-WALL-SHIP-CITY"
    ],
    "note": "莅任年，非建城年。"
  },
  {
    "id": "PS-03",
    "source": "1997版《沭阳县志》",
    "volume": "大事记",
    "printedPage": "12",
    "ocrPage": 46,
    "quote": "万历四十四年（1616）知县杜从心建砖城，设东、南、西三正门，外设小南门，城为船形。",
    "usedFor": [
      "ERR-13",
      "CITY-WALL-SHIP-CITY"
    ],
    "note": "建城年，与 PS-02 相隔二十年。"
  },
  {
    "id": "PS-04",
    "source": "1997版《沭阳县志》",
    "volume": "大事记",
    "printedPage": "25",
    "ocrPage": 59,
    "quote": "民国13年（1924）夏，沭河暴涨，城南文峰桥、东兴桥被冲毁。",
    "usedFor": [
      "SY-C-21",
      "SY-L-11"
    ],
    "note": "OCR 稿作「述河」，正字为「沭河」；书页码据同卷推算，待核。"
  },
  {
    "id": "PS-05",
    "source": "1997版《沭阳县志》",
    "volume": "水利",
    "printedPage": "304",
    "ocrPage": 338,
    "quote": "沭阳闸位于十字乡张圩，距县城9公里。",
    "usedFor": [
      "SY-L-18",
      "SY-C-22",
      "ERR-14"
    ],
    "note": "与县政府「沭城西南9公里」互证，用于纠正旧版误置于城北。"
  },
  {
    "id": "PS-06",
    "source": "1997版《沭阳县志》",
    "volume": "文化·地方名胜",
    "printedPage": "757",
    "ocrPage": 791,
    "quote": "袁公藤在县政府院内（今城内大街38号），相传为清乾隆初年沭阳知县、诗人袁枚亲手所植。",
    "usedFor": [
      "SY-L-17",
      "SY-C-11"
    ],
    "note": "OCR 稿作「述阳知县」，正字为「沭阳」。"
  },
  {
    "id": "PS-07",
    "source": "1997版《沭阳县志》",
    "volume": "城乡建设",
    "printedPage": "186",
    "ocrPage": 220,
    "quote": "黄香店巷，位于聚奎门（即小南门）东。",
    "usedFor": [
      "SY-L-04"
    ],
    "note": "为聚奎门定位提供第二条独立文献证据。"
  },
  {
    "id": "PS-08",
    "source": "1997版《沭阳县志》",
    "volume": "城乡建设",
    "printedPage": "192",
    "ocrPage": 226,
    "quote": "1952年，沭阳县人民政府接管公园，于园内建礼堂（今工人电影院）。",
    "usedFor": [
      "SY-C-24"
    ],
    "note": "城北公园礼堂，与沭中大礼堂（1961）非同一建筑。"
  },
  {
    "id": "PS-09",
    "source": "1997版《沭阳县志》",
    "volume": "大事记",
    "printedPage": "—",
    "ocrPage": 46,
    "quote": "是月，日机轰炸县城，毁民房1座。（民国27年／1938年条）",
    "usedFor": [
      "ERR-11",
      "SY-C-21"
    ],
    "note": "1938 年大事记无拆塔记载，是「毁因待考」的直接依据。"
  }
];

export const CULTURE_ERRATA: CultureErrata[] = [
  {
    "errataId": "ERR-01",
    "targetNode": "SY-01",
    "category": "志书与通史建制口径差异",
    "issue": "秦代置厚丘县所隶属郡名，前期条目仅标“东海郡”。",
    "correction": "1997版《沭阳县志》（第40、126页）明载秦代“初属薛郡，后改属郯郡”；东海郡系汉高祖五年（前202年）后建制，已在SY-01中并列注明。"
  },
  {
    "errataId": "ERR-02",
    "targetNode": "SY-06",
    "category": "1997版《沭阳县志》内部纪年自相矛盾",
    "issue": "北周改怀文县为沭阳县年份，同书两处记载差一年。",
    "correction": "大事记（第42页）与建置沿革（第126页）作“北周武帝建德七年（578）”，治所简介·怀文故城（第134页）误作“建德六年（577）”。核《周书》及正史地理志，应以建德七年（578年）为准。"
  },
  {
    "errataId": "ERR-03",
    "targetNode": "SY-13",
    "category": "1997版《沭阳县志》大事记明显笔误",
    "issue": "大事记（第49页）雍正二年（1724）条目误刊为“沭阳划归淮安府”。",
    "correction": "恰与史实相反。明代至清康熙朝沭阳本属淮安府海州，雍正二年（1724年）海州升直隶州，沭阳脱离淮安府改属海州直隶州（同书第127页建置沿革记载正确）。"
  },
  {
    "errataId": "ERR-04",
    "targetNode": "SY-P-12",
    "category": "OCR形近字误识与漏字",
    "issue": "1997版县志OCR将清代才子“徐璈”误识为“徐磅”，将吴甸华“字南畇”漏印为“字南，”。",
    "correction": "据清代艺文目录（《天爵堂集》《肩凤斋存稿》作者实为徐璈）及科举题名录，将“徐磅”刊正为“徐璈”、“字南”补正为“字南畇”，并保留OCR原误字备注以便检索。"
  },
  {
    "errataId": "ERR-05",
    "targetNode": "SY-C-10",
    "category": "现代行政区划归属笔误",
    "issue": "旧版知识库将“千年八庙”归入“胡集镇八庙村”。",
    "correction": "据1997版《沭阳县志》（第133、157页），八庙村历属章集区、章集乡（今章集街道），已更正为“章集街道（原章集乡）八庙村”。"
  },
  {
    "errataId": "ERR-06",
    "targetNode": "SY-C-19",
    "category": "1997版《沭阳县志》同段人名异写",
    "issue": "教育卷（第701页）光绪五年怀文书院主讲，首句作“著名学者王谢”，次句作“投足于王翊门下。王翊每月命题课士”。",
    "correction": "“王谢”系“王翊”形近排印之误，已在SY-C-19中刊正说明。"
  },
  {
    "errataId": "ERR-07",
    "targetNode": "SY-L-13 / SY-C-08 / SY-P-07",
    "category": "地望与人名纠偏（胡家花园归新河周圈，纠「塘沟/胡简斋」误传）",
    "issue": "早期网络资料误将沭阳胡家花园归入塘沟镇、误作「胡简斋」，或将南京秦淮区省级文保「胡家花园（愚园）」头衔混同于沭阳胡家花园。",
    "correction": "核实沭阳胡家花园位于新河镇周圈村（明嘉靖胡琏始建、清康熙胡简敬扩建，国家 3A 景区，素称「淮海第一园」），已统一将 SY-L-13、SY-C-08、SY-P-07 与 SY-C-20 归位新河镇，严禁再误归塘沟镇或冒称省级文保。"
  },
  {
    "errataId": "ERR-08",
    "targetNode": "CITY-WALL-SHIP-CITY",
    "category": "度量衡折算与多志传抄差异",
    "issue": "明万历砖城周长（840丈）1997版县志折算为2520米、高5.1米，而按明清营造尺（1丈≈3.33米）折算约2800米、高5.7米；城楼窝铺《古今图书集成》作“三城楼五窝铺”，1997版县志作“城楼5座、窝铺1处”；乾隆重修经费二说作73078两与7578两。",
    "correction": "保留《古今图书集成》职方典（S1）与1997版《沭阳县志》（第219页）双口径原文及折算说明，禁止模型擅自合并或捏造单一数字。"
  },
  {
    "errataId": "ERR-09",
    "targetNode": "SY-M-01 / SY-L-01",
    "category": "同一工程双口径数据",
    "issue": "迎薰门复建总高，规划公示作 21.05 m，省自然资源厅建成表述作 20.7 m。",
    "correction": "二者相差 0.35 m，疑为脊饰计不计入。建模与制图取 21.05 m，文字说明须并列「建成表述 20.7 m」，不得只取单一值。"
  },
  {
    "errataId": "ERR-10",
    "targetNode": "SY-C-21 / SY-L-11",
    "category": "网络流传异说待核",
    "issue": "文峰塔始建年，网络及部分地方文章作「万历三十三年（1605）」，1997版《沭阳县志》作万历二十九年（1601）。",
    "correction": "以县志 1601 年为准（李化春迁儒学于城东同年建塔）；1605 说暂未见志书或碑刻依据，列为待核异说。"
  },
  {
    "errataId": "ERR-11",
    "targetNode": "SY-C-21 / SY-L-11",
    "category": "史实与口碑并存",
    "issue": "文峰塔 1938 年毁因，有「日军炸毁」与「地方当局为防日机定位自行拆除」两说。",
    "correction": "本包倾向后者：同期城墙亦由县长夏鼎文奉焦土政策拆除（见 CITY-WALL-SHIP-CITY 年表），逻辑一致；但未获志书原文，正式著述须并列两说并注「待核」。"
  },
  {
    "errataId": "ERR-12",
    "targetNode": "landmark_geodata",
    "category": "新增数据类型的使用边界",
    "issue": "v2.5.0 新增的 27 个地标坐标全部为文献/地名推定值，非实测。",
    "correction": "引用时须同时给出 accuracy_m 与 method，并声明「未实测」；禁止表述为「坐标」「定位」而不带误差量级，禁止用于导航、边界认定或考古布方。"
  },
  {
    "errataId": "ERR-13",
    "targetNode": "CITY-WALL-SHIP-CITY",
    "category": "年代性质混淆（追加校注）",
    "issue": "旧条目载夏炳文主张「四十四年应为二十四年笔误」，长期以「两说并存」处理。",
    "correction": "据1997版县志大事记书页12，1596 是杜从心莅任年、1616 是建砖城年，相隔二十年，二者性质不同，非同一纪年的异文。宜改判为「混淆莅任与竣工」，原字段保留并以 addendum_v251 挂载校注。"
  },
  {
    "errataId": "ERR-14",
    "targetNode": "SY-L-18 / SY-C-22",
    "category": "坐标方向错误与工程数据缺漏",
    "issue": "v2.5.0 将沭阳闸推定为 118.78,34.145（城北），方向完全错误；并称「未获闸孔规模数据」。",
    "correction": "县志书页304与县政府公示均作「沭城西南9公里」，腾讯地图 POI 为 118.726195,34.063515；据以纠正。工程数据补入：1958-08-16 开工、1959-10-15 竣工、25孔上层闸、22孔下层涵。"
  },
  {
    "errataId": "ERR-15",
    "targetNode": "SY-L-18 / SY-L-28",
    "category": "配图误挂与同名异实",
    "issue": "S01 图面文字为「沭阳九孔闸」，v2.5.0 挂于沭阳闸名下。",
    "correction": "沭阳闸为 25 孔；「九孔闸」是南偏泓闸的俗名（新沂河大桥西南约 2 公里，1967 年移建现址）。图 S01 改挂 SY-L-28 / SY-C-28，新增两节点承接。"
  }
];
