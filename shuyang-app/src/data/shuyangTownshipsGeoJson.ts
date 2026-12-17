import { MODERN_COUNTY_POLYGON } from './shuyangData';
import { REAL_TOWNSHIP_GEOMETRIES } from './realTownshipBoundaries';

export type TownshipKind = 'street' | 'town' | 'township';

export interface TownshipProperties {
  id: string;
  name: string;
  kind: TownshipKind;
  adcode: string;
  center: [number, number];
  fillColor: string;
  ancientLineage: string;
  modernFeature: string;
  gazetteerNote: string;
  linkedSiteId?: string;
}

export interface GeoJsonPolygonGeometry {
  type: 'Polygon';
  coordinates: [number, number][][];
}

export interface GeoJsonMultiPolygonGeometry {
  type: 'MultiPolygon';
  coordinates: [number, number][][][];
}

export interface TownshipGeoJsonFeature {
  type: 'Feature';
  properties: TownshipProperties;
  geometry: GeoJsonPolygonGeometry | GeoJsonMultiPolygonGeometry;
}

export interface TownshipGeoJsonCollection {
  type: 'FeatureCollection';
  name: string;
  source: 'builtin' | 'imported';
  features: TownshipGeoJsonFeature[];
}

interface TownshipSeed extends TownshipProperties {
  weight: number; // Power-diagram weight controlling urban core vs rural town footprint
}

/**
 * 2025年沭阳县现行行政区划全量30个镇街（6街道 + 23镇 + 1乡）
 * 中心坐标对齐高德 GCJ-02 实际镇街政府驻地与县域方位格局
 */
