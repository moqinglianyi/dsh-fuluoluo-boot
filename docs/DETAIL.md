# 弗洛洛启动动画

在 DSH 启动页里注入的弗洛洛开场动画，覆盖 DSH 默认的加载画面：页面一解析就会出现，先于应用界面。

## 实现

- Host 半侧通过 `webserver/index-inject` 注入三行：样式（head）、覆盖层标记（body）与行为脚本（body，紧跟在标记之后），因此覆盖层在页面解析阶段就已存在，DSH 的加载动画在其下方被遮住。
- 素材由插件自己的路由提供：`/plugins/phrolova-startup/{video,background,font,initial-voice,ping}`；视频支持 Range。
- 动画结束后淡出并移除覆盖层，露出已经加载好的 DSH 界面。

## 交互

- **跳过**：Enter、Esc，或点击画面任意处；左下角也有「Enter 跳过」按钮（避开窗口右上角的最小化/最大化/关闭按钮）。
- **静音**：右下角圆形按钮，切换 🔊 / 🔇；默认尝试带声音播放，被自动播放策略拦下时自动改为静音。
- **自动收场**：视频播完或出错后淡出；另有 32 秒兜底。

## 关闭动画

浏览器 localStorage 里把 `phrolova-startup` 设为 `"0"`，刷新后不再播放；设回 `"1"` 恢复。

## 文件

| 路径 | 说明 |
|---|---|
| `lib/index.js` | 注入行与静态路由 |
| `assets/boot.css` / `assets/boot.html` / `assets/boot.js` | 注入的启动页覆盖层 |
| `assets/splash.mp4` | 开场视频 |
| `assets/background.jpg` | 底图 |
| `assets/GreatVibes-Regular.ttf` | 标题手写体 |
| `assets/audio/初始.mp3` | 开场语音素材（当前未自动播放） |

素材许可：CC-BY-NC-SA-4.0，仅用于本地主题体验。
