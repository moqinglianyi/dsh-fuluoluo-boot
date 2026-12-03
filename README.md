# 弗洛洛启动动画（dsh-phrolova-startup）

DeepSeek Harness 的启动页动画插件：把弗洛洛开场动画注入 DSH 启动页，覆盖默认加载画面。

## 特性

- 启动页注入：页面一解析就出现覆盖层，先于应用界面，遮住 DSH 默认加载动画
- 窗口内播放，不调用浏览器全屏
- 左下角「Enter 跳过」，Enter / Esc / 点击画面都可跳过
- 右下角静音按钮，默认尝试带声音播放，被自动播放策略拦下时自动静音
- 素材随包提供：视频、背景图、字体与开场语音

## 安装

把本仓库目录作为本地插件安装：

1. 下载或克隆本仓库到本地
2. 在 DSH 里用插件管理安装该目录，或把目录加入 profile 的 `dsh.profile.bundles`（包名 `@local/phrolova-startup`）
3. 重启 DSH，启动时会先播放动画

## 关闭动画

浏览器控制台执行 `localStorage.setItem("phrolova-startup","0")` 再刷新；设回 `"1"` 恢复。

## 许可

代码 MIT；素材 CC-BY-NC-SA-4.0，仅用于本地主题体验。
