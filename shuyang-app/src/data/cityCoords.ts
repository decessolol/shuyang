/* 家乡下拉全覆盖名录：国内按国家/省/市/区县四级，全球 197 个国家与地区（按大洲分组）。
   数据源：民政部行政区划代码名录（province-city-china、ok_data_level4.csv）、mledoze/countries（含中文译名与坐标）。
   国内城市坐标：已知市中心精确值优先；其余以同省省会/自治区首府中心近似（approx=true），仅用于直线距离量级估算，不伪造更精确定位。
   区县坐标沿用所属地级市中心并标 approx=true；宿迁市下不列沭阳县，沭阳各镇街在县域打卡图单独选择。
   性能优化：3,563 条全国区县四级表已拆分至 public/data/china-admin-places.json 按需异步拉取，避免打入首屏 JS。 */

export interface CityCoord {
  id: string;
  name: string;
  fullName: string;
  province: string;
  group: string;
  region: string;
  lng: number;
  lat: number;
  approx: boolean;
  /** 四级名录专有字段：所属地级行政区与层级 */
  city?: string;
  level?: 'city' | 'district';
}

export const CITY_COORDS: CityCoord[] = [
  { id: '110000', name: '北京', fullName: '北京市', province: '北京市', group: '北京市', region: '华北', lng: 116.4074, lat: 39.9042, approx: false },
  { id: '120000', name: '天津', fullName: '天津市', province: '天津市', group: '天津市', region: '华北', lng: 117.2009, lat: 39.0842, approx: false },
  { id: '130100', name: '石家庄', fullName: '石家庄市', province: '河北省', group: '河北省', region: '华北', lng: 114.5149, lat: 38.0428, approx: false },
  { id: '130200', name: '唐山', fullName: '唐山市', province: '河北省', group: '河北省', region: '华北', lng: 114.5149, lat: 38.0428, approx: true },
  { id: '130300', name: '秦皇岛', fullName: '秦皇岛市', province: '河北省', group: '河北省', region: '华北', lng: 114.5149, lat: 38.0428, approx: true },
  { id: '130400', name: '邯郸', fullName: '邯郸市', province: '河北省', group: '河北省', region: '华北', lng: 114.5149, lat: 38.0428, approx: true },
  { id: '130500', name: '邢台', fullName: '邢台市', province: '河北省', group: '河北省', region: '华北', lng: 114.5149, lat: 38.0428, approx: true },
  { id: '130600', name: '保定', fullName: '保定市', province: '河北省', group: '河北省', region: '华北', lng: 114.5149, lat: 38.0428, approx: true },
  { id: '130700', name: '张家口', fullName: '张家口市', province: '河北省', group: '河北省', region: '华北', lng: 114.5149, lat: 38.0428, approx: true },
  { id: '130800', name: '承德', fullName: '承德市', province: '河北省', group: '河北省', region: '华北', lng: 114.5149, lat: 38.0428, approx: true },
  { id: '130900', name: '沧州', fullName: '沧州市', province: '河北省', group: '河北省', region: '华北', lng: 114.5149, lat: 38.0428, approx: true },
  { id: '131000', name: '廊坊', fullName: '廊坊市', province: '河北省', group: '河北省', region: '华北', lng: 114.5149, lat: 38.0428, approx: true },
  { id: '131100', name: '衡水', fullName: '衡水市', province: '河北省', group: '河北省', region: '华北', lng: 114.5149, lat: 38.0428, approx: true },
  { id: '140100', name: '太原', fullName: '太原市', province: '山西省', group: '山西省', region: '华北', lng: 112.5489, lat: 37.8706, approx: false },
  { id: '140200', name: '大同', fullName: '大同市', province: '山西省', group: '山西省', region: '华北', lng: 112.5489, lat: 37.8706, approx: true },
  { id: '140300', name: '阳泉', fullName: '阳泉市', province: '山西省', group: '山西省', region: '华北', lng: 112.5489, lat: 37.8706, approx: true },
  { id: '140400', name: '长治', fullName: '长治市', province: '山西省', group: '山西省', region: '华北', lng: 112.5489, lat: 37.8706, approx: true },
  { id: '140500', name: '晋城', fullName: '晋城市', province: '山西省', group: '山西省', region: '华北', lng: 112.5489, lat: 37.8706, approx: true },
  { id: '140600', name: '朔州', fullName: '朔州市', province: '山西省', group: '山西省', region: '华北', lng: 112.5489, lat: 37.8706, approx: true },
  { id: '140700', name: '晋中', fullName: '晋中市', province: '山西省', group: '山西省', region: '华北', lng: 112.5489, lat: 37.8706, approx: true },
  { id: '140800', name: '运城', fullName: '运城市', province: '山西省', group: '山西省', region: '华北', lng: 112.5489, lat: 37.8706, approx: true },
  { id: '140900', name: '忻州', fullName: '忻州市', province: '山西省', group: '山西省', region: '华北', lng: 112.5489, lat: 37.8706, approx: true },
  { id: '141000', name: '临汾', fullName: '临汾市', province: '山西省', group: '山西省', region: '华北', lng: 112.5489, lat: 37.8706, approx: true },
  { id: '141100', name: '吕梁', fullName: '吕梁市', province: '山西省', group: '山西省', region: '华北', lng: 112.5489, lat: 37.8706, approx: true },
  { id: '150100', name: '呼和浩特', fullName: '呼和浩特市', province: '内蒙古自治区', group: '内蒙古自治区', region: '华北', lng: 111.749, lat: 40.8426, approx: false },
  { id: '150200', name: '包头', fullName: '包头市', province: '内蒙古自治区', group: '内蒙古自治区', region: '华北', lng: 111.749, lat: 40.8426, approx: true },
  { id: '150300', name: '乌海', fullName: '乌海市', province: '内蒙古自治区', group: '内蒙古自治区', region: '华北', lng: 111.749, lat: 40.8426, approx: true },
  { id: '150400', name: '赤峰', fullName: '赤峰市', province: '内蒙古自治区', group: '内蒙古自治区', region: '华北', lng: 111.749, lat: 40.8426, approx: true },
  { id: '150500', name: '通辽', fullName: '通辽市', province: '内蒙古自治区', group: '内蒙古自治区', region: '华北', lng: 111.749, lat: 40.8426, approx: true },
  { id: '150600', name: '鄂尔多斯', fullName: '鄂尔多斯市', province: '内蒙古自治区', group: '内蒙古自治区', region: '华北', lng: 111.749, lat: 40.8426, approx: true },
  { id: '150700', name: '呼伦贝尔', fullName: '呼伦贝尔市', province: '内蒙古自治区', group: '内蒙古自治区', region: '华北', lng: 111.749, lat: 40.8426, approx: true },
  { id: '150800', name: '巴彦淖尔', fullName: '巴彦淖尔市', province: '内蒙古自治区', group: '内蒙古自治区', region: '华北', lng: 111.749, lat: 40.8426, approx: true },
  { id: '150900', name: '乌兰察布', fullName: '乌兰察布市', province: '内蒙古自治区', group: '内蒙古自治区', region: '华北', lng: 111.749, lat: 40.8426, approx: true },
  { id: '152200', name: '兴安', fullName: '兴安盟', province: '内蒙古自治区', group: '内蒙古自治区', region: '华北', lng: 111.749, lat: 40.8426, approx: true },
  { id: '152500', name: '锡林郭勒', fullName: '锡林郭勒盟', province: '内蒙古自治区', group: '内蒙古自治区', region: '华北', lng: 111.749, lat: 40.8426, approx: true },
  { id: '152900', name: '阿拉善', fullName: '阿拉善盟', province: '内蒙古自治区', group: '内蒙古自治区', region: '华北', lng: 111.749, lat: 40.8426, approx: true },
  { id: '210100', name: '沈阳', fullName: '沈阳市', province: '辽宁省', group: '辽宁省', region: '东北', lng: 123.4315, lat: 41.8057, approx: false },
  { id: '210200', name: '大连', fullName: '大连市', province: '辽宁省', group: '辽宁省', region: '东北', lng: 121.6147, lat: 38.914, approx: false },
  { id: '210300', name: '鞍山', fullName: '鞍山市', province: '辽宁省', group: '辽宁省', region: '东北', lng: 123.4315, lat: 41.8057, approx: true },
  { id: '210400', name: '抚顺', fullName: '抚顺市', province: '辽宁省', group: '辽宁省', region: '东北', lng: 123.4315, lat: 41.8057, approx: true },
  { id: '210500', name: '本溪', fullName: '本溪市', province: '辽宁省', group: '辽宁省', region: '东北', lng: 123.4315, lat: 41.8057, approx: true },
  { id: '210600', name: '丹东', fullName: '丹东市', province: '辽宁省', group: '辽宁省', region: '东北', lng: 123.4315, lat: 41.8057, approx: true },
  { id: '210700', name: '锦州', fullName: '锦州市', province: '辽宁省', group: '辽宁省', region: '东北', lng: 123.4315, lat: 41.8057, approx: true },
  { id: '210800', name: '营口', fullName: '营口市', province: '辽宁省', group: '辽宁省', region: '东北', lng: 123.4315, lat: 41.8057, approx: true },
  { id: '210900', name: '阜新', fullName: '阜新市', province: '辽宁省', group: '辽宁省', region: '东北', lng: 123.4315, lat: 41.8057, approx: true },
  { id: '211000', name: '辽阳', fullName: '辽阳市', province: '辽宁省', group: '辽宁省', region: '东北', lng: 123.4315, lat: 41.8057, approx: true },
  { id: '211100', name: '盘锦', fullName: '盘锦市', province: '辽宁省', group: '辽宁省', region: '东北', lng: 123.4315, lat: 41.8057, approx: true },
  { id: '211200', name: '铁岭', fullName: '铁岭市', province: '辽宁省', group: '辽宁省', region: '东北', lng: 123.4315, lat: 41.8057, approx: true },
  { id: '211300', name: '朝阳', fullName: '朝阳市', province: '辽宁省', group: '辽宁省', region: '东北', lng: 123.4315, lat: 41.8057, approx: true },
  { id: '211400', name: '葫芦岛', fullName: '葫芦岛市', province: '辽宁省', group: '辽宁省', region: '东北', lng: 123.4315, lat: 41.8057, approx: true },
  { id: '220100', name: '长春', fullName: '长春市', province: '吉林省', group: '吉林省', region: '东北', lng: 125.3235, lat: 43.8171, approx: false },
  { id: '220200', name: '吉林', fullName: '吉林市', province: '吉林省', group: '吉林省', region: '东北', lng: 125.3235, lat: 43.8171, approx: true },
  { id: '220300', name: '四平', fullName: '四平市', province: '吉林省', group: '吉林省', region: '东北', lng: 125.3235, lat: 43.8171, approx: true },
  { id: '220400', name: '辽源', fullName: '辽源市', province: '吉林省', group: '吉林省', region: '东北', lng: 125.3235, lat: 43.8171, approx: true },
  { id: '220500', name: '通化', fullName: '通化市', province: '吉林省', group: '吉林省', region: '东北', lng: 125.3235, lat: 43.8171, approx: true },
  { id: '220600', name: '白山', fullName: '白山市', province: '吉林省', group: '吉林省', region: '东北', lng: 125.3235, lat: 43.8171, approx: true },
  { id: '220700', name: '松原', fullName: '松原市', province: '吉林省', group: '吉林省', region: '东北', lng: 125.3235, lat: 43.8171, approx: true },
  { id: '220800', name: '白城', fullName: '白城市', province: '吉林省', group: '吉林省', region: '东北', lng: 125.3235, lat: 43.8171, approx: true },
  { id: '222400', name: '延边朝鲜族', fullName: '延边朝鲜族自治州', province: '吉林省', group: '吉林省', region: '东北', lng: 125.3235, lat: 43.8171, approx: true },
  { id: '230100', name: '哈尔滨', fullName: '哈尔滨市', province: '黑龙江省', group: '黑龙江省', region: '东北', lng: 126.5349, lat: 45.8038, approx: false },
  { id: '230200', name: '齐齐哈尔', fullName: '齐齐哈尔市', province: '黑龙江省', group: '黑龙江省', region: '东北', lng: 126.5349, lat: 45.8038, approx: true },
  { id: '230300', name: '鸡西', fullName: '鸡西市', province: '黑龙江省', group: '黑龙江省', region: '东北', lng: 126.5349, lat: 45.8038, approx: true },
  { id: '230400', name: '鹤岗', fullName: '鹤岗市', province: '黑龙江省', group: '黑龙江省', region: '东北', lng: 126.5349, lat: 45.8038, approx: true },
  { id: '230500', name: '双鸭山', fullName: '双鸭山市', province: '黑龙江省', group: '黑龙江省', region: '东北', lng: 126.5349, lat: 45.8038, approx: true },
  { id: '230600', name: '大庆', fullName: '大庆市', province: '黑龙江省', group: '黑龙江省', region: '东北', lng: 126.5349, lat: 45.8038, approx: true },
  { id: '230700', name: '伊春', fullName: '伊春市', province: '黑龙江省', group: '黑龙江省', region: '东北', lng: 126.5349, lat: 45.8038, approx: true },
  { id: '230800', name: '佳木斯', fullName: '佳木斯市', province: '黑龙江省', group: '黑龙江省', region: '东北', lng: 126.5349, lat: 45.8038, approx: true },
  { id: '230900', name: '七台河', fullName: '七台河市', province: '黑龙江省', group: '黑龙江省', region: '东北', lng: 126.5349, lat: 45.8038, approx: true },
  { id: '231000', name: '牡丹江', fullName: '牡丹江市', province: '黑龙江省', group: '黑龙江省', region: '东北', lng: 126.5349, lat: 45.8038, approx: true },
  { id: '231100', name: '黑河', fullName: '黑河市', province: '黑龙江省', group: '黑龙江省', region: '东北', lng: 126.5349, lat: 45.8038, approx: true },
  { id: '231200', name: '绥化', fullName: '绥化市', province: '黑龙江省', group: '黑龙江省', region: '东北', lng: 126.5349, lat: 45.8038, approx: true },
  { id: '232700', name: '大兴安岭', fullName: '大兴安岭地区', province: '黑龙江省', group: '黑龙江省', region: '东北', lng: 126.5349, lat: 45.8038, approx: true },
  { id: '310000', name: '上海', fullName: '上海市', province: '上海市', group: '上海市', region: '华东', lng: 121.4737, lat: 31.2304, approx: false },
  { id: '320100', name: '南京', fullName: '南京市', province: '江苏省', group: '江苏省', region: '华东', lng: 118.7969, lat: 32.0603, approx: false },
  { id: '320200', name: '无锡', fullName: '无锡市', province: '江苏省', group: '江苏省', region: '华东', lng: 120.3119, lat: 31.4912, approx: false },
  { id: '320300', name: '徐州', fullName: '徐州市', province: '江苏省', group: '江苏省', region: '华东', lng: 117.284, lat: 34.2058, approx: false },
  { id: '320400', name: '常州', fullName: '常州市', province: '江苏省', group: '江苏省', region: '华东', lng: 119.9741, lat: 31.8119, approx: false },
  { id: '320500', name: '苏州', fullName: '苏州市', province: '江苏省', group: '江苏省', region: '华东', lng: 120.5853, lat: 31.2989, approx: false },
  { id: '320600', name: '南通', fullName: '南通市', province: '江苏省', group: '江苏省', region: '华东', lng: 120.8943, lat: 32.0182, approx: false },
  { id: '320700', name: '连云港', fullName: '连云港市', province: '江苏省', group: '江苏省', region: '华东', lng: 119.2217, lat: 34.5967, approx: false },
  { id: '320800', name: '淮安', fullName: '淮安市', province: '江苏省', group: '江苏省', region: '华东', lng: 119.0213, lat: 33.5998, approx: false },
  { id: '320900', name: '盐城', fullName: '盐城市', province: '江苏省', group: '江苏省', region: '华东', lng: 120.1399, lat: 33.3776, approx: false },
  { id: '321000', name: '扬州', fullName: '扬州市', province: '江苏省', group: '江苏省', region: '华东', lng: 119.4212, lat: 32.3932, approx: false },
  { id: '321100', name: '镇江', fullName: '镇江市', province: '江苏省', group: '江苏省', region: '华东', lng: 119.4256, lat: 32.1878, approx: false },
  { id: '321200', name: '泰州', fullName: '泰州市', province: '江苏省', group: '江苏省', region: '华东', lng: 119.9235, lat: 32.4567, approx: false },
  { id: '321300', name: '宿迁', fullName: '宿迁市', province: '江苏省', group: '江苏省', region: '华东', lng: 118.2753, lat: 33.9633, approx: false },
  { id: '330100', name: '杭州', fullName: '杭州市', province: '浙江省', group: '浙江省', region: '华东', lng: 120.1551, lat: 30.2741, approx: false },
  { id: '330200', name: '宁波', fullName: '宁波市', province: '浙江省', group: '浙江省', region: '华东', lng: 121.55, lat: 29.8747, approx: false },
  { id: '330300', name: '温州', fullName: '温州市', province: '浙江省', group: '浙江省', region: '华东', lng: 120.6994, lat: 27.9949, approx: false },
  { id: '330400', name: '嘉兴', fullName: '嘉兴市', province: '浙江省', group: '浙江省', region: '华东', lng: 120.1551, lat: 30.2741, approx: true },
  { id: '330500', name: '湖州', fullName: '湖州市', province: '浙江省', group: '浙江省', region: '华东', lng: 120.1551, lat: 30.2741, approx: true },
  { id: '330600', name: '绍兴', fullName: '绍兴市', province: '浙江省', group: '浙江省', region: '华东', lng: 120.1551, lat: 30.2741, approx: true },
  { id: '330700', name: '金华', fullName: '金华市', province: '浙江省', group: '浙江省', region: '华东', lng: 120.1551, lat: 30.2741, approx: true },
  { id: '330800', name: '衢州', fullName: '衢州市', province: '浙江省', group: '浙江省', region: '华东', lng: 120.1551, lat: 30.2741, approx: true },
  { id: '330900', name: '舟山', fullName: '舟山市', province: '浙江省', group: '浙江省', region: '华东', lng: 120.1551, lat: 30.2741, approx: true },
  { id: '331000', name: '台州', fullName: '台州市', province: '浙江省', group: '浙江省', region: '华东', lng: 120.1551, lat: 30.2741, approx: true },
  { id: '331100', name: '丽水', fullName: '丽水市', province: '浙江省', group: '浙江省', region: '华东', lng: 120.1551, lat: 30.2741, approx: true },
  { id: '340100', name: '合肥', fullName: '合肥市', province: '安徽省', group: '安徽省', region: '华东', lng: 117.2272, lat: 31.8206, approx: false },
  { id: '340200', name: '芜湖', fullName: '芜湖市', province: '安徽省', group: '安徽省', region: '华东', lng: 117.2272, lat: 31.8206, approx: true },
  { id: '340300', name: '蚌埠', fullName: '蚌埠市', province: '安徽省', group: '安徽省', region: '华东', lng: 117.2272, lat: 31.8206, approx: true },
  { id: '340400', name: '淮南', fullName: '淮南市', province: '安徽省', group: '安徽省', region: '华东', lng: 117.2272, lat: 31.8206, approx: true },
  { id: '340500', name: '马鞍山', fullName: '马鞍山市', province: '安徽省', group: '安徽省', region: '华东', lng: 117.2272, lat: 31.8206, approx: true },
  { id: '340600', name: '淮北', fullName: '淮北市', province: '安徽省', group: '安徽省', region: '华东', lng: 117.2272, lat: 31.8206, approx: true },
  { id: '340700', name: '铜陵', fullName: '铜陵市', province: '安徽省', group: '安徽省', region: '华东', lng: 117.2272, lat: 31.8206, approx: true },
  { id: '340800', name: '安庆', fullName: '安庆市', province: '安徽省', group: '安徽省', region: '华东', lng: 117.2272, lat: 31.8206, approx: true },
  { id: '341000', name: '黄山', fullName: '黄山市', province: '安徽省', group: '安徽省', region: '华东', lng: 117.2272, lat: 31.8206, approx: true },
  { id: '341100', name: '滁州', fullName: '滁州市', province: '安徽省', group: '安徽省', region: '华东', lng: 117.2272, lat: 31.8206, approx: true },
  { id: '341200', name: '阜阳', fullName: '阜阳市', province: '安徽省', group: '安徽省', region: '华东', lng: 117.2272, lat: 31.8206, approx: true },
  { id: '341300', name: '宿州', fullName: '宿州市', province: '安徽省', group: '安徽省', region: '华东', lng: 117.2272, lat: 31.8206, approx: true },
  { id: '341500', name: '六安', fullName: '六安市', province: '安徽省', group: '安徽省', region: '华东', lng: 117.2272, lat: 31.8206, approx: true },
  { id: '341600', name: '亳州', fullName: '亳州市', province: '安徽省', group: '安徽省', region: '华东', lng: 117.2272, lat: 31.8206, approx: true },
  { id: '341700', name: '池州', fullName: '池州市', province: '安徽省', group: '安徽省', region: '华东', lng: 117.2272, lat: 31.8206, approx: true },
  { id: '341800', name: '宣城', fullName: '宣城市', province: '安徽省', group: '安徽省', region: '华东', lng: 117.2272, lat: 31.8206, approx: true },
  { id: '350100', name: '福州', fullName: '福州市', province: '福建省', group: '福建省', region: '华东', lng: 119.2965, lat: 26.0745, approx: false },
  { id: '350200', name: '厦门', fullName: '厦门市', province: '福建省', group: '福建省', region: '华东', lng: 118.0894, lat: 24.4798, approx: false },
  { id: '350300', name: '莆田', fullName: '莆田市', province: '福建省', group: '福建省', region: '华东', lng: 119.2965, lat: 26.0745, approx: true },
  { id: '350400', name: '三明', fullName: '三明市', province: '福建省', group: '福建省', region: '华东', lng: 119.2965, lat: 26.0745, approx: true },
  { id: '350500', name: '泉州', fullName: '泉州市', province: '福建省', group: '福建省', region: '华东', lng: 119.2965, lat: 26.0745, approx: true },
  { id: '350600', name: '漳州', fullName: '漳州市', province: '福建省', group: '福建省', region: '华东', lng: 119.2965, lat: 26.0745, approx: true },
  { id: '350700', name: '南平', fullName: '南平市', province: '福建省', group: '福建省', region: '华东', lng: 119.2965, lat: 26.0745, approx: true },
  { id: '350800', name: '龙岩', fullName: '龙岩市', province: '福建省', group: '福建省', region: '华东', lng: 119.2965, lat: 26.0745, approx: true },
  { id: '350900', name: '宁德', fullName: '宁德市', province: '福建省', group: '福建省', region: '华东', lng: 119.2965, lat: 26.0745, approx: true },
  { id: '360100', name: '南昌', fullName: '南昌市', province: '江西省', group: '江西省', region: '华东', lng: 115.8581, lat: 28.6829, approx: false },
  { id: '360200', name: '景德镇', fullName: '景德镇市', province: '江西省', group: '江西省', region: '华东', lng: 115.8581, lat: 28.6829, approx: true },
  { id: '360300', name: '萍乡', fullName: '萍乡市', province: '江西省', group: '江西省', region: '华东', lng: 115.8581, lat: 28.6829, approx: true },
  { id: '360400', name: '九江', fullName: '九江市', province: '江西省', group: '江西省', region: '华东', lng: 115.8581, lat: 28.6829, approx: true },
  { id: '360500', name: '新余', fullName: '新余市', province: '江西省', group: '江西省', region: '华东', lng: 115.8581, lat: 28.6829, approx: true },
  { id: '360600', name: '鹰潭', fullName: '鹰潭市', province: '江西省', group: '江西省', region: '华东', lng: 115.8581, lat: 28.6829, approx: true },
  { id: '360700', name: '赣州', fullName: '赣州市', province: '江西省', group: '江西省', region: '华东', lng: 115.8581, lat: 28.6829, approx: true },
  { id: '360800', name: '吉安', fullName: '吉安市', province: '江西省', group: '江西省', region: '华东', lng: 115.8581, lat: 28.6829, approx: true },
  { id: '360900', name: '宜春', fullName: '宜春市', province: '江西省', group: '江西省', region: '华东', lng: 115.8581, lat: 28.6829, approx: true },
  { id: '361000', name: '抚州', fullName: '抚州市', province: '江西省', group: '江西省', region: '华东', lng: 115.8581, lat: 28.6829, approx: true },
  { id: '361100', name: '上饶', fullName: '上饶市', province: '江西省', group: '江西省', region: '华东', lng: 115.8581, lat: 28.6829, approx: true },
  { id: '370100', name: '济南', fullName: '济南市', province: '山东省', group: '山东省', region: '华东', lng: 117.1201, lat: 36.6512, approx: false },
  { id: '370200', name: '青岛', fullName: '青岛市', province: '山东省', group: '山东省', region: '华东', lng: 120.3826, lat: 36.0671, approx: false },
  { id: '370300', name: '淄博', fullName: '淄博市', province: '山东省', group: '山东省', region: '华东', lng: 117.1201, lat: 36.6512, approx: true },
  { id: '370400', name: '枣庄', fullName: '枣庄市', province: '山东省', group: '山东省', region: '华东', lng: 117.1201, lat: 36.6512, approx: true },
  { id: '370500', name: '东营', fullName: '东营市', province: '山东省', group: '山东省', region: '华东', lng: 117.1201, lat: 36.6512, approx: true },
  { id: '370600', name: '烟台', fullName: '烟台市', province: '山东省', group: '山东省', region: '华东', lng: 117.1201, lat: 36.6512, approx: true },
  { id: '370700', name: '潍坊', fullName: '潍坊市', province: '山东省', group: '山东省', region: '华东', lng: 117.1201, lat: 36.6512, approx: true },
  { id: '370800', name: '济宁', fullName: '济宁市', province: '山东省', group: '山东省', region: '华东', lng: 117.1201, lat: 36.6512, approx: true },
  { id: '370900', name: '泰安', fullName: '泰安市', province: '山东省', group: '山东省', region: '华东', lng: 117.1201, lat: 36.6512, approx: true },
  { id: '371000', name: '威海', fullName: '威海市', province: '山东省', group: '山东省', region: '华东', lng: 117.1201, lat: 36.6512, approx: true },
  { id: '371100', name: '日照', fullName: '日照市', province: '山东省', group: '山东省', region: '华东', lng: 117.1201, lat: 36.6512, approx: true },
  { id: '371300', name: '临沂', fullName: '临沂市', province: '山东省', group: '山东省', region: '华东', lng: 117.1201, lat: 36.6512, approx: true },
  { id: '371400', name: '德州', fullName: '德州市', province: '山东省', group: '山东省', region: '华东', lng: 117.1201, lat: 36.6512, approx: true },
  { id: '371500', name: '聊城', fullName: '聊城市', province: '山东省', group: '山东省', region: '华东', lng: 117.1201, lat: 36.6512, approx: true },
  { id: '371600', name: '滨州', fullName: '滨州市', province: '山东省', group: '山东省', region: '华东', lng: 117.1201, lat: 36.6512, approx: true },
  { id: '371700', name: '菏泽', fullName: '菏泽市', province: '山东省', group: '山东省', region: '华东', lng: 117.1201, lat: 36.6512, approx: true },
  { id: '410100', name: '郑州', fullName: '郑州市', province: '河南省', group: '河南省', region: '华中', lng: 113.6254, lat: 34.7466, approx: false },
  { id: '410200', name: '开封', fullName: '开封市', province: '河南省', group: '河南省', region: '华中', lng: 113.6254, lat: 34.7466, approx: true },
  { id: '410300', name: '洛阳', fullName: '洛阳市', province: '河南省', group: '河南省', region: '华中', lng: 113.6254, lat: 34.7466, approx: true },
  { id: '410400', name: '平顶山', fullName: '平顶山市', province: '河南省', group: '河南省', region: '华中', lng: 113.6254, lat: 34.7466, approx: true },
  { id: '410500', name: '安阳', fullName: '安阳市', province: '河南省', group: '河南省', region: '华中', lng: 113.6254, lat: 34.7466, approx: true },
  { id: '410600', name: '鹤壁', fullName: '鹤壁市', province: '河南省', group: '河南省', region: '华中', lng: 113.6254, lat: 34.7466, approx: true },
  { id: '410700', name: '新乡', fullName: '新乡市', province: '河南省', group: '河南省', region: '华中', lng: 113.6254, lat: 34.7466, approx: true },
  { id: '410800', name: '焦作', fullName: '焦作市', province: '河南省', group: '河南省', region: '华中', lng: 113.6254, lat: 34.7466, approx: true },
  { id: '410900', name: '濮阳', fullName: '濮阳市', province: '河南省', group: '河南省', region: '华中', lng: 113.6254, lat: 34.7466, approx: true },
  { id: '411000', name: '许昌', fullName: '许昌市', province: '河南省', group: '河南省', region: '华中', lng: 113.6254, lat: 34.7466, approx: true },
  { id: '411100', name: '漯河', fullName: '漯河市', province: '河南省', group: '河南省', region: '华中', lng: 113.6254, lat: 34.7466, approx: true },
  { id: '411200', name: '三门峡', fullName: '三门峡市', province: '河南省', group: '河南省', region: '华中', lng: 113.6254, lat: 34.7466, approx: true },
  { id: '411300', name: '南阳', fullName: '南阳市', province: '河南省', group: '河南省', region: '华中', lng: 113.6254, lat: 34.7466, approx: true },
  { id: '411400', name: '商丘', fullName: '商丘市', province: '河南省', group: '河南省', region: '华中', lng: 113.6254, lat: 34.7466, approx: true },
  { id: '411500', name: '信阳', fullName: '信阳市', province: '河南省', group: '河南省', region: '华中', lng: 113.6254, lat: 34.7466, approx: true },
  { id: '411600', name: '周口', fullName: '周口市', province: '河南省', group: '河南省', region: '华中', lng: 113.6254, lat: 34.7466, approx: true },
  { id: '411700', name: '驻马店', fullName: '驻马店市', province: '河南省', group: '河南省', region: '华中', lng: 113.6254, lat: 34.7466, approx: true },
  { id: '419000', name: '河南省-省直辖县级行政区划', fullName: '河南省-省直辖县级行政区划', province: '河南省', group: '河南省', region: '华中', lng: 113.6254, lat: 34.7466, approx: true },
  { id: '420100', name: '武汉', fullName: '武汉市', province: '湖北省', group: '湖北省', region: '华中', lng: 114.3055, lat: 30.5931, approx: false },
  { id: '420200', name: '黄石', fullName: '黄石市', province: '湖北省', group: '湖北省', region: '华中', lng: 114.3055, lat: 30.5931, approx: true },
  { id: '420300', name: '十堰', fullName: '十堰市', province: '湖北省', group: '湖北省', region: '华中', lng: 114.3055, lat: 30.5931, approx: true },
  { id: '420500', name: '宜昌', fullName: '宜昌市', province: '湖北省', group: '湖北省', region: '华中', lng: 114.3055, lat: 30.5931, approx: true },
  { id: '420600', name: '襄阳', fullName: '襄阳市', province: '湖北省', group: '湖北省', region: '华中', lng: 114.3055, lat: 30.5931, approx: true },
  { id: '420700', name: '鄂州', fullName: '鄂州市', province: '湖北省', group: '湖北省', region: '华中', lng: 114.3055, lat: 30.5931, approx: true },
  { id: '420800', name: '荆门', fullName: '荆门市', province: '湖北省', group: '湖北省', region: '华中', lng: 114.3055, lat: 30.5931, approx: true },
  { id: '420900', name: '孝感', fullName: '孝感市', province: '湖北省', group: '湖北省', region: '华中', lng: 114.3055, lat: 30.5931, approx: true },
  { id: '421000', name: '荆州', fullName: '荆州市', province: '湖北省', group: '湖北省', region: '华中', lng: 114.3055, lat: 30.5931, approx: true },
  { id: '421100', name: '黄冈', fullName: '黄冈市', province: '湖北省', group: '湖北省', region: '华中', lng: 114.3055, lat: 30.5931, approx: true },
  { id: '421200', name: '咸宁', fullName: '咸宁市', province: '湖北省', group: '湖北省', region: '华中', lng: 114.3055, lat: 30.5931, approx: true },
  { id: '421300', name: '随州', fullName: '随州市', province: '湖北省', group: '湖北省', region: '华中', lng: 114.3055, lat: 30.5931, approx: true },
  { id: '422800', name: '恩施土家族苗族', fullName: '恩施土家族苗族自治州', province: '湖北省', group: '湖北省', region: '华中', lng: 114.3055, lat: 30.5931, approx: true },
  { id: '429000', name: '湖北省-自治区直辖县级行政区划', fullName: '湖北省-自治区直辖县级行政区划', province: '湖北省', group: '湖北省', region: '华中', lng: 114.3055, lat: 30.5931, approx: true },
  { id: '430100', name: '长沙', fullName: '长沙市', province: '湖南省', group: '湖南省', region: '华中', lng: 112.9388, lat: 28.2282, approx: false },
  { id: '430200', name: '株洲', fullName: '株洲市', province: '湖南省', group: '湖南省', region: '华中', lng: 112.9388, lat: 28.2282, approx: true },
  { id: '430300', name: '湘潭', fullName: '湘潭市', province: '湖南省', group: '湖南省', region: '华中', lng: 112.9388, lat: 28.2282, approx: true },
  { id: '430400', name: '衡阳', fullName: '衡阳市', province: '湖南省', group: '湖南省', region: '华中', lng: 112.9388, lat: 28.2282, approx: true },
  { id: '430500', name: '邵阳', fullName: '邵阳市', province: '湖南省', group: '湖南省', region: '华中', lng: 112.9388, lat: 28.2282, approx: true },
  { id: '430600', name: '岳阳', fullName: '岳阳市', province: '湖南省', group: '湖南省', region: '华中', lng: 112.9388, lat: 28.2282, approx: true },
  { id: '430700', name: '常德', fullName: '常德市', province: '湖南省', group: '湖南省', region: '华中', lng: 112.9388, lat: 28.2282, approx: true },
  { id: '430800', name: '张家界', fullName: '张家界市', province: '湖南省', group: '湖南省', region: '华中', lng: 112.9388, lat: 28.2282, approx: true },
  { id: '430900', name: '益阳', fullName: '益阳市', province: '湖南省', group: '湖南省', region: '华中', lng: 112.9388, lat: 28.2282, approx: true },
  { id: '431000', name: '郴州', fullName: '郴州市', province: '湖南省', group: '湖南省', region: '华中', lng: 112.9388, lat: 28.2282, approx: true },
  { id: '431100', name: '永州', fullName: '永州市', province: '湖南省', group: '湖南省', region: '华中', lng: 112.9388, lat: 28.2282, approx: true },
  { id: '431200', name: '怀化', fullName: '怀化市', province: '湖南省', group: '湖南省', region: '华中', lng: 112.9388, lat: 28.2282, approx: true },
  { id: '431300', name: '娄底', fullName: '娄底市', province: '湖南省', group: '湖南省', region: '华中', lng: 112.9388, lat: 28.2282, approx: true },
  { id: '433100', name: '湘西土家族苗族', fullName: '湘西土家族苗族自治州', province: '湖南省', group: '湖南省', region: '华中', lng: 112.9388, lat: 28.2282, approx: true },
  { id: '440100', name: '广州', fullName: '广州市', province: '广东省', group: '广东省', region: '华南', lng: 113.2644, lat: 23.1291, approx: false },
  { id: '440200', name: '韶关', fullName: '韶关市', province: '广东省', group: '广东省', region: '华南', lng: 113.2644, lat: 23.1291, approx: true },
  { id: '440300', name: '深圳', fullName: '深圳市', province: '广东省', group: '广东省', region: '华南', lng: 114.0579, lat: 22.5431, approx: false },
  { id: '440400', name: '珠海', fullName: '珠海市', province: '广东省', group: '广东省', region: '华南', lng: 113.5767, lat: 22.271, approx: false },
  { id: '440500', name: '汕头', fullName: '汕头市', province: '广东省', group: '广东省', region: '华南', lng: 113.2644, lat: 23.1291, approx: true },
  { id: '440600', name: '佛山', fullName: '佛山市', province: '广东省', group: '广东省', region: '华南', lng: 113.1214, lat: 23.0218, approx: false },
  { id: '440700', name: '江门', fullName: '江门市', province: '广东省', group: '广东省', region: '华南', lng: 113.2644, lat: 23.1291, approx: true },
  { id: '440800', name: '湛江', fullName: '湛江市', province: '广东省', group: '广东省', region: '华南', lng: 113.2644, lat: 23.1291, approx: true },
  { id: '440900', name: '茂名', fullName: '茂名市', province: '广东省', group: '广东省', region: '华南', lng: 113.2644, lat: 23.1291, approx: true },
  { id: '441200', name: '肇庆', fullName: '肇庆市', province: '广东省', group: '广东省', region: '华南', lng: 113.2644, lat: 23.1291, approx: true },
  { id: '441300', name: '惠州', fullName: '惠州市', province: '广东省', group: '广东省', region: '华南', lng: 113.2644, lat: 23.1291, approx: true },
  { id: '441400', name: '梅州', fullName: '梅州市', province: '广东省', group: '广东省', region: '华南', lng: 113.2644, lat: 23.1291, approx: true },
  { id: '441500', name: '汕尾', fullName: '汕尾市', province: '广东省', group: '广东省', region: '华南', lng: 113.2644, lat: 23.1291, approx: true },
  { id: '441600', name: '河源', fullName: '河源市', province: '广东省', group: '广东省', region: '华南', lng: 113.2644, lat: 23.1291, approx: true },
  { id: '441700', name: '阳江', fullName: '阳江市', province: '广东省', group: '广东省', region: '华南', lng: 113.2644, lat: 23.1291, approx: true },
  { id: '441800', name: '清远', fullName: '清远市', province: '广东省', group: '广东省', region: '华南', lng: 113.2644, lat: 23.1291, approx: true },
  { id: '441900', name: '东莞', fullName: '东莞市', province: '广东省', group: '广东省', region: '华南', lng: 113.7463, lat: 23.0209, approx: false },
  { id: '442000', name: '中山', fullName: '中山市', province: '广东省', group: '广东省', region: '华南', lng: 113.2644, lat: 23.1291, approx: true },
  { id: '445100', name: '潮州', fullName: '潮州市', province: '广东省', group: '广东省', region: '华南', lng: 113.2644, lat: 23.1291, approx: true },
  { id: '445200', name: '揭阳', fullName: '揭阳市', province: '广东省', group: '广东省', region: '华南', lng: 113.2644, lat: 23.1291, approx: true },
  { id: '445300', name: '云浮', fullName: '云浮市', province: '广东省', group: '广东省', region: '华南', lng: 113.2644, lat: 23.1291, approx: true },
  { id: '450100', name: '南宁', fullName: '南宁市', province: '广西壮族自治区', group: '广西壮族自治区', region: '华南', lng: 108.3669, lat: 22.817, approx: false },
  { id: '450200', name: '柳州', fullName: '柳州市', province: '广西壮族自治区', group: '广西壮族自治区', region: '华南', lng: 108.3669, lat: 22.817, approx: true },
  { id: '450300', name: '桂林', fullName: '桂林市', province: '广西壮族自治区', group: '广西壮族自治区', region: '华南', lng: 108.3669, lat: 22.817, approx: true },
  { id: '450400', name: '梧州', fullName: '梧州市', province: '广西壮族自治区', group: '广西壮族自治区', region: '华南', lng: 108.3669, lat: 22.817, approx: true },
  { id: '450500', name: '北海', fullName: '北海市', province: '广西壮族自治区', group: '广西壮族自治区', region: '华南', lng: 108.3669, lat: 22.817, approx: true },
  { id: '450600', name: '防城港', fullName: '防城港市', province: '广西壮族自治区', group: '广西壮族自治区', region: '华南', lng: 108.3669, lat: 22.817, approx: true },
  { id: '450700', name: '钦州', fullName: '钦州市', province: '广西壮族自治区', group: '广西壮族自治区', region: '华南', lng: 108.3669, lat: 22.817, approx: true },
  { id: '450800', name: '贵港', fullName: '贵港市', province: '广西壮族自治区', group: '广西壮族自治区', region: '华南', lng: 108.3669, lat: 22.817, approx: true },
  { id: '450900', name: '玉林', fullName: '玉林市', province: '广西壮族自治区', group: '广西壮族自治区', region: '华南', lng: 108.3669, lat: 22.817, approx: true },
  { id: '451000', name: '百色', fullName: '百色市', province: '广西壮族自治区', group: '广西壮族自治区', region: '华南', lng: 108.3669, lat: 22.817, approx: true },
  { id: '451100', name: '贺州', fullName: '贺州市', province: '广西壮族自治区', group: '广西壮族自治区', region: '华南', lng: 108.3669, lat: 22.817, approx: true },
  { id: '451200', name: '河池', fullName: '河池市', province: '广西壮族自治区', group: '广西壮族自治区', region: '华南', lng: 108.3669, lat: 22.817, approx: true },
  { id: '451300', name: '来宾', fullName: '来宾市', province: '广西壮族自治区', group: '广西壮族自治区', region: '华南', lng: 108.3669, lat: 22.817, approx: true },
  { id: '451400', name: '崇左', fullName: '崇左市', province: '广西壮族自治区', group: '广西壮族自治区', region: '华南', lng: 108.3669, lat: 22.817, approx: true },
  { id: '460100', name: '海口', fullName: '海口市', province: '海南省', group: '海南省', region: '华南', lng: 110.1983, lat: 20.044, approx: false },
  { id: '460200', name: '三亚', fullName: '三亚市', province: '海南省', group: '海南省', region: '华南', lng: 110.1983, lat: 20.044, approx: true },
  { id: '460300', name: '三沙', fullName: '三沙市', province: '海南省', group: '海南省', region: '华南', lng: 110.1983, lat: 20.044, approx: true },
  { id: '460400', name: '儋州', fullName: '儋州市', province: '海南省', group: '海南省', region: '华南', lng: 110.1983, lat: 20.044, approx: true },
  { id: '469000', name: '海南省-自治区直辖县级行政区划', fullName: '海南省-自治区直辖县级行政区划', province: '海南省', group: '海南省', region: '华南', lng: 110.1983, lat: 20.044, approx: true },
  { id: '500000', name: '重庆', fullName: '重庆市', province: '重庆市', group: '重庆市', region: '西南', lng: 106.5516, lat: 29.563, approx: false },
  { id: '510100', name: '成都', fullName: '成都市', province: '四川省', group: '四川省', region: '西南', lng: 104.0665, lat: 30.5723, approx: false },
  { id: '510300', name: '自贡', fullName: '自贡市', province: '四川省', group: '四川省', region: '西南', lng: 104.0665, lat: 30.5723, approx: true },
  { id: '510400', name: '攀枝花', fullName: '攀枝花市', province: '四川省', group: '四川省', region: '西南', lng: 104.0665, lat: 30.5723, approx: true },
  { id: '510500', name: '泸州', fullName: '泸州市', province: '四川省', group: '四川省', region: '西南', lng: 104.0665, lat: 30.5723, approx: true },
  { id: '510600', name: '德阳', fullName: '德阳市', province: '四川省', group: '四川省', region: '西南', lng: 104.0665, lat: 30.5723, approx: true },
  { id: '510700', name: '绵阳', fullName: '绵阳市', province: '四川省', group: '四川省', region: '西南', lng: 104.0665, lat: 30.5723, approx: true },
  { id: '510800', name: '广元', fullName: '广元市', province: '四川省', group: '四川省', region: '西南', lng: 104.0665, lat: 30.5723, approx: true },
  { id: '510900', name: '遂宁', fullName: '遂宁市', province: '四川省', group: '四川省', region: '西南', lng: 104.0665, lat: 30.5723, approx: true },
  { id: '511000', name: '内江', fullName: '内江市', province: '四川省', group: '四川省', region: '西南', lng: 104.0665, lat: 30.5723, approx: true },
  { id: '511100', name: '乐山', fullName: '乐山市', province: '四川省', group: '四川省', region: '西南', lng: 104.0665, lat: 30.5723, approx: true },
  { id: '511300', name: '南充', fullName: '南充市', province: '四川省', group: '四川省', region: '西南', lng: 104.0665, lat: 30.5723, approx: true },
  { id: '511400', name: '眉山', fullName: '眉山市', province: '四川省', group: '四川省', region: '西南', lng: 104.0665, lat: 30.5723, approx: true },
  { id: '511500', name: '宜宾', fullName: '宜宾市', province: '四川省', group: '四川省', region: '西南', lng: 104.0665, lat: 30.5723, approx: true },
  { id: '511600', name: '广安', fullName: '广安市', province: '四川省', group: '四川省', region: '西南', lng: 104.0665, lat: 30.5723, approx: true },
  { id: '511700', name: '达州', fullName: '达州市', province: '四川省', group: '四川省', region: '西南', lng: 104.0665, lat: 30.5723, approx: true },
  { id: '511800', name: '雅安', fullName: '雅安市', province: '四川省', group: '四川省', region: '西南', lng: 104.0665, lat: 30.5723, approx: true },
  { id: '511900', name: '巴中', fullName: '巴中市', province: '四川省', group: '四川省', region: '西南', lng: 104.0665, lat: 30.5723, approx: true },
  { id: '512000', name: '资阳', fullName: '资阳市', province: '四川省', group: '四川省', region: '西南', lng: 104.0665, lat: 30.5723, approx: true },
  { id: '513200', name: '阿坝藏族羌族', fullName: '阿坝藏族羌族自治州', province: '四川省', group: '四川省', region: '西南', lng: 104.0665, lat: 30.5723, approx: true },
  { id: '513300', name: '甘孜藏族', fullName: '甘孜藏族自治州', province: '四川省', group: '四川省', region: '西南', lng: 104.0665, lat: 30.5723, approx: true },
  { id: '513400', name: '凉山彝族', fullName: '凉山彝族自治州', province: '四川省', group: '四川省', region: '西南', lng: 104.0665, lat: 30.5723, approx: true },
  { id: '520100', name: '贵阳', fullName: '贵阳市', province: '贵州省', group: '贵州省', region: '西南', lng: 106.6302, lat: 26.6477, approx: false },
  { id: '520200', name: '六盘水', fullName: '六盘水市', province: '贵州省', group: '贵州省', region: '西南', lng: 106.6302, lat: 26.6477, approx: true },
  { id: '520300', name: '遵义', fullName: '遵义市', province: '贵州省', group: '贵州省', region: '西南', lng: 106.6302, lat: 26.6477, approx: true },
  { id: '520400', name: '安顺', fullName: '安顺市', province: '贵州省', group: '贵州省', region: '西南', lng: 106.6302, lat: 26.6477, approx: true },
  { id: '520500', name: '毕节', fullName: '毕节市', province: '贵州省', group: '贵州省', region: '西南', lng: 106.6302, lat: 26.6477, approx: true },
  { id: '520600', name: '铜仁', fullName: '铜仁市', province: '贵州省', group: '贵州省', region: '西南', lng: 106.6302, lat: 26.6477, approx: true },
  { id: '522300', name: '黔西南布依族苗族', fullName: '黔西南布依族苗族自治州', province: '贵州省', group: '贵州省', region: '西南', lng: 106.6302, lat: 26.6477, approx: true },
  { id: '522600', name: '黔东南苗族侗族', fullName: '黔东南苗族侗族自治州', province: '贵州省', group: '贵州省', region: '西南', lng: 106.6302, lat: 26.6477, approx: true },
  { id: '522700', name: '黔南布依族苗族', fullName: '黔南布依族苗族自治州', province: '贵州省', group: '贵州省', region: '西南', lng: 106.6302, lat: 26.6477, approx: true },
  { id: '530100', name: '昆明', fullName: '昆明市', province: '云南省', group: '云南省', region: '西南', lng: 102.8329, lat: 24.8801, approx: false },
  { id: '530300', name: '曲靖', fullName: '曲靖市', province: '云南省', group: '云南省', region: '西南', lng: 102.8329, lat: 24.8801, approx: true },
  { id: '530400', name: '玉溪', fullName: '玉溪市', province: '云南省', group: '云南省', region: '西南', lng: 102.8329, lat: 24.8801, approx: true },
  { id: '530500', name: '保山', fullName: '保山市', province: '云南省', group: '云南省', region: '西南', lng: 102.8329, lat: 24.8801, approx: true },
  { id: '530600', name: '昭通', fullName: '昭通市', province: '云南省', group: '云南省', region: '西南', lng: 102.8329, lat: 24.8801, approx: true },
  { id: '530700', name: '丽江', fullName: '丽江市', province: '云南省', group: '云南省', region: '西南', lng: 102.8329, lat: 24.8801, approx: true },
  { id: '530800', name: '普洱', fullName: '普洱市', province: '云南省', group: '云南省', region: '西南', lng: 102.8329, lat: 24.8801, approx: true },
  { id: '530900', name: '临沧', fullName: '临沧市', province: '云南省', group: '云南省', region: '西南', lng: 102.8329, lat: 24.8801, approx: true },
  { id: '532300', name: '楚雄彝族', fullName: '楚雄彝族自治州', province: '云南省', group: '云南省', region: '西南', lng: 102.8329, lat: 24.8801, approx: true },
  { id: '532500', name: '红河哈尼族彝族', fullName: '红河哈尼族彝族自治州', province: '云南省', group: '云南省', region: '西南', lng: 102.8329, lat: 24.8801, approx: true },
  { id: '532600', name: '文山壮族苗族', fullName: '文山壮族苗族自治州', province: '云南省', group: '云南省', region: '西南', lng: 102.8329, lat: 24.8801, approx: true },
  { id: '532800', name: '西双版纳傣族', fullName: '西双版纳傣族自治州', province: '云南省', group: '云南省', region: '西南', lng: 102.8329, lat: 24.8801, approx: true },
  { id: '532900', name: '大理白族', fullName: '大理白族自治州', province: '云南省', group: '云南省', region: '西南', lng: 102.8329, lat: 24.8801, approx: true },
  { id: '533100', name: '德宏傣族景颇族', fullName: '德宏傣族景颇族自治州', province: '云南省', group: '云南省', region: '西南', lng: 102.8329, lat: 24.8801, approx: true },
  { id: '533300', name: '怒江傈僳族', fullName: '怒江傈僳族自治州', province: '云南省', group: '云南省', region: '西南', lng: 102.8329, lat: 24.8801, approx: true },
  { id: '533400', name: '迪庆藏族', fullName: '迪庆藏族自治州', province: '云南省', group: '云南省', region: '西南', lng: 102.8329, lat: 24.8801, approx: true },
  { id: '540100', name: '拉萨', fullName: '拉萨市', province: '西藏自治区', group: '西藏自治区', region: '西南', lng: 91.1322, lat: 29.6604, approx: false },
  { id: '540200', name: '日喀则', fullName: '日喀则市', province: '西藏自治区', group: '西藏自治区', region: '西南', lng: 91.1322, lat: 29.6604, approx: true },
  { id: '540300', name: '昌都', fullName: '昌都市', province: '西藏自治区', group: '西藏自治区', region: '西南', lng: 91.1322, lat: 29.6604, approx: true },
  { id: '540400', name: '林芝', fullName: '林芝市', province: '西藏自治区', group: '西藏自治区', region: '西南', lng: 91.1322, lat: 29.6604, approx: true },
  { id: '540500', name: '山南', fullName: '山南市', province: '西藏自治区', group: '西藏自治区', region: '西南', lng: 91.1322, lat: 29.6604, approx: true },
  { id: '540600', name: '那曲', fullName: '那曲市', province: '西藏自治区', group: '西藏自治区', region: '西南', lng: 91.1322, lat: 29.6604, approx: true },
  { id: '542500', name: '阿里', fullName: '阿里地区', province: '西藏自治区', group: '西藏自治区', region: '西南', lng: 91.1322, lat: 29.6604, approx: true },
  { id: '610100', name: '西安', fullName: '西安市', province: '陕西省', group: '陕西省', region: '西北', lng: 108.9398, lat: 34.3416, approx: false },
  { id: '610200', name: '铜川', fullName: '铜川市', province: '陕西省', group: '陕西省', region: '西北', lng: 108.9398, lat: 34.3416, approx: true },
  { id: '610300', name: '宝鸡', fullName: '宝鸡市', province: '陕西省', group: '陕西省', region: '西北', lng: 108.9398, lat: 34.3416, approx: true },
  { id: '610400', name: '咸阳', fullName: '咸阳市', province: '陕西省', group: '陕西省', region: '西北', lng: 108.9398, lat: 34.3416, approx: true },
  { id: '610500', name: '渭南', fullName: '渭南市', province: '陕西省', group: '陕西省', region: '西北', lng: 108.9398, lat: 34.3416, approx: true },
  { id: '610600', name: '延安', fullName: '延安市', province: '陕西省', group: '陕西省', region: '西北', lng: 108.9398, lat: 34.3416, approx: true },
  { id: '610700', name: '汉中', fullName: '汉中市', province: '陕西省', group: '陕西省', region: '西北', lng: 108.9398, lat: 34.3416, approx: true },
  { id: '610800', name: '榆林', fullName: '榆林市', province: '陕西省', group: '陕西省', region: '西北', lng: 108.9398, lat: 34.3416, approx: true },
  { id: '610900', name: '安康', fullName: '安康市', province: '陕西省', group: '陕西省', region: '西北', lng: 108.9398, lat: 34.3416, approx: true },
  { id: '611000', name: '商洛', fullName: '商洛市', province: '陕西省', group: '陕西省', region: '西北', lng: 108.9398, lat: 34.3416, approx: true },
  { id: '620100', name: '兰州', fullName: '兰州市', province: '甘肃省', group: '甘肃省', region: '西北', lng: 103.8343, lat: 36.0611, approx: false },
  { id: '620200', name: '嘉峪关', fullName: '嘉峪关市', province: '甘肃省', group: '甘肃省', region: '西北', lng: 103.8343, lat: 36.0611, approx: true },
  { id: '620300', name: '金昌', fullName: '金昌市', province: '甘肃省', group: '甘肃省', region: '西北', lng: 103.8343, lat: 36.0611, approx: true },
  { id: '620400', name: '白银', fullName: '白银市', province: '甘肃省', group: '甘肃省', region: '西北', lng: 103.8343, lat: 36.0611, approx: true },
  { id: '620500', name: '天水', fullName: '天水市', province: '甘肃省', group: '甘肃省', region: '西北', lng: 103.8343, lat: 36.0611, approx: true },
  { id: '620600', name: '武威', fullName: '武威市', province: '甘肃省', group: '甘肃省', region: '西北', lng: 103.8343, lat: 36.0611, approx: true },
  { id: '620700', name: '张掖', fullName: '张掖市', province: '甘肃省', group: '甘肃省', region: '西北', lng: 103.8343, lat: 36.0611, approx: true },
  { id: '620800', name: '平凉', fullName: '平凉市', province: '甘肃省', group: '甘肃省', region: '西北', lng: 103.8343, lat: 36.0611, approx: true },
  { id: '620900', name: '酒泉', fullName: '酒泉市', province: '甘肃省', group: '甘肃省', region: '西北', lng: 103.8343, lat: 36.0611, approx: true },
  { id: '621000', name: '庆阳', fullName: '庆阳市', province: '甘肃省', group: '甘肃省', region: '西北', lng: 103.8343, lat: 36.0611, approx: true },
  { id: '621100', name: '定西', fullName: '定西市', province: '甘肃省', group: '甘肃省', region: '西北', lng: 103.8343, lat: 36.0611, approx: true },
  { id: '621200', name: '陇南', fullName: '陇南市', province: '甘肃省', group: '甘肃省', region: '西北', lng: 103.8343, lat: 36.0611, approx: true },
  { id: '622900', name: '临夏回族', fullName: '临夏回族自治州', province: '甘肃省', group: '甘肃省', region: '西北', lng: 103.8343, lat: 36.0611, approx: true },
  { id: '623000', name: '甘南藏族', fullName: '甘南藏族自治州', province: '甘肃省', group: '甘肃省', region: '西北', lng: 103.8343, lat: 36.0611, approx: true },
  { id: '630100', name: '西宁', fullName: '西宁市', province: '青海省', group: '青海省', region: '西北', lng: 101.7782, lat: 36.6171, approx: false },
  { id: '630200', name: '海东', fullName: '海东市', province: '青海省', group: '青海省', region: '西北', lng: 101.7782, lat: 36.6171, approx: true },
  { id: '632200', name: '海北藏族', fullName: '海北藏族自治州', province: '青海省', group: '青海省', region: '西北', lng: 101.7782, lat: 36.6171, approx: true },
  { id: '632300', name: '黄南藏族', fullName: '黄南藏族自治州', province: '青海省', group: '青海省', region: '西北', lng: 101.7782, lat: 36.6171, approx: true },
  { id: '632500', name: '海南藏族', fullName: '海南藏族自治州', province: '青海省', group: '青海省', region: '西北', lng: 101.7782, lat: 36.6171, approx: true },
  { id: '632600', name: '果洛藏族', fullName: '果洛藏族自治州', province: '青海省', group: '青海省', region: '西北', lng: 101.7782, lat: 36.6171, approx: true },
  { id: '632700', name: '玉树藏族', fullName: '玉树藏族自治州', province: '青海省', group: '青海省', region: '西北', lng: 101.7782, lat: 36.6171, approx: true },
  { id: '632800', name: '海西蒙古族藏族', fullName: '海西蒙古族藏族自治州', province: '青海省', group: '青海省', region: '西北', lng: 101.7782, lat: 36.6171, approx: true },
  { id: '640100', name: '银川', fullName: '银川市', province: '宁夏回族自治区', group: '宁夏回族自治区', region: '西北', lng: 106.2309, lat: 38.4872, approx: false },
  { id: '640200', name: '石嘴山', fullName: '石嘴山市', province: '宁夏回族自治区', group: '宁夏回族自治区', region: '西北', lng: 106.2309, lat: 38.4872, approx: true },
  { id: '640300', name: '吴忠', fullName: '吴忠市', province: '宁夏回族自治区', group: '宁夏回族自治区', region: '西北', lng: 106.2309, lat: 38.4872, approx: true },
  { id: '640400', name: '固原', fullName: '固原市', province: '宁夏回族自治区', group: '宁夏回族自治区', region: '西北', lng: 106.2309, lat: 38.4872, approx: true },
  { id: '640500', name: '中卫', fullName: '中卫市', province: '宁夏回族自治区', group: '宁夏回族自治区', region: '西北', lng: 106.2309, lat: 38.4872, approx: true },
  { id: '650100', name: '乌鲁木齐', fullName: '乌鲁木齐市', province: '新疆维吾尔自治区', group: '新疆维吾尔自治区', region: '西北', lng: 87.6168, lat: 43.8256, approx: false },
  { id: '650200', name: '克拉玛依', fullName: '克拉玛依市', province: '新疆维吾尔自治区', group: '新疆维吾尔自治区', region: '西北', lng: 87.6168, lat: 43.8256, approx: true },
  { id: '650400', name: '吐鲁番', fullName: '吐鲁番市', province: '新疆维吾尔自治区', group: '新疆维吾尔自治区', region: '西北', lng: 87.6168, lat: 43.8256, approx: true },
  { id: '650500', name: '哈密', fullName: '哈密市', province: '新疆维吾尔自治区', group: '新疆维吾尔自治区', region: '西北', lng: 87.6168, lat: 43.8256, approx: true },
  { id: '652300', name: '昌吉回族', fullName: '昌吉回族自治州', province: '新疆维吾尔自治区', group: '新疆维吾尔自治区', region: '西北', lng: 87.6168, lat: 43.8256, approx: true },
  { id: '652700', name: '博尔塔拉蒙古', fullName: '博尔塔拉蒙古自治州', province: '新疆维吾尔自治区', group: '新疆维吾尔自治区', region: '西北', lng: 87.6168, lat: 43.8256, approx: true },
  { id: '652800', name: '巴音郭楞蒙古', fullName: '巴音郭楞蒙古自治州', province: '新疆维吾尔自治区', group: '新疆维吾尔自治区', region: '西北', lng: 87.6168, lat: 43.8256, approx: true },
  { id: '652900', name: '阿克苏', fullName: '阿克苏地区', province: '新疆维吾尔自治区', group: '新疆维吾尔自治区', region: '西北', lng: 87.6168, lat: 43.8256, approx: true },
  { id: '653000', name: '克孜勒苏柯尔克孜', fullName: '克孜勒苏柯尔克孜自治州', province: '新疆维吾尔自治区', group: '新疆维吾尔自治区', region: '西北', lng: 87.6168, lat: 43.8256, approx: true },
  { id: '653100', name: '喀什', fullName: '喀什地区', province: '新疆维吾尔自治区', group: '新疆维吾尔自治区', region: '西北', lng: 87.6168, lat: 43.8256, approx: true },
  { id: '653200', name: '和田', fullName: '和田地区', province: '新疆维吾尔自治区', group: '新疆维吾尔自治区', region: '西北', lng: 87.6168, lat: 43.8256, approx: true },
  { id: '654000', name: '伊犁哈萨克', fullName: '伊犁哈萨克自治州', province: '新疆维吾尔自治区', group: '新疆维吾尔自治区', region: '西北', lng: 87.6168, lat: 43.8256, approx: true },
  { id: '654200', name: '塔城', fullName: '塔城地区', province: '新疆维吾尔自治区', group: '新疆维吾尔自治区', region: '西北', lng: 87.6168, lat: 43.8256, approx: true },
  { id: '654300', name: '阿勒泰', fullName: '阿勒泰地区', province: '新疆维吾尔自治区', group: '新疆维吾尔自治区', region: '西北', lng: 87.6168, lat: 43.8256, approx: true },
  { id: '659000', name: '新疆维吾尔自治区-自治区直辖县级行政区划', fullName: '新疆维吾尔自治区-自治区直辖县级行政区划', province: '新疆维吾尔自治区', group: '新疆维吾尔自治区', region: '西北', lng: 87.6168, lat: 43.8256, approx: true },
];

