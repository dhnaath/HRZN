import { PRODUCT_NAME, IS_MRDN } from "./core/product";
import './core/bootstrap';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './styles/shell-overrides.css';
import '../../../packages/design-system/fonts/react-font.css';
import '../../../packages/design-system/tokens/foundation.css';
import '../../../packages/design-system/materials/surfaces.css';
import '../../../packages/design-system/adapters/react.css';
import '../../../packages/design-system/accessibility/preferences.css';

// Suppress only benign ResizeObserver loop notifications caused by layout animations;
// all other runtime errors propagate normally to console and AppErrorBoundary.
if (typeof window !== 'undefined') {
  const isResizeObserverError = (val?: unknown): boolean => {
    if (!val) return false;
    const message =
      typeof val === 'string'
        ? val
        : val instanceof Error
          ? val.message
          : typeof val === 'object' && 'message' in val && typeof (val as {message?: unknown}).message === 'string'
            ? (val as {message: string}).message
            : String(val);
    return (
      message.includes('ResizeObserver loop completed with undelivered notifications') ||
      message.includes('ResizeObserver loop limit exceeded') ||
      message.includes('ResizeObserver loop')
    );
  };

  window.addEventListener(
    'error',
    (event) => {
      if (isResizeObserverError(event.message) || isResizeObserverError(event.error)) {
        event.stopImmediatePropagation();
        event.preventDefault();
      }
    },
    true,
  );

  window.addEventListener(
    'unhandledrejection',
    (event) => {
      if (isResizeObserverError(event.reason)) {
        event.stopImmediatePropagation();
        event.preventDefault();
      }
    },
    true,
  );
}

document.documentElement.dataset.sphereProduct = IS_MRDN ? 'mrdn' : 'hrzn';
document.title = IS_MRDN ? 'MRDN · Meridian | Sphere 360°' : 'HRZN · Horizon | Sphere 360°';
createRoot(document.getElementById('root')!).render(<App />);
