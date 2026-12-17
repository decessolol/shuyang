/**
 * 汉代满白文铸铜官印（缪篆）纯矢量离屏渲染器
 *
 * 契合沭阳两汉东海郡（厚丘 / 建陵 / 阴平）建县渊源：
 * - 印式：两汉满白文（红底白字、无机械边框、笔画顶边自然破边、中间自然留红十字）
 * - 字体：9 字正体汉代缪篆纯矢量路径（沭、陽、之、印、水、歸、心、問、俗），全端 100% 一致、零字体回退
 * - 印色：传统朱砂 #982418，主画布 multiply 正片叠底自然透纸
 * - 肌理：离屏 destination-out 蚀刻铸铜自然残边 + 蜿蜒石裂细纹 + 宣纸纤维细丝 + 印泥沙眼
 */

export const HAN_SEAL_COLOR = '#982418';

/** 归一化 0..100 坐标折线列表（每条子数组为连续笔画点序列） */
type GlyphPolylines = Array<Array<[number, number]>>;

/**
 * 9 个正体繁体汉印缪篆字形（按《汉印分韵》《说文解字》满白文方折结体精绘）
 * 坐标系：0..100 × 0..100，外缘撑满 5..95，笔画横平竖直、粗壮密实、红细白粗
 */
const MUZHUAN_GLYPHS: Record<string, GlyphPolylines> = {
  // 【沭】左「水」竖曲流纹 + 右「朮」厚重方折对称垂弧
  沭: [
    // 左「水」中竖贯通
    [[21, 5], [21, 95]],
    // 左「水」外侧上下折流
    [[6, 8], [6, 38], [14, 43]],
    [[6, 92], [6, 62], [14, 57]],
    // 左「水」内侧上下折流
    [[35, 8], [35, 38], [28, 43]],
    [[35, 92], [35, 62], [28, 57]],
    // 右「朮」中竖贯通
    [[71, 5], [71, 95]],
    // 右「朮」右上厚短点
    [[82, 11], [94, 11]],
    // 右「朮」主横与左右方折双垂臂
    [[47, 30], [94, 30]],
    [[50, 30], [50, 92]],
    [[92, 30], [92, 92]],
    // 中腰横撑填密留红
    [[50, 61], [92, 61]],
  ],

  // 【陽】左「阜」(三阶山崖) + 右「昜」(上日、中一、下勿)，满格紧实
  陽: [
    // 左「阜」右侧贯通直竖
    [[33, 5], [33, 95]],
    // 左「阜」三层方折山阶
    [[33, 8], [7, 8], [7, 29], [28, 29]],
    [[33, 40], [7, 40], [7, 60], [28, 60]],
    [[33, 71], [7, 71], [7, 92], [28, 92]],
    // 右上「日」
    [[48, 8], [93, 8], [93, 38], [48, 38], [48, 8]],
    [[51, 23], [90, 23]],
    // 右中通长「一」
    [[47, 51], [94, 51]],
    // 右下「勿」（汉印平直方折化）
    [[49, 64], [93, 64], [93, 93], [83, 93]],
    [[55, 64], [55, 84], [48, 93]],
    [[74, 64], [74, 85], [67, 93]],
  ],

  // 【之】经典汉印满白文「之」：粗壮平直「屮」上承、厚横托底，留红极窄
  之: [
    // 上部三出「屮」（顶满格、横向拉宽）
    [[8, 9], [8, 54], [92, 54], [92, 9]],
    // 中竖贯通顶天立地
    [[50, 7], [50, 91]],
    // 顶帽增厚满格（汉印之字经典厚头）
    [[32, 11], [68, 11]],
    // 中腰与底部双层承重（使留红与他字疏密一致）
    [[26, 33], [74, 33]],
    [[7, 91], [93, 91]],
  ],

  // 【印】正宗汉官印「印」：左「爪」厚三垂 + 右「卩」方折跪符，紧凑充盈
  印: [
    // 左「爪」上横折下三直竖（横平竖直、紧密并立）
    [[47, 8], [7, 8], [7, 93]],
    [[27, 8], [27, 84]],
    [[46, 8], [46, 93]],
    // 右「卩」贯通直竖 + 宽厚右方耳
    [[63, 8], [63, 94]],
    [[63, 8], [93, 8], [93, 64], [63, 64]],
    // 右耳内补一短横实笔（汉印官印「印」常见饱满折笔）
    [[63, 36], [93, 36]],
  ],

  // 【水】独体汉印缪篆：粗中柱 + 左右紧密双层折流（上沿提至 y=5 紧承上字）
  水: [
    // 中竖贯通
    [[50, 5], [50, 95]],
    // 左侧上折流
    [[8, 6], [8, 38], [34, 45]],
    [[28, 6], [28, 28]],
    // 左侧下折流
    [[8, 93], [8, 62], [34, 55]],
    [[28, 93], [28, 72]],
    // 右侧上折流
    [[92, 6], [92, 38], [66, 45]],
    [[72, 6], [72, 28]],
    // 右侧下折流
    [[92, 93], [92, 62], [66, 55]],
    [[72, 93], [72, 72]],
  ],

  // 【歸】正体繁体：左上「𠂤」+ 左下「止」+ 右「帚」(彐+冖+巾)，外撑 6..94
  歸: [
    // 左上「𠂤」
    [[7, 7], [7, 52]],
    [[7, 8], [39, 8], [39, 27], [7, 27]],
    [[7, 36], [39, 36], [39, 52], [7, 52]],
    // 左下「止」
    [[6, 93], [43, 93]],
    [[25, 62], [25, 93]],
    [[9, 71], [9, 93]],
    [[25, 74], [41, 74]],
    // 右上「彐」
    [[54, 8], [93, 8], [93, 37], [54, 37]],
    [[56, 23], [93, 23]],
    // 右中「冖」
    [[51, 55], [51, 47], [94, 47], [94, 55]],
    // 右下「巾」
    [[73, 47], [73, 94]],
    [[55, 92], [55, 62], [91, 62], [91, 92]],
  ],

  // 【心】正统满白文篆书「心」：整体上提至 y=6..92，消除与「歸」的上下大缝
  心: [
    // 左侧垂臂（上提齐顶）
    [[9, 9], [9, 86]],
    // 中下部宽厚卧底槽（左立臂上提，紧凑充盈）
    [[29, 14], [29, 91], [90, 91], [90, 56]],
    // 中央厚实心点折笔
    [[52, 6], [52, 62], [71, 62]],
    // 右上厚翼（上提齐顶）
    [[73, 8], [91, 8], [91, 38]],
  ],

  // 【問】正体繁体：双扇「門」中缝通透、门格红眼清晰 + 下方方正「口」一眼可辨
  問: [
    // 左门扉（x=7..39，与右门留出清晰中缝）
    [[7, 6], [7, 94]],
    [[7, 7], [39, 7], [39, 44], [7, 44]],
    [[11, 26], [36, 26]],
    // 右门扉（x=61..93，左右对称清晰）
    [[93, 6], [93, 94]],
    [[61, 7], [93, 7], [93, 44], [61, 44], [61, 7]],
    [[64, 26], [89, 26]],
    // 中下「口」（与左右门腿保留清晰红缝）
    [[29, 59], [71, 59], [71, 92], [29, 92], [29, 59]],
  ],

  // 【俗】左「亻」厚直立 + 右「谷」(双八盖顶 + 下口)，紧实方正
  俗: [
    // 左「亻」方折肩与直竖
    [[31, 8], [8, 24], [8, 52]],
    [[23, 18], [23, 93]],
    // 右上双「八」分展
    [[44, 30], [44, 9], [62, 9]],
    [[93, 30], [93, 9], [75, 9]],
    // 右中「人」盖顶
    [[40, 52], [40, 39], [93, 39], [93, 52]],
    [[67, 19], [67, 39]],
    // 右下满格「口」
    [[44, 60], [91, 60], [91, 92], [44, 92], [44, 60]],
  ],
};