export const OVERSEAS_PLACES: CityCoord[] = [
  { id: 'cn_tw', name: '中国台湾', fullName: '中国台湾', province: '', group: '中国港澳台地区', region: '中国港澳台地区', lng: 121.5654, lat: 25.033, approx: false },
  { id: 'cn_mo', name: '中国澳门', fullName: '中国澳门', province: '', group: '中国港澳台地区', region: '中国港澳台地区', lng: 113.5439, lat: 22.1987, approx: false },
  { id: 'cn_hk', name: '中国香港', fullName: '中国香港', province: '', group: '中国港澳台地区', region: '中国港澳台地区', lng: 114.1694, lat: 22.3193, approx: false },
  { id: 'BTN', name: '不丹', fullName: '不丹', province: '', group: '亚洲', region: '亚洲', lng: 90.5, lat: 27.5, approx: false },
  { id: 'TLS', name: '东帝汶', fullName: '东帝汶', province: '', group: '亚洲', region: '亚洲', lng: 125.9167, lat: -8.8333, approx: false },
  { id: 'CHN', name: '中国', fullName: '中国', province: '', group: '亚洲', region: '亚洲', lng: 105, lat: 35, approx: false },
  { id: 'UZB', name: '乌兹别克斯坦', fullName: '乌兹别克斯坦', province: '', group: '亚洲', region: '亚洲', lng: 64, lat: 41, approx: false },
  { id: 'YEM', name: '也门', fullName: '也门', province: '', group: '亚洲', region: '亚洲', lng: 48, lat: 15, approx: false },
  { id: 'ARM', name: '亚美尼亚', fullName: '亚美尼亚', province: '', group: '亚洲', region: '亚洲', lng: 45, lat: 40, approx: false },
  { id: 'ISR', name: '以色列', fullName: '以色列', province: '', group: '亚洲', region: '亚洲', lng: 35.13, lat: 31.47, approx: false },
  { id: 'IRQ', name: '伊拉克', fullName: '伊拉克', province: '', group: '亚洲', region: '亚洲', lng: 44, lat: 33, approx: false },
  { id: 'IRN', name: '伊朗', fullName: '伊朗', province: '', group: '亚洲', region: '亚洲', lng: 53, lat: 32, approx: false },
  { id: 'QAT', name: '卡塔尔', fullName: '卡塔尔', province: '', group: '亚洲', region: '亚洲', lng: 51.25, lat: 25.5, approx: false },
  { id: 'IND', name: '印度', fullName: '印度', province: '', group: '亚洲', region: '亚洲', lng: 77, lat: 20, approx: false },
  { id: 'IDN', name: '印度尼西亚', fullName: '印度尼西亚', province: '', group: '亚洲', region: '亚洲', lng: 120, lat: -5, approx: false },
  { id: 'SYR', name: '叙利亚', fullName: '叙利亚', province: '', group: '亚洲', region: '亚洲', lng: 38, lat: 35, approx: false },
  { id: 'KGZ', name: '吉尔吉斯斯坦', fullName: '吉尔吉斯斯坦', province: '', group: '亚洲', region: '亚洲', lng: 75, lat: 41, approx: false },
  { id: 'KAZ', name: '哈萨克斯坦', fullName: '哈萨克斯坦', province: '', group: '亚洲', region: '亚洲', lng: 68, lat: 48, approx: false },
  { id: 'TKM', name: '土库曼斯坦', fullName: '土库曼斯坦', province: '', group: '亚洲', region: '亚洲', lng: 60, lat: 40, approx: false },
  { id: 'TUR', name: '土耳其', fullName: '土耳其', province: '', group: '亚洲', region: '亚洲', lng: 35, lat: 39, approx: false },
  { id: 'TJK', name: '塔吉克斯坦', fullName: '塔吉克斯坦', province: '', group: '亚洲', region: '亚洲', lng: 71, lat: 39, approx: false },
  { id: 'BGD', name: '孟加拉国', fullName: '孟加拉国', province: '', group: '亚洲', region: '亚洲', lng: 90, lat: 24, approx: false },
  { id: 'NPL', name: '尼泊尔', fullName: '尼泊尔', province: '', group: '亚洲', region: '亚洲', lng: 84, lat: 28, approx: false },
  { id: 'PAK', name: '巴基斯坦', fullName: '巴基斯坦', province: '', group: '亚洲', region: '亚洲', lng: 70, lat: 30, approx: false },
  { id: 'BHR', name: '巴林', fullName: '巴林', province: '', group: '亚洲', region: '亚洲', lng: 50.55, lat: 26, approx: false },
  { id: 'BRN', name: '文莱', fullName: '文莱', province: '', group: '亚洲', region: '亚洲', lng: 114.6667, lat: 4.5, approx: false },
  { id: 'LKA', name: '斯里兰卡', fullName: '斯里兰卡', province: '', group: '亚洲', region: '亚洲', lng: 81, lat: 7, approx: false },
  { id: 'SGP', name: '新加坡', fullName: '新加坡', province: '', group: '亚洲', region: '亚洲', lng: 103.8, lat: 1.3667, approx: false },
  { id: 'JPN', name: '日本', fullName: '日本', province: '', group: '亚洲', region: '亚洲', lng: 138, lat: 36, approx: false },
  { id: 'PRK', name: '朝鲜', fullName: '朝鲜', province: '', group: '亚洲', region: '亚洲', lng: 127, lat: 40, approx: false },
  { id: 'KHM', name: '柬埔寨', fullName: '柬埔寨', province: '', group: '亚洲', region: '亚洲', lng: 105, lat: 13, approx: false },
  { id: 'GEO', name: '格鲁吉亚', fullName: '格鲁吉亚', province: '', group: '亚洲', region: '亚洲', lng: 43.5, lat: 42, approx: false },
  { id: 'SAU', name: '沙特阿拉伯', fullName: '沙特阿拉伯', province: '', group: '亚洲', region: '亚洲', lng: 45, lat: 25, approx: false },
  { id: 'THA', name: '泰国', fullName: '泰国', province: '', group: '亚洲', region: '亚洲', lng: 100, lat: 15, approx: false },
  { id: 'KWT', name: '科威特', fullName: '科威特', province: '', group: '亚洲', region: '亚洲', lng: 45.75, lat: 29.5, approx: false },
  { id: 'JOR', name: '约旦', fullName: '约旦', province: '', group: '亚洲', region: '亚洲', lng: 36, lat: 31, approx: false },
  { id: 'MMR', name: '缅甸', fullName: '缅甸', province: '', group: '亚洲', region: '亚洲', lng: 98, lat: 22, approx: false },
  { id: 'LAO', name: '老挝', fullName: '老挝', province: '', group: '亚洲', region: '亚洲', lng: 105, lat: 18, approx: false },
  { id: 'PHL', name: '菲律宾', fullName: '菲律宾', province: '', group: '亚洲', region: '亚洲', lng: 122, lat: 13, approx: false },
  { id: 'MNG', name: '蒙古', fullName: '蒙古', province: '', group: '亚洲', region: '亚洲', lng: 105, lat: 46, approx: false },
  { id: 'VNM', name: '越南', fullName: '越南', province: '', group: '亚洲', region: '亚洲', lng: 107.8333, lat: 16.1667, approx: false },
  { id: 'AZE', name: '阿塞拜疆', fullName: '阿塞拜疆', province: '', group: '亚洲', region: '亚洲', lng: 47.5, lat: 40.5, approx: false },
  { id: 'AFG', name: '阿富汗', fullName: '阿富汗', province: '', group: '亚洲', region: '亚洲', lng: 65, lat: 33, approx: false },
  { id: 'ARE', name: '阿拉伯联合酋长国', fullName: '阿拉伯联合酋长国', province: '', group: '亚洲', region: '亚洲', lng: 54, lat: 24, approx: false },
  { id: 'OMN', name: '阿曼', fullName: '阿曼', province: '', group: '亚洲', region: '亚洲', lng: 57, lat: 21, approx: false },
  { id: 'KOR', name: '韩国', fullName: '韩国', province: '', group: '亚洲', region: '亚洲', lng: 127.5, lat: 37, approx: false },
  { id: 'MDV', name: '马尔代夫', fullName: '马尔代夫', province: '', group: '亚洲', region: '亚洲', lng: 73, lat: 3.25, approx: false },
  { id: 'MYS', name: '马来西亚', fullName: '马来西亚', province: '', group: '亚洲', region: '亚洲', lng: 112.5, lat: 2.5, approx: false },
  { id: 'LBN', name: '黎巴嫩', fullName: '黎巴嫩', province: '', group: '亚洲', region: '亚洲', lng: 35.8333, lat: 33.8333, approx: false },
  { id: 'BLZ', name: '伯利兹', fullName: '伯利兹', province: '', group: '北美洲', region: '北美洲', lng: -88.75, lat: 17.25, approx: false },
  { id: 'CAN', name: '加拿大', fullName: '加拿大', province: '', group: '北美洲', region: '北美洲', lng: -95, lat: 60, approx: false },
  { id: 'GTM', name: '危地马拉', fullName: '危地马拉', province: '', group: '北美洲', region: '北美洲', lng: -90.25, lat: 15.5, approx: false },
  { id: 'CUB', name: '古巴', fullName: '古巴', province: '', group: '北美洲', region: '北美洲', lng: -80, lat: 21.5, approx: false },
  { id: 'CRI', name: '哥斯达黎加', fullName: '哥斯达黎加', province: '', group: '北美洲', region: '北美洲', lng: -84, lat: 10, approx: false },
  { id: 'LCA', name: '圣卢西亚', fullName: '圣卢西亚', province: '', group: '北美洲', region: '北美洲', lng: -60.9667, lat: 13.8833, approx: false },
  { id: 'KNA', name: '圣基茨和尼维斯', fullName: '圣基茨和尼维斯', province: '', group: '北美洲', region: '北美洲', lng: -62.75, lat: 17.3333, approx: false },
  { id: 'VCT', name: '圣文森特和格林纳丁斯', fullName: '圣文森特和格林纳丁斯', province: '', group: '北美洲', region: '北美洲', lng: -61.2, lat: 13.25, approx: false },
  { id: 'MEX', name: '墨西哥', fullName: '墨西哥', province: '', group: '北美洲', region: '北美洲', lng: -102, lat: 23, approx: false },
  { id: 'DOM', name: '多明尼加', fullName: '多明尼加', province: '', group: '北美洲', region: '北美洲', lng: -70.6667, lat: 19, approx: false },
  { id: 'DMA', name: '多米尼加', fullName: '多米尼加', province: '', group: '北美洲', region: '北美洲', lng: -61.3333, lat: 15.4167, approx: false },
  { id: 'ATG', name: '安提瓜和巴布达', fullName: '安提瓜和巴布达', province: '', group: '北美洲', region: '北美洲', lng: -61.8, lat: 17.05, approx: false },
  { id: 'NIC', name: '尼加拉瓜', fullName: '尼加拉瓜', province: '', group: '北美洲', region: '北美洲', lng: -85, lat: 13, approx: false },
  { id: 'BHS', name: '巴哈马', fullName: '巴哈马', province: '', group: '北美洲', region: '北美洲', lng: -76, lat: 24.25, approx: false },
  { id: 'BRB', name: '巴巴多斯', fullName: '巴巴多斯', province: '', group: '北美洲', region: '北美洲', lng: -59.5333, lat: 13.1667, approx: false },
  { id: 'PAN', name: '巴拿马', fullName: '巴拿马', province: '', group: '北美洲', region: '北美洲', lng: -80, lat: 9, approx: false },
  { id: 'GRD', name: '格林纳达', fullName: '格林纳达', province: '', group: '北美洲', region: '北美洲', lng: -61.6667, lat: 12.1167, approx: false },
  { id: 'HND', name: '洪都拉斯', fullName: '洪都拉斯', province: '', group: '北美洲', region: '北美洲', lng: -86.5, lat: 15, approx: false },
  { id: 'HTI', name: '海地', fullName: '海地', province: '', group: '北美洲', region: '北美洲', lng: -72.4167, lat: 19, approx: false },
  { id: 'JAM', name: '牙买加', fullName: '牙买加', province: '', group: '北美洲', region: '北美洲', lng: -77.5, lat: 18.25, approx: false },
  { id: 'TTO', name: '特立尼达和多巴哥', fullName: '特立尼达和多巴哥', province: '', group: '北美洲', region: '北美洲', lng: -61, lat: 11, approx: false },
  { id: 'USA', name: '美国', fullName: '美国', province: '', group: '北美洲', region: '北美洲', lng: -97, lat: 38, approx: false },
  { id: 'SLV', name: '萨尔瓦多', fullName: '萨尔瓦多', province: '', group: '北美洲', region: '北美洲', lng: -88.9167, lat: 13.8333, approx: false },
  { id: 'URY', name: '乌拉圭', fullName: '乌拉圭', province: '', group: '南美洲', region: '南美洲', lng: -56, lat: -33, approx: false },
  { id: 'ECU', name: '厄瓜多尔', fullName: '厄瓜多尔', province: '', group: '南美洲', region: '南美洲', lng: -77.5, lat: -2, approx: false },
  { id: 'COL', name: '哥伦比亚', fullName: '哥伦比亚', province: '', group: '南美洲', region: '南美洲', lng: -72, lat: 4, approx: false },
  { id: 'GUY', name: '圭亚那', fullName: '圭亚那', province: '', group: '南美洲', region: '南美洲', lng: -59, lat: 5, approx: false },
  { id: 'VEN', name: '委内瑞拉', fullName: '委内瑞拉', province: '', group: '南美洲', region: '南美洲', lng: -66, lat: 8, approx: false },
  { id: 'PRY', name: '巴拉圭', fullName: '巴拉圭', province: '', group: '南美洲', region: '南美洲', lng: -58, lat: -23, approx: false },
  { id: 'BRA', name: '巴西', fullName: '巴西', province: '', group: '南美洲', region: '南美洲', lng: -55, lat: -10, approx: false },
  { id: 'CHL', name: '智利', fullName: '智利', province: '', group: '南美洲', region: '南美洲', lng: -71, lat: -30, approx: false },
  { id: 'BOL', name: '玻利维亚', fullName: '玻利维亚', province: '', group: '南美洲', region: '南美洲', lng: -65, lat: -17, approx: false },
  { id: 'PER', name: '秘鲁', fullName: '秘鲁', province: '', group: '南美洲', region: '南美洲', lng: -76, lat: -10, approx: false },
  { id: 'SUR', name: '苏里南', fullName: '苏里南', province: '', group: '南美洲', region: '南美洲', lng: -56, lat: 4, approx: false },
  { id: 'ARG', name: '阿根廷', fullName: '阿根廷', province: '', group: '南美洲', region: '南美洲', lng: -64, lat: -34, approx: false },
  { id: 'TUV', name: '图瓦卢', fullName: '图瓦卢', province: '', group: '大洋洲', region: '大洋洲', lng: 178, lat: -8, approx: false },
  { id: 'KIR', name: '基里巴斯', fullName: '基里巴斯', province: '', group: '大洋洲', region: '大洋洲', lng: 173, lat: 1.4167, approx: false },
  { id: 'FSM', name: '密克罗尼西亚', fullName: '密克罗尼西亚', province: '', group: '大洋洲', region: '大洋洲', lng: 158.25, lat: 6.9167, approx: false },
  { id: 'PNG', name: '巴布亚新几内亚', fullName: '巴布亚新几内亚', province: '', group: '大洋洲', region: '大洋洲', lng: 147, lat: -6, approx: false },
  { id: 'PLW', name: '帕劳', fullName: '帕劳', province: '', group: '大洋洲', region: '大洋洲', lng: 134.5, lat: 7.5, approx: false },
  { id: 'SLB', name: '所罗门群岛', fullName: '所罗门群岛', province: '', group: '大洋洲', region: '大洋洲', lng: 159, lat: -8, approx: false },
  { id: 'FJI', name: '斐济', fullName: '斐济', province: '', group: '大洋洲', region: '大洋洲', lng: 175, lat: -18, approx: false },
  { id: 'NZL', name: '新西兰', fullName: '新西兰', province: '', group: '大洋洲', region: '大洋洲', lng: 174, lat: -41, approx: false },
  { id: 'TON', name: '汤加', fullName: '汤加', province: '', group: '大洋洲', region: '大洋洲', lng: -175, lat: -20, approx: false },
  { id: 'AUS', name: '澳大利亚', fullName: '澳大利亚', province: '', group: '大洋洲', region: '大洋洲', lng: 133, lat: -27, approx: false },
  { id: 'NRU', name: '瑙鲁', fullName: '瑙鲁', province: '', group: '大洋洲', region: '大洋洲', lng: 166.9167, lat: -0.5333, approx: false },
  { id: 'VUT', name: '瓦努阿图', fullName: '瓦努阿图', province: '', group: '大洋洲', region: '大洋洲', lng: 167, lat: -16, approx: false },
  { id: 'WSM', name: '萨摩亚', fullName: '萨摩亚', province: '', group: '大洋洲', region: '大洋洲', lng: -172.3333, lat: -13.5833, approx: false },
  { id: 'MHL', name: '马绍尔群岛', fullName: '马绍尔群岛', province: '', group: '大洋洲', region: '大洋洲', lng: 168, lat: 9, approx: false },
  { id: 'DNK', name: '丹麦', fullName: '丹麦', province: '', group: '欧洲', region: '欧洲', lng: 10, lat: 56, approx: false },
  { id: 'UKR', name: '乌克兰', fullName: '乌克兰', province: '', group: '欧洲', region: '欧洲', lng: 32, lat: 49, approx: false },
  { id: 'RUS', name: '俄罗斯', fullName: '俄罗斯', province: '', group: '欧洲', region: '欧洲', lng: 100, lat: 60, approx: false },
  { id: 'BGR', name: '保加利亚', fullName: '保加利亚', province: '', group: '欧洲', region: '欧洲', lng: 25, lat: 43, approx: false },
  { id: 'HRV', name: '克罗地亚', fullName: '克罗地亚', province: '', group: '欧洲', region: '欧洲', lng: 15.5, lat: 45.1667, approx: false },
  { id: 'ISL', name: '冰岛', fullName: '冰岛', province: '', group: '欧洲', region: '欧洲', lng: -18, lat: 65, approx: false },
  { id: 'LIE', name: '列支敦士登', fullName: '列支敦士登', province: '', group: '欧洲', region: '欧洲', lng: 9.5333, lat: 47.2667, approx: false },
  { id: 'HUN', name: '匈牙利', fullName: '匈牙利', province: '', group: '欧洲', region: '欧洲', lng: 20, lat: 47, approx: false },
  { id: 'MKD', name: '北馬其頓', fullName: '北馬其頓', province: '', group: '欧洲', region: '欧洲', lng: 22, lat: 41.8333, approx: false },
  { id: 'LUX', name: '卢森堡', fullName: '卢森堡', province: '', group: '欧洲', region: '欧洲', lng: 6.1667, lat: 49.75, approx: false },
  { id: 'SMR', name: '圣马力诺', fullName: '圣马力诺', province: '', group: '欧洲', region: '欧洲', lng: 12.4167, lat: 43.7667, approx: false },
  { id: 'SRB', name: '塞尔维亚', fullName: '塞尔维亚', province: '', group: '欧洲', region: '欧洲', lng: 21, lat: 44, approx: false },
  { id: 'CYP', name: '塞浦路斯', fullName: '塞浦路斯', province: '', group: '欧洲', region: '欧洲', lng: 33, lat: 35, approx: false },
  { id: 'AUT', name: '奥地利', fullName: '奥地利', province: '', group: '欧洲', region: '欧洲', lng: 13.3333, lat: 47.3333, approx: false },
  { id: 'AND', name: '安道尔', fullName: '安道尔', province: '', group: '欧洲', region: '欧洲', lng: 1.5, lat: 42.5, approx: false },
  { id: 'GRC', name: '希腊', fullName: '希腊', province: '', group: '欧洲', region: '欧洲', lng: 22, lat: 39, approx: false },
  { id: 'DEU', name: '德国', fullName: '德国', province: '', group: '欧洲', region: '欧洲', lng: 9, lat: 51, approx: false },
  { id: 'ITA', name: '意大利', fullName: '意大利', province: '', group: '欧洲', region: '欧洲', lng: 12.8333, lat: 42.8333, approx: false },
  { id: 'LVA', name: '拉脱维亚', fullName: '拉脱维亚', province: '', group: '欧洲', region: '欧洲', lng: 25, lat: 57, approx: false },
  { id: 'NOR', name: '挪威', fullName: '挪威', province: '', group: '欧洲', region: '欧洲', lng: 10, lat: 62, approx: false },
  { id: 'CZE', name: '捷克', fullName: '捷克', province: '', group: '欧洲', region: '欧洲', lng: 15.5, lat: 49.75, approx: false },
  { id: 'MDA', name: '摩尔多瓦', fullName: '摩尔多瓦', province: '', group: '欧洲', region: '欧洲', lng: 29, lat: 47, approx: false },
  { id: 'MCO', name: '摩纳哥', fullName: '摩纳哥', province: '', group: '欧洲', region: '欧洲', lng: 7.4, lat: 43.7333, approx: false },
  { id: 'SVK', name: '斯洛伐克', fullName: '斯洛伐克', province: '', group: '欧洲', region: '欧洲', lng: 19.5, lat: 48.6667, approx: false },
  { id: 'SVN', name: '斯洛文尼亚', fullName: '斯洛文尼亚', province: '', group: '欧洲', region: '欧洲', lng: 14.8167, lat: 46.1167, approx: false },
  { id: 'VAT', name: '梵蒂冈', fullName: '梵蒂冈', province: '', group: '欧洲', region: '欧洲', lng: 12.45, lat: 41.9, approx: false },
  { id: 'BEL', name: '比利时', fullName: '比利时', province: '', group: '欧洲', region: '欧洲', lng: 4, lat: 50.8333, approx: false },
  { id: 'FRA', name: '法国', fullName: '法国', province: '', group: '欧洲', region: '欧洲', lng: 2, lat: 46, approx: false },
  { id: 'POL', name: '波兰', fullName: '波兰', province: '', group: '欧洲', region: '欧洲', lng: 20, lat: 52, approx: false },
  { id: 'BIH', name: '波斯尼亚和黑塞哥维那', fullName: '波斯尼亚和黑塞哥维那', province: '', group: '欧洲', region: '欧洲', lng: 18, lat: 44, approx: false },
  { id: 'IRL', name: '爱尔兰', fullName: '爱尔兰', province: '', group: '欧洲', region: '欧洲', lng: -8, lat: 53, approx: false },
  { id: 'EST', name: '爱沙尼亚', fullName: '爱沙尼亚', province: '', group: '欧洲', region: '欧洲', lng: 26, lat: 59, approx: false },
  { id: 'SWE', name: '瑞典', fullName: '瑞典', province: '', group: '欧洲', region: '欧洲', lng: 15, lat: 62, approx: false },
  { id: 'CHE', name: '瑞士', fullName: '瑞士', province: '', group: '欧洲', region: '欧洲', lng: 8, lat: 47, approx: false },
  { id: 'BLR', name: '白俄罗斯', fullName: '白俄罗斯', province: '', group: '欧洲', region: '欧洲', lng: 28, lat: 53, approx: false },
  { id: 'LTU', name: '立陶宛', fullName: '立陶宛', province: '', group: '欧洲', region: '欧洲', lng: 24, lat: 56, approx: false },
  { id: 'ROU', name: '罗马尼亚', fullName: '罗马尼亚', province: '', group: '欧洲', region: '欧洲', lng: 25, lat: 46, approx: false },
  { id: 'FIN', name: '芬兰', fullName: '芬兰', province: '', group: '欧洲', region: '欧洲', lng: 26, lat: 64, approx: false },
  { id: 'GBR', name: '英国', fullName: '英国', province: '', group: '欧洲', region: '欧洲', lng: -2, lat: 54, approx: false },
  { id: 'NLD', name: '荷兰', fullName: '荷兰', province: '', group: '欧洲', region: '欧洲', lng: 5.75, lat: 52.5, approx: false },
  { id: 'PRT', name: '葡萄牙', fullName: '葡萄牙', province: '', group: '欧洲', region: '欧洲', lng: -8, lat: 39.5, approx: false },
  { id: 'ESP', name: '西班牙', fullName: '西班牙', province: '', group: '欧洲', region: '欧洲', lng: -4, lat: 40, approx: false },
  { id: 'ALB', name: '阿尔巴尼亚', fullName: '阿尔巴尼亚', province: '', group: '欧洲', region: '欧洲', lng: 20, lat: 41, approx: false },
  { id: 'MLT', name: '马耳他', fullName: '马耳他', province: '', group: '欧洲', region: '欧洲', lng: 14.5833, lat: 35.8333, approx: false },
  { id: 'MNE', name: '黑山', fullName: '黑山', province: '', group: '欧洲', region: '欧洲', lng: 19.3, lat: 42.5, approx: false },
  { id: 'CAF', name: '中非共和国', fullName: '中非共和国', province: '', group: '非洲', region: '非洲', lng: 21, lat: 7, approx: false },
  { id: 'UGA', name: '乌干达', fullName: '乌干达', province: '', group: '非洲', region: '非洲', lng: 32, lat: 1, approx: false },
  { id: 'TCD', name: '乍得', fullName: '乍得', province: '', group: '非洲', region: '非洲', lng: 19, lat: 15, approx: false },
  { id: 'CPV', name: '佛得角', fullName: '佛得角', province: '', group: '非洲', region: '非洲', lng: -24, lat: 16, approx: false },
  { id: 'GMB', name: '冈比亚', fullName: '冈比亚', province: '', group: '非洲', region: '非洲', lng: -16.5667, lat: 13.4667, approx: false },
  { id: 'GIN', name: '几内亚', fullName: '几内亚', province: '', group: '非洲', region: '非洲', lng: -10, lat: 11, approx: false },
  { id: 'GNB', name: '几内亚比绍', fullName: '几内亚比绍', province: '', group: '非洲', region: '非洲', lng: -15, lat: 12, approx: false },
  { id: 'COG', name: '刚果', fullName: '刚果', province: '', group: '非洲', region: '非洲', lng: 15, lat: -1, approx: false },
  { id: 'LBY', name: '利比亚', fullName: '利比亚', province: '', group: '非洲', region: '非洲', lng: 17, lat: 25, approx: false },
  { id: 'LBR', name: '利比里亚', fullName: '利比里亚', province: '', group: '非洲', region: '非洲', lng: -9.5, lat: 6.5, approx: false },
  { id: 'GHA', name: '加纳', fullName: '加纳', province: '', group: '非洲', region: '非洲', lng: -2, lat: 8, approx: false },
  { id: 'GAB', name: '加蓬', fullName: '加蓬', province: '', group: '非洲', region: '非洲', lng: 11.75, lat: -1, approx: false },
  { id: 'SSD', name: '南苏丹', fullName: '南苏丹', province: '', group: '非洲', region: '非洲', lng: 30, lat: 7, approx: false },
  { id: 'ZAF', name: '南非', fullName: '南非', province: '', group: '非洲', region: '非洲', lng: 24, lat: -29, approx: false },
  { id: 'BWA', name: '博茨瓦纳', fullName: '博茨瓦纳', province: '', group: '非洲', region: '非洲', lng: 24, lat: -22, approx: false },
  { id: 'RWA', name: '卢旺达', fullName: '卢旺达', province: '', group: '非洲', region: '非洲', lng: 30, lat: -2, approx: false },
  { id: 'ERI', name: '厄立特里亚', fullName: '厄立特里亚', province: '', group: '非洲', region: '非洲', lng: 39, lat: 15, approx: false },
  { id: 'DJI', name: '吉布提', fullName: '吉布提', province: '', group: '非洲', region: '非洲', lng: 43, lat: 11.5, approx: false },
  { id: 'CMR', name: '喀麦隆', fullName: '喀麦隆', province: '', group: '非洲', region: '非洲', lng: 12, lat: 6, approx: false },
  { id: 'STP', name: '圣多美和普林西比', fullName: '圣多美和普林西比', province: '', group: '非洲', region: '非洲', lng: 7, lat: 1, approx: false },
  { id: 'TZA', name: '坦桑尼亚', fullName: '坦桑尼亚', province: '', group: '非洲', region: '非洲', lng: 35, lat: -6, approx: false },
  { id: 'EGY', name: '埃及', fullName: '埃及', province: '', group: '非洲', region: '非洲', lng: 30, lat: 27, approx: false },
  { id: 'ETH', name: '埃塞俄比亚', fullName: '埃塞俄比亚', province: '', group: '非洲', region: '非洲', lng: 38, lat: 8, approx: false },
  { id: 'SEN', name: '塞内加尔', fullName: '塞内加尔', province: '', group: '非洲', region: '非洲', lng: -14, lat: 14, approx: false },
  { id: 'SLE', name: '塞拉利昂', fullName: '塞拉利昂', province: '', group: '非洲', region: '非洲', lng: -11.5, lat: 8.5, approx: false },
  { id: 'SYC', name: '塞舌尔', fullName: '塞舌尔', province: '', group: '非洲', region: '非洲', lng: 55.6667, lat: -4.5833, approx: false },
  { id: 'TGO', name: '多哥', fullName: '多哥', province: '', group: '非洲', region: '非洲', lng: 1.1667, lat: 8, approx: false },
  { id: 'AGO', name: '安哥拉', fullName: '安哥拉', province: '', group: '非洲', region: '非洲', lng: 18.5, lat: -12.5, approx: false },
  { id: 'NGA', name: '尼日利亚', fullName: '尼日利亚', province: '', group: '非洲', region: '非洲', lng: 8, lat: 10, approx: false },
  { id: 'NER', name: '尼日尔', fullName: '尼日尔', province: '', group: '非洲', region: '非洲', lng: 8, lat: 16, approx: false },
  { id: 'BFA', name: '布基纳法索', fullName: '布基纳法索', province: '', group: '非洲', region: '非洲', lng: -2, lat: 13, approx: false },
  { id: 'BDI', name: '布隆迪', fullName: '布隆迪', province: '', group: '非洲', region: '非洲', lng: 30, lat: -3.5, approx: false },
  { id: 'MAR', name: '摩洛哥', fullName: '摩洛哥', province: '', group: '非洲', region: '非洲', lng: -5, lat: 32, approx: false },
  { id: 'SWZ', name: '斯威士兰', fullName: '斯威士兰', province: '', group: '非洲', region: '非洲', lng: 31.5, lat: -26.5, approx: false },
  { id: 'MRT', name: '毛里塔尼亚', fullName: '毛里塔尼亚', province: '', group: '非洲', region: '非洲', lng: -12, lat: 20, approx: false },
  { id: 'MUS', name: '毛里求斯', fullName: '毛里求斯', province: '', group: '非洲', region: '非洲', lng: 57.55, lat: -20.2833, approx: false },
  { id: 'COD', name: '民主刚果', fullName: '民主刚果', province: '', group: '非洲', region: '非洲', lng: 25, lat: 0, approx: false },
  { id: 'ZWE', name: '津巴布韦', fullName: '津巴布韦', province: '', group: '非洲', region: '非洲', lng: 30, lat: -20, approx: false },
  { id: 'COM', name: '科摩罗', fullName: '科摩罗', province: '', group: '非洲', region: '非洲', lng: 44.25, lat: -12.1667, approx: false },
  { id: 'CIV', name: '科特迪瓦', fullName: '科特迪瓦', province: '', group: '非洲', region: '非洲', lng: -5, lat: 8, approx: false },
  { id: 'TUN', name: '突尼斯', fullName: '突尼斯', province: '', group: '非洲', region: '非洲', lng: 9, lat: 34, approx: false },
  { id: 'SOM', name: '索马里', fullName: '索马里', province: '', group: '非洲', region: '非洲', lng: 49, lat: 10, approx: false },
  { id: 'NAM', name: '纳米比亚', fullName: '纳米比亚', province: '', group: '非洲', region: '非洲', lng: 17, lat: -22, approx: false },
  { id: 'KEN', name: '肯尼亚', fullName: '肯尼亚', province: '', group: '非洲', region: '非洲', lng: 38, lat: 1, approx: false },
  { id: 'SDN', name: '苏丹', fullName: '苏丹', province: '', group: '非洲', region: '非洲', lng: 30, lat: 15, approx: false },
  { id: 'MOZ', name: '莫桑比克', fullName: '莫桑比克', province: '', group: '非洲', region: '非洲', lng: 35, lat: -18.25, approx: false },
  { id: 'LSO', name: '莱索托', fullName: '莱索托', province: '', group: '非洲', region: '非洲', lng: 28.5, lat: -29.5, approx: false },
  { id: 'BEN', name: '贝宁', fullName: '贝宁', province: '', group: '非洲', region: '非洲', lng: 2.25, lat: 9.5, approx: false },
  { id: 'ZMB', name: '赞比亚', fullName: '赞比亚', province: '', group: '非洲', region: '非洲', lng: 30, lat: -15, approx: false },
  { id: 'GNQ', name: '赤道几内亚', fullName: '赤道几内亚', province: '', group: '非洲', region: '非洲', lng: 10, lat: 2, approx: false },
  { id: 'DZA', name: '阿尔及利亚', fullName: '阿尔及利亚', province: '', group: '非洲', region: '非洲', lng: 3, lat: 28, approx: false },
  { id: 'MWI', name: '马拉维', fullName: '马拉维', province: '', group: '非洲', region: '非洲', lng: 34, lat: -13.5, approx: false },
  { id: 'MDG', name: '马达加斯加', fullName: '马达加斯加', province: '', group: '非洲', region: '非洲', lng: 47, lat: -20, approx: false },
  { id: 'MLI', name: '马里', fullName: '马里', province: '', group: '非洲', region: '非洲', lng: -4, lat: 17, approx: false },
];

