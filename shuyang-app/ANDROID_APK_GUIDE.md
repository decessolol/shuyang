# 沭阳时空舆图 · 安卓 APK 获取与安装指南

浏览器安装版、联网网站和 Android 原生调试包的离线范围各自验证。正式发布另行处理签名、版本和分发。

## 方式一：最快体验——免编 APK，手机浏览器一键安装为独立应用（PWA）

本项目已配置完整的 Web App Manifest、Service Worker 离线缓存与安卓自适应图标：
1. 在安卓手机上使用 **Chrome / Edge** 打开本应用的分享链接。
2. 点击页面顶部栏的「**安装应用**」按钮（或在浏览器右上角菜单选择「**安装应用 / 添加到主屏幕**」）。
3. 安装后桌面上会生成独立图标，打开时无浏览器地址栏，支持全屏浏览。网页端按需缓存部分资源，3D 船城未加入主应用预缓存，底图和完整旁白都需要单独验证。

---

## 方式二：零本地环境——云端一键生成 `.apk` 安装包

### 方案 A：GitHub Actions 自动打包（已内置工作流）
双工程同仓时，仓库根目录下的 `.github/workflows/build-android-apk.yml` 提供手动构建。工作目录为 shuyang-app，旁边须有 shuyang-3d-app。只将主工程作为仓库根时，子工程内的旧入口使用嵌套的 shuyang-3d-app 源码目录。两种布局都要包含各自的锁文件。不要提交个人配置与凭据。

从 Actions 手动运行 Build Android APK。工作流按顺序构建船城和主应用，核对哈希后再执行原生同步。Gradle 完成后从 APK 内按哈希核对网页文件。校验通过后可取回 shuyang-historical-atlas-apk 中的调试包。

### 方案 B　可选网页封装
1. 已公开的在线站点可评估网页封装方式，离线范围另验。
2. 粘贴本应用的公开访问 URL，等待检测通过后选择 **Android → Package for Stores / Download APK**，即可直接下载签名安卓安装包。

---

## 方式三：本地电脑打包（Capacitor + Android Studio）

使用 Node.js 22、JDK 21 和匹配的 Android SDK。下例在干净的双工程副本中执行。根目录的工作流保留了权限注入和 APK 内容复核步骤。已有的原生项目需要保留并单独复核，不能覆盖。

```bash
cd shuyang-app
npm ci --prefix ../shuyang-3d-app
npm ci
npm run build:unified
npm ci --prefix tools/android
cp capacitor.config.json tools/android/
cp -r dist tools/android/
cd tools/android
npx --no-install cap add android
npx --no-install cap sync android
cd ../..
npm run verify:android
```

本地 Android Studio 打开 tools/android/android。生成的调试包在该目录的 app/build/outputs/apk/debug/app-debug.apk。更新时重新构建并同步完整 dist，避免把旧文件混入本次制品。只有网页版变更也要运行 npm run verify:unified。

## 设备验收

在没有旧缓存的测试设备上先开飞行模式，再首次运行。检查自有矢量图、搜索、地标直达、解码器与模型、语音、返回和名片。记录设备、系统、WebView 版本与失败动作。再联网测试在线底图、定位拒绝、旋转屏幕、切后台和升级。未实测环节标为 unverified。
