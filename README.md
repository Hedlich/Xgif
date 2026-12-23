# Xgif

[English](README.en.md) · [下载稳定版](https://github.com/Hedlich/Xgif/releases/latest) · [隐私政策](PRIVACY.md)

在 X 页面上保存动图和直链 MP4。GIF 在浏览器本地编码，无需上传到转换服务。

界面实录 · 使用本地模拟帖子和自制测试视频

[![Xgif demo](docs/demo.gif)](docs/demo.gif)

[Popup](docs/popup.png) · [Settings](docs/settings.png)

## 安装

1. 下载 Release 中的 Xgif-1.1.1.zip 并解压，或运行 `git clone https://github.com/Hedlich/Xgif.git`。
2. 打开 `chrome://extensions/` 或 `edge://extensions/`，开启开发者模式，加载解压后含 manifest.json 的目录。
3. 更新时将新版解压到原目录，在扩展管理页重新加载，确认新增站点权限后刷新 X 标签页。

## 使用

- 将鼠标移至已加载的视频上。动图默认存 GIF，普通视频默认存检测到的最大分辨率 MP4。可在「导出设置」关闭悬浮按钮。
- 点击工具栏图标预览、选择已加载的分辨率，或勾选列表中的项目（最多显示前 50 个）按统一格式逐个下载。最近加载的候选可能来自之前浏览的帖子，请核对预览。
- GIF 长边可选 320–960 px，目标 8–24 fps，64–256 色。为控制内存，长视频会自动降低帧率。超过 60 秒或源文件超过 150 MB 时请直接保存 MP4。
- 保留任务页直至结束。扩展会尽量从帖子提取作者和日期，缺少信息时用媒体 ID 命名。已记录的同名文件会在再次下载前提示。
- 历史默认开启，保留最近 50 个不同文件名，可关闭和清空。界面跟随浏览器语言。

## 支持范围

支持 tweet_video 动图和 ext_tw_video、amplify_video 常见完整 MP4 直链。仅显示页面已加载的版本。无法下载仅提供 HLS、直播或受保护的流。若未识别，请单独打开帖子，播放后重新扫描。仅保存有权获取的内容。此项目与 X 官方无关联。

## 开发

无需构建。运行 `node tests/media.cjs` 和 `node tests/queue.mjs` 测试识别、去重、排序和命名。详见 [测试清单](tests/README.md)。

[MIT](LICENSE.md) · [gifenc 1.0.3 许可](gifenc-LICENSE.txt)。第三方商标归各自所有者所有。