/** 来自地的统一展示名：国内「省+市（+区县）」，其他国家/地区直接用名称，避免「境外境外」式拼接 */
export function placeLabel(c: CityCoord): string {
  if (!c.province) return c.name;
  if (c.level === 'district' && c.city && c.city !== c.fullName) {
    const province = c.province === c.fullName ? '' : c.province;
    return `${province}${c.city}${c.fullName}`;
  }
  return c.province === c.fullName ? c.name : `${c.province}${c.name}`;
}

/** 海报金句用短地名：只留地名本身，不带省名与行政后缀（宿豫区→宿豫、苏州市→苏州） */
export function posterPlaceLabel(c: CityCoord): string {
  return c.name;
}

/** 下拉分级：海外一级=洲；国内由 groupAdminPlaces 按国家/省/市分组 */
export interface PlaceGroup { label: string; items: CityCoord[] }
export function groupPlaces(list: CityCoord[]): PlaceGroup[] {
  const map = new Map<string, CityCoord[]>();
  for (const c of list) {
    const key = `${c.region}||${c.group}`;
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(c);
  }
  return [...map.entries()].map(([key, items]) => ({
    label: key.split('||')[0] === key.split('||')[1] ? key.split('||')[0] : `${key.split('||')[0]} · ${key.split('||')[1]}`,
    items,
  }));
}

