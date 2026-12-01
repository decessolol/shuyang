import React, { useEffect, useRef, useState } from 'react';
import { Wrench } from 'lucide-react';
import { AccessibilityToggle } from './AccessibilityToggle';
import { NarrationLauncher } from './NarrationPlayer';
import { PWAInstallButton } from './PWAInstallButton';

interface AuxToolsMenuProps {
  compact?: boolean;
}

/** 低频工具汇总：语音导览 / 长辈投影模式 / 安装应用。顶栏只留一个入口，点外部关闭。 */
export const AuxToolsMenu: React.FC<AuxToolsMenuProps> = ({ compact = false }) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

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
        aria-label="辅助工具"
        title="语音导览 · 长辈投影模式 · 安装应用"
        className={`narration-launch-btn min-h-[40px] px-2.5 rounded-md border border-[#cfc4b0] bg-[#f7f4ee] text-[11px] font-medium text-[#1f1b16] inline-flex items-center gap-1.5 hover:bg-[#ede7dc] cursor-pointer ${
          open ? 'border-[#8c2d19] text-[#8c2d19]' : ''
        }`}
      >
        <Wrench className="w-3.5 h-3.5" />
        {!compact && <span>辅助</span>}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="辅助工具"
          className="absolute right-0 top-full mt-1.5 z-50 w-[188px] rounded-lg border border-[#dfd7c8] bg-[#fcfaf6] shadow-xl p-1.5 space-y-0.5"
        >
          <NarrationLauncher inMenu />
          <AccessibilityToggle inMenu />
          <PWAInstallButton inMenu />
        </div>
      )}
    </div>
  );
};
