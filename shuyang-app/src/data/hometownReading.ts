// 经逐条编选的家乡短文。原始策划、待核事项和采访提纲留在协作目录，不随应用发布。
// 来源链接只在读者选择时打开。地方传说按传说叙述，问题均为采访建议。
export interface HometownReading {
  townCode: string;
  title: string;
  passage: string;
  keywords: string[];
  question: string;
  sources: Array<readonly [string,string]>;
}
const sources = {
  "ex0": [
    "中国江苏网 · 沭阳保护地名文化",
    "https://jsnews.jschina.com.cn/sq/a/202311/t20231117_3319902.shtml"
  ],
  "gov2": [
    "南湖街道 · 辖区简介",
    "https://shyxnhjdbsc.jszwfw.gov.cn/"
  ],
  "others": [
    "十字街道 · 辖区简介",
    "https://shyxszjdbsc.jszwfw.gov.cn/"
  ],
  "gov4": [
    "七雄街道 · 辖区简介",
    "https://shyxqxjdbsc.jszwfw.gov.cn/"
  ],
  "gov5:1": [
    "章集街道 · 辖区简介",
    "https://shyxzjjdbsc.jszwfw.gov.cn/"
  ],
  "gov6": [
    "潼阳镇 · 阴平街",
    "https://shyxzyz.jszwfw.gov.cn/"
  ],
  "town3": [
    "中国江苏网 · 沭阳非遗技艺",
    "https://jsnews.jschina.com.cn/sq/a/202401/t20240118_3349991.shtml"
  ],
  "town5:2": [
    "农业农村部 · 新河镇周圈村的花农",
    "https://nmfsj.moa.gov.cn/rwcz/qgsjnm_25686/201810/t20181008_6159794.htm"
  ],
  "ex9": [
    "人民网江苏 · 扎下镇盆景",
    "https://js.people.com.cn/n2/2020/0928/c360301-34324023.html"
  ],
  "gov11": [
    "龙庙镇 · 村居名录",
    "https://shyxlmz.jszwfw.gov.cn/index.html"
  ],
  "gov12": [
    "《东南文化》· 万北遗址试掘报告",
    "https://dnwh.cbpt.cnki.net/portal/journal/portal/client/paper/6aa4c6d5caf4f5254e9bd41fa7acb71b"
  ],
  "town2": [
    "贤官镇 · 辖区简介",
    "https://shyxxgz.jszwfw.gov.cn/"
  ],
  "ex13": [
    "韩山镇 · 辖区简介",
    "https://shyxhsz.jszwfw.gov.cn/"
  ],
  "ex14": [
    "华冲镇 · 沿革",
    "https://shyxhcz.jszwfw.gov.cn/index.html"
  ],
  "gov15": [
    "悦来镇 · 辖区简介",
    "https://shyxylz.jszwfw.gov.cn/"
  ],
  "gov16": [
    "青伊湖镇 · 滥洪居委会",
    "https://shyxqyhz.jszwfw.gov.cn/art/2018/6/21/art_157550_6024.html"
  ],
  "herit": [
    "淮安民建 · 桑墟镇厚邱村现场调研",
    "https://mj.huaian.gov.cn/zbyd/content/17303904/1732764117951TFcjh65j.html"
  ],
  "gov18": [
    "高墟镇 · 辖区简介",
    "https://shyxgxz.jszwfw.gov.cn/"
  ],
  "gov19": [
    "李恒镇 · 辖区简介",
    "https://shyxlhz.jszwfw.gov.cn/"
  ],
  "gov20:1": [
    "江苏人大 · 耿圩多肉种植培训",
    "https://www.jsrd.gov.cn/sxcz/sq/201703/t20170323_1215081.shtml"
  ],
  "gov21": [
    "沂涛镇 · 太平居委会",
    "https://shyxytz.jszwfw.gov.cn/art/2018/6/15/art_157428_4760.html"
  ],
  "east": [
    "吴集镇 · 辖区简介",
    "https://shyxwjz.jszwfw.gov.cn/index.html"
  ],
  "gov23": [
    "钱集镇 · 辖区简介",
    "https://shyxqjz.jszwfw.gov.cn/"
  ],
  "ex24": [
    "速新闻 · 胡庄村的乡村振兴",
    "https://www.suxinwen.cn/wap/news/2150281"
  ],
  "east:1": [
    "胡集镇 · 辖区简介",
    "https://shyxhjz.jszwfw.gov.cn/"
  ],
  "gov26": [
    "马厂镇 · 辖区简介",
    "https://shyxmcz.jszwfw.gov.cn/index.html"
  ],
  "gov27": [
    "刘集镇 · 辖区简介",
    "https://shyxljz.jszwfw.gov.cn/index.html"
  ],
  "gov28": [
    "陇集镇 · 辖区简介",
    "https://shyxljz1.jszwfw.gov.cn/"
  ],
  "admin": [
    "江苏省政府 · 2021 年行政区划批复",
    "https://www.jiangsu.gov.cn/art/2021/3/16/art_46143_9704799.html"
  ],
  "town1:1": [
    "宿迁日报 · 这家园子姓胡",
    "https://m.sqdaily.com/index.php/home/article/index/appkey/110/date/2025-06-23/page/1609237/aid/8917307.html"
  ],
  "gov24": [
    "塘沟镇 · 胡庄村",
    "https://shyxtgz.jszwfw.gov.cn/art/2018/6/19/art_157414_27462.html"
  ],
  "draft": [
    "沭阳县民政局 · 历史地名征求意见稿（转载）",
    "https://www.sohu.com/a/152528223_737927"
  ],
  "origins": [
    "地方地名由来汇编（转载）",
    "https://www.sohu.com/a/296239520_120055641"
  ],
  "cake": [
    "我苏网 · 沭阳朝牌",
    "https://www.ourjiangsu.com/a/20170410/1491786910863.shtml"
  ],
  "tofu": [
    "速新闻 · 冷庄千张",
    "https://www.suxinwen.cn/wap/news/2153051"
  ]
} as const;