/** 国内四级名录：初始内置地级市表即时可用，按需加载 /data/china-admin-places.json 后自动合并全部区县 */
export const CHINA_HOMETOWN_PLACES: CityCoord[] = [...CITY_COORDS];

let adminPlacesLoaded = false;
let adminPlacesPromise: Promise<boolean> | null = null;

/** 按需拉取全国四级行政区划 JSON（3,563 条），原地并入 CHINA_HOMETOWN_PLACES 与 ALL_HOMETOWN_PLACES */
export function loadChinaAdminPlaces(): Promise<boolean> {
  if (adminPlacesLoaded) return Promise.resolve(true);
  if (adminPlacesPromise) return adminPlacesPromise;
  if (typeof fetch === 'undefined') return Promise.resolve(false);

  adminPlacesPromise = fetch('/data/china-admin-places.json')
    .then((res) => (res.ok ? (res.json() as Promise<CityCoord[]>) : null))
    .then((places) => {
      if (!places || !Array.isArray(places)) return false;
      const existingIds = new Set(CHINA_HOMETOWN_PLACES.map((c) => c.id));
      const extraCities: CityCoord[] = [];
      const districts: CityCoord[] = [];
      for (const p of places) {
        if (p.level === 'city') {
          if (!existingIds.has(p.id)) {
            extraCities.push(p);
            existingIds.add(p.id);
          }
        } else if (p.level === 'district') {
          districts.push(p);
        }
      }
      CHINA_HOMETOWN_PLACES.push(...extraCities, ...districts);
      ALL_HOMETOWN_PLACES.length = 0;
      ALL_HOMETOWN_PLACES.push(...CHINA_HOMETOWN_PLACES, ...OVERSEAS_PLACES);
      adminPlacesLoaded = true;
      return true;
    })
    .catch(() => {
      adminPlacesPromise = null;
      return false;
    });
  return adminPlacesPromise;
}

