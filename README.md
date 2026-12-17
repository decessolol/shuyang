# 沭阳风物长卷 · 2D 与 3D 协作版

**反重力请先读 [30 镇街任务单](ANTIGRAVITY_TASK.md)**，再取用[镇街清单](antigravity-delivery/2d-hometown/town-index.json)。交付目录为 `antigravity-delivery/2d-hometown/`。

这是独立的公开协作快照，包含 2D 时空舆图和 V3.1 船城。新首页是提案，正式 2D 入口仍为舆图。此分支的提交历史独立于 main。提交协作成果时请选择本分支为目标。

- [产品优化方案](docs/2d/product-plan.md) · [开卷手机样稿](docs/2d/cover-mobile.png) · [桌面样稿](docs/2d/cover-desktop.png) · [四门示意](docs/2d/four-gates.png)
- [2D 主应用](shuyang-app/) · [3D 船城](shuyang-3d-app/) · [工程约定](AGENTS.md)
- [2D 数据和技术说明](shuyang-app/README.md) · [按任务验收](shuyang-app/docs/agent-harness/acceptance.md)

## 取得协作版

```sh
git clone --single-branch --branch collab/antigravity-2d-hometown https://github.com/decessolol/shuyang.git shuyang-collab
cd shuyang-collab
```

仅做内容整理无需启动应用。开发使用 Node.js 22.12 或更高的兼容版本和 npm，在项目根目录运行以下命令。

```sh
npm ci --prefix shuyang-3d-app
npm ci --prefix shuyang-app
npm run lint --prefix shuyang-3d-app
npm run verify --prefix shuyang-3d-app
npm run harness:check --prefix shuyang-app
npm run build:unified --prefix shuyang-app
npm run verify:unified --prefix shuyang-app
npm run preview --prefix shuyang-app -- --host 127.0.0.1
```

使用终端显示的地址访问 2D，在地址末尾加 `/3d/` 可直达船城。按需要在本地参考各工程的 `.env.example` 配置外部服务。没有对应配置时，部分第三方地图及在线服务不可用。请勿提交密钥或个人数据。

此快照未收录本机备份、会话记录、交接日志、未公开扫描件路径、私人配置、依赖或构建产物。原有素材的权利归其权利人，能在此查阅不代表获得独立再发行授权。
