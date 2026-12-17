import React from 'react';
import type { HistoricalSite } from '../data/shuyangData';

export type MapGlyphKind =
  | 'gate'
  | 'capital'
  | 'ancient-capital'
  | 'yamen'
  | 'academy'
  | 'pagoda'
  | 'bridge'
  | 'altar'
  | 'temple'
  | 'mosque'
  | 'garden'
  | 'cultural'
  | 'market'
  | 'route'
  | 'water'
  | 'mountain'
  | 'subdistrict';

export interface GlyphVisualMeta {
  kind: MapGlyphKind;
  color: string;
  label: string;
}

const GLYPH_META: Record<MapGlyphKind, { color: string; label: string }> = {
  gate: { color: '#a8382b', label: '城门' },
  capital: { color: '#8c2d19', label: '县治' },
  'ancient-capital': { color: '#9c532d', label: '古城' },
  yamen: { color: '#b85d3b', label: '官署府第' },
  academy: { color: '#9c532d', label: '文庙书院' },
  pagoda: { color: '#6b4423', label: '古塔' },
  bridge: { color: '#2b5b6c', label: '桥梁' },
  altar: { color: '#9a5a2e', label: '祭坛' },
  temple: { color: '#8c2d19', label: '祠庙寺观' },
  mosque: { color: '#2e6b5e', label: '清真寺' },
  garden: { color: '#2d6a4f', label: '园林碑迹' },
  cultural: { color: '#1f5a3d', label: '人文故里' },
  market: { color: '#a64b37', label: '街市商贸' },
  route: { color: '#5c4b8a', label: '驿道战迹' },
  water: { color: '#2b5b6c', label: '水利古堰' },
  mountain: { color: '#4e6270', label: '山水界标' },
  subdistrict: { color: '#5a6670', label: '镇街' },
};

/** 按遗址语义精确映射 2D 舆图矢量符号种类 */
export function resolveSiteGlyphKind(site: HistoricalSite): MapGlyphKind {
  const { id, category, name } = site;

  if (category === 'gate') return 'gate';
  if (category === 'capital') return 'capital';
  if (category === 'ancient-capital') return 'ancient-capital';
  if (category === 'route-node') return 'route';
  if (category === 'subdistrict') return 'subdistrict';

  if (id === 'relic_wenfengta') return 'pagoda';
  if (id === 'relic_wenfeng' || id === 'relic_dongxing') return 'bridge';
  if (id === 'relic_qingzhensi') return 'mosque';
  if (id === 'relic_shejitan' || id === 'relic_shanchuantan' || id === 'relic_yilitan') return 'altar';
  if (
    id === 'relic_dachengdian' ||
    id === 'relic_zhaode' ||
    id === 'relic_kuixinglou'
  ) {
    return 'academy';
  }
  if (
    id === 'relic_xianshu' ||
    id === 'relic_lyufu' ||
    id === 'relic_chengjia' ||
    id === 'cult_hujiahuayuan' ||
    id === 'cult_yuanmei'
  ) {
    return 'yamen';
  }
  if (
    id === 'relic_chenghuangmiao' ||
    id === 'relic_ziyangguan' ||
    id === 'relic_qingyuan' ||
    id === 'relic_guandi' ||
    id === 'relic_bala' ||
    id === 'relic_longwangmiao' ||
    id === 'relic_chuwangmiao' ||
    id === 'relic_dongyuemiao' ||
    id === 'relic_taishanxinggong' ||
    id === 'relic_sanguanmiao'
  ) {
    return 'temple';
  }
  if (id === 'relic_chengbei' || id === 'relic_1987' || id === 'relic_xiguan') return 'garden';
  if (id === 'relic_silao') return 'market';
  if (id === 'cult_shenkuo' || id === 'lm_qianji_liuji') return 'water';
  if (category === 'landmark' || id === 'cult_hanshan') return 'mountain';
  if (category === 'cultural') return 'cultural';

  if (name.includes('桥')) return 'bridge';
  if (name.includes('塔')) return 'pagoda';
  if (name.includes('坛')) return 'altar';
  if (name.includes('庙') || name.includes('寺') || name.includes('观') || name.includes('行宫')) {
    return 'temple';
  }
  return 'garden';
}