/** 确定性伪随机数（同印文每次导出纹路 100% 稳定一致） */
function makeSealRng(seedText: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedText.length; i++) {
    h ^= seedText.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  let state = (h || 0x9e3779b9) >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

/**
 * 模拟篆刻刻刀（冲刀/切刀）实心多边形笔画渲染：
 * 1. 中轴仅加极轻微手抖（±0.20px），保持横平竖直、刚正不扭曲；
 * 2. 笔画左右两侧独立叠加切刀吃石造成的微小起伏（±0.52px），形成金石刀味毛边；
 * 3. 起笔与收笔不采用平头或圆头，而是按斜刃篆刻刀入石/挑出轨迹构造非对称微斜切刀口；
 * 4. 折笔拐角自动拼接外侧顿挫刀锋，避免机械圆管或尖刺。
 */
function fillCarvedStrokeSegment(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  halfW: number,
  startConnected: boolean,
  endConnected: boolean,
  rng: () => number,
) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len < 0.2) return;

  const tx = dx / len;
  const ty = dy / len;
  // 法向量（指向笔画左侧）
  const nx = -ty;
  const ny = tx;

  // 采样步长约 2.6px，既有极微中轴手抖又有细腻双侧刀切起伏
  const steps = Math.max(3, Math.round(len / 2.6));
  const leftEdge: Array<[number, number]> = [];
  const rightEdge: Array<[number, number]> = [];

  // 极轻微低频手抖相位（同一笔画中轴平滑起伏 <= 0.20px，不破坏横平竖直）
  const phase = rng() * Math.PI * 2;
  const handAmp = 0.14 + rng() * 0.10;
  let driftL = 0;
  let driftR = 0;

  // 起止端轻微回缩，留出空间给自然斜刃刀口（连接处略微外延以无缝咬合拐角）
  const startExtend = startConnected ? halfW * 0.72 : 0;
  const endExtend = endConnected ? halfW * 0.72 : 0;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const distAlong = -startExtend + (len + startExtend + endExtend) * t;
    // 中轴极微手抖（两端收敛为 0，中段略有极轻微行刀呼吸感）
    const env = Math.sin(t * Math.PI);
    const centerJitter = Math.sin(t * Math.PI * (1.2 + rng() * 0.4) + phase) * handAmp * env;

    // 笔画两侧独立切刀起伏（一阶平滑游走 + 细微石屑崩口）
    driftL = driftL * 0.55 + (rng() - 0.5) * 0.78;
    driftR = driftR * 0.55 + (rng() - 0.5) * 0.78;
    const edgeNoiseL = Math.max(-0.56, Math.min(0.56, driftL + (rng() - 0.5) * 0.28));
    const edgeNoiseR = Math.max(-0.56, Math.min(0.56, driftR + (rng() - 0.5) * 0.28));

    // 自由端（起/收刀前缘）微微蓄势或略收 6%
    const endTaper =
      (!startConnected && i === 0) || (!endConnected && i === steps)
        ? 0.93
        : 1.0;

    const cx = x0 + tx * distAlong + nx * centerJitter;
    const cy = y0 + ty * distAlong + ny * centerJitter;
    const wL = halfW * endTaper + edgeNoiseL;
    const wR = halfW * endTaper + edgeNoiseR;

    leftEdge.push([cx + nx * wL, cy + ny * wL]);
    rightEdge.push([cx - nx * wR, cy - ny * wR]);
  }

  // 构造模拟篆刻斜刃刻刀的起笔/收笔端头（既非平头也非圆头：非对称斜切 + 微顿小棱）
  const buildChiselCap = (
    pLeft: [number, number],
    pRight: [number, number],
    dirX: number,
    dirY: number,
  ): Array<[number, number]> => {
    const slantSign = rng() < 0.5 ? 1 : -1;
    // 刀锋偏斜探出量：一侧略前探，一侧略后收，中间微顿折出刀尖
    const tipExtA = halfW * (0.28 + rng() * 0.28);
    const tipExtB = halfW * (0.44 + rng() * 0.26);
    const midX = (pLeft[0] + pRight[0]) / 2;
    const midY = (pLeft[1] + pRight[1]) / 2;
    const shoulder1: [number, number] = [
      pLeft[0] * 0.72 + pRight[0] * 0.28 + dirX * (slantSign > 0 ? tipExtB : tipExtA),
      pLeft[1] * 0.72 + pRight[1] * 0.28 + dirY * (slantSign > 0 ? tipExtB : tipExtA),
    ];
    const chiselTip: [number, number] = [
      midX + nx * slantSign * halfW * 0.16 + dirX * (halfW * (0.48 + rng() * 0.22)),
      midY + ny * slantSign * halfW * 0.16 + dirY * (halfW * (0.48 + rng() * 0.22)),
    ];
    const shoulder2: [number, number] = [
      pLeft[0] * 0.28 + pRight[0] * 0.72 + dirX * (slantSign > 0 ? tipExtA : tipExtB),
      pLeft[1] * 0.28 + pRight[1] * 0.72 + dirY * (slantSign > 0 ? tipExtA : tipExtB),
    ];
    return [shoulder1, chiselTip, shoulder2];
  };

  ctx.beginPath();
  ctx.moveTo(leftEdge[0][0], leftEdge[0][1]);
  for (let i = 1; i < leftEdge.length; i++) {
    ctx.lineTo(leftEdge[i][0], leftEdge[i][1]);
  }

  // 收笔端刀口
  if (!endConnected) {
    const capPts = buildChiselCap(
      leftEdge[leftEdge.length - 1],
      rightEdge[rightEdge.length - 1],
      tx,
      ty,
    );
    capPts.forEach(([px, py]) => ctx.lineTo(px, py));
  }

  for (let i = rightEdge.length - 1; i >= 0; i--) {
    ctx.lineTo(rightEdge[i][0], rightEdge[i][1]);
  }

  // 起笔端刀口（顺序从右回到左）
  if (!startConnected) {
    const capPts = buildChiselCap(rightEdge[0], leftEdge[0], -tx, -ty);
    capPts.forEach(([px, py]) => ctx.lineTo(px, py));
  }

  ctx.closePath();
  ctx.fill();
}

