/**
 * 全站预生成语音播放器：统一使用一个 Audio 实例，避免多个按钮同时发声。
 *
 * 支持：
 * - 单通道互斥播放（playNarration / playNarrationById）
 * - 断点暂停与续播（pauseNarration / resumeNarration），避免剧场暂停后丢进度或停不掉
 * - 实时播放进度（currentTime / duration）供剧场字幕与迷你播控条联动
 * - 解说跟随（autoFollow）：开启后点击沙盘要素自动播报对应解说
 */
import { NARRATION_ITEMS, type NarrationItem } from '../data/narrationManifest';
import { recordCompletedNarration } from '../data/bajingData';

export interface NarrationState {
  playing: boolean;
  currentId: string | null;
  /** 当前条目可读标题（供全局迷你播控胶囊展示） */
  currentTitle: string | null;
  /** 解说跟随开关：点击沙盘要素自动播报对应解说 */
  autoFollow: boolean;
  /** 当前音频播放秒数与总时长（用于进度条与剧场字幕推进） */
  currentTime: number;
  duration: number;
  /** 微信 / iOS Safari 拦截非手势自动播放时置为 true，触发顶部/底部轻引导胶囊一键解锁 */
  blockedByAutoplay: boolean;
}

let audio: HTMLAudioElement | null = null;
let state: NarrationState = {
  ...{ playing: false, currentId: null, autoFollow: false },
  currentTitle: null,
  currentTime: 0,
  duration: 0,
  blockedByAutoplay: false,
};
const listeners = new Set<() => void>();
const endedListeners = new Set<(finishedId: string | null) => void>();
let isStarting = false;
let lastPlayRequest: { id: string; at: number } = { id: '', at: 0 };

function emit(next: NarrationState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function titleOf(id: string | null): string | null {
  if (!id) return null;
  return NARRATION_ITEMS.find((entry) => entry.id === id)?.title ?? null;
}

function ensureAudio(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio();
    audio.preload = 'none';
    audio.addEventListener('ended', () => {
      isStarting = false;
      const finishedId = state.currentId;
      // 完整听完（ended）才记入八景与所属镇街完播集印账本
      recordCompletedNarration(finishedId);
      emit({
        ...state,
        playing: false,
        currentId: null,
        currentTitle: null,
        currentTime: 0,
        duration: 0,
      });
      endedListeners.forEach((listener) => listener(finishedId));
    });
    audio.addEventListener('pause', () => {
      isStarting = false;
      if (state.playing) {
        emit({ ...state, playing: false });
      }
    });
    audio.addEventListener('play', () => {
      isStarting = false;
      emit({
        ...state,
        playing: true,
        blockedByAutoplay: false,
        duration: Number.isFinite(audio?.duration) ? audio!.duration : state.duration,
      });
    });
    audio.addEventListener('loadedmetadata', () => {
      if (audio && Number.isFinite(audio.duration)) {
        emit({ ...state, duration: audio.duration });
      }
    });
    audio.addEventListener('timeupdate', () => {
      if (!audio) return;
      const t = audio.currentTime || 0;
      const d = Number.isFinite(audio.duration) ? audio.duration : state.duration;
      if (Math.abs(t - state.currentTime) >= 0.25 || d !== state.duration) {
        emit({ ...state, currentTime: t, duration: d });
      }
    });
    audio.addEventListener('error', () => {
      isStarting = false;
      emit({
        ...state,
        playing: false,
        currentId: null,
        currentTitle: null,
        currentTime: 0,
        duration: 0,
      });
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

export function hasNarrationItem(id: string): boolean {
  return NARRATION_ITEMS.some((entry) => entry.id === id);
}

/** 解说跟随开关：只影响「点击沙盘是否自动播报」，不打断正在播放的音频。 */
export function setAutoFollow(on: boolean): void {
  if (state.autoFollow === on) return;
  emit({ ...state, autoFollow: on });
}

/** 仅暂停并保留当前 currentId 与播放进度，支持随后 resumeNarration() 断点续播。 */
export function pauseNarration(): void {
  isStarting = false;
  if (!audio) return;
  audio.pause();
  if (state.playing) {
    emit({ ...state, playing: false });
  }
}

/** 若当前有暂停中的条目（且可选匹配 id），从断点继续播放。返回是否成功续播。 */
export function resumeNarration(expectedId?: string): boolean {
  if (!audio || !state.currentId) return false;
  if (expectedId && state.currentId !== expectedId) return false;
  if (state.playing || isStarting) return true;
  isStarting = true;
  void audio.play().catch(() => {
    isStarting = false;
    emit({ ...state, playing: false });
  });
  return true;
}

export function stopNarration(): void {
  isStarting = false;
  lastPlayRequest = { id: '', at: 0 };
  if (!audio) {
    if (state.playing || state.currentId || state.blockedByAutoplay) {
      emit({
        ...state,
        playing: false,
        currentId: null,
        currentTitle: null,
        currentTime: 0,
        duration: 0,
        blockedByAutoplay: false,
      });
    }
    return;
  }
  audio.pause();
  audio.currentTime = 0;
  emit({
    ...state,
    playing: false,
    currentId: null,
    currentTitle: null,
    currentTime: 0,
    duration: 0,
    blockedByAutoplay: false,
  });
}

/** 微信 / iOS 浏览器拦截非手势播放时，由用户轻触解锁条调用此方法立即恢复播放。 */
export function unlockAndPlayPendingNarration(): void {
  if (!state.currentId) {
    if (state.blockedByAutoplay) emit({ ...state, blockedByAutoplay: false });
    return;
  }
  const element = ensureAudio();
  emit({ ...state, blockedByAutoplay: false });
  void element.play().catch(() => {
    emit({ ...state, playing: false, blockedByAutoplay: false });
  });
}

export function dismissAutoplayHint(): void {
  if (!state.blockedByAutoplay) return;
  emit({ ...state, blockedByAutoplay: false });
}

/**
 * @param force 解说跟随时为 true：同一条再次触发从头重播，而不是切换成停止。
 */
export function playNarration(item: NarrationItem, force = false): void {
  const element = ensureAudio();
  const now = Date.now();
  if (
    item.id === lastPlayRequest.id &&
    now - lastPlayRequest.at < 800 &&
    state.currentId === item.id &&
    (isStarting || state.playing)
  ) {
    return;
  }
  if (!force && state.currentId === item.id && (state.playing || isStarting)) {
    isStarting = false;
    element.pause();
    return;
  }
  lastPlayRequest = { id: item.id, at: now };
  isStarting = true;
  if (state.currentId === item.id) {
    element.currentTime = 0;
    emit({ ...state, currentTitle: item.title, currentTime: 0, blockedByAutoplay: false });
  } else {
    element.pause();
    element.src = item.file;
    emit({
      ...state,
      playing: false,
      currentId: item.id,
      currentTitle: item.title,
      currentTime: 0,
      duration: 0,
      blockedByAutoplay: false,
    });
  }
  void element.play().catch((err: unknown) => {
    isStarting = false;
    const isAutoplayBlocked =
      err instanceof DOMException
        ? err.name === 'NotAllowedError'
        : String(err).toLowerCase().includes('notallowed') ||
          String(err).toLowerCase().includes('user gesture');
    if (isAutoplayBlocked) {
      emit({
        ...state,
        playing: false,
        blockedByAutoplay: true,
      });
      return;
    }
    emit({
      ...state,
      playing: false,
      currentId: null,
      currentTitle: null,
      currentTime: 0,
      duration: 0,
      blockedByAutoplay: false,
    });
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

export { titleOf };