export const SHUYANG_30_TOWNSHIP_SEEDS: TownshipSeed[] = [
  // === 6 街道（主城核心与近郊，2013年撤沭城镇分设） ===
  {
    id: 'geo_sub_shucheng',
    name: '沭城街道',
    kind: 'street',
    adcode: '321322001',
    center: [118.779, 34.124],
    weight: 0.00018,
    fillColor: '#8c2d19',
    ancientLineage: '隋开皇迁治以来历代县治核心，明清「船城」故址所在',
    modernFeature: '老城商贸与文化核心区，城内大街、人民中路、怀文中学等核心地标汇聚',
    gazetteerNote: '2013年撤沭城镇设沭城街道，完整承载明清四门与古运河/前沭河城垣记忆。',
    linkedSiteId: 'sub_shucheng',
  },
  {
    id: 'geo_sub_mengxi',
    name: '梦溪街道',
    kind: 'street',
    adcode: '321322002',
    center: [118.848, 34.096],
    weight: 0.00018,
    fillColor: '#2b506e',
    ancientLineage: '因北宋名臣沈括任沭阳主簿、后著《梦溪笔谈》而得名',
    modernFeature: '沭阳县行政中心与现代新城板块，苏州东路政务轴线贯穿',
    gazetteerNote: '北临新沂河，西接沭城，集中承载县级政务、文化场馆与梦溪植物园。',
    linkedSiteId: 'sub_mengxi',
  },
  {
    id: 'geo_sub_nanhu',
    name: '南湖街道',
    kind: 'street',
    adcode: '321322003',
    center: [118.772, 34.088],
    weight: 0.00018,
    fillColor: '#3a6b82',
    ancientLineage: '明清迎薰门（正南门）外前沭河以南水乡与南关荡片区',
    modernFeature: '南部生态宜居新城，环绕南湖湿地与现代教育生活区',
    gazetteerNote: '历史上为城南舟楫往来之所，今为沭阳主城南拓核心承载区。',
    linkedSiteId: 'sub_nanhu',
  },
  {
    id: 'geo_sub_shizi',
    name: '十字街道',
    kind: 'street',
    adcode: '321322004',
    center: [118.808, 34.061],
    weight: 0.00018,
    fillColor: '#5c6b48',
    ancientLineage: '旧属东乡十字桥集市，扼城东南水陆通衢',
    modernFeature: '国家级沭阳经济技术开发区重要承载片区，临近G2京沪高速出入口',
    gazetteerNote: '由原十字镇与部分近郊调整设立街道，现为全县先进制造与物流枢纽。',
    linkedSiteId: 'sub_shizi',
  },
  {
    id: 'geo_sub_qixiong',
    name: '七雄街道',
    kind: 'street',
    adcode: '321322005',
    center: [118.893, 34.129],
    weight: 0.0002,
    fillColor: '#7a5c38',
    ancientLineage: '旧属七雄乡，地处老沭河东段平原农耕腹地',
    modernFeature: '沭阳经开区东拓高地，临近新沂河南岸与高速走廊',
    gazetteerNote: '北依新沂河大堤，东联李恒、耿圩，是城区东进的工业与现代服务节点。',
    linkedSiteId: 'sub_qixiong',
  },
  {
    id: 'geo_sub_zhangji',
    name: '章集街道',
    kind: 'street',
    adcode: '321322006',
    center: [118.914, 34.077],
    weight: 0.00022,
    fillColor: '#4e5d6c',
    ancientLineage: '柴米河畔章姓聚落，清中叶兴集得名；民国属第八区，八堰庙为沈括治水遗存所在',
    modernFeature: '县城东南片区，2021年并入原东小店乡；柴米河、柴南河穿境，东邻马厂、塘沟',
    gazetteerNote: '2013年撤章集镇设街道，2021年原东小店乡并入；办事处驻章集社区沭马路67号。',
    linkedSiteId: 'sub_zhangji',
  },

  // === 23 镇 + 1 乡（覆盖全县东南西北四大地理片区） ===
  {
    id: 'geo_town_tongyang',
    name: '潼阳镇',
    kind: 'town',
    adcode: '321322115',
    center: [118.626, 34.269],
    weight: 0.00042,
    fillColor: '#8b6834',
    ancientLineage: '春秋「中城邑」西北部考据核心带，西汉阴平、建陵故地近邻',
    modernFeature: '县西北重镇，205国道穿境，素有「古阴平」与瓜果蔬菜名镇之称',
    gazetteerNote: '民国及1997版《沭阳县志》均记县西北厚丘、阴平故址一带历史深厚。',
    linkedSiteId: 'site_zhongcheng',
  },
  {
    id: 'geo_town_yanji',
    name: '颜集镇',
    kind: 'town',
    adcode: '321322114',
    center: [118.579, 34.159],
    weight: 0.0004,
    fillColor: '#2d5e43',
    ancientLineage: '明清西乡虞姬故里文化圈，古沭水西岸沃野',
    modernFeature: '「中国花木之乡」发源地与虞姬故里，花木盆景产业享誉全国',
    gazetteerNote: '1997版县志记颜集堰下村存虞姬沟、霸王桥传说与悠久花木栽培传统。',
    linkedSiteId: 'cult_yuji',
  },
  {
    id: 'geo_town_xinhe',
    name: '新河镇',
    kind: 'town',
    adcode: '321322119',
    center: [118.660, 34.182],
    weight: 0.00032,
    fillColor: '#3a7052',
    ancientLineage: '1950年导沭整沂开挖新沂河后因河得名，地跨老沭河与新沂河',
    modernFeature: '全国首批「中国淘宝镇」花木电商核心区，绿海花都示范镇',
    gazetteerNote: '见证新中国导沭整沂水利巨变，亦是当代沭阳农村电商发祥地之一。',
  },
  {
    id: 'geo_town_zhaxia',
    name: '扎下镇',
    kind: 'town',
    adcode: '321322113',
    center: [118.757, 34.161],
    weight: 0.00028,
    fillColor: '#487659',
    ancientLineage: '古怀文旧治西北近郊，旧属西乡艺花名村带',
    modernFeature: '沭阳国际花木城与「花木大世界」所在地，紧邻县城西北门户',
    gazetteerNote: '明清以来即盛产腊梅、银杏、盆景，今为全国重要花木交易集散地。',
  },
  {
    id: 'geo_town_miaotou',
    name: '庙头镇',
    kind: 'town',
    adcode: '321322106',
    center: [118.704, 34.208],
    weight: 0.00034,
    fillColor: '#786240',
    ancientLineage: '西汉阴平县故城遗址与厚丘古境交界，多岗岭高地',
    modernFeature: '县西北部商贸与花木重镇，京沪高速与205国道近旁',
    gazetteerNote: '境内岗岭地貌保留古阴平、厚丘周边历史地理风貌。',
    linkedSiteId: 'site_yinping',
  },
  {
    id: 'geo_town_longmiao',
    name: '龙庙镇',
    kind: 'town',
    adcode: '321322116',
    center: [118.853, 34.193],
    weight: 0.00034,
    fillColor: '#8c6d46',
    ancientLineage: '县北厚丘故治辐射区，旧北乡传统农业与集市重镇',
    modernFeature: '205国道沿线工业与现代农业镇，近孤山万山低丘',
    gazetteerNote: '地处沭阳北部平原向丘陵过渡带，古来水陆驿道畅通。',
  },
  {
    id: 'geo_town_xianguan',
    name: '贤官镇',
    kind: 'town',
    adcode: '321322120',
    center: [118.774, 34.240],
    weight: 0.00036,
    fillColor: '#7c6548',
    ancientLineage: '北临东海县与原安峰山古界，清代北乡门户',
    modernFeature: '全国著名模板木材加工基地，县北经济强镇',
    gazetteerNote: '1953年安峰三区划归东海后，贤官成为沭阳正北边缘重镇。',
    linkedSiteId: 'site_houqiu',
  },
  {
    id: 'geo_town_hanshan',
    name: '韩山镇',
    kind: 'town',
    adcode: '321322107',
    center: [118.983, 34.228],
    weight: 0.00038,
    fillColor: '#6c5840',
    ancientLineage: '因全县最高峰韩山（海拔70米）得名，相传汉初韩信曾驻军于此',
    modernFeature: '蕴藏亚洲著名蓝晶石矿床，沭新河沿境东流',
    gazetteerNote: '《沭阳县志》山川卷记韩山为全县制高点，亦为古战场与地质名胜。',
    linkedSiteId: 'cult_hanshan',
  },
  {
    id: 'geo_town_huachong',
    name: '华冲镇',
    kind: 'town',
    adcode: '321322108',
    center: [118.872, 34.266],
    weight: 0.00036,
    fillColor: '#566b78',
    ancientLineage: '旧称华冲集，抗战时期淮海区重要交通与革命据点',
    modernFeature: '沭新河穿镇而过，县东北部商贸与木材加工重镇',
    gazetteerNote: '扼守沭阳通往东海、青伊湖的东北水陆要道。',
  },
  {
    id: 'geo_town_yuelai',
    name: '悦来镇',
    kind: 'town',
    adcode: '321322110',
    center: [118.621, 34.083],
    weight: 0.00038,
    fillColor: '#5e7366',
    ancientLineage: '县西南部古集镇，明清西南乡往来宿豫、泗阳沿途重镇',
    modernFeature: '现代粮食主产区与水网农业重镇，西邻陇集、南接刘集',
    gazetteerNote: '水系纵横，历史深受沂沭洪水影响，导沭整沂后变为沃野良田。',
  },
  {
    id: 'geo_town_qingyihu',
    name: '青伊湖镇',
    kind: 'town',
    adcode: '321322122',
    center: [118.898, 34.319],
    weight: 0.00042,
    fillColor: '#366b85',
    ancientLineage: '康熙《沭阳县志》北界「青伊湖」与古硕项湖西岸水乡',
    modernFeature: '县境北部偏东，依托青伊湖生态湿地与农场发展稻渔农业',
    gazetteerNote: '古称清伊湖/青伊湖，为沭阳、东海、灌云三县交界之天然水标。',
  },
  {
    id: 'geo_town_sangxu',
    name: '桑墟镇',
    kind: 'town',
    adcode: '321322109',
    center: [118.822, 34.310],
    weight: 0.00044,
    fillColor: '#8c3f26',
    ancientLineage: '北宋宣和三年（1121）宋江败走「桑墟」夺船走海州之历史古镇',
    modernFeature: '新沂河出境门户，全县重要木材家具与板材制造重镇',
    gazetteerNote: '《王师心墓志铭》明确载宋江自沭阳溃退桑墟渡水东遁海州。',
    linkedSiteId: 'sj_sangxu',
  },
  {
    id: 'geo_town_gaoxu',
    name: '高墟镇',
    kind: 'town',
    adcode: '321322117',
    center: [119.011, 34.343],
    weight: 0.0004,
    fillColor: '#697856',
    ancientLineage: '旧属东乡高墟集，地处老沭河下游与灌南交界冲积平原',
    modernFeature: '县东北端农业与特色水产大镇，紧邻新沂河与连云港界',
    gazetteerNote: '高墟、桑墟并称沭东「二墟」，历代为东境农垦与渡口要地。',
  },
  {
    id: 'geo_town_liheng',
    name: '李恒镇',
    kind: 'town',
    adcode: '321322112',
    center: [119.055, 34.138],
    weight: 0.00036,
    fillColor: '#5a7360',
    ancientLineage: '清代东乡李恒集，扼老沭河与新沂河之间肥沃冲积带',
    modernFeature: '县城东翼现代化农业与纺织服装配套镇',
    gazetteerNote: '1950年后受益于新沂河防洪屏障，成为稳定高产粮仓。',
  },
  {
    id: 'geo_town_gengxu',
    name: '耿圩镇',
    kind: 'town',
    adcode: '321322118',
    center: [118.687, 34.081],
    weight: 0.00036,
    fillColor: '#3f7356',
    ancientLineage: '明清西乡圩田聚落，以兴修圩堤御水得名',
    modernFeature: '全国知名多肉植物与蝴蝶兰现代设施园艺基地',
    gazetteerNote: '近年来成为沭阳西部花卉电商与乡村旅游的新兴名片。',
  },
  {
    id: 'geo_town_yitao',
    name: '沂涛镇',
    kind: 'town',
    adcode: '321322105',
    center: [119.115, 34.064],
    weight: 0.0004,
    fillColor: '#486a7a',
    ancientLineage: '古为硕项湖中湖心小岛，旧称「太平巷」（亦称太平集、太平乡，今存太平社区），后为纪念革命烈士朱沂涛更名沂涛',
    modernFeature: '东南部农副产品与机械配套重镇，东接灌南、南近涟水高沟',
    gazetteerNote: '古硕项湖「南北八十里」盛期，太平巷孤悬碧波之中成湖心高墩岛，夺淮淤垦后渐成平原重镇。',
    linkedSiteId: 'lm_gaogou',
  },
  {
    id: 'geo_town_wuji',
    name: '吴集镇',
    kind: 'town',
    adcode: '321322121',
    center: [119.044, 34.205],
    weight: 0.00036,
    fillColor: '#75684d',
    ancientLineage: '清代东北乡吴家集，靠近沭新河沿线古航运通道',
    modernFeature: '东北部商贸与现代设施农业镇，东邻灌云方向',
    gazetteerNote: '历史上为沭阳东北粮米、草编经沭新河外运之重要码头。',
  },
  {
    id: 'geo_town_qianji',
    name: '钱集镇',
    kind: 'town',
    adcode: '321322102',
    center: [118.915, 33.916],
    weight: 0.0004,
    fillColor: '#825c3c',
    ancientLineage: '康熙《沭阳县志》「南以北六塘河为界」与「钱集—刘集」古南界东端',
    modernFeature: '县境最南端商贸重镇，南邻淮安涟水与淮阴区',
    gazetteerNote: '历代方志舆图均以钱集作为沭阳南疆重要地理标尺。',
    linkedSiteId: 'lm_qianji_liuji',
  },
  {
    id: 'geo_town_tanggou',
    name: '塘沟镇',
    kind: 'town',
    adcode: '321322103',
    center: [118.970, 33.984],
    weight: 0.00034,
    fillColor: '#6b6e4e',
    ancientLineage: '旧南乡水网古集，京沪通道南出县城必经之地',
    modernFeature: '现代特色食品与生态循环农业强镇，紧邻京沪高速',
    gazetteerNote: '水塘沟渠纵横，为沭阳中南部典型的里下河—淮北过渡水乡。',
  },
  {
    id: 'geo_town_huji',
    name: '胡集镇',
    kind: 'town',
    adcode: '321322101',
    center: [118.864, 33.990],
    weight: 0.00038,
    fillColor: '#665b4c',
    ancientLineage: '205国道与淮沭新河交汇南大门，清代南乡通淮安官道驿集',
    modernFeature: '紧邻新长铁路与淮沭新河航道，县南工业与交通重镇',
    gazetteerNote: '扼沭阳南下淮安、扬州之陆水咽喉。',
  },
  {
    id: 'geo_town_machang',
    name: '马厂镇',
    kind: 'town',
    adcode: '321322104',
    center: [119.023, 34.069],
    weight: 0.00038,
    fillColor: '#8c2d19',
    ancientLineage: '旧传古军马牧养之所；1948年解放战争「马厂战役」主战场',
    modernFeature: '全国红色革命教育名镇与现代轻工、畜禽生态镇',
    gazetteerNote: '1997版县志革命史载马厂战役为解放沭阳全境的关键一战。',
    linkedSiteId: 'cult_machang',
  },
  {
    id: 'geo_town_liuji',
    name: '刘集镇',
    kind: 'town',
    adcode: '321322111',
    center: [118.614, 34.001],
    weight: 0.0004,
    fillColor: '#7a5a3a',
    ancientLineage: '清代民国「钱集—刘集」古南界西段地标，毗邻泗阳、宿豫',
    modernFeature: '县西南部现代农业与食品加工重镇，临近北六塘河',
    gazetteerNote: '与钱集东西呼应，构成沭阳县境南缘的稳定历史界线。',
    linkedSiteId: 'lm_qianji_liuji',
  },
  {
    id: 'geo_town_longji',
    name: '陇集镇',
    kind: 'town',
    adcode: '321322100',
    center: [118.675, 34.030],
    weight: 0.00038,
    fillColor: '#6b7556',
    ancientLineage: '旧属西南乡，南接刘集、北临颜集，清末民初西南大集',
    modernFeature: '县西南部农副产品、板材与纺织重镇，省道贯通',
    gazetteerNote: '地势平阔，为沭阳西南进入主城区的重要门户。',
  },
  {
    id: 'geo_township_xixu',
    name: '西圩乡',
    kind: 'township',
    adcode: '321322200',
    center: [119.053, 34.281],
    weight: 0.00042,
    fillColor: '#566e66',
    ancientLineage: '明清东北境圩田地带，东接灌云、北邻东海',
    modernFeature: '沭阳县现存唯一的「乡」级建制，保留浓郁苏北田园水圩风貌',
    gazetteerNote: '2025年区划中为全县6街道23镇1乡中独具特色的乡级行政单元。',
  },
];

