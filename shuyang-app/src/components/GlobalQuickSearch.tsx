import { cityReturn, trackReturn } from '../utils/cityReturn';
import { openExternalShipCity3D, SITE_ID_TO_3D_LANDMARK } from '../utils/shipCity3dBridge';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Compass, MapPin, Search, Sparkles, X } from 'lucide-react';
import { ABOLISHED_TOWNSHIPS_POST1949 } from '../data/canonicalFacts';
import { SHUYANG_BAJING, type ShuyangBajingItem } from '../data/bajingData';
import {
  HISTORICAL_FIGURES,
  HISTORICAL_SITES,
  type HistoricalSite,
} from '../data/shuyangData';
import { SHUYANG_30_TOWNSHIP_SEEDS } from '../data/shuyangTownshipsGeoJson';

export interface GlobalQuickSearchProps {
  open: boolean;
  onClose: () => void;
  onChoose?: () => void;
  onSelectSite2D: (site: HistoricalSite) => void;
  onSelectTownship: (townshipId: string) => void;
  onSelectBajing: (item: ShuyangBajingItem) => void;
  onSelectFigure: (figureId: string) => void;
}

type SearchHitKind = 'site' | 'township' | 'legacy' | 'bajing' | 'figure';

interface SearchHit {
  key: string;
  kind: SearchHitKind;
  title: string;
  subtitle: string;
  searchBlob: string;
  site?: HistoricalSite;
  townshipId?: string;
  bajing?: ShuyangBajingItem;
  figureId?: string;
}

const HOT_QUERIES = [
  { label: '程家大院 · 县招待所', q: '程家大院' },
  { label: '县衙 · 紫藤花园', q: '紫藤花园' },
  { label: '吕府 · 王字街', q: '吕府' },
  { label: '沂涛 · 太平巷', q: '沂涛' },
  { label: '下埠春潮', q: '下埠春潮' },
  { label: '迎薰门', q: '迎薰门' },
  { label: '袁枚', q: '袁枚' },
];

const KIND_BADGE: Record<SearchHitKind, { label: string; cls: string }> = {
  site: { label: '遗址古迹', cls: 'bg-[#f6e6df] text-[#8c2d19]' },
  bajing: { label: '古沭八景', cls: 'bg-[#f7efe0] text-[#7a4b12]' },
  township: { label: '现代镇街', cls: 'bg-[#e3f0e7] text-[#20503a]' },
  legacy: { label: '撤并旧乡', cls: 'bg-[#ebe6dc] text-[#5c5144]' },
  figure: { label: '县志人物', cls: 'bg-[#e3edf5] text-[#234966]' },
};

/**
 * 全站「古今地名一键检索」弹层：
 * 支持古今别名直搜（如“老县招待所”→程家大院、“紫藤花园”→旧县署、“太平巷”→沂涛硕项湖、“原茆圩乡”→桑墟镇），
 * 一步直达 2D 舆图、3D 船城、古沭八景折子或县志人文档案。
 */
