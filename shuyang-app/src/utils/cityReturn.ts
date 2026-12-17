import type { AdminAreaMode, BaseMapStyle, BoatCityPeriodToggles, MapLayerMode, MapOverlayToggles } from '../data/shuyangData';

// Tab-local, one outstanding excursion. Never put a map centre or search terms in a link.
type Fragments = {
  panel: {
    activeTab: 'map' | 'debate' | 'gazetteer' | 'roots';
    layerMode: MapLayerMode; baseMap: BaseMapStyle; adminAreaMode: AdminAreaMode;
    showFourBounds: boolean; overlays: MapOverlayToggles; boatCityToggles: BoatCityPeriodToggles;
    eraIndex: number; selectedSiteId: string | null; selectedTownshipId: string | null;
    inspectorCollapsed: boolean; mobileSheetOpen: boolean; dockCollapsed: boolean;
    storylineId: string; storyActIndex: number; showHydrologyOnRealMap: boolean;
    quickSearchOpen: boolean;
  };
  view: { camera: { lng: number; lat: number; zoom: number }; bearing: number; swipePercent: number };
  query: string;
};
const storeKey = 'sy:excursion:1';
const fragments: Partial<Fragments> = {};
export function trackReturn<K extends keyof Fragments>(key: K, value: Fragments[K]) {
  fragments[key] = value;
  return () => { delete fragments[key]; };
}

export function returnAddress(): string {
  const url = new URL(location.href);
  url.searchParams.delete('focusSite');
  try {
    if (fragments.panel) {
      const token = Date.now().toString(36);
      sessionStorage.setItem(storeKey, JSON.stringify({ token, ...fragments }));
      url.searchParams.set('resumeCity', token);
    }
  } catch { /* Private browsing may disallow storage. Keep navigation available. */ }
  return url.href;
}

function restore(): Partial<Fragments> {
  if (typeof window === 'undefined') return {};
  const url = new URL(location.href);
  const token = url.searchParams.get('resumeCity');
  if (!token) return {};
  url.searchParams.delete('resumeCity');
  history.replaceState(history.state, '', url);
  try {
    const state = JSON.parse(sessionStorage.getItem(storeKey) || 'null');
    if (state?.token !== token) return {};
    sessionStorage.removeItem(storeKey);
    if (url.searchParams.has('focusSite') || Date.now() - parseInt(token, 36) > 86_400_000) return {};
    const p = state.panel;
    if (!p || !Number.isInteger(p.eraIndex) || p.eraIndex < 0 ||
        !['evolution','boatcity','prosperity','theater','songjiang','territory'].includes(p.layerMode) ||
        !['swipe','vector','realmap'].includes(p.baseMap) ||
        !['map','debate','gazetteer','roots'].includes(p.activeTab)) return {};
    const v = state.view;
    if (!v || ![v.camera?.lng,v.camera?.lat,v.camera?.zoom,v.bearing,v.swipePercent].every(Number.isFinite)) delete state.view;
    return state;
  } catch { return {}; }
}
export const cityReturn = restore();
