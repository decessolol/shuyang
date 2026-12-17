import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, LogOut, Maximize2, Pause, Play, X } from 'lucide-react';
import type { HistoricalStoryline } from '../data/storyTheaterData';
import { MODERN_COUNTY_POLYGON, SHUYANG_RIVERS } from '../data/shuyangData';

export interface StoryTheaterStageProps {
  storylines: HistoricalStoryline[];
  activeStoryline: HistoricalStoryline;
  actIndex: number;
  isPlaying: boolean;
  narrationProgress?: number;
  covered?: boolean;
  onSelectStoryline: (storyId: string) => void;
  onSelectAct: (index: number) => void;
  onTogglePlay: () => void;
  onExit: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  rot: number;
  vRot: number;
  life: number;
}

export const StoryTheaterStage: React.FC<StoryTheaterStageProps> = ({
  storylines,
  activeStoryline,
  actIndex,
  isPlaying,
  narrationProgress = 0,
  covered = false,
  onSelectStoryline,
  onSelectAct,
  onTogglePlay,
  onExit,
}) => {
  const act = activeStoryline.acts[actIndex] || activeStoryline.acts[0];
  const totalActs = activeStoryline.acts.length;

  // 平滑鼠标/陀螺视差状态（避免高频触发 React 重渲染，直接写入 CSS 变量）
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointerTargetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pointerCurrRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // 粒子 Canvas 引用
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // 4.5s 无操作控制条自动轻淡，移动/触控唤醒
  const [controlsAwake, setControlsAwake] = useState<boolean>(true);
  const [mapExpanded, setMapExpanded] = useState<boolean>(false);
  const idleTimerRef = useRef<number | null>(null);
  const wakeControls = () => {
    setControlsAwake(true);
    if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = window.setTimeout(() => {
      setControlsAwake(false);
    }, 4500);
  };

  useEffect(() => {
    wakeControls();
    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, [activeStoryline.id, actIndex]);

  // The map dialog sits inside the stage. Focus and arrow keys belong to the frontmost layer.
  const mapDialogRef = useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage || covered) return;
    const map = mapDialogRef.current;
    if (!map) {
      stage.focus({ preventScroll: true });
      return;
    }
    const behind = Array.from(stage.children).filter(
      (node): node is HTMLElement => node instanceof HTMLElement && node !== map && !node.inert,
    );
    for (const node of behind) node.inert = true;
    map.querySelector('button')?.focus({ preventScroll: true });
    return () => {
      for (const node of behind) node.inert = false;
    };
  }, [mapExpanded, covered]);

  // 键盘快捷键：空格播放/暂停、左右键前后切换、Esc 退出
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (covered || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        if (mapExpanded) {
          setMapExpanded(false);
        } else {
          onExit();
        }
      } else if (mapExpanded) {
        return;
      } else if (e.key === ' ') {
        if (e.target instanceof HTMLElement && e.target.closest('button')) return;
        e.preventDefault();
        wakeControls();
        onTogglePlay();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        wakeControls();
        if (actIndex > 0) onSelectAct(actIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        wakeControls();
        if (actIndex < totalActs - 1) onSelectAct(actIndex + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [actIndex, covered, mapExpanded, onExit, onSelectAct, onTogglePlay, totalActs]);

  // 2.5D 视差阻尼插值循环
  useEffect(() => {
    let raf = 0;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const tick = () => {
      const c = pointerCurrRef.current;
      const t = pointerTargetRef.current;
      c.x += (t.x - c.x) * 0.08;
      c.y += (t.y - c.y) * 0.08;
      if (stageRef.current) {
        stageRef.current.style.setProperty('--px', c.x.toFixed(4));
        stageRef.current.style.setProperty('--py', c.y.toFixed(4));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // 按剧目定制实时 Canvas 氛围粒子（rain / wisteria / embers / dawn）
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const atmo = activeStoryline.atmosphere;
    const count = atmo === 'rain' ? 75 : atmo === 'wisteria' ? 38 : atmo === 'embers' ? 46 : 42;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const makeParticle = (randomY = true): Particle => {
      if (atmo === 'rain') {
        return {
          x: Math.random() * (w + 200) - 100,
          y: randomY ? Math.random() * h : -20,
          vx: -1.8 - Math.random() * 0.9,
          vy: 7.5 + Math.random() * 4.5,
          size: 14 + Math.random() * 14,
          alpha: 0.14 + Math.random() * 0.22,
          rot: 0,
          vRot: 0,
          life: Math.random(),
        };
      }
      if (atmo === 'wisteria') {
        return {
          x: Math.random() * w,
          y: randomY ? Math.random() * h : -20,
          vx: 0.35 + Math.random() * 0.6,
          vy: 0.8 + Math.random() * 0.9,
          size: 4.5 + Math.random() * 5.5,
          alpha: 0.38 + Math.random() * 0.4,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.035,
          life: Math.random() * 10,
        };
      }
      if (atmo === 'embers') {
        return {
          x: Math.random() * w,
          y: randomY ? Math.random() * h : h + 15,
          vx: (Math.random() - 0.35) * 0.9,
          vy: -(0.9 + Math.random() * 1.4),
          size: 2.0 + Math.random() * 3.0,
          alpha: 0.35 + Math.random() * 0.45,
          rot: Math.random() * Math.PI * 2,
          vRot: 0.02,
          life: Math.random() * 8,
        };
      }
      // dawn: 晨光金霞浮尘
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : h + 10,
        vx: 0.25 + Math.random() * 0.45,
        vy: -(0.3 + Math.random() * 0.45),
        size: 2.5 + Math.random() * 4.0,
        alpha: 0.28 + Math.random() * 0.36,
        rot: Math.random() * Math.PI * 2,
        vRot: 0,
        life: Math.random() * 12,
      };
    };

    const particles: Particle[] = Array.from({ length: count }, () => makeParticle(true));
    const onResize = () => {
      if (!canvas) return;
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const render = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.life += 0.025;
        p.x += p.vx + (atmo === 'wisteria' || atmo === 'dawn' ? Math.sin(p.life) * 0.35 : 0);
        p.y += p.vy;
        p.rot += p.vRot;

        if (atmo === 'rain' && (p.y > h + 30 || p.x < -120)) {
          particles[i] = makeParticle(false);
        } else if (atmo === 'wisteria' && (p.y > h + 20 || p.x > w + 40)) {
          particles[i] = makeParticle(false);
        } else if ((atmo === 'embers' || atmo === 'dawn') && p.y < -20) {
          particles[i] = makeParticle(false);
        }

        if (atmo === 'rain') {
          ctx.strokeStyle = `rgba(60, 102, 122, ${p.alpha})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 1.4, p.y + p.size);
          ctx.stroke();
        } else if (atmo === 'wisteria') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = `rgba(155, 114, 194, ${p.alpha})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (atmo === 'embers') {
          const glow = 0.7 + 0.3 * Math.sin(p.life * 3.0);
          ctx.fillStyle = `rgba(188, 66, 36, ${p.alpha * glow})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const shimmer = 0.65 + 0.35 * Math.sin(p.life * 2.2);
          ctx.fillStyle = `rgba(214, 152, 68, ${p.alpha * shimmer})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [activeStoryline.atmosphere]);

  // 将当前剧目每幕真实地理坐标 + 沭阳县域边界 + 主要水系投影为统一 260×156 沙盘坐标
  const miniMapData = useMemo(() => {
    const VW = 260;
    const VH = 156;
    const PAD_X = 24;
    const PAD_Y = 20;

    const shortLabel = (place: string): string => {
      const cleaned = place.replace(/（[^）]*）/g, '').replace(/「[^」]*」/g, '').trim();
      if (cleaned.includes('县衙') || cleaned.includes('县署')) return '沭城县署';
      if (cleaned.includes('迎薰门')) return '迎薰门';
      if (cleaned.includes('承晖门')) return '承晖门';
      if (cleaned.includes('文峰桥')) return '文峰桥渡';
      if (cleaned.includes('八庙') || cleaned.includes('老沭河与章集')) return '百渠·八庙';
      if (cleaned.includes('梦溪')) return '梦溪街道';
      if (cleaned.includes('韩山')) return '韩山孤山';
      if (cleaned.includes('淮阳军')) return '淮阳军';
      if (cleaned.includes('沭阳境上')) return '沭阳境上';
      if (cleaned.includes('桑墟东出境')) return '桑墟入海';
      if (cleaned.includes('桑墟')) return '桑墟镇';
      if (cleaned.includes('海州')) return '海州';
      if (cleaned.includes('嶂山')) return '嶂山闸';
      if (cleaned.includes('新沂河')) return '新河—扎下';
      if (cleaned.includes('淮沭')) return '淮沭枢纽';
      return cleaned.slice(0, 5);
    };

    const pts = activeStoryline.acts.map((a) => a.coord);
    const pLngs = pts.map((p) => p[0]);
    const pLats = pts.map((p) => p[1]);
    const actSpanLng = Math.max(...pLngs) - Math.min(...pLngs);
    const actSpanLat = Math.max(...pLats) - Math.min(...pLats);
    // 城内微尺度路线（如袁枚知县在船城内部 1 km 范围）：放大聚焦船城并呈现老沭河穿城段
    const isIntraCity = actSpanLng < 0.03 && actSpanLat < 0.03;

    let minLng: number;
    let maxLng: number;
    let minLat: number;
    let maxLat: number;

    if (isIntraCity) {
      minLng = Math.min(...pLngs) - 0.0045;
      maxLng = Math.max(...pLngs) + 0.0045;
      minLat = Math.min(...pLats) - 0.0032;
      maxLat = Math.max(...pLats) + 0.0032;
    } else {
      const cLngs = MODERN_COUNTY_POLYGON.map((p) => p[0]);
      const cLats = MODERN_COUNTY_POLYGON.map((p) => p[1]);
      const rawMinLng = Math.min(...pLngs, ...cLngs);
      const rawMaxLng = Math.max(...pLngs, ...cLngs);
      const rawMinLat = Math.min(...pLats, ...cLats);
      const rawMaxLat = Math.max(...pLats, ...cLats);
      const padLng = Math.max(0.03, (rawMaxLng - rawMinLng) * 0.06);
      const padLat = Math.max(0.02, (rawMaxLat - rawMinLat) * 0.08);
      minLng = rawMinLng - padLng;
      maxLng = rawMaxLng + padLng;
      minLat = rawMinLat - padLat;
      maxLat = rawMaxLat + padLat;
    }

    const spanLng = Math.max(0.008, maxLng - minLng);
    const spanLat = Math.max(0.005, maxLat - minLat);
    // 等比例居中投影，防止地理形状被拉伸变形
    const scaleX = (VW - PAD_X * 2) / spanLng;
    const scaleY = (VH - PAD_Y * 2) / (spanLat * 1.18);
    const scale = Math.min(scaleX, scaleY);
    const drawW = spanLng * scale;
    const drawH = spanLat * 1.18 * scale;
    const offsetX = (VW - drawW) / 2;
    const offsetY = (VH - drawH) / 2;

    const project = ([lng, lat]: [number, number]): [number, number] => [
      offsetX + (lng - minLng) * scale,
      offsetY + (maxLat - lat) * 1.18 * scale,
    ];

    const countyStep = Math.max(1, Math.floor(MODERN_COUNTY_POLYGON.length / 64));
    const countyPts = MODERN_COUNTY_POLYGON.filter((_, idx) => idx % countyStep === 0).map(project);
    const countyPath =
      !isIntraCity && countyPts.length > 2
        ? `${countyPts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')} Z`
        : '';

    const coreRiverIds = isIntraCity
      ? ['river_shuhe', 'river_baiqu_jiuyan']
      : ['river_shuhe', 'river_xinyihe', 'river_huaishu', 'river_chaimihe', 'river_baiqu_jiuyan'];
    const riverPaths = SHUYANG_RIVERS.filter((r) => coreRiverIds.includes(r.id)).map((r) => {
      const step = isIntraCity ? 1 : Math.max(1, Math.floor(r.path.length / 26));
      const sampled = r.path.filter((_, i) => i === 0 || i === r.path.length - 1 || i % step === 0);
      const d = sampled
        .map(project)
        .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`)
        .join(' ');
      return { id: r.id, name: r.name, d };
    });

    const cityCenter = project([118.7746, 34.1351]);
    const mapped = pts.map(project);
    const fullPath = mapped.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
    const activePts = mapped.slice(0, actIndex + 1);
    const activePath =
      activePts.length > 1
        ? activePts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
        : '';

    const segmentArrows = mapped.slice(0, -1).map(([x1, y1], i) => {
      const [x2, y2] = mapped[i + 1];
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
      return { idx: i, mx, my, angle, active: i < actIndex };
    });

    const labels = activeStoryline.acts.map((a, i) => {
      const [mx, my] = mapped[i];
      const alignRight = mx > VW * 0.68;
      const placeAbove = my > VH * 0.72;
      return {
        text: shortLabel(a.placeName),
        dx: alignRight ? -8 : 8,
        dy: placeAbove ? -8 : 11,
        anchor: (alignRight ? 'end' : 'start') as 'start' | 'end',
      };
    });

    return {
      VW,
      VH,
      isIntraCity,
      countyPath,
      riverPaths,
      cityCenter,
      mapped,
      fullPath,
      activePath,
      segmentArrows,
      labels,
    };
  }, [activeStoryline, actIndex]);

  const isCharLeft = act.characterSide === 'left';
  const progressPct =
    isPlaying && narrationProgress > 0
      ? Math.min(100, narrationProgress * 100)
      : ((actIndex + 1) / Math.max(1, totalActs)) * 100;

  // 4 幕差异化景别缩放、平移构图与宋画天时光影（彻底解决共图单调无变化问题）
  const actVisualStage = useMemo(() => {
    const moodByIndex = [
      {
        label: '全览·初启',
        scale: 1.02,
        shiftX: '0%',
        shiftY: '0%',
        filter: 'brightness(1.03) saturate(0.98) contrast(1.0)',
        tint: 'radial-gradient(circle at 60% 35%, rgba(251,248,240,0.08) 0%, rgba(235,224,202,0.22) 100%)',
      },
      {
        label: '推进·激荡',
        scale: 1.18,
        shiftX: isCharLeft ? '3.5%' : '-3.5%',
        shiftY: '-1.5%',
        filter:
          activeStoryline.atmosphere === 'embers'
            ? 'brightness(0.92) sepia(0.24) contrast(1.12) saturate(1.05)'
            : 'brightness(0.94) contrast(1.08) saturate(0.90)',
        tint:
          activeStoryline.atmosphere === 'embers'
            ? 'radial-gradient(circle at 38% 42%, rgba(168,56,43,0.14) 0%, rgba(226,208,182,0.34) 100%)'
            : 'radial-gradient(circle at 48% 32%, rgba(91,116,137,0.14) 0%, rgba(228,220,204,0.32) 100%)',
      },
      {
        label: '近景·转折',
        scale: 1.28,
        shiftX: isCharLeft ? '-4%' : '4%',
        shiftY: '2%',
        filter: 'brightness(1.0) sepia(0.18) saturate(1.06) contrast(1.04)',
        tint: 'radial-gradient(circle at 65% 45%, rgba(196,138,76,0.16) 0%, rgba(244,235,218,0.28) 100%)',
      },
      {
        label: '远望·余韵',
        scale: 1.09,
        shiftX: '0%',
        shiftY: '-2.5%',
        filter: 'brightness(1.05) hue-rotate(-6deg) saturate(0.95) contrast(0.98)',
        tint: 'radial-gradient(circle at 50% 25%, rgba(126,160,173,0.12) 0%, rgba(244,239,228,0.26) 100%)',
      },
    ];
    return moodByIndex[actIndex % moodByIndex.length];
  }, [actIndex, activeStoryline.atmosphere, isCharLeft]);

  const renderTrajectorySvg = (clipId: string, closeExpanded: boolean, large: boolean) => (
    <svg
      viewBox={`0 0 ${miniMapData.VW} ${miniMapData.VH}`}
      className={
        large
          ? 'w-full aspect-[5/3] rounded-xl border border-[#d6c9b4] bg-[#f4efe4]'
          : 'w-full h-[142px] overflow-hidden rounded-lg border border-[#dfd7c8] bg-[#f4efe4]'
      }
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="0" y="0" width={miniMapData.VW} height={miniMapData.VH} rx="6" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {miniMapData.countyPath && (
          <path
            d={miniMapData.countyPath}
            fill="#fbf8f0"
            fillOpacity={0.82}
            stroke="#b7a78e"
            strokeWidth="1.2"
            strokeDasharray="3 2"
          />
        )}
        {miniMapData.riverPaths.map((rp) => (
          <path
            key={rp.id}
            d={rp.d}
            fill="none"
            stroke="#7ea0ad"
            strokeOpacity={0.65}
            strokeWidth={miniMapData.isIntraCity ? (large ? 2.6 : 2.4) : large ? 1.5 : 1.35}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
        {!miniMapData.isIntraCity && (
          <g>
            <rect
              x={miniMapData.cityCenter[0] - 4.5}
              y={miniMapData.cityCenter[1] - 4.5}
              width="9"
              height="9"
              rx="1.5"
              fill="#a8382b"
              fillOpacity={0.22}
              stroke="#a8382b"
              strokeWidth="1"
            />
            {!miniMapData.mapped.some(
              ([mx, my]) =>
                Math.hypot(mx - miniMapData.cityCenter[0], my - miniMapData.cityCenter[1]) < 18,
            ) && (
              <text
                x={miniMapData.cityCenter[0]}
                y={miniMapData.cityCenter[1] + 13}
                textAnchor="middle"
                fontSize="8.5"
                fill="#8c2d19"
                fontWeight="600"
              >
                沭城
              </text>
            )}
          </g>
        )}
        <path
          d={miniMapData.fullPath}
          fill="none"
          stroke="#b8a890"
          strokeWidth={large ? 1.9 : 1.8}
          strokeDasharray="4 4"
        />
        {miniMapData.activePath && (
          <>
            <path
              d={miniMapData.activePath}
              fill="none"
              stroke={activeStoryline.accentColor}
              strokeWidth={large ? 3 : 2.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={miniMapData.activePath}
              fill="none"
              stroke="#fbf8f0"
              strokeOpacity={0.75}
              strokeWidth="1.25"
              className="theater-route-flow"
            />
          </>
        )}
        {miniMapData.segmentArrows.map((arr) => (
          <g
            key={arr.idx}
            transform={`translate(${arr.mx.toFixed(1)}, ${arr.my.toFixed(1)}) rotate(${arr.angle.toFixed(1)})`}
          >
            <polygon
              points={large ? '-4,-3 4,0 -4,3' : '-3.5,-2.6 3.5,0 -3.5,2.6'}
              fill={arr.active ? activeStoryline.accentColor : '#9c8c74'}
            />
          </g>
        ))}
        {miniMapData.mapped.map(([mx, my], i) => {
          const isCurr = i === actIndex;
          const isVisited = i < actIndex;
          const lbl = miniMapData.labels[i];
          return (
            <g
              key={activeStoryline.acts[i].id}
              onClick={() => {
                wakeControls();
                onSelectAct(i);
                if (closeExpanded) setMapExpanded(false);
              }}
              style={{ cursor: 'pointer' }}
            >
              <title>{activeStoryline.acts[i].placeName}</title>
              {isCurr && (
                <circle
                  cx={mx}
                  cy={my}
                  r={large ? 11 : 10}
                  fill={activeStoryline.accentColor}
                  fillOpacity={0.28}
                  className="theater-node-pulse"
                />
              )}
              <circle
                cx={mx}
                cy={my}
                r={isCurr ? (large ? 7.6 : 7.2) : large ? 6 : 5.6}
                fill={
                  isCurr
                    ? '#a8382b'
                    : isVisited
                      ? activeStoryline.accentColor
                      : '#fbf8f0'
                }
                stroke={isCurr || isVisited ? '#fbf8f0' : '#9b8b74'}
                strokeWidth={1.45}
              />
              <text
                x={mx}
                y={my + 2.8}
                textAnchor="middle"
                fontSize={large ? '7.8' : '7.5'}
                fontWeight="700"
                fill={isCurr || isVisited ? '#fbf8f0' : '#574e44'}
              >
                {i + 1}
              </text>
              <text
                x={mx + lbl.dx}
                y={my + lbl.dy}
                textAnchor={lbl.anchor}
                fontSize={large ? '9' : '8.5'}
                fontWeight={isCurr ? '700' : '500'}
                fill={isCurr ? '#8c2d19' : '#3a3228'}
                stroke="#f4efe4"
                strokeWidth={large ? '2.6' : '2.4'}
                paintOrder="stroke"
              >
                {lbl.text}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );

  return (
    <div
      ref={stageRef}
      tabIndex={-1}
      inert={covered}
      role="dialog"
      aria-modal="true"
      aria-label={`时空剧场：${activeStoryline.title}`}
      onPointerMove={(e) => {
        wakeControls();
        pointerTargetRef.current = {
          x: e.clientX / Math.max(1, window.innerWidth) - 0.5,
          y: e.clientY / Math.max(1, window.innerHeight) - 0.5,
        };
      }}
      onTouchStart={wakeControls}
      className="fixed inset-0 z-50 overflow-hidden bg-[#f4efe4] text-[#1f1b16] select-none"
      style={{ '--px': '0', '--py': '0' } as React.CSSProperties}
    >
      {/* 第 1 层：2.5D 透视视差背景画卷 + 每幕独立景别/天时光影转场 */}
      <div
        className="absolute -inset-6 will-change-transform"
        style={{
          transform:
            'perspective(1200px) rotateX(calc(var(--py) * -4.2deg)) rotateY(calc(var(--px) * 5.2deg)) translate3d(calc(var(--px) * -20px), calc(var(--py) * -14px), 0) scale(1.06)',
        }}
      >
        <div
          key={`${activeStoryline.id}-${act.id}`}
          className="h-full w-full transition-all duration-1000 ease-out theater-text-rise"
          style={{
            transform: `scale(${actVisualStage.scale}) translate3d(${actVisualStage.shiftX}, ${actVisualStage.shiftY}, 0)`,
            filter: actVisualStage.filter,
          }}
        >
          <img
            src={act.stageBg || activeStoryline.stageBg}
            alt={activeStoryline.title}
            className="h-full w-full object-cover theater-ken-burns transition-[object-position] duration-1000 ease-out"
            style={{ objectPosition: act.cameraFocus }}
          />
        </div>
        {/* 幕次天时光影氛围层 */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-700"
          style={{ background: actVisualStage.tint }}
        />
        {/* 宋式暖宣纸柔和渐变遮罩：顶部清透留白、底部宣纸承托字幕（绝不用黑灰遮挡画意） */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(244,239,228,0.42) 0%, rgba(244,239,228,0.06) 24%, rgba(244,239,228,0.12) 62%, rgba(244,239,228,0.88) 88%, rgba(244,239,228,0.97) 100%)',
          }}
        />
      </div>

      {/* 第 5 层先铺于背景与人物之间的细腻大气粒子层（不遮文字清晰度） */}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-10 h-full w-full" />

      {/* 第 2 层：固定停泊右上角的 2.5D 立体悬浮舆图行迹沙盘（切幕不跳位） */}
      <div
        className="pointer-events-auto hidden md:block absolute top-[68px] right-5 lg:right-8 z-30 transition-all duration-500"
        style={{
          transform:
            'perspective(900px) rotateX(28deg) rotateZ(-3deg) translate3d(calc(var(--px) * -18px), calc(var(--py) * -14px), 24px)',
        }}
      >
        <div className="w-[244px] rounded-2xl border border-[#c8b28e]/90 bg-[#fbf8f0]/93 px-3 py-2 shadow-[0_16px_32px_rgba(44,34,22,0.16)] backdrop-blur-sm">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-semibold tracking-wider text-[#8c2d19] truncate">
              {miniMapData.isIntraCity ? '船城内行迹（约 1 km）' : '沭阳全域时空轨迹'}
            </span>
            <button
              type="button"
              onClick={() => {
                wakeControls();
                setMapExpanded(true);
              }}
              title="放大查看全景时空行迹"
              aria-label="放大查看全景时空行迹"
              className="inline-flex items-center gap-1 rounded-md border border-[#dfd7c8] bg-[#f4efe4] px-1.5 py-0.5 text-[10px] font-medium text-[#574e44] hover:border-[#b85d3b] hover:text-[#8c2d19] cursor-pointer shrink-0"
            >
              <Maximize2 className="w-2.5 h-2.5" />
              <span>全景</span>
            </button>
          </div>
          {renderTrajectorySvg('theater-minimap-clip', false, false)}
          <div className="mt-1 flex items-center justify-between gap-2 text-[10px] text-[#6d6255]">
            <span className="truncate">第{act.actNumber}/{totalActs}幕 · {miniMapData.labels[actIndex]?.text}</span>
            <span className="shrink-0 font-data text-[#8c2d19]">{act.yearLabel}</span>
          </div>
        </div>
      </div>

      {/* 第 3 层：动态透明人物立绘层（居中靠侧、支持双人对峙、带深层 2.5D 视差与呼吸微动） */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-16 sm:bottom-20 z-20 flex items-end justify-between px-4 sm:px-10 lg:px-16"
        style={{
          transform:
            'translate3d(calc(var(--px) * -34px), calc(var(--py) * -20px), 48px)',
        }}
      >
        {/* 副人物（如《宋江战报》第 2 幕：王师心主位右侧、宋江退居左侧对峙） */}
        {act.secondaryCharacterImage && (
          <div
            key={`${act.id}-sec`}
            className={`hidden sm:flex flex-col items-center ${
              isCharLeft ? 'order-2 ml-auto' : 'order-1 mr-auto'
            } theater-enter-left opacity-92`}
          >
            <img
              src={act.secondaryCharacterImage}
              alt={act.secondaryCharacterName || ''}
              className="h-[46vh] max-h-[460px] w-auto object-contain theater-char-breathe"
              style={{
                filter: 'drop-shadow(0 16px 26px rgba(42, 30, 18, 0.24))',
              }}
            />
          </div>
        )}

        {/* 主角立绘与肩侧动态口白批注 */}
        <div
          key={act.id}
          className={`relative flex items-end ${
            isCharLeft
              ? 'mr-auto theater-enter-left order-1'
              : 'ml-auto theater-enter-right order-2'
          }`}
        >
          <img
            src={act.characterImage}
            alt={act.characterName}
            className={`${
              isCharLeft ? 'h-[52vh] sm:h-[62vh] max-h-[600px]' : 'h-[48vh] sm:h-[56vh] max-h-[540px]'
            } w-auto object-contain theater-char-breathe`}
            style={{
              filter: 'drop-shadow(0 20px 32px rgba(38, 28, 16, 0.28))',
            }}
          />

          {/* 活态人物口白与朱砂姓氏小印（贴近人物肩侧，不遮面部与主体） */}
          <div
            className={`hidden sm:block absolute top-[18%] ${
              isCharLeft
                ? 'left-[calc(100%-24px)]'
                : 'right-[calc(100%-24px)]'
            } w-[min(280px,34vw)] rounded-xl border border-[#c8b28e]/90 bg-[#fbf8f0]/94 px-3.5 py-2.5 shadow-[0_10px_26px_rgba(44,34,22,0.14)] backdrop-blur-md theater-text-rise`}
          >
            <div className="flex items-center gap-1.5 mb-1">
              <span className="seal-badge px-1.5 py-0.5 text-[10px]">
                {act.characterName.split('·')[0].trim()}
              </span>
              <span className="text-[11px] font-medium text-[#7c7163] truncate">
                {act.characterName.split('·')[1]?.trim() || ''}
              </span>
            </div>
            <p className="font-editorial text-xs leading-relaxed text-[#2c241c]">
              {act.dialogue}
            </p>
          </div>
        </div>
      </div>

      {/* 第 4a 层：切幕古风定场题签（固定左上角与右上角沙盘完全错开，短时显现后轻隐） */}
      <div
        key={`stamp-${act.id}`}
        className="pointer-events-none absolute top-[66px] left-4 sm:left-6 z-30 max-w-[calc(100%-32px)] md:max-w-[calc(100%-290px)] theater-stamp-reveal"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-[#b85d3b]/45 bg-[#fbf8f0]/92 px-4 py-1.5 shadow-[0_8px_22px_rgba(44,34,22,0.14)] backdrop-blur-md">
          <span
            className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-[#fbf8f0]"
            style={{ backgroundColor: activeStoryline.accentColor }}
          >
            第{act.actNumber}幕
          </span>
          <span className="font-editorial text-xs sm:text-sm font-semibold text-[#1f1b16] whitespace-nowrap">
            {act.placeName}
          </span>
          <span className="hidden sm:inline text-[11px] font-data text-[#8c2d19] whitespace-nowrap">
            · {act.yearLabel}
          </span>
        </div>
      </div>

      {/* 顶部极简双控件（仅：左上剧情切换 + 右上退出剧场） */}
      <div
        className={`pointer-events-none fixed top-0 inset-x-0 z-40 pt-safe px-3 sm:px-6 pt-3 flex items-start justify-between gap-3 transition-opacity duration-500 ${
          controlsAwake ? 'opacity-100' : 'opacity-65 hover:opacity-100'
        }`}
      >
        {/* 控件 1：剧情切换胶囊 */}
        <div
          role="tablist"
          aria-label="切换时空剧目"
          className="pointer-events-auto flex items-center gap-1 max-w-[calc(100%-108px)] overflow-x-auto no-scrollbar rounded-full border border-[#cfc4b0] bg-[#fbf8f0]/92 p-1 shadow-[0_8px_24px_rgba(44,34,22,0.12)] backdrop-blur-md"
        >
          {storylines.map((story) => {
            const active = story.id === activeStoryline.id;
            return (
              <button
                key={story.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  wakeControls();
                  onSelectStoryline(story.id);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'text-[#fbf8f0] shadow-xs'
                    : 'text-[#574e44] hover:bg-[#efe6d6] hover:text-[#1f1b16]'
                }`}
                style={active ? { backgroundColor: story.accentColor } : undefined}
              >
                {story.shortTitle}
              </button>
            );
          })}
        </div>

        {/* 控件 2：退出剧场 */}
        <button
          type="button"
          onClick={onExit}
          aria-label="退出时空剧场"
          className="pointer-events-auto shrink-0 inline-flex items-center gap-1.5 rounded-full border border-[#cfc4b0] bg-[#fbf8f0]/94 px-3.5 py-2 text-xs font-medium text-[#8c2d19] shadow-[0_8px_24px_rgba(44,34,22,0.12)] backdrop-blur-md hover:bg-[#f4e6e1] transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>退出剧场</span>
        </button>
      </div>

      {/* 第 4b 层 + 控件 3 & 4：卷轴电影字幕 + 底部极简播控（播放/暂停 + 前后切换） */}
      <div className="pointer-events-none fixed bottom-0 inset-x-0 z-40 pb-safe px-3 sm:px-6 pb-4 flex flex-col items-center gap-2.5">
        {/* 活态卷轴字幕卡 */}
        <div
          key={`sub-${act.id}`}
          className="pointer-events-auto w-[min(780px,100%)] rounded-2xl border border-[#c8b28e]/90 bg-[#fbf8f0]/92 px-4 py-3 sm:px-5 sm:py-3.5 shadow-[0_12px_32px_rgba(44,34,22,0.16)] backdrop-blur-md theater-text-rise"
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="inline-block h-3.5 w-1 rounded-full shrink-0"
                style={{ backgroundColor: activeStoryline.accentColor }}
              />
              <h2 className="font-editorial text-sm sm:text-base font-semibold text-[#1f1b16] truncate">
                {act.title}
              </h2>
            </div>
            <span className="shrink-0 text-[11px] font-data text-[#7c7163]">
              {act.yearLabel}
            </span>
          </div>

          <p className="text-xs sm:text-[13px] leading-relaxed text-[#2c241c] line-clamp-3 sm:line-clamp-none">
            {act.narrative}
          </p>

          <p className="mt-1.5 pt-1.5 border-t border-[#e5dac8] font-editorial italic text-[11px] sm:text-xs text-[#8c2d19] flex flex-wrap items-baseline justify-between gap-2">
            <span>{act.quote}</span>
            <span className="not-italic text-[10px] font-sans text-[#7c7163] shrink-0">
              —— {act.quoteSource}
            </span>
          </p>
        </div>

        {/* 极简底部居中播控条：上一幕 | 播放/暂停 | 进度圆点 | 下一幕 */}
        <div
          className={`pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[#cfc4b0] bg-[#fbf8f0]/95 px-2.5 py-1.5 shadow-[0_8px_24px_rgba(44,34,22,0.14)] backdrop-blur-md transition-opacity duration-500 ${
            controlsAwake ? 'opacity-100' : 'opacity-70 hover:opacity-100'
          }`}
        >
          <button
            type="button"
            disabled={actIndex <= 0}
            onClick={() => {
              wakeControls();
              onSelectAct(Math.max(0, actIndex - 1));
            }}
            aria-label="上一幕"
            title="上一幕（键盘 ←）"
            className="h-9 w-9 rounded-full border border-[#dfd7c8] bg-[#f4efe4] hover:bg-[#e8decb] disabled:opacity-35 inline-flex items-center justify-center text-[#1f1b16] cursor-pointer disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              wakeControls();
              onTogglePlay();
            }}
            aria-label={isPlaying ? '暂停播放' : '播放全剧'}
            title="播放 / 暂停（空格键）"
            className="min-h-[36px] px-4 rounded-full text-xs font-medium inline-flex items-center gap-1.5 text-[#fbf8f0] shadow-xs cursor-pointer transition-transform active:scale-95"
            style={{ backgroundColor: isPlaying ? '#8c2d19' : activeStoryline.accentColor }}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? '暂停' : '播放'}</span>
          </button>

          <div className="flex items-center gap-1.5 px-1.5" aria-label="幕次进度">
            {activeStoryline.acts.map((item, idx) => {
              const isCurr = idx === actIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    wakeControls();
                    onSelectAct(idx);
                  }}
                  aria-label={`跳至第${item.actNumber}幕`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    isCurr ? 'w-5' : 'w-2 bg-[#d4c7b0] hover:bg-[#b85d3b]/75'
                  }`}
                  style={isCurr ? { backgroundColor: activeStoryline.accentColor } : undefined}
                />
              );
            })}
          </div>

          <button
            type="button"
            disabled={actIndex >= totalActs - 1}
            onClick={() => {
              wakeControls();
              onSelectAct(Math.min(totalActs - 1, actIndex + 1));
            }}
            aria-label="下一幕"
            title="下一幕（键盘 →）"
            className="h-9 w-9 rounded-full border border-[#dfd7c8] bg-[#f4efe4] hover:bg-[#e8decb] disabled:opacity-35 inline-flex items-center justify-center text-[#1f1b16] cursor-pointer disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className="hidden sm:block w-14 h-1.5 rounded-full bg-[#e6dccb] overflow-hidden mr-1" title="播放进度">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${progressPct}%`,
                backgroundColor: activeStoryline.accentColor,
              }}
            />
          </div>
        </div>
      </div>

      {/* 点击立体沙盘弹出的全景时空行迹浮层（暖宣纸半屏导览，点击幕次直达） */}
      {mapExpanded && (
        <div
          ref={mapDialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="时空行迹全景沙盘"
          onClick={() => setMapExpanded(false)}
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#f4efe4]/78 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[760px] rounded-2xl border border-[#c8b28e] bg-[#fbf8f0] p-4 sm:p-5 shadow-[0_24px_60px_rgba(44,34,22,0.24)] animate-panel-enter"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#e4dac8]">
              <div>
                <h3 className="font-editorial text-base sm:text-lg font-bold text-[#1f1b16]">
                  {activeStoryline.title} · 时空行迹全景沙盘
                </h3>
                <p className="text-xs text-[#6d6255]">
                  {miniMapData.isIntraCity
                    ? '船城城厢局部放大视角 · 虚线为全线行程，实线与流动光点标示已行路径'
                    : '以沭阳县域轮廓及老沭河/新沂河等主水系为基准 · 点击任意幕次节点直达'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMapExpanded(false)}
                aria-label="关闭全景沙盘"
                className="h-8 w-8 rounded-lg border border-[#dfd7c8] bg-[#f4efe4] hover:bg-[#e8decb] inline-flex items-center justify-center text-[#574e44] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-1 md:grid-cols-[1.45fr_1fr] gap-4 items-center">
              {renderTrajectorySvg('theater-expanded-clip', true, true)}

              <div className="space-y-2">
                {activeStoryline.acts.map((item, idx) => {
                  const isCurr = idx === actIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectAct(idx);
                        setMapExpanded(false);
                      }}
                      className={`w-full text-left rounded-xl border px-3 py-2 transition-colors cursor-pointer ${
                        isCurr
                          ? 'border-[#8c2d19] bg-[#f6ebd8]'
                          : 'border-[#dfd7c8] bg-[#f4efe4]/75 hover:bg-[#efe5d2]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-semibold text-[#8c2d19]">
                          第 {item.actNumber} 幕 · {miniMapData.labels[idx]?.text}
                        </span>
                        <span className="font-data text-[#7c7163]">{item.yearLabel}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#3a3228] line-clamp-1">{item.placeName}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