export const readings: Readonly<Record<string, HometownReading>> = {
  geo_sub_shucheng: {
    townCode: 'shucheng',
    title: '城内大街，沿着一架紫藤往回走',
    passage: '街口的迎薰门在 2019 年重建。沿城内大街往里走，还能找到清代知县袁枚留下的紫藤。同一条街上，城门比藤年轻得多。',
    keywords: ["迎薰门","十字街","城内大街","袁公藤","紫藤"],
    question: '你第一次进城赶集，记住的是哪一家铺子？',
    sources: [sources['ex0']],
  },
  geo_sub_mengxi: {
    townCode: 'mengxi',
    title: '书名里的两字，落在城东',
    passage: '北宋时，沈括曾在沭阳任主簿、兴修水利。今天再读《梦溪笔谈》，书名开头的两个字，也是沭阳一条街道的名字。',
    keywords: ["沈括","梦溪笔谈"],
    question: '家里人以前怎么称呼如今梦溪街道这一片？',
    sources: [sources['origins'], sources['draft']],
  },
  geo_sub_nanhu: {
    townCode: 'nanhu',
    title: '在两条河之间找南湖',
    passage: '老沭河在东，淮沭河在西。在南湖街道的地名里，还能找到一个叫湾河的地方。把街道的边界和这个名字放在一起看，就能读出城南的水路。',
    keywords: ["湾河","老沭河","淮沭河"],
    question: '从家里到河边，过去要经过哪几座桥？',
    sources: [sources['gov2'], sources['draft']],
  },
  geo_sub_shizi: {
    townCode: 'shizi',
    title: '十字桥与十字街，差了一个字',
    passage: '在老城找十字街，要往城门里走。找十字街道却要看城南。街道的旧名是十字桥，一说因河道与桥横竖相交而来。',
    keywords: ["十字桥","十字桥镇","十字镇"],
    question: '老人提起十字桥时，最常用哪条路来指方向？',
    sources: [sources['others'], sources['origins']],
  },
  geo_sub_qixiong: {
    townCode: 'qixiong',
    title: '家书上写的官田，今天去哪里找',
    passage: '在县城以东，新沂河南岸，可以找到七雄街道。当地地名资料记载，这里曾称官田。七雄这个名字纪念的是仲湾战斗中牺牲的七位烈士。',
    keywords: ["官田","仲湾乡","仲湾","七烈士"],
    question: '家中保存的老信封上，地址写的是官田还是七雄？',
    sources: [sources['gov4'], sources['origins']],
  },
  geo_sub_zhangji: {
    townCode: 'zhangji',
    title: '八庙村，名字里还有一个堰',
    passage: '地方地名资料把八庙与八堰庙放在同一条里，记下了沈括治水的往事。从今天的章集街道沿柴米河一带读地名，就能找到这条线索。',
    keywords: ["八庙村","百渠九堰","八堰庙","沈括","柴米河"],
    question: '你听过的八庙老名里，还带不带“堰”字？',
    sources: [sources['draft'], sources['gov5:1']],
  },
  geo_town_tongyang: {
    townCode: 'tongyang',
    title: '走进潼阳，问路还要说阴平',
    passage: '2000 年，阴平乡改设潼阳镇。镇名换了，镇政府驻地仍叫阴平街。旧地址里的阴平乡、今天的潼阳镇和更早的阴平县，要分开来看。',
    keywords: ["阴平乡","阴平街","阴平故城"],
    question: '去阴平街赶集，长辈最常从哪个路口进街？',
    sources: [sources['gov6'], sources['draft']],
  },
  geo_town_yanji: {
    townCode: 'yanji',
    title: '一炉朝牌，先看面团',
    passage: '在颜集，朝牌是一种烤制的面食。面发到几成，碱调得准不准，切出的面块匀不匀，下炉前就得看好。颜集朝牌制作技艺已列入省级非遗名录。',
    keywords: ["颜集朝牌","大朝牌","烧饼","虞溪村"],
    question: '刚出炉的朝牌，你习惯从哪一头掰开？',
    sources: [sources['cake'], sources['town3']],
  },
  geo_town_xinhe: {
    townCode: 'xinhe',
    title: '一条老河，一座花园',
    passage: '新沂河开挖以前，就有新挑河镇和新河乡的记载。今天的新河镇周圈村，胡家花园的造园故事和花农在网上卖盆景的日常，隔着好几代人。',
    keywords: ["新挑河","新挑河镇","新河乡","周圈村","胡家花园","盆景"],
    question: '家里第一盆卖到外地的花木，是怎么装箱的？',
    sources: [sources['draft'], sources['town1:1'], sources['town5:2']],
  },
  geo_town_zhaxia: {
    townCode: 'zhaxia',
    title: '周沟村，树从田里走进盆里',
    passage: '从上世纪八十年代起，扎下镇周沟村已有不少人家种花木、扎盆景。枝条往哪边弯，树冠留多大，桩材进了盆，手上的功夫才刚开始。',
    keywords: ["周沟村","沙巷","盆景","汉西乡"],
    question: '师傅教你扎第一棵树时，先让你看根还是看枝？',
    sources: [sources['ex9'], sources['origins'], sources['draft']],
  },
  geo_town_miaotou: {
    townCode: 'miaotou',
    title: '一副千张榨，留下一门手艺',
    passage: '庙头镇的冷庄以千张闻名。地方报道记下了一段手艺交接的往事，千张榨换了主人，做千张的本事也一同传到了冷庄。',
    keywords: ["冷庄","庙头千张","豆制品"],
    question: '揭千张时，怎样凭手感知道厚薄合不合适？',
    sources: [sources['tofu'], sources['town3']],
  },
  geo_town_longmiao: {
    townCode: 'longmiao',
    title: '一座花厅，留下一个村名',
    passage: '龙庙镇有个花厅村。地名征求意见稿记述，明代葛姓人家在村中建了一座花厅。后来人们用这座建筑来称呼整个村庄。',
    keywords: ["花厅村","汉东乡","庸中乡","东龙王庙"],
    question: '除了花厅，村里还有哪些地方沿用了老建筑的名字？',
    sources: [sources['draft'], sources['gov11']],
  },
  geo_town_xianguan: {
    townCode: 'xianguan',
    title: '在万北村，往土层下读',
    passage: '翻开万北遗址早期试掘资料，地址写着万匹乡万北村。2021 年，万匹乡和贤官镇合并。今天循着旧报告找遗址，要到贤官镇去。',
    keywords: ["万北村","万北遗址","贤官亭"],
    question: '老人记忆中，第一次见到考古人员是在村里的什么地方？',
    sources: [sources['gov12'], sources['town2'], sources['admin'], sources['draft']],
  },
  geo_town_hanshan: {
    townCode: 'hanshan',
    title: '平原上的一座山',
    passage: '往沭阳县城东北走，平原上隆起的韩山是当地的制高点，山里蕴藏着蓝晶石。旧资料里另有官墩乡，2021 年起，这两处同属今天的韩山镇。',
    keywords: ["蓝晶石","韩山","官墩"],
    question: '从哪条路回家，最先能望见山顶？',
    sources: [sources['ex13'], sources['admin']],
  },
  geo_town_huachong: {
    townCode: 'huachong',
    title: '旧地址里的鸣九乡',
    passage: '华冲在县城以北。当地政务资料的沿革栏里，鸣九乡、华冲乡、丰收公社先后出现。再看一张写着老地名的单据，也许能猜出它的大致年代。',
    keywords: ["鸣九乡","古泊河","丰收公社","华冲公社"],
    question: '你见过哪些还印着公社旧名的票据？',
    sources: [sources['ex14']],
  },
  geo_town_yuelai: {
    townCode: 'yuelai',
    title: '从叶来圩到悦来圩',
    passage: '当地有一种说法，筑圩的叶姓人家给集市留下了叶来圩这个名字。后来人们借“近者悦，远者来”的意思写作悦来圩。今天的悦来就在县境西南。',
    keywords: ["叶来圩","悦来圩","约来圩"],
    question: '老人口中的“叶来”和“悦来”，听起来有区别吗？',
    sources: [sources['origins'], sources['draft'], sources['gov15']],
  },
  geo_town_qingyihu: {
    townCode: 'qingyihu',
    title: '青伊湖镇里还有个滥洪',
    passage: '今天的青伊湖镇中心有滥洪居委会。地名资料里还写作滥泥洪，留下过路人在连阴雨里艰难赶路的传说。一个老地名，记住了湖边的泥路。',
    keywords: ["滥洪","滥泥洪","荷花园"],
    question: '连阴雨过后，以前赶集会绕开哪一段路？',
    sources: [sources['gov16'], sources['draft']],
  },
  geo_town_sangxu: {
    townCode: 'sangxu',
    title: '厚丘与厚邱，找对这两个字',
    passage: '古县名写作厚丘，今天的村名写作厚邱。旧资料里的茆圩乡，2021 年与桑墟镇合并。循着厚丘故城的线索到县北，今天要找的是桑墟镇厚邱村。',
    keywords: ["厚丘","厚邱村","厚邱","厚镇","厚丘故城"],
    question: '村里人说起厚镇时，指的是哪片地方？',
    sources: [sources['herit'], sources['admin'], sources['draft']],
  },
  geo_town_gaoxu: {
    townCode: 'gaoxu',
    title: '一张写着湖东的旧地址',
    passage: '沭阳、东海、灌云三县交界处，可以找到高墟。老地址若写着湖东镇，也别急着往别处找。2021 年，原高墟镇和湖东镇组成了今天的高墟镇。',
    keywords: ["湖东","湖东口","古泊河","高墟"],
    question: '过去家里去湖东赶集，沿途经过哪些村庄？',
    sources: [sources['gov18'], sources['admin']],
  },
  geo_town_liheng: {
    townCode: 'liheng',
    title: '一个摆渡人留下的地名',
    passage: '相传清代柴米河边有位叫李恒的摆渡人。人们把过河的地方叫李恒渡口，附近渐渐有了李恒庄。今天再说李恒，指的是沭阳东部的一座镇。',
    keywords: ["李恒渡口","李恒庄","柴米河"],
    question: '如果只凭河岸上的老地名，你能找出过去的渡口吗？',
    sources: [sources['draft'], sources['gov19']],
  },
  geo_town_gengxu: {
    townCode: 'gengxu',
    title: '把多肉种成一门营生',
    passage: '在耿圩，种多肉也能进课堂。当地曾办农业技术讲座，教村民培育多肉植物。从认品种到把一盆花养好，花棚里的经验有了新的传法。',
    keywords: ["多肉","蝴蝶兰","北丁集"],
    question: '刚学养多肉的人，最容易在哪一步失手？',
    sources: [sources['gov20:1'], sources['admin']],
  },
  geo_town_yitao: {
    townCode: 'yitao',
    title: '太平这个名字还在',
    passage: '沂涛镇的太平居委会，保留着过去太平集的名字。当地介绍将沂涛这一地名与纪念朱沂涛烈士联系起来。乡名和公社名的变更年份，在不同资料里并不一致。',
    keywords: ["太平集","太平乡","沂涛街","朱沂涛"],
    question: '老街上还有哪些招牌留着太平两个字？',
    sources: [sources['gov21'], sources['draft'], sources['origins']],
  },
  geo_town_wuji: {
    townCode: 'wuji',
    title: '隔河望韩山的吴集',
    passage: '站在吴集往西看，隔河就是韩山。镇南是新沂河，往东接灌云。当地人熟悉的蔬菜和粉丝，也给认路的人添了一条从餐桌出发的线索。',
    keywords: ["吴家集","粉丝","港河","蔬菜","新沂河"],
    question: '家里晒粉丝时，最看重什么样的天气？',
    sources: [sources['east'], sources['draft']],
  },
  geo_town_qianji: {
    townCode: 'qianji',
    title: '从钱家集的码头到一盘老鹅',
    passage: '北六塘河穿过钱集，这里有水旱码头钱家集的老称呼。如今钱集老鹅烹制技艺列入省级非遗名录。一个地名，也能让人想起一道菜。',
    keywords: ["钱家集","钱集南弯","老鹅","北六塘河","钱集闸"],
    question: '你记得最早吃钱集老鹅，是在街上还是家里的席面上？',
    sources: [sources['gov23'], sources['town3']],
  },
  geo_town_tanggou: {
    townCode: 'tanggou',
    title: '老周集地址里的胡庄村',
    passage: '过去的周集乡里有个胡庄村。2021 年，周集乡和塘沟镇合并。如今再读胡庄村的报道，能看到村民跟着技术人员学种草坪的故事。',
    keywords: ["胡庄村","周集","草坪"],
    question: '村里开始种草坪之前，这些地主要种什么？',
    sources: [sources['gov24'], sources['ex24'], sources['admin']],
  },
  geo_town_huji: {
    townCode: 'huji',
    title: '一条街的旧称叫半边店',
    passage: '在县城东南的胡集，地名资料保存了半边店这个旧称。后来附近兴起集市，胡集的名字沿用至今。至于店铺当年是什么模样，地名留下了一个问号。',
    keywords: ["半边店","胡集街"],
    question: '如果请老人指一指半边店，大家会指向同一个路口吗？',
    sources: [sources['east:1'], sources['draft']],
  },
  geo_town_machang: {
    townCode: 'machang',
    title: '炳来村的杨牌坊',
    passage: '马厂镇在沭阳县城以东。当地地名资料把炳来村的杨牌坊和一位叫杨文选的百岁老人联系在一起。百岁坊也就成了后人记住这个地方的一种方式。',
    keywords: ["炳来村","杨牌坊","百岁坊","马棚村"],
    question: '村里人习惯叫它杨牌坊，还是百岁坊？',
    sources: [sources['gov26'], sources['draft']],
  },
  geo_town_liuji: {
    townCode: 'liuji',
    title: '老户籍里，刘集曾写在宿迁名下',
    passage: '沭阳西南的刘集靠近宿豫、泗阳。地名资料记载，1949 年刘集区从宿迁县划入沭阳县。查旧家谱时，翻到宿迁二字，也可能仍在说这里。',
    keywords: ["刘集区","大涧河","刘集街","宿迁县"],
    question: '旧户籍和家谱中，刘集前面的县名写作什么？',
    sources: [sources['gov27'], sources['draft']],
  },
  geo_town_longji: {
    townCode: 'longji',
    title: '陇西集，少了一个西字',
    passage: '地名征求意见稿记载，兴集的李姓人家用祖居地陇西为集市取名，后来简称陇集。今天在沭阳西南找陇集，也能顺着孟墩这个名字，读到另一段聚落往事。',
    keywords: ["陇西集","孟墩","宋井"],
    question: '老一辈有没有人还把陇集说成陇西集？',
    sources: [sources['gov28'], sources['draft'], sources['origins']],
  },
  geo_township_xixu: {
    townCode: 'xixu',
    title: '修了三次车，才有了后车村？',
    passage: '西圩乡后车村流传着一段迁徙故事。相传几位表兄弟乘车赶路，车坏了，修了三回，最后决定在这里安家。这个说法留在地名故事里，不能据此认定哪一家人的迁徙路线。',
    keywords: ["后车村","车头","前车","中车","古泊河"],
    question: '你小时候听到的修车故事，有哪一处讲得不一样？',
    sources: [sources['draft'], sources['origins'], sources['admin']],
  },
};

