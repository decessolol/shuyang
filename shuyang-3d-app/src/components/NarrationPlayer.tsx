import React, { useEffect, useState } from 'react';
import { Headphones, Pause } from 'lucide-react';

interface NarrationButtonProps {
  id: string;
  label?: string;
  compact?: boolean;
  className?: string;
}

type Listener = () => void;

let sharedAudio: HTMLAudioElement | null = null;
let currentId: string | null = null;
let isPlaying = false;
const listeners = new Set<Listener>();

function notify(): void {
  listeners.forEach((fn) => fn());
}

/** 停止并释放当前正在播放的史志解说音频 */
export function stopSharedNarration(): void {
  if (sharedAudio) {
    sharedAudio.pause();
    sharedAudio.src = '';
    sharedAudio = null;
  }
  const changed = currentId !== null || isPlaying;
  currentId = null;
  isPlaying = false;
  if (changed) notify();
}

function toggleAudio(id: string, onError: (msg: string) => void): void {
  if (typeof Audio === 'undefined') return;
  if (sharedAudio && currentId === id) {
    if (isPlaying) {
      sharedAudio.pause();
      isPlaying = false;
      notify();
    } else {
      void sharedAudio
        .play()
        .then(() => {
          isPlaying = true;
          notify();
        })
        .catch(() => onError('音频播放受阻'));
    }
    return;
  }

  if (sharedAudio) {
    sharedAudio.pause();
    sharedAudio.src = '';
  }

  const baseUrl = (import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/');
  const audio = new Audio(`${baseUrl}audio/narration/${encodeURIComponent(id)}.mp3`);
  sharedAudio = audio;
  currentId = id;
  isPlaying = false;
  notify();

  audio.addEventListener('ended', () => {
    if (sharedAudio === audio) {
      isPlaying = false;
      notify();
    }
  });
  audio.addEventListener('error', () => {
    if (sharedAudio === audio) {
      isPlaying = false;
      currentId = null;
      notify();
      onError('暂无对应解说音频');
    }
  });

  void audio
    .play()
    .then(() => {
      if (sharedAudio === audio) {
        isPlaying = true;
        notify();
      }
    })
    .catch(() => {
      if (sharedAudio === audio) {
        isPlaying = false;
        notify();
      }
      onError('音频播放受阻');
    });
}

/** 独立 3D 工程轻量解说播放按钮，仅播放本地 /audio/narration/<id>.mp3 */
export const NarrationButton: React.FC<NarrationButtonProps> = ({
  id,
  label = '语音解说',
  compact = false,
  className = '',
}) => {
  const [, forceUpdate] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const fn = () => forceUpdate((n) => n + 1);
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, []);

  const active = currentId === id && isPlaying;

  return (
    <button
      type="button"
      onClick={() => {
        setErrorMsg(null);
        toggleAudio(id, (msg) => setErrorMsg(msg));
      }}
      aria-label={active ? `停止${label}` : label}
      aria-pressed={active}
      title={errorMsg || '点击播放史志解说'}
      className={`narration-inline-btn ${compact ? 'min-h-[36px] px-2.5' : 'min-h-[40px] px-3'} rounded-md border text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
        active
          ? 'bg-[#8c2d19] border-[#8c2d19] text-[#fcfaf6]'
          : 'bg-[#fcfaf6] border-[#d8cebd] text-[#574e44] hover:border-[#8c2d19] hover:text-[#8c2d19]'
      } ${className}`}
    >
      {active ? <Pause className="w-3.5 h-3.5" /> : <Headphones className="w-3.5 h-3.5" />}
      <span>{errorMsg ? errorMsg : active ? '暂停解说' : label}</span>
    </button>
  );
};
