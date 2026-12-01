# 沭阳时空舆图 · 安卓 APK 获取与安装指南

由于当前 Web 开发预览环境仅包含 Node.js 运行时（不含 Android SDK 与 JDK），项目已为你完整预置 **PWA 独立应用支持**、**Capacitor 安卓打包配置** 与 **GitHub Actions 云端自动构建 APK 工作流**。你可以根据手头条件任选以下三种方式之一安装到安卓手机：

---

## 方式一：最快体验——免编 APK，手机浏览器一键安装为独立应用（PWA）

本项目已配置完整的 Web App Manifest、Service Worker 离线缓存与安卓自适应图标：
1. 在安卓手机上使用 **Chrome / Edge** 打开本应用的分享链接。
2. 点击页面顶部栏的「**安装应用**」按钮（或在浏览器右上角菜单选择「**安装应用 / 添加到主屏幕**」）。
3. 安装后桌面上会生成独立图标，打开时无浏览器地址栏，完整支持全屏沉浸视图、离线缓存与高德 GCJ-02 GPS 实景定位。

---

## 方式二：零本地环境——云端一键生成 `.apk` 安装包

### 方案 A：GitHub Actions 自动打包（已内置工作流）
项目已内置 `.github/workflows/build-android-apk.yml`：
1. 将本项目导出/同步到你的 GitHub 仓库。
2. 打开仓库顶部的 **Actions** → 选择 **Build Android APK** → 点击 **Run workflow**（或推送到 `main` 分支自动触发）。
3. 约 2～3 分钟构建完成后，在页面底部的 **Artifacts** 区域直接下载 `shuyang-historical-atlas-apk`，解压即可得到 `app-debug.apk` 安装到安卓手机。

### 方案 B：PWABuilder 10 秒生成 TWA 安卓 APK
1. 访问 [https://www.pwabuilder.com](https://www.pwabuilder.com)。
2. 粘贴本应用的公开访问 URL，等待检测通过后选择 **Android → Package for Stores / Download APK**，即可直接下载签名安卓安装包。

---

## 方式三：本地电脑打包（Capacitor + Android Studio）

如本地已安装 Node.js 20+ 与 Android Studio（含 JDK 21）：

```bash
npm install
npm run build
npm install --no-save @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
npx cap open android
```

在 Android Studio 中点击菜单 **Build → Build Bundle(s) / APK(s) → Build APK(s)**，生成的安装包位于 `android/app/build/outputs/apk/debug/app-debug.apk`。
