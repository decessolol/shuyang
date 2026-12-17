// 读者短句取自同镇的 hometownReading、项目文库 SY-L-18/28 与水系 V4。
// “地名线索”只说明位置、旧称或相关村名。传说保留限定语，画面本身不作证据。
export type LocalDetail = {
  name: string;
  origin?: boolean;
  feature?: string;
};

export const details: Record<string, LocalDetail> = {
  shucheng: { name: '老城的十字街，在船城城门里。', feature: '城内大街的袁公藤，比重建的迎薰门年长。' },
  mengxi: { name: '“梦溪”二字，也见于沈括的《梦溪笔谈》。' },
  nanhu: {
    name: '老南关乡的地名，今天可在南湖、沭城两处找。',
    feature: '老沭河在东，淮沭河在西，湾河在两河之间。',
  },
  shizi: {
    name: '一说十字桥得名于河与桥纵横相交。',
    origin: true,
    feature: '西张圩的沭阳闸有二十五孔。另有一座南偏泓闸，俗称九孔闸。',
  },
  qixiong: { name: '“七雄”纪念仲湾战斗中牺牲的七位烈士。', origin: true },
  zhangji: {
    name: '八庙村，旧地名资料里也写作八堰庙。',
    feature: '柴米河沿岸的八庙，留下了沈括治水的故事。',
  },
  tongyang: { name: '阴平乡改设潼阳镇，镇政府驻地仍叫阴平街。' },
  yanji: {
    name: '在颜集找虞姬故里的传说，可从虞溪村听起。',
    feature: '颜集朝牌的烤制手艺，入选了省级非遗名录。',
  },
  xinhe: {
    name: '新沂河开挖前，当地已有新挑河镇和新河乡。',
    feature: '周圈村有胡家花园，也有在网上卖盆景的花农。',
  },
  zhaxia: {
    name: '查老汉西乡的地址，可以从今天的扎下镇找起。',
    feature: '上世纪八十年代，周沟村已有花农蟠扎盆景。',
  },
  miaotou: { name: '冷庄是庙头镇做千张出名的地方。', feature: '一副千张榨，把做千张的手艺带到冷庄。' },
  longmiao: { name: '据地名征求意见稿，花厅村因葛家建的花厅得名。', origin: true },
  xianguan: {
    name: '老地址上的万匹乡，如今在贤官镇。',
    feature: '万北遗址早期试掘报告，记下了万匹乡万北村。',
  },
  hanshan: { name: '老地址上的官墩乡，今天属韩山镇。', feature: '平原上隆起的韩山，山里藏着蓝晶石。' },
  huachong: { name: '鸣九乡和丰收公社，都能在华冲的沿革里找到。', feature: '古泊河流到华冲，折向东北。' },
  yuelai: { name: '一说悦来圩取“近者悦，远者来”之意。', origin: true },
  qingyihu: { name: '今天的滥洪，地名资料里还写作滥泥洪。', feature: '古青伊湖与硕项湖，丰水时曾经相连。' },
  sangxu: { name: '古县名写作厚丘，今天的村名写作厚邱。', feature: '厚丘故城在今天的桑墟镇厚邱村。' },
  gaoxu: { name: '沭阳、东海、灌云三县交界处，有个高墟。' },
  liheng: { name: '相传柴米河上有位摆渡人，渡口随他叫李恒。', origin: true },
  gengxu: { name: '旧地址中的北丁集乡，今天属耿圩镇。', feature: '在耿圩，怎样养好多肉植物也是一门农技课。' },
  yitao: { name: '当地资料把“沂涛”与纪念朱沂涛烈士联系起来。', origin: true },
  wuji: { name: '吴集镇南临新沂河，向西隔河望见韩山。', feature: '蔬菜和粉丝，是吴集人熟悉的家乡味。' },
  qianji: { name: '北六塘河边的水旱码头，旧称钱家集。', feature: '钱集老鹅的烹制技艺列入了省级非遗名录。' },
  tanggou: { name: '原周集乡的胡庄村，今天属塘沟镇。', feature: '胡庄村的田里，村民跟着技术人员学种草坪。' },
  huji: { name: '地名资料中，胡集还留着“半边店”的旧称。' },
  machang: { name: '炳来村的杨牌坊，当地又叫百岁坊。', feature: '相传百岁坊与百岁老人杨文选有关。' },
  liuji: { name: '旧家谱写着宿迁，也可能说的是今天的刘集。', feature: '大涧河流过沭阳西南的刘集。' },
  longji: { name: '据地名征求意见稿，陇西集得名于李姓祖居地。', origin: true },
  xixu: {
    name: '相传先人赶路修车三回，才在后车村安了家。',
    origin: true,
    feature: '西圩乡在沭阳东北，古泊河以南。',
  },
};

export function posterDetail(code: string) {
  const detail = details[code];
  if (!detail) return '';
  if (detail.origin || !detail.feature) return '地名 · ' + detail.name;
  return '风物 · ' + detail.feature;
}
