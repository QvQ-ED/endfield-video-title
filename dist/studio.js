import { canvasSize, formats, interval } from './model.js';
import { paint } from './render.js';
import { recordVideo } from './record.js';

const field = id => document.getElementById(id);
const player = field('player');
const canvas = field('preview');
const scrub = field('scrub');
const download = field('download');
const status = field('status');
const supported = typeof MediaRecorder !== 'undefined' && typeof AudioContext !== 'undefined'
  && typeof canvas.captureStream === 'function'
  ? formats(mime => MediaRecorder.isTypeSupported(mime)) : [];
let file;
let videoUrl;
let converter;
let converted = false;
let downloadUrl;
let job;
let frame;
let font;
let fontRequest = 0;
let info = '';
let style;
let times;
let fontText;
let fontReady;

for (const option of supported) field('format').add(new Option(option.label, option.extension));
if (!supported.length) field('format').add(new Option('不支持导出', ''));

function message(text, error = false) {
  status.textContent = text;
  status.classList.toggle('error', error);
}

function clock(seconds) {
  const whole = Math.max(0, Math.floor(seconds || 0));
  return [Math.floor(whole / 60), whole % 60].map(value => String(value).padStart(2, '0')).join(':');
}

function ready() {
  return Boolean(file && !converter && player.readyState >= 2 && Number.isFinite(player.duration) && player.duration > 0);
}

function render() {
  paint(canvas, ready() ? player : null, style, times, player.currentTime);
  if (!ready()) return;
  scrub.value = player.currentTime;
  field('clock').textContent = `${clock(player.currentTime)} / ${clock(player.duration)}`;
}

function controls() {
  const available = ready() && !job;
  field('play').disabled = !available;
  scrub.disabled = !available;
  field('export').disabled = !available || !times || !supported.length;
  field('format').disabled = !!job || !supported.length;
  field('settings').disabled = !!job;
  field('video-file').disabled = !!job;
  field('cancel').hidden = !job && !converter;
}

function readSettings() {
  const value = id => field(id).value;
  style = {
    title: value('title-text').trim(),
    second: value('second-text').trim(),
    detail: value('detail-text').trim(),
    x: Number(value('position-x')) / 100,
    y: Number(value('position-y')) / 100,
    size: Number(value('size')) / 100,
    shadow: Number(value('shadow')) / 100,
    fade: Math.min(10, Math.max(0, Number(value('fade')) || 0)),
    family: font?.family,
  };
  for (const id of ['position-x', 'position-y', 'size', 'shadow']) field(`${id}-value`).value = `${value(id)}%`;
  times = interval(value('start'), value('end'), ready() ? player.duration : 10);
  const nextText = style.title + style.second;
  if (nextText !== fontText) {
    fontText = nextText;
    fontReady = document.fonts.load('900 32px "Noto Sans SC"', fontText).then(render, render);
  }
  controls();
  render();
}

function settingsChanged() {
  readSettings();
  if (ready()) message(times ? info : '请输入有效的出现时间：结束时间须晚于开始时间。', !times);
}

function clearResult() {
  if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  downloadUrl = undefined;
  download.removeAttribute('href');
  download.hidden = true;
}

function chooseVideo(selected) {
  if (!selected || job) return;
  if (selected.type && !selected.type.startsWith('video/') && !/\.(mp4|webm|mov|m4v|ogv|mkv|avi|ts|hevc|265)$/i.test(selected.name)) {
    message('请选择一个视频文件。', true);
    return;
  }
  stopConversion();
  converted = false;
  player.pause();
  if (videoUrl) URL.revokeObjectURL(videoUrl);
  clearResult();
  file = selected;
  videoUrl = URL.createObjectURL(file);
  field('filename').textContent = file.name;
  field('resolution').textContent = '读取视频中';
  field('clock').textContent = '00:00 / 00:00';
  player.src = videoUrl;
  player.load();
  controls();
  message('正在读取视频…');
}

function stopConversion() {
  converter?.terminate();
  converter = undefined;
}

function convertVideo() {
  if (!file || converter || job) return;
  if (converted) return rejectVideo('转码后仍无法播放，请检查文件或更换浏览器。');
  if (file.size > 512 * 1024 * 1024) return rejectVideo('本机自动转码限 512 MB，请先截取较短的片段。');
  converted = true;
  player.pause();
  player.removeAttribute('src');
  player.load();
  URL.revokeObjectURL(videoUrl);
  videoUrl = undefined;
  field('resolution').textContent = '本地转码中';
  message('正在加载转码组件，首次约 32 MB…');
  const mp4 = Boolean(player.canPlayType('video/mp4; codecs="avc1.42E01E, mp4a.40.2"'));
  try {
    const worker = new Worker(new URL('./convert.js', import.meta.url));
    converter = worker;
    controls();
    worker.onerror = () => {
      if (converter === worker) rejectVideo('无法运行本地转码，请刷新或尝试较短的视频。');
    };
    worker.onmessage = ({ data }) => {
      if (converter !== worker) return;
      if (data.failure) return rejectVideo(data.failure);
      if (!data.bytes) return message(`正在本地转码 ${data.percent}%`);
      stopConversion();
      videoUrl = URL.createObjectURL(new Blob([data.bytes], { type: mp4 ? 'video/mp4' : 'video/webm' }));
      player.src = videoUrl;
      player.load();
    };
    worker.postMessage({ source: file, mp4 });
  } catch {
    rejectVideo('当前浏览器无法启动本地转码。');
  }
}

