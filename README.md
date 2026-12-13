# 霜原信使 · SnowRunner Android Capacitor 工程

本目录为 **《霜原信使 · SnowRunner》** 的独立 Android App（Capacitor 6）完整工程，包含：
- **图 1《部落冲突》风格暖冬小镇**（12 座指定建筑、随机覆雪松树与灌木、飘雪冷风、漫步对话框信使、拖拽与缩放）
- **右侧资源栏**：今日步数、暖光火种（建筑升级）、极光星尘（2 倍速升级加速）
- **20 / 30 / 60 min（含 1 min 演示）听觉运动模式**：自主加速度计步 + 可选 GPS + 雪怪追逐模式 + OLED 纯黑口袋屏
- **原生 Android 外部音乐自动压低/恢复插件**：`SnowAudioDuckPlugin.java`（调用 `AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK`，语音播报时自动压低网易云/QQ音乐，结束后自动恢复）

## 如何编译安装到安卓手机（生成 APK）

> 当前电脑尚未安装 JDK 17 与 Android SDK，但 Capacitor 原生工程（`android/`）与 Web 资源（`www/`）已全部就绪。

### 方式一：用 Android Studio 一键打包（最简单）
1. 安装 [Android Studio](https://developer.android.com/studio)。
2. 打开 `D:\SNOW项目\snowrunner-android\android` 目录，等待 Gradle 自动同步。
3. 连接安卓手机（开启 USB 调试）点击顶部绿色运行按钮，或选择菜单 **Build → Build Bundle(s) / APK(s) → Build APK(s)** 生成安装包。

### 方式二：修改前端代码后同步到 Android
```powershell
cd D:\SNOW项目\snowrunner-android
npx cap sync android
```
然后在 `android/` 目录下执行 `./gradlew assembleDebug` 即可在 `android/app/build/outputs/apk/debug/app-debug.apk` 获取 APK。