/** 将一条折线按篆刻切刀多边形逐段刻出（折角自动咬合，自由端自然斜刃收锋） */
function strokeHandCarvedPolyline(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  ox: number,
  oy: number,
  cellW: number,
  cellH: number,
  strokeWidth: number,
  rng: () => number,
) {
  if (pts.length < 2) return;
  const mapX = (u: number) => ox + (u / 100) * cellW;
  const mapY = (v: number) => oy + (v / 100) * cellH;
  const halfW = strokeWidth / 2;
  const isClosed =
    pts.length >= 4 &&
    Math.abs(pts[0][0] - pts[pts.length - 1][0]) < 1 &&
    Math.abs(pts[0][1] - pts[pts.length - 1][1]) < 1;

  // 仅在顶点加极微手工定位差（<=0.12px），保证整体横平竖直
  const mapped: Array<[number, number]> = pts.map(([u, v]) => [
    mapX(u) + (rng() - 0.5) * 0.22,
    mapY(v) + (rng() - 0.5) * 0.22,
  ]);
  if (isClosed) {
    mapped[mapped.length - 1] = mapped[0];
  }

  for (let i = 1; i < mapped.length; i++) {
    const [x0, y0] = mapped[i - 1];
    const [x1, y1] = mapped[i];
    const startConnected = isClosed || i > 1;
    const endConnected = isClosed || i < mapped.length - 1;
    fillCarvedStrokeSegment(ctx, x0, y0, x1, y1, halfW, startConnected, endConnected, rng);
  }
}