/** 国内分组：中国 · 省 · 市，组内市级在前、区县按行政区划代码排序 */
export function groupAdminPlaces(): PlaceGroup[] {
  const map = new Map<string, CityCoord[]>();
  for (const c of CHINA_HOMETOWN_PLACES) {
    const city = c.city ?? c.fullName;
    const key = `${c.province}||${city}`;
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(c);
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b, 'zh-CN'))
    .map(([key, items]) => {
      const [province, city] = key.split('||');
      return {
        label: `中国 · ${province} · ${city}`,
        items: items.sort((a, b) =>
          a.level === b.level ? a.id.localeCompare(b.id) : a.level === 'city' ? -1 : 1,
        ),
      };
    });
}

/** 全球高频海外都市离线表（供 GPS 境外离线反查精确显示「国家+城市」，如「美国纽约」「日本东京」） */
export const OVERSEAS_MAJOR_CITIES: CityCoord[] = [
  // 北美洲
  { id: 'us_nyc', name: '美国纽约', fullName: '美国纽约', province: '', group: '北美洲', region: '北美洲', lng: -74.006, lat: 40.7128, approx: false },
  { id: 'us_lax', name: '美国洛杉矶', fullName: '美国洛杉矶', province: '', group: '北美洲', region: '北美洲', lng: -118.2437, lat: 34.0522, approx: false },
  { id: 'us_sfo', name: '美国旧金山', fullName: '美国旧金山', province: '', group: '北美洲', region: '北美洲', lng: -122.4194, lat: 37.7749, approx: false },
  { id: 'us_sjc', name: '美国圣何塞', fullName: '美国圣何塞', province: '', group: '北美洲', region: '北美洲', lng: -121.8863, lat: 37.3382, approx: false },
  { id: 'us_sea', name: '美国西雅图', fullName: '美国西雅图', province: '', group: '北美洲', region: '北美洲', lng: -122.3321, lat: 47.6062, approx: false },
  { id: 'us_bos', name: '美国波士顿', fullName: '美国波士顿', province: '', group: '北美洲', region: '北美洲', lng: -71.0589, lat: 42.3601, approx: false },
  { id: 'us_chi', name: '美国芝加哥', fullName: '美国芝加哥', province: '', group: '北美洲', region: '北美洲', lng: -87.6298, lat: 41.8781, approx: false },
  { id: 'us_wdc', name: '美国华盛顿', fullName: '美国华盛顿', province: '', group: '北美洲', region: '北美洲', lng: -77.0369, lat: 38.9072, approx: false },
  { id: 'us_hou', name: '美国休斯顿', fullName: '美国休斯顿', province: '', group: '北美洲', region: '北美洲', lng: -95.3698, lat: 29.7604, approx: false },
  { id: 'us_dal', name: '美国达拉斯', fullName: '美国达拉斯', province: '', group: '北美洲', region: '北美洲', lng: -96.797, lat: 32.7767, approx: false },
  { id: 'us_atl', name: '美国亚特兰大', fullName: '美国亚特兰大', province: '', group: '北美洲', region: '北美洲', lng: -84.388, lat: 33.749, approx: false },
  { id: 'us_mia', name: '美国迈阿密', fullName: '美国迈阿密', province: '', group: '北美洲', region: '北美洲', lng: -80.1918, lat: 25.7617, approx: false },
  { id: 'us_phl', name: '美国费城', fullName: '美国费城', province: '', group: '北美洲', region: '北美洲', lng: -75.1652, lat: 39.9526, approx: false },
  { id: 'us_san', name: '美国圣迭戈', fullName: '美国圣迭戈', province: '', group: '北美洲', region: '北美洲', lng: -117.1611, lat: 32.7157, approx: false },
  { id: 'us_hnl', name: '美国檀香山', fullName: '美国檀香山', province: '', group: '北美洲', region: '北美洲', lng: -157.8583, lat: 21.3069, approx: false },
  { id: 'ca_yyz', name: '加拿大多伦多', fullName: '加拿大多伦多', province: '', group: '北美洲', region: '北美洲', lng: -79.3832, lat: 43.6532, approx: false },
  { id: 'ca_yvr', name: '加拿大温哥华', fullName: '加拿大温哥华', province: '', group: '北美洲', region: '北美洲', lng: -123.1207, lat: 49.2827, approx: false },
  { id: 'ca_yul', name: '加拿大蒙特利尔', fullName: '加拿大蒙特利尔', province: '', group: '北美洲', region: '北美洲', lng: -73.5673, lat: 45.5017, approx: false },
  { id: 'ca_yow', name: '加拿大渥太华', fullName: '加拿大渥太华', province: '', group: '北美洲', region: '北美洲', lng: -75.6972, lat: 45.4215, approx: false },
  { id: 'ca_yyc', name: '加拿大卡尔加里', fullName: '加拿大卡尔加里', province: '', group: '北美洲', region: '北美洲', lng: -114.0719, lat: 51.0447, approx: false },
  { id: 'mx_mex', name: '墨西哥墨西哥城', fullName: '墨西哥墨西哥城', province: '', group: '北美洲', region: '北美洲', lng: -99.1332, lat: 19.4326, approx: false },
  // 亚洲
  { id: 'jp_tyo', name: '日本东京', fullName: '日本东京', province: '', group: '亚洲', region: '亚洲', lng: 139.6503, lat: 35.6762, approx: false },
  { id: 'jp_osa', name: '日本大阪', fullName: '日本大阪', province: '', group: '亚洲', region: '亚洲', lng: 135.5023, lat: 34.6937, approx: false },
  { id: 'jp_ngo', name: '日本名古屋', fullName: '日本名古屋', province: '', group: '亚洲', region: '亚洲', lng: 136.9066, lat: 35.1815, approx: false },
  { id: 'jp_fuk', name: '日本福冈', fullName: '日本福冈', province: '', group: '亚洲', region: '亚洲', lng: 130.4017, lat: 33.5902, approx: false },
  { id: 'jp_spk', name: '日本札幌', fullName: '日本札幌', province: '', group: '亚洲', region: '亚洲', lng: 141.3545, lat: 43.0618, approx: false },
  { id: 'kr_sel', name: '韩国首尔', fullName: '韩国首尔', province: '', group: '亚洲', region: '亚洲', lng: 126.978, lat: 37.5665, approx: false },
  { id: 'kr_pus', name: '韩国釜山', fullName: '韩国釜山', province: '', group: '亚洲', region: '亚洲', lng: 129.0756, lat: 35.1796, approx: false },
  { id: 'sg_sin', name: '新加坡', fullName: '新加坡', province: '', group: '亚洲', region: '亚洲', lng: 103.8198, lat: 1.3521, approx: false },
  { id: 'my_kul', name: '马来西亚吉隆坡', fullName: '马来西亚吉隆坡', province: '', group: '亚洲', region: '亚洲', lng: 101.6869, lat: 3.139, approx: false },
  { id: 'my_pen', name: '马来西亚槟城', fullName: '马来西亚槟城', province: '', group: '亚洲', region: '亚洲', lng: 100.3327, lat: 5.4141, approx: false },
  { id: 'th_bkk', name: '泰国曼谷', fullName: '泰国曼谷', province: '', group: '亚洲', region: '亚洲', lng: 100.5018, lat: 13.7563, approx: false },
  { id: 'th_cnx', name: '泰国清迈', fullName: '泰国清迈', province: '', group: '亚洲', region: '亚洲', lng: 98.9853, lat: 18.7883, approx: false },
  { id: 'vn_sgn', name: '越南胡志明市', fullName: '越南胡志明市', province: '', group: '亚洲', region: '亚洲', lng: 106.6297, lat: 10.8231, approx: false },
  { id: 'vn_han', name: '越南河内', fullName: '越南河内', province: '', group: '亚洲', region: '亚洲', lng: 105.8342, lat: 21.0278, approx: false },
  { id: 'id_jkt', name: '印尼雅加达', fullName: '印尼雅加达', province: '', group: '亚洲', region: '亚洲', lng: 106.8456, lat: -6.2088, approx: false },
  { id: 'ph_mnl', name: '菲律宾马尼拉', fullName: '菲律宾马尼拉', province: '', group: '亚洲', region: '亚洲', lng: 120.9842, lat: 14.5995, approx: false },
  { id: 'kh_pnh', name: '柬埔寨金边', fullName: '柬埔寨金边', province: '', group: '亚洲', region: '亚洲', lng: 104.9282, lat: 11.5564, approx: false },
  { id: 'ae_dxb', name: '阿联酋迪拜', fullName: '阿联酋迪拜', province: '', group: '亚洲', region: '亚洲', lng: 55.2708, lat: 25.2048, approx: false },
  { id: 'sa_ruh', name: '沙特利雅得', fullName: '沙特利雅得', province: '', group: '亚洲', region: '亚洲', lng: 46.6753, lat: 24.7136, approx: false },
  { id: 'in_del', name: '印度新德里', fullName: '印度新德里', province: '', group: '亚洲', region: '亚洲', lng: 77.209, lat: 28.6139, approx: false },
  { id: 'in_bom', name: '印度孟买', fullName: '印度孟买', province: '', group: '亚洲', region: '亚洲', lng: 72.8777, lat: 19.076, approx: false },
  // 欧洲
  { id: 'gb_lon', name: '英国伦敦', fullName: '英国伦敦', province: '', group: '欧洲', region: '欧洲', lng: -0.1276, lat: 51.5072, approx: false },
  { id: 'gb_man', name: '英国曼彻斯特', fullName: '英国曼彻斯特', province: '', group: '欧洲', region: '欧洲', lng: -2.2426, lat: 53.4808, approx: false },
  { id: 'gb_edi', name: '英国爱丁堡', fullName: '英国爱丁堡', province: '', group: '欧洲', region: '欧洲', lng: -3.1883, lat: 55.9533, approx: false },
  { id: 'fr_par', name: '法国巴黎', fullName: '法国巴黎', province: '', group: '欧洲', region: '欧洲', lng: 2.3522, lat: 48.8566, approx: false },
  { id: 'de_ber', name: '德国柏林', fullName: '德国柏林', province: '', group: '欧洲', region: '欧洲', lng: 13.405, lat: 52.52, approx: false },
  { id: 'de_muc', name: '德国慕尼黑', fullName: '德国慕尼黑', province: '', group: '欧洲', region: '欧洲', lng: 11.582, lat: 48.1351, approx: false },
  { id: 'de_fra', name: '德国法兰克福', fullName: '德国法兰克福', province: '', group: '欧洲', region: '欧洲', lng: 8.6821, lat: 50.1109, approx: false },
  { id: 'it_rom', name: '意大利罗马', fullName: '意大利罗马', province: '', group: '欧洲', region: '欧洲', lng: 12.4964, lat: 41.9028, approx: false },
  { id: 'it_mil', name: '意大利米兰', fullName: '意大利米兰', province: '', group: '欧洲', region: '欧洲', lng: 9.19, lat: 45.4642, approx: false },
  { id: 'es_mad', name: '西班牙马德里', fullName: '西班牙马德里', province: '', group: '欧洲', region: '欧洲', lng: -3.7038, lat: 40.4168, approx: false },
  { id: 'es_bcn', name: '西班牙巴塞罗那', fullName: '西班牙巴塞罗那', province: '', group: '欧洲', region: '欧洲', lng: 2.1734, lat: 41.3874, approx: false },
  { id: 'nl_ams', name: '荷兰阿姆斯特丹', fullName: '荷兰阿姆斯特丹', province: '', group: '欧洲', region: '欧洲', lng: 4.9041, lat: 52.3676, approx: false },
  { id: 'ch_zrh', name: '瑞士苏黎世', fullName: '瑞士苏黎世', province: '', group: '欧洲', region: '欧洲', lng: 8.5417, lat: 47.3769, approx: false },
  { id: 'at_vie', name: '奥地利维也纳', fullName: '奥地利维也纳', province: '', group: '欧洲', region: '欧洲', lng: 16.3738, lat: 48.2082, approx: false },
  { id: 'se_sto', name: '瑞典斯德哥尔摩', fullName: '瑞典斯德哥尔摩', province: '', group: '欧洲', region: '欧洲', lng: 18.0686, lat: 59.3293, approx: false },
  { id: 'ru_mow', name: '俄罗斯莫斯科', fullName: '俄罗斯莫斯科', province: '', group: '欧洲', region: '欧洲', lng: 37.6173, lat: 55.7558, approx: false },
  { id: 'ie_dub', name: '爱尔兰都柏林', fullName: '爱尔兰都柏林', province: '', group: '欧洲', region: '欧洲', lng: -6.2603, lat: 53.3498, approx: false },
  { id: 'pt_lis', name: '葡萄牙里斯本', fullName: '葡萄牙里斯本', province: '', group: '欧洲', region: '欧洲', lng: -9.1393, lat: 38.7223, approx: false },
  // 大洋洲
  { id: 'au_syd', name: '澳大利亚悉尼', fullName: '澳大利亚悉尼', province: '', group: '大洋洲', region: '大洋洲', lng: 151.2093, lat: -33.8688, approx: false },
  { id: 'au_mel', name: '澳大利亚墨尔本', fullName: '澳大利亚墨尔本', province: '', group: '大洋洲', region: '大洋洲', lng: 144.9631, lat: -37.8136, approx: false },
  { id: 'au_bne', name: '澳大利亚布里斯班', fullName: '澳大利亚布里斯班', province: '', group: '大洋洲', region: '大洋洲', lng: 153.0251, lat: -27.4698, approx: false },
  { id: 'au_per', name: '澳大利亚珀斯', fullName: '澳大利亚珀斯', province: '', group: '大洋洲', region: '大洋洲', lng: 115.8605, lat: -31.9505, approx: false },
  { id: 'au_adl', name: '澳大利亚阿德莱德', fullName: '澳大利亚阿德莱德', province: '', group: '大洋洲', region: '大洋洲', lng: 138.6007, lat: -34.9285, approx: false },
  { id: 'nz_akl', name: '新西兰奥克兰', fullName: '新西兰奥克兰', province: '', group: '大洋洲', region: '大洋洲', lng: 174.7633, lat: -36.8485, approx: false },
  // 南美洲与非洲
  { id: 'br_sao', name: '巴西圣保罗', fullName: '巴西圣保罗', province: '', group: '南美洲', region: '南美洲', lng: -46.6333, lat: -23.5505, approx: false },
  { id: 'ar_bue', name: '阿根廷布宜诺斯艾利斯', fullName: '阿根廷布宜诺斯艾利斯', province: '', group: '南美洲', region: '南美洲', lng: -58.3816, lat: -34.6037, approx: false },
  { id: 'cl_scl', name: '智利圣地亚哥', fullName: '智利圣地亚哥', province: '', group: '南美洲', region: '南美洲', lng: -70.6693, lat: -33.4489, approx: false },
  { id: 'za_jnb', name: '南非约翰内斯堡', fullName: '南非约翰内斯堡', province: '', group: '非洲', region: '非洲', lng: 28.0473, lat: -26.2041, approx: false },
  { id: 'eg_cai', name: '埃及开罗', fullName: '埃及开罗', province: '', group: '非洲', region: '非洲', lng: 31.2357, lat: 30.0444, approx: false },
];

