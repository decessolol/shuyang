/**
 * 全站预生成语音播放器：统一使用一个 Audio 实例，避免多个按钮同时发声。
 *
 * 解说跟随（autoFollow）：开关打开后，点击沙盘上的遗址 / 镇街 / 剧场幕次等
 * 有音频的要素会自动播报对应解说；剧场自动播映改由音频播完事件驱动切幕，
 * 避免 4.2 秒硬切把解说拦腰截断。
 */
import { NARRATION_ITEMS, type NarrationItem } from '../data/narrationManifest';

export interface NarrationState {
  playing: boolean;
  currentId: string | null;
  /** 解说跟随开关：点击沙盘要素自动播报对应解说 */
  autoFollow: boolean;
}

let audio: HTMLAudioElement | null = null;
let state: NarrationState = { playing: false, currentId: null, autoFollow: false };
const listeners = new Set<() => void>();
const endedListeners = new Set<(finishedId: string | null) => void>();

function emit(next: NarrationState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function ensureAudio(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio();
    audio.preload = 'none';
    audio.addEventListener('ended', () => {
      const finishedId = state.currentId;
      emit({ ...state, playing: false, currentId: null });
      endedListeners.forEach((listener) => listener(finishedId));
    });
    audio.addEventListener('pause', () => {
      if (state.playing) {
        emit({ ...state, playing: false });
      }
    });
    audio.addEventListener('play', () => {
      emit({ ...state, playing: true });
    });
    audio.addEventListener('error', () => {
      emit({ ...state, playing: false, currentId: null });
    });
  }
  return audio;
}

export function subscribeNarration(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** 订阅「一条解说播完」，供剧场按音频推进幕次。回调收到刚播完的条目 id。 */
export function subscribeNarrationEnded(listener: (finishedId: string | null) => void): () => void {
  endedListeners.add(listener);
  return () => endedListeners.delete(listener);
}

export function getNarrationState(): NarrationState {
  return state;
}

/** 解说跟随开关：只影响「点击沙盘是否自动播报」，不打断正在播放的音频。 */
export function setAutoFollow(on: boolean): void {
  if (state.autoFollow === on) return;
  emit({ ...state, autoFollow: on });
}

export function stopNarration(): void {
  if (!audio) return;
  audio.pause();
  audio.currentTime = 0;
  emit({ ...state, playing: false, currentId: null });
}

/**
 * @param force 解说跟随时为 true：同一条再次触发从头重播，而不是切换成停止。
 */
export function playNarration(item: NarrationItem, force = false): void {
  const element = ensureAudio();
  if (!force && state.currentId === item.id && state.playing) {
    element.pause();
    return;
  }
  if (state.currentId === item.id) {
    // 同一条目重新讲解：回到开头，避免接着上次的进度播
    element.currentTime = 0;
  } else {
    element.pause();
    element.src = item.file;
    emit({ ...state, playing: false, currentId: item.id });
  }
  void element.play().catch(() => {
    emit({ ...state, playing: false, currentId: null });
  });
}

/** 按清单 id 播放；返回 false 表示该要素没有预生成解说音频。 */
export function playNarrationById(id: string): boolean {
  const item = NARRATION_ITEMS.find((entry) => entry.id === id);
  if (!item) return false;
  playNarration(item, true);
  return true;
}

export function toggleNarration(item: NarrationItem): void {
  if (state.currentId === item.id && state.playing) {
    stopNarration();
  } else {
    playNarration(item);
  }
}
