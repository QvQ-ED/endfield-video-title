import { paint } from './render.js';

function waitFor(target, event, signal) {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      target.removeEventListener(event, success);
      target.removeEventListener('error', failed);
      signal.removeEventListener('abort', aborted);
    };
    const success = () => { cleanup(); resolve(); };
    const failed = () => { cleanup(); reject(new Error('无法读取或录制这个视频。')); };
    const aborted = () => { cleanup(); reject(signal.reason); };
    if (signal.aborted) return aborted();
    target.addEventListener(event, success, { once: true });
    target.addEventListener('error', failed, { once: true });
    signal.addEventListener('abort', aborted, { once: true });
  });
}

export async function recordVideo({ url, width, height, style, times, format, fontReady, signal, report }) {
  const audio = new AudioContext();
  const cleanup = new AbortController();
  signal = AbortSignal.any([signal, cleanup.signal]);
  const player = document.createElement('video');
  player.playsInline = true;
  player.preload = 'auto';
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  let stream;
  let destination;
  let recorder;
  let frame;
  try {
    destination = audio.createMediaStreamDestination();
    audio.createMediaElementSource(player).connect(destination);
    await audio.resume();
    const ready = waitFor(player, 'loadeddata', signal);
    player.src = url;
    await Promise.all([ready, fontReady]);
    signal.throwIfAborted();
    paint(canvas, player, style, times, 0);
    stream = canvas.captureStream(30);
    for (const track of destination.stream.getAudioTracks()) stream.addTrack(track);
    recorder = new MediaRecorder(stream, {
      mimeType: format.mime,
      videoBitsPerSecond: Math.max(1_500_000, Math.min(12_000_000, width * height * 5)),
      audioBitsPerSecond: 128_000,
    });

    const chunks = [];
    recorder.addEventListener('dataavailable', event => {
      if (event.data.size) chunks.push(event.data);
    });
    const stopped = waitFor(recorder, 'stop', signal);
    const ended = waitFor(player, 'ended', signal);
    const render = () => {
      paint(canvas, player, style, times, player.currentTime);
      report(player.currentTime / player.duration);
      frame = requestAnimationFrame(render);
    };
    await Promise.race([
      stopped.then(() => { throw new Error('浏览器提前停止了录制。'); }),
      Promise.all([ended, Promise.resolve().then(() => {
        recorder.start(500);
        render();
        return player.play();
      })]),
    ]);
    recorder.stop();
    await stopped;
    signal.throwIfAborted();
    if (!chunks.length) throw new Error('浏览器未生成任何视频数据。');
    return new Blob(chunks, { type: recorder.mimeType || format.mime });
  } finally {
    cleanup.abort();
    cancelAnimationFrame(frame);
    player.pause();
    player.removeAttribute('src');
    player.load();
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    for (const track of stream?.getTracks() ?? []) track.stop();
    for (const track of destination?.stream.getTracks() ?? []) track.stop();
    await audio.close().catch(() => {});
  }
}
