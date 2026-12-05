export function interval(startValue, endValue, duration) {
  if (![startValue, endValue].every(value => String(value).trim())) return null;
  if (!Number.isFinite(duration) || duration <= 0) return null;
  const start = Math.max(0, Number(startValue));
  const end = Math.min(duration, Number(endValue));
  return Number.isFinite(start) && Number.isFinite(end) && end > start ? { start, end } : null;
}

export function titleOpacity(time, times, fade) {
  if (!times || time < times.start || time >= times.end) return 0;
  const edge = Math.min((times.end - times.start) / 2, Math.max(0, fade));
  return edge > 0 ? Math.min(1, (time - times.start) / edge, (times.end - time) / edge) : 1;
}

export function formats(supported) {
  return [
    ['MP4', 'mp4', ['video/mp4;codecs=avc1.42001f,mp4a.40.2', 'video/mp4']],
    ['WebM', 'webm', ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus']],
  ].flatMap(([label, extension, candidates]) => {
    const mime = candidates.find(supported);
    return mime ? [{ label, extension, mime }] : [];
  });
}

export function canvasSize(width, height) {
  const scale = Math.min(1, 1920 / Math.max(width, height));
  const even = value => Math.max(2, Math.floor(value * scale / 2) * 2);
  return { width: even(width), height: even(height) };
}
