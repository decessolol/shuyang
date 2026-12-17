import {createRoot} from 'react-dom/client';
import Volume from './volume/Volume';
import './index.css';

// Ignore uncaught errors injected by third-party browser extensions (e.g. video sniffers
// reading cross-origin parent frame location.href inside an iframe preview).
const isExtensionError = (filename?: string, stack?: string): boolean => {
  const extPattern = /(chrome-extension|moz-extension|safari-extension):\/\//i;
  return Boolean((filename && extPattern.test(filename)) || (stack && extPattern.test(stack)));
};

window.addEventListener(
  'error',
  (event) => {
    const stack = event.error instanceof Error ? event.error.stack : undefined;
    if (isExtensionError(event.filename, stack)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  },
  true,
);

window.addEventListener(
  'unhandledrejection',
  (event) => {
    const reason = event.reason;
    const stack = reason instanceof Error ? reason.stack : typeof reason === 'string' ? reason : undefined;
    if (isExtensionError(undefined, stack)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  },
  true,
);

createRoot(document.getElementById('root')!).render(<Volume />);
