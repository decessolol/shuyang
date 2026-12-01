import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Film, MapPin } from 'lucide-react';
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
  KB_NODE_INDEX,
  KbEdge,
  KbTagAxes,
} from '../data/cultureKB';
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
  DEBATED_IN: '考辨于',
};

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
  const [subTab, setSubTab] = useState<GazetteerTab>(initialTarget?.tab || 'admin');
  const [figureFilter, setFigureFilter] = useState<FigureFilter>('all');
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

  const allTagNodes: TaggedNode[] = useMemo(
    () => [
      ...CULTURE_ERAS.map((e) => ({ id: e.eraId, label: e.name, tagAxes: e.tagAxes, edges: e.edges })),
      ...CULTURE_FIGURES.map((p) => ({ id: p.id, label: p.name, tagAxes: p.tagAxes, edges: p.edges })),
      ...CULTURE_HERITAGE.map((h) => ({ id: h.id, label: h.title, tagAxes: h.tagAxes, edges: h.edges })),
      ...CULTURE_GEO_FEATURES.map((g) => ({ id: g.id, label: g.name, tagAxes: g.tagAxes, edges: g.edges })),
      ...CULTURE_DEBATES_EVENTS.map((e) => ({ id: e.id, label: e.title, tagAxes: e.tagAxes, edges: e.edges })),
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
            <span
              key={`${e.relation}-${e.target}-${i}`}
              className="text-[10px] px-1.5 py-0.5 rounded bg-[#f0e2da] text-[#8c2d19]"
              title={`${RELATION_LABEL[e.relation] ?? e.relation} → ${e.target}`}
            >
              {RELATION_LABEL[e.relation] ?? e.relation}·{meta?.name ?? e.target}
            </span>
          );
        })}
      </div>
    ) : null;

  const filteredFigures = useMemo(() => {
    if (figureFilter === 'all') return HISTORICAL_FIGURES;
    return HISTORICAL_FIGURES.filter((f) => f.eraGroup === figureFilter);
  }, [figureFilter]);

  return (
    <div className="h-full overflow-y-auto bg-[#f7f4ee]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 pb-16">
        {/* Header + Sub-Tab Controls */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#dfd7c8]">
          <div className="space-y-1.5">
            <p className="text-xs text-[#7c7163]">
              1997年版《沭阳县志》（江苏科学技术出版社 · 161万字）提炼与续补
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#1f1b16] font-editorial">
              县志通览与古今人文
            </h1>
          </div>

          <div
            role="tablist"
            aria-label="县志栏目"
            className="inline-flex items-center p-1 rounded-lg bg-[#ede7dc] border border-[#dfd7c8] self-start md:self-auto overflow-x-auto max-w-full no-scrollbar scroll-fade-x"
          >
            {(
              [
                { id: 'admin', label: '建置沿革表' },
                { id: 'culture', label: '历史文化知识库' },
                { id: 'monuments', label: '古建与遗迹考' },
                { id: 'data', label: '人口与县情' },
                { id: 'figures', label: '古今名贤录' },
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

              <div className="rounded-lg border border-[#dfd7c8] bg-[#fcfaf6] divide-y divide-[#ede7dc] overflow-hidden">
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
              <div className="p-5 rounded-lg bg-[#fcfaf6] border border-[#dfd7c8] space-y-3">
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
                          layer: 'territory',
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
                    className="p-5 rounded-lg bg-[#fcfaf6] border border-[#dfd7c8] flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-lg font-semibold text-[#1f1b16] font-editorial">
                          {fig.name}
                        </h3>
                        <span className="text-xs font-data text-[#7c7163] shrink-0">
                          {fig.lifespan}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#8c2d19]">
                        {fig.role} · {fig.origin}
                      </p>
                      <p className="text-xs sm:text-sm text-[#574e44] leading-relaxed">
                        {fig.summary}
                      </p>
                    </div>
                    <div className="pt-2.5 border-t border-[#ede7dc] flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[#7c7163] truncate">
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
                    className={`p-5 rounded-xl bg-[#fcfaf6] border transition-all space-y-3.5 ${
                      isHighlighted
                        ? 'border-[#8c2d19] ring-2 ring-[#8c2d19]/20 shadow-sm'
                        : 'border-[#dfd7c8]'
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
                          className="pl-3 border-l-2 border-[#cfc4b0] text-xs text-[#574e44] leading-relaxed"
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
          </div>
        )}

        {/* SUB-TAB: 历史文化知识库（源自沭阳历史文化全量静态知识库 v2.1.0） */}
        {subTab === 'culture' && (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <p className="text-xs text-[#7c7163]">
                沭阳历史文化全量静态知识库 v2.1.0 · 17 建制分期 · 7 人物 · 14 遗产 · 4 地理节点 · 4 考据进程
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

            {/* 17 期建制沿革时间线 */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-[#8c2d19] font-editorial">
                一、历代行政建制沿革（17 期）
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

            {/* 7 位历史人物 */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-[#8c2d19] font-editorial">
                二、历史名人（7 位）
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

            {/* 14 项文化遗产 */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-[#8c2d19] font-editorial">
                三、非遗与文化名片（14 项）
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
                    {renderEdges(h.edges)}
                  </article>
                ))}
              </div>
            </section>

            {/* 地理与水陆节点（4 条） */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-[#8c2d19] font-editorial">
                四、地理与水陆节点（4 条）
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
                            layer: g.id === 'SY-G-03' ? 'boatcity' : 'territory',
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

            {/* 考据与历史进程（4 条） */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-[#8c2d19] font-editorial">
                五、考据与历史进程（4 条）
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
          </div>
        )}
      </div>
    </div>
  );
};
