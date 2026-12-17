import { Navigation, isGate, readerBack, setLocal, type ReaderRequest, type Page } from './volume/navigation';
import { SHUYANG_BAJING } from './data/bajingData';
import { cityReturn, trackReturn } from './utils/cityReturn';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Box,
  ChevronLeft,
  ChevronRight,
  Compass,
  Film,
  Flame,
  Info,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  ScrollText,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import { AuxToolsMenu } from './components/AuxToolsMenu';
import { NarrationUnlockToast, useNarrationState } from './components/NarrationPlayer';
import {
  subscribeNarration,
  subscribeNarrationEnded,
  getNarrationState,
  hasNarrationItem,
  pauseNarration,
  playNarrationById,
  resumeNarration,
  stopNarration,
} from './utils/narrationPlayer';
import {
  getExploredIds,
  getVisitedIds,
  recordExploration,
  subscribeCheckins,
} from './utils/checkinLedger';
import { CartographicMap, GateCalibrationRecord } from './components/CartographicMap';
import { OfflineIndicator } from './components/PWAInstallButton';
import { StoryTheaterStage } from './components/StoryTheaterStage';
import { SiteInspector } from './components/SiteInspector';

// 非首屏页签按需拆包，避免将全国地名表（chinaAdminPlaces/cityCoords）和次级视图打入首屏主 chunk
const DebateAndTopicsView = lazy(() =>
  import('./components/DebateAndTopicsView').then((m) => ({ default: m.DebateAndTopicsView }))
);
const GazetteerView = lazy(() =>
  import('./components/GazetteerView').then((m) => ({ default: m.GazetteerView }))
);
const RootsCardView = lazy(() =>
  import('./components/RootsCardView').then((m) => ({ default: m.RootsCardView }))
);
const BajingScrollModal = lazy(() =>
  import('./components/BajingScrollModal').then((m) => ({ default: m.BajingScrollModal }))
);
const GlobalQuickSearch = lazy(() =>
  import('./components/GlobalQuickSearch').then((m) => ({ default: m.GlobalQuickSearch }))
);
import { openExternalShipCity3D } from './utils/shipCity3dBridge';

function TabPanelFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-center min-h-[240px] px-6 py-12 text-sm text-[#7c7163] font-editorial"
    >
      正在载入档案视图…
    </div>
  );
}

import {
  AdminAreaMode,
  BaseMapStyle,
  BoatCityPeriodToggles,
  COMMERCIAL_PROSPERITY_ERAS,
  CommercialEraId,
  GazetteerJumpTarget,
  GazetteerTargetTab,
  HISTORICAL_SITES,
  HistoricalSite,
  MapJumpIntent,
  MapLayerMode,
  MapOverlayToggles,
  SHUYANG_ERAS,
} from './data/shuyangData';
import {
  BUILTIN_TOWNSHIPS_GEOJSON,
  TownshipGeoJsonFeature,
} from './data/shuyangTownshipsGeoJson';
import { HISTORICAL_STORYLINES } from './data/storyTheaterData';

type MainTab = 'map' | 'debate' | 'gazetteer' | 'roots';

const panelTitles = {map:'地图',roots:'家乡名片',debate:'考据专题',gazetteer:'县志人文'};
const books: GazetteerTargetTab[] = ['admin','figures','monuments','culture','data','bajing'];

