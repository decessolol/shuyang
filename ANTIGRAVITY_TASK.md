# 反重力协作任务 · 30 镇街家乡内容

本次授权反重力完成 2D「找家乡」的内容整理、视觉策划与可用素材盘点。Codex 负责史料复核、产品设计和代码集成。项目已有内容用作查找线索，缺少素材的地方可提出全新创意。

**请只在 [antigravity-delivery/2d-hometown/](antigravity-delivery/2d-hometown/) 中交付。** 不改正式数据、源代码、依赖、工作流、默认分支或 3D 模型。这里是公开仓库，不要上传未授权照片、私密资料、本地目录、网盘链接、录音原件、账号信息、凭据或联系方式。无需开通付费服务或使用云 GPU。

## 可直接使用的资料

- [30 镇街待办清单](antigravity-delivery/2d-hometown/town-index.json)由项目现行数据导出。列表只含标识和名称，尚未完成内容编写。
- [现行镇街](shuyang-app/public/data/town_profiles.json)提供 townCode、geoId 与法定名称。[地理索引](shuyang-app/src/data/shuyangTownshipsGeoJson.ts)记录地理对象。按 geoId 和 id 对齐，不能用简称或拼音猜测匹配关系。
- [地名与撤并沿革](shuyang-app/src/data/canonicalFacts.ts)、[史地资料](shuyang-app/src/data/shuyangData.ts)、[项目知识库](shuyang-app/public/data/shuyang_history_culture_kb.json)、[素材目录](shuyang-app/public/kb-media/)可用于核查线索。项目内二次转述不当作多条独立史料。
- [2D 产品与内容方案](docs/2d/product-plan.md)说明家乡模块定位。[工作约定](AGENTS.md)和[历史口径](shuyang-app/docs/agent-harness/acceptance.md)说明核对方法。

## 工作内容

1. 覆盖 6 个街道、23 个镇、1 个乡。每处先写一句让本地人认出家乡的介绍，再选一件具体的地方故事。核对历史沿革、地名来历、旧称、地方特色、人物与遗迹。确实缺少资料的项保留空值并写明待查内容。
2. 旧称、简称、古地名、同名异地与行政撤并分开记录。标明使用时期和指向范围。一对多的旧地名列出候选今地，不自动认定为一个镇。
3. 为每个镇街分别写一份主画构想，至少说明观察位置、主体、生活细节和有待采集的参考。另提一条可采访的方言、手艺或口述选题。想象的场景明确标为艺术设计，不能伪造口述或方言录音。
4. 盘点可识别的照片、旧地图、方志等素材。记录仓库相对路径或可公开核对的原始来源、年代、所涉地点、使用授权状态、缺口及建议补拍位置。尚未确认权利时只记检索线索。

## 交付物

- `towns.json` 用 UTF-8 无 BOM，顶层为含 `towns` 数组的对象。每条保留清单中的 `townCode`、`geoId`、`name`，添加 `intro`、`facts`、`oldNames`、`story`、`artBrief`、`oralTopic`、`sources`、`gaps`。每个事实或故事关联本条的来源编号。来源给出书名和卷页、公开原文网址或项目相对路径及具体条目。不得编造页码、引文或 kbId。
- `assets.csv` 每行包含 townCode、主题、素材类型、来源或相对路径、年代、权利状态、缺口与采集建议。
- `REPORT.md` 概述覆盖情况、来源冲突、无法确认的说法、缺失素材，以及最适合做今昔对照的地点和理由。

事实注明 A（直接有据）、B（有依据的推断，写清推断部分）或 C（艺术补充）。尚无依据的说法放入待核清单，不用艺术标签包装成史实。未能获取的项目填写待核，不为追求完整率虚构内容。

## 交回方式

基于 `collab/antigravity-2d-hometown` 建立自己的工作分支。提交前检查 30 条身份一一匹配、无重复、公开资料可追溯、未修改指定目录之外的文件。若有推送权限，以协作分支作为合并请求的目标。若只有只读权限，直接交回上述文件和差异说明。不要向 main 提交。
