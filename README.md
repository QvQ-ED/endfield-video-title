# 终末地 · 视频标题工坊

[打开视频标题工坊](https://qvq-ed.github.io/endfield-video-title/)

直接在浏览器中编辑和导出视频。素材与字体在本机处理。

1. 建议用桌面 Chrome / Edge 打开网页，选择或拖入视频。
2. 编辑白色大字、渐隐第二行和装饰小字。调节标题位置、尺寸、底影及出场时间。
3. 播放预览，选择浏览器支持的 MP4 或 WebM，导出后点击「下载成片」。

导出会按实时速度重编码，保留原声而非原音轨无损复制。导出时保持标签页在前台；长片会占用浏览器内存。输出最长边不超过 1920 像素，最高约 30 帧/秒。无声输入仍可导出。输入文件必须能在当前浏览器播放。

如果 MP4 导入后没有画面，请检查视频编码。MP4 是容器，可能装的是当前浏览器无法解码的 HEVC（H.265）。建议用剪辑软件另存为 H.264 视频、AAC 音频的 MP4；网页不会上传素材或自动转码。

本地预览时用静态 HTTP 服务提供 `dist`，例如在项目根目录执行 `python -m http.server 8080 --directory dist`，再打开 <http://localhost:8080/>。逻辑测试：`npm test`。如果后续还要剪辑，优先选择 MP4。

默认字形使用 [Noto Sans SC Black](https://fontsource.org/fonts/noto-sans-sc) 的本地网页字体分片，字体授权见 `dist/fonts/OFL.txt`。可自行导入有权使用的字体；装饰小字可手动输入，不包含五笔自动转写，也未捆绑萨卡兹字体。

排版视觉参考 [原生版](https://github.com/RXLX-CHINA/EndfieldTextGenerator) 和 [网页版](https://github.com/RSPqfgn/EndfieldTextGenerator-web)；本项目独立实现，没有修改它们，也未使用游戏素材。
