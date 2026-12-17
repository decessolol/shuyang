import React, { useEffect, useRef, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { AccessibilityToggle } from './AccessibilityToggle';
import { NarrationFollowToggle, NarrationLauncher, useNarrationState } from './NarrationPlayer';
import { PWAInstallButton } from './PWAInstallButton';

interface AuxToolsMenuProps {
  compact?: boolean;
}

/** 语音与大字设置汇总：语音导览 / 解说跟随 / 长辈大字模式 / 安装应用。去晦涩扳手图标，长辈一眼认得。 */
export const AuxToolsMenu: React.FC<AuxToolsMenuProps> = ({ compact = false }) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const narrationState = useNarrationState();
  const hasActiveAudio = narrationState.autoFollow || narrationState.playing;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="语音与大字设置"
        title="语音导览 · 解说跟随 · 长辈大字模式 · 安装应用"
        className={`narration-launch-btn relative min-h-[36px] sm:min-h-[38px] px-2 sm:px-2.5 rounded-lg border border-[#cfc4b0] bg-[#f7f4ee] text-[11px] font-medium text-[#1f1b16] inline-flex items-center gap-1 hover:bg-[#ede7dc] cursor-pointer whitespace-nowrap ${
          open ? 'border-[#8c2d19] text-[#8c2d19]' : ''
        }`}
      >
        <SlidersHorizontal className="w-3.5 h-3.5 text-[#8c2d19]" />
        <span>{compact ? '语音' : '语音·大字'}</span>
        {hasActiveAudio && (
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 rounded-full bg-[#8c2d19] shrink-0"
          />
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="辅助工具"
          className="absolute right-0 top-full mt-1.5 z-50 w-[196px] rounded-lg border border-[#dfd7c8] bg-[#fcfaf6] shadow-xl p-1.5 space-y-0.5"
        >
          <NarrationLauncher inMenu />
          <NarrationFollowToggle inMenu />
          <AccessibilityToggle inMenu />
          <PWAInstallButton inMenu />
        </div>
      )}
    </div>
  );
};
