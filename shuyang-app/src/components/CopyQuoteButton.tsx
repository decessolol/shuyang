import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyQuoteButtonProps {
  text: string;
  label?: string;
}

/** 复制引文按钮：点击后把原文写入剪贴板，带即时反馈与降级兜底。 */
export const CopyQuoteButton: React.FC<CopyQuoteButtonProps> = ({ text, label = '复制' }) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? '已复制引文' : `复制引文：${label}`}
      title="复制这条引文原文"
      className={`narration-inline-btn min-h-[34px] px-2 inline-flex items-center gap-1 rounded-md border text-[11px] font-medium cursor-pointer transition-colors ${
        copied
          ? 'border-[#2d5e43] bg-[#e2efe6] text-[#20503a]'
          : 'border-[#cfc4b0] bg-[#f7f4ee] text-[#574e44] hover:bg-[#ede7dc]'
      }`}
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      <span>{copied ? '已复制' : label}</span>
    </button>
  );
};
