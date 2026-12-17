import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Box,
  ChevronLeft,
  ChevronRight,
  Compass,
  Film,
  Flame,
  MapPin,
  Pause,
  Play,
  ScrollText,
  Search,
  X,
} from 'lucide-react';
import { openExternalShipCity3D, SITE_ID_TO_3D_LANDMARK } from '../utils/shipCity3dBridge';
import { NarrationButton } from './NarrationPlayer';
import {
  AdminAreaMode,
  BaseMapStyle,
  BOAT_CITY_SITE_IDS,
  BoatCityPeriodToggles,
  COMMERCIAL_PROSPERITY_ERAS,
  COMMERCIAL_ZONES,
  CommercialEraId,
  CULTURAL_LANDMARK_IDS,
  ERA_ADMIN_PERIOD,
  GazetteerJumpTarget,
  HISTORICAL_SITES,
  HistoricalEra,
  HistoricalSite,
  MapLayerMode,
  MapOverlayToggles,
  SiteCategory,
} from '../data/shuyangData';
import {
  TownshipGeoJsonCollection,
  TownshipGeoJsonFeature,
  TownshipKind,
} from '../data/shuyangTownshipsGeoJson';
import { HistoricalStoryline } from '../data/storyTheaterData';
import { getTownshipKnowledgeSummary } from '../data/knowledgeMapLinks';

interface SiteInspectorProps {
  site: HistoricalSite | null;
  selectedTownship: TownshipGeoJsonFeature | null;
  townshipCollection: TownshipGeoJsonCollection;
  currentEra: HistoricalEra;
  layerMode: MapLayerMode;
  adminAreaMode: AdminAreaMode;
  overlays: MapOverlayToggles;
  baseMap: BaseMapStyle;
  onChangeBaseMap: (style: BaseMapStyle) => void;
  boatCityToggles: BoatCityPeriodToggles;
  onToggleBoatCityPeriod: (key: keyof BoatCityPeriodToggles) => void;
  activeStoryline: HistoricalStoryline;
  storyActIndex: number;
  isAutoPlaying: boolean;
  onSelectStoryAct: (index: number) => void;
  onToggleAutoPlay: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectSiteById: (id: string) => void;
  onSelectTownship: (feature: TownshipGeoJsonFeature) => void;
  onOpenRootsForTownship: (townshipId: string) => void;
  onClearSelection: () => void;
  onJumpToDebate: () => void;
  prosperityEraId: CommercialEraId;
  onChangeProsperityEra: (era: CommercialEraId) => void;
  /** 2D 船城视图内是否叠加商贸热力 */
  boatCityProsperityOn?: boolean;
  onToggleBoatCityProsperity?: () => void;
  /** 商贸片区选中态：与地图 pin 闭环，档案卡高亮对应片区 */
  selectedCommercialZoneId?: string | null;
  onJumpToGazetteer?: (target: GazetteerJumpTarget) => void;
  /** 打开古沭八景诗画折子 */
  onOpenBajing?: () => void;
  /** 桌面档案栏：停靠在沙盘左侧，可整体收起让沙盘占满宽度 */
  desktopCollapsed?: boolean;
  onToggleDesktopCollapsed?: () => void;
}

type InspectorTab = 'intro' | 'citations' | 'arts';
type TownshipFilter = 'all' | TownshipKind;
/** 移动端档案抽屉三档吸附：peek 只露标题摘要，沙盘仍占七成；half/full 按需深读 */
type SheetSnap = 'peek' | 'half' | 'full';

const CITATION_TONE: Record<string, string> = {
  official: 'text-[#2d5e43]',
  pro: 'text-[#8c2d19]',
  dissent: 'text-[#2b506e]',
  early: 'text-[#8b6834]',
  gazetteer: 'text-[#574e44]',
};

const CATEGORY_LABEL: Record<SiteCategory, string> = {
  capital: '今县治',
  'ancient-capital': '历代古治所',
  gate: '明清古城门',
  'wall-relic': '船城城迹巷陌',
  landmark: '历史四至界标',
  'route-node': '宋江行军节点',
  subdistrict: '现代六街道',
  cultural: '县志人文地标',
};

const KIND_LABEL: Record<TownshipKind, string> = {
  street: '街道办事处',
  town: '建制镇',
  township: '建制乡',
};

