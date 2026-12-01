/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Info,
  Map as MapIcon,
  PanelRightOpen,
  Pause,
  Play,
  ScrollText,
} from 'lucide-react';
import { AuxToolsMenu } from './components/AuxToolsMenu';
import { NarrationFollowToggle, useNarrationState } from './components/NarrationPlayer';
import {
  subscribeNarration,
  subscribeNarrationEnded,
  getNarrationState,
  playNarrationById,
} from './utils/narrationPlayer';
import {
  getExploredIds,
  getVisitedIds,
  recordExploration,
  subscribeCheckins,
} from './utils/checkinLedger';
import { CartographicMap, GateCalibrationRecord } from './components/CartographicMap';
import { DebateAndTopicsView } from './components/DebateAndTopicsView';
import { GazetteerView } from './components/GazetteerView';
import { OfflineIndicator } from './components/PWAInstallButton';
import { RootsCardView } from './components/RootsCardView';
import { SiteInspector } from './components/SiteInspector';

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

const NAV_ITEMS: {
  id: MainTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'map', label: '沿革沙盘', icon: MapIcon },
  { id: 'debate', label: '考据专题', icon: ScrollText },
  { id: 'gazetteer', label: '县志人文', icon: BookOpen },
  { id: 'roots', label: '寻根名片', icon: Compass },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('map');
  // 桌面联动面板折叠：聚焦地图时收起右栏，让舆图占满宽度
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  // 桌面档案栏折叠：档案面板停靠沙盘左侧，可整栏收起让沙盘占满宽度
  const [inspectorCollapsed, setInspectorCollapsed] = useState(false);
  const [layerMode, setLayerMode] = useState<MapLayerMode>('evolution');
  const [baseMap, setBaseMap] = useState<BaseMapStyle>('swipe');
  const [adminAreaMode, setAdminAreaMode] = useState<AdminAreaMode>('townships');
  const [overlays, setOverlays] = useState<MapOverlayToggles>({
    hydrologyAndRoads: true,
    culturalLandmarks: true,
    historicRoutes: true,
    knowledgeLinks: false,
  });
  // 沂沭古水系默认只在矢量古图部分显示；勾选后矢量古图与高德实景上同时显示
  const [showHydrologyOnRealMap, setShowHydrologyOnRealMap] = useState(false);
  const [boatCityToggles, setBoatCityToggles] = useState<BoatCityPeriodToggles>({
    wall1512: false,
    wall1616: true,
    wall1766: false,
    moatAndModernStreets: true,
    // 今沭城街道默认不显示：需要古今叠层对照时由图层面板手动开启
    modernOverlayCompare: false,
  });

  // Evolution timeline state
  const [eraIndex, setEraIndex] = useState<number>(0);
  const [eraMenuOpen, setEraMenuOpen] = useState<boolean>(false);

  // Commercial prosperity heatmap era state
  const [prosperityEraId, setProsperityEraId] = useState<CommercialEraId>('qing');

  // Story Theater state
  const [storylineId, setStorylineId] = useState<string>(HISTORICAL_STORYLINES[0].id);
  const [storyActIndex, setStoryActIndex] = useState<number>(0);

  // Built-in 30-Township GeoJSON state (consumer-facing, no import/export clutter)
  const townshipCollection = BUILTIN_TOWNSHIPS_GEOJSON;
  const [selectedTownshipId, setSelectedTownshipId] = useState<string | null>(null);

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
  const [rootsTargetTownshipId, setRootsTargetTownshipId] = useState<string | null>(null);
  const [gazetteerTarget, setGazetteerTarget] = useState<{
    tab: GazetteerTargetTab;
    itemId?: string;
    nonce: number;
  } | null>(null);

  const [overlayOpacity, setOverlayOpacity] = useState<number>(0.68);
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState<boolean>(false);
  // 移动端三档沙盘专注度：full=完整界面 / focus=收起控制条 / immersive=全隐
  type ViewDensity = 'full' | 'focus' | 'immersive';
  const [viewDensity, setViewDensity] = useState<ViewDensity>('full');
  const isImmersive = viewDensity === 'immersive';
  const isFocus = viewDensity === 'focus';
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [chromeIdle, setChromeIdle] = useState(false);
  const densityBeforeAutoPlayRef = useRef<ViewDensity>('full');
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);
  // 商贸片区选中态：与地图 pin / 档案卡闭环
  const [selectedCommercialZoneId, setSelectedCommercialZoneId] = useState<string | null>(null);
  // 朗读期间暂停自动播映，读完再恢复，避免读一半被定时器切幕
  const autoPlayBeforeSpeechRef = useRef<boolean>(false);
  const [focusRequest, setFocusRequest] = useState<{
    coord: [number, number];
    zoom: number;
    nonce: number;
  } | null>(null);

  // 解说跟随：全局开关，顶栏 / 导览抽屉 / 剧场控制条共用同一状态
  const { autoFollow, playing: narrationPlaying } = useNarrationState();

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

  // 切换到任一页签时自动展开联动面板（聚焦地图后从导航进专题也能看到内容）
  useEffect(() => {
    if (activeTab !== 'map') setPanelCollapsed(false);
  }, [activeTab]);

  // Auto-play timer for BOTH Era Evolution AND Story Theater
  useEffect(() => {
    if (!isAutoPlaying) return;
    if (activeTab !== 'map' || (layerMode !== 'evolution' && layerMode !== 'theater')) {
      setIsAutoPlaying(false);
      return;
    }
    // 解说跟随时由音频播完事件推进；定时器硬切会把解说拦腰截断
    if (autoFollow) return;
    if (layerMode === 'evolution') {
      const timer = window.setInterval(() => {
        setEraIndex((prev) => (prev + 1) % SHUYANG_ERAS.length);
      }, 2800);
      return () => window.clearInterval(timer);
    }
    const timer = window.setInterval(() => {
      setStoryActIndex((prev) => (prev + 1) % activeStoryline.acts.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, activeTab, layerMode, activeStoryline.acts.length, autoFollow]);

  // 剧场/沿革自动播映时自动进 focus 档（隐藏控制条，让动画独占画面），停播后回到原档
  useEffect(() => {
    if (isAutoPlaying && activeTab === 'map') {
      densityBeforeAutoPlayRef.current = viewDensity === 'focus' ? 'full' : viewDensity;
      if (viewDensity !== 'immersive') setViewDensity('focus');
    } else if (!isAutoPlaying && viewDensity === 'focus' && densityBeforeAutoPlayRef.current === 'full') {
      setViewDensity('full');
    }
    // viewDensity 故意不入依赖：仅在播映状态切换时调整，避免用户手动退出 focus 后被反复拉回
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAutoPlaying, activeTab]);

  // 朗读开始时暂停自动播映；朗读结束后恢复到原先状态
  const handleSpeechStart = useCallback(() => {
    const { autoFollow: following, currentId } = getNarrationState();
    // 解说跟随自身的播报就是播映节奏，不能把 isAutoPlaying 关掉，
    // 否则 ended 订阅会被卸载，剧场/沿革会永远停在那一幕。
    const isFollowNarration =
      following &&
      ((layerMode === 'theater' && !!currentId?.startsWith(`story_${storylineId}_`)) ||
        (layerMode === 'evolution' && !!currentId?.startsWith('era_')));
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
  // 只认 story_<storylineId>_<actId> 格式，避免影响遗址/时期等其他朗读。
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

  // 解说跟随 + 自动播映：一条解说播完才切下一幕/下一朝代，不再用定时器硬切
  useEffect(() => {
    if (!autoFollow || !isAutoPlaying || activeTab !== 'map') return;
    return subscribeNarrationEnded((finishedId) => {
      if (layerMode === 'theater') {
        if (!finishedId || !finishedId.startsWith(`story_${storylineId}_`)) return;
        setStoryActIndex((prev) => (prev + 1) % activeStoryline.acts.length);
      } else if (layerMode === 'evolution') {
        if (!finishedId || !finishedId.startsWith('era_')) return;
        setEraIndex((prev) => (prev + 1) % SHUYANG_ERAS.length);
      }
    });
  }, [autoFollow, isAutoPlaying, activeTab, layerMode, storylineId, activeStoryline.acts.length]);

  // 幕次/朝代切换后播报当前条目。已在播同一条则跳过，避免导览抽屉点播被从头截断。
  useEffect(() => {
    if (!autoFollow || !isAutoPlaying || activeTab !== 'map') return;
    const key =
      layerMode === 'theater' && activeStoryline.acts[storyActIndex]
        ? `story_${storylineId}_${activeStoryline.acts[storyActIndex].id}`
        : layerMode === 'evolution'
          ? `era_${SHUYANG_ERAS[eraIndex].eraId}`
          : null;
    if (!key) return;
    const current = getNarrationState();
    if (current.playing && current.currentId === key) return;
    playNarrationById(key);
  }, [
    autoFollow,
    isAutoPlaying,
    activeTab,
    layerMode,
    storylineId,
    storyActIndex,
    eraIndex,
    activeStoryline,
  ]);

  useEffect(() => {
    if (activeTab !== 'map' && viewDensity !== 'full') {
      setViewDensity('full');
    }
  }, [activeTab, viewDensity]);

  // focus 档：静止 3 秒淡出顶栏/底栏，轻触任意处唤醒，减少常驻元素对沙盘的切割
  useEffect(() => {
    if (!isFocus) {
      setChromeIdle(false);
      return;
    }
    let timer = window.setTimeout(() => setChromeIdle(true), 3000);
    const wake = () => {
      setChromeIdle(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setChromeIdle(true), 3000);
    };
    window.addEventListener('pointerdown', wake);
    window.addEventListener('pointermove', wake);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', wake);
      window.removeEventListener('pointermove', wake);
    };
  }, [isFocus]);

  const handleToggleFocus = useCallback(() => {
    setViewDensity((prev) => (prev === 'focus' ? 'full' : 'focus'));
    setMobileSheetOpen(false);
    setDockCollapsed(false);
  }, []);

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

  // 朝代轴左右滑动手势：累计位移超过阈值即翻页；滑得越快、越靠近两端，一次翻得越多（靠边加速）
  const eraSwipeRef = useRef<{ active: boolean; lastX: number; lastT: number; acc: number }>({
    active: false,
    lastX: 0,
    lastT: 0,
    acc: 0,
  });
  const handleEraPointerDown = (e: React.PointerEvent) => {
    eraSwipeRef.current = { active: true, lastX: e.clientX, lastT: Date.now(), acc: 0 };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const handleEraPointerMove = (e: React.PointerEvent) => {
    const s = eraSwipeRef.current;
    if (!s.active) return;
    const now = Date.now();
    const dx = e.clientX - s.lastX;
    const dt = Math.max(1, now - s.lastT);
    s.lastX = e.clientX;
    s.lastT = now;
    s.acc += dx;
    if (Math.abs(s.acc) < 44) return;
    const dir = s.acc < 0 ? 1 : -1; // 左滑→下一朝代，右滑→上一朝代
    const speed = Math.abs(dx) / dt; // px/ms
    const baseStep = speed > 1.2 ? 3 : speed > 0.55 ? 2 : 1;
    setEraIndex((prev) => {
      const nearEdge = prev <= 2 || prev >= SHUYANG_ERAS.length - 3;
      const step = nearEdge ? baseStep + 1 : baseStep;
      return Math.max(0, Math.min(SHUYANG_ERAS.length - 1, prev + dir * step));
    });
    setSelectedSiteId(null);
    setSelectedTownshipId(null);
    s.acc = 0;
  };
  const handleEraPointerUp = (e: React.PointerEvent) => {
    eraSwipeRef.current.active = false;
    (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
  };

  const handleChangeLayerMode = (mode: MapLayerMode) => {
    const normalizedMode: MapLayerMode = mode === 'songjiang' ? 'theater' : mode;
    setLayerMode(normalizedMode);
    setSelectedSiteId(null);
    setSelectedTownshipId(null);
    if (mode === 'songjiang') {
      setStorylineId('story_songjiang');
      setStoryActIndex(0);
    }
    if (normalizedMode === 'territory' && adminAreaMode === 'none') {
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
    setSelectedTownshipId(null);
    setSelectedSiteId(site.id);
    setMobileSheetOpen(true);
    autoSpeak(`site_${site.id}`);
  };

  const handleSelectSiteById = (siteId: string) => {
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
    setStorylineId(id);
    setStoryActIndex(0);
    setSelectedSiteId(null);
    setSelectedTownshipId(null);
    setIsAutoPlaying(false);
  };

  /**
   * 切幕统一入口。fromDock=true 表示从沙盘底部的「上一幕/下一幕」切幕：
   * 保留沙盘视野、不弹档案抽屉；fromDock=false（地图幕次 pin / 档案卡）才展开档案。
   * 手动切幕视为接管控制权，先停掉自动播映，避免定时器与音频推进抢夺幕次。
   */
  const handleSelectStoryAct = (idx: number, fromDock = false) => {
    setStoryActIndex(idx);
    setSelectedSiteId(null);
    setSelectedTownshipId(null);
    if (isAutoPlaying) setIsAutoPlaying(false);
    if (!fromDock) setMobileSheetOpen(true);
    const act = activeStoryline.acts[idx];
    if (act) autoSpeak(`story_${activeStoryline.id}_${act.id}`);
  };

  // 商贸片区点选闭环：App 持有选中态，移动端展开档案；解说仍走 zone_<id>_<era>
  const handleSelectCommercialZone = (zoneId: string) => {
    setSelectedCommercialZoneId(zoneId);
    setSelectedSiteId(null);
    setSelectedTownshipId(null);
    setMobileSheetOpen(true);
    autoSpeak(`zone_${zoneId}_${prosperityEraId}`);
  };

  const handleOpenOnMap = (intent: MapJumpIntent) => {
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
      intent.layer === 'songjiang' ? 'theater' : intent.layer;

    if (normalizedLayer === 'theater') {
      setLayerMode('theater');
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
      setSelectedSiteId(null);
      setMobileSheetOpen(true);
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

  // 桌面端右栏内的「沙盘定位」：只聚焦左侧舆图，不把面板切走；手机端维持原整页跳转
  const handlePanelOpenOnMap = (intent: MapJumpIntent) => {
    const isDesktop =
      typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;
    const panelTab = activeTab;
    handleOpenOnMap(intent);
    if (isDesktop) {
      setActiveTab(panelTab);
      setMobileSheetOpen(false);
    }
  };

  const handleHeaderPrimaryAction = () => {
    if (activeTab !== 'map') {
      setActiveTab('map');
      return;
    }
    if (layerMode !== 'evolution' && layerMode !== 'theater') {
      setLayerMode('theater');
      setIsAutoPlaying(true);
      return;
    }
    setIsAutoPlaying((prev) => !prev);
  };

  const currentStoryAct = activeStoryline.acts[storyActIndex] || activeStoryline.acts[0];

  /**
   * 导览状态四态：解说跟随（autoFollow）与自动播映（isAutoPlaying）是两件事，
   * 只有两者同时开启才由「解说播完」驱动切幕；此前 Dock 文案把跟随直接等同于自动切幕，
   * 是「逻辑混乱」的根源。此状态在 Dock 只读展示，开关只在顶栏与语音导览抽屉。
   */
  const guideState = autoFollow
    ? isAutoPlaying
      ? { label: '自动导览中', hint: '解说跟随 + 播放已开：点沙盘图标播报，播完自动进入下一幕' }
      : { label: '跟随开启', hint: '点沙盘图标即播报；开启播放后按解说自动切幕' }
    : isAutoPlaying
      ? { label: '正在播放', hint: '按定时推进幕次；开启解说跟随可改为音频驱动切幕' }
      : { label: '手动浏览', hint: '点沙盘图标看考据；开启解说跟随后点图标即播报' };

  const activeCommercialEra =
    COMMERCIAL_PROSPERITY_ERAS.find((e) => e.id === prosperityEraId) ||
    COMMERCIAL_PROSPERITY_ERAS[1];

  return (
    <div
      data-density={viewDensity}
      className={`app-shell h-[100dvh] w-full flex flex-col bg-[#f7f4ee] text-[#1f1b16] overflow-hidden ${
        isImmersive ? '' : 'pt-safe'
      }`}
    >
      {/* Desktop 3-Zone Top Bar (>= 1024px) */}
      {!isImmersive && (
      <header className="hidden lg:flex items-center justify-between gap-8 h-14 px-6 bg-[#fcfaf6] border-b border-[#dfd7c8] shrink-0 z-30">
        <button
          type="button"
          onClick={() => setActiveTab('map')}
          className="text-lg font-bold font-editorial tracking-wide text-[#1f1b16] hover:text-[#8c2d19] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          沭阳时空舆图
        </button>

        <nav aria-label="主导航" className="flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative py-4 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active ? 'text-[#8c2d19]' : 'text-[#574e44] hover:text-[#1f1b16]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute left-0 right-0 bottom-0 h-0.5 bg-[#8c2d19]" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {panelCollapsed && activeTab === 'map' && (
            <button
              type="button"
              onClick={() => setPanelCollapsed(false)}
              title="展开考据/县志/寻根面板"
              className="min-h-[38px] px-3 rounded-md border border-[#cfc4b0] bg-[#f7f4ee] text-xs font-medium text-[#1f1b16] inline-flex items-center gap-1.5 hover:bg-[#ede7dc] cursor-pointer"
            >
              <PanelRightOpen className="w-3.5 h-3.5" />
              展开面板
            </button>
          )}
          <AuxToolsMenu />
          <NarrationFollowToggle />
          {/* PWA 安装 / 语音导览 / 长辈模式已收进「辅助」菜单 */}
          <button
            type="button"
            onClick={handleHeaderPrimaryAction}
            title={
              activeTab === 'map' && (layerMode === 'evolution' || layerMode === 'theater')
                ? '全局播映开关：与剧场档案卡内的播放按钮同步；自动播映时会进入专注档隐藏控制条'
                : '进入时空剧场，开始导览'
            }
            className="min-h-[38px] px-4 py-2 rounded-lg bg-[#8c2d19] hover:bg-[#732312] text-[#fcfaf6] text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            {activeTab === 'map' && (layerMode === 'evolution' || layerMode === 'theater') ? (
              isAutoPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>暂停播放</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>播放</span>
                </>
              )
            ) : (
              <>
                <MapIcon className="w-3.5 h-3.5" />
                <span>{activeTab === 'map' ? '进入剧场' : '回到舆图'}</span>
              </>
            )}
          </button>
        </div>
      </header>
      )}

      {/* Mobile & Tablet Compact Top Bar (< 1024px) */}
      {!isImmersive && (
      <header className={`lg:hidden flex items-center justify-between gap-2 h-12 px-4 border-b border-[#dfd7c8] shrink-0 z-30 transition-opacity duration-500 ${
        isFocus ? 'bg-[#fcfaf6]/80 backdrop-blur-sm' : 'bg-[#fcfaf6]'
      } ${chromeIdle ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        <span className="text-base font-bold font-editorial tracking-wide text-[#1f1b16] whitespace-nowrap truncate">
          沭阳时空舆图
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          {isFocus && (
            <button
              type="button"
              onClick={handleToggleFocus}
              className="min-h-[40px] px-2 text-xs font-medium text-[#8c2d19] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              退出专注
            </button>
          )}
          <AuxToolsMenu compact />
          <NarrationFollowToggle compact />
          {/* PWA 安装 / 语音导览 / 长辈模式已收进「辅助」菜单 */}
          {activeTab === 'map' ? (
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="min-h-[40px] px-2 text-xs font-medium text-[#8c2d19] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Info className="w-4 h-4" />
              <span>
                {selectedTownship
                  ? selectedTownship.properties.name
                  : selectedSite
                    ? '当前史料'
                    : layerMode === 'theater'
                      ? '剧场解说'
                      : '目录档案'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setActiveTab('map')}
              className="min-h-[40px] px-2 text-xs font-medium text-[#8c2d19] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <MapIcon className="w-4 h-4" />
              <span>回沙盘</span>
            </button>
          )}
        </div>
      </header>
      )}

      {/* Main Responsive Workspace */}
      <main className="flex-1 min-h-0 relative overflow-hidden lg:flex">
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
                  overlays={overlays}
                  onToggleOverlay={handleToggleOverlay}
                  showHydrologyOnRealMap={showHydrologyOnRealMap}
                  onChangeShowHydrologyOnRealMap={setShowHydrologyOnRealMap}
                  boatCityToggles={boatCityToggles}
                  onToggleBoatCityPeriod={handleToggleBoatCityPeriod}
                  currentEra={currentEra}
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
                  focusRequest={focusRequest}
                  isImmersive={isImmersive}
                  isFocus={isFocus}
                  onToggleImmersive={handleToggleImmersive}
                  onExitImmersive={handleExitImmersive}
                  onCalibrateGate={handleCalibrateGate}
                  prosperityEraId={prosperityEraId}
                  onJumpToGazetteer={handleJumpToGazetteer}
                  onSelectCommercialZone={handleSelectCommercialZone}
                  mobileSheetOpen={mobileSheetOpen}
                  onOpenMapCard={() => setMobileSheetOpen(false)}
                />
              </div>

              {/* Bottom Dock: Evolution Era Rail | Story Theater Deck | Boat City / Territory Summary */}
              {!isImmersive && !isFocus && (
              <div className="shrink-0 bg-[#fcfaf6] border-t border-[#dfd7c8] px-3 sm:px-4 py-2.5 z-20">
                {/* 控制条折叠把手：收起后可多让出 100–190px 给沙盘；「专注沙盘」进入 focus 档 */}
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
                          : layerMode === 'prosperity'
                            ? `业态：${activeCommercialEra.label}`
                            : '沙盘说明'}
                    </span>
                    <span className="shrink-0 text-[#8c2d19]">{dockCollapsed ? '展开 ▴' : '收起 ▾'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleFocus}
                    className="shrink-0 min-h-[28px] px-2 rounded-md border border-[#cfc4b0] text-[11px] text-[#8c2d19] hover:bg-[#f3ede2] cursor-pointer whitespace-nowrap"
                  >
                    专注沙盘 ⤢
                  </button>
                </div>
                {!dockCollapsed && (
                <>
                {layerMode === 'evolution' ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <p className="text-[#7c7163] truncate">
                        点下方档案标题，看家乡沿革（从古到今的名称和归属变化）如何在岁月里变迁
                      </p>
                      <button
                        type="button"
                        onClick={() => setMobileSheetOpen(true)}
                        className="lg:hidden min-h-[40px] inline-flex items-center text-[#8c2d19] font-medium whitespace-nowrap shrink-0"
                      >
                        详阅 →
                      </button>
                    </div>
                  </div>
                ) : layerMode === 'theater' ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <p className="text-[#574e44] truncate min-w-0">
                        <strong
                          className="font-editorial font-semibold"
                          style={{ color: activeStoryline.accentColor }}
                        >
                          第{currentStoryAct.actNumber}/{activeStoryline.acts.length}幕
                        </strong>
                        <span className="mx-1.5 text-[#cfc4b0]">·</span>
                        <span className="font-medium text-[#1f1b16]">{currentStoryAct.title}</span>
                      </p>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={storyActIndex <= 0}
                          onClick={() => handleSelectStoryAct(Math.max(0, storyActIndex - 1), true)}
                          className="min-h-[40px] min-w-[40px] rounded border border-[#cfc4b0] bg-[#f7f4ee] hover:bg-[#ede7dc] disabled:opacity-35 inline-flex items-center justify-center text-[#1f1b16] cursor-pointer disabled:cursor-not-allowed"
                          aria-label="上一幕"
                          title="切换上一幕（保持沙盘视野）"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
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
                          className="min-h-[40px] min-w-[40px] rounded border border-[#cfc4b0] bg-[#f7f4ee] hover:bg-[#ede7dc] disabled:opacity-35 inline-flex items-center justify-center text-[#1f1b16] cursor-pointer disabled:cursor-not-allowed"
                          aria-label="下一幕"
                          title="切换下一幕（保持沙盘视野）"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setMobileSheetOpen(true)}
                          className="lg:hidden min-h-[40px] inline-flex items-center text-[#8c2d19] font-medium whitespace-nowrap pl-1"
                        >
                          解说 →
                        </button>
                      </div>
                    </div>

                    <div
                      role="tablist"
                      aria-label="人物与事件时空剧场"
                      className="flex items-center gap-2 overflow-x-auto overscroll-contain no-scrollbar scroll-fade-x-both pb-0.5"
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
                            className={`shrink-0 px-3.5 py-2 rounded-lg border text-left transition-colors min-h-[44px] cursor-pointer ${
                              active
                                ? 'text-[#fcfaf6] border-transparent'
                                : 'bg-[#f7f4ee] border-[#dfd7c8] text-[#1f1b16] hover:bg-[#ede7dc]'
                            }`}
                            style={active ? { backgroundColor: story.accentColor } : undefined}
                          >
                            <div className="text-xs sm:text-sm font-semibold font-editorial whitespace-nowrap">
                              {story.title}
                            </div>
                            <div
                              className={`text-[11px] font-data whitespace-nowrap ${
                                active ? 'text-[#f2eae0]' : 'text-[#7c7163]'
                              }`}
                            >
                              {story.eraTag}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#7c7163]">
                      <span className="truncate min-w-0" title={guideState.hint}>
                        {guideState.hint}
                      </span>
                      <span
                        className="shrink-0 rounded-md border border-[#cfc4b0] bg-[#f7f4ee] px-2 py-0.5 font-medium text-[#574e44] whitespace-nowrap"
                        title="解说跟随开关在顶部工具栏；播映开关在顶部主按钮"
                      >
                        {guideState.label}
                      </span>
                    </div>
                  </div>
                ) : layerMode === 'prosperity' ? (
                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between gap-3 text-xs">
                      <p className="text-[#574e44] truncate">
                        <strong className="text-[#8c2d19] font-editorial font-semibold">
                          {activeCommercialEra.label}（{activeCommercialEra.period}）
                        </strong>
                        <span className="mx-1.5 text-[#cfc4b0]">·</span>
                        <span>{activeCommercialEra.summary}</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => setMobileSheetOpen(true)}
                        className="lg:hidden min-h-[40px] inline-flex items-center text-[#8c2d19] font-medium whitespace-nowrap shrink-0"
                      >
                        业态榜 →
                      </button>
                    </div>
                    <p className="text-[10px] leading-relaxed text-[#8c8070]">
                      这里只看商贸热度和业态分布。切时期请在档案栏操作；想对照古城墙，切到「船城古迹」即可。
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2 py-0.5 text-xs text-[#574e44]">
                    <span>
                      {layerMode === 'boatcity'
                        ? '明清船城对照：万历砖城与今沭城街道可分别开关、也可叠合；点击文峰塔、大成殿、紫藤花园等坐标阅轶事并直达县志考据。'
                        : '点地图上的任意镇街，即可高亮查档案；左下角「图层」可切换区划显示。'}
                    </span>
                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleChangeLayerMode('evolution')}
                        className="text-[#8c2d19] font-medium hover:underline whitespace-nowrap cursor-pointer"
                      >
                        回朝代轴
                      </button>
                    </div>
                  </div>
                )}

                {/* 朝代档案标题（仅沿革模式）：左右滑动切换、点标题展开全表，靠边加速；无箭头、无滑轨 */}
                {layerMode === 'evolution' && (
                <div className="pt-2 mt-2 border-t border-[#ebe3d5] relative">
                  <div
                    onPointerDown={handleEraPointerDown}
                    onPointerMove={handleEraPointerMove}
                    onPointerUp={handleEraPointerUp}
                    onPointerCancel={handleEraPointerUp}
                    className="flex items-center gap-1.5 select-none touch-pan-y"
                  >
                    <button
                      type="button"
                      onClick={() => setEraMenuOpen((v) => !v)}
                      aria-expanded={eraMenuOpen}
                      className="flex-1 min-w-0 text-left px-2 py-1 rounded-md hover:bg-[#f3ede2] cursor-pointer"
                    >
                      <div className="flex items-baseline gap-2 min-w-0">
                        <span className="text-sm font-editorial font-semibold text-[#8c2d19] truncate">
                          {currentEra.name}
                        </span>
                        <span className="text-[10px] font-data text-[#7c7163] tabular-nums shrink-0">
                          {currentEra.yearRange}
                        </span>
                        <span className="text-[10px] text-[#b8ac99] shrink-0">▾</span>
                      </div>
                      <p className="text-[10px] text-[#8c8070] truncate mt-0.5">{currentEra.superior}</p>
                    </button>
                    <span className="text-[10px] font-data text-[#7c7163] shrink-0 tabular-nums">
                      {eraIndex + 1}/{SHUYANG_ERAS.length}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#b8ac99] mt-0.5 pl-2" title="左右滑动切换朝代，滑到两端可加速翻页">左右滑动切朝代 · 两端加速</p>

                  {eraMenuOpen && (
                    <div
                      role="listbox"
                      aria-label="选择朝代"
                      className="absolute bottom-full left-0 right-0 mb-1 z-30 max-h-[46vh] overflow-y-auto rounded-lg border border-[#dfd7c8] bg-[#fcfaf6] shadow-xl p-1.5 grid grid-cols-2 sm:grid-cols-3 gap-1"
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
                          <div className={`text-[10px] font-data tabular-nums truncate ${idx === eraIndex ? 'text-[#f2dcd3]' : 'text-[#7c7163]'}`}>
                            {era.yearRange}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                )}

                <p className="hidden sm:block text-[10px] text-[#8c8070] mt-1.5" title="城内大街与四城门已按现行坐标校准；右下角指南针可展开缩放、旋转工具。">
                  坐标已校准 · 右下角指南针可缩放旋转
                </p>
                </>
                )}
              </div>
              )}
            </div>

            {/* Right Docked Inspector on Desktop / Slide-Up Bottom Sheet on Mobile */}
            {!isImmersive && !isFocus && (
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
              onToggleAutoPlay={() => setIsAutoPlaying((p) => !p)}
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
              selectedCommercialZoneId={selectedCommercialZoneId}
              onJumpToGazetteer={handleJumpToGazetteer}
              desktopCollapsed={inspectorCollapsed}
              onToggleDesktopCollapsed={() => setInspectorCollapsed((v) => !v)}
            />
            )}
          </div>

        {/* 桌面端右侧联动面板：舆图常驻左侧，三页签在此切换；可折叠以聚焦舆图 */}
        <aside
          className={`${
            activeTab !== 'map' && !panelCollapsed ? 'hidden lg:flex' : 'hidden'
          } w-[480px] xl:w-[520px] shrink-0 flex-col border-l border-[#dfd7c8] bg-[#f7f4ee] min-h-0`}
        >
          <div className="shrink-0 h-11 px-4 flex items-center justify-between border-b border-[#dfd7c8] bg-[#fcfaf6]">
            <span className="text-sm font-semibold font-editorial text-[#1f1b16]">
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
            </span>
            <button
              type="button"
              onClick={() => {
                setPanelCollapsed(true);
                setActiveTab('map');
              }}
              title="回到舆图，并折叠面板让舆图占满宽度（顶部「展开面板」可恢复）"
              className="min-h-[36px] px-2 text-xs text-[#8c2d19] hover:underline cursor-pointer"
            >
              回舆图 ⤢
            </button>
          </div>
          <div className="desktop-linked-panel flex-1 min-h-0 overflow-y-auto">
            {activeTab === 'debate' && (
              <DebateAndTopicsView onOpenOnMap={handlePanelOpenOnMap} />
            )}
            {activeTab === 'gazetteer' && (
              <GazetteerView
                onLocateOnMap={handlePanelOpenOnMap}
                initialTarget={gazetteerTarget}
              />
            )}
            {activeTab === 'roots' && (
              <RootsCardView
                onLocateTownOnMap={handlePanelOpenOnMap}
                initialTownshipId={rootsTargetTownshipId}
              />
            )}
          </div>
        </aside>

        {/* 手机端仍为整页切换 */}
        <div className={activeTab !== 'map' ? 'block lg:hidden h-full overflow-y-auto' : 'hidden'}>
          {activeTab === 'debate' && <DebateAndTopicsView onOpenOnMap={handleOpenOnMap} />}
          {activeTab === 'gazetteer' && (
            <GazetteerView onLocateOnMap={handleOpenOnMap} initialTarget={gazetteerTarget} />
          )}
          {activeTab === 'roots' && (
            <RootsCardView
              onLocateTownOnMap={handleOpenOnMap}
              initialTownshipId={rootsTargetTownshipId}
            />
          )}
        </div>
      </main>

      {/* Mobile & Tablet Fixed Bottom Tab Bar (< 1024px) */}
      {!isImmersive && (
      <nav
        aria-label="移动端底部导航"
        className={`lg:hidden grid grid-cols-4 h-14 pb-safe border-t border-[#dfd7c8] shrink-0 z-30 transition-opacity duration-500 ${
          isFocus ? 'bg-[#fcfaf6]/80 backdrop-blur-sm' : 'bg-[#fcfaf6]/95 backdrop-blur-sm'
        } ${chromeIdle ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                active ? 'text-[#8c2d19] font-semibold' : 'text-[#6b6054]'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon className="w-[20px] h-[20px]" />
              <span className="text-[11px] leading-none whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>
      )}

      <OfflineIndicator />
    </div>
  );
}