// Sutherland-Hodgman half-plane polygon clipper: keeps points satisfying a*x + b*y <= c
function clipPolygonByHalfPlane(
  poly: [number, number][],
  a: number,
  b: number,
  c: number,
): [number, number][] {
  if (poly.length < 3) return [];
  const out: [number, number][] = [];
  const evalPt = (p: [number, number]) => a * p[0] + b * p[1] - c;

  for (let i = 0; i < poly.length; i++) {
    const curr = poly[i];
    const next = poly[(i + 1) % poly.length];
    const dCurr = evalPt(curr);
    const dNext = evalPt(next);
    const currInside = dCurr <= 1e-12;
    const nextInside = dNext <= 1e-12;

    if (currInside && nextInside) {
      out.push(next);
    } else if (currInside && !nextInside) {
      const denom = dCurr - dNext;
      if (Math.abs(denom) > 1e-15) {
        const t = dCurr / denom;
        out.push([curr[0] + t * (next[0] - curr[0]), curr[1] + t * (next[1] - curr[1])]);
      }
    } else if (!currInside && nextInside) {
      const denom = dCurr - dNext;
      if (Math.abs(denom) > 1e-15) {
        const t = dCurr / denom;
        out.push([curr[0] + t * (next[0] - curr[0]), curr[1] + t * (next[1] - curr[1])]);
      }
      out.push(next);
    }
  }
  return out;
}

