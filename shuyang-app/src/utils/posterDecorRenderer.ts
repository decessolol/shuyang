/**
 * 寻根海报「宣纸古籍 × 沭阳乡土山水画卷」装饰渲染模块
 *
 * 100% 离线确定性纯 Canvas 绘制（同输入每次导出像素完全一致）：
 * 1. 老宣纸楮皮纤维暗纹 + 水平抄纸帘纹 + 四周陈年包浆微晕
 * 2. 明清《沭阳县志》木刻双栏边 + 古籍云雷回纹角 + 左右书口鱼尾 + 竖排书口款识
 * 3. 古舆图计里画方虚线暗格 + 四方位古字标（東/南/西/北）
 * 4. 底部沭阳乡土水墨长卷（船城城垣飞檐、文峰古塔、沭水拱桥柳岸轻舟、韩山远岫与花木意象）
 */

function makeDecorRng(seedText: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedText.length; i++) {
    h ^= seedText.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  let state = (h || 0x811c9dc5) >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

/** 1. 陈年手工宣纸底纹：暖黄纸底 + 四周包浆晕染 + 水平竹帘纹 + 楮皮纤维与微粒 */
export function drawAgedXuanPaper(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  seedKey = 'shuyang-xuan-paper',
) {
  const rng = makeDecorRng(seedKey);

  // 温润陈纸底色（比纯白更沉半度，呈现百年古籍宣纸质感）
  const baseGrad = ctx.createLinearGradient(0, 0, w, h);
  baseGrad.addColorStop(0, '#fcf7ec');
  baseGrad.addColorStop(0.55, '#f6ebd6');
  baseGrad.addColorStop(1, '#ecdcbe');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // 四周包浆微晕（纸心清朗亮净、四角微沉琥珀色）
  const vignette = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.25, w * 0.5, h * 0.5, h * 0.78);
  vignette.addColorStop(0, 'rgba(255, 252, 244, 0.14)');
  vignette.addColorStop(0.68, 'rgba(181, 147, 91, 0.03)');
  vignette.addColorStop(1, 'rgba(138, 102, 54, 0.15)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);

  // 极轻手工抄纸水平竹帘暗纹（仅横向、极低透明度，还原真实宣纸肌理）
  ctx.save();
  ctx.lineWidth = 0.6;
  for (let y = 18; y < h; y += 14) {
    ctx.strokeStyle = `rgba(146, 118, 76, ${(0.018 + rng() * 0.016).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y + (rng() - 0.5) * 0.8);
    ctx.stroke();
  }

  // 楮皮纤维短丝（自然交错，增强实体纸感）
  for (let i = 0; i < 380; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const len = 5 + rng() * 20;
    const ang = (rng() - 0.5) * Math.PI;
    const warm = rng() < 0.7;
    ctx.strokeStyle = warm
      ? `rgba(148, 118, 74, ${(0.025 + rng() * 0.042).toFixed(3)})`
      : `rgba(255, 253, 248, ${(0.05 + rng() * 0.07).toFixed(3)})`;
    ctx.lineWidth = 0.45 + rng() * 0.55;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + Math.cos(ang) * len * 0.5 + (rng() - 0.5) * 3,
      y + Math.sin(ang) * len * 0.5 + (rng() - 0.5) * 3,
      x + Math.cos(ang) * len,
      y + Math.sin(ang) * len,
    );
    ctx.stroke();
  }

  // 极细云母/陈纸斑点微粒
  for (let i = 0; i < 260; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const r = 0.35 + rng() * 1.15;
    ctx.fillStyle =
      rng() < 0.78
        ? `rgba(140, 108, 66, ${(0.025 + rng() * 0.045).toFixed(3)})`
        : `rgba(140, 45, 25, ${(0.018 + rng() * 0.024).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** 模拟手工梨木雕版刷印的极微手颤线段（支持双端渐隐或仅右端渐隐，供 B2 边框与内页细丝共用） */
export function strokeHandcarvedLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  lineWidth: number,
  seed: string,
  amp = 0.52,
  fadeMode: boolean | 'both' | 'right' = false,
) {
  const rng = makeDecorRng(seed);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;
  const nx = -dy / len;
  const ny = dx / len;
  const steps = Math.max(6, Math.round(len / 13));

  ctx.save();
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (fadeMode === true || fadeMode === 'both') {
    const g = ctx.createLinearGradient(x1, y1, x2, y2);
    g.addColorStop(0, 'rgba(165, 132, 78, 0)');
    g.addColorStop(0.14, color);
    g.addColorStop(0.86, color);
    g.addColorStop(1, 'rgba(165, 132, 78, 0)');
    ctx.strokeStyle = g;
  } else if (fadeMode === 'right') {
    const g = ctx.createLinearGradient(x1, y1, x2, y2);
    g.addColorStop(0, color);
    g.addColorStop(0.62, color);
    g.addColorStop(1, 'rgba(165, 132, 78, 0)');
    ctx.strokeStyle = g;
  } else {
    ctx.strokeStyle = color;
  }

  ctx.beginPath();
  let jitter = 0;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const envelope = Math.sin(t * Math.PI); // 端点归零确保角点严丝合缝
    jitter = jitter * 0.45 + (rng() - 0.5) * 2 * amp * envelope;
    const px = x1 + dx * t + nx * jitter;
    const py = y1 + dy * t + ny * jitter;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

/** 2A. B2 十竹斋诗笺「温润海棠弧角 + 轻盈朱砂双弧角花」（供 RootsCardView 按 CORNER_MARKS.forEach 对称调用） */
export function drawArchivalCorner(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  right: boolean,
  bottom: boolean,
  borderColor: string,
  accentColor: string,
) {
  ctx.save();
  const sx = right ? -1 : 1;
  const sy = bottom ? -1 : 1;
  const ox = right ? w - 26 : 26;
  const oy = bottom ? h - 26 : 26;
  const r = 18;

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ox + sx * (r + 18), oy);
  ctx.lineTo(ox + sx * r, oy);
  ctx.quadraticCurveTo(ox + sx * 3, oy + sy * 3, ox, oy + sy * r);
  ctx.lineTo(ox, oy + sy * (r + 18));
  ctx.stroke();

  // 内层柔和朱砂双弧小角花
  ctx.strokeStyle = accentColor;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(ox + sx * 26, oy + sy * 7);
  ctx.quadraticCurveTo(ox + sx * 9, oy + sy * 7, ox + sx * 7, oy + sy * 26);
  ctx.stroke();

  ctx.fillStyle = accentColor;
  ctx.globalAlpha = 0.76;
  ctx.beginPath();
  ctx.arc(ox + sx * 11, oy + sy * 11, 2.0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/** 2B. B2 十竹斋诗笺主边框：呼吸感留白断线 + 左右书口鱼尾 + 竖排书口小款 */
export function drawArchivalBookFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  _borderColor: string,
  accentColor: string,
) {
  ctx.save();

  const mainCol = 'rgba(176, 141, 86, 0.85)';
  const subCol = 'rgba(176, 141, 86, 0.48)';
  // 顶部：左侧自角延展至中偏右，避开右上朱砂官印让印章自由呼吸
  strokeHandcarvedLine(ctx, 64, 26, w - 185, 26, mainCol, 1.5, 'b2-t1', 0.5, 'both');
  strokeHandcarvedLine(ctx, 66, 32, w - 205, 32, subCol, 0.8, 'b2-t2', 0.35, 'both');
  // 底部：左右两端轻收，中段在水墨山水下方优雅渐隐留白
  strokeHandcarvedLine(ctx, 64, h - 26, 235, h - 26, mainCol, 1.5, 'b2-b1', 0.5, 'both');
  strokeHandcarvedLine(ctx, w - 235, h - 26, w - 64, h - 26, mainCol, 1.5, 'b2-b2', 0.5, 'both');
  // 左右边线：中段贯通鱼尾，近底山水区微轻渐隐
  strokeHandcarvedLine(ctx, 26, 66, 26, h - 180, mainCol, 1.55, 'b2-l1', 0.52, 'both');
  strokeHandcarvedLine(ctx, 32, 82, 32, h - 210, subCol, 0.8, 'b2-l2', 0.38, 'both');
  strokeHandcarvedLine(ctx, w - 26, 210, w - 26, h - 180, mainCol, 1.55, 'b2-r1', 0.52, 'both');
  strokeHandcarvedLine(ctx, w - 32, 224, w - 32, h - 210, subCol, 0.8, 'b2-r2', 0.38, 'both');

  // 左右边栏中腰传统古籍「鱼尾」装饰
  const midY = Math.round(h * 0.5);
  [27.5, w - 27.5].forEach((fx) => {
    ctx.fillStyle = 'rgba(157, 123, 70, 0.45)';
    ctx.beginPath();
    ctx.moveTo(fx - 3.5, midY - 14);
    ctx.lineTo(fx + 3.5, midY - 14);
    ctx.lineTo(fx + 3.5, midY - 4);
    ctx.lineTo(fx, midY - 8);
    ctx.lineTo(fx - 3.5, midY - 4);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(fx - 3.5, midY + 14);
    ctx.lineTo(fx + 3.5, midY + 14);
    ctx.lineTo(fx + 3.5, midY + 4);
    ctx.lineTo(fx, midY + 8);
    ctx.lineTo(fx - 3.5, midY + 4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = accentColor;
    ctx.globalAlpha = 0.58;
    ctx.beginPath();
    ctx.arc(fx, midY, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  });

  // 右侧书口极淡竖排古籍版心小款（远离主体文字，增添典籍仪式感）
  const marginChars = Array.from('沭陽輿圖・鄉土志箋');
  ctx.fillStyle = 'rgba(116, 92, 58, 0.48)';
  ctx.font = '500 10px "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  marginChars.forEach((ch, idx) => {
    ctx.fillText(ch, w - 13, 390 + idx * 14);
  });

  ctx.restore();
}

/** 2C. B2 风格微型纸笺书签框（去四面硬边，以浅宣纸柔底 + 左右温润圆弧括角呼应 B2 诗笺角花） */
export function drawPoetryNoteChip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  borderColor: string,
) {
  ctx.save();
  // 极轻浅暖宣纸柔底（略微圆角，底色自然浮于水墨山水托底之上）
  const r = 5;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fillStyle = 'rgba(252, 246, 234, 0.84)';
  ctx.fill();

  // 上下极淡呼吸细丝（两头留白不封死）
  const lineCol = 'rgba(176, 141, 86, 0.28)';
  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 0.4);
  ctx.lineTo(x + width - 12, y + 0.4);
  ctx.moveTo(x + 12, y + height - 0.4);
  ctx.lineTo(x + width - 12, y + height - 0.4);
  ctx.stroke();

  // 左上 + 右下微型温润圆弧括角（与 B2 海棠弧角一脉相承，彻底告别网页 Tag 硬框感）
  const arm = 8;
  const cr = 5;
  ctx.strokeStyle = borderColor;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 1.15;
  ctx.lineCap = 'round';
  // 左上弧角
  ctx.beginPath();
  ctx.moveTo(x + arm + cr, y + 0.5);
  ctx.lineTo(x + cr, y + 0.5);
  ctx.quadraticCurveTo(x + 0.5, y + 0.5, x + 0.5, y + cr);
  ctx.lineTo(x + 0.5, y + arm + cr);
  ctx.stroke();
  // 右下弧角
  ctx.beginPath();
  ctx.moveTo(x + width - arm - cr, y + height - 0.5);
  ctx.lineTo(x + width - cr, y + height - 0.5);
  ctx.quadraticCurveTo(x + width - 0.5, y + height - 0.5, x + width - 0.5, y + height - cr);
  ctx.lineTo(x + width - 0.5, y + height - arm - cr);
  ctx.stroke();

  ctx.restore();
}

/** 3. 县域古舆图底衬：计里画方极淡网格 + 柔和淡框 + 可选传统四方位古字（北/南/西/東） */
export function drawCartographicGridBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  showCompass = true,
) {
  ctx.save();

  // 舆图微沉宣纸内底
  ctx.fillStyle = 'rgba(145, 118, 78, 0.042)';
  ctx.fillRect(x, y, width, height);

  // 计里画方极淡虚线方格
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();
  ctx.strokeStyle = 'rgba(140, 114, 76, 0.11)';
  ctx.lineWidth = 0.7;
  ctx.setLineDash([2.5, 3.5]);
  const step = 38;
  for (let gx = x + step; gx < x + width; gx += step) {
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + height);
    ctx.stroke();
  }
  for (let gy = y + step; gy < y + height; gy += step) {
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + width, gy);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();

  // 古图极细内边栏
  ctx.strokeStyle = 'rgba(165, 138, 96, 0.36)';
  ctx.lineWidth = 0.9;
  ctx.strokeRect(x, y, width, height);

  if (showCompass) {
    // 四方位古典繁体小字（北 / 南 / 西 / 東）
    ctx.fillStyle = 'rgba(116, 92, 58, 0.56)';
    ctx.font = '500 10.5px "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('北', x + width / 2, y + 12);
    ctx.fillText('南', x + width / 2, y + height - 11);
    ctx.fillText('西', x + 13, y + height / 2);
    ctx.fillText('東', x + width - 13, y + height / 2);
  }

  ctx.restore();
}

/**
 * 4. 底部「沭阳乡土风物水墨长卷」托底（紧贴页脚分割线上方，极淡赭墨/青墨绝不压字）：
 * - 左：明清船城砖垣垛口、城楼飞檐与城南文峰古塔剪影
 * - 中：古沭水单孔石拱桥（迎恩/东兴桥意象）、河岸垂柳、淡墨轻舟与水波
 * - 右：韩山孤峰远岫与花木平畴枝影
 */
export function drawShuyangInkLandscape(
  ctx: CanvasRenderingContext2D,
  w: number,
  footLineY: number,
) {
  ctx.save();
  const leftX = 40;
  const rightX = w - 40;
  const baseY = footLineY - 2;

  // 裁切在页脚分割线以上，绝不侵入页脚
  ctx.beginPath();
  ctx.rect(leftX, footLineY - 135, rightX - leftX, 134);
  ctx.clip();

  // ---- 层 A：极淡青墨远山云霭（右侧韩山最高峰远岫 + 山腰留白云带）----
  const farGrad = ctx.createLinearGradient(0, baseY - 106, 0, baseY);
  farGrad.addColorStop(0, 'rgba(84, 100, 98, 0.145)');
  farGrad.addColorStop(0.55, 'rgba(114, 108, 92, 0.075)');
  farGrad.addColorStop(1, 'rgba(122, 114, 96, 0.015)');
  ctx.fillStyle = farGrad;
  ctx.beginPath();
  ctx.moveTo(leftX, baseY);
  ctx.lineTo(leftX, baseY - 22);
  ctx.quadraticCurveTo(150, baseY - 44, 265, baseY - 26);
  ctx.quadraticCurveTo(375, baseY - 14, 464, baseY - 38);
  // 韩山孤峰（全县最高峰，平川突起）
  ctx.quadraticCurveTo(526, baseY - 96, 566, baseY - 104);
  ctx.quadraticCurveTo(604, baseY - 92, 646, baseY - 40);
  ctx.quadraticCurveTo(668, baseY - 25, rightX, baseY - 28);
  ctx.lineTo(rightX, baseY);
  ctx.closePath();
  ctx.fill();

  // 韩山山脊披麻笔触与山腰薄雾云带（国画留白）
  ctx.strokeStyle = 'rgba(76, 92, 90, 0.16)';
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(516, baseY - 68);
  ctx.quadraticCurveTo(562, baseY - 103, 616, baseY - 66);
  ctx.stroke();

  const mistGrad = ctx.createLinearGradient(440, 0, 665, 0);
  mistGrad.addColorStop(0, 'rgba(245, 234, 212, 0)');
  mistGrad.addColorStop(0.35, 'rgba(245, 234, 212, 0.52)');
  mistGrad.addColorStop(0.75, 'rgba(245, 234, 212, 0.42)');
  mistGrad.addColorStop(1, 'rgba(245, 234, 212, 0)');
  ctx.fillStyle = mistGrad;
  ctx.beginPath();
  ctx.moveTo(445, baseY - 34);
  ctx.quadraticCurveTo(555, baseY - 50, 665, baseY - 32);
  ctx.quadraticCurveTo(560, baseY - 22, 445, baseY - 28);
  ctx.closePath();
  ctx.fill();

  // ---- 层 B：左侧明清「船城」城垣垛口、城楼飞檐与五级文峰古塔 ----
  const wallGrad = ctx.createLinearGradient(0, baseY - 36, 0, baseY);
  wallGrad.addColorStop(0, 'rgba(98, 78, 56, 0.18)');
  wallGrad.addColorStop(0.82, 'rgba(104, 84, 62, 0.12)');
  wallGrad.addColorStop(1, 'rgba(104, 84, 62, 0.03)');
  ctx.fillStyle = wallGrad;
  // 城墙主体（略呈船首昂起之势）
  ctx.beginPath();
  ctx.moveTo(leftX + 6, baseY);
  ctx.lineTo(leftX + 6, baseY - 28);
  // 垛口锯齿
  for (let cx = leftX + 10; cx <= 204; cx += 11) {
    ctx.lineTo(cx, baseY - 28);
    ctx.lineTo(cx, baseY - 33);
    ctx.lineTo(cx + 6, baseY - 33);
    ctx.lineTo(cx + 6, baseY - 28);
  }
  ctx.lineTo(222, baseY - 26);
  ctx.quadraticCurveTo(234, baseY - 14, 246, baseY);
  ctx.closePath();
  ctx.fill();

  // 船城重檐城楼（承晖/迎薰门楼意象）
  ctx.fillStyle = 'rgba(92, 70, 48, 0.21)';
  // 城楼台座
  ctx.fillRect(102, baseY - 48, 42, 16);
  // 下重飞檐
  ctx.beginPath();
  ctx.moveTo(91, baseY - 46);
  ctx.quadraticCurveTo(123, baseY - 53, 155, baseY - 46);
  ctx.lineTo(148, baseY - 52);
  ctx.lineTo(98, baseY - 52);
  ctx.closePath();
  ctx.fill();
  // 上层楼身 + 攒尖飞檐顶
  ctx.fillRect(109, baseY - 60, 28, 9);
  ctx.beginPath();
  ctx.moveTo(99, baseY - 59);
  ctx.quadraticCurveTo(123, baseY - 73, 147, baseY - 59);
  ctx.closePath();
  ctx.fill();

  // 城南文峰古塔（五级细剪影）
  const tx = 186;
  ctx.fillStyle = 'rgba(92, 70, 48, 0.20)';
  for (let lv = 0; lv < 5; lv++) {
    const ly = baseY - 33 - lv * 10.5;
    const halfBody = 7.5 - lv * 1.1;
    const halfEave = halfBody + 4.4 - lv * 0.4;
    ctx.fillRect(tx - halfBody, ly - 8, halfBody * 2, 8);
    ctx.beginPath();
    ctx.moveTo(tx - halfEave, ly - 7);
    ctx.quadraticCurveTo(tx, ly - 13, tx + halfEave, ly - 7);
    ctx.closePath();
    ctx.fill();
  }
  // 塔刹
  ctx.strokeStyle = 'rgba(92, 70, 48, 0.26)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(tx, baseY - 84);
  ctx.lineTo(tx, baseY - 94);
  ctx.stroke();

  // ---- 层 C：中段古沭水石拱桥、水乡垂柳、轻舟与古典水波 ----
  // 淡青水带（两侧柔和淡出，不留硬矩形边缘）
  const waterGrad = ctx.createLinearGradient(215, 0, 565, 0);
  waterGrad.addColorStop(0, 'rgba(68, 108, 126, 0)');
  waterGrad.addColorStop(0.16, 'rgba(68, 108, 126, 0.11)');
  waterGrad.addColorStop(0.84, 'rgba(68, 108, 126, 0.10)');
  waterGrad.addColorStop(1, 'rgba(68, 108, 126, 0)');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(215, baseY - 14, 350, 14);

  // 单孔石拱古桥（迎恩桥 / 东兴桥意象）
  const bx = 342;
  ctx.fillStyle = 'rgba(92, 72, 52, 0.20)';
  ctx.beginPath();
  ctx.moveTo(bx - 50, baseY - 12);
  ctx.quadraticCurveTo(bx, baseY - 39, bx + 50, baseY - 12);
  ctx.lineTo(bx + 42, baseY - 12);
  ctx.arc(bx, baseY - 11, 18, 0, Math.PI, true);
  ctx.lineTo(bx - 50, baseY - 12);
  ctx.closePath();
  ctx.fill();
  // 桥顶护栏细影与水中拱影
  ctx.strokeStyle = 'rgba(92, 72, 52, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(bx - 36, baseY - 21);
  ctx.quadraticCurveTo(bx, baseY - 39, bx + 36, baseY - 21);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(68, 108, 126, 0.18)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(bx, baseY - 11, 16, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.stroke();

  // 桥畔一株水墨老柳（曲干 + 拱垂舒枝 + 淡墨柳叶晕点，杜绝三角硬线）
  ctx.strokeStyle = 'rgba(84, 92, 70, 0.24)';
  ctx.lineWidth = 2.0;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(266, baseY - 11);
  ctx.bezierCurveTo(268, baseY - 26, 278, baseY - 36, 284, baseY - 48);
  ctx.stroke();
  // 左右伸展主枝
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(278, baseY - 38);
  ctx.quadraticCurveTo(266, baseY - 48, 254, baseY - 45);
  ctx.moveTo(283, baseY - 46);
  ctx.quadraticCurveTo(295, baseY - 54, 305, baseY - 47);
  ctx.stroke();
  // 淡墨柳冠云团（水墨点染）
  ctx.fillStyle = 'rgba(84, 102, 76, 0.10)';
  [
    [262, baseY - 46, 11],
    [276, baseY - 52, 13],
    [293, baseY - 49, 12],
    [284, baseY - 43, 10],
  ].forEach(([lx, ly, lr]) => {
    ctx.beginPath();
    ctx.arc(lx, ly, lr, 0, Math.PI * 2);
    ctx.fill();
  });
  // 随风微拂的柔垂柳丝（平行弧垂，不再汇聚一点成伞状）
  ctx.strokeStyle = 'rgba(84, 100, 74, 0.17)';
  ctx.lineWidth = 0.75;
  [
    [256, baseY - 44, 253, baseY - 22],
    [265, baseY - 47, 263, baseY - 19],
    [275, baseY - 50, 274, baseY - 24],
    [286, baseY - 49, 287, baseY - 20],
    [296, baseY - 48, 299, baseY - 23],
    [304, baseY - 46, 307, baseY - 26],
  ].forEach(([sx, sy, ex, ey]) => {
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo((sx + ex) / 2 + 2.2, (sy + ey) / 2, ex, ey);
    ctx.stroke();
  });

  // 沭水一叶孤舟（淡赭墨微影）
  ctx.fillStyle = 'rgba(98, 74, 50, 0.25)';
  ctx.beginPath();
  ctx.moveTo(436, baseY - 11);
  ctx.quadraticCurveTo(454, baseY - 6, 475, baseY - 11);
  ctx.quadraticCurveTo(454, baseY - 9.5, 436, baseY - 11);
  ctx.closePath();
  ctx.fill();
  // 乌篷船蓬
  ctx.beginPath();
  ctx.arc(454, baseY - 11, 5.8, Math.PI, 0);
  ctx.fill();

  // 古典水波细纹（水北为阳）
  ctx.strokeStyle = 'rgba(68, 108, 126, 0.22)';
  ctx.lineWidth = 0.85;
  [
    [248, baseY - 6, 310],
    [340, baseY - 4, 412],
    [426, baseY - 7, 505],
    [495, baseY - 4, 558],
    [292, baseY - 11, 326],
  ].forEach(([sx, sy, ex]) => {
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo((sx + ex) / 2, sy - 2.0, ex, sy);
    ctx.stroke();
  });

  // ---- 层 D：右侧花木田畴与远树（呼应「花木之乡」与苏北田园）----
  ctx.fillStyle = 'rgba(84, 100, 74, 0.135)';
  [
    [556, baseY - 14, 15],
    [575, baseY - 20, 19],
    [598, baseY - 15, 14],
    [624, baseY - 22, 17],
    [645, baseY - 13, 13],
  ].forEach(([cx, cy, r]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, 0);
    ctx.fill();
  });
  // 右缘细枝花意（极克制梅/盆景枝条探入右下角）
  ctx.strokeStyle = 'rgba(116, 86, 58, 0.21)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(rightX, baseY - 34);
  ctx.quadraticCurveTo(rightX - 24, baseY - 48, rightX - 52, baseY - 44);
  ctx.moveTo(rightX - 22, baseY - 43);
  ctx.quadraticCurveTo(rightX - 34, baseY - 58, rightX - 44, baseY - 64);
  ctx.stroke();
  // 三五点极淡朱砂花蕊（呼应花木颜集与腊梅）
  ctx.fillStyle = 'rgba(152, 36, 24, 0.25)';
  [
    [rightX - 48, baseY - 46],
    [rightX - 38, baseY - 61],
    [rightX - 28, baseY - 49],
    [rightX - 44, baseY - 65],
    [rightX - 18, baseY - 41],
  ].forEach(([fx, fy]) => {
    ctx.beginPath();
    ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // 底部宣纸色极轻羽化收脚，使整幅水墨长卷自然氤氲融入纸面
  const fadeFoot = ctx.createLinearGradient(0, baseY - 10, 0, baseY);
  fadeFoot.addColorStop(0, 'rgba(239, 224, 196, 0)');
  fadeFoot.addColorStop(1, 'rgba(239, 224, 196, 0.55)');
  ctx.fillStyle = fadeFoot;
  ctx.fillRect(leftX, baseY - 10, rightX - leftX, 10);

  ctx.restore();
}

/** 格式化经纬度为古典地望度分标尺（自动适配 N/S 与 E/W，如 34°07′N · 118°47′E 或 40°43′N · 74°00′W） */
export function formatAncientCoordLabel(center: [number, number]): string {
  const [lng, lat] = center;
  const toDm = (v: number, posHem: string, negHem: string) => {
    const hem = v >= 0 ? posHem : negHem;
    const abs = Math.abs(v);
    let d = Math.floor(abs);
    let m = Math.round((abs - d) * 60);
    if (m === 60) {
      d += 1;
      m = 0;
    }
    return `${d}°${String(m).padStart(2, '0')}′${hem}`;
  };
  return `${toDm(lat, 'N', 'S')} · ${toDm(lng, 'E', 'W')}`;
}
