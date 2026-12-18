# 终末地 · 视频文字生成器

一个用来给视频加入终末地风格雷霆大字的工具！

浏览器无法直接读取画面时，自动在本机尝试转码 H.265 等视频。首次加载转码组件约 32 MB，自动转码限 512 MB，建议长视频先分段。关闭网页会中断转换。

转码使用未修改的 [@ffmpeg/core 0.12.10](https://www.npmjs.com/package/@ffmpeg/core/v/0.12.10) 单线程 UMD 构建。参见 [GPL-2.0-or-later](dist/ffmpeg-LICENSE.txt) 和 [ffmpeg.wasm 源码及构建脚本](https://github.com/ffmpegwasm/ffmpeg.wasm)。

1. 建议用桌面 Chrome / Edge 打开网页，选择或拖入视频。
2. 编辑白色大字、渐隐第二行和装饰小字。调节标题位置、尺寸、底影及出场时间。
3. 播放预览，选择浏览器支持的 MP4 或 WebM，导出后点击「下载成片」。

工程参考 (https://github.com/RXLX-CHINA/EndfieldTextGenerator) 和 (https://github.com/RSPqfgn/EndfieldTextGenerator-web)；