function computePolygonCentroid(ring: [number, number][]): [number, number] {
  if (ring.length === 0) return [118.77, 34.13];
  let areaSum = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x0, y0] = ring[i];
    const [x1, y1] = ring[(i + 1) % ring.length];
    const cross = x0 * y1 - x1 * y0;
    areaSum += cross;
    cx += (x0 + x1) * cross;
    cy += (y0 + y1) * cross;
  }
  if (Math.abs(areaSum) < 1e-12) {
    const avgX = ring.reduce((s, p) => s + p[0], 0) / ring.length;
    const avgY = ring.reduce((s, p) => s + p[1], 0) / ring.length;
    return [avgX, avgY];
  }
  return [cx / (3 * areaSum), cy / (3 * areaSum)];
}

/**
 * 构建全县 30 镇街的标准 RFC 7946 GeoJSON FeatureCollection。
 * 现行版本优先使用 2021 年区划调整后的公开真实行政边界（GCJ-02）；
 * 加权 Voronoi（Power Diagram）仅在个别镇街缺少真实几何时兜底裁切，仍保持无缝隙零重叠。
 */
export function buildBuiltinTownshipsGeoJson(): TownshipGeoJsonCollection {
  const cosLat = Math.cos((34.13 * Math.PI) / 180);
  const toMetric = (p: [number, number]): [number, number] => [p[0] * cosLat, p[1]];
  const toGeo = (p: [number, number]): [number, number] => [p[0] / cosLat, p[1]];

  const basePolyMetric = MODERN_COUNTY_POLYGON.map(toMetric);
  const seedMetrics = SHUYANG_30_TOWNSHIP_SEEDS.map((s) => ({
    seed: s,
    m: toMetric(s.center),
  }));

  const features: TownshipGeoJsonFeature[] = seedMetrics.map(({ seed, m: pi }, i) => {
    let cell = basePolyMetric;
    const wi = seed.weight;
    const piSq = pi[0] * pi[0] + pi[1] * pi[1];

    for (let j = 0; j < seedMetrics.length; j++) {
      if (i === j) continue;
      const pj = seedMetrics[j].m;
      const wj = seedMetrics[j].seed.weight;
      const pjSq = pj[0] * pj[0] + pj[1] * pj[1];
      // Power diagram half-plane: |x - pi|^2 - wi <= |x - pj|^2 - wj
      // => 2*(pj - pi) · x <= |pj|^2 - |pi|^2 + wi - wj
      const a = 2 * (pj[0] - pi[0]);
      const b = 2 * (pj[1] - pi[1]);
      const c = pjSq - piSq + wi - wj;
      cell = clipPolygonByHalfPlane(cell, a, b, c);
      if (cell.length < 3) break;
    }

    const geoRing = cell.map(toGeo);
    const closedRing: [number, number][] =
      geoRing.length >= 3 ? [...geoRing, geoRing[0]] : [[...seed.center], [...seed.center], [...seed.center]];

    const centroid = geoRing.length >= 3 ? computePolygonCentroid(geoRing) : seed.center;
    // 真实行政边界优先：WGS84 源经 GCJ-02 转换后与县界同源；
    // Power Diagram 仅作为某镇街缺失真实几何时的兜底，保证 30 镇街永远完整。
    const realGeometry = REAL_TOWNSHIP_GEOMETRIES[seed.name];
    const center: [number, number] = realGeometry
      ? seed.center
      : [
          Number(((centroid[0] + seed.center[0]) / 2).toFixed(4)),
          Number(((centroid[1] + seed.center[1]) / 2).toFixed(4)),
        ];

    return {
      type: 'Feature',
      properties: {
        id: seed.id,
        name: seed.name,
        kind: seed.kind,
        adcode: seed.adcode,
        center,
        fillColor: seed.fillColor,
        ancientLineage: seed.ancientLineage,
        modernFeature: seed.modernFeature,
        gazetteerNote: seed.gazetteerNote,
        linkedSiteId: seed.linkedSiteId,
      },
      geometry: realGeometry
        ? (realGeometry as unknown as GeoJsonPolygonGeometry | GeoJsonMultiPolygonGeometry)
        : { type: 'Polygon', coordinates: [closedRing] },
    };
  });

  const realCount = features.filter((f) => Boolean(REAL_TOWNSHIP_GEOMETRIES[f.properties.name])).length;

  return {
    type: 'FeatureCollection',
    name:
      realCount === features.length
        ? '沭阳县30镇街真实行政边界（2021区划调整后·GCJ-02·6街道23镇1乡）'
        : `沭阳县30镇街GeoJSON区划（真实边界${realCount}/${features.length}，其余算法示意）`,
    source: 'builtin',
    features,
  };
}

