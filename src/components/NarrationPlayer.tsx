import React, { useMemo, useState, useSyncExternalStore } from 'react';
import { Headphones, Pause, Play, Search, Volume2, VolumeX, X } from 'lucide-react';
import {
  NARRATION_ITEMS,
  NARRATION_VOICE,
  type NarrationItem,
} from '../data/narrationManifest';
import {
  getNarrationState,
  setAutoFollow,
  subscribeNarration,
  toggleNarration,
} from '../utils/narrationPlayer';

export function useNarrationState() {
  return useSyncExternalStore(subscribeNarration, getNarrationState, getNarrationState);
}

function itemById(id: string): NarrationItem | undefined {
  return NARRATION_ITEMS.find((item) => item.id === id);
}

interface NarrationButtonProps {
  id: string;
  label?: string;
  compact?: boolean;
  className?: string;
}

/** 内联播放按钮：传入清单中的条目 id 即可播放对应预生成音频。 */
export const NarrationButton: React.FC<NarrationButtonProps> = ({
  id,
  label = '语音解说',
  compact = false,
  className = '',
}) => {
  const item = itemById(id);
  const state = useNarrationState();
  if (!item) return null;
  const active = state.currentId === item.id && state.playing;
  return (
    <button
      type="button"
      onClick={() => toggleNarration(item)}
      aria-label={active ? `停止${label}` : label}
      aria-pressed={active}
      title="中性播音腔 · 预生成音频"
      className={`narration-inline-btn ${compact ? 'min-h-[36px] px-2.5' : 'min-h-[40px] px-3'} rounded-md border text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
        active
          ? 'border-[#8c2d19] bg-[#8c2d19] text-[#fcfaf6]'
          : 'border-[#cfc4b0] bg-[#f7f4ee] text-[#1f1b16] hover:bg-[#ede7dc]'
      } ${className}`}
    >
      {active ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
      <span>{active ? '停止' : label}</span>
    </button>
  );
};

interface NarrationFollowToggleProps {
  compact?: boolean;
  className?: string;
}

/** 解说跟随开关：开启后点击沙盘上有音频的图标即自动播报对应解说。 */
export const NarrationFollowToggle: React.FC<NarrationFollowToggleProps> = ({
  compact = false,
  className = '',
}) => {
  const state = useNarrationState();
  return (
    <button
      type="button"
      onClick={() => setAutoFollow(!state.autoFollow)}
      aria-pressed={state.autoFollow}
      aria-label={state.autoFollow ? '关闭解说跟随' : '开启解说跟随'}
      title="解说跟随：打开后点沙盘图标自动播报，剧场按解说推进幕次"
      className={`narration-follow-btn min-h-[40px] px-2.5 rounded-md border text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
        state.autoFollow
          ? 'border-[#8c2d19] bg-[#8c2d19] text-[#fcfaf6]'
          : 'border-[#cfc4b0] bg-[#f7f4ee] text-[#574e44] hover:bg-[#ede7dc]'
      } ${className}`}
    >
      <Headphones className="w-3.5 h-3.5" />
      {!compact && <span>{state.autoFollow ? '解说跟随 · 开' : '解说跟随 · 关'}</span>}
    </button>
  );
};

interface NarrationLauncherProps {
  compact?: boolean;
  inMenu?: boolean;
}

/** 顶部入口：打开全站语音导览抽屉。inMenu 时作为「辅助」菜单的整行项展示。 */
export const NarrationLauncher: React.FC<NarrationLauncherProps> = ({ compact = false, inMenu = false }) => {
  const [open, setOpen] = useState(false);
  const state = useNarrationState();
  const categories = useMemo(
    () => Array.from(new Set(NARRATION_ITEMS.map((item) => item.category))),
    [],
  );
  const [category, setCategory] = useState<string>('全部');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NARRATION_ITEMS.filter((item) => {
      if (category !== '全部' && item.category !== category) return false;
      if (!q) return true;
      return `${item.title} ${item.subtitle || ''} ${item.category}`.toLowerCase().includes(q);
    });
  }, [category, query]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="打开全站语音导览"
        title={`全站语音导览 · ${NARRATION_ITEMS.length} 条 · ${NARRATION_VOICE}`}
        className={`narration-launch-btn min-h-[40px] px-2.5 rounded-md border border-[#cfc4b0] bg-[#f7f4ee] text-[11px] font-medium text-[#1f1b16] inline-flex items-center gap-1.5 hover:bg-[#ede7dc] cursor-pointer ${
          state.playing ? 'ring-1 ring-[#8c2d19]' : ''
        } ${inMenu ? 'w-full !bg-transparent !border-transparent !justify-start' : ''}`}
      >
        <Volume2 className="w-3.5 h-3.5" />
        <span>{inMenu ? '语音导览' : !compact ? '语音导览' : ''}</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-[120] flex justify-end items-end lg:items-stretch" role="dialog" aria-label="全站语音导览">
          <button
            type="button"
            aria-label="关闭语音导览"
            className="absolute inset-0 bg-[#1f1b16]/35 cursor-default"
            onClick={() => setOpen(false)}
          />
          {/* 移动端改底部 70dvh 抽屉，顶部仍留沙盘可见；桌面维持全高右侧抽屉 */}
          <div className="relative w-full max-w-[440px] h-[70dvh] lg:h-full bg-[#faf6ec] shadow-2xl border-t lg:border-t-0 lg:border-l border-[#dfd7c8] flex flex-col rounded-t-2xl lg:rounded-none overflow-hidden">
            <div className="flex items-start justify-between gap-3 px-4 py-3 border-b border-[#e6dfd2]">
              <div>
                <h2 className="text-sm font-semibold text-[#1f1b16] font-editorial">全站语音导览</h2>
                <p className="text-[10px] text-[#8c8070] mt-0.5">
                  共 {NARRATION_ITEMS.length} 条 · {NARRATION_VOICE} · 中性播音腔预生成音频
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="关闭语音导览"
                className="narration-inline-btn w-9 h-9 rounded-md hover:bg-[#ede7dc] text-[#574e44] cursor-pointer inline-flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-4 py-2.5 border-b border-[#e6dfd2]">
              <p className="px-3 py-2 rounded-md border border-[#d9cbb4] bg-[#f2eadb] text-[10.5px] leading-relaxed text-[#6b6054]">
                解说跟随开关统一放在页面顶部（耳机图标）。开启后点沙盘图标自动播报，剧场按解说推进幕次。
              </p>
            </div>

            <div className="px-4 py-3 space-y-2.5 border-b border-[#e6dfd2]">
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-md border border-[#cfc4b0] bg-white">
                <Search className="w-4 h-4 text-[#8c8070]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="搜索语音导览条目"
                  placeholder="搜索人物、遗址、时期、专题…"
                  className="w-full bg-transparent text-[13px] outline-none text-[#1f1b16]"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {['全部', ...categories].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    aria-pressed={category === cat}
                    className={`min-h-[34px] px-3 py-1.5 rounded-full border text-[12px] cursor-pointer ${
                      category === cat
                        ? 'border-[#8c2d19] bg-[#8c2d19] text-[#fcfaf6]'
                        : 'border-[#cfc4b0] bg-[#f7f4ee] text-[#574e44] hover:bg-[#ede7dc]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-2">
              {state.currentId && (
                <div className="mb-2 px-3 py-2 rounded-lg border border-[#d9cbb4] bg-[#f2eadb] text-[10.5px] text-[#574e44]">
                  正在播放：{itemById(state.currentId)?.title || state.currentId}
                  {state.playing ? '（播放中）' : '（已暂停）'}
                </div>
              )}
              <div className="divide-y divide-[#e8e1d3]" role="list" aria-label="语音导览条目列表">
                {filtered.map((item) => {
                  const active = state.currentId === item.id && state.playing;
                  return (
                    <div key={item.id} role="listitem" className="flex items-center gap-3 py-3">
                      <button
                        type="button"
                        onClick={() => toggleNarration(item)}
                        aria-label={active ? `停止播放${item.title}` : `播放${item.title}`}
                        className={`narration-inline-btn w-9 h-9 shrink-0 rounded-full border flex items-center justify-center cursor-pointer ${
                          active
                            ? 'border-[#8c2d19] bg-[#8c2d19] text-[#fcfaf6]'
                            : 'border-[#cfc4b0] bg-white text-[#8c2d19] hover:bg-[#f2eadb]'
                        }`}
                      >
                        {active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] font-medium text-[#1f1b16] leading-snug">
                          {item.title}
                        </div>
                        <div className="text-[12px] text-[#6b6054] leading-snug mt-0.5">
                          {item.category}
                          {item.subtitle ? ` · ${item.subtitle}` : ''}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {filtered.length === 0 && (
                <p className="py-8 text-center text-[11px] text-[#8c8070]">未找到匹配内容</p>
              )}
            </div>

            <div className="px-4 py-2.5 border-t border-[#e6dfd2] text-[12px] leading-relaxed text-[#6b6054]">
              所有音频均为预生成的本地静态 MP3，中性播音腔，无浏览器合成语音。
            </div>
          </div>
        </div>
      )}
    </>
  );
};
