import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, BookOpen, Compass, Film, Headphones, Image as ImageIcon, MapPin, X } from 'lucide-react';
import { SHUYANG_BAJING } from '../data/bajingData';
import { NarrationButton } from './NarrationPlayer';
import {
  QING_CORE_BUILDING_CONTRASTS,
  RitualTempleEntry,
  SHUYANG_RITUAL_TEMPLES,
} from '../data/ritualTemples';
import { openExternalShipCity3D } from '../utils/shipCity3dBridge';
import {
  ADMIN_CHRONOLOGY,
  ADMIN_PERIOD_ERAS,
  GAZETTEER_KEY_STATS,
  GAZETTEER_MONUMENTS,
  GazetteerTargetTab,
  HISTORICAL_FIGURES,
  MapJumpIntent,
  POPULATION_SERIES,
} from '../data/shuyangData';
import {
  CULTURE_ERAS,
  CULTURE_FIGURES,
  CULTURE_HERITAGE,
  CULTURE_GEO_FEATURES,
  CULTURE_DEBATES_EVENTS,
  CultureMediaItem,
  KB_NODE_INDEX,
  KB_VERSION,
  KbEdge,
  KbTagAxes,
} from '../data/cultureKB';
import {
  CULTURE_CITY_WALL,
  CULTURE_ERRATA,
  CULTURE_LANDMARKS,
  CULTURE_MEASUREMENTS,
  CULTURE_PRIMARY_SOURCES,
  KB_USAGE_RULES,
} from '../data/cultureKBExtended';
import { KNOWLEDGE_GEO_ANCHORS } from '../data/knowledgeMapLinks';

interface GazetteerViewProps {
  onLocateOnMap: (intent: MapJumpIntent) => void;
  initialTarget?: { tab: GazetteerTargetTab; itemId?: string; nonce: number } | null;
}

type GazetteerTab = GazetteerTargetTab;
type FigureFilter = 'all' | 'ancient' | 'modern' | 'revolutionary';

/** 五维正交标签轴：朝代 / 空间 / 历史功能 / 考据状态 / 用户视角 */
type TagAxisKey = keyof KbTagAxes;
const TAG_AXES: { key: TagAxisKey; label: string }[] = [
  { key: 'era_tag', label: '朝代' },
  { key: 'space_tag', label: '空间' },
  { key: 'theme_tag', label: '功能' },
  { key: 'evidence_tag', label: '考据' },
  { key: 'lens_tag', label: '视角' },
];
const RELATION_LABEL: Record<string, string> = {
  BELONGS_TO_ERA: '隶属时期',
  LOCATED_IN_SPACE: '位于',
  CONNECTED_BY_ROUTE: '经由路线',
  CAUSED_OR_SHIFTED_BY: '受制于',
  ASSOCIATED_WITH_PERSON: '关联人物',
  ASSOCIATED_WITH_SITE: '关联遗址',
  BORN_IN: '籍贯/出身',
  GEO_LOCATED_AT: '空间定位',
  RELATED_TO: '相关',
  REPRESENTS: '对应词条',
  NEAR: '毗邻',
  MEASURES: '实测对象',
  VALIDATES: '校验对象',
  CORRECTS: '纠偏对象',
  HAS_MEASUREMENT: '含实测记录',
  DEBATED_IN: '考辨于',
};

interface LightboxMedia {
  url: string;
  title: string;
  role: string;
  verified?: string;
  sourcePage?: string;
  note?: string;
  rights?: string;
}

interface TaggedNode {
  id: string;
  label: string;
  tagAxes: KbTagAxes;
  edges: KbEdge[];
}

const FIGURE_THEATER_LINK: Record<string, { storylineId: string; label: string }> = {
  fig_shenkuo: { storylineId: 'story_shenkuo', label: '看治水剧场' },
  fig_yuanmei: { storylineId: 'story_yuanmei', label: '看风雅剧场' },
};

