import { titleOpacity } from './model.js';

function sample(ctx, width, height) {
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, '#343d28');
  gradient.addColorStop(.51, '#202820');
  gradient.addColorStop(1, '#0a100e');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = '#a0b0842e';
  ctx.lineWidth = 1.5;
  for (let index = -2; index < 18; index += 1) {
    const offset = index * height * .066;
    ctx.beginPath();
    ctx.moveTo(0, height * .22 + offset);
    ctx.bezierCurveTo(width * .30, height * .08 + offset, width * .45, height * .8 + offset, width, height * .34 + offset);
    ctx.stroke();
  }
  ctx.fillStyle = '#c6db7e';
  ctx.fillRect(width * .055, height * .085, width * .034, 2);
  ctx.font = `600 ${height * .02}px monospace`;
  ctx.fillStyle = '#d9e2c4';
  ctx.fillText('FIELD OPERATIONS', width * .055, height * .125);
  ctx.fillText('SAMPLE FRAME', width * .055, height * .92);
}

function setFont(ctx, size, family, weight) {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
}

function drawLine(ctx, text, center, top, size, family, width, faded, weight = 900) {
  if (!text) return;
  setFont(ctx, size, family, weight);
  const metrics = ctx.measureText(text);
  const ascent = metrics.actualBoundingBoxAscent || size * .8;
  const descent = metrics.actualBoundingBoxDescent || 0;
  const spacing = size * (weight === 900 ? .035 : .12);
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
  if (faded) {
    const gradient = ctx.createLinearGradient(0, top, 0, top + ascent + descent);
    gradient.addColorStop(0, '#fffffff2');
    gradient.addColorStop(.55, '#ffffffaf');
    gradient.addColorStop(1, '#ffffff2e');
    ctx.fillStyle = gradient;
  } else ctx.fillStyle = weight === 900 ? '#fff' : '#edf5d7';
  ctx.fillText(text, center, top + ascent, width);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
}

export function paint(canvas, player, style, times, time) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const { width, height } = canvas;
  ctx.fillStyle = '#090c09';
  ctx.fillRect(0, 0, width, height);
  if (!player) sample(ctx, width, height);
  else if (player.readyState >= 2) ctx.drawImage(player, 0, 0, width, height);
  const opacity = player ? titleOpacity(time, times, style.fade) : 1;
  if (!opacity || ![style.title, style.second, style.detail].some(Boolean)) return;
  const center = width * style.x;
  const middle = height * style.y;
  const maxWidth = Math.max(width * .08, Math.min(center, width - center) * 1.88);
  const size = Math.min(height, width * .8) * style.size;
  const mainHeight = style.title ? size * .93 : 0;
  const secondHeight = style.second ? size * .56 : 0;
  const detailHeight = style.detail ? size * .24 : 0;
  const top = middle - (mainHeight + secondHeight + detailHeight) / 2;
  const fallback = '"Noto Sans SC", "Arial Black", "Microsoft YaHei", sans-serif';
  const family = style.family ? `"${style.family}", ${fallback}` : fallback;

  ctx.save();
  ctx.globalAlpha = opacity;
  if (style.shadow) {
    ctx.save();
    ctx.translate(center, middle);
    ctx.scale(Math.max(1, maxWidth * .56), Math.max(1, size * 1.15));
    const shadow = ctx.createRadialGradient(0, 0, .05, 0, 0, 1);
    shadow.addColorStop(0, `rgba(0,0,0,${style.shadow})`);
    shadow.addColorStop(1, 'transparent');
    ctx.fillStyle = shadow;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  drawLine(ctx, style.title, center, top, size, family, maxWidth, false);
  drawLine(ctx, style.second, center, top + mainHeight, size * .58, family, maxWidth, true);
  drawLine(ctx, style.detail, center, top + mainHeight + secondHeight + size * .055,
    Math.max(2, size * .13), 'ui-monospace, monospace', maxWidth, false, 700);
  ctx.restore();
}
