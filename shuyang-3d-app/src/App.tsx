import React, { useMemo, useState } from 'react';
import { ShipCity3DView } from './shipCity3d/ShipCity3DView';
import {
  ATMOSPHERE_CONFIGS,
  CITY_CAMERA_PRESETS,
  type AtmosphereMode,
  type CityCameraPresetId,
} from './shipCity3d/types';

function isAllowedReturnHostname(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (h === 'localhost' || h === '127.0.0.1' || h === '::1') return true;
  if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
  if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
  const m172 = /^172\.(\d{1,3})\.\d{1,3}\.\d{1,3}$/.exec(h);
  if (m172 && Number(m172[1]) >= 16 && Number(m172[1]) <= 31) return true;
  return false;
}

function getDefaultConfigured2dUrl(): string | null {
  try {
    const envObj = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    return envObj?.VITE_2D_APP_URL?.trim() || null;
  } catch {
    return null;
  }
}

export function sanitizeReturnUrl(
  raw: string | null,
  currentHostname: string | undefined = typeof window !== 'undefined' ? window.location.hostname : undefined,
  configured2dUrl: string | null | undefined = getDefaultConfigured2dUrl(),
): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    const targetHost = parsed.hostname.toLowerCase();
    if (currentHostname && targetHost === currentHostname.toLowerCase()) {
      return parsed.toString();
    }
    if (configured2dUrl) {
      try {
        const cfg = new URL(configured2dUrl);
        if (targetHost === cfg.hostname.toLowerCase()) {
          return parsed.toString();
        }
      } catch {
        /* 忽略无效配置 */
      }
    }
    if (isAllowedReturnHostname(targetHost)) {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export default function App() {
  const [notice, setNotice] = useState<string | null>(null);

  const launchParams = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const landmark = params.get('landmark')?.trim() || null;
    const rawPreset = params.get('preset')?.trim() || null;
    const rawAtmos = params.get('atmosphere')?.trim() || null;

    const validPresets = new Set<string>(CITY_CAMERA_PRESETS.map((p) => p.id));
    const validAtmos = new Set<string>(Object.keys(ATMOSPHERE_CONFIGS));

    const preset =
      rawPreset && validPresets.has(rawPreset) ? (rawPreset as CityCameraPresetId) : null;
    const atmosphere =
      rawAtmos && validAtmos.has(rawAtmos) ? (rawAtmos as AtmosphereMode) : null;
    const configured2dUrl = getDefaultConfigured2dUrl();
    const returnUrl =
      sanitizeReturnUrl(params.get('returnUrl')) ||
      sanitizeReturnUrl(configured2dUrl);

    return { landmark, preset, atmosphere, returnUrl };
  }, []);

  const handleExitTo2D = (focusSiteId?: string) => {
    if (launchParams.returnUrl) {
      const target = new URL(launchParams.returnUrl);
      if (focusSiteId) {
        target.searchParams.set('focusSite', focusSiteId);
      }
      window.location.assign(target.toString());
      return;
    }
    const homeTarget = new URL('/', window.location.origin);
    if (focusSiteId) {
      homeTarget.searchParams.set('focusSite', focusSiteId);
    }
    if (window.location.pathname !== '/' && window.location.pathname.startsWith('/3d')) {
      window.location.assign(homeTarget.toString());
      return;
    }
    if (window.history.length > 1) {
      window.history.back();
      return;
    }
    setNotice('当前为独立 3D 沙盘模式；配置 VITE_2D_APP_URL 或从 2D 舆图入口进入后即可一键返回 2D。');
    window.setTimeout(() => setNotice(null), 4000);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#f4efe4]">
      <ShipCity3DView
        initialLandmarkId={launchParams.landmark}
        initialPresetId={launchParams.preset}
        initialAtmosphere={launchParams.atmosphere}
        onExitTo2D={handleExitTo2D}
      />
      {notice && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[1200] rounded-lg border border-[#b85d3b]/40 bg-[#fbf8f0]/95 px-4 py-2 text-xs text-[#2c3436] shadow-md"
        >
          {notice}
        </div>
      )}
    </div>
  );
}
