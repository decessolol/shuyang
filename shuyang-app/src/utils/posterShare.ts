/**
 * 海报导出与微信 / iOS 移动端兼容分享工具：
 * - 桌面端使用 Blob URL 触发稳定下载（避免超长 dataURL 截断）；
 * - 移动端优先检测 Web Share API (files)，支持一键唤起系统分享/存相册；
 * - 微信内置浏览器或不支持 share files 时自动回退，并由界面提示「长按上方海报直接保存相册」。
 */

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/data:([^;]+);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/png';
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

export function isWeChatOrIOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /MicroMessenger|iPhone|iPad|iPod/i.test(ua);
}

export function createBlobUrlFromDataUrl(dataUrl: string): string {
  return URL.createObjectURL(dataUrlToBlob(dataUrl));
}

export function downloadDataUrlViaBlob(dataUrl: string, filename: string): void {
  const blob = dataUrlToBlob(dataUrl);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = filename;
  link.href = url;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function sharePosterImage(
  dataUrl: string,
  filename: string,
  title: string,
): Promise<'shared' | 'fallback'> {
  if (typeof navigator === 'undefined' || !('share' in navigator)) {
    return 'fallback';
  }
  try {
    const blob = dataUrlToBlob(dataUrl);
    const file = new File([blob], filename, { type: blob.type || 'image/png' });
    const nav = navigator as Navigator & {
      canShare?: (data?: ShareData) => boolean;
    };
    if (nav.canShare && !nav.canShare({ files: [file] })) {
      return 'fallback';
    }
    await navigator.share({
      title,
      files: [file],
    });
    return 'shared';
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return 'shared';
    }
    return 'fallback';
  }
}