export const BUILTIN_TOWNSHIPS_GEOJSON: TownshipGeoJsonCollection = buildBuiltinTownshipsGeoJson();

/**
 * 从 30 镇街真实行政边界拓扑合并提取同源县域外轮廓：
 * 剔除镇街之间的内部共享边（出现 2 次），将仅出现 1 次的外边首尾相连成闭合环。
 * 保证县域边界与乡域最外缘 0 偏差完全重合，彻底消除两套数据源叠加造成的错位重影。
 */
export function extractUnifiedCountyOuterRings(
  collection: TownshipGeoJsonCollection,
): [number, number][][] {
  const keyOf = (p: [number, number]) => `${p[0].toFixed(5)},${p[1].toFixed(5)}`;
  const edgeMap = new Map<string, { a: [number, number]; b: [number, number]; count: number }>();

  const addRing = (ring: [number, number][]) => {
    for (let i = 0; i < ring.length - 1; i++) {
      const a = ring[i];
      const b = ring[i + 1];
      const ka = keyOf(a);
      const kb = keyOf(b);
      if (ka === kb) continue;
      const ek = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
      const existing = edgeMap.get(ek);
      if (existing) existing.count += 1;
      else edgeMap.set(ek, { a, b, count: 1 });
    }
  };

  for (const feat of collection.features) {
    const polys =
      feat.geometry.type === 'Polygon'
        ? [feat.geometry.coordinates]
        : feat.geometry.coordinates;
    for (const poly of polys) {
      for (const ring of poly) {
        addRing(ring);
      }
    }
  }

  // 构建外边邻接表并追踪所有闭合外环
  const adj = new Map<string, Array<{ to: string; pt: [number, number]; edgeKey: string }>>();
  const outerEdges: string[] = [];
  for (const [ek, e] of edgeMap.entries()) {
    if (e.count !== 1) continue;
    outerEdges.push(ek);
    const ka = keyOf(e.a);
    const kb = keyOf(e.b);
    if (!adj.has(ka)) adj.set(ka, []);
    if (!adj.has(kb)) adj.set(kb, []);
    adj.get(ka)!.push({ to: kb, pt: e.b, edgeKey: ek });
    adj.get(kb)!.push({ to: ka, pt: e.a, edgeKey: ek });
  }

  const usedEdges = new Set<string>();
  const rings: [number, number][][] = [];

  for (const startKey of adj.keys()) {
    const startEdges = adj.get(startKey)!;
    for (const first of startEdges) {
      if (usedEdges.has(first.edgeKey)) continue;
      const startPtStr = startKey.split(',');
      const startPt: [number, number] = [Number(startPtStr[0]), Number(startPtStr[1])];
      const ring: [number, number][] = [startPt];
      usedEdges.add(first.edgeKey);
      let currKey = first.to;
      ring.push(first.pt);

      let guard = 0;
      while (currKey !== startKey && guard < outerEdges.length + 5) {
        guard += 1;
        const nextList = adj.get(currKey);
        if (!nextList) break;
        const next = nextList.find((n) => !usedEdges.has(n.edgeKey));
        if (!next) break;
        usedEdges.add(next.edgeKey);
        currKey = next.to;
        if (currKey !== startKey) ring.push(next.pt);
      }
      if (ring.length >= 3) rings.push(ring);
    }
  }

  // 按顶点数降序排列（首环即主县域外框）
  rings.sort((a, b) => b.length - a.length);
  return rings;
}