export const GlobalQuickSearch: React.FC<GlobalQuickSearchProps> = ({
  open,
  onClose,
  onChoose,
  onSelectSite2D,
  onSelectTownship,
  onSelectBajing,
  onSelectFigure,
}) => {
  const [query, setQuery] = useState(() => cityReturn.panel?.quickSearchOpen && typeof cityReturn.query === 'string' ? cityReturn.query : '');
  useEffect(() => { delete cityReturn.query; }, []);
  useEffect(() => trackReturn('query', query), [query]);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const index = useMemo<SearchHit[]>(() => {
    const out: SearchHit[] = [];

    // 1. 船城与县域遗址（注入高频古今口语别名）
    const extraAliasBySite: Record<string, string> = {
      relic_chengjia: '老县招待所 县招待所 程震泰 转厢楼 蝴蝶厅 来佛庵 东关',
      relic_xianshu: '紫藤花园 县衙 县政府 袁公藤 袁枚',
      relic_lyufu: '王字街 门口八棵槐 忠武街 四老爷巷 大元头巷',
      gate_yingxun: '南门 文峰桥 北京北路 扬州路',
      gate_chenghui: '东门 东兴桥 长荣桥 上海北路 东关大街',
      gate_xuanyi: '西门 柴沂桥 西关',
      gate_jukui: '小南门 学宫 文庙',
    };
    Object.values(HISTORICAL_SITES).forEach((site) => {
      out.push({
        key: `site_${site.id}`,
        kind: 'site',
        title: site.name,
        subtitle: site.modernRef || site.eraLabel,
        searchBlob: `${site.name} ${site.shortName} ${site.modernRef} ${site.eraLabel} ${extraAliasBySite[site.id] || ''}`.toLowerCase(),
        site,
      });
    });

    // 2. 古沭八景
    SHUYANG_BAJING.forEach((b) => {
      out.push({
        key: `bajing_${b.id}`,
        kind: 'bajing',
        title: `古沭八景 · ${b.name}`,
        subtitle: `${b.modernLocation} · 所属${b.townshipName}`,
        searchBlob: `${b.name} 八景 ${b.modernLocation} ${b.townshipName} ${b.poem}`.toLowerCase(),
        bajing: b,
      });
    });

    // 3. 现行 30 镇街（含沂涛太平巷等地方别称）
    SHUYANG_30_TOWNSHIP_SEEDS.forEach((t) => {
      const extra = t.id === 'geo_town_yitao' ? '太平巷 硕项湖 下埠镇 湖心岛' : '';
      out.push({
        key: `town_${t.id}`,
        kind: 'township',
        title: t.name,
        subtitle: t.ancientLineage,
        searchBlob: `${t.name} ${t.ancientLineage} ${extra}`.toLowerCase(),
        townshipId: t.id,
      });
    });

    // 4. 1949 年后撤并旧乡名
    ABOLISHED_TOWNSHIPS_POST1949.forEach((old) => {
      const targetId = old.successors[0];
      const targetName =
        SHUYANG_30_TOWNSHIP_SEEDS.find((s) => s.id === targetId)?.name || '今所属镇街';
      out.push({
        key: `legacy_${old.name}_${old.year}`,
        kind: 'legacy',
        title: `${old.name}（${old.year}年撤并）`,
        subtitle: `今属 ${targetName} · ${old.note}`,
        searchBlob: `${old.name} ${targetName} ${old.note}`.toLowerCase(),
        townshipId: targetId,
      });
    });

    // 5. 县志历史人物
    HISTORICAL_FIGURES.forEach((fig) => {
      out.push({
        key: `fig_${fig.id}`,
        kind: 'figure',
        title: `${fig.name}（${fig.lifespan}）`,
        subtitle: `${fig.role} · ${fig.origin}`,
        searchBlob: `${fig.name} ${fig.lifespan} ${fig.role} ${fig.origin} ${fig.summary}`.toLowerCase(),
        figureId: fig.id,
      });
    });

    return out;
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // 无关键词时展示最具代表性的古今对照快捷项
      return index.filter((item) =>
        [
          'site_relic_chengjia',
          'site_relic_xianshu',
          'site_relic_lyufu',
          'site_gate_yingxun',
          'bajing_ziyang',
          'bajing_xiabu',
          'town_geo_town_yitao',
          'fig_yuanmei',
        ].includes(item.key),
      );
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    return index
      .filter((item) => tokens.every((tk) => item.searchBlob.includes(tk)))
      .slice(0, 20);
  }, [index, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label="全局古今地名一键检索"
      className="fixed inset-0 z-[125] flex items-start justify-center bg-[#181410]/62 px-3 pt-[max(3.5rem,env(safe-area-inset-top))] backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[560px] overflow-hidden rounded-2xl border border-[#cfc0a3] bg-[#faf6ec] text-[#1f1b16] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 顶部搜索框 */}
        <div className="flex items-center gap-2 border-b border-[#dfd7c8] bg-[#fcfaf6] px-3.5 py-2.5">
          <Search className="h-4 w-4 text-[#8c2d19] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜古今地名、遗址、镇街、旧乡、八景或人物（如：老县招待所 / 紫藤花园）"
            className="flex-1 bg-transparent text-sm text-[#1f1b16] placeholder:text-[#968a7a] focus:outline-none min-h-[36px]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded-md px-1.5 py-1 text-xs text-[#7c7163] hover:bg-[#ede7dc] cursor-pointer"
            >
              清空
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭搜索"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#574e44] hover:bg-[#ede7dc] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 热门古今对照速点标签 */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[#ebe3d5] bg-[#f4ede0]/70 px-3.5 py-2 no-scrollbar">
          <span className="text-[11px] text-[#7c7163] shrink-0">常搜：</span>
          {HOT_QUERIES.map((hq) => (
            <button
              key={hq.label}
              type="button"
              onClick={() => setQuery(hq.q)}
              className="shrink-0 rounded-full border border-[#d6c9b2] bg-[#fcfaf6] px-2.5 py-1 text-[11px] font-medium text-[#574e44] hover:border-[#8c2d19] hover:text-[#8c2d19] cursor-pointer"
            >
              {hq.label}
            </button>
          ))}
        </div>

        {/* 检索结果列表 */}
        <div className="max-h-[min(56dvh,420px)] overflow-y-auto divide-y divide-[#ebe3d5]">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center text-xs text-[#7c7163]">
              未找到与「{query}」匹配的古今地名、遗址或人物，换个简称试试。
            </div>
          ) : (
            results.map((hit) => {
              const badge = KIND_BADGE[hit.kind];
              const handlePrimaryClick = () => {
                (onChoose ?? onClose)();
                if (hit.kind === 'site' && hit.site) {
                  onSelectSite2D(hit.site);
                } else if ((hit.kind === 'township' || hit.kind === 'legacy') && hit.townshipId) {
                  onSelectTownship(hit.townshipId);
                } else if (hit.kind === 'bajing' && hit.bajing) {
                  onSelectBajing(hit.bajing);
                } else if (hit.kind === 'figure' && hit.figureId) {
                  onSelectFigure(hit.figureId);
                }
              };
              const landmark = hit.site && SITE_ID_TO_3D_LANDMARK[hit.site.id];
              const nearby = hit.site && ['relic_wenfeng','relic_dongxing','relic_xiguan','relic_silao'].includes(hit.site.id);
              return (
                <div
                  key={hit.key}
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 hover:bg-[#f4ede0]/70 transition-colors"
                >
                  <button
                    type="button"
                    onClick={handlePrimaryClick}
                    className="flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold shrink-0 ${badge.cls}`}>
                        {badge.label}
                      </span>
                      <span className="font-editorial text-sm font-semibold text-[#1f1b16] truncate">
                        {hit.title}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#7c7163] truncate">{hit.subtitle}</p>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handlePrimaryClick}
                      className="min-h-[44px] inline-flex items-center gap-1 rounded-md border border-[#cfc4b0] bg-[#fcfaf6] px-2.5 text-[11px] font-medium text-[#574e44] hover:border-[#8c2d19] hover:text-[#8c2d19] cursor-pointer whitespace-nowrap"
                    >
                      {hit.kind === 'bajing' ? (
                        <>
                          <Sparkles className="h-3 w-3" />
                          <span>赏景</span>
                        </>
                      ) : hit.kind === 'figure' ? (
                        <>
                          <BookOpen className="h-3 w-3" />
                          <span>详档</span>
                        </>
                      ) : hit.kind === 'township' || hit.kind === 'legacy' ? (
                        <>
                          <Compass className="h-3 w-3" />
                          <span>定位</span>
                        </>
                      ) : (
                        <>
                          <MapPin className="h-3 w-3" />
                          <span>2D</span>
                        </>
                      )}
                    </button>
                    {landmark && (
                      <button type="button" aria-label={`${hit.title} · ${nearby ? '看附近' : '看 1766 年场景'}`}
                        onClick={() => openExternalShipCity3D({ landmarkId: landmark })}
                        className="min-h-[44px] min-w-[44px] rounded-md bg-[#8c2d19] px-2 text-xs font-medium text-white cursor-pointer">
                        {nearby ? '3D 附近' : '3D'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#e6dfd2] bg-[#f4ede0]/60 px-3.5 py-2 text-[11px] text-[#7c7163]">
          <span>支持古今对照检索（老县招待所 / 紫藤花园 / 太平巷 / 撤并旧乡名）</span>
          <span className="hidden sm:inline font-mono">Ctrl + K</span>
        </div>
      </div>
    </div>
  );
};
