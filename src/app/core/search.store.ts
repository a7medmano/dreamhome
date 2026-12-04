import { computed, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, of, switchMap } from 'rxjs';
import { patchState, signalStore, withComputed, withMethods, withProps, withState } from '@ngrx/signals';
import { Api, Listing } from './api';
import { AlgoliaSearch } from './algolia';

export type SortKey = 'new' | 'pa' | 'pd' | 'sd' | 'bd';
export type View = 'grid' | 'split' | 'map';
export const PAGE_SIZE = 12;
export const RADIUS_KM = 30;

export interface Filters {
  q: string;
  purpose: '' | 'sale' | 'rent';
  type: string;
  city: string;
  area: string;
  min: number | null;
  max: number | null;
  beds: number | null;
  baths: number | null;
  size: number | null;
  year: number | null;
  furn: boolean;
  amenities: string[];
}
export interface SearchState extends Filters {
  center: { lat: number; lng: number } | null;
  sort: SortKey;
  page: number;
  view: View;
}

export const emptyFilters: Filters = {
  q: '', purpose: '', type: '', city: '', area: '', min: null, max: null, beds: null, baths: null,
  size: null, year: null, furn: false, amenities: [],
};

export const distanceKm = (a: number, b: number, c: number, d: number) => {
  const r = Math.PI / 180, x = (d - b) * r * Math.cos(((a + c) / 2) * r), y = (c - a) * r;
  return 6371 * Math.sqrt(x * x + y * y);
};

/** Pure filter + sort, exported so it can be unit tested without Angular. */
export function applyFilters(data: Listing[], f: Filters, center: SearchState['center'], sort: SortKey): Listing[] {
  const a = f.area.trim().toLowerCase();
  const q = f.q.trim().toLowerCase();
  const words = q ? q.split(/\s+/) : [];
  const r = data.filter(p => {
    if (f.purpose && p.purpose !== f.purpose) return false;
    if (f.type && p.type !== f.type) return false;
    if (f.city && p.city !== f.city) return false;
    if (f.min != null && p.price < f.min) return false;
    if (f.max != null && p.price > f.max) return false;
    if (f.beds != null && p.beds < f.beds) return false;
    if (f.baths != null && p.baths < f.baths) return false;
    if (f.size != null && p.size < f.size) return false;
    if (f.year != null && p.year < f.year) return false;
    if (f.furn && !p.furnished) return false;
    if (f.amenities.length && !f.amenities.every(x => p.amenities.includes(x))) return false;
    if (words.length) {
      const hay = (p.title + ' ' + p.area + ' ' + p.city + ' ' + p.type + ' ' + p.amenities.join(' ')).toLowerCase();
      if (!words.every(w => hay.includes(w))) return false;
    }
    if (center) return distanceKm(center.lat, center.lng, p.lat, p.lng) <= RADIUS_KM;
    return !a || (p.area + ' ' + p.title + ' ' + p.city).toLowerCase().includes(a);
  });
  const grp = (x: Listing, y: Listing) => (x.purpose === y.purpose ? 0 : x.purpose === 'sale' ? -1 : 1);
  return [...r].sort((x, y) =>
    sort === 'pa' ? (grp(x, y) || x.price - y.price) :
    sort === 'pd' ? (grp(x, y) || y.price - x.price) :
    sort === 'sd' ? y.size - x.size :
    sort === 'bd' ? y.beds - x.beds :
    y.year - x.year);
}

const initial: SearchState = {
  ...emptyFilters,
  center: null,
  sort: 'new',
  page: 1,
  view: 'grid',
};

