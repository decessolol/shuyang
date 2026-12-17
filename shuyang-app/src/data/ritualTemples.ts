/* 明清《康熙重修沭阳县志》《民国重修沭阳县志》《淮安府志》《古今图书集成·职方典》
   沭阳城池礼制核心建筑今昔对照与十八处官方/民俗坛庙祠祀 SSOT。 */

export interface QingCoreBuildingContrast {
  id: string;
  historicName: string;
  gazetteerDirection: string;
  modernLocation: string;
  preservationAndLineage: string;
  siteId?: string;
  landmark3dId?: string;
}

export interface RitualTempleEntry {
  id: string;
  name: string;
  aliases?: string[];
  category: '官方三大祭坛' | '城郭官祀主庙' | '学宫与署内附祀' | '县域乡土坛庙';
  gazetteerDirection: string;
  eraAndFunction: string;
  modernMapping: string;
  townshipId?: string;
  siteId?: string;
  landmark3dId?: string;
  sourceNote: string;
}

/** 清代四大礼制坐标今昔精准对照表（县衙、文庙儒学、城隍庙、右社社稷坛） */
export const QING_CORE_BUILDING_CONTRASTS: QingCoreBuildingContrast[] = [
  {
    id: 'contrast_yamen',
    historicName: '沭阳县衙（县署 · 袁公藤）',
    gazetteerDirection: '老城中轴偏北，坐北朝南',
    modernLocation: '沭城街道紫藤花园小区（城内大街155号北侧、公园西路南侧）',
    preservationAndLineage:
      '民国及建国初期沿用为沭阳县政府大院，后改建为住宅小区。小区内至今完整保留清乾隆八年（1743）时任知县袁枚亲手栽植的「袁枚手植藤」（袁公藤），为宿迁市重点文物保护单位。',
    siteId: 'relic_xianshu',
    landmark3dId: 'lm_yamen',
  },
  {
    id: 'contrast_wenmiao',
    historicName: '文庙与儒学（沭阳县学 · 左庙）',
    gazetteerDirection: '万历三十三年（1605）复迁回城南故址（位于县治东南方，契合「左庙」）',
    modernLocation: '城内大街与四老巷交汇处东侧（扬州路北侧、老沭河北岸、聚奎门北侧一带）',
    preservationAndLineage:
      '洪武三年（1370）冯益草创，嘉靖四年（1525）蒋旸迁城内，万历三十三年（1605）萧鸣盛复城南，康熙十二年（1673）张奇抱鼎建（胡简敬撰碑记）。1948年秋沭阳县立建陵小学（今江苏省沭阳实验小学前身）迁入原学宫旧址办学，1951年迁公园西路；原大成殿、明伦堂已拆改，现为老城区居民区与沿街商铺。',
    siteId: 'relic_dachengdian',
    landmark3dId: 'lm_wenmiao',
  },
  {
    id: 'contrast_chenghuang',
    historicName: '沭阳城隍庙',
    gazetteerDirection: '县治南半里（县衙南侧偏西）',
    modernLocation: '城内大街中段南侧（原老沭城派出所及老公安局驻地一带，西侧及后方即吕府与四老巷片区）',
    preservationAndLineage:
      '明洪武初封「鉴察司民城隍显佑伯」，新官到任须先斋宿；清中期绅商捐资增建后大殿及东西两庑前厢楼，同治十年（1871）万叶封重修。1920年前后曾借戏台演文明新戏；1928年改作县党部办公地，1948年后长期作为沭阳县公安局、沭城派出所及拘留所驻地，后逐步改建。',
    siteId: 'relic_chenghuangmiao',
    landmark3dId: 'lm_chenghuang',
  },
  {
    id: 'contrast_shejitan',
    historicName: '右社（社稷坛）',
    gazetteerDirection: '县治西三里（《古今图书集成》引旧志，契合「左庙右社」之右西方位）',
    modernLocation: '老城西门（宣义门，今柴沂北路与城内大街交汇处西侧）之外的西关片区西郊一带',
    preservationAndLineage:
      '明洪武初年奉诏建立露天方坛，每年春秋仲月上戊日知县亲往致祭五土之神（社）与五谷之神（稷）。随着现代城区向西拓展，该区域已融入今沭城街道西关片区的城市街区中。',
    siteId: 'relic_shejitan',
    landmark3dId: 'lm_shejitan',
  },
];