// 历史地名只提供查找线索。行政撤并以 canonicalFacts.ts 为准。
type NameClue = {
  name:string; also:string[]; note:string; places:string[];
  ref:readonly [string,string]; extra?:readonly [string,string];
};
export const sharedNames: NameClue[] = [
  { name:'黄军营', also:['黄营乡','黄军营镇'], note:'旧名黄军营，后来有黄营乡。可从南湖街道南侧、十字街道西北侧两边查找。', places:['geo_sub_nanhu','geo_sub_shizi'], ref:sources.draft },
  { name:'尚武乡', also:['尚武'], note:'地名征求意见稿将旧尚武乡放在新河西侧、颜集东侧一带，部分区域在沂河淌内。', places:['geo_town_xinhe','geo_town_yanji'], ref:sources.draft },
  { name:'张圩', also:[], note:'查原张圩乡，请看钱集镇。查西张圩居委会，请看十字街道。', places:['geo_town_qianji','geo_sub_shizi'], ref:sources.admin, extra:sources.others },
  { name:'西张圩', also:['西张圩居委会'], note:'西张圩居委会在十字街道。', places:['geo_sub_shizi'], ref:sources.others },
  { name:'周集', also:[], note:'原周集乡与塘沟镇合并，西周集村则在刘集镇。可按老地址里有没有“西”字辨认。', places:['geo_town_tanggou','geo_town_liuji'], ref:sources.admin, extra:sources.gov27 },
  { name:'西周集村', also:[], note:'西周集村在刘集镇。', places:['geo_town_liuji'], ref:sources.gov27 },
  { name:'仲湾', also:[], note:'查仲湾战斗，可看七雄街道。查今天的仲湾村，请看龙庙镇。', places:['geo_sub_qixiong','geo_town_longmiao'], ref:sources.gov11, extra:['文脉宿迁 · 七雄英名留千古','https://k.sina.com.cn/article_5862134626_v15d69136202001pmyq.html'] },
  { name:'仲湾村', also:[], note:'龙庙镇村居名录中有仲湾村。', places:['geo_town_longmiao'], ref:sources.gov11 },
  { name:'仲湾乡', also:['仲湾战斗'], note:'查仲湾战斗及七雄地名由来，可看七雄街道。', places:['geo_sub_qixiong'], ref:sources.origins },
  { name:'马厂', also:[], note:'马厂镇在县城以东。若查方志中的耿圩马厂遗址，请看耿圩镇。遗址记载不能用来认定今天的村名。', places:['geo_town_machang','geo_town_gengxu'], ref:sources.gov26, extra:['项目文库 · 1997 版县志第 787—790 页摘编（SY-C-16）','#read/gazetteer/monuments'] },
  { name:'耿圩马厂遗址', also:['马厂遗址','马厂村'], note:'项目文库记录的是耿圩一带的马厂遗址。今天是否仍有同名行政村，还需要村居名录核对。', places:['geo_town_gengxu'], ref:['项目文库 · SY-C-16','#read/gazetteer/monuments'] },
  { name:'建陵', also:[], note:'近代的建陵镇在老城一带，查旧址请看沭城。古代建陵县的地望另有争议，可对照潼阳一带的线索。', places:['geo_sub_shucheng','geo_town_tongyang'], ref:sources.draft, extra:['专题 · 鲁国中城之谜','#read/debate/zhongcheng/library'] },
  { name:'建陵镇', also:['建陵社区','建陵居委会'], note:'民国及新中国初期的建陵镇，在今天的沭城街道一带。', places:['geo_sub_shucheng'], ref:sources.draft },
  { name:'建陵县', also:['建陵山'], note:'古代建陵的范围与今天的镇界不同，可对照县城西北一带地望讨论。', places:['geo_town_tongyang'], ref:['专题 · 鲁国中城之谜','#read/debate/zhongcheng/library'] },
  { name:'硕项湖与青伊湖', also:['古硕项湖','古青伊湖'], note:'两处古湖在丰水期曾经相连。查旧水路，可以对照沂涛、青伊湖、桑墟和高墟几处的线索，今天的镇界不能当作古湖岸线。', places:['geo_town_yitao','geo_town_qingyihu','geo_town_sangxu','geo_town_gaoxu'], ref:['沿水读沭阳 · 水道示意','#rivers'] },
  { name:'僮阳郡', also:[], note:'南朝僮阳郡与抗战时期的潼阳县、今天的潼阳镇分属不同时代。郡治位置尚待核对。', places:['geo_town_tongyang','geo_sub_shucheng'], ref:['地方文库 · 建制沿革','#read/gazetteer/admin'] },
  { name:'汉坊', also:['汉坊镇','汉坊河'], note:'旧汉坊后来分为汉东、汉西。汉东一带改称庸中，后来并入龙庙。汉西并入扎下。', places:['geo_town_longmiao','geo_town_zhaxia'], ref:sources.draft },
  { name:'阴平县', also:['古阴平','阴平'], note:'查阴平故城可先看潼阳镇阴平街。若在找西北一带的古地名，也可对照相邻的庙头。古县界与今天的镇界不同。', places:['geo_town_tongyang','geo_town_miaotou'], ref:sources.gov6 },
  { name:'厚丘县', also:['厚邱县','厚丘古县','厚丘','厚邱'], note:'古县辖地不能用今天的镇界来划分。查故城线索，可从桑墟镇厚邱村开始。', places:['geo_town_sangxu'], ref:sources.herit },
  { name:'潼阳县', also:['抗日民主政权潼阳县','抗战潼阳县'], note:'旧县名与今天的潼阳镇指向不同范围。以下是查找旧县驻地的线索。', places:['geo_town_tongyang'], ref:sources.gov6 },
  { name:'沭城镇', also:['老沭城镇','原沭城镇','大沭城镇'], note:'原沭城镇分设六个街道。只记得老镇名，也可以在旧乡旧镇中保留原名。', places:['geo_sub_shucheng','geo_sub_mengxi','geo_sub_nanhu','geo_sub_shizi','geo_sub_qixiong','geo_sub_zhangji'], ref:['地方文库 · 建制沿革','#read/gazetteer/admin'] },
  { name:'南关乡', also:['南关','老南关乡'], note:'原南关乡的范围涉及今天的沭城、南湖两处。请按老地址选择，或只保留旧乡名。', places:['geo_sub_shucheng','geo_sub_nanhu'], ref:sources.draft },
  { name:'十字街', also:['老城十字街'], note:'十字街在老城内。找十字桥或沭阳闸，请搜十字街道。', places:['geo_sub_shucheng'], ref:sources.ex0 },
  { name:'十字桥', also:['十字桥镇'], note:'旧地名十字桥，今天可从十字街道找起。老城的十字街另在沭城。', places:['geo_sub_shizi'], ref:sources.others },
  { name:'沭阳闸', also:['25孔沭阳闸','二十五孔闸','25孔闸','二十五孔沭阳闸'], note:'沭阳闸有二十五孔，在十字街道西张圩一带。', places:['geo_sub_shizi'], ref:['沿水读沭阳 · 当代水工','#rivers/2026'] },
  { name:'南偏泓闸', also:['九孔闸','9孔闸','九孔南偏泓闸'], note:'九孔闸指沭城街道的南偏泓闸。查沭阳闸，请看十字街道。', places:['geo_sub_shucheng'], ref:['沿水读沭阳 · 当代水工','#rivers/2026'] },
  { name:'小胡庄', also:['胡庄村'], note:'查原周集乡胡庄村，请看塘沟镇。小胡庄旧址与村落的具体关系仍待核对。', places:['geo_town_tanggou'], ref:sources.gov24 },
  { name:'胡家花园', also:['周圈胡家花园'], note:'沭阳的胡家花园在新河镇周圈村。', places:['geo_town_xinhe'], ref:sources['town1:1'] },
  { name:'花厅', also:['花厅村'], note:'沭阳的花厅村在龙庙镇。同名的外县遗址不能用来定位这个村庄。', places:['geo_town_longmiao'], ref:sources.gov11 },
  { name:'花厅遗址', also:[], note:'查外县的花厅遗址，请另查当地考古资料。沭阳龙庙镇的花厅村与它同名。', places:[], ref:sources.gov11 },
  { name:'八庙', also:['八庙村','八堰庙','百渠九堰'], note:'八庙村在章集街道。地名资料中的八堰庙与沈括治水故事有关，古渠走向仍待考。', places:['geo_sub_zhangji'], ref:sources.draft },
];

export function sharedMatch(word:string) {
  word = word.replace(/\s+/g, '');
  if (word.length<2) return [];
  const exact = sharedNames.filter(n=>n.name===word || n.also.includes(word));
  if (exact.length) return exact;
  return sharedNames.filter(n=>[n.name,...n.also].some(key=>key.includes(word)));
}
export function matchKeyword(id:string, word:string) {
  return word && readings[id]?.keywords.find(key=>key.includes(word));
}

// 完整地名优先，例如「十字街」在沭城，不因「十字街道」包含这三个字而串到城南。
export function hasExactClue(word: string, hints: NameClue[]) {
  const key = word.replace(/\s+/g, '');
  return hints.some(h => h.name === key || h.also.includes(key));
}

export const adjustmentSource = sources.admin;