/** 预计算的同源县域外轮廓环（与 30 镇街真实行政边界 0 米偏差完全重合） */
export const UNIFIED_COUNTY_OUTER_RINGS: [number, number][][] =
  extractUnifiedCountyOuterRings(BUILTIN_TOWNSHIPS_GEOJSON);

const IMPORT_PALETTE = [
  '#8c2d19',
  '#2b506e',
  '#2d5e43',
  '#8b6834',
  '#4e5d6c',
  '#6c5840',
  '#3a6b82',
  '#5c6b48',
];

/**
 * 解析外部上传的标准行政区划 GeoJSON（支持天地图/民政/QGIS导出的 Polygon & MultiPolygon）
 * 自动按名称匹配内置沭阳县志考据词条，未匹配区划则自动生成规范元信息
 */
export function parseExternalTownshipGeoJson(rawText: string): {
  collection: TownshipGeoJsonCollection | null;
  error?: string;
} {
  try {
    const parsed = JSON.parse(rawText) as {
      type?: string;
      name?: string;
      features?: Array<{
        type?: string;
        properties?: Record<string, unknown>;
        geometry?: { type?: string; coordinates?: unknown };
      }>;
    };

    if (!parsed || parsed.type !== 'FeatureCollection' || !Array.isArray(parsed.features)) {
      return {
        collection: null,
        error: '文件不是有效的 GeoJSON FeatureCollection（需包含 type: "FeatureCollection" 与 features 数组）。',
      };
    }

    const features: TownshipGeoJsonFeature[] = [];
    parsed.features.forEach((f, idx) => {
      const geomType = f?.geometry?.type;
      if (geomType !== 'Polygon' && geomType !== 'MultiPolygon') return;

      const props = f.properties || {};
      const rawName = String(
        props.name ?? props.NAME ?? props.XZQMC ?? props.镇街名 ?? props.title ?? `区划单元 ${idx + 1}`,
      ).trim();

      const matchedSeed = SHUYANG_30_TOWNSHIP_SEEDS.find(
        (s) => s.name === rawName || rawName.includes(s.name.replace(/(街道|镇|乡)$/, '')),
      );

      const firstRing: [number, number][] =
        geomType === 'Polygon'
          ? ((f.geometry!.coordinates as [number, number][][])[0] || [])
          : ((f.geometry!.coordinates as [number, number][][][])[0]?.[0] || []);

      if (firstRing.length < 3) return;
      const centroid = computePolygonCentroid(firstRing);
      const inferredKind: TownshipKind = rawName.endsWith('街道')
        ? 'street'
        : rawName.endsWith('乡')
          ? 'township'
          : 'town';

      features.push({
        type: 'Feature',
        properties: {
          id: matchedSeed?.id || `imported_geo_${idx}`,
          name: rawName,
          kind: matchedSeed?.kind || inferredKind,
          adcode: String(props.adcode ?? props.ADCODE ?? matchedSeed?.adcode ?? `321322${String(idx + 1).padStart(3, '0')}`),
          center: [Number(centroid[0].toFixed(4)), Number(centroid[1].toFixed(4))],
          fillColor: matchedSeed?.fillColor || IMPORT_PALETTE[idx % IMPORT_PALETTE.length],
          ancientLineage:
            matchedSeed?.ancientLineage || '外部导入测绘级行政区划边界，可叠印古今县界与历史治所参照。',
          modernFeature:
            matchedSeed?.modernFeature ||
            (typeof props.description === 'string' ? props.description : '外部 GeoJSON 标准行政区划单元。'),
          gazetteerNote:
            matchedSeed?.gazetteerNote || '已通过 RFC 7946 标准 GeoJSON 解析引擎加载。',
          linkedSiteId: matchedSeed?.linkedSiteId,
        },
        geometry:
          geomType === 'Polygon'
            ? {
                type: 'Polygon',
                coordinates: f.geometry!.coordinates as [number, number][][],
              }
            : {
                type: 'MultiPolygon',
                coordinates: f.geometry!.coordinates as [number, number][][][],
              },
      });
    });

    if (features.length === 0) {
      return {
        collection: null,
        error: '未在 GeoJSON 中检测到有效的 Polygon 或 MultiPolygon 行政边界要素。',
      };
    }

    return {
      collection: {
        type: 'FeatureCollection',
        name: parsed.name || `已导入外部标准 GeoJSON（${features.length} 个区划）`,
        source: 'imported',
        features,
      },
    };
  } catch {
    return {
      collection: null,
      error: 'JSON 解析失败，请确认上传的是标准 UTF-8 编码的 .geojson 或 .json 文件。',
    };
  }
}

export function exportTownshipGeoJsonString(collection: TownshipGeoJsonCollection): string {
  return JSON.stringify(collection, null, 2);
}