export function getGlyphMeta(kind: MapGlyphKind): GlyphVisualMeta {
  return { kind, ...GLYPH_META[kind] };
}

function renderGlyphShape(kind: MapGlyphKind, ink: string, bg: string): React.ReactNode {
  switch (kind) {
    case 'gate':
      // 重檐城楼 + 城台 + 拱券门洞
      return (
        <>
          <path d="M5.5 9.5L12 5.2L18.5 9.5H5.5Z" fill={ink} />
          <path d="M4.2 11.4H19.8" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
          <rect x="6" y="11.4" width="12" height="7.4" rx="0.6" fill={ink} />
          <path d="M9.6 18.8V14.8C9.6 13.5 10.6 12.6 12 12.6C13.4 12.6 14.4 13.5 14.4 14.8V18.8Z" fill={bg} />
        </>
      );

    case 'capital':
    case 'ancient-capital':
      // 城墙垛口印章
      return (
        <>
          <path
            d="M5.5 9.5V6.8H8V8.4H10.7V6.8H13.3V8.4H16V6.8H18.5V9.5V17.8H5.5V9.5Z"
            fill={ink}
          />
          <rect x="8.6" y="11.4" width="6.8" height="4.2" rx="0.6" fill={bg} />
          <circle cx="12" cy="13.5" r="1.25" fill={ink} />
        </>
      );

    case 'yamen':
      // 官署/望族府第歇山门楼
      return (
        <>
          <path d="M4.5 10.2L12 5.6L19.5 10.2H4.5Z" fill={ink} />
          <path d="M6.8 10.2V17.6M17.2 10.2V17.6M5.2 17.6H18.8" stroke={ink} strokeWidth="1.6" strokeLinecap="round" />
          <rect x="9.8" y="12.2" width="4.4" height="5.4" fill={ink} />
          <line x1="12" y1="12.2" x2="12" y2="17.6" stroke={bg} strokeWidth="0.9" />
        </>
      );

    case 'academy':
      // 文庙/书院：飞檐牌坊 + 书卷
      return (
        <>
          <path d="M4.8 9.2Q12 5.5 19.2 9.2" stroke={ink} strokeWidth="1.9" fill="none" strokeLinecap="round" />
          <path d="M6.8 11.2H17.2" stroke={ink} strokeWidth="1.4" strokeLinecap="round" />
          <path d="M8.2 9.4V17.8M15.8 9.4V17.8M5.8 17.8H18.2" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
          <rect x="10.2" y="12.6" width="3.6" height="2.6" rx="0.4" fill={ink} />
        </>
      );

    case 'pagoda':
      // 七层密檐宝塔剪影
      return (
        <>
          <line x1="12" y1="4.2" x2="12" y2="6.6" stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
          <path d="M8.5 8.8L12 6.2L15.5 8.8H8.5Z" fill={ink} />
          <path d="M7.2 12.2L12 9.2L16.8 12.2H7.2Z" fill={ink} />
          <path d="M6 15.6L12 12.4L18 15.6H6Z" fill={ink} />
          <rect x="8.8" y="15.4" width="6.4" height="3.2" fill={ink} />
          <path d="M5.5 18.6H18.5" stroke={ink} strokeWidth="1.4" strokeLinecap="round" />
        </>
      );

    case 'bridge':
      // 单孔石拱桥 + 水纹
      return (
        <>
          <path d="M4.5 13.8Q12 8.2 19.5 13.8" stroke={ink} strokeWidth="1.9" fill="none" strokeLinecap="round" />
          <path d="M4.5 15.4H7.6C8.2 12.6 15.8 12.6 16.4 15.4H19.5" stroke={ink} strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M5.8 17.8Q8.9 16.6 12 17.8Q15.1 19 18.2 17.8" stroke={ink} strokeWidth="1.25" fill="none" strokeLinecap="round" />
        </>
      );

    case 'altar':
      // 明清官方露天祭坛：方形壝墙 + 四出陛方坛
      return (
        <>
          <rect x="5.5" y="5.5" width="13" height="13" rx="1" fill="none" stroke={ink} strokeWidth="1.4" />
          <rect x="8.8" y="8.8" width="6.4" height="6.4" fill={ink} />
          <path d="M12 4.4V7.2M12 16.8V19.6M4.4 12H7.2M16.8 12H19.6" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
        </>
      );

    case 'temple':
      // 祠庙道观佛寺：重檐翘角殿顶 + 宝顶
      return (
        <>
          <circle cx="12" cy="5.6" r="1.2" fill={ink} />
          <path d="M4.6 11Q12 6.2 19.4 11L17.4 12H6.6L4.6 11Z" fill={ink} />
          <rect x="7.4" y="12" width="9.2" height="5.8" fill={ink} />
          <rect x="10.4" y="13.8" width="3.2" height="4" rx="0.4" fill={bg} />
          <path d="M5.4 18.2H18.6" stroke={ink} strokeWidth="1.4" strokeLinecap="round" />
        </>
      );

    case 'mosque':
      // 清真寺：穹顶 + 顶部新月
      return (
        <>
          <path d="M12.6 5.2A1.7 1.7 0 1 0 12.6 8.2A1.25 1.25 0 1 1 12.6 5.2Z" fill={ink} />
          <path d="M6.8 13.4C6.8 9.8 10 8.5 12 8.5C14 8.5 17.2 9.8 17.2 13.4H6.8Z" fill={ink} />
          <rect x="6.5" y="13.4" width="11" height="4.8" fill={ink} />
          <path d="M10.4 18.2V15.4C10.4 14.5 11.1 14 12 14C12.9 14 13.6 14.5 13.6 15.4V18.2Z" fill={bg} />
        </>
      );

    case 'garden':
      // 园林亭榭 / 城垣古碑
      return (
        <>
          <path d="M5.2 10.6Q12 6 18.8 10.6H5.2Z" fill={ink} />
          <path d="M8 10.6V17.4M16 10.6V17.4M6 17.4H18" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M8 14.4H16" stroke={ink} strokeWidth="1.2" />
        </>
      );

    case 'market':
      // 街市招幌旗
      return (
        <>
          <path d="M6.5 5.8V18.5" stroke={ink} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M6.5 7H17.5" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
          <rect x="9.4" y="7.8" width="6.8" height="8.4" rx="0.8" fill={ink} />
          <circle cx="12.8" cy="12" r="2" fill={bg} />
        </>
      );

    case 'route':
      // 驿道/战事令旗
      return (
        <>
          <path d="M7.5 5.2V18.8" stroke={ink} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M7.5 6.2L17.8 9.2L7.5 13.2Z" fill={ink} />
          <circle cx="7.5" cy="18.2" r="1.4" fill={ink} />
        </>
      );

    case 'water':
      // 水利古堰波纹
      return (
        <>
          <path d="M5.2 9.5Q8.6 7.4 12 9.5Q15.4 11.6 18.8 9.5" stroke={ink} strokeWidth="1.7" fill="none" strokeLinecap="round" />
          <path d="M5.2 13.5Q8.6 11.4 12 13.5Q15.4 15.6 18.8 13.5" stroke={ink} strokeWidth="1.7" fill="none" strokeLinecap="round" />
          <path d="M6.8 17.2H17.2" stroke={ink} strokeWidth="1.4" strokeLinecap="round" />
        </>
      );

    case 'mountain':
      // 山水界标
      return (
        <>
          <path d="M4.2 17.4L9.8 7.8L13.4 13.6L15.6 10.2L19.8 17.4H4.2Z" fill={ink} />
        </>
      );

    case 'subdistrict':
      // 现代街道乡亭印记
      return (
        <>
          <rect x="6.2" y="6.2" width="11.6" height="11.6" rx="2.2" fill="none" stroke={ink} strokeWidth="1.7" />
          <circle cx="12" cy="12" r="2.8" fill={ink} />
        </>
      );

    case 'cultural':
    default:
      // 人文故里书卷/印记
      return (
        <>
          <path d="M6.5 7.2H17.5V16.8H6.5Z" fill={ink} rx="1" />
          <path d="M5.2 6.8V17.2M18.8 6.8V17.2" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
          <line x1="9.2" y1="10.2" x2="14.8" y2="10.2" stroke={bg} strokeWidth="1.2" strokeLinecap="round" />
          <line x1="9.2" y1="13.4" x2="13.6" y2="13.4" stroke={bg} strokeWidth="1.2" strokeLinecap="round" />
        </>
      );
  }
}

