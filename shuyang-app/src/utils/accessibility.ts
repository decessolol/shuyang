const STORAGE_KEY = 'shuyang-a11y-large';

let large = false;
try {
  large = typeof localStorage !== 'undefined' && localStorage.getItem(STORAGE_KEY) === '1';
} catch {
  large = false;
}

function apply() {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('a11y-large', large);
}
apply();

const listeners = new Set<() => void>();

export function subscribeA11y(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getA11yLarge() {
  return large;
}

export function toggleA11yLarge() {
  large = !large;
  try {
    localStorage.setItem(STORAGE_KEY, large ? '1' : '0');
  } catch {
    /* 隐私模式下忽略 */
  }
  apply();
  listeners.forEach((l) => l());
}