function rejectVideo(reason) {
  if (!file) return;
  stopConversion();
  file = undefined;
  player.removeAttribute('src');
  player.load();
  URL.revokeObjectURL(videoUrl);
  videoUrl = undefined;
  canvas.width = 1280;
  canvas.height = 720;
  field('resolution').textContent = '';
  readSettings();
  message(reason, true);
}

player.addEventListener('loadeddata', () => {
  if (!file || converter) return;
  if (!player.videoWidth || !player.videoHeight) {
    return convertVideo();
  }
  if (!Number.isFinite(player.duration) || player.duration <= 0) {
    return convertVideo();
  }
  const { width, height } = canvasSize(player.videoWidth, player.videoHeight);
  canvas.width = width;
  canvas.height = height;
  field('resolution').textContent = `${width} × ${height} · ${clock(player.duration)}`;
  field('start').value = 0;
  field('end').value = player.duration;
  scrub.max = player.duration;
  info = supported.length ? '预览满意后即可导出。' : '当前浏览器只能预览；请用桌面 Chrome 或 Edge 导出。';
  if (supported.length && (width !== player.videoWidth || height !== player.videoHeight)) {
    info = `导出分辨率为 ${width} × ${height}，保持原画面方向。`;
  }
  if (converted) info = '转码完成。' + info;
  settingsChanged();
});
player.addEventListener('error', convertVideo);

function tick() {
  render();
  if (!player.paused) frame = requestAnimationFrame(tick);
}

player.addEventListener('play', () => {
  field('play').textContent = '暂停';
  cancelAnimationFrame(frame);
  tick();
});
for (const event of ['ended', 'pause']) player.addEventListener(event, () => {
  field('play').textContent = '播放';
  cancelAnimationFrame(frame);
  render();
});
player.addEventListener('seeked', render);
field('play').addEventListener('click', async () => {
  if (!player.paused) return player.pause();
  try { await player.play(); } catch { message('预览播放失败，请重新选择视频。', true); }
});
scrub.addEventListener('input', () => { player.currentTime = Number(scrub.value); });
field('settings').addEventListener('input', event => {
  if (event.target.type !== 'file') settingsChanged();
});
field('video-file').addEventListener('change', event => {
  chooseVideo(event.target.files[0]);
  event.target.value = '';
});
const drop = field('drop-zone');
drop.addEventListener('dragover', event => {
  event.preventDefault();
  if (!job) drop.classList.add('dragging');
});
drop.addEventListener('dragleave', () => drop.classList.remove('dragging'));
drop.addEventListener('drop', event => {
  event.preventDefault();
  drop.classList.remove('dragging');
  chooseVideo(event.dataTransfer.files[0]);
});

field('font-file').addEventListener('change', async event => {
  const selected = event.target.files[0];
  if (!selected || job) return;
  const request = ++fontRequest;
  try {
    const face = await new FontFace(`LocalTitle${request}`, await selected.arrayBuffer(), { weight: '900' }).load();
    if (request !== fontRequest || job) return;
    if (font) document.fonts.delete(font);
    font = face;
    document.fonts.add(face);
    field('reset-font').disabled = false;
    readSettings();
    message(`已加载本地字体：${selected.name}`);
  } catch {
    if (request === fontRequest) message('无法加载这个字体文件。', true);
  } finally {
    if (request === fontRequest) event.target.value = '';
  }
});
field('reset-font').addEventListener('click', () => {
  fontRequest++;
  if (font) document.fonts.delete(font);
  font = undefined;
  field('reset-font').disabled = true;
  readSettings();
  message('已恢复默认字体。');
});

field('cancel').addEventListener('click', () => {
  if (converter) rejectVideo('已取消转码。');
  else job?.abort();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && job) job.abort(new Error('已退出导出：请保持此标签页在前台再试。'));
});

field('export').addEventListener('click', async () => {
  if (!ready() || job || !times) return;
  const format = supported.find(option => option.extension === field('format').value);
  if (!format) return;
  const { width, height } = canvas;
  const basename = file.name.replace(/\.[^.]+$/, '');
  clearResult();
  player.pause();
  job = new AbortController();
  controls();
  const progress = field('progress');
  progress.value = 0;
  progress.hidden = false;
  message('正在导出，请保持此标签页在前台。');
  try {
    const blob = await recordVideo({
      url: videoUrl, width, height, style, times, format, fontReady, signal: job.signal,
      report: percent => { progress.value = percent; },
    });
    downloadUrl = URL.createObjectURL(blob);
    download.href = downloadUrl;
    download.download = `${basename}-终末地标题.${format.extension}`;
    download.hidden = false;
    progress.value = 1;
    message('已生成成片，点击「下载成片」保存。');
  } catch (error) {
    message(error.name === 'AbortError' ? '已取消导出。' : error.message || '导出失败。', error.name !== 'AbortError');
  } finally {
    job = undefined;
    progress.hidden = true;
    controls();
  }
});

readSettings();