/**
 * 在目标 Canvas 上钤盖一枚两汉满白文铸铜官印（红底白字・缪篆）：
 * - 印色默认传统朱砂 #982418
 * - 读序：右上 → 右下 → 左上 → 左下
 * - 合成模式：multiply（正片叠底），朱泥与宣纸底色自然融合
 */
export function drawHanWhiteSeal(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  traditionalText: string,
  options?: { sealSize?: number; color?: string; angle?: number },
) {
  const seal = options?.sealSize ?? 118;
  const half = seal / 2;
  const color = options?.color ?? HAN_SEAL_COLOR;
  const angle = options?.angle ?? -0.042;
  const pad = 16;
  const dpr = 3; // 3× 超采样离屏精绘，保证破边与石裂细纹极致细腻
  const boxSize = seal + pad * 2;
  const rng = makeSealRng(`han-baiven-v1-${traditionalText}`);

  const off = document.createElement('canvas');
  off.width = boxSize * dpr;
  off.height = boxSize * dpr;
  const sctx = off.getContext('2d');
  if (!sctx) return;

  sctx.scale(dpr, dpr);
  sctx.translate(boxSize / 2, boxSize / 2);

  // ===== 1. 绘制浑厚不规则朱砂印底（参考图式微圆钝自然边缘，无机械边框）=====
  const edgeR = half - 1.5;
  const cornerCut = 4.2;
  const buildOrganicSquare = (r: number, amp: number) => {
    const perimeterPts: Array<[number, number]> = [];
    const pushEdge = (x1: number, y1: number, x2: number, y2: number, steps: number) => {
      for (let i = 0; i < steps; i++) {
        const t = i / steps;
        const bx = x1 + (x2 - x1) * t;
        const by = y1 + (y2 - y1) * t;
        const j = (rng() - 0.5) * amp * 2;
        const k = (rng() - 0.5) * amp * 1.4;
        perimeterPts.push([bx + j, by + k]);
      }
    };
    pushEdge(-r + cornerCut, -r, r - cornerCut, -r, 18);
    pushEdge(r, -r + cornerCut, r, r - cornerCut, 18);
    pushEdge(r - cornerCut, r, -r + cornerCut, r, 18);
    pushEdge(-r, r - cornerCut, -r, -r + cornerCut, 18);

    sctx.beginPath();
    perimeterPts.forEach(([px, py], idx) => {
      if (idx === 0) sctx.moveTo(px, py);
      else sctx.lineTo(px, py);
    });
    sctx.closePath();
  };

  // 印底略带微弱朱砂浓淡梯度，模拟手工按压受力微差
  const inkGrad = sctx.createRadialGradient(-half * 0.2, -half * 0.15, 6, 0, 0, half * 1.35);
  inkGrad.addColorStop(0, color);
  inkGrad.addColorStop(0.72, '#8b1f14');
  inkGrad.addColorStop(1, '#7c1a11');
  buildOrganicSquare(edgeR, 0.72);
  sctx.fillStyle = inkGrad;
  sctx.fill();

  // ===== 2. 满白文缪篆四字（destination-out 实心刻刀多边形掏空，透出真实宣纸底色）=====
  sctx.globalCompositeOperation = 'destination-out';
  sctx.fillStyle = 'rgba(0,0,0,0.98)';

  // 保留更完整浑厚的四周边红（~5.4px），上下行距收紧至 2.6px、左右列距 4.0px，消除上下松散感
  const outerMargin = 5.4;
  const colGap = 4.0;
  const rowGap = 2.6;
  const cellW = (seal - outerMargin * 2 - colGap) / 2;
  const cellH = (seal - outerMargin * 2 - rowGap) / 2;
  const rightX = colGap / 2;
  const leftX = -colGap / 2 - cellW;
  const topY = -rowGap / 2 - cellH;
  const botY = rowGap / 2;

  const slots: Array<[number, number]> = [
    [rightX, topY], // 右上
    [rightX, botY], // 右下
    [leftX, topY], // 左上
    [leftX, botY], // 左下
  ];

  const chars = Array.from(traditionalText).slice(0, 4);
  chars.forEach((ch, idx) => {
    const slot = slots[idx];
    if (!slot) return;
    const glyph = MUZHUAN_GLYPHS[ch];
    if (glyph) {
      // 三枚印章统一刻刀粗细（极窄视觉补偿 0.128~0.136），保证全系笔画粗细一致、繁字不糊
      const strokeRatio = glyph.length >= 10 ? 0.128 : glyph.length >= 7 ? 0.132 : 0.136;
      const sw = cellW * strokeRatio;
      glyph.forEach((poly) => {
        strokeHandCarvedPolyline(sctx, poly, slot[0], slot[1], cellW, cellH, sw, rng);
      });
    } else {
      // 罕见自定义字兜底：厚重繁体字形掏空
      sctx.fillStyle = 'rgba(0,0,0,0.98)';
      sctx.font = `700 ${Math.round(cellW * 0.78)}px "STZhongsong", "Noto Serif TC", "MingLiU", serif`;
      sctx.textAlign = 'center';
      sctx.textBaseline = 'middle';
      sctx.fillText(ch, slot[0] + cellW / 2, slot[1] + cellH / 2);
    }
  });

  // ===== 3. 铸铜/石印自然残边与不规则细纹路（保完整边红、局部微残、有机斑驳）=====
  // 3a. 四周边缘轻度自然崩蚀（深度克制，保留完整连贯的四周边红）
  for (let i = 0; i < 34; i++) {
    const side = i % 4;
    const along = (rng() - 0.5) * (seal - 6);
    const depth = (rng() - 0.55) * 2.2;
    const cx = side === 0 || side === 2 ? along : side === 1 ? edgeR - depth : -edgeR + depth;
    const cy = side === 1 || side === 3 ? along : side === 0 ? -edgeR + depth : edgeR - depth;
    sctx.fillStyle = `rgba(0,0,0,${(0.45 + rng() * 0.45).toFixed(2)})`;
    sctx.beginPath();
    sctx.ellipse(
      cx,
      cy,
      0.8 + rng() * 2.0,
      0.55 + rng() * 1.35,
      rng() * Math.PI,
      0,
      Math.PI * 2,
    );
    sctx.fill();
  }

  // 3b. 朱底短曲微细石纹裂隙（极短极细不规则弯折，呈老印泥天然龟裂，绝无直划痕）
  for (let i = 0; i < 46; i++) {
    let px = (rng() - 0.5) * seal * 0.96;
    let py = (rng() - 0.5) * seal * 0.96;
    const steps = 3 + Math.floor(rng() * 3);
    let ang = rng() * Math.PI * 2;
    sctx.beginPath();
    sctx.moveTo(px, py);
    for (let s = 0; s < steps; s++) {
      ang += (rng() - 0.5) * 1.5;
      const len = 1.6 + rng() * 3.8;
      px += Math.cos(ang) * len;
      py += Math.sin(ang) * len;
      sctx.lineTo(px, py);
    }
    sctx.strokeStyle = `rgba(0,0,0,${(0.18 + rng() * 0.32).toFixed(2)})`;
    sctx.lineWidth = 0.35 + rng() * 0.42;
    sctx.lineCap = 'round';
    sctx.stroke();
  }

  // 3c. 160 条极短宣纸纤维微丝（长 1.5~4.5px，呈现手工宣纸细密纹理透白）
  for (let i = 0; i < 160; i++) {
    const fx = (rng() - 0.5) * seal;
    const fy = (rng() - 0.5) * seal;
    const ang = rng() * Math.PI * 2;
    const flen = 1.4 + rng() * 3.4;
    sctx.beginPath();
    sctx.moveTo(fx, fy);
    sctx.lineTo(fx + Math.cos(ang) * flen, fy + Math.sin(ang) * flen);
    sctx.strokeStyle = `rgba(0,0,0,${(0.16 + rng() * 0.30).toFixed(2)})`;
    sctx.lineWidth = 0.30 + rng() * 0.38;
    sctx.stroke();
  }

  // 3d. 340 粒细密不规则朱砂沙眼微粒（矿物颗粒斑驳，质感逼近汉铜印真拓）
  for (let i = 0; i < 340; i++) {
    const dx = (rng() - 0.5) * seal;
    const dy = (rng() - 0.5) * seal;
    const dr = 0.25 + rng() * 0.78;
    sctx.fillStyle = `rgba(0,0,0,${(0.15 + rng() * 0.40).toFixed(2)})`;
    sctx.beginPath();
    sctx.arc(dx, dy, dr, 0, Math.PI * 2);
    sctx.fill();
  }

  // ===== 4. 正片叠底回贴主画布（模拟真实朱泥渗入宣纸）=====
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate(angle);
  ctx.globalCompositeOperation = 'multiply';
  ctx.drawImage(off, -boxSize / 2, -boxSize / 2, boxSize, boxSize);
  ctx.restore();
}
