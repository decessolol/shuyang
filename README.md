# 沭阳时空舆图

以沭阳县历代沿革为主线的单页互动舆图：县域与镇街真实边界、历代水系与交通、古迹遗址、剧场式解说、寻根名片与可下载海报。

## 技术栈

- React 19 + TypeScript + Vite
- Tailwind CSS 4
- PWA（离线缓存）+ Capacitor（可选 Android 封装）
- 数据以 TypeScript 模块作为单一事实源（SSOT），构建时校验

## 本地运行

需要 Node.js 22+。

```bash
npm install
npm run dev
```

固定本地预览（仅监听 127.0.0.1:3001）：

```bash
node node_modules/vite/bin/vite.js --port=3001 --host=127.0.0.1
```

访问 `http://127.0.0.1:3001/`。项目无 base path。

## 校验与构建

```bash
npm run lint          # tsc --noEmit + SSOT 自洽断言
npm run build         # 产出 dist/
```

`scripts/verify-*.ts` 为分模块断言脚本（历史沿革、撤并逻辑、海报三态、边界、音频等）。全量执行：

```bash
for f in scripts/verify-*.ts; do npx tsx "$f" || exit 1; done
```

## 数据与文案约定

- `src/data/canonicalFacts.ts`：方志可考的沿革、标语、1949 年后撤并乡镇等事实源
- `src/data/shuyangData.ts`：县域/镇街坐标、水系、古迹、驿站等空间数据
- `src/data/realTownshipBoundaries.ts`、`shuyangTownshipsGeoJson.ts`：现行 30 镇街真实边界
- `src/data/chinaAdminPlaces.ts`、`cityCoords.ts`：国内外家乡选择器的分级地名数据
- `src/data/narrationManifest.ts`：旁白与剧场音频清单，音频文件位于 `public/audio/narration/`
- `海报文案梳理.md`：寻根海报的实际生效文案口径

历史内容以县志与官方区划文件为准；寻根名片中"同名旧地"不冒充撤并旧乡，一对多撤并旧名由用户点选具体今地查看沿革。

## 线上

https://shuyang-atlas.app.workbuddy.host/?sharecode=WFPZD6ADRW