export const GazetteerView: React.FC<GazetteerViewProps> = ({
  onLocateOnMap,
  initialTarget,
}) => {
  const [subTab, setSubTab] = useState<GazetteerTab>(initialTarget?.tab || 'figures');
  const [archiveOpen, setArchiveOpen] = useState<boolean>(
    Boolean(
      initialTarget?.tab &&
        (initialTarget.tab === 'admin' || initialTarget.tab === 'culture' || initialTarget.tab === 'data'),
    ),
  );
  const [selectedBajingId, setSelectedBajingId] = useState<string>(SHUYANG_BAJING[0].id);
  const [figureFilter, setFigureFilter] = useState<FigureFilter>('all');
  const [ritualCatFilter, setRitualCatFilter] = useState<'全部' | RitualTempleEntry['category']>('全部');
  const [highlightedId, setHighlightedId] = useState<string | null>(
    initialTarget?.itemId || null,
  );
  const monumentRefs = useRef<Record<string, HTMLElement | null>>({});
  const kbRef = (id: string) => (el: HTMLElement | null) => {
    monumentRefs.current[id] = el;
  };
  const kbHighlight = (id: string) => (highlightedId === id ? ' ring-1 ring-[#8c2d19]' : '');

  useEffect(() => {
    if (!initialTarget) return;
    setSubTab(initialTarget.tab);
    if (initialTarget.tab === 'admin' || initialTarget.tab === 'culture' || initialTarget.tab === 'data') {
      setArchiveOpen(true);
    }
    if (initialTarget.tab === 'bajing' && initialTarget.itemId) {
      if (SHUYANG_BAJING.some((b) => b.id === initialTarget.itemId)) {
        setSelectedBajingId(initialTarget.itemId);
      }
    }
    setHighlightedId(initialTarget.itemId || null);
    if (initialTarget.itemId) {
      const targetId = initialTarget.itemId;
      window.setTimeout(() => {
        const el =
          monumentRefs.current[targetId] ||
          document.querySelector<HTMLElement>(`[data-kb-id="${targetId}"]`) ||
          Array.from(document.querySelectorAll<HTMLElement>('[data-admin-period]')).find(
            (node) => node.dataset.adminPeriod === targetId,
          );
        if (!el) return;
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const scroller = el.closest('.desktop-linked-panel') as HTMLElement | null;
        if (scroller) {
          const rect = el.getBoundingClientRect();
          const scrollerRect = scroller.getBoundingClientRect();
          const delta = rect.top - scrollerRect.top - (scrollerRect.height - rect.height) / 2;
          scroller.scrollBy({ top: delta, behavior: 'smooth' });
        }
      }, 160);
    }
  }, [initialTarget]);

  const maxPop = useMemo(
    () => Math.max(...POPULATION_SERIES.map((p) => p.valueWan)),
    [],
  );

  // 五维正交筛选：各轴独立取值，轴内 OR、轴间 AND
  const [axisSelections, setAxisSelections] = useState<Record<TagAxisKey, string | ''>>({
    era_tag: '',
    space_tag: '',
    theme_tag: '',
    evidence_tag: '',
    lens_tag: '',
  });

  const [landmarkOnlyWithMedia, setLandmarkOnlyWithMedia] = useState(false);
  const [expandedLandmarkGalleries, setExpandedLandmarkGalleries] = useState<Record<string, boolean>>({});
  const [lightbox, setLightbox] = useState<LightboxMedia | null>(null);

  const jumpToKbNode = (targetId: string) => {
    setHighlightedId(targetId);
    window.setTimeout(() => {
      const el =
        monumentRefs.current[targetId] ||
        document.querySelector<HTMLElement>(`[data-kb-id="${targetId}"]`);
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const allTagNodes: TaggedNode[] = useMemo(
    () => [
      ...CULTURE_ERAS.map((e) => ({ id: e.eraId, label: e.name, tagAxes: e.tagAxes, edges: e.edges })),
      ...CULTURE_FIGURES.map((p) => ({ id: p.id, label: p.name, tagAxes: p.tagAxes, edges: p.edges })),
      ...CULTURE_HERITAGE.map((h) => ({ id: h.id, label: h.title, tagAxes: h.tagAxes, edges: h.edges })),
      ...CULTURE_GEO_FEATURES.map((g) => ({ id: g.id, label: g.name, tagAxes: g.tagAxes, edges: g.edges })),
      ...CULTURE_DEBATES_EVENTS.map((e) => ({ id: e.id, label: e.title, tagAxes: e.tagAxes, edges: e.edges })),
      {
        id: CULTURE_CITY_WALL.id,
        label: CULTURE_CITY_WALL.subject,
        tagAxes: CULTURE_CITY_WALL.tagAxes,
        edges: CULTURE_CITY_WALL.edges,
      },
      ...CULTURE_LANDMARKS.map((l) => ({ id: l.id, label: l.name, tagAxes: l.tagAxes, edges: l.edges })),
      ...CULTURE_MEASUREMENTS.map((m) => ({ id: m.id, label: m.subject, tagAxes: m.tagAxes, edges: m.edges })),
    ],
    [],
  );

  const axisOptions = useMemo(() => {
    const out = {} as Record<TagAxisKey, string[]>;
    TAG_AXES.forEach(({ key }) => {
      const set = new Set<string>();
      allTagNodes.forEach((n) => n.tagAxes[key]?.forEach((v) => set.add(v)));
      out[key] = [...set].sort((a, b) => a.localeCompare(b, 'zh-CN'));
    });
    return out;
  }, [allTagNodes]);

  const matchesAxes = (node: TaggedNode) =>
    TAG_AXES.every(({ key }) => {
      const sel = axisSelections[key];
      return !sel || (node.tagAxes[key]?.includes(sel) ?? false);
    });

  const filteredTagIds = useMemo(
    () => new Set(allTagNodes.filter(matchesAxes).map((n) => n.id)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allTagNodes, axisSelections],
  );
  const hasAxisFilter = TAG_AXES.some(({ key }) => Boolean(axisSelections[key]));
  const activeFilterCount = TAG_AXES.filter(({ key }) => Boolean(axisSelections[key])).length;

  const renderEdges = (edges: KbEdge[]) =>
    edges.length > 0 ? (
      <div className="flex flex-wrap gap-1 pt-1.5 border-t border-[#ede7dc]">
        {edges.map((e, i) => {
          const meta = KB_NODE_INDEX[e.target];
          return (
            <button
              key={`${e.relation}-${e.target}-${i}`}
              type="button"
              onClick={() => jumpToKbNode(e.target)}
              className="text-[10px] px-1.5 py-0.5 rounded bg-[#f0e2da] hover:bg-[#e5cfc3] text-[#8c2d19] cursor-pointer text-left"
              title={`${RELATION_LABEL[e.relation] ?? e.relation} → ${e.target}（点击定位词条）`}
            >
              {RELATION_LABEL[e.relation] ?? e.relation}·{meta?.name ?? e.target}
            </button>
          );
        })}
      </div>
    ) : null;

  const renderMediaStrip = (
    ownerTitle: string,
    items: CultureMediaItem[],
    rights?: string,
    limit = 4,
    ownerId?: string,
  ) => {
    if (!items.length) return null;
    const expanded = ownerId ? Boolean(expandedLandmarkGalleries[ownerId]) : true;
    const visible = expanded ? items : items.slice(0, limit);
    return (
      <div className="pt-2 border-t border-[#ede7dc] space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-[10px] text-[#7c7163]">
          <span className="inline-flex items-center gap-1 font-medium text-[#574e44]">
            <ImageIcon className="w-3 h-3 text-[#8c2d19]" />
            公开参考配图（{items.length} 张 · 点击放大查看来源与说明）
          </span>
          {ownerId && items.length > limit && (
            <button
              type="button"
              onClick={() =>
                setExpandedLandmarkGalleries((prev) => ({ ...prev, [ownerId]: !prev[ownerId] }))
              }
              className="text-[#2b506e] hover:underline cursor-pointer"
            >
              {expanded ? '收起图库' : `展开全部 ${items.length} 张`}
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {visible.map((m, idx) => (
            <button
              key={`${m.file}-${idx}`}
              type="button"
              onClick={() =>
                setLightbox({
                  url: m.url,
                  title: ownerTitle,
                  role: m.role,
                  verified: m.verified,
                  sourcePage: m.sourcePage,
                  note: m.note,
                  rights,
                })
              }
              className="group relative rounded overflow-hidden border border-[#dfd7c8] bg-[#ede7dc] text-left cursor-pointer"
              title={m.role || m.file}
            >
              <img
                src={m.url}
                alt={`${ownerTitle} - ${m.role || '参考图'}`}
                loading="lazy"
                className="w-full h-20 object-cover group-hover:scale-105 transition-transform"
              />
              <span className="block px-1.5 py-0.5 text-[10px] text-[#574e44] truncate bg-[#fcfaf6]">
                {m.role || m.file.split('/').pop()}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  };

  const filteredFigures = useMemo(() => {
    if (figureFilter === 'all') return HISTORICAL_FIGURES;
    return HISTORICAL_FIGURES.filter((f) => f.eraGroup === figureFilter);
  }, [figureFilter]);

  return (
    <div className="h-full overflow-y-auto paper-canvas-bg">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 pb-16">
        {/* Header + Sub-Tab Controls（线装书口题签装帧） */}
        <header className="relative flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b-2 border-double border-[#c8b28e]">
          <div className="space-y-1.5">
            <p className="text-xs text-[#7c7163] inline-flex items-center gap-1.5">
              <span className="seal-badge w-4 h-4 text-[9px] rounded-[3px]" aria-hidden="true">志</span>
              <span className="border-r border-[#d6c9b4] pr-2 font-editorial text-[#8c2d19]">线装书口 · 卷藏</span>
              <span>1997年版《沭阳县志》（江苏科学技术出版社 · 161万字）提炼与续补</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#1f1b16] font-editorial tracking-wide">
              县志通览与古今人文
            </h1>
          </div>

          <div className="flex flex-col items-start md:items-end gap-2 self-start md:self-auto max-w-full">
            <div className="flex flex-wrap items-center gap-2 max-w-full">
              <div
                role="tablist"
                aria-label="县志栏目"
                className="inline-flex items-center p-1 rounded-lg bg-[#ede7dc] border border-[#dfd7c8] overflow-x-auto max-w-full no-scrollbar scroll-fade-x"
              >
                {(
                  [
                    { id: 'figures', label: '古今名贤' },
                    { id: 'monuments', label: '古建遗迹' },
                    { id: 'bajing', label: '古沭八景' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={subTab === item.id}
                    onClick={() => setSubTab(item.id)}
                    className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md whitespace-nowrap shrink-0 transition-colors min-h-[40px] cursor-pointer ${
                      subTab === item.id
                        ? 'bg-[#fcfaf6] text-[#8c2d19] shadow-xs'
                        : 'text-[#574e44] hover:text-[#1f1b16]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                aria-expanded={archiveOpen || subTab === 'admin' || subTab === 'culture' || subTab === 'data'}
                onClick={() => setArchiveOpen((v) => !v)}
                className={`min-h-[40px] px-3 py-2 rounded-lg border text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  archiveOpen || subTab === 'admin' || subTab === 'culture' || subTab === 'data'
                    ? 'border-[#8c2d19]/50 bg-[#f6ebe4] text-[#8c2d19]'
                    : 'border-[#d6c9b4] bg-[#fbf8f0] text-[#6d6255] hover:border-[#b85d3b] hover:text-[#1f1b16]'
                }`}
                title="收放文化词库、人口县情与建置年表等工具附录"
              >
                方志资料库 {archiveOpen ? '▴' : '▾'}
              </button>
            </div>

            {(archiveOpen || subTab === 'admin' || subTab === 'culture' || subTab === 'data') && (
              <div
                role="tablist"
                aria-label="方志资料库附录"
                className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#d6c9b4] bg-[#f4efe4]/90 p-1 text-xs"
              >
                <span className="px-2 text-[10.5px] font-medium text-[#7c7163]">附录检索：</span>
                {(
                  [
                    { id: 'culture', label: '文化词库' },
                    { id: 'data', label: '人口县情' },
                    { id: 'admin', label: '建置年表（与沙盘互通）' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={subTab === item.id}
                    onClick={() => setSubTab(item.id)}
                    className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      subTab === item.id
                        ? 'bg-[#8c2d19] text-[#fcfaf6] shadow-xs'
                        : 'text-[#574e44] hover:bg-[#e8decb] hover:text-[#1f1b16]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* SUB-TAB 1: 建置沿革 */}
        {subTab === 'admin' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="space-y-1">
                <h2 className="text-xl font-semibold text-[#1f1b16] font-editorial">
                  两千年建县史：建置与隶属沿革总表
                </h2>
                <p className="text-sm text-[#574e44]">
                  沭阳「建县于西汉，迄今已有两千余年历史」，北周建德七年（578）因县治处于沭河北岸正式定名「沭阳」，沿用至今。
                </p>
              </div>

              <div className="rounded-lg paper-card-surface divide-y divide-[#ede7dc] overflow-hidden">
                {ADMIN_CHRONOLOGY.map((row) => {
                  const eraIds = ADMIN_PERIOD_ERAS[row.period] ?? [];
                  return (
                    <div
                      key={row.period}
                      data-admin-period={row.period}
                      ref={(el) => {
                        monumentRefs.current[row.period] = el;
                      }}
                      className={`p-4 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-4 ${
                        row.highlight ? 'bg-[#f4ebe0]/75' : ''
                      } ${highlightedId === row.period ? 'ring-1 ring-[#8c2d19]' : ''}`}
                    >
                      <div className="sm:col-span-3 font-semibold text-sm text-[#8c2d19] font-editorial">
                        {row.period}
                      </div>
                      <div className="sm:col-span-9 text-sm text-[#2c251d] leading-relaxed">
                        {row.detail}
                        {eraIds.length > 0 && (
                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] text-[#7c7163]">沙盘对应：</span>
                            {eraIds.map((eraId) => {
                              const era = CULTURE_ERAS.find((e) => e.eraId === eraId);
                              if (!era) return null;
                              return (
                                <button
                                  key={eraId}
                                  type="button"
                                  onClick={() => onLocateOnMap({ layer: 'evolution', eraId })}
                                  className="px-2 py-0.5 rounded border border-[#cfc4b0] bg-[#fcfaf6] text-[10px] text-[#1e3e57] hover:border-[#2b506e] cursor-pointer"
                                  title={`在沙盘查看 ${era.name} · ${era.yearRange}`}
                                >
                                  {era.name}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <aside className="lg:col-span-4 space-y-4">
              <div className="p-5 rounded-lg paper-card-surface space-y-3">
                <h3 className="text-base font-semibold text-[#1f1b16] font-editorial">
                  1997版《沭阳县志》版本档案
                </h3>
                <dl className="divide-y divide-[#ede7dc] text-xs">
                  {[
                    ['编纂单位', '沭阳县地方志编纂委员会'],
                    ['出版信息', '江苏科学技术出版社 · 1997年4月第1版'],
                    ['全书规模', '1062页 · 161万字 · 共31篇分志'],
                    ['修志历程', '始编于1986年，成书于1997年，历十余载'],
                    ['记事断限', '上限尽量追溯，下限止1987年（大事记至1995年）'],
                    ['地域基准', '以1954年沭阳县行政区划（2294平方公里）为准'],
                  ].map(([k, v]) => (
                    <div key={k} className="py-2.5 flex flex-col gap-0.5">
                      <dt className="text-[#7c7163]">{k}</dt>
                      <dd className="text-[#1f1b16] font-medium">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="p-5 rounded-lg bg-[#f3ede2] border border-[#dfd7c8] space-y-3">
                <h3 className="text-sm font-semibold text-[#1f1b16]">现代中心城区「一城六街道」</h3>
                <p className="text-xs text-[#574e44] leading-relaxed">
                  2013年撤沭城镇分设沭城、梦溪、南湖、十字、七雄、章集六街道，点击直接飞跃至沙盘高亮对应街道区划边界。
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    ['geo_sub_shucheng', '沭城街道'],
                    ['geo_sub_mengxi', '梦溪街道'],
                    ['geo_sub_nanhu', '南湖街道'],
                    ['geo_sub_shizi', '十字街道'],
                    ['geo_sub_qixiong', '七雄街道'],
                    ['geo_sub_zhangji', '章集街道'],
                  ].map(([townshipId, label]) => (
                    <button
                      key={townshipId}
                      type="button"
                      onClick={() =>
                        onLocateOnMap({
                          layer: 'evolution',
                          adminAreaMode: 'townships',
                          townshipId,
                        })
                      }
                      className="px-2.5 py-1.5 rounded-md bg-[#fcfaf6] border border-[#cfc4b0] hover:border-[#2b506e] text-xs font-medium text-[#1e3e57] transition-colors cursor-pointer"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* SUB-TAB 2: 人口与县情 */}
        {subTab === 'data' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {GAZETTEER_KEY_STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="p-4 sm:p-5 rounded-lg bg-[#fcfaf6] border border-[#dfd7c8] space-y-1.5"
                >
                  <p className="text-xs text-[#7c7163]">{stat.label}</p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl sm:text-3xl font-semibold text-[#8c2d19] font-data">
                      {stat.value}
                    </span>
                    <span className="text-xs text-[#574e44]">{stat.unit}</span>
                  </div>
                  <p className="text-xs text-[#574e44] leading-snug">{stat.note}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 p-5 rounded-lg bg-[#fcfaf6] border border-[#dfd7c8] space-y-4">
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold text-[#1f1b16] font-editorial">
                    近四百年人口变迁轨迹（1651—2024）
                  </h2>
                  <p className="text-xs text-[#7c7163]">
                    从明末清初「兵凶岁歉逃亡过半」到1968年破百万、1987年137.98万与当代166.15万常住人口。
                  </p>
                </div>

                <div className="space-y-3 pt-1">
                  {POPULATION_SERIES.map((item) => {
                    const widthPct = Math.max(6, Math.round((item.valueWan / maxPop) * 100));
                    return (
                      <div key={item.yearLabel} className="space-y-1">
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-data font-semibold text-[#1f1b16] w-10">
                              {item.yearLabel}
                            </span>
                            <span className="text-[#574e44]">{item.period}</span>
                          </div>
                          <span className="font-data font-semibold text-[#8c2d19]">
                            {item.displayValue}
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded bg-[#ede7dc] overflow-hidden">
                          <div
                            className="h-full rounded bg-[#8c2d19]"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                        <p className="text-[11px] text-[#7c7163]">{item.note}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="p-5 rounded-lg bg-[#fcfaf6] border border-[#dfd7c8] space-y-2.5">
                  <h3 className="text-base font-semibold text-[#1f1b16] font-editorial">
                    沂沭水系格局与地方名产
                  </h3>
                  <p className="text-xs sm:text-sm text-[#574e44] leading-relaxed">
                    地处沂沭河下游（北纬33°53′—34°25′，东经118°30′—119°10′），沂河经骆马湖、嶂山闸接新沂河自西向东横贯县城北侧，淮沭河自南向北于县城西北汇入新沂河，1950年新沂河竣工告别客水为害。
                  </p>
                  <p className="text-xs sm:text-sm text-[#574e44] leading-relaxed">
                    地方名产荟萃：西南岗金针菜、新河板栗与浆梨、阴平花生、周圈花卉、菊圩西瓜、桑墟/十字/周集蚕茧；韩山蓝晶石储量718万吨约占全国1/4。
                  </p>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onLocateOnMap({
                          layer: 'theater',
                          storylineId: 'story_daoshuzhengyi',
                          storyActIndex: 0,
                        })
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2d5e43] hover:text-[#8c2d19] transition-colors cursor-pointer"
                    >
                      <Film className="w-3.5 h-3.5" />
                      <span>观看「1950 导沭整沂大治水」时空剧场 →</span>
                    </button>
                  </div>
                </div>

                <div className="p-5 rounded-lg bg-[#fcfaf6] border border-[#dfd7c8] space-y-2.5">
                  <h3 className="text-base font-semibold text-[#1f1b16] font-editorial">
                    近代革命斗争大事要览
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-[#574e44] leading-relaxed">
                    <li>
                      <strong className="text-[#1f1b16] font-data">1927</strong> · 中共党组织在沭阳诞生，马厂、李恒、沂涛成立「穷人会」。
                    </li>
                    <li>
                      <strong className="text-[#1f1b16] font-data">1930</strong> · 五一马厂街游行、七月新河暴动与八一沭城暴动。
                    </li>
                    <li>
                      <strong className="text-[#1f1b16] font-data">抗战</strong> · 青伊湖口头庄保卫战、「铁打秦庄」、「臭狗阵」拔除桑墟据点，护送刘少奇等中央领导人赴鲁南。
                    </li>
                    <li>
                      <strong className="text-[#1f1b16] font-data">1948.3.8</strong> · 沭阳全境解放，长期革命斗争中4,350余名沭阳儿女为国捐躯。
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 3: 古今名贤录 */}
        {subTab === 'figures' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <h2 className="text-xl font-semibold text-[#1f1b16] font-editorial">
                  沭阳古今名贤录
                </h2>
                <p className="text-sm text-[#574e44]">
                  汇总县志概述、文物篇与百科名贤录，支持直接跳转舆图沙盘定位或进入专属人物时空剧场。
                </p>
              </div>

              <div className="inline-flex items-center p-1 rounded-lg bg-[#ede7dc] border border-[#dfd7c8] self-start overflow-x-auto max-w-full no-scrollbar scroll-fade-x">
                {(
                  [
                    { id: 'all', label: '全部人物' },
                    { id: 'ancient', label: '古代至近代' },
                    { id: 'modern', label: '现当代名家' },
                    { id: 'revolutionary', label: '革命先驱' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFigureFilter(f.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors min-h-[36px] cursor-pointer ${
                      figureFilter === f.id
                        ? 'bg-[#fcfaf6] text-[#8c2d19] shadow-xs'
                        : 'text-[#574e44] hover:text-[#1f1b16]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredFigures.map((fig) => {
                const theaterLink = FIGURE_THEATER_LINK[fig.id];
                return (
                  <article
                    key={fig.id}
                    className="p-5 rounded-lg paper-card-interactive border-t-2 border-t-[#b85d3b]/70 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-[3px] border border-[#a8382b]/50 bg-[#fbf0eb] font-editorial text-[10px] font-bold text-[#a8382b] shrink-0">
                            传
                          </span>
                          <h3 className="text-lg font-semibold text-[#1f1b16] font-editorial truncate">
                            {fig.name}
                          </h3>
                        </div>
                        <span className="rounded border border-[#dfd7c8] bg-[#f4efe4] px-1.5 py-0.5 text-[11px] font-data text-[#7c7163] shrink-0">
                          {fig.lifespan}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#8c2d19] border-l-2 border-[#a8382b]/65 pl-2">
                        {fig.role} · {fig.origin}
                      </p>
                      <p className="text-xs sm:text-sm text-[#574e44] leading-relaxed">
                        {fig.summary}
                      </p>
                    </div>
                    <div className="pt-2.5 border-t border-[#ede7dc] flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[#7c7163] quote-rubric px-2 py-0.5 rounded-r truncate">
                        出处：{fig.sourceNote}
                      </span>
                      <div className="flex items-center gap-2.5 shrink-0">
                        {theaterLink && (
                          <button
                            type="button"
                            onClick={() =>
                              onLocateOnMap({
                                layer: 'theater',
                                storylineId: theaterLink.storylineId,
                                storyActIndex: 0,
                              })
                            }
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#8c2d19] hover:underline whitespace-nowrap cursor-pointer"
                          >
                            <Film className="w-3.5 h-3.5" />
                            <span>{theaterLink.label}</span>
                          </button>
                        )}
                        {fig.mapSiteId && (
                          <button
                            type="button"
                            onClick={() =>
                              onLocateOnMap({
                                layer: fig.mapLayer || 'evolution',
                                siteId: fig.mapSiteId,
                              })
                            }
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#2d5e43] hover:text-[#8c2d19] whitespace-nowrap transition-colors cursor-pointer"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            <span>沙盘定位</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* SUB-TAB 4: 古建与遗迹考（承接地图文峰塔、大成殿等「深入考据」直达） */}
        {subTab === 'monuments' && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold text-[#1f1b16] font-editorial">
                老沭城古建遗迹与城内大街深度考据
              </h2>
              <p className="text-sm text-[#574e44]">
                聚焦明清「船城」文峰塔、文庙大成殿、清代县衙（紫藤花园）及怀文书院，结合高德实景方位与原始志书引文交叉互证。
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {GAZETTEER_MONUMENTS.map((mon) => {
                const isHighlighted = highlightedId === mon.id;
                return (
                  <article
                    key={mon.id}
                    ref={(el) => {
                      monumentRefs.current[mon.id] = el;
                    }}
                    className={`p-5 rounded-xl paper-card-interactive transition-all space-y-3.5 ${
                      isHighlighted
                        ? 'border-[#8c2d19] ring-2 ring-[#8c2d19]/20 shadow-sm'
                        : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-data text-[#8c2d19] font-medium">{mon.era}</span>
                          {isHighlighted && (
                            <span className="px-2 py-0.5 rounded bg-[#8c2d19] text-[#fcfaf6] text-[10.5px] font-medium">
                              地图深入考据定位
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-semibold text-[#1f1b16] font-editorial">
                          {mon.name}
                        </h3>
                        <p className="text-xs text-[#7c7163]">{mon.locationNote}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onLocateOnMap({
                            layer: 'boatcity',
                            siteId: mon.siteId,
                            baseMap: 'swipe',
                          })
                        }
                        className="shrink-0 px-2.5 py-1.5 rounded-lg border border-[#cfc4b0] bg-[#f7f4ee] hover:border-[#8c2d19] text-xs font-medium text-[#8c2d19] inline-flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>沙盘定位</span>
                      </button>
                    </div>

                    <p className="text-xs sm:text-sm text-[#2c251d] leading-relaxed">
                      {mon.summary}
                    </p>

                    <div className="p-3 rounded-lg bg-[#f4efe4] border border-[#e6dfd2] space-y-1">
                      <p className="text-[11px] font-semibold text-[#8c2d19] inline-flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>历史轶事</span>
                      </p>
                      <p className="text-xs text-[#3b332a] leading-relaxed">{mon.anecdote}</p>
                    </div>

                    <div className="space-y-2">
                      {mon.primaryQuotes.map((q, idx) => (
                        <blockquote
                          key={idx}
                          className="quote-rubric text-xs text-[#574e44] leading-relaxed"
                        >
                          <span className="font-medium text-[#1f1b16]">{q.book}：</span>「{q.quote}」
                        </blockquote>
                      ))}
                    </div>

                    <p className="pt-2 border-t border-[#ede7dc] text-xs text-[#6d5c45] leading-relaxed">
                      <strong className="text-[#1f1b16]">地理考辨：</strong>
                      {mon.scholarlyNote}
                    </p>
                  </article>
                );
              })}
            </div>

            {/* 清代核心礼制建筑今昔对照表 + 明清十八处坛庙祠祀考 */}
            <section className="pt-6 border-t border-[#dfd7c8] space-y-5">
              <div className="space-y-1">
                <p className="text-xs text-[#8c2d19] font-medium">
                  清《康熙重修沭阳县志》·《民国重修沭阳县志》·《淮安府志》·《古今图书集成·职方典》卷748
                </p>
                <h3 className="text-lg sm:text-xl font-semibold text-[#1f1b16] font-editorial">
                  明清「前庙后学、左庙右社」今昔对照与十八处坛庙祠祀考
                </h3>
                <p className="text-xs sm:text-sm text-[#574e44]">
                  对照老城现代街道坐标校准县衙、文庙儒学、城隍庙与右社，并完整收录县志与《职方典》载沭阳十八处官方及乡土坛庙祠祀。
                </p>
              </div>

              {/* 清代四大礼制坐标今昔对照表 */}
              <div className="rounded-xl border border-[#dfd7c8] bg-[#fcfaf6] overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#e5decb] bg-[#f4efe4] text-[#574e44]">
                      <th className="py-2.5 px-3.5 font-semibold whitespace-nowrap">清代历史建筑</th>
                      <th className="py-2.5 px-3.5 font-semibold whitespace-nowrap">县志记载方位</th>
                      <th className="py-2.5 px-3.5 font-semibold">今日现代对应地点（沭城街道）</th>
                      <th className="py-2.5 px-3.5 font-semibold">现存遗迹与历史脉络说明</th>
                      <th className="py-2.5 px-3.5 font-semibold whitespace-nowrap">双端定位</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ede7dc]">
                    {QING_CORE_BUILDING_CONTRASTS.map((row) => (
                      <tr key={row.id} className="align-top hover:bg-[#f7f4ee]/60">
                        <td className="py-3 px-3.5 font-semibold text-[#1f1b16] whitespace-nowrap">
                          {row.historicName}
                        </td>
                        <td className="py-3 px-3.5 text-[#8c2d19]">{row.gazetteerDirection}</td>
                        <td className="py-3 px-3.5 text-[#2c251d] font-medium">{row.modernLocation}</td>
                        <td className="py-3 px-3.5 text-[#574e44] leading-relaxed">{row.preservationAndLineage}</td>
                        <td className="py-3 px-3.5 whitespace-nowrap">
                          <div className="flex flex-col gap-1">
                            {row.siteId && (
                              <button
                                type="button"
                                onClick={() =>
                                  onLocateOnMap({
                                    layer: 'boatcity',
                                    siteId: row.siteId,
                                    baseMap: 'swipe',
                                  })
                                }
                                className="px-2 py-1 rounded border border-[#cfc4b0] bg-[#f7f4ee] hover:border-[#8c2d19] text-[11px] font-medium text-[#8c2d19] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <MapPin className="w-3 h-3" />
                                <span>2D 沙盘</span>
                              </button>
                            )}
                            {row.landmark3dId && (
                              <button
                                type="button"
                                onClick={() => openExternalShipCity3D({ landmarkId: row.landmark3dId })}
                                className="px-2 py-1 rounded border border-[#b85d3b]/45 bg-[#f9efe9] hover:border-[#a8382b] text-[11px] font-medium text-[#a8382b] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Compass className="w-3 h-3" />
                                <span>3D 实景</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 十八处官方坛庙祠祀分类筛选与卡片清单 */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['全部', '官方三大祭坛', '城郭官祀主庙', '学宫与署内附祀', '县域乡土坛庙'] as const).map(
                      (cat) => {
                        const active = ritualCatFilter === cat;
                        const count =
                          cat === '全部'
                            ? SHUYANG_RITUAL_TEMPLES.length
                            : SHUYANG_RITUAL_TEMPLES.filter((t) => t.category === cat).length;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setRitualCatFilter(cat)}
                            className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#8c2d19] border-[#732312] text-[#fcfaf6]'
                                : 'bg-[#fcfaf6] border-[#d8ccb8] text-[#3f372e] hover:border-[#b5935b]'
                            }`}
                          >
                            {cat}（{count}）
                          </button>
                        );
                      },
                    )}
                  </div>
                  <span className="text-[11px] text-[#7c7163]">
                    已全量收录 {SHUYANG_RITUAL_TEMPLES.length} 处明清官祀与民间坛庙
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {SHUYANG_RITUAL_TEMPLES.filter(
                    (t) => ritualCatFilter === '全部' || t.category === ritualCatFilter,
                  ).map((item) => (
                    <article
                      key={item.id}
                      className="p-4 rounded-xl bg-[#fcfaf6] border border-[#dfd7c8] flex flex-col justify-between gap-2.5"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[10.5px] font-medium px-1.5 py-0.5 rounded bg-[#f4efe4] text-[#8c2d19] border border-[#e3d9c6]">
                              {item.category}
                            </span>
                            <h4 className="mt-1.5 text-sm sm:text-base font-semibold text-[#1f1b16] font-editorial">
                              {item.name}
                              {item.aliases?.length ? (
                                <span className="ml-1.5 text-xs font-normal text-[#7c7163]">
                                  （{item.aliases.join(' / ')}）
                                </span>
                              ) : null}
                            </h4>
                          </div>
                        </div>
                        <p className="text-xs text-[#8c2d19] font-medium">
                          志载方位：{item.gazetteerDirection}
                        </p>
                        <p className="text-xs text-[#2c251d] leading-relaxed">{item.eraAndFunction}</p>
                        <p className="text-[11px] text-[#574e44]">
                          <strong className="text-[#1f1b16]">今昔对照：</strong>
                          {item.modernMapping}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[#ede7dc] flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-[#7c7163] truncate">{item.sourceNote}</span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {item.siteId && (
                            <button
                              type="button"
                              onClick={() =>
                                onLocateOnMap({
                                  layer: item.category === '县域乡土坛庙' ? 'evolution' : 'boatcity',
                                  siteId: item.siteId,
                                  baseMap: 'swipe',
                                })
                              }
                              className="px-2 py-0.5 rounded border border-[#cfc4b0] bg-[#f7f4ee] hover:border-[#8c2d19] text-[#8c2d19] font-medium cursor-pointer"
                            >
                              2D定位
                            </button>
                          )}
                          {item.landmark3dId && (
                            <button
                              type="button"
                              onClick={() => openExternalShipCity3D({ landmarkId: item.landmark3dId })}
                              className="px-2 py-0.5 rounded border border-[#b85d3b]/45 bg-[#f9efe9] hover:border-[#a8382b] text-[#a8382b] font-medium cursor-pointer"
                            >
                              3D实景
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* SUB-TAB: 古沭八景（从全局顶栏下沉归入县志人文次级页签） */}
        {subTab === 'bajing' && (() => {
          const currentBajing = SHUYANG_BAJING.find((b) => b.id === selectedBajingId) || SHUYANG_BAJING[0];
          return (
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-semibold text-[#1f1b16] font-editorial">
                  清代《沭阳县志》古沭八景
                </h2>
                <p className="text-xs text-[#6b6054] mt-0.5">
                  赏宋元青绿水墨八景画卷 · 伴原诗吟诵与今所属镇街考据，可一键落位 2D 沙盘
                </p>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {SHUYANG_BAJING.map((item) => {
                  const active = item.id === currentBajing.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedBajingId(item.id)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-editorial font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#8c2d19] border-[#732312] text-[#fcfaf6] shadow-xs'
                          : 'bg-[#fcfaf6] border-[#d8ccb8] text-[#3f372e] hover:border-[#b5935b]'
                      }`}
                    >
                      {item.name}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 rounded-xl paper-card-surface p-4 sm:p-5">
                <div className="lg:col-span-6 relative art-frame-mount overflow-hidden flex items-center justify-center min-h-[240px]">
                  <img
                    src={currentBajing.imageUrl}
                    alt={`古沭八景 · ${currentBajing.name}`}
                    className="w-full h-full max-h-[380px] object-contain rounded"
                  />
                  <div className="absolute top-3 left-3 rounded-full paper-glass-bar border border-[#c8b28e] px-3 py-1 text-[11px] font-medium text-[#7b2e19] shadow-xs">
                    {currentBajing.seasonMood}
                  </div>
                  <div
                    title="古沭八景 · 素白方印"
                    aria-label={`${currentBajing.name}素白方印`}
                    className="absolute right-3 bottom-3 grid h-12 w-12 grid-cols-2 place-items-center rounded-md border-2 border-[#c2b298] bg-[#f7f2e7]/94 p-1 font-editorial text-xs font-bold leading-none text-[#7c7163] shadow-sm"
                  >
                    <span>{currentBajing.sealText[2]}</span>
                    <span>{currentBajing.sealText[0]}</span>
                    <span>{currentBajing.sealText[3]}</span>
                    <span>{currentBajing.sealText[1]}</span>
                  </div>
                </div>

                <div className="lg:col-span-6 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs font-medium text-[#8c2d19]">
                        清代方志八景 · 隶属 {currentBajing.townshipName}
                      </div>
                      <h3 className="font-editorial text-2xl font-bold text-[#1f1b16] mt-0.5">
                        {currentBajing.name}
                      </h3>
                      <p className="text-xs text-[#6b6054] mt-1 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#8c2d19] shrink-0" />
                        <span>今地望：{currentBajing.modernLocation}</span>
                      </p>
                    </div>

                    <blockquote className="rounded-lg border-l-2 border-[#8c2d19] bg-[#f7f2e7] px-3.5 py-2.5">
                      <p className="font-editorial text-sm font-medium text-[#8c2d19]">
                        「{currentBajing.poem}」
                      </p>
                      <footer className="mt-1 text-[11px] text-[#7c7163]">
                        —— {currentBajing.poemSource}
                      </footer>
                    </blockquote>

                    <p className="text-xs sm:text-sm leading-relaxed text-[#43392f]">
                      {currentBajing.description}
                    </p>

                    <div className="rounded-xl border border-[#dfd7c8] bg-[#f7f2e7] p-3 space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#574e44]">
                        <Headphones className="w-3.5 h-3.5 text-[#8c2d19]" />
                        <span>景致吟诵与镇街解说</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="flex items-center justify-between gap-2 rounded-lg border border-[#dfd7c8] bg-[#fcfaf6] px-2.5 py-1.5">
                          <span className="text-[11px] text-[#574e44] truncate">八景诗画吟诵</span>
                          <NarrationButton id={currentBajing.narrationId} label="听八景" compact />
                        </div>
                        <div className="flex items-center justify-between gap-2 rounded-lg border border-[#dfd7c8] bg-[#fcfaf6] px-2.5 py-1.5">
                          <span className="text-[11px] text-[#574e44] truncate">
                            {currentBajing.townshipName}风物
                          </span>
                          <NarrationButton
                            id={currentBajing.townshipNarrationId}
                            label="听镇街"
                            compact
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onLocateOnMap({
                        layer: currentBajing.mapZoom >= 14.5 ? 'boatcity' : 'evolution',
                        adminAreaMode: currentBajing.mapZoom >= 14.5 ? undefined : 'townships',
                        townshipId: currentBajing.mapZoom >= 14.5 ? undefined : currentBajing.townshipId,
                      })
                    }
                    className="w-full min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#8c2d19] hover:bg-[#732312] text-[#fcfaf6] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>2D 舆图定位（{currentBajing.townshipName}）</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

        {/* SUB-TAB: 历史文化知识库（源自沭阳历史文化全量静态知识库 v2.5.1） */}
        {subTab === 'culture' && (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <p className="text-xs text-[#7c7163]">
                沭阳历史文化全量静态知识库 v{KB_VERSION} · {CULTURE_ERAS.length} 建制分期 · {CULTURE_FIGURES.length} 人物 · {CULTURE_HERITAGE.length} 遗产 · {CULTURE_GEO_FEATURES.length} 地理节点 · {CULTURE_DEBATES_EVENTS.length} 考据进程 · {CULTURE_LANDMARKS.length} 地标 · {CULTURE_PRIMARY_SOURCES.length} 志书原文 · {CULTURE_ERRATA.length} 刊误
              </p>
              <h2 className="text-xl font-semibold text-[#1f1b16] font-editorial">
                沭阳历史文化知识库
              </h2>
            </div>

            {/* 五维正交筛选条 */}
            <section className="p-3.5 rounded-lg border border-[#dfd7c8] bg-[#fcfaf6] space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-semibold text-[#8c2d19] font-editorial">
                    五维正交检索
                  </h3>
                  <p className="text-[10px] text-[#7c7163]">
                    轴内任选其一，多轴叠加收窄；留空为不限
                  </p>
                </div>
                {hasAxisFilter && (
                  <button
                    type="button"
                    onClick={() =>
                      setAxisSelections({
                        era_tag: '',
                        space_tag: '',
                        theme_tag: '',
                        evidence_tag: '',
                        lens_tag: '',
                      })
                    }
                    className="min-h-[32px] px-2.5 rounded-md border border-[#cfc4b0] bg-[#f7f4ee] hover:bg-[#ede7dc] text-[11px] text-[#1f1b16] cursor-pointer"
                  >
                    清除筛选（{activeFilterCount}）
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                {TAG_AXES.map(({ key, label }) => (
                  <label key={key} className="block space-y-1">
                    <span className="text-[10px] font-medium text-[#574e44]">{label}</span>
                    <select
                      value={axisSelections[key]}
                      onChange={(e) =>
                        setAxisSelections((prev) => ({ ...prev, [key]: e.target.value }))
                      }
                      className="w-full min-h-[38px] px-2 rounded-md bg-[#fcfaf6] border border-[#cfc4b0] text-[11px] text-[#1f1b16] focus:outline-none focus:border-[#8c2d19]"
                    >
                      <option value="">不限</option>
                      {axisOptions[key].map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
              {hasAxisFilter && (
                <p className="text-[10px] text-[#8c2d19]">
                  命中 {filteredTagIds.size} / {allTagNodes.length} 个节点（各模块仅显示命中项）
                </p>
              )}
            </section>

            {/* 历代行政建制沿革时间线 */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-[#8c2d19] font-editorial">
                一、历代行政建制沿革（{CULTURE_ERAS.length} 期）
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {CULTURE_ERAS.filter((era) => !hasAxisFilter || filteredTagIds.has(era.eraId)).map((era) => {
                  const idx = CULTURE_ERAS.findIndex((e) => e.eraId === era.eraId);
                  const figs = CULTURE_FIGURES.filter((f) => f.eraIds.includes(era.eraId));
                  const herits = CULTURE_HERITAGE.filter((h) => h.originEraId === era.eraId);
                  return (
                    <article
                      key={era.eraId}
                      data-kb-id={era.eraId}
                      ref={kbRef(era.eraId)}
                      className={`p-3.5 rounded-lg border border-[#dfd7c8] bg-[#fcfaf6] space-y-1.5${kbHighlight(era.eraId)}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-data text-white"
                            style={{ backgroundColor: era.color }}
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <h4 className="text-sm font-semibold font-editorial text-[#1f1b16]">
                            {era.name}
                          </h4>
                        </div>
                        <span className="text-[10px] font-data text-[#7c7163] whitespace-nowrap">
                          {era.yearRange}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#574e44] leading-relaxed">{era.notes}</p>
                      <div className="text-[10px] text-[#7c7163] space-y-0.5">
                        {era.ancientNames.length > 0 && (
                          <p>
                            <span className="font-medium text-[#1f1b16]">古称：</span>
                            {era.ancientNames.join('、')}
                          </p>
                        )}
                        <p>
                          <span className="font-medium text-[#1f1b16]">隶属：</span>
                          {era.affiliation}
                        </p>
                        {(figs.length > 0 || herits.length > 0) && (
                          <p>
                            <span className="font-medium text-[#1f1b16]">关联：</span>
                            {[
                              ...figs.map((f) => `人物·${f.name}`),
                              ...herits.map((h) => `遗产·${h.title}`),
                            ].join(' / ')}
                          </p>
                        )}
                        {era.modernTownships.length > 0 && (
                          <p>
                            <span className="font-medium text-[#1f1b16]">今属：</span>
                            {era.modernTownships.join('、')}
                          </p>
                        )}
                      </div>
                      {renderEdges(era.edges)}
                    </article>
                  );
                })}
              </div>
            </section>

            {/* 历史人物 */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-[#8c2d19] font-editorial">
                二、历史名人（{CULTURE_FIGURES.length} 位）
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {CULTURE_FIGURES.filter((fig) => !hasAxisFilter || filteredTagIds.has(fig.id)).map((fig) => (
                  <article
                    key={fig.id}
                    data-kb-id={fig.id}
                    ref={kbRef(fig.id)}
                    className={`p-3.5 rounded-lg border border-[#dfd7c8] bg-[#fcfaf6] space-y-1.5${kbHighlight(fig.id)}`}
                  >
                    <div className="flex items-baseline justify-between gap-2 flex-wrap">
                      <h4 className="text-sm font-semibold font-editorial text-[#1f1b16]">
                        <span
                          className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#8c2d19] text-[#fcfaf6] text-[10px] font-data mr-1.5 align-middle"
                          title={`影响力排名第 ${fig.influenceRank} 位`}
                        >
                          {fig.influenceRank}
                        </span>
                        {fig.name}
                        {fig.courtesyName && (
                          <span className="text-[11px] text-[#7c7163] font-normal">
                            {' '}
                            · 字{fig.courtesyName}
                          </span>
                        )}
                      </h4>
                      <span className="text-[10px] text-[#7c7163]">{fig.birthDeath}</span>
                    </div>
                    <p className="text-[11px] text-[#8c2d19]">{fig.category} · {fig.era}</p>
                    <p className="text-[10px] text-[#946b3a] leading-relaxed">{fig.influenceTier}</p>
                    <p className="text-[11px] text-[#574e44] leading-relaxed">
                      <span className="font-medium text-[#1f1b16]">里籍：</span>
                      {fig.nativePlace}
                    </p>
                    <ul className="text-[11px] text-[#574e44] leading-relaxed list-disc pl-4 space-y-0.5">
                      {fig.keyAchievements.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                    <p className="text-[11px] text-[#574e44] leading-relaxed pt-1 border-t border-[#ede7dc]">
                      {fig.culturalLegacy}
                    </p>
                    {renderEdges(fig.edges)}
                  </article>
                ))}
              </div>
            </section>

            {/* 非遗与文物胜迹 */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-[#8c2d19] font-editorial">
                三、非遗与文化名片（{CULTURE_HERITAGE.length} 项）
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {CULTURE_HERITAGE.filter((h) => !hasAxisFilter || filteredTagIds.has(h.id)).map((h) => (
                  <article
                    key={h.id}
                    data-kb-id={h.id}
                    ref={kbRef(h.id)}
                    className={`p-3.5 rounded-lg border border-[#dfd7c8] bg-[#fcfaf6] space-y-1.5${kbHighlight(h.id)}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-semibold font-editorial text-[#1f1b16]">
                        {h.title}
                      </h4>
                      <span className="shrink-0 text-[10px] px-1.5 py-0.5 rounded bg-[#f0e2da] text-[#8c2d19]">
                        {h.heritageLevel}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#574e44]">
                      {h.category} · {h.originPeriod}
                    </p>
                    <p className="text-[11px] text-[#574e44] leading-relaxed">{h.description}</p>
                    <div className="text-[10px] text-[#7c7163] space-y-0.5">
                      <p>
                        <span className="font-medium text-[#1f1b16]">核心区域：</span>
                        {h.coreArea}
                      </p>
                      {h.representativeWorks.length > 0 && (
                        <p>
                          <span className="font-medium text-[#1f1b16]">代表：</span>
                          {h.representativeWorks.join('、')}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {h.tags.map((t) => (
                        <span
                          key={t}
                          className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#ede7dc] text-[#574e44]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    {h.media?.items?.length ? renderMediaStrip(h.title, h.media.items, h.media.rights, 4, h.id) : null}
                    {renderEdges(h.edges)}
                  </article>
                ))}
              </div>
            </section>

            {/* 地理与水陆节点 */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-[#8c2d19] font-editorial">
                四、地理与水陆节点（{CULTURE_GEO_FEATURES.length} 条）
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {CULTURE_GEO_FEATURES.filter((g) => !hasAxisFilter || filteredTagIds.has(g.id)).map((g) => {
                  const anchor = KNOWLEDGE_GEO_ANCHORS.find((a) => a.id === g.id);
                  return (
                  <article
                    key={g.id}
                    data-kb-id={g.id}
                    ref={kbRef(g.id)}
                    className={`p-3.5 rounded-lg border border-[#dfd7c8] bg-[#fcfaf6] space-y-1.5${kbHighlight(g.id)}`}
                  >
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <h4 className="text-sm font-semibold font-editorial text-[#1f1b16]">{g.name}</h4>
                      <span className="shrink-0 text-[10px] px-1.5 py-0.5 rounded bg-[#e1f5ee] text-[#0f6e56]">
                        {g.geoRole}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#574e44] leading-relaxed">{g.summary}</p>
                    {g.modernTownships.length > 0 && (
                      <p className="text-[10px] text-[#7c7163]">
                        <span className="font-medium text-[#1f1b16]">今属：</span>
                        {g.modernTownships.join('、')}
                      </p>
                    )}
                    {renderEdges(g.edges)}
                    {anchor && (
                      <button
                        type="button"
                        onClick={() =>
                          onLocateOnMap({
                            layer: g.id === 'SY-G-03' ? 'boatcity' : 'evolution',
                            adminAreaMode: 'townships',
                            townshipId: anchor.townshipId,
                          })
                        }
                        className="self-start text-[11px] text-[#2b506e] hover:underline cursor-pointer"
                      >
                        沙盘定位 →
                      </button>
                    )}
                  </article>
                  );
                })}
              </div>
            </section>

            {/* 考据与历史进程 */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-[#8c2d19] font-editorial">
                五、考据与历史进程（{CULTURE_DEBATES_EVENTS.length} 条）
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {CULTURE_DEBATES_EVENTS.filter((e) => !hasAxisFilter || filteredTagIds.has(e.id)).map((e) => (
                  <article
                    key={e.id}
                    data-kb-id={e.id}
                    ref={kbRef(e.id)}
                    className={`p-3.5 rounded-lg border border-[#dfd7c8] bg-[#fcfaf6] space-y-1.5${kbHighlight(e.id)}`}
                  >
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <h4 className="text-sm font-semibold font-editorial text-[#1f1b16]">{e.title}</h4>
                      <span className="shrink-0 text-[10px] px-1.5 py-0.5 rounded bg-[#faecdf] text-[#854f0b]">
                        {e.kind}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#574e44] leading-relaxed">{e.summary}</p>
                    {renderEdges(e.edges)}
                  </article>
                ))}
              </div>
            </section>

            {/* 六、明清船城城池专题 */}
            {(!hasAxisFilter || filteredTagIds.has(CULTURE_CITY_WALL.id)) && (
              <section className="space-y-3">
                <h3 className="text-sm font-semibold text-[#8c2d19] font-editorial">
                  六、明清船城城池专题（{CULTURE_CITY_WALL.chronology.length} 条年表）
                </h3>
                <article
                  data-kb-id={CULTURE_CITY_WALL.id}
                  ref={kbRef(CULTURE_CITY_WALL.id)}
                  className={`p-4 rounded-lg border border-[#dfd7c8] bg-[#fcfaf6] space-y-2.5${kbHighlight(CULTURE_CITY_WALL.id)}`}
                >
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <h4 className="text-sm font-semibold font-editorial text-[#1f1b16]">
                      {CULTURE_CITY_WALL.subject}
                    </h4>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[#f0e2da] text-[#8c2d19]">
                      {CULTURE_CITY_WALL.id}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#574e44] leading-relaxed">
                    <strong className="text-[#1f1b16]">核验状态：</strong>
                    {CULTURE_CITY_WALL.verificationStatus}
                  </p>
                  {CULTURE_CITY_WALL.structuredData?.brick_wall_ship_city?.disputed_year?.addendum_v251 && (
                    <div className="p-2.5 rounded-md bg-[#f7f4ee] border border-[#dfd7c8] text-[11px] text-[#574e44] space-y-1">
                      <p className="font-medium text-[#8c2d19]">
                        v2.5.1 校注（ERR-13）：杜从心 1596 莅任 vs 1616 建砖城
                      </p>
                      <p>
                        {CULTURE_CITY_WALL.structuredData.brick_wall_ship_city.disputed_year.addendum_v251.conclusion}
                      </p>
                      <p className="text-[10px] text-[#7c7163]">
                        依据：{CULTURE_CITY_WALL.structuredData.brick_wall_ship_city.disputed_year.addendum_v251.evidence}
                      </p>
                    </div>
                  )}
                  {CULTURE_CITY_WALL.modernReconstruction && (
                    <p className="text-[11px] text-[#854f0b] bg-[#faecdf]/70 px-2.5 py-1.5 rounded">
                      复建体边界：{CULTURE_CITY_WALL.modernReconstruction.note}
                    </p>
                  )}
                  <details className="pt-1">
                    <summary className="text-xs font-medium text-[#2b506e] cursor-pointer hover:underline">
                      展开城池沿革年表（共 {CULTURE_CITY_WALL.chronology.length} 条，578—2020）
                    </summary>
                    <ol className="mt-2 space-y-1.5 border-l-2 border-[#dfd7c8] pl-3">
                      {CULTURE_CITY_WALL.chronology.map((c, idx) => (
                        <li key={idx} className="text-[11px] text-[#574e44] leading-relaxed">
                          <span className="font-data font-medium text-[#1f1b16] mr-1.5">{c.date}</span>
                          {c.event}
                        </li>
                      ))}
                    </ol>
                  </details>
                  {renderEdges(CULTURE_CITY_WALL.edges)}
                </article>
              </section>
            )}

            {/* 七、历史地标坐标与公开图库（纯古代历史地标 · 已对齐核实） */}
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="text-sm font-semibold text-[#8c2d19] font-editorial">
                  七、历史地标坐标与公开图库（{CULTURE_LANDMARKS.length} 处 · 已去除现代建筑并对齐核实）
                </h3>
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLandmarkOnlyWithMedia((v) => !v)}
                    className={`min-h-[32px] px-2.5 rounded-md border text-[11px] cursor-pointer ${
                      landmarkOnlyWithMedia
                        ? 'bg-[#8c2d19] text-[#fcfaf6] border-[#8c2d19]'
                        : 'bg-[#fcfaf6] text-[#574e44] border-[#cfc4b0] hover:bg-[#ede7dc]'
                    }`}
                  >
                    {landmarkOnlyWithMedia
                      ? `仅看有配图（${CULTURE_LANDMARKS.filter((l) => l.media.count > 0).length} 处）`
                      : '筛选：仅看有配图'}
                  </button>
                </div>
              </div>
              <div className="p-2.5 rounded-md border border-[#d6b99c] bg-[#faecdf]/60 text-[11px] text-[#6d451c] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#8c2d19]" />
                <p className="leading-relaxed">
                  <strong>使用红线（ERR-12）与考据口径说明：</strong>
                  已去除 10 处 1950 年后的近现代公共与商业建筑，保留 {CULTURE_LANDMARKS.length} 处古代历史地标；其中与沙盘重名者已统一对齐高德实测坐标，奎星楼、胡家花园（新河镇周圈村，见 ERR-07 严禁误归塘沟镇）、清真寺（公园西路）与紫阳观（老沭河南岸）亦已逐一核实并并入舆图。复建体照片不等于明清原构。
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {CULTURE_LANDMARKS.filter(
                  (l) =>
                    (!hasAxisFilter || filteredTagIds.has(l.id)) &&
                    (!landmarkOnlyWithMedia || l.media.count > 0),
                ).map((l) => (
                  <article
                    key={l.id}
                    data-kb-id={l.id}
                    ref={kbRef(l.id)}
                    className={`p-3.5 rounded-lg border border-[#dfd7c8] bg-[#fcfaf6] space-y-1.5${kbHighlight(l.id)}`}
                  >
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        <h4 className="text-sm font-semibold font-editorial text-[#1f1b16]">
                          {l.name}
                          <span className="ml-1.5 text-[10px] font-data font-normal text-[#7c7163]">
                            {l.id}
                          </span>
                        </h4>
                        {l.aliases.length > 0 && (
                          <p className="text-[10px] text-[#7c7163]">别名：{l.aliases.join('、')}</p>
                        )}
                      </div>
                      <span className="shrink-0 text-[10px] px-1.5 py-0.5 rounded bg-[#ede7dc] text-[#574e44]">
                        {l.category}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 text-[10px]">
                      <span className="px-1.5 py-0.5 rounded bg-[#f0e2da] text-[#8c2d19]">
                        误差 ±{l.geo.positionalUncertaintyM}m · {l.geo.accuracyGrade}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-[#e8eef3] text-[#2b506e]">
                        {l.existenceStatus}
                      </span>
                      {l.heritageLevel && (
                        <span className="px-1.5 py-0.5 rounded bg-[#e1f5ee] text-[#0f6e56]">
                          {l.heritageLevel}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#574e44] leading-relaxed">{l.summary}</p>
                    <div className="text-[10px] text-[#7c7163] space-y-0.5">
                      <p>
                        <span className="font-medium text-[#1f1b16]">方位描述：</span>
                        {l.locationText}
                      </p>
                      <p className="font-data">
                        <span className="font-sans font-medium text-[#1f1b16]">参考坐标（未实测）：</span>
                        WGS84 {l.geo.wgs84[0].toFixed(4)}, {l.geo.wgs84[1].toFixed(4)} · GCJ-02{' '}
                        {l.geo.gcj02[0].toFixed(4)}, {l.geo.gcj02[1].toFixed(4)}
                      </p>
                      <p>
                        <span className="font-medium text-[#1f1b16]">定位方法：</span>
                        {l.geo.method}
                      </p>
                      {l.geoUsageNote && (
                        <p className="text-[#854f0b]">
                          <span className="font-medium">边界提示：</span>
                          {l.geoUsageNote}
                        </p>
                      )}
                    </div>
                    {renderMediaStrip(l.name, l.media.items, l.media.rights, 4, l.id)}
                    {renderEdges(l.edges)}
                  </article>
                ))}
              </div>
            </section>

            {/* 八、实测形制与坐标校验记录 */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-[#8c2d19] font-editorial">
                八、实测形制与坐标校验记录（{CULTURE_MEASUREMENTS.length} 条）
              </h3>
              <div className="space-y-3">
                {CULTURE_MEASUREMENTS.filter((m) => !hasAxisFilter || filteredTagIds.has(m.id)).map((m) => (
                  <article
                    key={m.id}
                    data-kb-id={m.id}
                    ref={kbRef(m.id)}
                    className={`p-4 rounded-lg border border-[#dfd7c8] bg-[#fcfaf6] space-y-2${kbHighlight(m.id)}`}
                  >
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <h4 className="text-sm font-semibold font-editorial text-[#1f1b16]">
                        {m.subject}
                        <span className="ml-1.5 text-[10px] font-data font-normal text-[#7c7163]">
                          {m.id}
                        </span>
                      </h4>
                      <span className="text-[10px] font-data text-[#7c7163]">{m.recordedAt}</span>
                    </div>
                    {m.scope && (
                      <p className="text-[11px] text-[#574e44]">
                        <strong className="text-[#1f1b16]">适用范围：</strong>
                        {m.scope}
                      </p>
                    )}
                    <p className="text-[11px] text-[#574e44]">
                      <strong className="text-[#1f1b16]">方法：</strong>
                      {m.method}
                    </p>
                    {m.dualHeightCaliber && (
                      <div className="p-2.5 rounded bg-[#f7f4ee] border border-[#dfd7c8] text-[11px] text-[#574e44] space-y-1">
                        <p className="font-medium text-[#8c2d19]">双口径说明（ERR-09）</p>
                        {Object.entries(m.dualHeightCaliber).map(([k, v]) => (
                          <p key={k}>
                            <span className="font-medium text-[#1f1b16]">{k}：</span>
                            {v}
                          </p>
                        ))}
                      </div>
                    )}
                    {m.assets?.elevationSvgUrl && (
                      <div className="pt-1 space-y-1.5">
                        <p className="text-[10px] font-medium text-[#574e44]">
                          迎薰门 2019 复建体正立面尺寸示意（不可反推明代原门）
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setLightbox({
                              url: m.assets!.elevationSvgUrl!,
                              title: m.subject,
                              role: '2019 复建体正立面尺寸示意图（设计公示口径，不可反推明代原门）',
                              verified: '依据沭阳县规划办公示与官方正立面图绘制',
                            })
                          }
                          className="block w-full max-w-xl rounded border border-[#dfd7c8] bg-white p-2 cursor-pointer hover:border-[#8c2d19]"
                        >
                          <img
                            src={m.assets.elevationSvgUrl}
                            alt="迎薰门 2019 复建体立面示意图"
                            loading="lazy"
                            className="w-full h-auto"
                          />
                        </button>
                      </div>
                    )}
                    {m.checks && m.checks.length > 0 && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-[11px] border-collapse">
                          <thead>
                            <tr className="border-b border-[#dfd7c8] text-left text-[#7c7163]">
                              <th className="py-1.5 pr-2">校验项</th>
                              <th className="py-1.5 pr-2">推定值</th>
                              <th className="py-1.5">结论</th>
                            </tr>
                          </thead>
                          <tbody>
                            {m.checks.map((c, idx) => (
                              <tr key={idx} className="border-b border-[#ede7dc] align-top">
                                <td className="py-1.5 pr-2 font-medium text-[#1f1b16]">{c.item}</td>
                                <td className="py-1.5 pr-2 font-data whitespace-nowrap text-[#574e44]">
                                  {c.value}
                                </td>
                                <td className="py-1.5 text-[#574e44]">{c.verdict}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                    {m.corrections && m.corrections.length > 0 && (
                      <div className="space-y-1.5">
                        {m.corrections.map((c, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded bg-[#f7f4ee] border border-[#dfd7c8] text-[11px] text-[#574e44] space-y-0.5"
                          >
                            <p className="font-medium text-[#1f1b16]">
                              {c.target}（位移 {c.displacement_km} km · 新误差 ±{c.new_accuracy_m}m）
                            </p>
                            <p className="font-data text-[10px] text-[#7c7163]">
                              旧 WGS84 [{c.old_wgs84.join(', ')}] → 新 WGS84 [{c.new_wgs84.join(', ')}]
                            </p>
                            <p>{c.cause}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    {m.conclusion && (
                      <p className="text-[11px] text-[#574e44] leading-relaxed">
                        <strong className="text-[#1f1b16]">结论：</strong>
                        {m.conclusion}
                      </p>
                    )}
                    {m.usageNote && (
                      <p className="text-[11px] text-[#854f0b] bg-[#faecdf]/70 px-2.5 py-1.5 rounded">
                        {m.usageNote}
                      </p>
                    )}
                    {renderEdges(m.edges)}
                  </article>
                ))}
              </div>
            </section>

            {/* 九、1997 版《沭阳县志》原文摘录 */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-[#8c2d19] font-editorial">
                九、1997 版《沭阳县志》原文摘录（{CULTURE_PRIMARY_SOURCES.length} 条）
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {CULTURE_PRIMARY_SOURCES.map((ps) => (
                  <article
                    key={ps.id}
                    data-kb-id={ps.id}
                    ref={kbRef(ps.id)}
                    className={`p-3.5 rounded-lg border border-[#dfd7c8] bg-[#fcfaf6] space-y-1.5${kbHighlight(ps.id)}`}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-semibold font-data text-[#8c2d19]">
                        {ps.id} · {ps.volume}
                      </span>
                      <span className="text-[10px] font-data text-[#7c7163]">
                        书页 p.{ps.printedPage}
                        {ps.ocrPage ? ` · OCR p.${ps.ocrPage}` : ''}
                      </span>
                    </div>
                    <blockquote className="pl-2.5 border-l-2 border-[#cfc4b0] text-[11px] text-[#1f1b16] leading-relaxed">
                      「{ps.quote}」
                    </blockquote>
                    {ps.note && <p className="text-[10px] text-[#7c7163]">校注：{ps.note}</p>}
                    {ps.usedFor.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {ps.usedFor.map((uid) => (
                          <button
                            key={uid}
                            type="button"
                            onClick={() => jumpToKbNode(uid)}
                            className="text-[10px] px-1.5 py-0.5 rounded bg-[#ede7dc] hover:bg-[#dfd7c8] text-[#574e44] cursor-pointer"
                          >
                            佐证·{KB_NODE_INDEX[uid]?.name ?? uid}
                          </button>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>

            {/* 十、校勘刊误与使用红线 */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-[#8c2d19] font-editorial">
                十、校勘刊误与使用红线（{CULTURE_ERRATA.length} 条）
              </h3>
              <div className="p-3.5 rounded-lg border border-[#d6b99c] bg-[#faecdf]/50 space-y-1.5">
                <p className="text-xs font-semibold text-[#8c2d19]">知识库使用红线</p>
                <ul className="list-disc pl-4 space-y-1 text-[11px] text-[#574e44] leading-relaxed">
                  {KB_USAGE_RULES.map((rule, idx) => (
                    <li key={idx}>{rule}</li>
                  ))}
                </ul>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {CULTURE_ERRATA.map((err) => (
                  <article
                    key={err.errataId}
                    data-kb-id={err.errataId}
                    ref={kbRef(err.errataId)}
                    className={`p-3 rounded-lg border border-[#dfd7c8] bg-[#fcfaf6] space-y-1${kbHighlight(err.errataId)}`}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-semibold font-data text-[#8c2d19]">
                        {err.errataId}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#ede7dc] text-[#574e44]">
                        {err.category} · {err.targetNode}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#7c7163]">原口径：{err.issue}</p>
                    <p className="text-[11px] text-[#1f1b16] leading-relaxed">
                      <strong>订正：</strong>
                      {err.correction}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>

      {/* 配图放大灯箱（含来源、核验口径与非原貌警示） */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="max-w-3xl w-full max-h-[90vh] overflow-y-auto rounded-xl bg-[#fcfaf6] border border-[#dfd7c8] p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="text-base font-semibold font-editorial text-[#1f1b16]">
                  {lightbox.title}
                </h4>
                <p className="text-xs text-[#574e44] mt-0.5">{lightbox.role}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="关闭预览"
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-md hover:bg-[#ede7dc] text-[#574e44] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-lg overflow-hidden bg-[#ede7dc] flex items-center justify-center">
              <img
                src={lightbox.url}
                alt={lightbox.title}
                className="max-h-[60vh] w-auto object-contain"
              />
            </div>
            <div className="text-[11px] text-[#574e44] space-y-1">
              {lightbox.verified && (
                <p>
                  <strong className="text-[#1f1b16]">核验状态：</strong>
                  {lightbox.verified}
                </p>
              )}
              {lightbox.sourcePage && (
                <p className="break-all">
                  <strong className="text-[#1f1b16]">来源：</strong>
                  {lightbox.sourcePage}
                </p>
              )}
              {lightbox.note && (
                <p className="text-[#854f0b]">
                  <strong>辨析注：</strong>
                  {lightbox.note}
                </p>
              )}
              {lightbox.rights && <p className="text-[10px] text-[#7c7163]">{lightbox.rights}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
