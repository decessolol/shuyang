import { posterDetail } from '../data/hometownDetails';
import { motifs } from './art';
import { type Card, type Style, POSTER_COPY, towns, short } from './identity';
import { readings } from '../data/hometownReading';
import { drawAgedXuanPaper } from '../utils/posterDecorRenderer';
import { CANONICAL_SEAL_TRADITIONAL } from '../data/canonicalFacts';
import { drawHanWhiteSeal } from '../utils/hanSealRenderer';
import {
  drawLocalShuyang3dMap,
  drawRemoteScale3dMap,
  resolveRemoteMapScale,
} from '../utils/poster3dMapRenderer';
// 多街道旧称只取全县镇街参考点的均值用于县级示意，不指向任何一个街道。
const countyCenter: [number, number] = towns.reduce<[number, number]>(
  (a, t) => [a[0] + t.center[0] / towns.length, a[1] + t.center[1] / towns.length],
  [0, 0],
);
type C = CanvasRenderingContext2D;
export type Crop = { zoom: number; x: number; y: number; light: number; sepia: boolean };
export const initial: Crop = { zoom: 1, x: 50, y: 50, light: 100, sepia: false };
export type Sheet = {
  card: Card;
  style: Style;
  picture?: HTMLImageElement;
  crop: Crop;
  signature: string;
  note: string;
  year: string;
  complete: boolean;
};
let paper: HTMLCanvasElement;
function backdrop(c: C) {
  paper ??= document.createElement('canvas');
  if (paper.width !== 1440) {
    paper.width = 1440;
    paper.height = 1920;
    const p = paper.getContext('2d')!;
    p.scale(2, 2);
    drawAgedXuanPaper(p, 720, 960);
  }
  c.drawImage(paper, 0, 0, 720, 960);
}
function framed(c: C, img: HTMLImageElement, crop: Crop) {
  const scale = Math.max(640 / img.naturalWidth, 480 / img.naturalHeight) * crop.zoom;
  const w = 640 / scale,
    h = 480 / scale;
  c.filter = 'brightness(' + crop.light + '%) sepia(' + (crop.sepia ? 85 : 0) + '%)';
  c.drawImage(
    img,
    ((img.naturalWidth - w) * crop.x) / 100,
    ((img.naturalHeight - h) * crop.y) / 100,
    w,
    h,
    40,
    162,
    640,
    480,
  );
  c.filter = 'none';
}
// 等候外部画稿时用每镇独立的木刻风物图。全部在本地绘制，不引用第三方图源。
function plate(c: C, code: string) {
  const [, hue, path] = motifs[code];
  let seed = Array.from(code).reduce((a, k) => a * 31 + k.charCodeAt(0), 9) >>> 0;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const dark = '#' + hue;
  c.save();
  c.translate(40, 162);
  function dot(x: number, y: number, r: number, color: string, ry = r) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, r, ry, 0, 0, Math.PI * 2);
    c.fill();
  }
  function shade(d: string, color: string) {
    c.fillStyle = color;
    c.fill(new Path2D(d));
  }
  const bg = c.createLinearGradient(0, 0, 0, 480);
  bg.addColorStop(0, dark + '61');
  bg.addColorStop(0.36, '#f7e4bc');
  bg.addColorStop(1, '#ead39f');
  c.fillStyle = bg;
  c.fillRect(0, 0, 640, 480);
  dot(100 + rnd() * 440, 88, 45, '#be512ddb');
  for (let i = 0; i < 85; i++) {
    dot(rnd() * 640, rnd() * 180, 10 + rnd() * 160, '#fff9dc40', rnd() * 3);
  }
  const water = /nanhu|shizi|zhangji|liheng|qingyihu|huachong|gaoxu|wuji|qianji/.test(code);
  if (/hanshan|tongyang|wuji/.test(code))
    shade('M-4 230L90 155L118 165L190 98L226 116L245 101L312 170L420 140L650 235Z', '#486c6bae');
  for (let n = 0; n < 4; n++) {
    const y = 195 + n * 18,
      color = ['#69807469', '#70837399', '#506655aa', '#384e43'][n];
    for (let i = 0; i < 180; i++) {
      const x = rnd() * 640,
        h = 6 + rnd() * 22;
      dot(x, y - h, 6 + rnd() * 14, color, h * 1.35);
    }
  }
  for (let i = 0; i < 20; i++) {
    const x = rnd() * 660 - 20,
      y = 230 + rnd() * 38,
      s = 17 + 21 * rnd();
    c.save();
    c.translate(x, y);
    c.scale(s / 40, s / 40);
    shade('M-39 -24H36V2H-39Z', '#efd6a1');
    shade('M-50 -22L-32 -43H28L48 -22Z', '#49493b');
    c.fillStyle = '#64452c';
    c.fillRect(-9, -16, 11, 16);
    c.fillRect(11, -15, 12, 9);
    c.restore();
  }
  shade('M0 264H640V480H0Z', water ? '#749999' : '#a29a54');
  for (let i = 0; i < 130; i++)
    dot(rnd() * 640, 267 + rnd() * 218, rnd() * 78, i % 2 ? '#edd49391' : '#ffffdf54', rnd() * 2);
  if (!water) for (let i = -7; i <= 7; i++) shade('M320 264 L' + (i * 93 + 320) + ' 480h18Z', '#efc471');
  if (code === 'shizi') {
    c.fillStyle = '#dccab0';
    c.fillRect(6, 214, 628, 20);
    c.fillRect(6, 190, 628, 5);
    for (let i = 0; i < 26; i++) {
      c.fillRect(6 + i * 24.8, 192, 8, 100);
      c.fillStyle = '#375059';
      c.fillRect(6 + i * 24.8, 235, 8, 55);
      c.fillStyle = '#dccab0';
    }
  }
  if (code === 'gengxu')
    for (let j = 0; j < 4; j++) {
      c.save();
      c.translate(j * 165, 241);
      shade('M0 42V-13L82 -70L165 -13V42Z', '#f8ffe68c');
      c.strokeStyle = '#37594d';
      c.lineWidth = 3;
      c.stroke(new Path2D('M0 42V-13L82 -70L165 -13V42M0 -13H165M82 -70V42'));
      c.restore();
    }
  // 前景芦苇、禾穗和花枝
  for (let k = 0; k < 150; k++) {
    const x = rnd() * 640,
      y = 514,
      h = (0.16 + Math.pow(Math.abs(x - 320) / 320, 2)) * rnd() * 260 + 57;
    c.strokeStyle = k % 3 === 0 ? '#3e523d' : '#5d653d';
    c.lineWidth = 1.8;
    const dx = rnd() * 74 - 37;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x, y - h * 0.8, x + dx, y - h);
    c.stroke();
    dot(x + dx, y - h, 3.4, k % 2 ? '#eed191' : dark, water ? 14 : 7);
    for (let j = 0; j < 3; j++) {
      const yy = y - h * 0.66 + j * 22;
      shade('M' + (x + dx * 0.32) + ' ' + yy + 'q-25 -18 -38 -15q21 18 38 15', k % 2 ? '#384933' : '#556738');
    }
  }
  c.translate(320, 228);
  dot(0, 0, 119, '#f8eac9ee');
  dot(0, 0, 112, dark);
  dot(0, 0, 109, '#f8eac9');
  c.scale(1.62, 1.62);
  c.translate(-50, -50);
  c.fillStyle = dark;
  c.fill(new Path2D(path), 'evenodd');
  c.restore();
}
export function render(canvas: HTMLCanvasElement, s: Sheet, hd = false) {
  const scale = hd ? 2 : 1;
  canvas.width = 720 * scale;
  canvas.height = 960 * scale;
  const c = canvas.getContext('2d')!;
  c.scale(scale, scale);
  backdrop(c);
  const { card: a, style, picture } = s;
  const copy = POSTER_COPY[a.mode],
    id = a.town?.id,
    article = id ? readings[id] : undefined;
  const code = article?.townCode;
  const ink = '#33291e',
    red = '#923c29';
  function text(
    label: string,
    x: number,
    y: number,
    size: number,
    color = ink,
    max = 630,
    align: CanvasTextAlign = 'center',
    weight = 500,
  ) {
    c.save();
    c.fillStyle = color;
    c.textAlign = align;
    c.textBaseline = 'middle';
    do {
      c.font = weight + ' ' + size + 'px "Noto Serif SC","Songti SC","SimSun",serif';
      size--;
    } while (c.measureText(label).width > max && size >= 17);
    c.fillText(label, x, y, max);
    c.restore();
  }
  c.strokeStyle = '#99592e77';
  c.lineWidth = 1.3;
  c.strokeRect(21, 21, 678, 918);
  text('江 苏   ·   沭 阳', 360, 56, 21, red);
  text(a.name, 360, 112, 66, ink, 470, 'center', 700);
  drawHanWhiteSeal(c, 617, 95, CANONICAL_SEAL_TRADITIONAL[copy.stamp], { sealSize: 77 });
  const art = style === '故乡长卷',
    photo = style === '岁月乡愁';
  c.save();
  c.beginPath();
  c.rect(40, 162, 640, 480);
  c.clip();
  // 十字只取近岸，避免把风物画两端误读成实测闸孔总数。个人照片仍遵循用户裁切。
  const view = code === 'shizi' ? { ...initial, zoom: 1.4, x: 10, y: 74 } : initial;
  if (picture && (art || photo)) framed(c, picture, art ? view : s.crop);
  else if (art && code) plate(c, code);
  else if (photo) {
    c.fillStyle = '#e5d5b8';
    c.fillRect(40, 162, 640, 480);
    text('选一张记忆里的照片', 360, 395, 32);
  } else if (a.from) {
    const f = a.from,
      fromCoord: [number, number] = [f.lng, f.lat];
    const scale = resolveRemoteMapScale({
      fromCoord,
      fromProvince: f.province,
      fromRegion: f.region,
      isOverseas: !f.province && f.region !== '中国港澳台地区',
      distanceKm: a.km,
    });
    drawRemoteScale3dMap(c, {
      scale,
      fromCoord,
      toCoord: a.town?.center ?? countyCenter,
      fromLabel: f.name,
      toLabel: a.town ? '沭阳 · ' + short(a.town.name) : '沭阳县域',
      distanceText: '',
      accent: red,
      textColor: ink,
      boxX: 45,
      boxY: 184,
      boxW: 630,
      boxH: 385,
    });
    if (a.distance) text(a.distance, 360, 601, 27, red);
  } else drawLocalShuyang3dMap(c, id ?? '', 60, 200, 600, 386, red, [], a.localHere?.id);
  c.restore();
  c.strokeStyle = '#96542865';
  c.strokeRect(40, 162, 640, 480);
  const legend = photo
    ? (s.year.length === 4 ? s.year + ' 年 · ' : '') + '我的照片'
    : art && code
      ? picture
        ? code === 'shizi'
          ? '沭阳闸局部 · 艺术创作'
          : '风物画 · 艺术创作'
        : '风物印记 · 艺术创作'
      : a.localHere
        ? '朱色为家乡 · 青色为所在地'
        : a.from
          ? '两地示意 · 地名参考点'
          : '沭阳县域 · 现行区划';
  const caption = [legend, style !== '山河籍贯' && a.distance].filter(Boolean).join('  ·  ');
  text(caption, 360, 670, 20, '#74583d');
  text(a.line, 360, 727, 40, ink, 632, 'center', 700);
  text(s.note || a.relation || (code ? motifs[code][0] : copy.subtitle), 360, 783, 27, '#58432d');
  // 旧乡、村庄与现属镇街范围不同，优先交代用户所选的旧地名。
  let detail = code ? posterDetail(code) : '';
  if (a.relation) {
    detail = s.note ? a.relation : '';
    if (!s.note && a.old) {
      const history = a.old.kind === 'split'
        ? a.old.name + '原辖区涉及今' + a.old.successors.length + '个街道'
        : a.old.note;
      detail = a.old.year + ' 年 · ' + history;
    }
  }
  if (detail) text(detail, 360, 831, 27, red);
  c.fillStyle = '#96542865';
  c.fillRect(54, 865, 612, 1);
  if (code) {
    c.save();
    c.translate(52, 884);
    c.scale(0.35, 0.35);
    c.fillStyle = '#' + motifs[code][1];
    c.fill(new Path2D(motifs[code][2]), 'evenodd');
    c.restore();
  }
  text(s.complete ? '沭阳通 · 足迹三十镇街' : '沭阳风物长卷', 99, 901, 20, red, 220, 'left');
  text(s.signature, 664, 899, 27, ink, 334, 'right');
}