export const ALL_HOMETOWN_PLACES: CityCoord[] = [...CHINA_HOMETOWN_PLACES, ...OVERSEAS_PLACES];

export function findCity(name: string): CityCoord | undefined {
  const q = name.trim();
  if (!q) return undefined;
  const searchPool = [...ALL_HOMETOWN_PLACES, ...OVERSEAS_MAJOR_CITIES];
  return (
    searchPool.find((c) => c.id === q || c.name === q || c.fullName === q) ??
    searchPool.find((c) => q.startsWith(c.name) || c.name.startsWith(q))
  );
}

const EARTH_KM = 6371;

/** 两点直线距离（公里），输入均为 GCJ-02 经纬度 */
export function haversineKm(a: [number, number], b: [number, number]): number {
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b[1] - a[1]);
  const dLng = toRad(b[0] - a[0]);
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function formatKm(km: number): string {
  const rounded = Math.round(km);
  return rounded < 1 ? '不到 1 公里' : `约 ${rounded.toLocaleString('zh-CN')} 公里`;
}

export interface ResolvedPlace {
  label: string;
  level: 'city' | 'province' | 'country';
}

/** 离线地点反查：国内优先匹配城市/省；海外优先匹配高频「国家+城市」（如美国纽约、日本东京），其次匹配国家名，仅公海/极地兜底「境外」。 */
export function resolveOfflinePlace(coord: [number, number]): ResolvedPlace {
  let nearest: CityCoord | undefined;
  let nearestKm = Infinity;
  for (const c of CITY_COORDS) {
    const d = haversineKm(coord, [c.lng, c.lat]);
    if (d < nearestKm) { nearestKm = d; nearest = c; }
  }
  const [lng, lat] = coord;
  const inChina = lng >= 73 && lng <= 136 && lat >= 18 && lat <= 54;
  if (nearest && nearestKm <= 180) return { label: nearest.name, level: 'city' };
  if (inChina) return { label: nearest?.province ?? '中国', level: 'province' };

  // 境外优先匹配全球高频都市（返回如「美国纽约」「日本东京」）
  let nearestCity: CityCoord | undefined;
  let nearestCityKm = Infinity;
  for (const oc of OVERSEAS_MAJOR_CITIES) {
    const d = haversineKm(coord, [oc.lng, oc.lat]);
    if (d < nearestCityKm) { nearestCityKm = d; nearestCity = oc; }
  }
  if (nearestCity && nearestCityKm <= 160) {
    return { label: nearestCity.name, level: 'city' };
  }

  // 未中城市时匹配就近国家名（避免笼统「境外」）
  let nearestCountry: CityCoord | undefined;
  let nearestCountryKm = Infinity;
  for (const oc of OVERSEAS_PLACES) {
    if (oc.id === 'CHN' || oc.region === '中国港澳台地区') continue;
    const d = haversineKm(coord, [oc.lng, oc.lat]);
    if (d < nearestCountryKm) { nearestCountryKm = d; nearestCountry = oc; }
  }
  if (nearestCountry && nearestCountryKm <= 950) {
    return { label: nearestCountry.name, level: 'country' };
  }

  return { label: '境外', level: 'country' };
}