export interface MapMarkerGlyphProps {
  kind: MapGlyphKind;
  size?: number;
  selected?: boolean;
  hovered?: boolean;
  calibrating?: boolean;
  hasAnecdote?: boolean;
  /** 仅渲染紧凑图例徽章（不含动画脉冲） */
  legend?: boolean;
}

export const MapMarkerGlyph: React.FC<MapMarkerGlyphProps> = ({
  kind,
  size = 20,
  selected = false,
  hovered = false,
  calibrating = false,
  hasAnecdote = false,
  legend = false,
}) => {
  const { color } = GLYPH_META[kind];
  const active = selected || calibrating;
  const bg = active ? '#8c2d19' : '#fbf8f0';
  const ink = active ? '#fcfaf6' : color;
  const ring = active ? '#fcfaf6' : hasAnecdote ? '#b8863b' : color;
  const isDoubleRing = kind === 'capital' || active;

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 transition-transform duration-150 ${
        legend
          ? ''
          : calibrating
            ? 'scale-125'
            : selected
              ? 'scale-122'
              : hovered
                ? 'scale-115'
                : 'group-hover:scale-115'
      }`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="overflow-visible drop-shadow-[0_1.5px_2.5px_rgba(38,28,18,0.28)]"
      >
        {/* 宣纸白外护圈，保证在高德实景卫星图/矢量古图上都边缘清晰 */}
        <circle cx="12" cy="12" r="11.2" fill="#fcfaf6" fillOpacity={active ? 0.96 : 0.9} />
        <circle
          cx="12"
          cy="12"
          r="9.8"
          fill={bg}
          stroke={ring}
          strokeWidth={isDoubleRing ? 1.8 : 1.45}
        />
        {kind === 'capital' && !active && (
          <circle
            cx="12"
            cy="12"
            r="11.4"
            fill="none"
            stroke="#8c2d19"
            strokeWidth="0.9"
            strokeOpacity="0.65"
          />
        )}
        {renderGlyphShape(kind, ink, bg)}
      </svg>
    </span>
  );
};

/** 2D 舆图图形化标记速查图例项（用于左下「当前视图图例与考据说明」面板） */
export const MAP_GLYPH_LEGEND_ITEMS: Array<{ kind: MapGlyphKind; label: string }> = [
  { kind: 'gate', label: '四城门' },
  { kind: 'capital', label: '县治/古城' },
  { kind: 'yamen', label: '官署府第' },
  { kind: 'academy', label: '文庙书院' },
  { kind: 'temple', label: '祠庙坛观' },
  { kind: 'bridge', label: '桥塔园林' },
  { kind: 'market', label: '商市招幌' },
  { kind: 'cultural', label: '人文故里' },
];
