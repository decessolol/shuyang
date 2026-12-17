import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Headphones,
  MapPin,
  X,
} from 'lucide-react';
import { SHUYANG_BAJING, type ShuyangBajingItem } from '../data/bajingData';
import { NarrationButton, useNarrationState } from './NarrationPlayer';

type BajingMoodParticle = 'sunset' | 'water' | 'mist' | 'leaves';

function getBajingParticleKind(id: string): BajingMoodParticle {
  if (id === 'ziyang' || id === 'chentun') return 'sunset';
  if (id === 'xiabu' || id === 'shushui') return 'water';
  if (id === 'gushan' || id === 'zhaode') return 'mist';
  return 'leaves';
}

export interface BajingScrollModalProps {
  open: boolean;
  initialId?: string | null;
  onClose: () => void;
  onChoose?: () => void;
  /** 穿景直达 2D 舆图精确坐标 */
  onLocate2D: (item: ShuyangBajingItem) => void;
}

/**
 * 「古沭八景 · 诗画折子」全景弹层（2D 宋元诗画赏读版）：
 * - 画角仅留素白四字方印，聚焦清代《沭阳县志》八景考据、古诗吟诵、所属镇街讲解与 2D 舆图定位。
 */
export const BajingScrollModal: React.FC<BajingScrollModalProps> = ({
  open,
  initialId,
  onClose,
  onChoose,
  onLocate2D,
}) => {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const narration = useNarrationState();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerCurrRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!open) return;
    if (initialId) {
      const idx = SHUYANG_BAJING.findIndex((b) => b.id === initialId);
      if (idx >= 0) setActiveIdx(idx);
    }
  }, [open, initialId]);

  const current = SHUYANG_BAJING[activeIdx] || SHUYANG_BAJING[0];
  const particleKind = getBajingParticleKind(current.id);

  // 2.5D 平滑鼠标视差（直接写 CSS 变量，零重渲染）
  useEffect(() => {
    if (!open) return;
    let raf = 0;
    const tick = () => {
      const curr = pointerCurrRef.current;
      const target = pointerTargetRef.current;
      curr.x += (target.x - curr.x) * 0.09;
      curr.y += (target.y - curr.y) * 0.09;
      if (stageRef.current) {
        stageRef.current.style.setProperty('--bpx', curr.x.toFixed(4));
        stageRef.current.style.setProperty('--bpy', curr.y.toFixed(4));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open]);

  // 八景氛围粒子 Canvas（水波微光 / 暮霞金尘 / 山岚流云 / 林间落叶）
  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(320, Math.floor(rect.width));
      canvas.height = Math.max(180, Math.floor(rect.height));
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 24 }, (_, idx) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: particleKind === 'mist' ? 0.35 + Math.random() * 0.35 : (Math.random() - 0.5) * 0.3,
      vy: particleKind === 'sunset' ? -(0.2 + Math.random() * 0.35) : particleKind === 'leaves' ? 0.35 + Math.random() * 0.45 : (Math.random() - 0.5) * 0.15,
      size: particleKind === 'mist' ? 14 + Math.random() * 20 : 2.2 + Math.random() * 3.2,
      phase: idx * 0.6 + Math.random() * Math.PI,
    }));

    let raf = 0;
    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.phase += 0.03;
        p.x += p.vx + (particleKind === 'leaves' ? Math.sin(p.phase) * 0.35 : 0);
        p.y += p.vy;
        if (p.x > w + 24) p.x = -24;
        if (p.x < -24) p.x = w + 24;
        if (p.y > h + 20) p.y = -16;
        if (p.y < -20) p.y = h + 16;

        const pulse = 0.45 + 0.55 * Math.sin(p.phase);
        if (particleKind === 'sunset') {
          ctx.fillStyle = `rgba(218, 134, 62, ${0.32 * pulse})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (particleKind === 'water') {
          ctx.strokeStyle = `rgba(244, 239, 228, ${0.38 * pulse})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(p.x - p.size * 2.5, p.y);
          ctx.lineTo(p.x + p.size * 2.5, p.y);
          ctx.stroke();
        } else if (particleKind === 'mist') {
          ctx.fillStyle = `rgba(251, 248, 240, ${0.14 * pulse})`;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.size * 1.8, p.size * 0.6, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.phase * 0.6);
          ctx.fillStyle = `rgba(148, 108, 66, ${0.34 * pulse})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.3, p.size * 0.65, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [open, particleKind]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label="古沭八景 · 诗画折子"
      className="fixed inset-0 z-[110] flex items-end md:items-center justify-center bg-[#ede4d2]/78 md:p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex w-full max-w-[960px] max-h-[92dvh] flex-col overflow-hidden rounded-t-2xl md:rounded-2xl border border-[#cfc0a3] bg-[#faf6ec] text-[#1f1b16] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 顶栏 */}
        <div className="flex items-center justify-between gap-3 border-b border-[#dfd7c8] bg-[#f4ede0] px-4 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-xs bg-[#8c2d19] text-[11px] font-bold text-[#fcfaf6] font-editorial">
                八
              </span>
              <h2 className="font-editorial text-base sm:text-lg font-bold tracking-wide text-[#1f1b16] truncate">
                古沭八景 · 诗画折子
              </h2>
            </div>
            <p className="mt-0.5 hidden sm:block text-xs text-[#6b6054]">
              赏清代《沭阳县志》古沭八景宋元水墨画卷 · 配诗文吟诵、镇街语音考据与 2D 舆图定位
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭古沭八景折子"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#574e44] hover:bg-[#e8decb] hover:text-[#1f1b16] cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 横向 8 景签条速切 */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[#e6dfd2] bg-[#f7f2e7] px-3 py-2 no-scrollbar">
          {SHUYANG_BAJING.map((item, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`flex min-h-[38px] shrink-0 items-center rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#8c2d19] bg-[#8c2d19] text-[#fcfaf6] shadow-xs'
                    : 'border-[#d8ccb8] bg-[#fcfaf6] text-[#3f372e] hover:border-[#b5935b]'
                }`}
              >
                <span className="font-editorial">{item.name}</span>
              </button>
            );
          })}
        </div>

        {/* 主画卷展示与考据内容 */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {/* 16:9 经折装立体水墨主画幅（带木轴卷边 + 2.5D 微视差 + 八景粒子） */}
          <div
            ref={stageRef}
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              pointerTargetRef.current = {
                x: (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5,
                y: (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5,
              };
            }}
            onPointerLeave={() => {
              pointerTargetRef.current = { x: 0, y: 0 };
            }}
            style={{ '--bpx': '0', '--bpy': '0' } as React.CSSProperties}
            className="relative overflow-hidden rounded-xl border border-[#c8b28e] bg-[#efe7d8] shadow-[0_14px_34px_rgba(44,34,22,0.16)]"
          >
            {/* 左右经折木轴卷边装饰 */}
            <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-2.5 bg-gradient-to-r from-[#7d5b3a]/65 via-[#b59164]/45 to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-2.5 bg-gradient-to-l from-[#7d5b3a]/65 via-[#b59164]/45 to-transparent" />

            <div
              key={current.id}
              className="will-change-transform theater-text-rise"
              style={{
                transform:
                  'perspective(1000px) rotateX(calc(var(--bpy) * -4.5deg)) rotateY(calc(var(--bpx) * 5.5deg)) scale(1.045)',
              }}
            >
              <img
                src={current.imageUrl}
                alt={`古沭八景 · ${current.name}`}
                className="aspect-video w-full object-cover"
              />
            </div>

            <canvas
              ref={canvasRef}
              className="pointer-events-none absolute inset-0 z-10 h-full w-full"
            />

            <div className="absolute top-3 left-4 z-20 flex items-center gap-1.5 rounded-full border border-[#d6c9b4] bg-[#fbf8f0]/92 px-3 py-1 text-[11px] font-medium text-[#8c2d19] shadow-xs backdrop-blur-xs">
              <span>{current.seasonMood}</span>
            </div>

            {/* 右下角固定素白四字方印 */}
            <div
              title="古沭八景 · 素白方印"
              aria-label={`${current.name}素白方印`}
              className="absolute bottom-3 right-4 z-20 grid h-12 w-12 grid-cols-2 place-items-center rounded-md border-2 border-[#c2b298] bg-[#f7f2e7]/94 p-1 font-editorial text-xs font-bold leading-none text-[#7c7163] shadow-md"
            >
              <span>{current.sealText[2]}</span>
              <span>{current.sealText[0]}</span>
              <span>{current.sealText[3]}</span>
              <span>{current.sealText[1]}</span>
            </div>

            <button
              type="button"
              onClick={() =>
                setActiveIdx((i) => (i - 1 + SHUYANG_BAJING.length) % SHUYANG_BAJING.length)
              }
              aria-label="上一景"
              className="absolute left-3.5 top-1/2 z-20 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-[#d6c9b4] bg-[#fbf8f0]/90 text-[#1f1b16] hover:bg-[#f4efe4] shadow-sm cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIdx((i) => (i + 1) % SHUYANG_BAJING.length)}
              aria-label="下一景"
              className="absolute right-3.5 top-1/2 z-20 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-[#d6c9b4] bg-[#fbf8f0]/90 text-[#1f1b16] hover:bg-[#f4efe4] shadow-sm cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* 景致考据、纯语音收听与 2D/3D 穿景 */}
          <div className="rounded-xl border border-[#e2d8c5] bg-[#fcfaf6] p-4 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-editorial text-xl font-bold text-[#1f1b16]">{current.name}</h3>
                  <span className="rounded bg-[#f2e8d8] px-2 py-0.5 text-[11px] font-medium text-[#7b5828]">
                    所属：{current.townshipName}
                  </span>
                  <span className="rounded-full border border-[#cfc0a3] bg-[#f7f2e7] px-2 py-0.5 text-[10px] font-medium text-[#7c7163]">
                    素白方印
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#7c7163]">{current.modernLocation}</p>
              </div>
            </div>

            {/* 纯音频赏析区（仅收听讲解，不设 2D 打卡任务） */}
            <div className="rounded-lg border border-[#dfd3bc] bg-[#f7f2e7] p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#1f1b16]">
                  <Headphones className="h-3.5 w-3.5 text-[#8c2d19]" />
                  <span>方志吟诵与镇街沿革讲解</span>
                </span>
                <span className="text-[11px] text-[#7c7163]">2D 仅供赏景听讲</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(
                  [
                    {
                      stepTitle: `① 《${current.name}》方志吟诵`,
                      audioId: current.narrationId,
                      btnLabel: '听吟诵',
                    },
                    {
                      stepTitle: `② 所属「${current.townshipName}」讲解`,
                      audioId: current.townshipNarrationId,
                      btnLabel: '听镇街',
                    },
                  ] as const
                ).map((item) => {
                  const isThisPlaying = narration.currentId === item.audioId && narration.playing;
                  const pct =
                    narration.currentId === item.audioId && narration.duration > 0
                      ? Math.min(100, Math.round((narration.currentTime / narration.duration) * 100))
                      : 0;
                  return (
                    <div
                      key={item.audioId}
                      className={`rounded-lg border px-2.5 py-2 space-y-1.5 ${
                        isThisPlaying
                          ? 'border-[#8c2d19]/50 bg-[#fdf7f2]'
                          : 'border-[#dfd7c8] bg-[#fcfaf6]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-[#1f1b16] truncate">
                            {item.stepTitle}
                          </div>
                          <div className="text-[10px] text-[#6b6054] font-mono">
                            {isThisPlaying && narration.duration > 0
                              ? `聆听中 ${Math.floor(narration.currentTime)}s / ${Math.ceil(narration.duration)}s`
                              : isThisPlaying
                                ? '正在播放讲解…'
                                : '点击试听音频讲解'}
                          </div>
                        </div>
                        <NarrationButton id={item.audioId} label={item.btnLabel} compact />
                      </div>
                      {narration.currentId === item.audioId && narration.duration > 0 && (
                        <div className="h-1 w-full overflow-hidden rounded-full bg-[#e4dac9]">
                          <div
                            className="h-full rounded-full bg-[#8c2d19] transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <blockquote className="rounded-lg border-l-2 border-[#8c2d19] bg-[#f7f2e7] px-3.5 py-2">
              <p className="font-editorial text-sm font-medium text-[#8c2d19]">「{current.poem}」</p>
              <footer className="mt-0.5 text-[11px] text-[#7c7163]">—— {current.poemSource}</footer>
            </blockquote>

            <p className="text-xs sm:text-sm leading-relaxed text-[#43392f]">{current.description}</p>

            {/* 2D 舆图定位按钮 */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  (onChoose ?? onClose)();
                  onLocate2D(current);
                }}
                className="w-full min-h-[42px] flex items-center justify-center gap-1.5 rounded-lg border border-[#cfc4b0] bg-[#f7f4ee] px-3 py-2 text-xs font-medium text-[#1f1b16] hover:bg-[#ede7dc] transition-colors cursor-pointer"
              >
                <MapPin className="h-3.5 w-3.5 text-[#8c2d19] shrink-0" />
                <span>2D 舆图定位</span>
              </button>
            </div>
            <p className="text-[11px] text-[#7c7163]">
              可随吟诵音频赏读康熙、乾隆间《沭阳县志》所录八景原诗与今地望考据，点击上方按钮即可落位 2D 沙盘。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
