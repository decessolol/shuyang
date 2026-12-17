export interface StoryAct {
  actNumber: number;
  id: string;
  yearLabel: string;
  placeName: string;
  title: string;
  coord: [number, number]; // GCJ-02 [lng, lat]
  zoom: number;
  narrative: string;
  quote: string;
  quoteSource: string;
  modernCorrespondence: string;
  linkedSiteId?: string;
  characterImage: string;
  characterName: string;
  characterSide: 'left' | 'right';
  secondaryCharacterImage?: string;
  secondaryCharacterName?: string;
  dialogue: string;
  cameraFocus: string;
  /** 可选单幕独立舞台画卷（未提供时沿用剧目主画卷并结合景别/天时滤镜区分各幕） */
  stageBg?: string;
}

export interface HistoricalStoryline {
  id: string;
  title: string;
  shortTitle: string;
  eraTag: string;
  protagonist: string;
  accentColor: string;
  overview: string;
  routeCoords: [number, number][];
  acts: StoryAct[];
  stageBg: string;
  atmosphere: 'rain' | 'wisteria' | 'embers' | 'dawn';
  /** 公版配图（方案A：仅剧场卡片配少量公版图） */
  artImage?: string;
  artCaption?: string;
  artCredit?: string;
}

/**
 * 四大人物与事件时空剧场（严格依托《沭阳县志》《梦溪笔谈》《小仓山房诗集》《王师心墓志铭》及现代治水实录）
 */
