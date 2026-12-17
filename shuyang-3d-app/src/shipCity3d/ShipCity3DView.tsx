import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Box,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  Gauge,
  Landmark,
  Sun,
  Waves,
  X,
} from 'lucide-react';
import { NarrationButton, stopSharedNarration } from '../components/NarrationPlayer';
import { ShipCityEngine } from './ShipCityEngine';
import {
  ATMOSPHERE_CONFIGS,
  CITY_CAMERA_PRESETS,
  CITY_LANDMARKS,
  FEATURED_CAMERA_PRESET_IDS,
  SHIP_CITY_UI_PALETTE,
  type AtmosphereMode,
  type CityCameraPresetId,
  type CityLandmarkInfo,
  type ProjectedLandmarkMarker,
} from './types';

const ATMOSPHERE_ORDER: AtmosphereMode[] = ['day', 'mist', 'dusk'];
const FEATURED_CAMERA_PRESETS = CITY_CAMERA_PRESETS.filter((p) =>
  FEATURED_CAMERA_PRESET_IDS.includes(p.id),
);

const CORE_PRIORITY_IDS = new Set([
  'lm_yamen',
  'lm_wenfeng_pagoda',
  'lm_wenmiao',
  'lm_chenghuang',
]);

function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export interface ShipCity3DViewProps {
  /** 从 2D 沙盘或档案卡带入的初始聚焦 3D 地标 ID */
  initialLandmarkId?: string | null;
  /** 从古沭八景折子带入的初始 3D 镜头预设 ID */
  initialPresetId?: CityCameraPresetId | null;
  /** 从古沭八景折子带入的初始气象氛围（如紫阳夕照→暮色残阳） */
  initialAtmosphere?: AtmosphereMode | null;
  /** 返回 2D 考据图（可选传回 siteId 以便 2D 自动打开该遗址档案） */
  onExitTo2D: (focusSiteId?: string) => void;
  /** 3D 内点选地标时同步写入主 App 考据足迹 */
  onExploreSite?: (siteId: string) => void;
}

