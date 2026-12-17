import { titleOpacity } from './model.js';

const landscape = document.createElement('canvas');
function sample(ctx, width, height) {
  if (landscape.width !== width || landscape.height !== height) {
    landscape.width = width;
    landscape.height = height;
    drawValley(landscape.getContext('2d'));
  }
  ctx.drawImage(landscape, 0, 0);
}

function drawValley(scene) {
  const sky = scene.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, '#738e9e');
  sky.addColorStop(.42, '#e9e7d9');
  sky.addColorStop(1, '#929c97');
  scene.fillStyle = sky;
  scene.fillRect(0, 0, 1280, 720);
  scene.fillStyle = '#fff9e0';
  scene.beginPath();
  scene.arc(945, 172, 82, 0, Math.PI * 2);
  scene.fill();
  let seed = 42;
  function noise() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647 - .5;
  }
  function ridge(points, color) {
    scene.fillStyle = color;
    scene.beginPath();
    scene.moveTo(0, 720);
    let drift = 0;
    for (let pixel = 0; pixel < 1280; pixel++) {
      const step = pixel / 80;
      const index = Math.floor(step);
      drift = drift * .94 + noise() * 5;
      scene.lineTo(pixel, points[index] + (points[index+1] - points[index]) * (step - index) + drift);
    }
    scene.lineTo(1280, 720);
    scene.fill();
  }
  ridge([170,230,160,220,230,180,275,255,293,245,320,225,270,207,130,190,110], '#a0aaa8');
  ridge([220,165,275,267,350,285,365,348,390,374,345,390,355,294,266,300,220], '#74868b');
  ridge([255,317,306,398,404,463,510,477,505,455,452,408,384,398,358,338,310], '#4a6069');
  ridge([366,389,470,489,520,545,567,598,605,555,549,512,463,440,444,384,368], '#31444d');
  scene.strokeStyle = '#1c2930';
  scene.fillStyle = '#1c2930';
  for (const [left, base, scale] of [[201,575,1],[1045,505,.51],[1160,442,.72]]) {
    scene.save();
    scene.translate(left,base);
    scene.scale(scale,scale);
    scene.lineWidth = 6;
    for (const side of [-1,1]) {
      scene.beginPath();
      scene.moveTo(side*38,0);
      scene.lineTo(side*9,-405);
      scene.stroke();
    }
    for (let level = 0; level < 10; level++) {
      const spread = 36 - level*2.8;
      scene.lineWidth = 3;
      scene.beginPath();
      scene.moveTo(-spread,-level*40);
      scene.lineTo(spread-2,-level*40-40);
      scene.lineTo(2-spread,-level*40-40);
      scene.lineTo(spread,-level*40);
      scene.stroke();
    }
    for (const arm of [334,389]) {
      scene.fillRect(-64,-arm,128,8);
      scene.lineWidth = 1.5;
      for (const side of [-1,1]) {
        scene.beginPath();
        scene.moveTo(side*60,-arm);
        scene.quadraticCurveTo(side*290,130-arm,side*660,-arm+70);
        scene.stroke();
      }
    }
    scene.fillStyle = '#ffce33';
    scene.fillRect(-10,-410,20,9);
    scene.restore();
  }
  ridge([454,490,544,556,586,584,632,655,671,636,611,552,512,487,458,421,406], '#18242b');
  const pixels = scene.getImageData(0,0,1280,720);
  for (let offset=0; offset<pixels.data.length; offset+=4) {
    const grain = noise()*12;
    for (let channel=0; channel<3; channel++) pixels.data[offset+channel] += grain;
  }
  scene.putImageData(pixels,0,0);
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
