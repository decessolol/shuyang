/**
 * 集齐 8/8 枚古沭八景印章后解锁的「沭阳八景专属典藏海报」渲染器（1080×2160 竖屏长卷）。
 * 供「古沭八景折子」与「镇街寻根海报」共用，一键导出高清 PNG 留念分享。
 */
import { SHUYANG_BAJING, type ShuyangBajingItem } from '../data/bajingData';
import { drawHanWhiteSeal } from './hanSealRenderer';
import { drawAgedXuanPaper } from './posterDecorRenderer';

function loadImageAsync(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawClassicBajingSeal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  text4: string,
  stamped: boolean,
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, size, size, Math.max(4, Math.round(size * 0.1)));
  ctx.fillStyle = stamped ? '#9c2c1c' : '#f4eee2';
  ctx.fill();
  ctx.lineWidth = Math.max(1.2, size * 0.03);
  ctx.strokeStyle = stamped ? '#7d2013' : '#beb29e';
  ctx.stroke();

  if (stamped) {
    drawRoundedRect(ctx, x + 3, y + 3, size - 6, size - 6, 3);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(248, 226, 206, 0.72)';
    ctx.stroke();
  }

  ctx.fillStyle = stamped ? '#fcf6ec' : '#afa391';
  ctx.font = `700 ${Math.round(size * 0.34)}px "Noto Serif SC", "STSong", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const pts: Array<[number, number]> = [
    [x + size * 0.69, y + size * 0.3],
    [x + size * 0.69, y + size * 0.71],
    [x + size * 0.31, y + size * 0.3],
    [x + size * 0.31, y + size * 0.71],
  ];
  const chars = Array.from(text4).slice(0, 4);
  chars.forEach((ch, idx) => {
    const [cx, cy] = pts[idx];
    ctx.fillText(ch, cx, cy);
  });
  ctx.restore();
}

/**
 * 渲染「沭阳八景专属典藏海报」（仅集齐全部 8 印后解锁调用）：
 * 涵盖全部 8 张宋元青绿水墨原画 2×4 全览折页 + 8 枚朱砂满印 + 汉印「沭水归心」+ 典藏日期落款。
 */
export async function renderExclusiveBajingPosterDataUrl(
  hometownLabel?: string,
): Promise<string | null> {
  const W = 1080;
  const H = 2160;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // 1. 宣纸底纹 + 宋版书双线框 + 四角回纹
  drawAgedXuanPaper(ctx, W, H, 'bajing-exclusive-scroll');
  ctx.strokeStyle = '#d4c6af';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, W - 56, H - 56);
  ctx.strokeStyle = '#bfa989';
  ctx.strokeRect(36, 36, W - 72, H - 72);

  ctx.strokeStyle = '#9c2c1c';
  ctx.lineWidth = 3;
  const corners: Array<[number, number, number, number]> = [
    [46, 46, 1, 1],
    [W - 46, 46, -1, 1],
    [46, H - 46, 1, -1],
    [W - 46, H - 46, -1, -1],
  ];
  corners.forEach(([sx, sy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + dx * 30, sy);
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx, sy + dy * 30);
    ctx.stroke();
  });

  // 2. 顶部典藏题头 + 汉印「沭水歸心」
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8a6834';
  ctx.font = '600 21px "Noto Sans SC", sans-serif';
  ctx.fillText('SHUYANG EIGHT SCENIC VIEWS · 八印圆满典藏专属海报', W / 2, 92);

  ctx.fillStyle = '#1f1b16';
  ctx.font = '700 58px "Noto Serif SC", "STSong", serif';
  ctx.fillText('古 沭 八 景 全 图', W / 2, 160);

  ctx.fillStyle = '#60564a';
  ctx.font = '400 22px "Noto Sans SC", sans-serif';
  const subText = hometownLabel
    ? `清代《沭阳县志》八景全览 · ${hometownLabel}寻根典藏版`
    : '清代《沭阳县志》八景全览 · 完整听遍八景与所属镇街讲解解锁';
  ctx.fillText(subText, W / 2, 212);

  drawHanWhiteSeal(ctx, W - 120, 146, '沭水歸心');

  ctx.strokeStyle = '#cbb99d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(86, 246);
  ctx.lineTo(W - 86, 246);
  ctx.stroke();

  // 3. 并行加载全部 8 张宋元青绿水墨原画，绘 2 列 × 4 行典藏折页画幅
  const loadedImages = await Promise.all(
    SHUYANG_BAJING.map((item) => loadImageAsync(item.imageUrl).catch(() => null)),
  );

  const gridLeft = 64;
  const colGap = 24;
  const rowGap = 22;
  const cardW = (W - gridLeft * 2 - colGap) / 2; // 464px
  const imgH = 262;
  const cardH = imgH + 106; // 368px
  const gridTop = 272;

  SHUYANG_BAJING.forEach((item: ShuyangBajingItem, idx: number) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x0 = gridLeft + col * (cardW + colGap);
    const y0 = gridTop + row * (cardH + rowGap);

    drawRoundedRect(ctx, x0, y0, cardW, cardH, 12);
    ctx.fillStyle = '#fcf9f2';
    ctx.fill();
    ctx.strokeStyle = '#cfc0a5';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    const img = loadedImages[idx];
    const pad = 10;
    const tw = cardW - pad * 2;
    const th = imgH - pad;
    if (img) {
      ctx.save();
      drawRoundedRect(ctx, x0 + pad, y0 + pad, tw, th, 6);
      ctx.clip();
      const scale = Math.max(tw / img.width, th / img.height);
      const sw = tw / scale;
      const sh = th / scale;
      const sx = (img.width - sw) / 2;
      const sy = (img.height - sh) / 2;
      ctx.drawImage(img, sx, sy, sw, sh, x0 + pad, y0 + pad, tw, th);
      ctx.restore();
      ctx.strokeStyle = '#c5b79f';
      ctx.lineWidth = 1;
      ctx.strokeRect(x0 + pad, y0 + pad, tw, th);
    }

    // 景名 + 所属镇街 + 诗句 + 朱文方印
    const ty = y0 + imgH + 30;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1f1b16';
    ctx.font = '700 26px "Noto Serif SC", "STSong", serif';
    ctx.fillText(item.name, x0 + 16, ty);

    ctx.fillStyle = '#8a6636';
    ctx.font = '500 15px "Noto Sans SC", sans-serif';
    ctx.fillText(`· ${item.townshipName}`, x0 + 132, ty - 1);

    ctx.fillStyle = '#8c2d19';
    ctx.font = '500 16px "Noto Serif SC", "STSong", serif';
    const shortPoem = item.poem.split('；')[0];
    ctx.fillText(`「${shortPoem}」`, x0 + 16, ty + 30, cardW - 84);

    ctx.fillStyle = '#6b6054';
    ctx.font = '400 14px "Noto Sans SC", sans-serif';
    ctx.fillText(item.modernLocation, x0 + 16, ty + 56, cardW - 84);

    drawClassicBajingSeal(ctx, x0 + cardW - 68, ty - 14, 52, item.sealText, true);
  });

  // 4. 底部八印圆满典藏认证栏
  const footBoxY = gridTop + 4 * (cardH + rowGap) + 12; // ~1844
  const footBoxH = 212;
  drawRoundedRect(ctx, 64, footBoxY, W - 128, footBoxH, 14);
  ctx.fillStyle = '#f4ede0';
  ctx.fill();
  ctx.strokeStyle = '#c6b497';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#8c2d19';
  ctx.font = '700 24px "Noto Serif SC", "STSong", serif';
  ctx.fillText('古沭八景 · 八印圆满典藏认证', 92, footBoxY + 42);

  const today = new Date();
  const dateStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日 集印成卷`;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#6b6054';
  ctx.font = '500 18px "Noto Sans SC", sans-serif';
  ctx.fillText(dateStr, W - 92, footBoxY + 42);

  // 8 枚饱满朱砂实印横排一列
  const sealSize = 68;
  const totalRowW = W - 184;
  const stepX = totalRowW / 8;
  SHUYANG_BAJING.forEach((b, idx) => {
    const cx = 92 + stepX * idx + stepX / 2;
    drawClassicBajingSeal(ctx, cx - sealSize / 2, footBoxY + 72, sealSize, b.sealText, true);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8c2d19';
    ctx.font = '600 15px "Noto Sans SC", sans-serif';
    ctx.fillText(b.name, cx, footBoxY + 164);
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#7c7163';
  ctx.font = '400 19px "Noto Sans SC", sans-serif';
  ctx.fillText('沭阳历史沿革 · 时空舆图   |   古沭八景全图典藏专属海报', W / 2, H - 56);

  return canvas.toDataURL('image/png');
}
