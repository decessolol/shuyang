# 外部内容自动收件箱（`incoming/`）

把网页版 Gemini / AI Studio 生成的文件保存为以下**标准文件名**放在本目录中：

- `town_profiles.json` → 自动校验 30 镇街 `townCode`/`geoId` 与史实红线后，写入 `public/data/town_profiles.json`
- `checkin_nodes.json` → 自动校验四卷节点、`kbIds`（对照 `v2.5.1` 知识库）与史实红线后，写入 `public/data/checkin_nodes.json`
- `download.html` → 自动校验微信 UA 检测与 `?town=` 解析后，写入 `public/download.html`
- `wechat_auto_replies.json` → 自动校验 JSON 与 30 镇街覆盖后，写入 `docs/wechat_auto_replies.json`

放好后在 `shuyang-app/` 目录运行：

```powershell
npm.cmd run gemini:import
```

校验全部通过才会归位覆盖目标文件；校验失败会保留原目标文件不破坏构建。