export const SearchStore = signalStore(
  { providedIn: 'root' },
  withState<SearchState>(initial),
  withProps(() => ({ data: toSignal(inject(Api).listings()) })),
  withProps((s) => {
    const algolia = inject(AlgoliaSearch);
    /** Ids Algolia returned for the current keyword, or null (not configured, empty keyword, or request failed). */
    const hit = toSignal(
      toObservable(s.q).pipe(
        debounceTime(150),
        distinctUntilChanged(),
        switchMap(q => (q.trim() ? algolia.ids(q) : of(null))),
      ),
      { initialValue: null as number[] | null },
    );
    return { algoliaOn: algolia.enabled, algoliaIds: hit };
  }),
  withComputed(s => {
    const filters = computed<Filters>(() => ({
      q: s.q(), purpose: s.purpose(), type: s.type(), city: s.city(), area: s.area(), min: s.min(), max: s.max(),
      beds: s.beds(), baths: s.baths(), size: s.size(), year: s.year(), furn: s.furn(), amenities: s.amenities(),
    }));
    const shown = computed(() => {
      const f = filters(), ids = s.algoliaIds();
      if (s.algoliaOn && f.q.trim() && ids) {
        // Algolia handled the keyword; the other filters and the sort still run locally.
        const set = new Set(ids);
        return applyFilters((s.data() ?? []).filter(p => set.has(p.id)), { ...f, q: '' }, s.center(), s.sort());
      }
      return applyFilters(s.data() ?? [], f, s.center(), s.sort());
    });
    const pages = computed(() => Math.max(1, Math.ceil(shown().length / PAGE_SIZE)));
    const from = computed(() => (s.page() - 1) * PAGE_SIZE);
    const to = computed(() => Math.min(shown().length, from() + PAGE_SIZE));
    return {
      filters,
      shown,
      pages,
      from,
      to,
      pageItems: computed(() => shown().slice(from(), to())),
      total: computed(() => s.data()?.length ?? 0),
      types: computed(() => [...new Set((s.data() ?? []).map(x => x.type))].sort()),
      cities: computed(() => [...new Set((s.data() ?? []).map(x => x.city))].sort()),
      amenityOptions: computed(() => [...new Set((s.data() ?? []).flatMap(x => x.amenities))].sort()),
      years: computed(() => {
        const ys = (s.data() ?? []).map(x => x.year);
        if (!ys.length) return [] as number[];
        const lo = Math.floor(Math.min(...ys) / 5) * 5, hi = Math.max(...ys);
        const out: number[] = [];
        for (let y = lo; y <= hi; y += 5) out.push(y);
        return out;
      }),
      activeCount: computed(() => {
        const f = filters();
        return [f.q.trim(), f.purpose, f.type, f.city, f.area, f.min, f.max, f.beds, f.baths, f.size, f.year]
          .filter(v => v !== '' && v !== null).length + (f.furn ? 1 : 0) + f.amenities.length;
      }),
    };
  }),
  withMethods(s => ({
    /** Change one filter and go back to page 1. */
    setFilter<K extends keyof Filters>(key: K, value: Filters[K]) {
      patchState(s, { [key]: value, page: 1 } as Partial<SearchState>);
    },
    toggleAmenity(name: string) {
      const cur = s.amenities();
      patchState(s, { amenities: cur.includes(name) ? cur.filter(x => x !== name) : [...cur, name], page: 1 });
    },
    setCenter(center: SearchState['center'], area?: string) {
      patchState(s, { center, ...(area !== undefined ? { area } : {}), page: 1 });
    },
    setSort(sort: SortKey) { patchState(s, { sort, page: 1 }); },
    setView(view: View) { patchState(s, { view }); },
    setPage(n: number) { patchState(s, { page: Math.min(s.pages(), Math.max(1, n)) }); },
    reset() { patchState(s, { ...emptyFilters, amenities: [], center: null, page: 1 }); },
    clearOne(k: string) {
      if (k === 'area') patchState(s, { area: '', center: null, page: 1 });
      else if (k === 'furn') patchState(s, { furn: false, page: 1 });
      else if (k === 'q') patchState(s, { q: '', page: 1 });
      else if (k.startsWith('am:')) patchState(s, { amenities: s.amenities().filter(x => x !== k.slice(3)), page: 1 });
      else {
        const nullable = ['min', 'max', 'beds', 'baths', 'size', 'year'];
        patchState(s, { [k]: nullable.includes(k) ? null : '', page: 1 } as Partial<SearchState>);
      }
    },
    /** Read filters from URL query params (shareable links). Missing keys are reset. */
    fromQuery(p: { get(k: string): string | null; getAll(k: string): string[] }) {
      const num = (k: string) => { const v = p.get(k); return v !== null && v !== '' && !isNaN(+v) ? +v : null; };
      const sorts: SortKey[] = ['new', 'pa', 'pd', 'sd', 'bd'];
      const so = p.get('sort') as SortKey;
      const pu = p.get('purpose');
      patchState(s, {
        q: p.get('q') ?? '',
        purpose: pu === 'sale' || pu === 'rent' ? pu : '',
        type: p.get('type') ?? '',
        city: p.get('city') ?? '',
        area: p.get('area') ?? '',
        min: num('min'), max: num('max'), beds: num('beds'), baths: num('baths'), size: num('size'), year: num('year'),
        furn: p.get('furn') === '1',
        amenities: p.getAll('am'),
        sort: sorts.includes(so) ? so : 'new',
        page: Math.max(1, num('page') ?? 1),
      });
    },
    /** Filters as URL query params. Empty values are dropped. */
    toQuery(): Record<string, string | string[] | null> {
      return {
        q: s.q().trim() || null, purpose: s.purpose() || null, type: s.type() || null, city: s.city() || null,
        area: s.area() || null, min: s.min() == null ? null : String(s.min()), max: s.max() == null ? null : String(s.max()),
        beds: s.beds() == null ? null : String(s.beds()), baths: s.baths() == null ? null : String(s.baths()),
        size: s.size() == null ? null : String(s.size()), year: s.year() == null ? null : String(s.year()),
        furn: s.furn() ? '1' : null, am: s.amenities().length ? s.amenities() : null,
        sort: s.sort() === 'new' ? null : s.sort(), page: s.page() > 1 ? String(s.page()) : null,
      };
    },
  })),
);
