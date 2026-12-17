# 反重力任务书 · 沭阳家乡名片史地与地名
从 collab/antigravity-2d-hometown 含本任务书的提交新建分支 collab/hometown-sources-v2，PR 回原协作分支。只写 antigravity-delivery/hometown-v2/。不动 main、正式工程、其他交付目录。仅交付可公开资料，不含私有路径、凭据、未授权扫描件或个人信息。

## 底稿
以 docs/hometown-baseline/ 内 water-v4.md、hydrology.ts、jiangsuWater.json、waterReadings.ts、hometownReading.ts、canonicalFacts.ts、town-index.json 为本轮核对快照。旧版 antigravity-delivery/2d-hometown/ 仅作参考。引用记录数不等于独立来源数，保留已校正的来源类别。发现冲突列差异和依据，不直接覆盖。

## 一次性交付
1. towns.json。30 条，按 townCode、geoId 双键关联。每镇给一句短句、40–80 字短文、地标、风物、来源编号及分级。依据水系 V4 核对刘集大涧河、钱集、华冲与高墟古泊河、吴集港河等，分列康熙志南境、民国曲界与当代河道。地理邻近不能推断隶属。
2. historical_names.json、administrative_timeline.json。记录旧称、类别、可证起讫年、承接候选、关系、证据和未知项。先核12个已有旧区划入口，再核1949前后、历次公社更名及撤并。无据留空，支持只保留原名。
3. name_disambiguation.json。合并20组线索及14组旧稿，去重。每项给输入名、候选原名、现属geoId或空、区分提示、来源。重点复测沭城镇、南关、张圩、仲湾、马厂、周集、黄军营等。一对多不默认选中。
4. art_briefs.json。每镇核心风物、标志物、人物活动、自然环境、主色、时代，另列证据、地域禁忌、画面不可断言内容。对照 GEMINI_TASK.md 的顺序，纠错另列。
5. sources.json、assets.csv。查1674康熙志卷页及1997版县志等，分别记版次、印页、PDF页、原文定位、公开链接、授权状态。原文、转载、百科分开。无依据不补页码。
6. FACT_CHECK.md、REPORT.md。列校正表、待核项、数据校验结果、版本和后续独立复核清单。有整合版后复核导出文案与画面。

## 验收
JSON 可解析，30 个键齐全，候选均可解析，所有事实可追溯。A 直接证据、B 推断及范围、C 艺术创作。传说显式说明。八庙归章集，周圈胡家花园归新河，塘沟小胡庄另核旧址全称。25孔沭阳闸与九孔南偏泓闸分开。严禁从坐标猜古代隶属。提交后给出 PR、提交号、文件清单、未核项。
