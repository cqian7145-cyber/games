# 《鳗门六侠传》Capacitor 私人移动端

本项目使用 Capacitor 将现有 React + Vite 游戏封装为 iOS / Android 应用。Web 游戏与 Supabase 仍是同一套业务代码和云端数据。

## App identity

- App name: 鳗门六侠传
- App ID: `com.xizimist.manmen`
- Web assets: `dist`
- Build: `npm run build`

## Windows / Android

在项目根目录执行：

```powershell
npm install @capacitor/core@^8 @capacitor/android@^8
npm install -D @capacitor/cli@^8
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

首次生成 Android 原生工程后，将 `android/` 纳入 Git 版本管理。后续每次更新 Web 代码，执行：

```powershell
npm run build
npx cap sync android
```

在 Android Studio 中选择签名配置并生成 APK。私人六人分发可直接侧载 APK；请妥善保管签名密钥，后续更新必须使用同一签名。

## iOS

iOS 工程需要 macOS + Xcode。Windows 可维护 Web 代码，但不能在本机运行 Xcode 或完成官方 iOS 签名构建。

在 Mac 上从同一仓库执行：

```bash
npm install
npm install @capacitor/ios@^8
npx cap add ios
npm run build
npx cap sync ios
npx cap open ios
```

然后在 Xcode 中配置 Apple Team、Bundle Identifier 和签名，连接 iPhone 测试或 Archive 导出。私人分发可评估 TestFlight（每个构建有测试有效期）或 Ad Hoc（需登记设备 UDID）；不需要公开上架 App Store。

## 环境变量

生产构建需要提供现有项目使用的 `VITE_SUPABASE_URL` 和 `VITE_SUPABASE_ANON_KEY`。本地原生打包时，在本机环境或未提交的本地 `.env` 文件中配置；不要把服务端密钥或 service-role key 放进客户端。

## 注意

- Capacitor 使用本地打包的 `dist`，不是简单把 Cloudflare URL 放进 WebView，因此游戏 UI 和资源随 App 包分发。
- Supabase 登录、实时联机和云端存档仍需网络。
- 背景音乐文件会随 `dist` 进入应用包；全局播放器的播放行为仍需在 iOS / Android 真机分别验收。
- 不要把 `android/`、`ios/` 生成后又忽略；应提交原生工程，以便持续构建和签名。