/** 明清《康熙重修沭阳县志》《淮安府志》《古今图书集成·职方典》卷748 十八处坛庙祠祀全录 */
export const SHUYANG_RITUAL_TEMPLES: RitualTempleEntry[] = [
  {
    id: 'rt_01_shejitan',
    name: '社稷坛',
    aliases: ['右社'],
    category: '官方三大祭坛',
    gazetteerDirection: '县治西三里（宣义门外西郊，契合「左庙右社」之右西）',
    eraAndFunction: '明洪武初奉诏建立，露天方坛。每年春秋仲月上戊日致祭五土之神（社）与五谷之神（稷）。',
    modernMapping: '今沭城街道西关片区西郊（柴沂北路以西一带）',
    townshipId: 'geo_sub_shucheng',
    siteId: 'relic_shejitan',
    landmark3dId: 'lm_shejitan',
    sourceNote: '《古今图书集成·职方典》卷748、《康熙重修沭阳县志》',
  },
  {
    id: 'rt_02_shanchuantan',
    name: '风云雷雨山川坛',
    aliases: ['南坛'],
    category: '官方三大祭坛',
    gazetteerDirection: '县治西南半里（亦称「南坛」）',
    eraAndFunction: '明洪武初建，合祀境内风云雷雨、山川及城隍神位，祈求风调雨顺、无水旱之灾。',
    modernMapping: '今老沭河南岸西南郊（迎薰门西南、沭城—南湖交界片区）',
    townshipId: 'geo_sub_shucheng',
    siteId: 'relic_shanchuantan',
    landmark3dId: 'lm_shanchuantan',
    sourceNote: '《古今图书集成·职方典》卷748、《康熙重修沭阳县志》',
  },
  {
    id: 'rt_03_yilitan',
    name: '邑厉坛',
    aliases: ['厉坛'],
    category: '官方三大祭坛',
    gazetteerDirection: '《康熙志》等载「县治西一里（一说城北郊）」，《职方典》载「在治北半里」',
    eraAndFunction: '明洪武九年（1376）知县陈本立建。清明、中元（七月十五）、十月朔日祭祀境内无主孤魂，须迎城隍神主坛监察。',
    modernMapping: '今沭城老城北护城河外至城西近郊一带',
    townshipId: 'geo_sub_shucheng',
    siteId: 'relic_yilitan',
    landmark3dId: 'lm_yilitan',
    sourceNote: '《康熙重修沭阳县志》、《古今图书集成·职方典》卷748',
  },
  {
    id: 'rt_04_chenghuang',
    name: '城隍庙',
    category: '城郭官祀主庙',
    gazetteerDirection: '县治南半里（县衙南侧偏西）',
    eraAndFunction: '明洪武初定制封「鉴察司民城隍显佑伯」，新任知县须先斋宿；清中期绅商增建后大殿及东西两庑前厢楼，1871年重修。',
    modernMapping: '今城内大街中段南侧（原老沭城派出所及老公安局驻地一带）',
    townshipId: 'geo_sub_shucheng',
    siteId: 'relic_chenghuangmiao',
    landmark3dId: 'lm_chenghuang',
    sourceNote: '《康熙重修沭阳县志》、沭阳吕氏文献、《职方典》卷748',
  },
  {
    id: 'rt_05_minghuan',
    name: '名宦祠',
    category: '学宫与署内附祀',
    gazetteerDirection: '附设于儒学学宫戟门左（东侧）',
    eraAndFunction: '奉祀历代主政沭阳有卓著循绩之外地或本籍职官，如建置、治水、兴学功臣，由官学春秋附祭。',
    modernMapping: '今城内大街与四老巷交汇处东侧原学宫旧址内',
    townshipId: 'geo_sub_shucheng',
    siteId: 'relic_dachengdian',
    landmark3dId: 'lm_wenmiao',
    sourceNote: '《淮安府志》、《古今图书集成·职方典》卷748',
  },
  {
    id: 'rt_06_xiangxian',
    name: '乡贤祠',
    category: '学宫与署内附祀',
    gazetteerDirection: '附设于儒学学宫戟门右（西侧）',
    eraAndFunction: '奉祀沭阳本籍德行、学术或勋业著闻、经题请核准入祀之历代先贤乡绅。',
    modernMapping: '今城内大街与四老巷交汇处东侧原学宫旧址内',
    townshipId: 'geo_sub_shucheng',
    siteId: 'relic_dachengdian',
    landmark3dId: 'lm_wenmiao',
    sourceNote: '《淮安府志》、《古今图书集成·职方典》卷748',
  },
  {
    id: 'rt_07_wenchang',
    name: '文昌祠',
    category: '学宫与署内附祀',
    gazetteerDirection: '附设于学宫儒学东南（魁星楼文运区）',
    eraAndFunction: '奉祀梓潼帝君（文昌神），与大成殿、魁星楼共为明清士子祈求科第文运之所。',
    modernMapping: '今城内大街与四老巷东侧学宫旧址东南角',
    townshipId: 'geo_sub_shucheng',
    siteId: 'relic_dachengdian',
    landmark3dId: 'lm_wenmiao',
    sourceNote: '《古今图书集成·职方典》卷748',
  },
  {
    id: 'rt_08_bala',
    name: '𧈢蜡庙',
    aliases: ['八蜡庙', '蜡庙'],
    category: '城郭官祀主庙',
    gazetteerDirection: '城郊农桑区（见载县志坛庙考）',
    eraAndFunction: '「𧈢」通「八」，即八蜡庙。每年岁末腊月官府率农合祭先啬、司啬、百种、农等八位农神，报赛岁功、祈免蝗旱。',
    modernMapping: '今沭城东南郊片区（遗址无存，据明清州县祀典归类）',
    townshipId: 'geo_sub_shucheng',
    siteId: 'relic_bala',
    landmark3dId: 'lm_bala_temple',
    sourceNote: '《古今图书集成·职方典》卷748、《淮安府志》',
  },
  {
    id: 'rt_09_tudi',
    name: '土地祠',
    category: '学宫与署内附祀',
    gazetteerDirection: '县署仪门东侧',
    eraAndFunction: '明清州县衙署标准配祀，立于县署仪门东侧，司县署本境土地平安与庶务顺遂。',
    modernMapping: '今紫藤花园小区（旧县衙仪门东对应范围）',
    townshipId: 'geo_sub_shucheng',
    siteId: 'relic_xianshu',
    landmark3dId: 'lm_yamen',
    sourceNote: '《古今图书集成·职方典》卷748、《淮安府志》',
  },
  {
    id: 'rt_10_mashen',
    name: '马神庙',
    category: '学宫与署内附祀',
    gazetteerDirection: '县署及驿马房近侧',
    eraAndFunction: '明清官办马政驿递例祀之庙，奉祀天驷房星马祖神，护佑官马驿马繁息无疫。',
    modernMapping: '今沭城老城紫藤花园县署近侧街区',
    townshipId: 'geo_sub_shucheng',
    siteId: 'relic_xianshu',
    landmark3dId: 'lm_yamen',
    sourceNote: '《古今图书集成·职方典》卷748、《淮安府志》',
  },
  {
    id: 'rt_11_qidu',
    name: '旗纛庙',
    category: '学宫与署内附祀',
    gazetteerDirection: '县署或演武武备区近侧',
    eraAndFunction: '明制武备官祀，每岁惊蛰、霜降祭祀军牙六纛之神，祈求武卫肃整、边邑安宁。',
    modernMapping: '今沭城街道老城武备校场相关片区（旧址无存）',
    townshipId: 'geo_sub_shucheng',
    siteId: 'relic_xianshu',
    landmark3dId: 'lm_yamen',
    sourceNote: '《古今图书集成·职方典》卷748、《淮安府志》',
  },
  {
    id: 'rt_12_chuwang',
    name: '楚王庙',
    category: '县域乡土坛庙',
    gazetteerDirection: '县治东北六十里韩山下',
    eraAndFunction: '志载「汉时建，明永乐九年重修」，依韩山祀楚地古王侯英灵，为沭阳东北境最古老的礼制古庙之一。',
    modernMapping: '今韩山镇韩山脚下',
    townshipId: 'geo_town_hanshan',
    siteId: 'relic_chuwangmiao',
    sourceNote: '《古今图书集成·职方典》卷748',
  },
  {
    id: 'rt_13_longwang',
    name: '龙王庙',
    category: '县域乡土坛庙',
    gazetteerDirection: '县治西五里张家沟（沭水至此分流处）',
    eraAndFunction: '立于县西五里张家沟沭水分流要津，祈祷行雨弭旱、护佑堤堰平澜，见明清治水祈雨祀典。',
    modernMapping: '今沭城西郊张家沟老沭河分流处一带',
    townshipId: 'geo_sub_shucheng',
    siteId: 'relic_longwangmiao',
    sourceNote: '《古今图书集成·职方典》卷748',
  },
  {
    id: 'rt_14_guandi',
    name: '关帝庙',
    category: '城郭官祀主庙',
    gazetteerDirection: '城内东北草巷口街北',
    eraAndFunction: '明清武庙官祀主庙，列国家中祀之列，兼受城厢商贾忠义崇奉（1997县志亦列「城区古建筑」）。',
    modernMapping: '今沭城街道老城东北部草巷口一带',
    townshipId: 'geo_sub_shucheng',
    siteId: 'relic_guandi',
    landmark3dId: 'lm_guandi_temple',
    sourceNote: '《古今图书集成·职方典》卷748、1997版《沭阳县志》',
  },
  {
    id: 'rt_15_qingyuan',
    name: '清源真君庙',
    category: '城郭官祀主庙',
    gazetteerDirection: '县治西六十余步',
    eraAndFunction: '奉祀清源妙道真君（治水护佑之神），距县衙极近，反映沭水频繁泛滥背景下官民对水神的祈佑。',
    modernMapping: '今紫藤花园小区（旧县衙）西侧数十步老城街区',
    townshipId: 'geo_sub_shucheng',
    siteId: 'relic_qingyuan',
    landmark3dId: 'lm_qingyuan_temple',
    sourceNote: '《古今图书集成·职方典》卷748',
  },
  {
    id: 'rt_16_dongyue',
    name: '东岳庙',
    category: '县域乡土坛庙',
    gazetteerDirection: '志载境内四处：治西北四十里阴平镇（元建）、治西北九十里（元建）、城南里许（明建）、治东北五里东流镇',
    eraAndFunction: '主祀东岳泰山神（天齐大生仁圣帝），元代以来广布阴平镇、东流镇及城南郊野，祈福消灾。',
    modernMapping: '分别对应今庙头镇（古阴平镇）、县境最西北边隅、南关近郊及东流镇方向',
    townshipId: 'geo_town_miaotou',
    siteId: 'relic_dongyuemiao',
    sourceNote: '《古今图书集成·职方典》卷748',
  },
  {
    id: 'rt_17_taishanxinggong',
    name: '泰山行宫',
    aliases: ['东岳庙以北九十里处泰山行宫'],
    category: '县域乡土坛庙',
    gazetteerDirection: '治北（东岳庙体系）九十里处（近青伊湖与北境古驿道）',
    eraAndFunction: '祀东岳泰山及碧霞元君（泰山行宫信仰），为沭阳北疆通往鲁南泰安香道与庙会节镇。',
    modernMapping: '今青伊湖镇 / 高墟—桑墟北疆九十里古道一带',
    townshipId: 'geo_town_qingyihu',
    siteId: 'relic_taishanxinggong',
    sourceNote: '《古今图书集成·职方典》卷748、《淮安府志》',
  },
  {
    id: 'rt_18_sanguanmiao',
    name: '三官庙',
    aliases: ['三官殿'],
    category: '县域乡土坛庙',
    gazetteerDirection: '沭阳县城厢及乡镇水陆聚落（1997县志亦载明万历三十五年三官殿铁钟）',
    eraAndFunction: '道教与民间合祀天官赐福、地官赦罪、水官解厄（三元大帝）的重要庙宇，历代均有修葺与铁钟遗存记载。',
    modernMapping: '今沭城街道及县境水乡传统聚落',
    townshipId: 'geo_sub_shucheng',
    siteId: 'relic_sanguanmiao',
    sourceNote: '《古今图书集成·职方典》卷748、1997版《沭阳县志》',
  },
];