export const SiteInspector: React.FC<SiteInspectorProps> = ({
  site,
  selectedTownship,
  townshipCollection,
  currentEra,
  layerMode,
  adminAreaMode,
  overlays,
  baseMap,
  onChangeBaseMap,
  boatCityToggles,
  onToggleBoatCityPeriod,
  activeStoryline,
  storyActIndex,
  isAutoPlaying,
  onSelectStoryAct,
  onToggleAutoPlay,
  mobileOpen,
  onCloseMobile,
  onSelectSiteById,
  onSelectTownship,
  onOpenRootsForTownship,
  onClearSelection,
  onJumpToDebate,
  prosperityEraId,
  onChangeProsperityEra,
  boatCityProsperityOn = false,
  onToggleBoatCityProsperity,
  selectedCommercialZoneId,
  onJumpToGazetteer,
  onOpenBajing,
  desktopCollapsed = false,
  onToggleDesktopCollapsed,
}) => {
  const [tab, setTab] = useState<InspectorTab>('intro');
  const [townshipFilter, setTownshipFilter] = useState<TownshipFilter>('all');
  const [townshipSearch, setTownshipSearch] = useState<string>('');
  // 剧场移动端：字幕条为默认态，点「详阅」才展开完整解说（正文/配图/幕次列表）
  const [theaterDetailOpen, setTheaterDetailOpen] = useState(false);
  // 移动端抽屉吸附档：每次打开默认 peek（剧场默认 half，保留字幕动画可见区）
  const [sheetSnap, setSheetSnap] = useState<SheetSnap>('peek');
  const sheetDragRef = useRef<{ startY: number; lastY: number; moved: boolean } | null>(null);

  useEffect(() => {
    if (mobileOpen) setSheetSnap(layerMode === 'theater' ? 'half' : 'peek');
  }, [mobileOpen, layerMode]);

  useEffect(() => {
    if (layerMode === 'theater') setTheaterDetailOpen(sheetSnap === 'full');
  }, [sheetSnap, layerMode]);

  // 把手上滑升档、下滑降档，快速下滑关闭；轻点循环三档
  const handleSheetPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    sheetDragRef.current = { startY: e.clientY, lastY: e.clientY, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const handleSheetPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = sheetDragRef.current;
    if (!d) return;
    if (Math.abs(e.clientY - d.startY) > 6) d.moved = true;
    d.lastY = e.clientY;
  };
  const handleSheetPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = sheetDragRef.current;
    sheetDragRef.current = null;
    if (!d) return;
    const delta = e.clientY - d.startY;
    if (delta > 60) {
      onCloseMobile();
    } else if (delta < -50) {
      setSheetSnap((s) => (s === 'peek' ? 'half' : 'full'));
    } else if (!d.moved) {
      setSheetSnap((s) => (s === 'peek' ? 'half' : s === 'half' ? 'full' : 'peek'));
    }
  };

  const coreSiteIds =
    layerMode === 'evolution'
      ? currentEra.activeSites
      : layerMode === 'boatcity'
        ? BOAT_CITY_SITE_IDS
        : ['site_shucheng', 'lm_jianlingshan', 'lm_anfengshan', 'lm_gaogou', 'lm_qianji_liuji'];

  const filteredTownships = useMemo(() => {
    const q = townshipSearch.trim();
    return townshipCollection.features.filter((f) => {
      if (townshipFilter !== 'all' && f.properties.kind !== townshipFilter) return false;
      if (q && !f.properties.name.includes(q) && !f.properties.ancientLineage.includes(q)) return false;
      return true;
    });
  }, [townshipCollection.features, townshipFilter, townshipSearch]);

  const renderSiteList = (ids: string[]) => (
    <div className="divide-y divide-[#ede7dc] border border-[#dfd7c8] rounded-lg bg-[#fcfaf6]">
      {ids.map((id) => {
        const item = HISTORICAL_SITES[id];
        if (!item) return null;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelectSiteById(id)}
            className="w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-[#f3ede2] transition-colors min-h-[44px] cursor-pointer"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-[#1f1b16] truncate">{item.name}</span>
              <span className="block text-[11px] text-[#7c7163] truncate">{item.eraLabel}</span>
            </span>
            <span className="text-xs text-[#8c2d19] shrink-0">定位 →</span>
          </button>
        );
      })}
    </div>
  );

  const renderContent = () => {
    // 1. Selected Township GeoJSON Detail Card
    if (selectedTownship) {
      const p = selectedTownship.properties;
      return (
        <div className="flex flex-col h-full">
          <div className="px-5 pt-4 pb-3 border-b border-[#dfd7c8] bg-[#fcfaf6]">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#7c7163]">
                  <span className="font-medium text-[#8c2d19]">{KIND_LABEL[p.kind]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-data">区划码 {p.adcode}</span>
                </div>
                <h2 className="text-xl font-semibold text-[#1f1b16] font-editorial mt-1 leading-snug">
                  {p.name}
                </h2>
                <p className="text-[11px] text-[#7c7163] font-data mt-1">
                  中心坐标 · {p.center[0].toFixed(4)}°E, {p.center[1].toFixed(4)}°N
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <NarrationButton id={`township_${p.id}`} label="听沿革" compact />
                <button
                  type="button"
                  onClick={onClearSelection}
                  className="hidden lg:inline-flex min-h-[34px] px-2.5 items-center justify-center rounded-md text-xs text-[#574e44] hover:bg-[#ede7dc] transition-colors cursor-pointer"
                >
                  返回目录
                </button>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  className="lg:hidden min-h-[40px] min-w-[40px] -mr-2 -mt-1 flex items-center justify-center rounded-lg text-[#574e44] hover:bg-[#ede7dc]"
                  aria-label="关闭详情抽屉"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            <div className="p-4 rounded-lg bg-[#fcfaf6] border border-[#dfd7c8] space-y-2">
              <p className="text-xs font-medium text-[#8c2d19]">历史建置与地理脉络</p>
              <p className="text-sm text-[#1f1b16] leading-7">{p.ancientLineage}</p>
            </div>

            <div className="p-4 rounded-lg bg-[#fcfaf6] border border-[#dfd7c8] space-y-2">
              <p className="text-xs font-medium text-[#2b506e]">当代产业与区域定位</p>
              <p className="text-sm text-[#3b332a] leading-7">{p.modernFeature}</p>
            </div>

            <div className="p-3.5 rounded-lg bg-[#f3ede2] border border-[#dfd7c8] space-y-1.5">
              <p className="text-xs font-medium text-[#574e44]">县志辑要与区划说明</p>
              <p className="text-xs text-[#574e44] leading-relaxed">{p.gazetteerNote}</p>
            </div>

            {(() => {
              const knowledge = getTownshipKnowledgeSummary(p.id);
              const preview = [
                ...knowledge.figures.slice(0, 2),
                ...knowledge.heritage.slice(0, 3),
                ...knowledge.eras.slice(0, 2),
              ];
              const hidden = knowledge.total - preview.length - Math.min(knowledge.debates.length, 2);
              const jump = (id: string, label: string) =>
                onJumpToGazetteer?.({ tab: 'culture', itemId: id, label });
              return (
                <details className="p-3.5 rounded-lg bg-[#fcfaf6] border border-[#dfd7c8] space-y-2 group">
                  <summary className="flex items-center justify-between gap-2 cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden">
                    <span className="text-xs font-medium text-[#2b506e]">
                      知识库关联 · {knowledge.total} 条
                    </span>
                    <span className="text-[10px] text-[#7c7163]">人物·遗产·沿革·考据 ▾</span>
                  </summary>
                  {preview.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {preview.map((entry) => (
                        <button
                          key={`${entry.kind}-${entry.id}`}
                          type="button"
                          onClick={() => jump(entry.id, entry.label)}
                          className="px-2 py-1 rounded-md border border-[#dfd7c8] bg-[#f7f4ee] text-[11px] text-[#1f1b16] hover:border-[#8c2d19] hover:text-[#8c2d19] transition-colors cursor-pointer"
                        >
                          <span className="text-[10px] text-[#8c8070] mr-1">
                            {entry.kind === 'figure' ? '人物' : entry.kind === 'heritage' ? '遗产' : '沿革'}
                          </span>
                          {entry.label}
                        </button>
                      ))}
                    </div>
                  )}
                  {knowledge.debates.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#ede7dc]">
                      {knowledge.debates.slice(0, 2).map((debate) => (
                        <button
                          key={debate.id}
                          type="button"
                          onClick={() => jump(debate.id, debate.title)}
                          className="px-2 py-1 rounded-md bg-[#f5f0e5] text-[11px] text-[#8b6834] hover:bg-[#ede2cd] transition-colors cursor-pointer"
                        >
                          考据 · {debate.title}
                        </button>
                      ))}
                    </div>
                  )}
                  {hidden > 0 && (
                    <button
                      type="button"
                      onClick={() => onJumpToGazetteer?.({ tab: 'culture', itemId: '', label: '县志人文' })}
                      className="self-start text-[11px] text-[#8c2d19] hover:underline cursor-pointer"
                    >
                      另有 {hidden} 条同类词条，前往县志人文查看 →
                    </button>
                  )}
                </details>
              );
            })()}

            <div className="space-y-2.5 pt-1">
              {p.linkedSiteId && HISTORICAL_SITES[p.linkedSiteId] && (
                <button
                  type="button"
                  onClick={() => onSelectSiteById(p.linkedSiteId!)}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#8c2d19] hover:bg-[#732312] text-[#fcfaf6] text-xs font-medium transition-colors cursor-pointer"
                >
                  深入查阅境内核心史迹：{HISTORICAL_SITES[p.linkedSiteId].name} →
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenRootsForTownship(p.id)}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-lg border border-[#cfc4b0] bg-[#fcfaf6] hover:bg-[#ede7dc] text-[#1f1b16] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Compass className="w-4 h-4 text-[#8c2d19]" />
                <span>生成「{p.name}」千年寻根名片 →</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    // 2. Selected Historical Site Archive Card
    if (site) {
      return (
        <div className="flex flex-col h-full">
          <div className="px-5 pt-4 pb-3 border-b border-[#dfd7c8] bg-[#fcfaf6]">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#7c7163]">
                  <span className="font-medium text-[#8c2d19]">{CATEGORY_LABEL[site.category]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{site.eraLabel}</span>
                </div>
                <h2 className="text-lg font-semibold text-[#1f1b16] font-editorial mt-1 leading-snug">
                  {site.name}
                </h2>
                <p className="text-[11px] text-[#7c7163] font-data mt-1">
                  {site.precision === 'exact' ? '实址坐标' : '文献推算方位'} ·{' '}
                  {site.coord[0].toFixed(4)}°E, {site.coord[1].toFixed(4)}°N
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <NarrationButton id={`site_${site.id}`} label="听史料" compact />
                <button
                  type="button"
                  onClick={onClearSelection}
                  className="hidden lg:inline-flex min-h-[34px] px-2.5 items-center justify-center rounded-md text-xs text-[#574e44] hover:bg-[#ede7dc] transition-colors cursor-pointer"
                >
                  返回目录
                </button>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  className="lg:hidden min-h-[40px] min-w-[40px] -mr-2 -mt-1 flex items-center justify-center rounded-lg text-[#574e44] hover:bg-[#ede7dc]"
                  aria-label="关闭详情抽屉"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          <div className="px-5 bg-[#fcfaf6] border-b border-[#dfd7c8] flex items-center gap-6">
            {(
              [
                { id: 'intro', label: '白话简史', icon: MapPin },
                { id: 'citations', label: `史料依据 (${site.citations.length})`, icon: ScrollText },
                { id: 'arts', label: '方志艺文', icon: BookOpen },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`py-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap min-h-[44px] cursor-pointer ${
                    active
                      ? 'border-[#8c2d19] text-[#8c2d19]'
                      : 'border-transparent text-[#574e44] hover:text-[#1f1b16]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {tab === 'intro' && (
              <>
                <p className="text-sm text-[#1f1b16] leading-7">{site.intro}</p>
                <div className="p-3.5 rounded-lg bg-[#f3ede2] border border-[#dfd7c8] space-y-1">
                  <p className="text-xs font-medium text-[#574e44]">今地名参照与考据说明</p>
                  <p className="text-xs text-[#574e44] leading-relaxed">{site.modernRef}</p>
                </div>
                {SITE_ID_TO_3D_LANDMARK[site.id] && (
                  <button
                    type="button"
                    onClick={() =>
                      openExternalShipCity3D({ landmarkId: SITE_ID_TO_3D_LANDMARK[site.id] })
                    }
                    className="w-full min-h-[42px] px-4 py-2 rounded-lg border border-[#b5935b] bg-[#f7efe0] hover:bg-[#efe1c6] text-[#7b2917] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span>步入 3D 船城看此建筑 →</span>
                  </button>
                )}
                {site.gazetteerLink && onJumpToGazetteer && (
                  <button
                    type="button"
                    onClick={() => onJumpToGazetteer(site.gazetteerLink!)}
                    className="w-full min-h-[42px] px-4 py-2 rounded-lg bg-[#8c2d19] hover:bg-[#732312] text-[#fcfaf6] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{site.gazetteerLink.label || '深入考据：前往县志人文'} →</span>
                  </button>
                )}
                {site.id === 'site_zhongcheng' && (
                  <button
                    type="button"
                    onClick={onJumpToDebate}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#8c2d19] hover:bg-[#732312] text-[#fcfaf6] text-xs font-medium transition-colors cursor-pointer"
                  >
                    查看「鲁国中城之谜」历代考据文献对照
                  </button>
                )}
              </>
            )}

            {tab === 'citations' && (
              <div className="space-y-3">
                {site.citations.map((c, index) => (
                  <article
                    key={`${site.id}-cite-${index}`}
                    className="p-4 rounded-lg bg-[#fcfaf6] border border-[#dfd7c8] space-y-2"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={`font-semibold ${CITATION_TONE[c.type] || 'text-[#8c2d19]'}`}>
                        {c.tag}
                      </span>
                      {c.pageRef && (
                        <>
                          <span className="text-[#cfc4b0]">·</span>
                          <span className="font-data text-[#7c7163]">{c.pageRef}</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-[#1f1b16]">{c.book}</h3>
                    <blockquote className="py-2 px-3 rounded bg-[#f5f0e5] text-xs text-[#3b332a] font-editorial leading-relaxed">
                      “{c.quote}”
                    </blockquote>
                    <p className="text-xs text-[#574e44] leading-relaxed">{c.note}</p>
                  </article>
                ))}
              </div>
            )}

            {tab === 'arts' && (
              <article className="p-4 rounded-lg bg-[#fcfaf6] border border-[#dfd7c8] space-y-2.5">
                <p className="text-xs text-[#8b6834] font-medium">地方志艺文与风物摘录</p>
                <p className="text-sm text-[#1f1b16] font-editorial leading-7">{site.arts}</p>
                <p className="text-xs text-[#7c7163] pt-2 border-t border-[#ede7dc]">
                  参考书目：康熙《沭阳县志》（1674）、民国《重修沭阳县志》（1918）、1997年版及2013年版《沭阳县志》。
                </p>
              </article>
            )}
          </div>
        </div>
      );
    }

    // 3. Spatiotemporal Story Theater Narrative Inspector
    if (layerMode === 'theater') {
      const act = activeStoryline.acts[storyActIndex] || activeStoryline.acts[0];
      const total = activeStoryline.acts.length;
      const STORY_SITE_3D_FALLBACK: Record<string, string> = {
        site_shucheng: 'lm_yamen',
        cult_yuanmei: 'lm_yamen',
      };
      const act3dLandmark = act.linkedSiteId
        ? SITE_ID_TO_3D_LANDMARK[act.linkedSiteId] || STORY_SITE_3D_FALLBACK[act.linkedSiteId]
        : undefined;
      return (
        <div className="flex flex-col h-full min-h-0 paper-canvas-bg">
          <div className="shrink-0 px-5 pt-4 pb-3 border-b border-[#dfd7c8] bg-[#fcfaf6]/95 relative">
            <div
              className="absolute top-0 left-0 right-0 h-[3px]"
              style={{ backgroundColor: activeStoryline.accentColor }}
            />
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: activeStoryline.accentColor }}>
                  <Film className="w-3.5 h-3.5 shrink-0" />
                  <span>时空剧场 · {activeStoryline.protagonist}</span>
                </div>
                <h2 className="text-lg font-semibold text-[#1f1b16] font-editorial mt-1 leading-snug">
                  {activeStoryline.title}
                </h2>
                <p className="text-[11px] text-[#7c7163] mt-0.5">{activeStoryline.eraTag}</p>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                className="lg:hidden min-h-[38px] min-w-[38px] -mr-2 -mt-1 flex items-center justify-center rounded-lg text-[#574e44] hover:bg-[#ede7dc]"
                aria-label="关闭剧场解说"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
            <div key={act.id} className="p-4 rounded-xl paper-card-surface space-y-3 animate-panel-enter">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1.5 text-xs font-semibold font-data"
                  style={{ color: activeStoryline.accentColor }}
                >
                  {isAutoPlaying && (
                    <span className="inline-flex items-end gap-[2px] h-3 mr-0.5" aria-hidden="true">
                      <span className="audio-eq-bar h-3" style={{ backgroundColor: activeStoryline.accentColor }} />
                      <span className="audio-eq-bar h-3" style={{ backgroundColor: activeStoryline.accentColor }} />
                      <span className="audio-eq-bar h-3" style={{ backgroundColor: activeStoryline.accentColor }} />
                    </span>
                  )}
                  第 {act.actNumber} / {total} 幕 · {act.yearLabel}
                </span>
                <button
                  type="button"
                  onClick={onToggleAutoPlay}
                  title="与剧场控制条同步的播映开关"
                  className={`min-h-[36px] px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    isAutoPlaying
                      ? 'border-[#8c2d19] bg-[#8c2d19] text-[#fcfaf6] shadow-xs'
                      : 'border-[#cfc4b0] bg-[#f7f4ee] hover:bg-[#ede7dc] text-[#1f1b16]'
                  }`}
                >
                  {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isAutoPlaying ? '暂停播映' : '启幕播映'}</span>
                </button>
              </div>

              <h3 className="text-base sm:text-[17px] font-semibold text-[#1f1b16] font-editorial leading-snug">
                {act.title}
              </h3>

              {activeStoryline.artImage && (
                <figure className={`rounded-lg art-frame-mount overflow-hidden ${theaterDetailOpen ? '' : 'hidden lg:block'}`}>
                  <img
                    src={activeStoryline.artImage}
                    alt={activeStoryline.artCaption || activeStoryline.title}
                    loading="lazy"
                    className={`w-full h-auto object-contain bg-[#fcfaf6] rounded opacity-95 ${
                      theaterDetailOpen ? 'max-h-[260px]' : 'max-h-[320px]'
                    }`}
                  />
                  <figcaption className="px-2.5 pt-2 pb-1 text-[10px] text-[#7c7163] leading-relaxed">
                    {activeStoryline.artCaption}
                    {activeStoryline.artCredit && (
                      <span className="ml-1 text-[#a09480]">（{activeStoryline.artCredit}）</span>
                    )}
                  </figcaption>
                </figure>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-[#7c7163] inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-[#8c2d19]" />
                  <span>{act.placeName}</span>
                </p>
                <NarrationButton
                  id={`story_${activeStoryline.id}_${act.id}`}
                  label="解说本幕"
                  className="shrink-0"
                />
              </div>

              <p className={`text-[#1f1b16] leading-7 text-sm ${
                theaterDetailOpen ? '' : 'line-clamp-2 lg:line-clamp-none'
              }`}>
                {act.narrative}
              </p>

              <blockquote className={`p-3.5 rounded-r-lg quote-rubric text-[#3b332a] font-editorial leading-relaxed space-y-1.5 text-xs ${
                theaterDetailOpen ? '' : 'hidden lg:block'
              }`}>
                <p>{act.quote}</p>
                <footer className="text-[11px] text-[#7c7163] not-italic font-sans text-right">
                  —— {act.quoteSource}
                </footer>
              </blockquote>

              <div className={`pt-2 border-t border-[#ede7dc] text-xs text-[#574e44] ${
                theaterDetailOpen ? '' : 'hidden lg:block'
              }`}>
                <span className="font-medium text-[#1f1b16]">今地参照：</span>
                {act.modernCorrespondence}
              </div>

              {/* 移动端字幕条：点此展开完整解说；展开后沙盘可见区缩小，符合「看沙盘为主、读文字按需」 */}
              <button
                type="button"
                onClick={() => setSheetSnap((s) => (s === 'full' ? 'half' : 'full'))}
                className="lg:hidden w-full min-h-[38px] rounded-md border border-[#cfc4b0] bg-[#f7f4ee] text-[11px] font-medium text-[#8c2d19] cursor-pointer"
              >
                {theaterDetailOpen ? '收起详阅 · 看沙盘动画 ▲' : '展开完整解说 ▼'}
              </button>
            </div>

            <div className={`space-y-2 ${theaterDetailOpen ? '' : 'hidden lg:block'}`}>
              {act.linkedSiteId && HISTORICAL_SITES[act.linkedSiteId] && (
                <button
                  type="button"
                  onClick={() => onSelectSiteById(act.linkedSiteId!)}
                  className="w-full min-h-[40px] px-3.5 py-2 rounded-lg border border-[#cfc4b0] bg-[#fcfaf6] hover:bg-[#ede7dc] text-xs font-medium text-[#8c2d19] transition-colors cursor-pointer text-left flex items-center justify-between"
                >
                  <span>展开本幕关联坐标考据：{HISTORICAL_SITES[act.linkedSiteId].name}</span>
                  <span>→</span>
                </button>
              )}
              {act3dLandmark && (
                <button
                  type="button"
                  onClick={() => openExternalShipCity3D({ landmarkId: act3dLandmark })}
                  className="w-full min-h-[40px] px-3.5 py-2 rounded-lg border border-[#b85d3b]/45 bg-[#f9efe9] hover:bg-[#f2e2d8] text-xs font-medium text-[#a8382b] transition-colors cursor-pointer text-left flex items-center justify-between"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Box className="w-3.5 h-3.5" />
                    <span>步入 3D 船城看此实景</span>
                  </span>
                  <span>→</span>
                </button>
              )}
            </div>

            <div className={`pt-2 border-t border-[#dfd7c8] space-y-2 ${theaterDetailOpen ? '' : 'hidden lg:block'}`}>
              <p className="text-xs font-medium text-[#7c7163]">全剧幕次（点击切换视角）</p>
              <div className="relative rounded-xl border border-[#dfd7c8] bg-[#fcfaf6] overflow-hidden divide-y divide-[#ede7dc]">
                {activeStoryline.acts.map((item, idx) => {
                  const active = idx === storyActIndex;
                  const passed = idx < storyActIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectStoryAct(idx)}
                      className={`w-full px-3.5 py-2.5 text-left flex items-center gap-3 transition-colors min-h-[44px] cursor-pointer ${
                        active ? 'bg-[#f4ebe0]/90' : 'hover:bg-[#f3ede2]'
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-full text-[11px] font-bold font-data flex items-center justify-center shrink-0 transition-transform"
                        style={
                          active
                            ? {
                                backgroundColor: activeStoryline.accentColor,
                                color: '#fcfaf6',
                                boxShadow: `0 0 0 3px ${activeStoryline.accentColor}26`,
                              }
                            : passed
                              ? {
                                  backgroundColor: `${activeStoryline.accentColor}20`,
                                  color: activeStoryline.accentColor,
                                }
                              : { backgroundColor: '#ede7dc', color: '#574e44' }
                        }
                      >
                        {item.actNumber}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-medium text-[#1f1b16] truncate">
                          {item.placeName}
                        </span>
                        <span className="block text-[11px] text-[#7c7163] truncate">{item.title}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      );
    }

    // 4. Commercial Prosperity Heatmap Directory（已并入 2D 船城视图，开启热力开关时呈现）
    if (layerMode === 'prosperity' || (layerMode === 'boatcity' && boatCityProsperityOn)) {
      const activeEraMeta =
        COMMERCIAL_PROSPERITY_ERAS.find((e) => e.id === prosperityEraId) ||
        COMMERCIAL_PROSPERITY_ERAS[1];
      const sortedZones = [...COMMERCIAL_ZONES].sort(
        (a, b) =>
          Number(b.id === selectedCommercialZoneId) - Number(a.id === selectedCommercialZoneId) ||
          b.eras[prosperityEraId].intensity - a.eras[prosperityEraId].intensity,
      );

      return (
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {layerMode === 'boatcity' && onToggleBoatCityProsperity && (
            <div className="inline-flex w-full rounded-lg bg-[#ede7dc] p-1 border border-[#dfd7c8]">
              <button
                type="button"
                onClick={onToggleBoatCityProsperity}
                className="flex-1 py-1.5 text-xs font-medium rounded-md text-[#574e44] hover:text-[#1f1b16] cursor-pointer"
              >
                船城古迹切片
              </button>
              <button
                type="button"
                aria-pressed="true"
                className="flex-1 py-1.5 text-xs font-semibold rounded-md bg-[#fcfaf6] text-[#8c2d19] shadow-xs cursor-default"
              >
                商贸热力业态榜
              </button>
            </div>
          )}
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs text-[#8c2d19] font-medium inline-flex items-center gap-1">
                <Flame className="w-3.5 h-3.5" />
                <span>商贸热力演变 · {activeEraMeta.period}</span>
              </p>
              <button
                type="button"
                onClick={onCloseMobile}
                className="lg:hidden min-h-[36px] min-w-[36px] -mr-2 -mt-1 flex items-center justify-center rounded-lg text-[#574e44] hover:bg-[#ede7dc]"
                aria-label="关闭商贸热力面板"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <h2 className="text-xl font-semibold text-[#1f1b16] font-editorial">
              沭城商贸繁华演变（{activeEraMeta.label}）
            </h2>
            <p className="text-sm text-[#574e44] leading-relaxed">{activeEraMeta.summary}</p>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {COMMERCIAL_PROSPERITY_ERAS.map((era) => {
              const active = era.id === prosperityEraId;
              return (
                <button
                  key={era.id}
                  type="button"
                  onClick={() => onChangeProsperityEra(era.id)}
                  className={`py-2 px-1.5 rounded-lg border text-center transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#8c2d19] border-[#732312] text-[#fcfaf6]'
                      : 'bg-[#fcfaf6] border-[#dfd7c8] text-[#574e44] hover:bg-[#ede7dc]'
                  }`}
                >
                  <div className="text-xs font-semibold">{era.shortLabel}</div>
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#dfd7c8]">
            <p className="text-xs font-medium text-[#7c7163]">
              本时期核心商区业态排行（亦可点击地图热力标查阅）
            </p>
            <div className="space-y-2.5">
              {sortedZones.map((zone) => {
                const rec = zone.eras[prosperityEraId];
                return (
                  <article
                    key={zone.id}
                    className={`p-3.5 rounded-lg space-y-2 ${
                      zone.id === selectedCommercialZoneId
                        ? 'bg-[#f7ece2] ring-1 ring-[#8c2d19] shadow-[0_1px_3px_rgba(90,70,45,0.08)]'
                        : 'bg-[#f7f2e9] shadow-[0_1px_3px_rgba(90,70,45,0.08)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#1f1b16] font-editorial">
                        {zone.name}
                      </h3>
                      <span className="text-xs font-data font-bold text-[#8c2d19] shrink-0">
                        {rec.intensity} / 100
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#e6dfd2] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${rec.intensity}%`,
                          backgroundColor:
                            rec.intensity >= 80
                              ? '#8c1d12'
                              : rec.intensity >= 55
                                ? '#c45b24'
                                : '#c48a3a',
                        }}
                      />
                    </div>
                    <p className="text-[11px] text-[#7c7163]">{zone.modernAnchor}</p>
                    <div className="flex flex-wrap gap-1">
                      {rec.trades.map((t) => (
                        <span
                          key={t}
                          className="px-1.5 py-0.5 rounded bg-[#f4ebe0] text-[10.5px] text-[#6e471a]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-[#3b332a] leading-relaxed">{rec.record}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    // 5. Default Overview Directory (Evolution / Boat City / Territory + 30-Township GeoJSON Search)
    return (
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs text-[#7c7163]">
              {layerMode === 'boatcity'
                ? '明清县城三期城廓 · 1512—1987'
                : adminAreaMode === 'boundaries'
                  ? `课本·${currentEra.name}（${currentEra.yearRange}） · 叠显康熙/民国历史四至`
                  : `课本·${currentEra.name} · ${currentEra.yearRange}`}
            </p>
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden min-h-[36px] min-w-[36px] -mr-2 -mt-1 flex items-center justify-center rounded-lg text-[#574e44] hover:bg-[#ede7dc]"
              aria-label="关闭档案面板"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <h2 className="text-xl font-semibold text-[#1f1b16] font-editorial">
            {layerMode === 'boatcity'
              ? '明清沭城「船城」城墙与四门考'
              : adminAreaMode === 'boundaries'
                ? `${currentEra.name} · 古今四至与治所沿革`
                : `${currentEra.name}建置与水系概览`}
          </h2>
          {layerMode === 'boatcity' && onToggleBoatCityProsperity && (
            <div className="flex items-center gap-1.5 rounded-lg border border-[#e3d9c6] bg-[#f7f2e7] p-1">
              <button
                type="button"
                aria-pressed="true"
                className="flex-1 min-h-[30px] rounded-md bg-[#8c2d19] text-[#fcfaf6] text-[11px] font-medium cursor-default"
              >
                船城古迹切片
              </button>
              <button
                type="button"
                aria-pressed="false"
                onClick={onToggleBoatCityProsperity}
                className="flex-1 min-h-[30px] rounded-md text-[#574e44] hover:bg-[#ede4d2] text-[11px] font-medium cursor-pointer transition-colors"
              >
                商贸热力业态榜
              </button>
            </div>
          )}
          <p className="text-sm text-[#574e44] leading-relaxed">
            {layerMode === 'boatcity'
              ? '万历砖城与今沭城街道已拆为两个独立图层，可分别开关，也可同时勾选叠合对照；四城门与上海北路、北京北路、柴沂北路的对应关系一目了然。点击文峰塔、大成殿、紫藤花园等坐标可弹出轶事并直达县志考据。'
              : adminAreaMode === 'boundaries'
                ? `${currentEra.summary} 左下角或长卷顶部可切换「30镇街 / 古今四至」，叠观建陵山、安峰山、高沟、北六塘河四至界标与当代县域对照。`
                : currentEra.summary}
          </p>
          {layerMode === 'evolution' && onJumpToGazetteer && (
            <button
              type="button"
              onClick={() =>
                onJumpToGazetteer({
                  tab: 'admin',
                  itemId: ERA_ADMIN_PERIOD[currentEra.eraId] || '西汉',
                  label: '建县史',
                })
              }
              className="self-start inline-flex items-center gap-1 text-xs font-medium text-[#8c2d19] hover:underline cursor-pointer"
            >
              县志建县史 →
            </button>
          )}
          {layerMode !== 'evolution' && (
            <p className="text-xs text-[#8c8070] leading-relaxed">
              名词解释：四至（东南西北最远到哪儿，也就是地盘边界）、舆图（古时候的地图）、城廓（城墙圈出来的老城轮廓）。
            </p>
          )}
        </div>

        {/* Inline Boat City Controls inside Inspector (zero obstruction on map canvas) */}
        {layerMode === 'boatcity' && (
          <div className="p-3.5 rounded-lg bg-[#fcfaf6] border border-[#dfd7c8] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#8c2d19]">船城三期城廓与古今叠层</p>
              <span className="text-[10px] text-[#8c8070]">卷帘切换在左下「图层」</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { key: 'wall1512', label: '1512 易瓒土城', color: '#8b6834', fullWidth: false },
                  { key: 'wall1616', label: '万历砖城', color: '#8c2d19', fullWidth: false },
                  { key: 'wall1766', label: '1766 乾隆砖城', color: '#5c1a0e', fullWidth: false },
                  {
                    key: 'modernOverlayCompare',
                    label: '今沭城街道',
                    color: '#2b506e',
                    fullWidth: false,
                  },
                  {
                    key: 'moatAndModernStreets',
                    label: '护城河与今街网',
                    color: '#5c8da3',
                    fullWidth: false,
                  },
                ] as const
              ).map((item) => {
                const active = boatCityToggles[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onToggleBoatCityPeriod(item.key)}
                    className={`min-h-[36px] px-2.5 py-1.5 rounded-md border text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                      item.fullWidth ? 'col-span-2' : ''
                    } ${
                      active
                        ? 'bg-[#f4ebe0] border-[#8c2d19]/50 text-[#1f1b16]'
                        : 'bg-[#fcfaf6] border-[#e6dfd2] text-[#8c8070] hover:bg-[#f7f4ee]'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: active ? item.color : '#d5ccbc' }}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-[#dfd7c8] space-y-2.5">
          <p className="text-xs font-medium text-[#7c7163]">当前专题坐标（点击飞跃定位并阅史料）</p>
          {renderSiteList(coreSiteIds)}
        </div>

        {/* 30-Township GeoJSON Quick Lookup：低频名录默认收起，点「镇街索引」展开 */}
        {(adminAreaMode === 'townships' || layerMode === 'territory') && layerMode !== 'boatcity' && (
          <details className="pt-3 border-t border-[#dfd7c8] group">
            <summary className="flex items-center justify-between gap-2 cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden">
              <span className="text-xs font-medium text-[#8c2d19]">
                镇街索引 · 全县 {townshipCollection.features.length} 镇街 ▾
              </span>
              <span className="text-[10.5px] text-[#7c7163] font-data">6街道·23镇·1乡</span>
            </summary>

            <div className="mt-2.5 space-y-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#8c8070] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={townshipSearch}
                  onChange={(e) => setTownshipSearch(e.target.value)}
                  placeholder="搜镇街名（如：颜集、桑墟、梦溪…）"
                  className="w-full min-h-[36px] pl-8 pr-3 py-1.5 rounded-lg bg-[#fcfaf6] border border-[#dfd7c8] text-xs text-[#1f1b16] placeholder:text-[#9c907f] focus:outline-none focus:border-[#8c2d19]"
                />
              </div>

              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: '全部' },
                    { id: 'street', label: '街道' },
                    { id: 'town', label: '镇' },
                    { id: 'township', label: '乡' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTownshipFilter(f.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                      townshipFilter === f.id
                        ? 'bg-[#8c2d19] text-[#fcfaf6]'
                        : 'bg-[#ede7dc]/70 text-[#574e44] hover:bg-[#e3dacb]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-1.5 max-h-52 overflow-y-auto pr-0.5">
                {filteredTownships.map((feat) => (
                  <button
                    key={feat.properties.id}
                    type="button"
                    onClick={() => onSelectTownship(feat)}
                    className="px-2 py-2 rounded-md border border-[#dfd7c8] bg-[#fcfaf6] hover:bg-[#f3ede2] hover:border-[#8c2d19]/50 text-xs text-[#1f1b16] truncate text-center transition-colors cursor-pointer"
                    title={feat.properties.name}
                  >
                    {feat.properties.name}
                  </button>
                ))}
              </div>
            </div>
          </details>
        )}

        {overlays.culturalLandmarks && layerMode !== 'boatcity' && (
          <div className="pt-3 border-t border-[#dfd7c8] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#2d5e43]">县志人文与红色地标</p>
              {onOpenBajing && (
                <button
                  type="button"
                  onClick={onOpenBajing}
                  className="text-[11px] font-medium text-[#8c2d19] hover:underline cursor-pointer whitespace-nowrap"
                >
                  古沭八景折子 →
                </button>
              )}
            </div>
            {renderSiteList(CULTURAL_LANDMARK_IDS)}
          </div>
        )}

        <div className="pt-2">
          <button
            type="button"
            onClick={onJumpToDebate}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-lg border border-[#cfc4b0] bg-[#fcfaf6] hover:bg-[#ede7dc] text-sm font-medium text-[#1f1b16] transition-colors cursor-pointer"
          >
            进入「鲁国中城之谜 · 船城 · 宋江考」专题馆
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Docked Left Archival Inspector (>= 1024px)：停靠沙盘左侧，可整体收起 */}
      {desktopCollapsed ? (
        <aside
          aria-label="坐标史料档案面板（已收起）"
          className="hidden lg:flex lg:order-first flex-col items-center w-11 shrink-0 h-full bg-[#fcfaf6] border-r border-[#dfd7c8] overflow-hidden"
        >
          <button
            type="button"
            onClick={onToggleDesktopCollapsed}
            title="展开坐标史料档案面板"
            aria-label="展开坐标史料档案面板"
            className="min-h-[48px] w-full flex items-center justify-center text-[#8c2d19] hover:bg-[#ede7dc] cursor-pointer shrink-0"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <span className="mt-1 text-[11px] tracking-[0.2em] text-[#8c8070] [writing-mode:vertical-rl] select-none">
            坐标史料档案
          </span>
        </aside>
      ) : (
        <aside
          aria-label="坐标史料档案面板"
          className="hidden lg:flex lg:order-first flex-col w-[390px] xl:w-[420px] shrink-0 h-full bg-[#f7f4ee] border-r border-[#dfd7c8] overflow-hidden"
        >
          <div className="shrink-0 h-9 px-3 flex items-center justify-between border-b border-[#dfd7c8] bg-[#fcfaf6]">
            <span className="text-[11px] font-medium text-[#7c7163]">坐标史料档案</span>
            <button
              type="button"
              onClick={onToggleDesktopCollapsed}
              title="收起档案面板，让沙盘占满宽度"
              aria-label="收起坐标史料档案面板"
              className="min-h-[30px] px-2 inline-flex items-center gap-1 rounded-md text-[11px] text-[#574e44] hover:bg-[#ede7dc] cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              收起
            </button>
          </div>
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">{renderContent()}</div>
        </aside>
      )}

      {/* Mobile & Tablet Slide-Up Bottom Sheet (< 1024px) */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex items-end bg-[#1f1b16]/40 backdrop-blur-[2px]"
          onClick={onCloseMobile}
          role="dialog"
          aria-modal="true"
          aria-label="历史坐标详情"
        >
          <div
            /* 三档吸附用确定高度而非 max-h：auto 高度会让内层 flex-1 / h-full 无法解析，
               正文与导航按钮被 overflow-hidden 截断，表现为弹窗显示不全。 */
            className={`w-full bg-[#f7f4ee] rounded-t-2xl border-t border-[#cfc4b0] flex flex-col overflow-hidden shadow-xl pb-safe transition-[height] duration-200 ${
              sheetSnap === 'peek' ? 'h-[30dvh]' : sheetSnap === 'half' ? 'h-[58dvh]' : 'h-[86dvh]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="上滑展开、下滑收起或关闭档案"
              onPointerDown={handleSheetPointerDown}
              onPointerMove={handleSheetPointerMove}
              onPointerUp={handleSheetPointerUp}
              onPointerCancel={handleSheetPointerUp}
              className="w-full pt-2.5 pb-1 bg-[#fcfaf6] flex justify-center shrink-0 touch-none cursor-ns-resize"
            >
              <span className="w-10 h-1 rounded-full bg-[#cfc4b0]" />
            </button>
            <div className="flex-1 min-h-0 overflow-hidden flex flex-col">{renderContent()}</div>
          </div>
        </div>
      )}
    </>
  );
};
