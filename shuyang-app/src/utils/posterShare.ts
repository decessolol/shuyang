import { isMobileDevice } from '../roots/identity';
export function saveFile(file: File) {
  if (!isMobileDevice(navigator)) return;
  const link = document.createElement('a');
  const url = URL.createObjectURL(file);
  link.href = url;
  link.download = file.name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
export async function sharePosterImage(file: File) {
  if (!isMobileDevice(navigator) || !navigator.share) return false;
  try {
    if (navigator.canShare && !navigator.canShare({ files: [file] })) return false;
    await navigator.share({ title: '沭阳 · 家乡名片', files: [file] });
    return true;
  } catch (e) {
    return e instanceof DOMException && e.name === 'AbortError';
  }
}
