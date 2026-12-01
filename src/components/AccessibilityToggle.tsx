import React, { useSyncExternalStore } from 'react';
import { Accessibility } from 'lucide-react';
import {
  getA11yLarge,
  subscribeA11y,
  toggleA11yLarge,
} from '../utils/accessibility';

/** 长辈 / 投影模式开关：整体放大字号与触控区，状态跨页面持久化。inMenu 时作为「辅助」菜单整行项展示。 */
export const AccessibilityToggle: React.FC<{ inMenu?: boolean }> = ({ inMenu = false }) => {
  const large = useSyncExternalStore(subscribeA11y, getA11yLarge, getA11yLarge);
  return (
    <button
      type="button"
      onClick={toggleA11yLarge}
      aria-label={large ? '关闭长辈投影模式' : '开启长辈投影模式'}
      aria-pressed={large}
      title={large ? '长辈/投影模式已开启：字号与按钮已放大，点击恢复' : '长辈/投影模式：放大字号与按钮，适合投屏与长辈阅读'}
      className={`narration-launch-btn min-h-[40px] px-2.5 rounded-md border text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
        large
          ? 'border-[#8c2d19] bg-[#8c2d19] text-[#fcfaf6]'
          : 'border-[#cfc4b0] bg-[#f7f4ee] text-[#1f1b16] hover:bg-[#ede7dc]'
      } ${inMenu ? 'w-full !bg-transparent !border-transparent !justify-start' : ''}`}
    >
      <Accessibility className="w-3.5 h-3.5" />
      {inMenu && <span>长辈投影模式</span>}
    </button>
  );
};