export const ShipCity3DView: React.FC<ShipCity3DViewProps> = ({
  initialLandmarkId = null,
  initialPresetId = null,
  initialAtmosphere = null,
  onExitTo2D,
  onExploreSite,
}) => {
  const [webglSupported] = useState<boolean>(() => isWebGLAvailable());

  // === 全城沙盘引擎状态 ===
  const cityMountRef = useRef<HTMLDivElement | null>(null);
  const cityEngineRef = useRef<ShipCityEngine | null>(null);
  const initialFocusAppliedRef = useRef<boolean>(false);
  const [cityCamera, setCityCamera] = useState<CityCameraPresetId | null>(initialPresetId ?? 'overview');
  const [cityAtmosphere, setCityAtmosphere] = useState<AtmosphereMode>(initialAtmosphere ?? 'day');
  const [walkPaused, setWalkPaused] = useState(false);
  const [labelMode, setLabelMode] = useState<'key' | 'all' | 'off'>('key');
  const showLabels = labelMode !== 'off';
  const labelText = labelMode === 'key' ? '重点' : labelMode === 'all' ? '全部' : '关';
  const [cityLoadingPct, setCityLoadingPct] = useState<number>(0);
  const [detailReady, setDetailReady] = useState(false);
  const [cityLoadingStage, setCityLoadingStage] = useState<string>('正在载入清乾隆 1766 古船城沙盘…');
  const [cityError, setCityError] = useState<string | null>(null);
  const [markers, setMarkers] = useState<ProjectedLandmarkMarker[]>([]);
  const [selectedLandmark, setSelectedLandmark] = useState<CityLandmarkInfo | null>(null);
  const [compassNorthDeg, setCompassNorthDeg] = useState<number>(38.9);

  // 通用 UI 状态
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [titleExpanded, setTitleExpanded] = useState<boolean>(false);
  const [desktopAtmosOpen, setDesktopAtmosOpen] = useState<boolean>(false);
  const [mobilePanel, setMobilePanel] = useState<'none' | 'camera' | 'atmosphere'>('none');
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [lowPowerMode, setLowPowerMode] = useState(() => {
    try { return localStorage.getItem('sy_city_low_power') === 'on'; } catch { return false; }
  });
  const [floodMode, setFloodMode] = useState<'normal' | 'flood'>('normal');
  const [showGestureTip, setShowGestureTip] = useState<boolean>(true);
  const initialPresetRef = useRef<CityCameraPresetId | null>(initialPresetId);
  initialPresetRef.current = initialPresetId;
  const initialAtmosphereRef = useRef<AtmosphereMode | null>(initialAtmosphere);
  initialAtmosphereRef.current = initialAtmosphere;
  const onExploreSiteRef = useRef(onExploreSite);
  onExploreSiteRef.current = onExploreSite;

  useEffect(() => {
    if (!showGestureTip || cityLoadingPct < 100) return;
    const timer = window.setTimeout(() => setShowGestureTip(false), 5000);
    return () => window.clearTimeout(timer);
  }, [showGestureTip, cityLoadingPct]);

  const handleToggleLowPower = () => {
    const next = !lowPowerMode;
    setLowPowerMode(next);
    try { localStorage.setItem('sy_city_low_power', next ? 'on' : 'off'); } catch { /* session only */ }
    cityEngineRef.current?.setLowPowerMode(next);
  };

  const handleToggleFloodMode = () => {
    const next = floodMode === 'normal' ? 'flood' : 'normal';
    setFloodMode(next);
    cityEngineRef.current?.setFloodLevel(next);
  };

  const closeLandmarkCard = useCallback(() => {
    stopSharedNarration();
    setSelectedLandmark(null);
  }, []);

  const exitTo2DClean = useCallback(
    (focusSiteId?: string) => {
      stopSharedNarration();
      onExitTo2D(focusSiteId);
    },
    [onExitTo2D],
  );

  const focusLandmark = useCallback(
    (lm: CityLandmarkInfo) => {
      setSelectedLandmark((prev) => {
        if (prev && prev.id !== lm.id) stopSharedNarration();
        return lm;
      });
      setCityCamera(null);
      cityEngineRef.current?.flyTo(lm.cameraPos, lm.cameraTarget, 40);
      if (lm.siteId) {
        onExploreSiteRef.current?.(lm.siteId);
      }
    },
    [],
  );

  // 挂载全城沙盘引擎
  useEffect(() => {
    if (!webglSupported) return;
    const container = cityMountRef.current;
    if (!container) return;

    setCityLoadingPct(5);
    setDetailReady(false);
    setCityError(null);
    initialFocusAppliedRef.current = false;

    const engine = new ShipCityEngine(container, {
      onProgress: (pct, stage) => {
        setCityLoadingPct(pct);
        setCityLoadingStage(stage);
      },
      onDetailReady: () => setDetailReady(true),
      onLoaded: () => {
        setCityLoadingPct(100);
        if (!initialFocusAppliedRef.current) {
          const initAtmos = initialAtmosphereRef.current;
          const initPreset = initialPresetRef.current;
          if (initAtmos) {
            setCityAtmosphere(initAtmos);
            engine.setAtmosphere(initAtmos);
          }
          if (initialLandmarkId) {
            const targetLm = CITY_LANDMARKS.find((item) => item.id === initialLandmarkId);
            if (targetLm) {
              initialFocusAppliedRef.current = true;
              setSelectedLandmark(targetLm);
              setCityCamera(null);
              engine.flyTo(targetLm.cameraPos, targetLm.cameraTarget, 40);
              if (targetLm.siteId) onExploreSiteRef.current?.(targetLm.siteId);
            }
          } else if (initPreset) {
            initialFocusAppliedRef.current = true;
            setCityCamera(initPreset);
            engine.setCameraPreset(initPreset);
          }
        }
      },
      onError: (msg) => setCityError(msg),
      onMarkersUpdate: (projected) => setMarkers(projected),
      onLandmarkClick: (lmId) => {
        const lm = CITY_LANDMARKS.find((item) => item.id === lmId);
        if (lm) {
          setSelectedLandmark((prev) => {
            if (prev && prev.id !== lm.id) stopSharedNarration();
            return lm;
          });
          setCityCamera(null);
          engine.flyTo(lm.cameraPos, lm.cameraTarget, 40);
          if (lm.siteId) onExploreSiteRef.current?.(lm.siteId);
        }
      },
      onHeadingChange: (northDeg) => setCompassNorthDeg(northDeg),
      onPresetManualCancel: () => setCityCamera(null),
      onContextLost: () => setContextLost(true),
      onContextRestored: () => setContextLost(false),
    });
    cityEngineRef.current = engine;
    if (lowPowerMode) engine.setLowPowerMode(true);

    return () => {
      stopSharedNarration();
      engine.dispose();
      cityEngineRef.current = null;
    };
  }, [webglSupported, initialLandmarkId]);

  // 快捷键：H 收起控制栏，Esc 逐级退出地标卡 -> 2D
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (selectedLandmark) {
          closeLandmarkCard();
        } else {
          exitTo2DClean();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedLandmark, closeLandmarkCard, exitTo2DClean]);

  const handleSelectCityCamera = useCallback((id: CityCameraPresetId) => {
    stopSharedNarration();
    setWalkPaused(false);
    setSelectedLandmark(null);
    setCityCamera(id);
    cityEngineRef.current?.setCameraPreset(id);
  }, []);

  const handleSelectCityAtmosphere = useCallback((mode: AtmosphereMode) => {
    setCityAtmosphere(mode);
    cityEngineRef.current?.setAtmosphere(mode);
  }, []);

  const handleToggleLabels = useCallback(() => {
    const next = labelMode === 'key' ? 'all' : labelMode === 'all' ? 'off' : 'key';
    setLabelMode(next);
    cityEngineRef.current?.setLayerVisibility({
      landmarks: true, residential: true, crenellations: true, trees: true,
      labels: next !== 'off',
    });
  }, [labelMode]);

  // 屏幕空间地标防重叠避让：按选中 > 城门 > 核心古建 > 近距离优先，微调或隐藏次级重叠标签
  const declutteredMarkers = useMemo(() => {
    if (!showLabels || cityLoadingPct < 100 || markers.length === 0) return [];
    const viewport = cityMountRef.current;
    if (!viewport) return [];
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    const mobile = width < 768;
    const gateView = cityCamera === 'yingxun' || selectedLandmark?.id === 'gate_yingxun';
    const items = markers
      .filter((mk) => mk.visible)
      .map((mk) => {
        const lm = CITY_LANDMARKS.find((item) => item.id === mk.id);
        if (!lm) return null;
        const isSelected = selectedLandmark?.id === lm.id;
        if (labelMode === 'key' && !isSelected) {
          if (selectedLandmark || (gateView && lm.id !== 'gate_yingxun')) return null;
          if (cityCamera === 'overview' && !lm.id.startsWith('gate_') &&
              !['north_enemy_platform','lm_yamen'].includes(lm.id)) return null;
          if (cityCamera === 'streetPlan' || cityCamera === 'marketDetail' || cityCamera === 'hamlet' || cityCamera === 'village') return null;
          if (cityCamera === 'crossStreet' && lm.id !== 'lm_cross_street') return null;
          if (cityCamera === 'streetWalk' && mk.distance > 105) return null;
          if (cityCamera === 'chengjia' && !['lm_chengjia', 'lm_laifoan', 'gate_chenghui'].includes(lm.id)) return null;
          if (cityCamera === 'jukui' && !['gate_jukui', 'lm_wenmiao', 'lm_wenfeng_pagoda'].includes(lm.id)) return null;
          if (cityCamera === 'yamen' && !['lm_yamen', 'lm_chenghuang'].includes(lm.id)) return null;
        }
        const isGate = lm.category === '城门城防';
        const isCore = CORE_PRIORITY_IDS.has(lm.id);
        const priority =
          (isSelected ? 1000 : 0) +
          (isGate ? 200 : 0) +
          (isCore ? 120 : 0) -
          mk.distance * 0.01;
        return { mk, lm, isSelected, priority };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => b.priority - a.priority);

    const occupied: Array<{ left: number; right: number; top: number; bottom: number }> = [];
    const result: Array<{
      mk: ProjectedLandmarkMarker;
      lm: CityLandmarkInfo;
      offsetY: number;
    }> = [];

    for (const item of items) {
      const w = item.lm.name.length * 12 + 36;
      const h = 26;
      const offsets = item.isSelected ? [0] : [0, -28, 28];
      let chosenOffset: number | null = null;

      for (const oy of offsets) {
        const left = item.mk.x - w / 2 - 4;
        const right = item.mk.x + w / 2 + 4;
        const top = item.mk.y + oy - h - 4;
        const bottom = item.mk.y + oy + 4;
        // Keep the whole label inside the viewport, clear of controls and the gate roof.
        if (left < 4 || right > width - 4 || top < 8 || bottom > height - (mobile ? 86 : 66)) continue;
        if (top < 60 && left < (mobile ? width : 410)) continue;
        if (gateView && item.lm.id !== 'gate_yingxun' && !item.isSelected &&
            left < width * 0.65 && right > width * 0.35 && bottom > height * 0.28) continue;
        const collides = occupied.some(
          (b) => !(right <= b.left || left >= b.right || bottom <= b.top || top >= b.bottom),
        );
        if (!collides || item.isSelected) {
          occupied.push({ left, right, top, bottom });
          chosenOffset = oy;
          break;
        }
      }

      if (chosenOffset !== null && (labelMode !== 'key' || result.length < (mobile ? 4 : 6))) {
        result.push({ mk: item.mk, lm: item.lm, offsetY: chosenOffset });
      }
    }

    return result;
  }, [markers, labelMode, showLabels, cityLoadingPct, selectedLandmark, cityCamera]);

  // === 无 WebGL 时的降级提示 ===
  if (!webglSupported) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#f4efe4] p-6 text-center text-[#2c3436]">
        <div className="max-w-md rounded-xl border border-[#d6c9b4] bg-[#fbf8f0] p-6 shadow-xl">
          <h2 className="font-editorial text-lg font-semibold text-[#1f1b16]">当前环境暂不支持 3D 渲染</h2>
          <p className="mt-2 text-xs leading-relaxed text-[#574e44]">
            浏览器未启用硬件或软件 WebGL，无法加载清乾隆 1766 沭阳古船城实时三维沙盘。
          </p>
          <button
            type="button"
            onClick={() => onExitTo2D()}
            className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-[#8c2d19] px-4 py-2 text-xs font-medium text-[#fbf8f0] hover:bg-[#732312] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>返回 2D 考据沙盘</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="清乾隆三十一年沭阳古船城三维实景沙盘"
      className="fixed inset-0 z-50 h-[100dvh] w-screen overflow-hidden bg-[#f4efe4] select-none"
    >
      {/* WebGL 画布容器（touch-none 防止手机误触发整页拖拽） */}
      <div ref={cityMountRef} className="h-full w-full touch-none" aria-label="清乾隆三十一年沭阳古船城三维沙盘" />

      {/* 顶部左：2D 舆图 ↔ 3D 船城 分段开关 + 可折叠暖宣纸历史印章铭牌 */}
      <header className="pointer-events-none fixed top-[max(0.75rem,env(safe-area-inset-top))] left-3 sm:left-4 z-20 flex max-w-[calc(100vw-24px)] flex-wrap items-start gap-2">
        <div
          role="group"
          aria-label="2D 与 3D 船城视图切换"
          className="pointer-events-auto inline-flex items-center gap-0.5 rounded-xl border border-[#c8b28e] bg-[#fbf8f0]/94 p-1 shadow-[0_8px_22px_rgba(44,34,22,0.12)] ring-1 ring-inset ring-white/60 backdrop-blur-md"
        >
          <button
            type="button"
            aria-pressed="false"
            onClick={() => exitTo2DClean()}
            title="返回之前的舆图或搜索"
            className="flex min-h-[36px] md:min-h-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#574e44] transition-colors hover:bg-[#efe6d6] hover:text-[#1f1b16] cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#8c2d19]" />
            <span>2D 舆图</span>
          </button>
          <button
            type="button"
            aria-pressed="true"
            className="flex min-h-[36px] md:min-h-0 items-center gap-1.5 rounded-lg bg-[#8c2d19] px-2.5 py-1.5 text-xs font-semibold text-[#fbf8f0] shadow-xs whitespace-nowrap cursor-default"
          >
            <Box className="h-3.5 w-3.5" />
            <span>3D 船城</span>
          </button>
        </div>

        <div className="pointer-events-auto hidden sm:flex flex-col items-start">
          <button
            type="button"
            onClick={() => setTitleExpanded((v) => !v)}
            aria-expanded={titleExpanded}
            className="inline-flex items-center gap-2 rounded-xl border border-[#c8b28e] bg-[#fbf8f0]/94 px-3 py-2 shadow-[0_8px_22px_rgba(44,34,22,0.12)] ring-1 ring-inset ring-white/60 backdrop-blur-md transition-colors hover:bg-[#fbf8f0] cursor-pointer"
          >
            <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-[#8c2d19] font-editorial text-[10px] font-bold text-[#fbf8f0]">
              志
            </span>
            <span className="font-editorial text-sm font-bold tracking-wider text-[#1f1b16]">
              沭阳古船城 · 1766
            </span>
            {titleExpanded ? (
              <ChevronUp className="h-3.5 w-3.5 text-[#7d7265]" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-[#7d7265]" />
            )}
          </button>
          {titleExpanded && (
            <div className="mt-1.5 rounded-xl border border-[#d6c9b4] bg-[#fbf8f0]/94 px-3.5 py-2 text-[11px] text-[#4d4236] shadow-[0_8px_24px_rgba(44,34,22,0.12)] backdrop-blur-md">
              <div className="font-medium text-[#8c2d19]">清乾隆三十一年（1766）大砖城格局</div>
              <div className="mt-0.5 font-mono text-[10.5px] text-[#6b5e50]">
                砖城周 950 丈（3,042 m） · 一河三濠 · 四门无北门 · 城轴偏东南 38.9°
              </div>
            </div>
          )}
        </div>
      </header>

      {/* 首次进入轻量交互提示（5秒自动淡出，不打断浏览） */}
      {cityLoadingPct >= 100 && !detailReady && !cityError && (
        <div role="status" className="pointer-events-none absolute top-16 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#fcfaf6]/95 px-3 py-1.5 text-xs text-[#574e44]">
          已可游览，正在补充街巷…
        </div>
      )}
      {showGestureTip && detailReady && cityLoadingPct >= 100 && !selectedLandmark && (
        <div
          role="status"
          className="pointer-events-none fixed top-[calc(4.1rem+env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-20 rounded-full border border-[#d6c9b4] bg-[#fbf8f0]/92 px-3.5 py-1.5 text-[11px] text-[#574e44] shadow-[0_6px_20px_rgba(44,34,22,0.10)] backdrop-blur-md whitespace-nowrap"
        >
          拖动旋转 · 滚轮/双指缩放 · 点击建筑本体看史料 · 点罗盘回正北
        </div>
      )}

      {/* 全城模式：3D 投影地标交互标注层（60/30/10 宋式暖宣纸 + 屏幕空间防重叠避让） */}
      {showLabels && cityLoadingPct >= 100 && (
        <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
          {declutteredMarkers.map(({ mk, lm, offsetY }) => {
            const isSelected = selectedLandmark?.id === lm.id;
            const isGate = lm.category === '城门城防';
            const accentColor = isGate
              ? SHIP_CITY_UI_PALETTE.ochreAccent
              : SHIP_CITY_UI_PALETTE.slateMid;
            return (
              <button
                key={lm.id}
                type="button"
                onClick={() => focusLandmark(lm)}
                style={{
                  transform: `translate3d(${mk.x.toFixed(1)}px, ${(mk.y + offsetY).toFixed(1)}px, 0) translate(-50%, -100%)`,
                  backgroundColor: isSelected ? accentColor : 'rgba(251, 248, 240, 0.94)',
                  borderColor: isSelected ? '#fbf8f0' : accentColor,
                  color: isSelected ? '#fbf8f0' : SHIP_CITY_UI_PALETTE.inkText,
                }}
                className="pointer-events-auto absolute top-0 left-0 flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium shadow-[0_4px_12px_rgba(44,34,22,0.14)] backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: isSelected ? '#fbf8f0' : accentColor }}
                />
                <span>{lm.name}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* 地标考据浮卡（60/30/10 暖宣纸高亮风） */}
      {selectedLandmark && (
        <aside
          aria-label="船城地标考据面板"
          className="fixed z-30 border p-4 shadow-2xl backdrop-blur-md md:top-16 md:right-4 md:w-[min(372px,calc(100vw-32px))] md:rounded-xl max-md:inset-x-0 max-md:bottom-0 max-md:max-h-[62dvh] max-md:overflow-y-auto max-md:rounded-t-2xl max-md:border-b-0 max-md:pb-[calc(1rem+env(safe-area-inset-bottom))]"
          style={{
            backgroundColor: SHIP_CITY_UI_PALETTE.cardBg,
            borderColor: 'rgba(184, 93, 59, 0.35)',
            color: SHIP_CITY_UI_PALETTE.inkText,
          }}
        >
          <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-[#cfc4b2] md:hidden" aria-hidden="true" />
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="rounded px-2 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'rgba(184, 93, 59, 0.14)',
                    color: SHIP_CITY_UI_PALETTE.vermilionSeal,
                  }}
                >
                  {selectedLandmark.category}
                </span>
                <span className="font-mono text-[11px]" style={{ color: SHIP_CITY_UI_PALETTE.slateMid }}>
                  {selectedLandmark.kbId}
                </span>
              </div>
              <h2 className="mt-1.5 font-editorial text-lg font-semibold" style={{ color: SHIP_CITY_UI_PALETTE.inkText }}>
                {selectedLandmark.name}
              </h2>
              <p className="text-xs font-medium" style={{ color: SHIP_CITY_UI_PALETTE.ochreAccent }}>
                {selectedLandmark.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={closeLandmarkCard}
              className="rounded-md p-1.5 transition-colors cursor-pointer hover:bg-[#ede5d6]"
              style={{ color: SHIP_CITY_UI_PALETTE.slateMid }}
              aria-label="关闭地标考据卡片"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 text-xs leading-relaxed" style={{ color: SHIP_CITY_UI_PALETTE.inkText }}>
            {selectedLandmark.eraSummary}
          </p>

          <div
            className="mt-3 rounded-lg border px-3 py-2 text-[11px] leading-relaxed"
            style={{
              backgroundColor: SHIP_CITY_UI_PALETTE.paperBg,
              borderColor: 'rgba(125, 114, 101, 0.25)',
              color: SHIP_CITY_UI_PALETTE.woodMid,
            }}
          >
            <div className="flex items-center gap-1.5 font-semibold mb-1" style={{ color: SHIP_CITY_UI_PALETTE.inkText }}>
              <Landmark className="h-3.5 w-3.5" style={{ color: SHIP_CITY_UI_PALETTE.ochreAccent }} />
              <span>形制与考据口径</span>
            </div>
            {selectedLandmark.dimensionNote}
            {selectedLandmark.id === 'gate_yingxun' && (
              <div className="mt-1 font-mono text-[10px]" style={{ color: SHIP_CITY_UI_PALETTE.ochreAccent }}>
                复建总高并列口径：21.05 m / 20.7 m
              </div>
            )}
          </div>

          <details className="mt-3 rounded-lg bg-[#eee7da] px-3 py-2 text-xs leading-relaxed text-[#554b3d]">
            <summary className="cursor-pointer font-medium text-[#853822]">这处场景如何复原？</summary>
            <p className="mt-2">地名与沿革可在二维档案中核对。建筑细部、街面陈设与人物活动含推定或艺术补充。</p>
            {selectedLandmark.id === 'lm_wenmiao' && <p>可沿中轴分辨前庙与后学。此处用院落示意礼制空间，屋顶颜色与树木分布为场景补充。</p>}
            {selectedLandmark.id === 'lm_yamen' && <p>从照壁往内看大门、仪门与堂院。院落尺寸参照同类衙署，不能据此推定当年各房的精确位置。</p>}
            {selectedLandmark.id === 'lm_chengjia' && <p>旧址、院落记述与今天的地名可在详档中对读。岸线、陈设和画面里的船只采用示意布局。</p>}
            {selectedLandmark.id === 'gate_yingxun' && <p>南街的布幌用单字区分行业，店铺位置与人物活动为艺术补充。</p>}
            {selectedLandmark.id === 'gate_yingxun' && <p>1921 年地图用于参照位置。上列两种高度为现代复建资料，1766 年原门的准确高度待考。</p>}
          </details>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {selectedLandmark.siteId && (
              <NarrationButton
                id={`site_${selectedLandmark.siteId}`}
                label="听史志解说"
                compact
                className="!flex-1 !min-h-[36px] !bg-[#f4efe4] !border-[#cfc2ae] !text-[#2c3436] hover:!bg-[#ebe2d2]"
              />
            )}

            {(selectedLandmark.siteId || selectedLandmark.site2dId) && (
              <button
                type="button"
                onClick={() => exitTo2DClean(selectedLandmark.siteId || selectedLandmark.site2dId)}
                className="flex flex-1 min-h-[36px] items-center justify-center gap-1.5 rounded-md border px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap hover:bg-[#efe6d5]"
                style={{
                  borderColor: SHIP_CITY_UI_PALETTE.ochreAccent,
                  backgroundColor: 'rgba(184, 93, 59, 0.1)',
                  color: SHIP_CITY_UI_PALETTE.vermilionSeal,
                }}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>2D 考据详档</span>
              </button>
            )}
          </div>
        </aside>
      )}

      {/* 全城加载进度遮罩 */}
      {cityLoadingPct < 100 && !cityError && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#f4efe4]/94 p-6 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[#d6c9b4] bg-[#fbf8f0] p-6 shadow-[0_14px_36px_rgba(44,34,22,0.12)]">
            <div className="font-editorial text-base font-semibold text-[#1f1b16]">
              正在载入清乾隆 1766 沭阳古船城三维模型
            </div>
            <p className="mt-1.5 text-xs text-[#6b5e50]">{cityLoadingStage}</p>
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#e6dfd2]">
              <div
                className="h-full bg-[#8c2d19] transition-all duration-300"
                style={{ width: `${Math.max(8, cityLoadingPct)}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between font-mono text-[11px] text-[#7d7265]">
              <span>Draco 轻量化模型（本地缓存复用）</span>
              <span>{cityLoadingPct}%</span>
            </div>
          </div>
        </div>
      )}

      {/* 全城加载错误降级提示 */}
      {cityError && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#f4efe4]/94 p-6 text-center backdrop-blur-sm">
          <div className="max-w-md rounded-2xl border border-[#b85d3b]/40 bg-[#fbf8f0] p-6 shadow-xl">
            <h2 className="font-editorial text-lg font-semibold text-[#1f1b16]">3D 沙盘模型加载中断</h2>
            <p className="mt-2 text-xs leading-relaxed text-[#8c2d19]">{cityError}</p>
            <div className="mt-4 flex justify-center gap-2.5">
              <button
                type="button"
                onClick={() => onExitTo2D()}
                className="rounded-md bg-[#8c2d19] px-4 py-2 text-xs font-medium text-[#fbf8f0] hover:bg-[#732312] cursor-pointer"
              >
                返回 2D 沙盘
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WebGL 上下文丢失兜底 */}
      {contextLost && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#f4efe4]/96 p-6 text-center backdrop-blur-sm">
          <div className="max-w-sm rounded-2xl border border-[#d6c9b4] bg-[#fbf8f0] p-6 shadow-xl">
            <h2 className="font-editorial text-lg font-semibold text-[#1f1b16]">三维图形上下文已暂停</h2>
            <p className="mt-2 text-xs leading-relaxed text-[#574e44]">
              浏览器暂时释放了 WebGL 显存，请返回 2D 考据沙盘或重新进入 3D 视图。
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => onExitTo2D()}
                className="min-h-[42px] rounded-md bg-[#8c2d19] px-4 py-2 text-xs font-medium text-[#fbf8f0] hover:bg-[#732312] cursor-pointer"
              >
                返回 2D 考据沙盘
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 移动端专属暖宣纸 3 键轻胶囊（视角 / 气象 / 标注），省电画质收进气象面板底部 */}
      {!selectedLandmark && (
        <div className="lg:hidden fixed inset-x-0 bottom-0 z-20 flex flex-col items-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none">
          {mobilePanel !== 'none' && (
            <div className="pointer-events-auto mb-2 w-full max-w-md max-h-[calc(100dvh-96px)] overflow-y-auto rounded-2xl border border-[#d6c9b4] bg-[#fbf8f0]/95 p-3.5 text-[#2c3436] shadow-[0_10px_28px_rgba(44,34,22,0.14)] backdrop-blur-md">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#8c2d19]">
                  {mobilePanel === 'camera' ? `核心视角（${FEATURED_CAMERA_PRESETS.length} 处）` : '气象与画质'}
                </span>
                <button
                  type="button"
                  onClick={() => setMobilePanel('none')}
                  aria-label="收起面板"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#7d7265] hover:bg-[#efe6d6] hover:text-[#1f1b16] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {mobilePanel === 'camera' && (
                <div className="grid grid-cols-6 gap-1.5">
                  {FEATURED_CAMERA_PRESETS.map((preset) => {
                    const isActive = cityCamera === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          handleSelectCityCamera(preset.id);
                          setMobilePanel('none');
                        }}
                        className={`${preset.id === 'streetWalk' || preset.id === 'streetPlan' ? 'col-span-3' : 'col-span-2'} min-h-[40px] rounded-lg border px-2 py-2 text-xs font-medium transition-colors text-center truncate cursor-pointer ${
                          isActive
                            ? 'border-[#8c2d19] bg-[#8c2d19] text-[#fbf8f0]'
                            : 'border-[#dfd7c8] bg-[#f4efe4] text-[#2c3436] active:bg-[#e8decb]'
                        }`}
                      >
                        {preset.shortLabel || preset.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {mobilePanel === 'atmosphere' && (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-3 gap-1.5">
                    {ATMOSPHERE_ORDER.map((mode) => {
                      const cfg = ATMOSPHERE_CONFIGS[mode];
                      const isActive = cityAtmosphere === mode;
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => handleSelectCityAtmosphere(mode)}
                          className={`min-h-[40px] flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-medium transition-colors cursor-pointer ${
                            isActive
                              ? 'border-[#8c2d19] bg-[#8c2d19] text-[#fbf8f0]'
                              : 'border-[#dfd7c8] bg-[#f4efe4] text-[#2c3436] active:bg-[#e8decb]'
                          }`}
                        >
                          <span
                            className="inline-block h-2.5 w-2.5 rounded-xs shrink-0 border border-black/15"
                            style={{ backgroundColor: cfg.swatch }}
                          />
                          <span>{cfg.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleFloodMode}
                    className={`w-full min-h-[40px] flex items-center justify-between rounded-lg border px-3 py-2 text-xs transition-colors cursor-pointer ${
                      floodMode === 'flood'
                        ? 'border-[#2b5b6c]/60 bg-[#2b5b6c]/12 text-[#1e4250]'
                        : 'border-[#dfd7c8] bg-[#f4efe4] text-[#574e44]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <Waves className="h-3.5 w-3.5 text-[#2b5b6c]" />
                      <span>水文演进（平水基态 / 汛期高水）</span>
                    </span>
                    <span className="text-[11px] font-semibold">
                      {floodMode === 'flood' ? '汛期高水' : '平水基态'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleLowPower}
                    className={`w-full min-h-[40px] flex items-center justify-between rounded-lg border px-3 py-2 text-xs transition-colors cursor-pointer ${
                      lowPowerMode
                        ? 'border-[#2d5e43]/60 bg-[#2d5e43]/12 text-[#1f4731]'
                        : 'border-[#dfd7c8] bg-[#f4efe4] text-[#574e44]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <Gauge className="h-3.5 w-3.5 text-[#b85d3b]" />
                      <span>省电画质（限 30 帧，关闭阴影与动态人车）</span>
                    </span>
                    <span className="text-[11px] font-semibold">{lowPowerMode ? '已开' : '关闭'}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="pointer-events-auto grid w-full max-w-sm grid-cols-3 gap-1 rounded-2xl border border-[#d6c9b4] bg-[#fbf8f0]/94 p-1.5 shadow-[0_8px_24px_rgba(44,34,22,0.14)] backdrop-blur-md">
            <button
              type="button"
              onClick={() => setMobilePanel((p) => (p === 'camera' ? 'none' : 'camera'))}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium transition-colors cursor-pointer ${
                mobilePanel === 'camera' ? 'bg-[#8c2d19] text-[#fbf8f0]' : 'text-[#2c3436]'
              }`}
            >
              <Compass className="h-4 w-4" />
              <span>视角</span>
            </button>
            <button
              type="button"
              onClick={() => setMobilePanel((p) => (p === 'atmosphere' ? 'none' : 'atmosphere'))}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium transition-colors cursor-pointer ${
                mobilePanel === 'atmosphere' ? 'bg-[#8c2d19] text-[#fbf8f0]' : 'text-[#2c3436]'
              }`}
            >
              <Sun className="h-4 w-4" />
              <span>气象</span>
            </button>
            <button
              type="button"
              onClick={handleToggleLabels}
              aria-label={`标注·${labelText}，切换到${labelMode === 'key' ? '全部' : labelMode === 'all' ? '关闭' : '重点'}`}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium transition-colors cursor-pointer ${
                showLabels ? 'bg-[#f4efe4] text-[#8c2d19] font-semibold' : 'text-[#7d7265]'
              }`}
            >
              <Eye className="h-4 w-4" />
              <span>标注·{labelText}</span>
            </button>
          </div>
        </div>
      )}

      {/* 桌面端单行悬浮轻胶囊控制台（暖宣纸玻璃 · 视角 + 气象弹出 + 标注/省电） */}
      <div
        className="hidden lg:flex fixed bottom-4 left-1/2 z-20 flex-col items-center pointer-events-none transition-transform duration-300 ease-out"
        style={{
          transform: dockCollapsed ? 'translate(-50%, calc(100% - 28px))' : 'translate(-50%, 0)',
          maxWidth: '94vw',
        }}
      >
        {/* 气象弹出面板 */}
        {!dockCollapsed && desktopAtmosOpen && (
          <div className="pointer-events-auto mb-2 rounded-xl border border-[#d6c9b4] bg-[#fbf8f0]/96 p-2 shadow-[0_10px_28px_rgba(44,34,22,0.14)] backdrop-blur-md flex items-center gap-1.5">
            {ATMOSPHERE_ORDER.map((mode) => {
              const cfg = ATMOSPHERE_CONFIGS[mode];
              const isActive = cityAtmosphere === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    handleSelectCityAtmosphere(mode);
                    setDesktopAtmosOpen(false);
                  }}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'border-[#8c2d19] bg-[#8c2d19] text-[#fbf8f0]'
                      : 'border-[#dfd7c8] bg-[#f4efe4] text-[#2c3436] hover:bg-[#e8decb]'
                  }`}
                >
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-xs shrink-0 border border-black/15"
                    style={{ backgroundColor: cfg.swatch }}
                  />
                  <span>{cfg.label}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="pointer-events-auto flex items-center gap-1.5 rounded-2xl border border-[#d6c9b4] bg-[#fbf8f0]/92 px-2.5 py-1.5 shadow-[0_8px_24px_rgba(44,34,22,0.12)] backdrop-blur-md">
          <div className="flex items-center gap-0 xl:gap-1">
            {FEATURED_CAMERA_PRESETS.map((preset) => {
              const isActive = cityCamera === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  title={preset.label}
                  onClick={() => handleSelectCityCamera(preset.id)}
                  className={`px-1.5 xl:px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#8c2d19] text-[#fbf8f0] shadow-xs'
                      : 'text-[#4d4236] hover:bg-[#efe6d6] hover:text-[#1f1b16]'
                  }`}
                >
                  {preset.shortLabel || preset.label}
                </button>
              );
            })}
          </div>

          <div className="h-5 w-px bg-[#d6c9b4] shrink-0 mx-0.5" />

          <button
            type="button"
            onClick={() => setDesktopAtmosOpen((v) => !v)}
            aria-expanded={desktopAtmosOpen}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              desktopAtmosOpen
                ? 'bg-[#8c2d19] text-[#fbf8f0]'
                : 'text-[#4d4236] hover:bg-[#efe6d6] hover:text-[#1f1b16]'
            }`}
            title="切换气象氛围"
          >
            <span
              className="inline-block h-2.5 w-2.5 rounded-xs shrink-0 border border-black/15"
              style={{ backgroundColor: ATMOSPHERE_CONFIGS[cityAtmosphere].swatch }}
            />
            <span>{ATMOSPHERE_CONFIGS[cityAtmosphere].label}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleLabels}
            title="切换重点标注、全部标注与隐藏"
            aria-label={`标注·${labelText}，切换到${labelMode === 'key' ? '全部' : labelMode === 'all' ? '关闭' : '重点'}`}
            className={`flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showLabels
                ? 'bg-[#f4efe4] text-[#8c2d19] border border-[#b85d3b]/40'
                : 'text-[#7d7265] hover:bg-[#efe6d6]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>标注·{labelText}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleFloodMode}
            title="切换前沭河与三面护城河水位（平水基态 / 汛期高水）"
            aria-pressed={floodMode === 'flood'}
            className={`flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              floodMode === 'flood'
                ? 'bg-[#2b5b6c]/15 text-[#1e4250] border border-[#2b5b6c]/40'
                : 'text-[#574e44] hover:bg-[#efe6d6]'
            }`}
          >
            <Waves className="h-3.5 w-3.5" />
            <span>{floodMode === 'flood' ? '汛期' : '平水'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleLowPower}
            title="省电画质（限 30 帧，关闭实时阴影与动态人车）"
            aria-pressed={lowPowerMode}
            className={`flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              lowPowerMode
                ? 'bg-[#2d5e43]/15 text-[#1f4731] border border-[#2d5e43]/40'
                : 'text-[#574e44] hover:bg-[#efe6d6]'
            }`}
          >
            <Gauge className="h-3.5 w-3.5" />
            <span>{lowPowerMode ? '省电' : '画质'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setDesktopAtmosOpen(false);
              setDockCollapsed((c) => !c);
            }}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#7d7265] hover:bg-[#efe6d6] hover:text-[#1f1b16] transition-colors cursor-pointer shrink-0"
            title="收起/展开控制台 (快捷键 H)"
            aria-label={dockCollapsed ? '展开 3D 控制台' : '收起 3D 控制台'}
          >
            {dockCollapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {cityCamera === 'streetWalk' && !selectedLandmark && cityLoadingPct >= 100 && mobilePanel === 'none' && (
        <button type="button"
          onClick={() => {
            cityEngineRef.current?.setWalkPaused(!walkPaused);
            setWalkPaused(!walkPaused);
          }}
          className="fixed left-3 sm:left-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] md:bottom-20 z-20 rounded-full border border-[#b85d3b]/40 bg-[#fcfaf6]/95 px-4 min-h-[44px] text-sm text-[#873720] shadow-sm">
          {walkPaused ? '继续漫步' : '停下看看'}
        </button>
      )}

      {/* 右下角古典暖宣纸实时罗盘（含船城 38.9° 真实偏角，点击一键回正正北） */}
      {cityLoadingPct >= 100 && !selectedLandmark && mobilePanel === 'none' && (
        <button
          type="button"
          onClick={() => {
            setCityCamera(null);
            cityEngineRef.current?.resetNorth();
          }}
          title="实时地理罗盘（含船城 38.9° 真实偏角）· 点击一键回正正北"
          aria-label="古典实时罗盘：点击回正地理正北"
          className="fixed right-3 sm:right-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] md:bottom-20 z-20 flex h-12 w-12 items-center justify-center rounded-full border border-[#b85d3b]/45 bg-[#fbf8f0]/92 shadow-[0_6px_20px_rgba(44,34,22,0.12)] backdrop-blur-md transition-transform hover:scale-105 cursor-pointer"
        >
          <svg
            viewBox="0 0 48 48"
            className="h-10 w-10 transition-transform duration-150 ease-out"
            style={{ transform: `rotate(${compassNorthDeg.toFixed(1)}deg)` }}
            aria-hidden="true"
          >
            <circle cx="24" cy="24" r="21" fill="none" stroke="#b85d3b" strokeWidth="1" strokeOpacity="0.55" />
            <circle cx="24" cy="24" r="16" fill="none" stroke="#b85d3b" strokeWidth="0.6" strokeDasharray="2 2" strokeOpacity="0.45" />
            <text x="24" y="10.5" textAnchor="middle" fill="#8c2d19" fontSize="8" fontWeight="700" fontFamily="serif">
              北
            </text>
            <polygon points="24,13 27.5,24 24,22 20.5,24" fill="#a8382b" />
            <polygon points="24,35 27.5,24 24,26 20.5,24" fill="#6b7780" opacity="0.7" />
            <circle cx="24" cy="24" r="2.2" fill="#2c3436" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default ShipCity3DView;