export const HISTORICAL_STORYLINES: HistoricalStoryline[] = [
  {
    id: 'story_shenkuo',
    title: '沈括主簿治水线',
    shortTitle: '沈括治水',
    eraTag: '北宋至和元年（1054）',
    protagonist: '沈括 · 沭阳主簿',
    accentColor: '#2b506e',
    overview:
      '北宋科学巨匠沈括二十四岁时初仕海州沭阳县主簿，亲自踏勘并疏浚老沭河水患、筑「百渠九堰」（今章集街道八庙街即第八堰生祠所在），其治水与格物实践日后熔铸进千古名著《梦溪笔谈》。',
    artImage: '/theater-art/shenkuo.jpg',
    artCaption: '沈括人物线描像（18 世纪，作者不详）',
    artCredit: '公版 · Wikimedia Commons / Shen Kua sketch',
    stageBg: '/theater/bg_shenkuo.jpg',
    atmosphere: 'rain',
    routeCoords: [
      [118.7746, 34.1351],
      [118.810, 34.205],
      [118.818, 34.142],
      [118.845, 34.358],
    ],
    acts: [
      {
        actNumber: 1,
        id: 'sk_act_1',
        yearLabel: '北宋皇祐六年 / 至和元年（1054）',
        placeName: '沭阳县衙（今城内紫藤花园）',
        title: '二十四岁初仕沭阳主簿',
        coord: [118.7746, 34.1351],
        zoom: 15.0,
        narrative:
          '年方二十四岁的沈括以父荫授海州沭阳县主簿，开启仕途首站，掌全县户籍、赋税与水利农事。初抵沭阳，目睹沂沭下游地势低洼、水涝频仍，遂亲赴水畔实测地势、筹划疏浚。',
        quote: '“以父任，为沭阳主簿。县依沭水，乃浚故道，得良田七千顷。”',
        quoteSource: '《宋史·沈括传》及《沭阳县志》治水史实综录',
        modernCorrespondence: '今沭城街道城内大街老县衙片区，距今已有九百七十余年。',
        linkedSiteId: 'site_shucheng',
        characterImage: '/theater/char_shenkuo.png',
        characterName: '沈括 · 沭阳主簿',
        characterSide: 'left',
        dialogue: '“县依沭水，地卑多潦，必先实测水势高下，方敢言疏浚。”',
        cameraFocus: '36% 52%',
      },
      {
        actNumber: 2,
        id: 'sk_act_2',
        yearLabel: '至和元年—二年（1054—1055）',
        placeName: '老沭河与章集「百渠九堰 · 八庙」',
        title: '筑百渠九堰，民立生祠「八庙」',
        coord: [118.810, 34.205],
        zoom: 13.0,
        narrative:
          '沈括沿老沭河疏浚故道、修筑「百渠九堰」导水灌溉，化大片涝洼为良田。百姓感念其德政，在第八道堰上建生祠祭祀，后称「八堰庙」或「八庙」（今章集街道八庙街）。',
        quote: '“凡治水必先察地势高下，顺其就下之性而疏导之。”',
        quoteSource: '《梦溪笔谈·官政》水利思想参证',
        modernCorrespondence: '今章集街道八庙街及柴米河沿线古灌渠遗址带。',
        linkedSiteId: 'cult_shenkuo',
        characterImage: '/theater/char_shenkuo.png',
        characterName: '沈括 · 沭阳主簿',
        characterSide: 'right',
        dialogue: '“沿老沭设百渠九堰，蓄泄两便，七千顷斥卤可望膏腴。”',
        cameraFocus: '62% 54%',
      },
      {
        actNumber: 3,
        id: 'sk_act_3',
        yearLabel: '北宋元丰至元祐间',
        placeName: '今梦溪街道（纪念命名）',
        title: '梦溪遗韵，化作新城名片',
        coord: [118.818, 34.142],
        zoom: 12.2,
        narrative:
          '沈括晚年居润州梦溪园写成《梦溪笔谈》，其中多处追记苏北海州、沭阳一带的地貌、风俗与物产。2013年沭阳撤镇设街道时，特将县行政中心所在新城命名为「梦溪街道」，以志宋贤德政。',
        quote: '“昔在海州沭阳，见水退沙积，物象奇异，辄笔记之。”',
        quoteSource: '《沭阳县志·人物与地名考》综录',
        modernCorrespondence: '今梦溪街道、梦溪植物园及苏州东路政务中轴。',
        linkedSiteId: 'sub_mengxi',
        characterImage: '/theater/char_shenkuo.png',
        characterName: '沈括 · 著《梦溪笔谈》',
        characterSide: 'left',
        dialogue: '“三十载后居梦溪写笔谈，犹念当年沭阳沙积水痕。”',
        cameraFocus: '50% 44%',
      },
      {
        actNumber: 4,
        id: 'sk_act_4',
        yearLabel: '格物行迹延伸',
        placeName: '县北韩山与孤山丘陵',
        title: '北望韩山孤丘，格致苏北地脉',
        coord: [118.845, 34.358],
        zoom: 11.4,
        narrative:
          '在广袤的沂沭冲积平原北缘，韩山（海拔70米）与孤山兀然崛起。沈括素好地质与矿脉考察，在沭阳任职期间足迹遍及乡野，留心观察冲积平原与鲁南残丘的交接地貌。',
        quote: '“平原千里，惟北境韩山、孤山隆起，俯瞰沭水东注。”',
        quoteSource: '1997版《沭阳县志·地理志·山脉》',
        modernCorrespondence: '今韩山镇韩山地质风貌区，为沭阳全县制高点。',
        linkedSiteId: 'cult_hanshan',
        characterImage: '/theater/char_shenkuo.png',
        characterName: '沈括 · 格物勘山',
        characterSide: 'right',
        dialogue: '“千里平川忽然孤峰青翠，可见古海陆变迁之迹。”',
        cameraFocus: '72% 38%',
      },
    ],
  },
  {
    id: 'story_yuanmei',
    title: '袁枚知县风雅线',
    shortTitle: '袁枚知县',
    eraTag: '清乾隆八—十年（1743—1745）',
    protagonist: '袁枚 · 沭阳知县',
    accentColor: '#8c2d19',
    overview:
      '「乾隆三大家」之首袁枚二十八岁出任沭阳知县，主政两年间革除积弊、轻刑劝农、大旱赈灾，并在县署手植紫藤、赋诗数十首，把偏远的苏北「船城」写进了清代文学史。',
    artImage: '/theater-art/yuanmei.png',
    artCaption: '袁枚画像（《清代学者像传》，清·叶衍兰摹）',
    artCredit: '公版 · Wikimedia Commons',
    stageBg: '/theater/bg_yuanmei.jpg',
    atmosphere: 'wisteria',
    routeCoords: [
      [118.7746, 34.1351],
      [118.774203, 34.133891],
      [118.78127, 34.13068],
      [118.77402, 34.13340],
    ],
    acts: [
      {
        actNumber: 1,
        id: 'ym_act_1',
        yearLabel: '清乾隆八年（1743）秋',
        placeName: '船城县署 · 紫藤花园（袁枚手植藤）',
        title: '才子赴任，县署手植大紫藤',
        coord: [118.7746, 34.1351],
        zoom: 15.6,
        narrative:
          '翰林出身的袁枚由溧水调任沭阳知县。他革除衙门陋规、坐堂听讼不事严刑，公余在县署后堂亲手栽下一株紫藤，并邀文士雅集，使古船城文风大振。',
        quote: '“小县如舟稳，官清似水闲。手栽藤一架，留荫沭阳山。”',
        quoteSource: '袁枚《小仓山房诗集》及《沭阳县志·艺文》参录',
        modernCorrespondence: '今沭城街道紫藤花园小区内（老城内城内大街北侧旧县衙实址）。',
        linkedSiteId: 'cult_yuanmei',
        characterImage: '/theater/char_yuanmei.png',
        characterName: '袁枚 · 沭阳知县',
        characterSide: 'left',
        dialogue: '“衙斋公余，手栽紫藤一架；小县如舟稳，正好与民同安。”',
        cameraFocus: '68% 54%',
      },
      {
        actNumber: 2,
        id: 'ym_act_2',
        yearLabel: '乾隆九年（1744）春',
        placeName: '迎薰门（船城正南门）',
        title: '出迎薰门劝农，体恤水乡疾苦',
        coord: [118.774203, 34.133891],
        zoom: 15.8,
        narrative:
          '乾隆年间沭阳时有旱蝗与客水交侵，袁枚常轻车简从出迎薰门巡视田亩，减免杂派、放赈救荒，所撰《沭阳劝农》与多通判词宽厚明快，至今脍炙人口。',
        quote: '“出城看麦色，十里见炊烟。但愿无水旱，长作太平官。”',
        quoteSource: '乾隆《沭阳县志》艺文辑录',
        modernCorrespondence: '今北京北路与扬州路交汇处、老沭河北岸（2019实址复建迎薰门）。',
        linkedSiteId: 'gate_yingxun',
        characterImage: '/theater/char_yuanmei.png',
        characterName: '袁枚 · 出城劝农',
        characterSide: 'right',
        dialogue: '“轻车出迎薰门过文峰桥，但见十里炊烟麦浪，最慰人心。”',
        cameraFocus: '56% 52%',
      },
      {
        actNumber: 3,
        id: 'ym_act_3',
        yearLabel: '乾隆九年（1744）秋',
        placeName: '承晖门（正东门·船尾）',
        title: '登东城承晖门，赋咏船城秋色',
        coord: [118.78127, 34.13068],
        zoom: 15.6,
        narrative:
          '船城正东承晖门外临东兴桥（今长荣桥）与老沭河水色，东出即今高德实存的东关大街。袁枚每于秋日登城东望，既赞「城如航船」之奇巧，亦忧城垣屡经地震与水患后的修缮重任（二十余年后乾隆三十一年遂大修砖城）。',
        quote: '“城形似画舫，东启承晖门。河声绕郭去，秋意满淮村。”',
        quoteSource: '清代《沭阳县志·城池艺文》',
        modernCorrespondence: '今城内大街东首与上海北路交汇处（古承晖门遗址，东接东关大街）。',
        linkedSiteId: 'gate_chenghui',
        characterImage: '/theater/char_yuanmei.png',
        characterName: '袁枚 · 登城赋诗',
        characterSide: 'left',
        dialogue: '“登东垣望城廓宛若画舫行波，秋水环郭，真淮北胜境。”',
        cameraFocus: '35% 44%',
      },
      {
        actNumber: 4,
        id: 'ym_act_4',
        yearLabel: '乾隆十年（1745）',
        placeName: '文峰桥与前沭河渡口',
        title: '调任江宁，《沭阳移居》别父老',
        coord: [118.77402, 34.13340],
        zoom: 15.2,
        narrative:
          '乾隆十年袁枚奉调江宁（南京），离任之日沭阳百姓沿城南前沭河与南关荡送行。多年后他在南京随园仍屡屡追忆沭阳风土，称沭阳为自己仕途最富真情之地。',
        quote: '“去官犹作沭阳梦，十载怀人一叶舟。”',
        quoteSource: '袁枚《小仓山房诗集》',
        modernCorrespondence: '今迎薰门正南北京北路跨老沭河文峰桥与南关荡片区。',
        linkedSiteId: 'site_shucheng',
        characterImage: '/theater/char_yuanmei.png',
        characterName: '袁枚 · 移居别民',
        characterSide: 'right',
        dialogue: '“父老沿沭水相送数里，此后虽居金陵随园，梦里常返此舟城。”',
        cameraFocus: '44% 62%',
      },
    ],
  },
  {
    id: 'story_songjiang',
    title: '宋江兵败沭阳战报',
    shortTitle: '宋江战报',
    eraTag: '北宋宣和三年（1121年2—5月）',
    protagonist: '王师心 · 沭阳县尉 vs 宋江',
    accentColor: '#7c2d12',
    overview:
      '真实历史中的宋江并未只在梁山泊——宣和三年（1121），宋江三十六人横行齐魏、攻克淮阳军后挥师东南直扑沭阳，却在沭阳境上遭年轻县尉王师心设伏大败，被迫自桑墟夺船东遁海州终至投降。',
    artImage: '/theater-art/songjiang.jpg',
    artCaption: '宋江绣像（《绣像第五才子书水浒传》，明刊本）',
    artCredit: '公版 · Wikimedia Commons',
    stageBg: '/theater/bg_songjiang.jpg',
    atmosphere: 'embers',
    routeCoords: [
      [118.01, 34.31],
      [118.7746, 34.1351],
      [119.055, 34.236],
      [119.16, 34.57],
    ],
    acts: [
      {
        actNumber: 1,
        id: 'sj_act_1',
        yearLabel: '宣和三年（1121）二月',
        placeName: '淮阳军（今邳州旧城）',
        title: '第一幕：宋江攻取淮阳军，锋芒直指沭阳',
        coord: [118.01, 34.31],
        zoom: 10.2,
        narrative:
          '宋江率众转战京东、淮南，宣和三年二月攻下重镇淮阳军，官军望风披靡。宋江随即率军东进，企图沿沂沭通道突袭海州沭阳县，经水路东出大海。',
        quote: '“淮南盗宋江等犯淮阳军，遣将讨捕，又犯京东、江北，入楚、海州界。”',
        quoteSource: '《宋史·徽宗本纪》宣和三年二月条',
        modernCorrespondence: '今徐州邳州市古邳镇一带，位于沭阳正西偏北。',
        linkedSiteId: 'sj_huaiyang',
        characterImage: '/theater/char_songjiang.png',
        characterName: '宋江 · 起义军首领',
        characterSide: 'left',
        dialogue: '“淮阳军既破，急沿沂沭东取沭阳，寻舟入海！”',
        cameraFocus: '35% 50%',
      },
      {
        actNumber: 2,
        id: 'sj_act_2',
        yearLabel: '宣和三年（1121）春',
        placeName: '沭阳境上（今沭城及西北要道）',
        title: '第二幕：县尉王师心设伏迎击，大败宋江',
        coord: [118.7746, 34.1351],
        zoom: 11.4,
        narrative:
          '危急关头，沭阳县尉王师心临危不惧，率县兵民壮出城迎敌，巧用地形设伏突击，一战击溃连胜之宋江义军，迫使宋江放弃夺取沭阳县城，全线溃退。',
        quote: '“剧贼宋江啸聚亡命，剽掠山东一路，州县望风奔溃。公为沭阳尉，逆击于境上，大败之，贼遂不敢犯境。”',
        quoteSource: '南宋《王师心墓志铭》（《全宋文》收录）',
        modernCorrespondence: '今沭阳县城及西北部古道一带，此战为正史明确记载之沭阳捷报。',
        linkedSiteId: 'sj_shuyang',
        characterImage: '/theater/char_wangshixin.png',
        characterName: '王师心 · 沭阳县尉',
        characterSide: 'right',
        secondaryCharacterImage: '/theater/char_songjiang.png',
        secondaryCharacterName: '宋江（溃退）',
        dialogue: '“守土有责，岂容兵锋踏破沭阳！伏兵四起，迎击于境上！”',
        cameraFocus: '54% 48%',
      },
      {
        actNumber: 3,
        id: 'sj_act_3',
        yearLabel: '宣和三年（1121）四月',
        placeName: '沭阳东境 · 桑墟镇',
        title: '第三幕：溃走桑墟，仓皇夺船东遁',
        coord: [119.055, 34.236],
        zoom: 11.6,
        narrative:
          '在沭阳受挫后，宋江无法立足内陆，急率残部向东溃退至沭阳东境水乡桑墟（今桑墟镇），依托河湖港汊夺取舟楫，向东北方向的海州海岸遁走。',
        quote: '“宋江败走桑墟，沿水东窜，直趋海州。”',
        quoteSource: '民国《重修沭阳县志》及1997版《沭阳县志·大事记》',
        modernCorrespondence: '今沭阳县东部桑墟镇，新沂河东段出境处。',
        linkedSiteId: 'sj_sangxu',
        characterImage: '/theater/char_songjiang.png',
        characterName: '宋江 · 桑墟夺舟',
        characterSide: 'left',
        dialogue: '“沭阳县兵设伏骤猛，速退至桑墟芦荡抢船，直趋海州海岸！”',
        cameraFocus: '48% 58%',
      },
      {
        actNumber: 4,
        id: 'sj_act_4',
        yearLabel: '宣和三年（1121）五月',
        placeName: '海州（今连云港海州区）',
        title: '第四幕：张叔夜焚舟设伏，宋江受降',
        coord: [119.16, 34.57],
        zoom: 10.2,
        narrative:
          '宋江抵达海州后，知州张叔夜早已募死士千人设伏城外，遣轻兵诱战并焚毁宋江所乘大船。退路既断，宋江被迫率众投降，轰动北宋的起义自此落幕。',
        quote: '“叔夜使间者觇所向，贼径趋海濒，劫钜舟十余，载卤获。于是募死士得千人，设伏近城，出轻兵距海，诱之战，先匿壮卒海旁，伺兵合，举火焚其舟，贼闻之，皆无斗志，伏兵乘之，擒其副贼，江乃降。”',
        quoteSource: '《宋史·张叔夜传》',
        modernCorrespondence: '今连云港市海州区，距沭阳桑墟东北约45公里。',
        linkedSiteId: 'sj_haizhou',
        characterImage: '/theater/char_zhangshuye.png',
        characterName: '张叔夜 · 海州知州',
        characterSide: 'right',
        dialogue: '“壮士已伏海旁，待贼离舟即举火焚船；断其归路，江必降！”',
        cameraFocus: '70% 45%',
      },
    ],
  },
  {
    id: 'story_daoshuzhengyi',
    title: '1950 导沭整沂大治水',
    shortTitle: '导沭整沂',
    eraTag: '1949—1953 · 新中国治水史诗',
    protagonist: '百万苏北民工 · 新沂河开挖工程',
    accentColor: '#2d5e43',
    overview:
      '自明清黄河夺淮以来，沂河、沭河「洪水走廊」屡屡漫灌沭阳，「十年九淹」成为数百年梦魇。1949至1953年，党和政府发动数十万苏北民工开挖新沂河、淮沭新河与沭新河，彻底改写了沭阳的地理命运。',
    artImage: '/theater-art/daoshu-group.jpg',
    artCaption: '导沭整沂工程施工群像：民工以肩挑车推开挖河道',
    artCredit: '百度图片检索 · 史料老照片',
    stageBg: '/theater/bg_daoshuzhengyi.jpg',
    atmosphere: 'dawn',
    // 幕次坐标严格按年份先后：嶂山(1949) → 新河(1950) → 桑墟出海(1953 竣工) → 城西北枢纽(1958 配套)
    routeCoords: [
      [118.298, 34.112],
      [118.655, 34.158],
      [119.055, 34.236],
      [118.775, 34.173],
      [118.718, 34.167],
    ],
    acts: [
      {
        actNumber: 1,
        id: 'ds_act_1',
        yearLabel: '1949年冬—1950年',
        placeName: '骆马湖东岸 · 嶂山节制闸',
        title: '第一幕：锁钥骆马湖，定桩嶂山闸',
        coord: [118.298, 34.112],
        zoom: 11.1,
        narrative:
          '自山东沂蒙山区奔涌南下的沂河汇入骆马湖后，历史上缺乏独立入海尾闾，汛期洪水东决即淹没新沂、沭阳全境。导沭整沂工程以骆马湖东岸嶂山为起点，开辟人工入海大通道。',
        quote: '“导沭整沂工程以骆马湖嶂山为起点，新开入海河道，分泄沂河洪峰。”',
        quoteSource: '1997版《沭阳县志·水利志》',
        modernCorrespondence: '今宿迁骆马湖东南岸嶂山节制闸，新沂河零公里起点。',
        characterImage: '/theater/char_daoshu_workers.png',
        characterName: '苏北治水民工',
        characterSide: 'left',
        dialogue: '“从嶂山闸定下第一根桩，就要给千年洪水走廊劈出东入黄海的新路！”',
        cameraFocus: '28% 55%',
      },
      {
        actNumber: 2,
        id: 'ds_act_2',
        yearLabel: '1950年春—1951年',
        placeName: '新沂河沭阳西段（新河镇—扎下）',
        title: '第二幕：十万民工肩挑背扛，筑就千里长堤',
        coord: [118.655, 34.158],
        zoom: 11.7,
        narrative:
          '沭阳全县动员十余万民工奔赴工地，在严冬风雪中凭铁锹、扁担与独轮车，挖出宽阔笔直的新沂河干道，河道纵贯县境中部偏北，今日「新河镇」即因新沂河工程而得名。',
        quote: '“数十万治水大军战严寒、克冰冻，两冬三春而成新沂河干流，沭阳遂免客水肆虐。”',
        quoteSource: '1997版《沭阳县志·大事记》1950—1953年条',
        modernCorrespondence: '今新河镇、扎下镇与沭城街道北缘新沂河大堤。',
        characterImage: '/theater/char_daoshu_workers.png',
        characterName: '十万治水大军',
        characterSide: 'right',
        dialogue: '“一担泥土一寸堤，再冷的北风也挡不住咱开出新沂河！”',
        cameraFocus: '52% 52%',
      },
      {
        actNumber: 3,
        id: 'ds_act_3',
        yearLabel: '1953年全线竣工',
        placeName: '桑墟东出境 · 直趋燕尾港入海',
        title: '第三幕：洪波安澜东入海，开启现代沭阳新篇',
        coord: [119.055, 34.236],
        zoom: 11.2,
        narrative:
          '新沂河经沭城北、七雄、李恒、桑墟东出沭阳境，穿过灌云、灌南于燕尾港注入黄海。自此「洪水走廊」化作生态长廊，支撑起今日近两百万人口的苏北第一人口大县。',
        quote: '“新沂河全长146公里，经桑墟东入灌云灌南达黄海，千年水患始得根治。”',
        quoteSource: '1997版《沭阳县志·水系概览》',
        modernCorrespondence: '今桑墟镇新沂河出境段及青伊湖周边灌区。',
        linkedSiteId: 'sj_sangxu',
        characterImage: '/theater/char_daoshu_workers.png',
        characterName: '导沭整沂建设者',
        characterSide: 'left',
        dialogue: '“看这百里长堤驯服洪波安澜东去，往后咱沭阳岁岁是粮仓花乡！”',
        cameraFocus: '72% 48%',
      },
      {
        actNumber: 4,
        id: 'ds_act_4',
        yearLabel: '1958—1960年代配套',
        placeName: '县城西北 · 淮沭新河与沭新河枢纽',
        title: '第四幕：纵横成网，变水害为水利',
        coord: [118.718, 34.167],
        zoom: 12.1,
        narrative:
          '继新沂河竣工后，又相继开挖南北走向的淮沭新河与东北走向的沭新河，于县城西北交汇成「十字」水利枢纽——旱可引淮北调、涝可顺新沂河东泄入海，沭阳从此成为苏北稳产大粮仓与花木之乡。',
        quote: '“新沂河、淮沭新河、沭新河交汇于城西北，排灌自如，岁获丰稔。”',
        quoteSource: '《沭阳县志·水利工程志》',
        modernCorrespondence: '今沭阳县城西北新沂河、淮沭新河、沭新河三河交汇枢纽。',
        linkedSiteId: 'sub_shucheng',
        characterImage: '/theater/char_daoshu_workers.png',
        characterName: '淮沭水利枢纽建设者',
        characterSide: 'right',
        dialogue: '“三河交汇成网，旱能引调、涝能排泄，水害终于化作千秋水利！”',
        cameraFocus: '48% 42%',
      },
    ],
  },
];