export default function App({entry}: {entry: ReaderRequest}) {
  const resume = cityReturn.panel && cityReturn.panel.eraIndex < SHUYANG_ERAS.length ? cityReturn.panel : undefined;
  const {mode,id} = entry;
  const [back,backLabel] = readerBack(entry);
  const town = BUILTIN_TOWNSHIPS_GEOJSON.features.find(f=>f.properties.id===id)?.properties;
  const area = mode==='location' ? town : undefined;
  const site = (mode==='city' || mode==='compare') && isGate(id) ? HISTORICAL_SITES[id] : undefined;
  const storyEntry = HISTORICAL_STORYLINES.find(s=>s.id===id) ?? HISTORICAL_STORYLINES[0];
  const startTab = mode==='roots'||mode==='debate'||mode==='gazetteer' ? mode : 'map';
  const startLayer = mode==='story' ? 'theater' : site ? 'boatcity' : 'evolution';
  const openFile = mode==='city' && !!site;
  const scene = SHUYANG_BAJING.find(b=>b.id===id);
  const [entryModal, setEntryModal] = useState(!resume && (mode==='scenes'||mode==='search'));
  const closeModal = () => {
    setQuickSearchOpen(false);
    setBajingModalOpen(false);
    if (entryModal) location.hash=back;
  };
  const [activeTab, setActiveTab] = useState<MainTab>(resume?.activeTab ?? startTab);
  // 桌面档案栏折叠：档案面板停靠沙盘左侧，可整栏收起让沙盘占满宽度
  const [inspectorCollapsed, setInspectorCollapsed] = useState(resume?.inspectorCollapsed ?? (!openFile && !area));
  const [layerMode, setLayerMode] = useState<MapLayerMode>(resume?.layerMode ?? startLayer);
  const [baseMap, setBaseMap] = useState<BaseMapStyle>(resume?.baseMap ?? (mode==='compare' ? 'swipe' : 'vector'));
  const [adminAreaMode, setAdminAreaMode] = useState<AdminAreaMode>(resume?.adminAreaMode ?? 'townships');
  const [showFourBounds, setShowFourBounds] = useState<boolean>(resume?.showFourBounds ?? false);
  const [overlays, setOverlays] = useState<MapOverlayToggles>(resume?.overlays ?? {
    hydrologyAndRoads: true,
    // 先看治所与城门，其他专题可在图层面板单独打开。
    culturalLandmarks: mode!=='map' && mode!=='compare' && mode!=='water',
    historicRoutes: false,
    knowledgeLinks: false,
  });
  // 沂沭古水系默认只在矢量古图部分显示；勾选后矢量古图与高德实景上同时显示
  const [showHydrologyOnRealMap, setShowHydrologyOnRealMap] = useState(resume?.showHydrologyOnRealMap ?? false);
  const [boatCityToggles, setBoatCityToggles] = useState<BoatCityPeriodToggles>(resume?.boatCityToggles ?? {
    wall1512: false,
    wall1616: true,
    wall1766: false,
    moatAndModernStreets: true,
    // 今沭城街道默认不显示：需要古今叠层对照时由图层面板手动开启
    modernOverlayCompare: false,
  });

  // Evolution timeline state
  const [eraIndex, setEraIndex] = useState<number>(resume?.eraIndex ?? Math.max(0, SHUYANG_ERAS.findIndex(e=> mode==='water' ? (e.startYear??-5000)<=Number(id) && (e.endYear??2026)>=Number(id) : e.name==='清代')));
  const [eraMenuOpen, setEraMenuOpen] = useState<boolean>(false);

  // Commercial prosperity heatmap era state（已合并入 2D 船城视图，按需叠开关展示）
  const [boatCityProsperityOn, setBoatCityProsperityOn] = useState<boolean>(false);
  const [prosperityEraId, setProsperityEraId] = useState<CommercialEraId>('qing');

  // Story Theater state
  const [storylineId, setStorylineId] = useState<string>(resume?.storylineId ?? storyEntry.id);
  const [storyActIndex, setStoryActIndex] = useState<number>(resume?.storyActIndex ?? (Number.isInteger(entry.act) && storyEntry.acts[entry.act] ? entry.act : 0));
  const [theaterOverviewNonce, setTheaterOverviewNonce] = useState<number>(0);
  const prevNonTheaterLayerRef = useRef<MapLayerMode>('evolution');

  useEffect(() => {
    if (layerMode !== 'theater') {
      prevNonTheaterLayerRef.current = layerMode;
    }
  }, [layerMode]);

  const handleExitTheater = useCallback(() => {
    autoPlayBeforeSpeechRef.current = false;
    stopNarration();
    setIsAutoPlaying(false);
    setLayerMode(prevNonTheaterLayerRef.current || 'evolution');
    if (mode==='story') location.hash=back;
  }, [mode, back]);

  // Built-in 30-Township GeoJSON state (consumer-facing, no import/export clutter)
  const townshipCollection = BUILTIN_TOWNSHIPS_GEOJSON;
  const [selectedTownshipId, setSelectedTownshipId] = useState<string | null>(resume?.selectedTownshipId ?? area?.id ?? null);

  // 双轨足迹：到访(GPS)实心绿 / 考据(沙盘点选)浅绿，任一处写入都联动沙盘填色
  const [visitedIds, setVisitedIds] = useState<string[]>(() => getVisitedIds());
  const [exploredIds, setExploredIds] = useState<string[]>(() => getExploredIds());
  useEffect(
    () =>
      subscribeCheckins(() => {
        setVisitedIds(getVisitedIds());
        setExploredIds(getExploredIds());
      }),
    [],
  );

  // Cross-tab deep-link targets for Roots Card View & Gazetteer View
  const [rootsTargetTownshipId, setRootsTargetTownshipId] = useState<string | null>(town?.id ?? null);
  const [bajingModalOpen, setBajingModalOpen] = useState<boolean>(mode==='scenes');
  const [bajingInitialId, setBajingInitialId] = useState<string | null>(scene?.id ?? null);
  const [quickSearchOpen, setQuickSearchOpen] = useState<boolean>(resume?.quickSearchOpen ?? (mode==='search'));

  // 全局 Ctrl/Cmd + K 唤起古今地名一键搜索
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setQuickSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const [gazetteerTarget, setGazetteerTarget] = useState<{
    tab: GazetteerTargetTab;
    itemId?: string;
    nonce: number;
  } | null>(mode==='gazetteer' ? { tab: books.find(b=>b===id) ?? 'figures', nonce:1 } : null);

  const [overlayOpacity, setOverlayOpacity] = useState<number>(0.68);
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(resume?.selectedSiteId ?? (openFile ? id : null));
  const [mobileSheetOpen, setMobileSheetOpen] = useState<boolean>(resume?.mobileSheetOpen ?? (openFile || !!area));
  // 桌面端右侧联动面板：默认分屏对照（自动互斥收起左档案栏），可一键切宽屏深读
  const [rightDrawerWide, setRightDrawerWide] = useState<boolean>(false);
  // 沙盘展示密度：full=常规界面 / immersive=移动端全屏沉浸（移除易误触的 focus 档 3 秒隐藏顶栏）
  type ViewDensity = 'full' | 'immersive';
  const [viewDensity, setViewDensity] = useState<ViewDensity>('full');
  const isImmersive = viewDensity === 'immersive';
  const [dockCollapsed, setDockCollapsed] = useState(resume?.dockCollapsed ?? (startLayer!=='theater'));
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);
  // 商贸片区选中态：与地图 pin / 档案卡闭环
  const [selectedCommercialZoneId, setSelectedCommercialZoneId] = useState<string | null>(null);
  // 朗读期间暂停自动播映，读完再恢复，避免读一半被定时器切幕
  const autoPlayBeforeSpeechRef = useRef<boolean>(false);
  const [focusRequest, setFocusRequest] = useState<{
    coord: [number, number];
    zoom: number;
    nonce: number;
  } | null>(()=> {
    if(resume) return null;
    if(site) return {coord:site.coord, zoom:openFile ? 15.6 : 15, nonce:1};
    if(mode==='water') return {coord:[118.825,34.15],zoom:window.innerWidth<768?9.35:10.25,nonce:1};
    if(area) return {coord:area.center, zoom:area.kind==='street'?12.6:11.4, nonce:1};
    return null;
  });

  useEffect(()=>()=>{
    stopNarration();
    if(resume) { delete cityReturn.panel; delete cityReturn.view; delete cityReturn.query; }
  },[]);
  useEffect(()=>{
    if(layerMode==='theater' && activeTab==='map') setLocal('last','story/'+storylineId+'/'+storyActIndex);
  },[layerMode,activeTab,storylineId,storyActIndex]);

  // 解说跟随：全局开关，顶栏 / 导览抽屉 / 剧场控制条共用同一状态
  const { autoFollow, playing: narrationPlaying } = useNarrationState();
  const narrationState = useNarrationState();

  useEffect(() => trackReturn('panel', {
    activeTab, layerMode, baseMap, adminAreaMode,
    showFourBounds, overlays, boatCityToggles, eraIndex,
    selectedSiteId, selectedTownshipId, inspectorCollapsed, mobileSheetOpen,
    dockCollapsed, storylineId, storyActIndex, showHydrologyOnRealMap,
    quickSearchOpen
  }), [
    activeTab, layerMode, baseMap, adminAreaMode,
    showFourBounds, overlays, boatCityToggles, eraIndex,
    selectedSiteId, selectedTownshipId, inspectorCollapsed, mobileSheetOpen,
    dockCollapsed, storylineId, storyActIndex, showHydrologyOnRealMap,
    quickSearchOpen
  ]);

  const currentEra = SHUYANG_ERAS[eraIndex];

  const activeStoryline = useMemo(
    () => HISTORICAL_STORYLINES.find((s) => s.id === storylineId) || HISTORICAL_STORYLINES[0],
    [storylineId],
  );

  const selectedSite: HistoricalSite | null = useMemo(
    () => (selectedSiteId ? HISTORICAL_SITES[selectedSiteId] || null : null),
    [selectedSiteId],
  );

  const selectedTownship: TownshipGeoJsonFeature | null = useMemo(
    () =>
      selectedTownshipId
        ? townshipCollection.features.find((f) => f.properties.id === selectedTownshipId) || null
        : null,
    [selectedTownshipId, townshipCollection],
  );

  // Auto-play timer for BOTH Era Evolution AND Story Theater (有音频时让位于真实音频播完事件，绝不硬切腰斩解说)
  useEffect(() => {
    if (!isAutoPlaying) return;
    if (activeTab !== 'map' || (layerMode !== 'evolution' && layerMode !== 'theater')) {
      setIsAutoPlaying(false);
      return;
    }
    // 解说跟随时由音频播完事件推进；定时器硬切会把解说拦腰截断
    if (autoFollow) return;
    if (layerMode === 'theater') {
      const curAct = activeStoryline.acts[storyActIndex];
      if (curAct && hasNarrationItem(`story_${storylineId}_${curAct.id}`)) {
        return;
      }
      const timer = window.setInterval(() => {
        setStoryActIndex((prev) => (prev + 1) % activeStoryline.acts.length);
      }, 5200);
      return () => window.clearInterval(timer);
    }
    const curEra = SHUYANG_ERAS[eraIndex];
    if (curEra && hasNarrationItem(`era_${curEra.eraId}`)) {
      return;
    }
    const timer = window.setInterval(() => {
      setEraIndex((prev) => (prev + 1) % SHUYANG_ERAS.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, activeTab, layerMode, storylineId, storyActIndex, eraIndex, activeStoryline, autoFollow]);

  // 单通道播控同步：仅当手动点播「非当前剧场/沿革音频」时暂停自动播映，绝不反杀剧场/展卷推演自身播放
  const handleSpeechStart = useCallback(() => {
    const { autoFollow: following, currentId } = getNarrationState();
    const isTheaterActAudio =
      layerMode === 'theater' && !!currentId?.startsWith(`story_${storylineId}_`);
    const isEvolutionEraAudio =
      layerMode === 'evolution' && !!currentId?.startsWith('era_');
    const isFollowNarration =
      isTheaterActAudio ||
      isEvolutionEraAudio ||
      (following &&
        ((layerMode === 'theater' && !!currentId?.startsWith(`story_${storylineId}_`)) ||
          (layerMode === 'evolution' && !!currentId?.startsWith('era_'))));
    if (isFollowNarration) return;
    autoPlayBeforeSpeechRef.current = isAutoPlaying;
    if (isAutoPlaying) setIsAutoPlaying(false);
  }, [isAutoPlaying, layerMode, storylineId]);

  const handleSpeechEnd = useCallback(() => {
    if (autoPlayBeforeSpeechRef.current) {
      autoPlayBeforeSpeechRef.current = false;
      setIsAutoPlaying(true);
    }
  }, []);

  // 朗读同步放在 App 层：剧场进入 focus 档后档案面板不挂载，
  // 若继续由面板负责同步，手动点其他解说时播映会卡住。
  const narrationActiveRef = useRef(false);
  useEffect(() => {
    if (narrationPlaying && !narrationActiveRef.current) {
      narrationActiveRef.current = true;
      handleSpeechStart();
    } else if (!narrationPlaying && narrationActiveRef.current) {
      narrationActiveRef.current = false;
      handleSpeechEnd();
    }
  }, [narrationPlaying, handleSpeechStart, handleSpeechEnd]);

  // 音画同步：从全站导览抽屉点某条剧场幕朗读时，剧场自动切到该幕并让镜头飞过去。
  useEffect(() => {
    const syncActFromNarration = () => {
      const id = getNarrationState().currentId;
      if (!id || !id.startsWith('story_story_')) return;
      for (const story of HISTORICAL_STORYLINES) {
        const prefix = `story_${story.id}_`;
        if (!id.startsWith(prefix)) continue;
        const actId = id.slice(prefix.length);
        const idx = story.acts.findIndex((a) => a.id === actId);
        if (idx < 0) return;
        if (activeTab !== 'map' || layerMode !== 'theater') return;
        if (story.id !== storylineId) {
          setStorylineId(story.id);
        }
        setStoryActIndex(idx);
        return;
      }
    };
    return subscribeNarration(syncActFromNarration);
  }, [activeTab, layerMode, storylineId]);

  // 剧场/展卷推演音频驱动自动推进：一条解说播完无缝切下一幕/下一朝（不依赖解说跟随开关）
  useEffect(() => {
    if (!isAutoPlaying || activeTab !== 'map') return;
    return subscribeNarrationEnded((finishedId) => {
      if (layerMode === 'theater') {
        if (!finishedId || !finishedId.startsWith(`story_${storylineId}_`)) return;
        setStoryActIndex((prev) => (prev + 1) % activeStoryline.acts.length);
      } else if (layerMode === 'evolution') {
        if (!finishedId || !finishedId.startsWith('era_')) return;
        setEraIndex((prev) => (prev + 1) % SHUYANG_ERAS.length);
      }
    });
  }, [isAutoPlaying, activeTab, layerMode, storylineId, activeStoryline.acts.length]);

  // 幕次/朝代切换后播报当前条目。已在播同一条则跳过，避免被从头截断。
  useEffect(() => {
    if (!isAutoPlaying || activeTab !== 'map') return;
    const key =
      layerMode === 'theater' && activeStoryline.acts[storyActIndex]
        ? `story_${storylineId}_${activeStoryline.acts[storyActIndex].id}`
        : layerMode === 'evolution'
          ? `era_${SHUYANG_ERAS[eraIndex].eraId}`
          : null;
    if (!key) return;
    if (!hasNarrationItem(key)) return;
    const current = getNarrationState();
    if (current.playing && current.currentId === key) return;
    if (current.currentId === key && !current.playing) {
      resumeNarration(key);
      return;
    }
    playNarrationById(key);
  }, [
    isAutoPlaying,
    activeTab,
    layerMode,
    storylineId,
    storyActIndex,
    eraIndex,
    activeStoryline,
  ]);

  // 剧场/展卷推演统一「播放 / 暂停」中枢：彻底同步 UI 播映态与音频硬件，支持断点暂停续播与强接管旧音频
  const handleToggleAutoPlay = useCallback(() => {
    setIsAutoPlaying((prev) => {
      if (prev) {
        autoPlayBeforeSpeechRef.current = false;
        pauseNarration();
        return false;
      }
      autoPlayBeforeSpeechRef.current = false;
      const curAct = activeStoryline.acts[storyActIndex];
      const targetKey =
        layerMode === 'theater' && curAct
          ? `story_${storylineId}_${curAct.id}`
          : layerMode === 'evolution'
            ? `era_${SHUYANG_ERAS[eraIndex].eraId}`
            : null;
      const current = getNarrationState();
      if (targetKey && hasNarrationItem(targetKey)) {
        if (current.currentId === targetKey && !current.playing) {
          resumeNarration(targetKey);
        } else if (current.currentId !== targetKey) {
          stopNarration();
          playNarrationById(targetKey);
        }
      } else {
        stopNarration();
      }
      return true;
    });
  }, [activeStoryline.acts, storyActIndex, layerMode, storylineId, eraIndex]);

  useEffect(() => {
    if (activeTab !== 'map' && viewDensity !== 'full') {
      setViewDensity('full');
    }
  }, [activeTab, viewDensity]);

  // 从独立 3D 项目返回时通过 ?focusSite= 自动定位到对应船城遗址
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const focusSite = params.get('focusSite')?.trim();
    if (focusSite && HISTORICAL_SITES[focusSite]) {
      setActiveTab('map');
      setLayerMode('boatcity');
      setInspectorCollapsed(false);
      setSelectedSiteId(focusSite);
      setSelectedTownshipId(null);
      setFocusRequest({
        coord: HISTORICAL_SITES[focusSite].coord,
        zoom: 15.6,
        nonce: Date.now(),
      });
      setMobileSheetOpen(true);
      params.delete('focusSite');
      const nextSearch = params.toString();
      const cleanUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
      window.history.replaceState(null, '', cleanUrl);
    }
  }, []);

  // 治所沿革模式下支持键盘左右方向键快速翻阅历史时期
  useEffect(() => {
    if (activeTab !== 'map' || layerMode !== 'evolution' || quickSearchOpen || bajingModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setEraIndex((prev) => Math.max(0, prev - 1));
        setSelectedSiteId(null);
        setSelectedTownshipId(null);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setEraIndex((prev) => Math.min(SHUYANG_ERAS.length - 1, prev + 1));
        setSelectedSiteId(null);
        setSelectedTownshipId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, layerMode, quickSearchOpen, bajingModalOpen]);

  const handleToggleImmersive = useCallback(() => {
    setViewDensity((prev) => {
      const next = prev === 'immersive' ? 'full' : 'immersive';
      if (next === 'immersive') setMobileSheetOpen(false);
      return next;
    });
  }, []);

  const handleExitImmersive = useCallback(() => {
    setViewDensity('full');
  }, []);

  const handleCalibrateGate = useCallback((record: GateCalibrationRecord) => {
    const [lng, lat] = record.calibratedCoord;
    const [oldLng, oldLat] = record.previousCoord;
    console.group(
      `[城门坐标微调校准 · GCJ-02] ${record.name} (${record.siteId}) | 偏移 ${record.deltaMeters.toFixed(1)}m`,
    );
    console.log('原始坐标 (GCJ-02):', [oldLng, oldLat]);
    console.log('校准坐标 (GCJ-02):', [lng, lat]);
    console.log(
      '可复制源码片段 (shuyangData / BOAT_CITY_GATE_META):\n' +
        `coord: [${lng.toFixed(6)}, ${lat.toFixed(6)}], // ${record.name} (${record.siteId})`,
    );
    console.log('当前四城门全部校准快照 (GCJ-02):', record.allGates);
    console.groupEnd();
  }, []);

  const handleSelectEra = (index: number) => {
    setEraIndex(index);
    setSelectedSiteId(null);
    setSelectedTownshipId(null);
  };

  // 古典书卷横滑交互：拖拽卷面像展开手卷般平移，松手吸附居中到最近一朝；亦支持滚轮直接翻卷
  const eraScrollTrackRef = useRef<HTMLDivElement | null>(null);
  const eraFoldRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const eraDragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startScrollLeft: number;
  }>({ active: false, moved: false, startX: 0, startScrollLeft: 0 });
  const eraWheelLockRef = useRef<number>(0);
  const eraUserScrollingRef = useRef<boolean>(false);
  const eraScrollRafRef = useRef<number>(0);
  const eraScrollSnapTimerRef = useRef<number>(0);
  const eraProgrammaticUntilRef = useRef<number>(0);

  // 朝代变化时（点击按钮/键盘/推演），平滑将对应折页卷动至手卷正中；用户主动滑动过程中禁止反向抢夺滚动条
  useEffect(() => {
    if (activeTab !== 'map' || layerMode !== 'evolution' || dockCollapsed) return;
    if (eraUserScrollingRef.current) return;
    const track = eraScrollTrackRef.current;
    const fold = eraFoldRefs.current[eraIndex];
    if (!track || !fold) return;
    const targetLeft = Math.max(0, fold.offsetLeft - track.clientWidth / 2 + fold.offsetWidth / 2);
    if (Math.abs(track.scrollLeft - targetLeft) < 2) return;
    eraProgrammaticUntilRef.current = Date.now() + 420;
    track.scrollTo({ left: targetLeft, behavior: 'smooth' });
  }, [eraIndex, activeTab, layerMode, dockCollapsed]);

  const pickNearestEraIndex = useCallback((): number => {
    const track = eraScrollTrackRef.current;
    if (!track) return eraIndex;
    const centerX = track.scrollLeft + track.clientWidth / 2;
    let bestIdx = eraIndex;
    let bestDist = Infinity;
    eraFoldRefs.current.forEach((el, idx) => {
      if (!el) return;
      const elCenter = el.offsetLeft + el.offsetWidth / 2;
      const dist = Math.abs(elCenter - centerX);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }, [eraIndex]);

  const snapScrollToNearestEra = useCallback(() => {
    const track = eraScrollTrackRef.current;
    if (!track) return;
    const bestIdx = pickNearestEraIndex();
    if (bestIdx !== eraIndex) {
      handleSelectEra(bestIdx);
    }
    const fold = eraFoldRefs.current[bestIdx];
    if (fold) {
      const targetLeft = Math.max(0, fold.offsetLeft - track.clientWidth / 2 + fold.offsetWidth / 2);
      if (Math.abs(track.scrollLeft - targetLeft) >= 2) {
        eraProgrammaticUntilRef.current = Date.now() + 360;
        track.scrollTo({ left: targetLeft, behavior: 'smooth' });
      }
    }
  }, [eraIndex, pickNearestEraIndex]);

  // 沿革长卷原生滑动实时切换：滑过中线即刻切换对应朝代与地图，滚停后 140ms 轻柔居中吸附
  const handleEraScroll = useCallback(() => {
    if (Date.now() < eraProgrammaticUntilRef.current) return;
    eraUserScrollingRef.current = true;
    if (eraScrollRafRef.current) {
      window.cancelAnimationFrame(eraScrollRafRef.current);
    }
    eraScrollRafRef.current = window.requestAnimationFrame(() => {
      eraScrollRafRef.current = 0;
      const bestIdx = pickNearestEraIndex();
      if (bestIdx !== eraIndex) {
        handleSelectEra(bestIdx);
      }
    });
    window.clearTimeout(eraScrollSnapTimerRef.current);
    eraScrollSnapTimerRef.current = window.setTimeout(() => {
      eraUserScrollingRef.current = false;
      if (!eraDragRef.current.active) {
        snapScrollToNearestEra();
      }
    }, 140);
  }, [eraIndex, pickNearestEraIndex, snapScrollToNearestEra]);

  useEffect(() => {
    return () => {
      if (eraScrollRafRef.current) window.cancelAnimationFrame(eraScrollRafRef.current);
      window.clearTimeout(eraScrollSnapTimerRef.current);
    };
  }, []);

  const handleEraScrollPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const track = eraScrollTrackRef.current;
    if (!track) return;
    eraDragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startScrollLeft: track.scrollLeft,
    };
  };

  const handleEraScrollPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = eraDragRef.current;
    const track = eraScrollTrackRef.current;
    if (!d.active || !track) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 6) {
      d.moved = true;
      track.scrollLeft = d.startScrollLeft - dx;
    }
  };

  const handleEraScrollPointerUp = () => {
    const d = eraDragRef.current;
    if (!d.active) return;
    const wasMoved = d.moved;
    d.active = false;
    if (wasMoved) {
      snapScrollToNearestEra();
      window.setTimeout(() => {
        eraDragRef.current.moved = false;
      }, 60);
    }
  };

  useEffect(() => {
    const track = eraScrollTrackRef.current;
    if (!track || activeTab !== 'map' || layerMode !== 'evolution' || dockCollapsed) return;
    const onWheelNative = (e: WheelEvent) => {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 6) return;
      e.preventDefault();
      const now = Date.now();
      if (now - eraWheelLockRef.current < 140) return;
      eraWheelLockRef.current = now;
      if (delta > 0) {
        setEraIndex((prev) => Math.min(SHUYANG_ERAS.length - 1, prev + 1));
      } else {
        setEraIndex((prev) => Math.max(0, prev - 1));
      }
      setSelectedSiteId(null);
      setSelectedTownshipId(null);
    };
    track.addEventListener('wheel', onWheelNative, { passive: false });
    return () => track.removeEventListener('wheel', onWheelNative);
  }, [activeTab, layerMode, dockCollapsed]);

  // 移动端返回键（popstate）友好回退：依次关闭全局搜索/八景折子/底部档案抽屉/次级页签，避免一按返回直接离开网页
  const hasOverlayLayer =
    quickSearchOpen || bajingModalOpen || mobileSheetOpen || activeTab !== 'map';
  const navDepthRef = useRef<number>(0);
  // Keep a deep link as a single history entry. Only overlays opened within it add a back step.
  const wasOpen = useRef(hasOverlayLayer);
  const readerHash = useRef(location.hash);
  const backCloseRef = useRef<() => void>(() => {});
  backCloseRef.current = () => {
    if (quickSearchOpen) {
      setQuickSearchOpen(false);
    } else if (bajingModalOpen) {
      setBajingModalOpen(false);
    } else if (mobileSheetOpen) {
      setMobileSheetOpen(false);
    } else if (activeTab !== 'map') {
      setRightDrawerWide(false);
      setActiveTab('map');
    }
  };
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (hasOverlayLayer && !wasOpen.current && navDepthRef.current === 0) {
      navDepthRef.current = 1;
      window.history.pushState({ shuyangLayer: true }, '');
    } else if (!hasOverlayLayer && navDepthRef.current > 0) {
      navDepthRef.current = 0;
    }
    wasOpen.current = hasOverlayLayer;
  }, [hasOverlayLayer]);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = () => {
      if (readerHash.current !== location.hash) return;
      if (navDepthRef.current > 0) {
        navDepthRef.current = 0;
        backCloseRef.current();
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleChangeLayerMode = (mode: MapLayerMode) => {
    const normalizedMode: MapLayerMode =
      mode === 'songjiang'
        ? 'theater'
        : mode === 'prosperity'
          ? 'boatcity'
          : mode === 'territory'
            ? 'evolution'
            : mode;
    if (normalizedMode !== layerMode) {
      // 跨模式切换立即清空旧频道播映与残留音频，彻底杜绝沿革/单点语音串台到剧场
      autoPlayBeforeSpeechRef.current = false;
      setIsAutoPlaying(false);
      stopNarration();
    }
    setLayerMode(normalizedMode);
    setSelectedSiteId(null);
    setSelectedTownshipId(null);
    if (mode === 'prosperity') {
      setBoatCityProsperityOn(true);
    }
    if (mode === 'songjiang') {
      setStorylineId('story_songjiang');
      setStoryActIndex(0);
    }
    if (normalizedMode === 'theater') {
      // 切到剧场时展开底部画卷卡组，并保持沙盘视野不被手机大弹窗遮挡
      setMobileSheetOpen(false);
      setDockCollapsed(false);
    }
    if (mode === 'territory') {
      setAdminAreaMode('boundaries');
    }
    if (normalizedMode !== 'evolution' && normalizedMode !== 'theater') {
      setIsAutoPlaying(false);
    }
  };

  // Enforce >=1 active spatial reference across orthogonal AdminArea + Semantic Overlays
  const handleChangeAdminAreaMode = (mode: AdminAreaMode) => {
    setAdminAreaMode(mode);
    if (mode !== 'townships') {
      setSelectedTownshipId(null);
    }
    if (
      mode === 'none' &&
      !overlays.hydrologyAndRoads &&
      !overlays.culturalLandmarks &&
      !overlays.knowledgeLinks
    ) {
      setOverlays((prev) => ({ ...prev, hydrologyAndRoads: true }));
    }
  };

  const handleToggleOverlay = (key: keyof MapOverlayToggles) => {
    setOverlays((prev) => {
      const activeRefCount =
        (adminAreaMode !== 'none' ? 1 : 0) +
        (prev.hydrologyAndRoads ? 1 : 0) +
        (prev.culturalLandmarks ? 1 : 0) +
        (prev.historicRoutes ? 1 : 0) +
        (prev.knowledgeLinks ? 1 : 0);
      if (prev[key] && activeRefCount <= 1) {
        return prev;
      }
      return { ...prev, [key]: !prev[key] };
    });
  };

  const handleToggleBoatCityPeriod = (key: keyof BoatCityPeriodToggles) => {
    setBoatCityToggles((prev) => {
      const activeCount = Object.values(prev).filter(Boolean).length;
      if (prev[key] && activeCount <= 1) {
        return prev;
      }
      return { ...prev, [key]: !prev[key] };
    });
  };

  // 解说跟随：点沙盘要素即播报对应预生成解说；没有音频的要素静默跳过。
  // force=true 供镇街面域点选用：即使跟随关闭也播一次「点哪讲哪」的直接反馈。
  const autoSpeak = useCallback((id: string, force = false) => {
    if (!force && !getNarrationState().autoFollow) return;
    playNarrationById(id);
  }, []);

  const handleSelectSite = (site: HistoricalSite) => {
    setInspectorCollapsed(false);
    setSelectedTownshipId(null);
    setSelectedSiteId(site.id);
    setMobileSheetOpen(true);
    autoSpeak(`site_${site.id}`);
  };

  const handleSelectSiteById = (siteId: string) => {
    setInspectorCollapsed(false);
    const site = HISTORICAL_SITES[siteId];
    if (!site) return;
    setSelectedTownshipId(null);
    setSelectedSiteId(site.id);
    const zoom =
      site.category === 'gate' || site.category === 'wall-relic'
        ? 15.2
        : site.category === 'subdistrict'
          ? 12.2
          : 11.6;
    setFocusRequest({ coord: site.coord, zoom, nonce: Date.now() });
    setMobileSheetOpen(true);
    autoSpeak(`site_${site.id}`);
  };

  const handleSelectTownship = (feature: TownshipGeoJsonFeature) => {
    setInspectorCollapsed(false);
    setSelectedSiteId(null);
    setSelectedTownshipId(feature.properties.id);
    // 沙盘点选记为「考据足迹」：与 GPS 到访分开，不计次数、不触成就
    recordExploration(feature.properties.id);
    if (adminAreaMode !== 'townships') {
      setAdminAreaMode('townships');
    }
    setFocusRequest({
      coord: feature.properties.center,
      zoom: feature.properties.kind === 'street' ? 12.5 : 11.4,
      nonce: Date.now(),
    });
    setMobileSheetOpen(true);
    // 点乡镇即播一次讲解（不受解说跟随开关限制），解决「点了没讲解」
    autoSpeak(`township_${feature.properties.id}`, true);
  };

  const handleOpenRootsForTownship = (townshipId: string) => {
    setRootsTargetTownshipId(townshipId);
    setMobileSheetOpen(false);
    setActiveTab('roots');
  };

  const handleJumpToGazetteer = useCallback((target: GazetteerJumpTarget) => {
    setGazetteerTarget({
      tab: target.tab,
      itemId: target.itemId,
      nonce: Date.now(),
    });
    setMobileSheetOpen(false);
    setViewDensity('full');
    setActiveTab('gazetteer');
  }, []);

  const handleSelectStoryline = (id: string) => {
    autoPlayBeforeSpeechRef.current = false;
    stopNarration();
    setStorylineId(id);
    setStoryActIndex(0);
    setTheaterOverviewNonce((n) => n + 1);
    setSelectedSiteId(null);
    setSelectedTownshipId(null);
    setIsAutoPlaying(false);
  };

  /**
   * 切幕统一入口。fromDock=true 表示从沙盘底部的「上一幕/下一幕」切幕：
   * 保留沙盘视野、不弹档案抽屉；fromDock=false（地图幕次 pin / 档案卡）才展开档案。
   * 手动切幕视为接管控制权，先停掉自动播映与旧幕残留语音，避免抢夺幕次或旧声串台。
   */
  const handleSelectStoryAct = (idx: number, fromDock = false) => {
    const wasPlaying = isAutoPlaying;
    autoPlayBeforeSpeechRef.current = false;
    stopNarration();
    setStoryActIndex(idx);
    setSelectedSiteId(null);
    setSelectedTownshipId(null);
    if (isAutoPlaying) setIsAutoPlaying(false);
    // 手机端切幕保持清爽地图视野，不再自动弹出遮挡画面的底部大弹窗（需看全文时再点「解说」）
    if (!fromDock && typeof window !== 'undefined' && window.innerWidth >= 1024) {
      setMobileSheetOpen(true);
    }
    const act = activeStoryline.acts[idx];
    if (act) {
      if (wasPlaying) {
        playNarrationById(`story_${activeStoryline.id}_${act.id}`);
      } else {
        autoSpeak(`story_${activeStoryline.id}_${act.id}`);
      }
    }
  };

  // 商贸片区点选闭环：App 持有选中态，移动端展开档案；解说仍走 zone_<id>_<era>
  const handleSelectCommercialZone = (zoneId: string) => {
    setInspectorCollapsed(false);
    setSelectedCommercialZoneId(zoneId);
    setSelectedSiteId(null);
    setSelectedTownshipId(null);
    setMobileSheetOpen(true);
    autoSpeak(`zone_${zoneId}_${prosperityEraId}`);
  };

  const handleOpenOnMap = (intent: MapJumpIntent) => {
    setInspectorCollapsed(false);
    setActiveTab('map');
    setIsAutoPlaying(false);
    setSelectedTownshipId(null);

    if (intent.baseMap) {
      setBaseMap(intent.baseMap);
    }
    if (intent.adminAreaMode) {
      setAdminAreaMode(intent.adminAreaMode);
    }

    const normalizedLayer: MapLayerMode =
      intent.layer === 'songjiang'
        ? 'theater'
        : intent.layer === 'prosperity'
          ? 'boatcity'
          : intent.layer === 'territory'
            ? 'evolution'
            : intent.layer;
    if (intent.layer === 'prosperity') {
      setBoatCityProsperityOn(true);
    }
    if (intent.layer === 'territory' && !intent.adminAreaMode && !intent.townshipId) {
      setAdminAreaMode('boundaries');
    }

    if (normalizedLayer === 'theater') {
      setLayerMode('theater');
      setDockCollapsed(false);
      const targetStoryId =
        intent.storylineId || (intent.layer === 'songjiang' ? 'story_songjiang' : storylineId);
      setStorylineId(targetStoryId);
      const story =
        HISTORICAL_STORYLINES.find((s) => s.id === targetStoryId) || HISTORICAL_STORYLINES[0];
      const nextActIdx =
        typeof intent.storyActIndex === 'number'
          ? Math.max(0, Math.min(story.acts.length - 1, intent.storyActIndex))
          : intent.siteId
            ? Math.max(0, story.acts.findIndex((a) => a.linkedSiteId === intent.siteId))
            : 0;
      setStoryActIndex(nextActIdx);
      setTheaterOverviewNonce((n) => n + 1);
      setSelectedSiteId(null);
      setMobileSheetOpen(false);
      const targetAct = story.acts[nextActIdx];
      if (targetAct) {
        setIsAutoPlaying(true);
        playNarrationById(`story_${story.id}_${targetAct.id}`);
      }
      return;
    }

    setLayerMode(normalizedLayer);

    if (intent.eraId) {
      const matchedEraIdx = SHUYANG_ERAS.findIndex((e) => e.eraId === intent.eraId);
      if (matchedEraIdx >= 0) setEraIndex(matchedEraIdx);
    }

    if (intent.townshipId) {
      const matched = townshipCollection.features.find(
        (f) => f.properties.id === intent.townshipId,
      );
      if (matched) {
        setAdminAreaMode('townships');
        setSelectedSiteId(null);
        setSelectedTownshipId(matched.properties.id);
        // 外部「沙盘定位」跳到镇街同样记一笔考据足迹
        recordExploration(matched.properties.id);
        setFocusRequest({
          coord: matched.properties.center,
          zoom: matched.properties.kind === 'street' ? 12.6 : 11.4,
          nonce: Date.now(),
        });
        setMobileSheetOpen(true);
        return;
      }
    }

    if (intent.siteId && HISTORICAL_SITES[intent.siteId]) {
      const site = HISTORICAL_SITES[intent.siteId];
      if (site.category === 'cultural') {
        setOverlays((prev) => ({ ...prev, culturalLandmarks: true }));
      }
      if (normalizedLayer === 'evolution') {
        const matchedIdx = SHUYANG_ERAS.findIndex((e) => e.activeSites.includes(intent.siteId!));
        if (matchedIdx >= 0) setEraIndex(matchedIdx);
      }
      setSelectedSiteId(intent.siteId);
      const zoom =
        site.category === 'gate' || site.category === 'wall-relic'
          ? 15.2
          : site.category === 'subdistrict'
            ? 12.4
            : 11.6;
      setFocusRequest({ coord: site.coord, zoom, nonce: Date.now() });
      setMobileSheetOpen(true);
    } else {
      setSelectedSiteId(null);
    }
  };

  // 桌面端右栏内的「沙盘定位」：普通要素只聚焦左侧舆图，但「时空剧场」跳转必须切回地图剧场态展开剧目与导览
  const handlePanelOpenOnMap = (intent: MapJumpIntent) => {
    const isDesktop =
      typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;
    const isTheaterJump = intent.layer === 'theater' || intent.layer === 'songjiang';
    const panelTab = activeTab;
    handleOpenOnMap(intent);
    if (isDesktop && !isTheaterJump) {
      setActiveTab(panelTab);
      setMobileSheetOpen(false);
    }
  };

  const currentStoryAct = activeStoryline.acts[storyActIndex] || activeStoryline.acts[0];

  const activeCommercialEra =
    COMMERCIAL_PROSPERITY_ERAS.find((e) => e.id === prosperityEraId) ||
    COMMERCIAL_PROSPERITY_ERAS[1];

  const theaterOpen = activeTab === 'map' && layerMode === 'theater' && !!currentStoryAct;
  const currentPage:Page = activeTab==='map'?'read/map':activeTab==='roots'?'towns':'library';
  const modalOpen = theaterOpen || quickSearchOpen || bajingModalOpen;
  return (
    <div
      data-density={viewDensity}
      className={`app-shell paper-canvas-bg h-[100dvh] w-full flex flex-col text-[#1f1b16] overflow-hidden ${
        isImmersive ? '' : 'pt-safe'
      }`}
    >
      {/* Desktop 3-Zone Top Bar (>= 1024px) */}
      {!isImmersive && (
      <header inert={modalOpen} className="hidden lg:flex items-center justify-between gap-8 h-14 px-6 paper-glass-bar border-b border-[#d6c9b4] shadow-[0_2px_12px_rgba(44,34,22,0.06)] shrink-0 z-30">
        <button
          type="button"
          onClick={() => {location.hash=back}}
          className="vol-brand" title={'返回'+backLabel}
        >
          <span>沭</span>{backLabel==='首页'?'沭阳风物长卷':'返回'+backLabel}
        </button>
        <Navigation current={currentPage}/>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setQuickSearchOpen(true)}
            className="min-h-[36px] px-2.5 rounded-lg border border-[#dfd7c8] bg-[#f7f4ee] hover:bg-[#ede7dc] text-xs font-medium text-[#574e44] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            title="全局搜索古今地名、遗址、镇街、旧乡、八景与人物（Ctrl+K）"
            aria-label="全局搜索"
          >
            <Search className="w-3.5 h-3.5 text-[#8c2d19]" />
            <span>搜地名</span>
            <kbd className="hidden xl:inline rounded bg-[#e8e0d2] px-1 text-[10px] font-mono text-[#7c7163]">⌘K</kbd>
          </button>
          <button
            type="button"
            onClick={() => openExternalShipCity3D()}
            className="min-h-[36px] px-3 rounded-lg bg-[#8c2d19] hover:bg-[#732312] text-xs font-semibold text-[#fcfaf6] inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            title="前往清乾隆三十一年（1766）沭阳古船城独立 3D 实景沙盘"
          >
            <Box className="w-3.5 h-3.5" />
            <span>3D 船城</span>
          </button>
          <AuxToolsMenu />
        </div>
      </header>
      )}

      {/* Mobile & Tablet Compact Top Bar (< 1024px) */}
      {!isImmersive && (
      <header inert={modalOpen} className="lg:hidden flex items-center justify-between gap-2 h-12 px-3 sm:px-4 border-b border-[#d6c9b4] shrink-0 z-30 paper-glass-bar shadow-[0_2px_10px_rgba(44,34,22,0.06)]">
        <a className="vol-reader-back" href={back}><ChevronLeft size={16}/>{backLabel}</a>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setQuickSearchOpen(true)}
            aria-label="搜古今地名"
            className="min-h-[36px] min-w-[36px] rounded-lg border border-[#d6c9b4] bg-[#f7f4ee] text-[#574e44] inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            <Search className="w-4 h-4 text-[#8c2d19]" />
          </button>
          <button
            type="button"
            onClick={() => openExternalShipCity3D()}
            className="min-h-[36px] px-2.5 rounded-lg bg-[#8c2d19] text-[11px] font-semibold text-[#fcfaf6] inline-flex items-center gap-1 shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Box className="w-3.5 h-3.5" />
            <span>3D</span>
          </button>
          <AuxToolsMenu compact />
          {activeTab === 'map' ? (
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="min-h-[36px] px-2 rounded-lg border border-[#d6c9b4]/80 bg-[#f9f6ef] text-xs font-medium text-[#8c2d19] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Info className="w-3.5 h-3.5" />
              <span>
                {selectedTownship
                  ? selectedTownship.properties.name
                  : selectedSite
                    ? '史料'
                    : layerMode === 'theater'
                      ? '剧场'
                      : '档案'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setActiveTab('map')}
              className="min-h-[40px] px-2 text-xs font-medium text-[#8c2d19] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <MapIcon className="w-4 h-4" />
              <span>回地图</span>
            </button>
          )}
        </div>
      </header>
      )}

      {/* Main Responsive Workspace */}
      <main inert={modalOpen} className="flex-1 min-h-0 relative overflow-hidden lg:flex">
          <div
            className={`${
              activeTab === 'map' ? 'flex' : 'hidden lg:flex'
            } h-full w-full lg:w-auto lg:flex-1 min-w-0 flex-col lg:flex-row overflow-hidden`}
          >
            {/* Map Canvas + Chronological / Theater Dock */}
            <div className="flex-1 min-w-0 min-h-0 flex flex-col relative">
              <div className="flex-1 min-h-0 relative">
                <CartographicMap
                  layerMode={layerMode}
                  onChangeLayerMode={handleChangeLayerMode}
                  baseMap={baseMap}
                  onChangeBaseMap={setBaseMap}
                  adminAreaMode={adminAreaMode}
                  onChangeAdminAreaMode={handleChangeAdminAreaMode}
                  showFourBounds={showFourBounds}
                  onToggleFourBounds={() => setShowFourBounds((v) => !v)}
                  overlays={overlays}
                  onToggleOverlay={handleToggleOverlay}
                  showHydrologyOnRealMap={showHydrologyOnRealMap}
                  onChangeShowHydrologyOnRealMap={setShowHydrologyOnRealMap}
                  boatCityToggles={boatCityToggles}
                  onToggleBoatCityPeriod={handleToggleBoatCityPeriod}
                  currentEra={currentEra}
                  waterYear={mode==='water' && (currentEra.startYear??-5000)<=Number(id) && (currentEra.endYear??2026)>=Number(id)?Number(id):undefined}
                  selectedSiteId={selectedSiteId}
                  onSelectSite={handleSelectSite}
                  townshipCollection={townshipCollection}
                  selectedTownshipId={selectedTownshipId}
                  onSelectTownship={handleSelectTownship}
                  visitedIds={visitedIds}
                  exploredIds={exploredIds}
                  activeStoryline={activeStoryline}
                  storyActIndex={storyActIndex}
                  onSelectStoryAct={handleSelectStoryAct}
                  overlayOpacity={overlayOpacity}
                  onChangeOverlayOpacity={setOverlayOpacity}
                  isAutoPlaying={isAutoPlaying}
                  theaterOverviewNonce={theaterOverviewNonce}
                  focusRequest={focusRequest}
                  isImmersive={isImmersive}
                  onToggleImmersive={handleToggleImmersive}
                  onExitImmersive={handleExitImmersive}
                  onCalibrateGate={handleCalibrateGate}
                  prosperityEraId={prosperityEraId}
                  boatCityProsperityOn={boatCityProsperityOn}
                  onJumpToGazetteer={handleJumpToGazetteer}
                  onSelectCommercialZone={handleSelectCommercialZone}
                  mobileSheetOpen={mobileSheetOpen}
                  onOpenMapCard={() => setMobileSheetOpen(false)}
                />

                {/* 全局单通道迷你播控胶囊：当非剧场单条语音正在响时常驻可见，彻底消除幽灵音频 */}
                {narrationPlaying &&
                  !(layerMode === 'theater' && isAutoPlaying) &&
                  narrationState.currentTitle && (
                    <div
                      role="status"
                      aria-label="当前正在播放语音解说"
                      className="pointer-events-auto absolute top-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 rounded-full border border-[#8c2d19]/35 bg-[#fcfaf6]/95 px-3 py-1.5 shadow-lg backdrop-blur-sm max-w-[min(420px,calc(100%-96px))]"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-[#8c2d19] shrink-0 animate-pulse" />
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-medium text-[#1f1b16] truncate">
                          正在播报 · {narrationState.currentTitle}
                        </div>
                        {narrationState.duration > 0 && (
                          <div className="mt-0.5 h-0.5 w-full rounded-full bg-[#e6dfd2] overflow-hidden">
                            <div
                              className="h-full bg-[#8c2d19] transition-all duration-300"
                              style={{
                                width: `${Math.min(100, (narrationState.currentTime / narrationState.duration) * 100)}%`,
                              }}
                            />
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => pauseNarration()}
                        aria-label="暂停语音播报"
                        className="px-2 py-0.5 rounded-full border border-[#cfc4b0] bg-[#f7f4ee] hover:bg-[#ede7dc] text-[11px] font-medium text-[#1f1b16] cursor-pointer shrink-0"
                      >
                        暂停
                      </button>
                      <button
                        type="button"
                        onClick={() => stopNarration()}
                        aria-label="关闭语音播报"
                        className="p-0.5 rounded-full text-[#7c7163] hover:bg-[#ede7dc] hover:text-[#1f1b16] cursor-pointer shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                {/* 展卷推演声画字幕条：边翻宣纸长卷边听当前朝代沿革语音 */}
                {layerMode === 'evolution' && isAutoPlaying && !mobileSheetOpen && (
                  <div
                    key={currentEra.eraId}
                    role="region"
                    aria-label="展卷推演朝代解说字幕"
                    className="pointer-events-auto absolute bottom-3 left-1/2 -translate-x-1/2 z-30 w-[min(620px,calc(100%-24px))] rounded-xl border border-[#c8b28e] paper-glass-bar px-4 py-3 text-[#2c241c] shadow-[0_14px_34px_rgba(62,45,25,0.18)] theater-text-rise"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="inline-flex items-center justify-center rounded-[4px] bg-[#a8382b] px-1.5 py-0.5 text-[10px] font-semibold text-[#fbf8f0] shrink-0">
                          展卷
                        </span>
                        <span className="inline-flex items-end gap-[2px] h-3 shrink-0" aria-hidden="true">
                          <span className="audio-eq-bar bg-[#8c2d19]" />
                          <span className="audio-eq-bar bg-[#8c2d19]" />
                          <span className="audio-eq-bar bg-[#8c2d19]" />
                        </span>
                        <Volume2 className="w-3.5 h-3.5 text-[#8c2d19] shrink-0" />
                        <span className="font-editorial font-semibold text-[#8c2d19] truncate">
                          {currentEra.name}（{currentEra.yearRange}）
                        </span>
                        <span className="hidden sm:inline text-[#7c7163] truncate">
                          · {currentEra.superior}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleToggleAutoPlay}
                        aria-label="暂停展卷推演"
                        className="px-2.5 py-0.5 rounded-full border border-[#d4c5ab] bg-[#f3ead9] hover:bg-[#e8dcc4] text-[11px] font-medium text-[#3b3026] cursor-pointer shrink-0"
                      >
                        暂停
                      </button>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#3a3228] line-clamp-2">
                      {currentEra.summary}
                    </p>
                    <div className="mt-2 h-1 w-full rounded-full bg-[#e6dcc8] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#a8382b] transition-all duration-300"
                        style={{
                          width: `${
                            narrationState.duration > 0 && narrationState.currentId === `era_${currentEra.eraId}`
                              ? Math.min(100, (narrationState.currentTime / narrationState.duration) * 100)
                              : 30
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Dock: Evolution Era Rail | Story Theater Deck | Boat City / Territory Summary */}
              {!isImmersive && (
              <div className="shrink-0 bg-[#f9f6ef] border-t border-[#d6c9b4] shadow-[0_-4px_16px_rgba(44,34,22,0.06)] px-3 sm:px-4 py-2 z-20">
                {/* 控制条折叠把手：单一简洁的收起/展开开关 */}
                <div className="flex items-center gap-2 pb-1.5">
                  <button
                    type="button"
                    onClick={() => setDockCollapsed((v) => !v)}
                    aria-expanded={!dockCollapsed}
                    className="flex-1 min-w-0 min-h-[28px] px-2 inline-flex items-center justify-between gap-2 rounded-md text-[11px] text-[#574e44] hover:bg-[#f3ede2] cursor-pointer"
                  >
                    <span className="truncate">
                      {layerMode === 'evolution'
                        ? `朝代：${currentEra.name}`
                        : layerMode === 'theater'
                          ? `第${currentStoryAct.actNumber}/${activeStoryline.acts.length}幕 · ${currentStoryAct.title}`
                          : layerMode === 'boatcity' && boatCityProsperityOn
                            ? `船城商贸：${activeCommercialEra.label}`
                            : layerMode === 'boatcity'
                              ? '船城古迹 · 1512—1987'
                              : '沙盘说明'}
                    </span>
                    <span className="shrink-0 text-[#8c2d19]">{dockCollapsed ? '展开 ▴' : '收起 ▾'}</span>
                  </button>
                </div>
                {!dockCollapsed && (
                <>
                {layerMode === 'evolution' ? (
                  <div className="relative space-y-2">
                    {/* 顶部精简卷首栏：当前朝代隶属 + 镇街/古今四至快捷切换 + 自动推演 + 全卷目录 */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="hidden md:flex items-center gap-2 min-w-0 flex-1">
                        <span className="shrink-0 inline-flex items-center px-1.5 py-0.5 rounded bg-[#8c2d19]/10 border border-[#8c2d19]/30 text-[10px] font-editorial font-semibold text-[#8c2d19]">
                          沿革长卷
                        </span>
                        <div
                          role="group"
                          aria-label="沿革空间参照切换"
                          className="shrink-0 inline-flex items-center gap-1 rounded-md border border-[#d4c5ab] bg-[#f3ead9] p-0.5 text-[10.5px]"
                        >
                          <button
                            type="button"
                            aria-pressed={adminAreaMode === 'townships'}
                            onClick={() =>
                              handleChangeAdminAreaMode(
                                adminAreaMode === 'townships' ? 'none' : 'townships',
                              )
                            }
                            title="开启或关闭 30 镇街行政区划"
                            className={`px-2 py-0.5 rounded cursor-pointer transition-colors whitespace-nowrap ${
                              adminAreaMode === 'townships'
                                ? 'bg-[#8c2d19] text-[#fcfaf6] font-semibold'
                                : 'text-[#574e44] hover:text-[#1f1b16]'
                            }`}
                          >
                            30镇街
                          </button>
                          <button
                            type="button"
                            aria-pressed={showFourBounds}
                            onClick={() => setShowFourBounds((v) => !v)}
                            title="独立叠加或关闭历代古今四至界标点"
                            className={`px-2 py-0.5 rounded cursor-pointer transition-colors whitespace-nowrap ${
                              showFourBounds
                                ? 'bg-[#8c2d19] text-[#fcfaf6] font-semibold'
                                : 'text-[#574e44] hover:text-[#1f1b16]'
                            }`}
                          >
                            古今四至
                          </button>
                        </div>
                        <span className="hidden sm:inline text-xs text-[#574e44] truncate">
                          {currentEra.superior}
                        </span>
                      </div>

                      <div className="flex max-md:flex-1 max-md:justify-between items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={handleToggleAutoPlay}
                          className={`min-h-[44px] md:min-h-[32px] px-2.5 rounded-md border text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                            isAutoPlaying
                              ? 'border-[#8c2d19] bg-[#8c2d19] text-[#fcfaf6]'
                              : 'border-[#d4c5ab] bg-[#f7f2e7] hover:bg-[#ede4d2] text-[#3b3026]'
                          }`}
                          aria-label={isAutoPlaying ? '暂停沿革推演' : '播放沿革推演'}
                          title="按朝代顺序自动展开历史长卷"
                        >
                          {isAutoPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                          <span>{isAutoPlaying ? '暂停' : '展卷推演'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEraMenuOpen((v) => !v)}
                          aria-expanded={eraMenuOpen}
                          className="min-h-[44px] md:min-h-[32px] px-2 rounded-md border border-[#d4c5ab] bg-[#f7f2e7] hover:bg-[#ede4d2] text-xs font-data text-[#574e44] tabular-nums inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          title={`展开全部 ${SHUYANG_ERAS.length} 卷建置目录`}
                        >
                          <span>
                            卷 {eraIndex + 1}/{SHUYANG_ERAS.length}
                          </span>
                          <span className="text-[#8c2d19]">{eraMenuOpen ? '▴' : '▾'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setMobileSheetOpen(true)}
                          className="lg:hidden min-w-[44px] min-h-[44px] md:min-h-[32px] inline-flex items-center text-[#8c2d19] font-medium whitespace-nowrap"
                        >
                          详阅 →
                        </button>
                      </div>
                    </div>

                    {/* 常驻当前朝代核心提要：手动横滑手卷即可随朝代实时读史 */}
                    <p
                      aria-live="polite"
                      className="text-[11px] leading-snug text-[#4d4236] truncate px-0.5"
                    >
                      <strong className="font-editorial font-semibold text-[#8c2d19]">
                        {currentEra.name}（{currentEra.yearRange}）
                      </strong>
                      <span className="mx-1 text-[#c9b79c]">·</span>
                      <span>{currentEra.summary}</span>
                    </p>

                    {/* 古典宣纸手卷：双紫檀木卷轴 + 展开经折装卷页，支持滑动位置自动切朝、拖拽吸附、滚轮与点轴翻页 */}
                    <div
                      className="era-scroll-shell"
                      title="左右滑动切换朝代，滑到两端可加速翻页"
                    >
                      <button
                        type="button"
                        disabled={eraIndex <= 0}
                        onClick={() => handleSelectEra(Math.max(0, eraIndex - 1))}
                        aria-label="向左卷动至上一朝代"
                        title="翻至上一朝代（键盘 ←）"
                        className="era-scroll-roller cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>

                      <div className="era-scroll-paper">
                        <div
                          ref={eraScrollTrackRef}
                          onScroll={handleEraScroll}
                          onPointerDown={handleEraScrollPointerDown}
                          onPointerMove={handleEraScrollPointerMove}
                          onPointerUp={handleEraScrollPointerUp}
                          onPointerCancel={handleEraScrollPointerUp}
                          onPointerLeave={handleEraScrollPointerUp}
                          role="listbox"
                          aria-label="沭阳千年沿革宣纸手卷"
                          className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar px-8 py-1.5 select-none cursor-grab active:cursor-grabbing"
                        >
                          {SHUYANG_ERAS.map((era, idx) => {
                            const isCurrent = idx === eraIndex;
                            const dist = Math.abs(idx - eraIndex);
                            return (
                              <button
                                key={era.eraId}
                                ref={(el) => {
                                  eraFoldRefs.current[idx] = el;
                                }}
                                type="button"
                                role="option"
                                aria-selected={isCurrent}
                                onClick={() => {
                                  if (eraDragRef.current.moved) return;
                                  handleSelectEra(idx);
                                }}
                                className={`era-scroll-fold shrink-0 min-w-[116px] max-w-[162px] px-3 py-1.5 rounded-md text-left cursor-pointer ${
                                  isCurrent
                                    ? 'bg-[#fffdf8] border border-[#8c2d19]/75 shadow-sm ring-1 ring-[#8c2d19]/15 scale-[1.02]'
                                    : dist === 1
                                      ? 'bg-[#f8f1e3]/80 border border-[#d9cab0]/80 hover:bg-[#fcf8ee] opacity-85'
                                      : 'bg-transparent border border-transparent hover:bg-[#f7efe0]/70 opacity-60 hover:opacity-90'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1.5">
                                  <span
                                    className={`font-editorial truncate leading-snug ${
                                      isCurrent
                                        ? 'text-[13px] font-bold text-[#8c2d19]'
                                        : 'text-[12px] font-medium text-[#3f352b]'
                                    }`}
                                  >
                                    {era.name}
                                  </span>
                                </div>
                                <div
                                  className={`mt-0.5 text-[10px] font-data tabular-nums truncate ${
                                    isCurrent ? 'text-[#7c422c] font-medium' : 'text-[#8c7f6f]'
                                  }`}
                                >
                                  {era.yearRange}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={eraIndex >= SHUYANG_ERAS.length - 1}
                        onClick={() => handleSelectEra(Math.min(SHUYANG_ERAS.length - 1, eraIndex + 1))}
                        aria-label="向右卷动至下一朝代"
                        title="翻至下一朝代（键盘 →）"
                        className="era-scroll-roller cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {eraMenuOpen && (
                      <div
                        role="listbox"
                        aria-label="选择朝代"
                        className="absolute bottom-full left-0 right-0 mb-2 z-30 max-h-[46vh] overflow-y-auto rounded-lg border border-[#dfd7c8] bg-[#fcfaf6] shadow-xl p-1.5 grid grid-cols-2 sm:grid-cols-3 gap-1"
                      >
                        {SHUYANG_ERAS.map((era, idx) => (
                          <button
                            key={era.eraId}
                            type="button"
                            role="option"
                            aria-selected={idx === eraIndex}
                            onClick={() => {
                              handleSelectEra(idx);
                              setEraMenuOpen(false);
                            }}
                            className={`min-h-[44px] px-2.5 py-1.5 rounded-md border text-left transition-colors cursor-pointer ${
                              idx === eraIndex
                                ? 'bg-[#8c2d19] border-[#732312] text-[#fcfaf6]'
                                : 'bg-[#f7f4ee] border-[#dfd7c8] text-[#1f1b16] hover:bg-[#ede7dc]'
                            }`}
                          >
                            <div className="text-[11px] font-semibold font-editorial truncate">{era.name}</div>
                            <div
                              className={`text-[10px] font-data tabular-nums truncate ${
                                idx === eraIndex ? 'text-[#f2dcd3]' : 'text-[#7c7163]'
                              }`}
                            >
                              {era.yearRange}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : layerMode === 'theater' ? (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <p className="text-[#574e44] truncate min-w-0 inline-flex items-center gap-1.5">
                        <Film className="w-3.5 h-3.5 shrink-0" style={{ color: activeStoryline.accentColor }} />
                        <strong
                          className="font-editorial font-semibold shrink-0"
                          style={{ color: activeStoryline.accentColor }}
                        >
                          第{currentStoryAct.actNumber}/{activeStoryline.acts.length}幕
                        </strong>
                        <span className="text-[#cfc4b0]">·</span>
                        <span className="font-medium text-[#1f1b16] truncate">{currentStoryAct.title}</span>
                        <span className="hidden md:inline text-[11px] text-[#746757] font-data truncate">
                          （{currentStoryAct.placeName}）
                        </span>
                      </p>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setTheaterOverviewNonce((n) => n + 1)}
                          className="hidden sm:inline-flex min-h-[38px] px-2.5 rounded border border-[#cfc4b0] bg-[#f7f4ee] hover:bg-[#ede7dc] text-[11px] font-medium items-center gap-1 text-[#574e44] cursor-pointer"
                          title="将沙盘缩放至本剧目全线轨迹"
                        >
                          <Maximize2 className="w-3 h-3" />
                          <span>全览路线</span>
                        </button>
                        <button
                          type="button"
                          disabled={storyActIndex <= 0}
                          onClick={() => handleSelectStoryAct(Math.max(0, storyActIndex - 1), true)}
                          className="min-h-[38px] min-w-[38px] rounded border border-[#cfc4b0] bg-[#f7f4ee] hover:bg-[#ede7dc] disabled:opacity-35 inline-flex items-center justify-center text-[#1f1b16] cursor-pointer disabled:cursor-not-allowed"
                          aria-label="上一幕"
                          title="切换上一幕（保持沙盘视野）"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleToggleAutoPlay}
                          className={`min-h-[38px] px-3 rounded border text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer ${
                            isAutoPlaying
                              ? 'border-[#8c2d19] bg-[#8c2d19] text-[#fcfaf6]'
                              : 'border-[#b85d3b]/50 bg-[#fbf4e7] hover:bg-[#f1e4ce] text-[#8c2d19]'
                          }`}
                          aria-label={isAutoPlaying ? '暂停播放剧场' : '播放剧场'}
                          title="就近控制时空剧场自动播映"
                        >
                          {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                          <span>{isAutoPlaying ? '暂停播映' : '播映全剧'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={storyActIndex >= activeStoryline.acts.length - 1}
                          onClick={() =>
                            handleSelectStoryAct(
                              Math.min(activeStoryline.acts.length - 1, storyActIndex + 1),
                              true,
                            )
                          }
                          className="min-h-[38px] min-w-[38px] rounded border border-[#cfc4b0] bg-[#f7f4ee] hover:bg-[#ede7dc] disabled:opacity-35 inline-flex items-center justify-center text-[#1f1b16] cursor-pointer disabled:cursor-not-allowed"
                          aria-label="下一幕"
                          title="切换下一幕（保持沙盘视野）"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setMobileSheetOpen(true)}
                          className="lg:hidden min-h-[38px] inline-flex items-center text-[#8c2d19] font-medium whitespace-nowrap pl-1"
                        >
                          剧场志 →
                        </button>
                      </div>
                    </div>

                    <div
                      role="tablist"
                      aria-label="人物与事件时空剧场"
                      className="flex items-stretch gap-2.5 overflow-x-auto overscroll-contain no-scrollbar scroll-fade-x-both pb-0.5"
                    >
                      {HISTORICAL_STORYLINES.map((story) => {
                        const active = story.id === activeStoryline.id;
                        return (
                          <button
                            key={story.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => handleSelectStoryline(story.id)}
                            className={`shrink-0 flex items-center gap-2.5 p-2 pr-3.5 rounded-lg border text-left transition-all min-h-[54px] cursor-pointer ${
                              active
                                ? 'bg-[#fcfaf6] shadow-[0_6px_16px_rgba(62,45,25,0.12)]'
                                : 'paper-card-interactive bg-[#f7f4ee]'
                            }`}
                            style={
                              active
                                ? {
                                    borderColor: story.accentColor,
                                    boxShadow: `inset 3px 0 0 ${story.accentColor}, 0 6px 16px rgba(62,45,25,0.11)`,
                                  }
                                : undefined
                            }
                          >
                            {story.artImage && (
                              <img
                                src={story.artImage}
                                alt={story.title}
                                className="w-10 h-10 rounded object-cover border border-[#dfd7c8] shrink-0"
                                loading="lazy"
                              />
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs sm:text-sm font-semibold font-editorial whitespace-nowrap text-[#1f1b16]">
                                  {story.title}
                                </span>
                                {active && (
                                  <span
                                    className="px-1.5 py-0.5 rounded text-[9px] font-semibold text-[#fbf8f0] whitespace-nowrap"
                                    style={{ backgroundColor: story.accentColor }}
                                  >
                                    正映
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] font-data whitespace-nowrap text-[#746757] mt-0.5">
                                {story.eraTag} · {story.acts.length}幕
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2.5 py-0.5 text-xs text-[#574e44]">
                      <span className="min-w-0 leading-relaxed truncate">
                        {layerMode === 'boatcity'
                          ? boatCityProsperityOn
                            ? `${activeCommercialEra.label}（${activeCommercialEra.period}）· ${activeCommercialEra.summary}`
                            : '明清船城对照：可叠合万历砖城与商贸热力，点击四门古建阅轶事或步入 3D 实景。'
                          : '点地图上的任意镇街，即可高亮查档案；左下角「图层」可切换区划与视角。'}
                      </span>
                      {layerMode === 'boatcity' && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setBoatCityProsperityOn((v) => !v);
                              setSelectedCommercialZoneId(null);
                            }}
                            aria-pressed={boatCityProsperityOn}
                            title="在 2D 明清船城上叠加明/清/民国/当代商贸热力与业态分布"
                            className={`inline-flex items-center gap-1 px-2.5 min-h-[34px] rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                              boatCityProsperityOn
                                ? 'border-[#8c2d19] bg-[#8c2d19] text-[#fcfaf6]'
                                : 'border-[#cfc4b0] bg-[#f7f4ee] hover:bg-[#ede7dc] text-[#574e44]'
                            }`}
                          >
                            <Flame className="w-3.5 h-3.5" />
                            <span>商贸热力</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {layerMode === 'boatcity' && boatCityProsperityOn && (
                      <div
                        role="tablist"
                        aria-label="商贸时期时间轴"
                        className="grid grid-cols-4 gap-1.5"
                      >
                        {COMMERCIAL_PROSPERITY_ERAS.map((era) => {
                          const active = era.id === prosperityEraId;
                          return (
                            <button
                              key={era.id}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              onClick={() => {
                                setProsperityEraId(era.id);
                                setSelectedCommercialZoneId(null);
                              }}
                              className={`min-h-[34px] px-2 py-1 rounded-lg border text-center transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#8c2d19] border-[#732312] text-[#fcfaf6]'
                                  : 'bg-[#f7f4ee] border-[#dfd7c8] text-[#1f1b16] hover:bg-[#ede7dc]'
                              }`}
                            >
                              <div className="text-xs font-editorial font-semibold truncate">{era.label}</div>
                              <div
                                className={`hidden sm:block text-[10px] font-data truncate ${
                                  active ? 'text-[#f2dcd3]' : 'text-[#7c7163]'
                                }`}
                              >
                                {era.period}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
                </>
                )}
              </div>
              )}
            </div>

            {/* Left Docked Inspector on Desktop / Slide-Up Bottom Sheet on Mobile */}
            {!isImmersive && (
            <SiteInspector
              site={selectedSite}
              selectedTownship={selectedTownship}
              townshipCollection={townshipCollection}
              currentEra={currentEra}
              layerMode={layerMode}
              adminAreaMode={adminAreaMode}
              overlays={overlays}
              baseMap={baseMap}
              onChangeBaseMap={setBaseMap}
              boatCityToggles={boatCityToggles}
              onToggleBoatCityPeriod={handleToggleBoatCityPeriod}
              activeStoryline={activeStoryline}
              storyActIndex={storyActIndex}
              isAutoPlaying={isAutoPlaying}
              onSelectStoryAct={handleSelectStoryAct}
              onToggleAutoPlay={handleToggleAutoPlay}
              mobileOpen={mobileSheetOpen}
              onCloseMobile={() => setMobileSheetOpen(false)}
              onSelectSiteById={handleSelectSiteById}
              onSelectTownship={handleSelectTownship}
              onOpenRootsForTownship={handleOpenRootsForTownship}
              onClearSelection={() => {
                setSelectedSiteId(null);
                setSelectedTownshipId(null);
              }}
              onJumpToDebate={() => {
                setMobileSheetOpen(false);
                setActiveTab('debate');
              }}
              prosperityEraId={prosperityEraId}
              onChangeProsperityEra={setProsperityEraId}
              boatCityProsperityOn={boatCityProsperityOn}
              onToggleBoatCityProsperity={() => {
                setBoatCityProsperityOn((v) => !v);
                setSelectedCommercialZoneId(null);
              }}
              selectedCommercialZoneId={selectedCommercialZoneId}
              onJumpToGazetteer={handleJumpToGazetteer}
              onOpenBajing={() => {
                setBajingInitialId(null);
                setBajingModalOpen(true);
              }}
              desktopCollapsed={activeTab !== 'map' ? true : inspectorCollapsed}
              onToggleDesktopCollapsed={() => {
                if (activeTab !== 'map') {
                  setActiveTab('map');
                  setRightDrawerWide(false);
                  setInspectorCollapsed(false);
                  return;
                }
                setInspectorCollapsed((v) => !v);
              }}
            />
            )}
          </div>

        {/* 桌面端右侧联动面板：打开时自动互斥收起沙盘档案栏，绝不三栏挤扁地图；支持一键宽屏深读 */}
        <aside
          className={`${
            activeTab === 'roots' ? 'flex w-full' : activeTab !== 'map' ? 'hidden lg:flex' : 'hidden'
          } ${
            rightDrawerWide ? 'lg:fixed lg:inset-0 lg:top-[52px] lg:z-30 lg:w-full' : 'lg:w-[540px] xl:w-[600px] shrink-0'
          } flex-col border-l border-[#dfd7c8] bg-[#f7f4ee] min-h-0`}
        >
          <div className="shrink-0 h-11 px-4 hidden lg:flex items-center justify-between gap-2 border-b border-[#dfd7c8] bg-[#fcfaf6]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm font-semibold font-editorial text-[#1f1b16] truncate">
                {panelTitles[activeTab]}
              </span>
              <span className="text-[11px] text-[#8c8070] whitespace-nowrap hidden xl:inline">
                {rightDrawerWide ? '宽屏深读态' : '舆图联动分屏'}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setRightDrawerWide((v) => !v)}
                aria-label={rightDrawerWide ? '退出宽屏，恢复分屏对照' : '宽屏深读当前栏目'}
                title={rightDrawerWide ? '恢复左图右文分屏对照' : '展开宽屏深读（多栏表格与名片更舒展）'}
                className="min-h-[34px] px-2.5 rounded-md border border-[#dfd7c8] bg-[#f7f4ee] text-[11px] font-medium text-[#574e44] hover:bg-[#ede7dc] hover:text-[#1f1b16] inline-flex items-center gap-1 cursor-pointer"
              >
                {rightDrawerWide ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span>{rightDrawerWide ? '分屏对照' : '宽屏深读'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRightDrawerWide(false);
                  setActiveTab('map');
                }}
                aria-label="关闭右侧面板，回到舆图"
                title="回到全宽舆图"
                className="min-h-[36px] min-w-[36px] rounded-md text-[#574e44] hover:bg-[#ede7dc] hover:text-[#1f1b16] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className={`desktop-linked-panel flex-1 min-h-0 overflow-y-auto overflow-x-hidden ${rightDrawerWide ? 'is-expanded' : ''}`}>
            <Suspense fallback={<TabPanelFallback />}>
              {activeTab === 'debate' && (
                <DebateAndTopicsView initialTopic={isGate(id)?'boatcity':id}
                  onOpenOnMap={(intent) => {
                    setRightDrawerWide(false);
                    handlePanelOpenOnMap(intent);
                  }}
                />
              )}
              {activeTab === 'gazetteer' && (
                <GazetteerView
                  onLocateOnMap={(intent) => {
                    setRightDrawerWide(false);
                    handlePanelOpenOnMap(intent);
                  }}
                  initialTarget={gazetteerTarget}
                />
              )}
              {activeTab === 'roots' && (
                <RootsCardView
                  onLocateTownOnMap={(intent) => {
                    setRightDrawerWide(false);
                    handlePanelOpenOnMap(intent);
                  }}
                  initialTownshipId={rootsTargetTownshipId}
                />
              )}
            </Suspense>
          </div>
        </aside>

        {/* 手机端仍为整页切换 */}
        <div className={activeTab !== 'map' && activeTab !== 'roots' ? 'block lg:hidden h-full overflow-y-auto' : 'hidden'}>
          <Suspense fallback={<TabPanelFallback />}>
            {activeTab === 'debate' && <DebateAndTopicsView initialTopic={isGate(id)?'boatcity':id} onOpenOnMap={handleOpenOnMap} />}
            {activeTab === 'gazetteer' && (
              <GazetteerView onLocateOnMap={handleOpenOnMap} initialTarget={gazetteerTarget} />
            )}

          </Suspense>
        </div>
      </main>

      {!isImmersive && !modalOpen && <Navigation current={currentPage} mobile/>}

      {bajingModalOpen && (
        <Suspense fallback={null}>
          <BajingScrollModal
            open={bajingModalOpen}
            initialId={bajingInitialId}
            onClose={closeModal}
            onChoose={()=>{setEntryModal(false);setBajingModalOpen(false)}}
            onLocate2D={(scene) => {
              setActiveTab('map');
              setMobileSheetOpen(false);
              setLayerMode(scene.mapZoom >= 14.5 ? 'boatcity' : 'evolution');
              if (scene.mapZoom < 14.5) {
                setAdminAreaMode('townships');
                setSelectedTownshipId(scene.townshipId);
              }
              setFocusRequest({
                coord: scene.coord,
                zoom: scene.mapZoom,
                nonce: Date.now(),
              });
            }}
          />
        </Suspense>
      )}

      {quickSearchOpen && (
        <Suspense fallback={null}>
          <GlobalQuickSearch
            open={quickSearchOpen}
            onClose={closeModal}
            onChoose={()=>{setEntryModal(false);setQuickSearchOpen(false)}}
            onSelectSite2D={(site) => {
              setActiveTab('map');
              setLayerMode(site.category === 'gate' || site.category === 'wall-relic' ? 'boatcity' : 'evolution');
              handleSelectSiteById(site.id);
            }}
            onSelectTownship={(townshipId) => {
              const matched = townshipCollection.features.find((f) => f.properties.id === townshipId);
              if (matched) {
                setActiveTab('map');
                setLayerMode('evolution');
                handleSelectTownship(matched);
              }
            }}
            onSelectBajing={(item) => {
              setBajingInitialId(item.id);
              setBajingModalOpen(true);
            }}
            onSelectFigure={(figureId) => {
              handleJumpToGazetteer({ tab: 'figures', itemId: figureId });
            }}
          />
        </Suspense>
      )}

      {theaterOpen && (
        <StoryTheaterStage
          covered={quickSearchOpen || bajingModalOpen}
          storylines={HISTORICAL_STORYLINES}
          activeStoryline={activeStoryline}
          actIndex={storyActIndex}
          isPlaying={isAutoPlaying}
          narrationProgress={
            narrationState.duration > 0 &&
            narrationState.currentId === `story_${activeStoryline.id}_${currentStoryAct.id}`
              ? Math.min(1, narrationState.currentTime / narrationState.duration)
              : 0
          }
          onSelectStoryline={handleSelectStoryline}
          onSelectAct={(idx) => handleSelectStoryAct(idx, true)}
          onTogglePlay={handleToggleAutoPlay}
          onExit={handleExitTheater}
        />
      )}

      <NarrationUnlockToast />
      <OfflineIndicator />
    </div>
  );
}
