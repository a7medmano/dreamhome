import { Component, ElementRef, ViewChild, computed, effect, inject, signal, AfterViewInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, switchMap, of, Subscription } from 'rxjs';
import { Api, Place } from '../core/api';
import { Store, money } from '../core/store';
import { Card } from './card';
import { L, makeMap, pin } from '../core/map';

const km = (a: number, b: number, c: number, d: number) => {
  const r = Math.PI / 180, x = (d - b) * r * Math.cos(((a + c) / 2) * r), y = (c - a) * r;
  return 6371 * Math.sqrt(x * x + y * y);
};
const PAGE = 12;

@Component({
  selector: 'app-properties',
  imports: [FormsModule, Card],
  template: `
  <div class="wrap page">
    <header class="phead">
      <p class="kicker">Search</p>
      <h1 class="h2">Every listing, in one place</h1>
      <p class="lede">Eight filters, five sorts and a map. Everything runs on the sample dataset of {{ totalCount() }} listings; maps and area search are live OpenStreetMap.</p>
    </header>

    <button type="button" class="fbtn" (click)="open.set(!open())" [attr.aria-expanded]="open()" aria-controls="filters">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>
      Filters
      @if(activeCount()){<i class="badge">{{ activeCount() }}</i>}
      <span class="chev" [class.up]="open()" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg>
      </span>
    </button>

    <form class="filters card" id="filters" [class.closed]="!open()" (submit)="$event.preventDefault()">
      <div class="fgrid">
        <label class="field">
          <span>Purpose</span>
          <select [ngModel]="purpose()" (ngModelChange)="set(purpose, $event)" name="p">
            <option value="">Buy or rent</option><option value="sale">Buy</option><option value="rent">Rent</option>
          </select>
        </label>
        <label class="field">
          <span>Type</span>
          <select [ngModel]="type()" (ngModelChange)="set(type, $event)" name="t">
            <option value="">Any type</option>
            @for(t of types(); track t){<option [value]="t">{{ label(t) }}</option>}
          </select>
        </label>
        <label class="field wide">
          <span>City</span>
          <select [ngModel]="city()" (ngModelChange)="set(city, $event)" name="c">
            <option value="">All cities</option>
            @for(c of cities(); track c){<option [value]="c">{{ c }}</option>}
          </select>
        </label>
        <label class="field loc">
          <span>Area (OpenStreetMap)</span>
          <input [ngModel]="area()" (ngModelChange)="onArea($event)" name="a" placeholder="e.g. New Cairo" autocomplete="off"
                 [attr.aria-expanded]="sugg().length > 0" aria-autocomplete="list">
          @if(loadingArea()){<i class="hint"><span class="dot"></span> Searching OpenStreetMap…</i>}
          @if(sugg().length){
            <ul class="sugg" role="listbox">
              @for(s of sugg(); track s.display_name){<li><button type="button" (click)="pick(s)">{{ s.display_name }}</button></li>}
            </ul>
          }
        </label>
        <label class="field">
          <span>Min price (EGP)</span>
          <input type="number" [ngModel]="min()" (ngModelChange)="set(min, $event)" name="mn" min="0" placeholder="0">
        </label>
        <label class="field">
          <span>Max price (EGP)</span>
          <input type="number" [ngModel]="max()" (ngModelChange)="set(max, $event)" name="mx" min="0" placeholder="Any">
        </label>
        <label class="field">
          <span>Bedrooms</span>
          <select [ngModel]="beds()" (ngModelChange)="set(beds, $event)" name="b">
            <option [ngValue]="null">Any</option>
            @for(n of [1,2,3,4,5]; track n){<option [ngValue]="n">{{ n }}+</option>}
          </select>
        </label>
        <label class="field">
          <span>Bathrooms</span>
          <select [ngModel]="baths()" (ngModelChange)="set(baths, $event)" name="ba">
            <option [ngValue]="null">Any</option>
            @for(n of [1,2,3,4]; track n){<option [ngValue]="n">{{ n }}+</option>}
          </select>
        </label>
        <label class="field">
          <span>Min size (m²)</span>
          <input type="number" [ngModel]="size()" (ngModelChange)="set(size, $event)" name="s" min="0" placeholder="0">
        </label>
      </div>
      <div class="factions">
        <label class="check">
          <input type="checkbox" [ngModel]="furn()" (ngModelChange)="set(furn, $event)" name="f">
          <span>Furnished only</span>
        </label>
        <p class="fcount"><b>{{ shown().length }}</b> {{ shown().length === 1 ? 'match' : 'matches' }}</p>
        <button type="button" class="btn btn-quiet btn-sm" (click)="reset()" [disabled]="!activeCount()">Clear all filters</button>
      </div>
    </form>

    @if(activeChips().length){
      <div class="chips active">
        @for(c of activeChips(); track c.k){
          <span class="chip on">{{ c.t }}<button type="button" (click)="clear(c.k)" [attr.aria-label]="'Remove filter ' + c.t">×</button></span>
        }
      </div>
    }

    <div class="toolbar">
      <p class="count">
        @if(!data()){<span class="loading-note"><span class="dot"></span> Loading listings…</span>}
        @else {<b>{{ shown().length }}</b> of {{ totalCount() }} properties@if(shown().length){<span class="range"> · {{ from() + 1 }}–{{ to() }}</span>}}
      </p>

      <div class="tools">
        <div class="seg" role="group" aria-label="View">
          <button type="button" [class.on]="view()==='grid'" (click)="setView('grid')" [attr.aria-pressed]="view()==='grid'">Grid</button>
          <button type="button" [class.on]="view()==='split'" (click)="setView('split')" [attr.aria-pressed]="view()==='split'">Grid + map</button>
          <button type="button" [class.on]="view()==='map'" (click)="setView('map')" [attr.aria-pressed]="view()==='map'">Map</button>
        </div>
        <label class="sortsel">
          <span>Sort</span>
          <select [ngModel]="sort()" (ngModelChange)="set(sort, $event)" name="so" aria-label="Sort results">
            <option value="new">Newest build</option>
            <option value="pa">Price: low to high</option>
            <option value="pd">Price: high to low</option>
            <option value="sd">Size: large to small</option>
            <option value="bd">Most bedrooms</option>
          </select>
        </label>
      </div>
    </div>

    <div class="layout" [class.grid-only]="view()==='grid'" [class.map-only]="view()==='map'">
      <div class="list">
        <div class="grid-cards">
          @if(!data()){ @for(i of [1,2,3,4,5,6]; track i){<div class="skel cs"></div>} }
          @else {
            @for(p of pageItems(); track p.id){<app-card [p]="p"/>}
            @empty {
              <div class="empty">
                <span class="eico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/></svg></span>
                <h3 class="h3">No listings match those filters</h3>
                <p>Try widening the price range, or clear the area search.</p>
                <button type="button" class="btn btn-ghost btn-sm" (click)="reset()">Clear all filters</button>
              </div>
            }
          }
        </div>

        @if(pages() > 1){
          <nav class="pager" aria-label="Pagination">
            <button type="button" (click)="go(page() - 1)" [disabled]="page() === 1" aria-label="Previous page">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m14 6-6 6 6 6"/></svg>
            </button>
            @for(n of pageNums(); track n){
              <button type="button" [class.on]="n === page()" (click)="go(n)" [attr.aria-current]="n === page() ? 'page' : null">{{ n }}</button>
            }
            <button type="button" (click)="go(page() + 1)" [disabled]="page() === pages()" aria-label="Next page">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m10 6 6 6-6 6"/></svg>
            </button>
          </nav>
        }

        <p class="small muted note">Sample listings written for this demo; prices and descriptions are not real. Map tiles, pins and the area search are live OpenStreetMap data.</p>
      </div>

      <aside class="mapwrap" [class.hide]="view()==='grid'">
        <div class="maphead">
          <span>{{ shown().length }} on the map</span>
          @if(center()){<button type="button" (click)="clearArea()">Clear area</button>}
        </div>
        <div #map class="map"></div>
      </aside>
    </div>
  </div>`,
  styles: [`
  .phead{margin-bottom:22px}
  .phead h1{margin:10px 0 0}
  .phead .lede{font-size:15px;max-width:62ch}

  .fbtn{display:flex;align-items:center;gap:9px;width:100%;background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:13px 16px;font-weight:700;font-size:14px;cursor:pointer;color:#fff}
  .fbtn svg{width:17px;height:17px;color:var(--acc-2)}
  .fbtn .badge{font-style:normal;background:rgba(245,166,35,.22);border:1px solid rgba(245,166,35,.45);color:var(--acc-2);border-radius:999px;font-size:11px;font-weight:800;padding:1px 7px}
  .fbtn .chev{margin-left:auto;color:var(--mut);transition:transform .25s}
  .fbtn .chev svg{width:16px;height:16px;color:var(--mut)}
  .fbtn .chev.up{transform:rotate(180deg)}

  .filters{padding:16px;margin-top:10px}
  .filters.closed{display:none}
  .fgrid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  .fgrid .loc,.fgrid .wide{grid-column:1/-1}
  .check{display:flex;align-items:center;gap:9px;font-size:13.5px;color:#dfe6ff;cursor:pointer;margin-right:auto}
  .factions{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:14px;padding-top:14px;border-top:1px solid var(--line)}
  .fcount{font-size:13px;color:var(--mut)}
  .fcount b{color:#fff}

  .sugg{position:absolute;top:calc(100% + 6px);left:0;right:0;z-index:60;background:#16203c;border:1px solid var(--line);border-radius:var(--r-sm);box-shadow:0 20px 40px rgba(0,0,0,.6);max-height:240px;overflow:auto}
  .sugg li + li{border-top:1px solid var(--line)}
  .sugg button{display:block;width:100%;text-align:left;background:none;border:0;padding:11px 13px;font-size:13px;color:#dfe6ff;cursor:pointer;line-height:1.4}
  .sugg button:hover{background:rgba(245,166,35,.16);color:#fff}
  .hint{display:flex;align-items:center;gap:7px;font-size:11.5px;color:var(--mut);margin-top:5px;font-style:normal}

  .active{margin-top:12px}
  .active .chip{background:rgba(245,166,35,.14)}

  .toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:12px;justify-content:space-between;margin:18px 0 14px;padding-bottom:14px;border-bottom:1px solid var(--line)}
  .count{font-size:13.5px;color:var(--mut)}
  .count b{color:#fff}
  .range{color:#6f6f7b}
  .tools{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  .seg{display:inline-flex;background:#0d1650;border:1px solid var(--line);border-radius:var(--pill);padding:3px}
  .seg button{border:0;background:none;color:var(--mut);font-size:12.5px;font-weight:700;padding:8px 12px;border-radius:var(--pill);cursor:pointer;transition:background .2s,color .2s;white-space:nowrap}
  .seg button:hover{color:#fff}
  .seg button.on{background:linear-gradient(135deg,#ffbf47,#f5a623);color:#16203c}
  .sortsel{display:inline-flex;align-items:center;gap:8px;font-size:12px;color:var(--mut);font-weight:700;letter-spacing:.1em;text-transform:uppercase}
  .sortsel select{width:auto;min-width:170px;padding:9px 34px 9px 12px;font-size:13px;text-transform:none;letter-spacing:0;font-weight:600}

  .layout{display:grid;gap:22px;align-items:start}
  .cs{height:320px}
  .mapwrap{display:none}
  .mapwrap.hide{display:none}
  .layout.map-only .list{display:none}
  .layout.map-only .mapwrap{display:block}
  .layout.map-only .map{height:calc(100vh - 240px);min-height:420px}
  .maphead{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--mut);padding:0 2px 8px}
  .maphead button{background:none;border:0;color:var(--acc-2);font-size:12px;font-weight:700;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
  .map{height:340px;border-radius:var(--r);border:1px solid var(--line);z-index:0;background:#141c55}

  .empty{grid-column:1/-1;display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;padding:48px 20px;border:1px dashed var(--line);border-radius:var(--r-lg)}
  .empty p{color:var(--mut);font-size:14px;max-width:34ch}
  .eico{display:grid;place-items:center;width:46px;height:46px;border-radius:50%;border:1px solid var(--line);color:var(--acc-2);background:rgba(245,166,35,.1)}
  .eico svg{width:22px;height:22px}

  .pager{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:24px}
  .pager button{min-width:40px;height:40px;padding:0 10px;display:grid;place-items:center;background:var(--card);border:1px solid var(--line);border-radius:10px;color:#dfe6ff;font-weight:700;font-size:13.5px;cursor:pointer;transition:border-color .2s,background .2s}
  .pager button:hover:not(:disabled){border-color:var(--acc);background:#1b2a6b}
  .pager button.on{background:linear-gradient(135deg,#ffbf47,#f5a623);border-color:var(--acc);color:#16203c}
  .pager button:disabled{opacity:.35;cursor:not-allowed}
  .pager svg{width:16px;height:16px}
  .note{margin-top:20px}

  @media(min-width:600px){.fgrid{grid-template-columns:repeat(3,1fr)}}
  @media(min-width:900px){
    .fbtn{display:none}
    .filters.closed{display:block}
    .filters{padding:18px;margin-top:0}
    .fgrid{grid-template-columns:repeat(4,1fr);gap:14px}
    .fgrid .loc{grid-column:span 2}
    .fgrid .wide{grid-column:auto}
    .mapwrap{display:block;position:sticky;top:88px}
    .layout.grid-only{grid-template-columns:1fr}
    .layout{grid-template-columns:1.15fr .85fr}
    .layout.map-only{grid-template-columns:1fr}
    .map{height:min(72vh,720px)}
    .phead .lede{font-size:16px}
  }
  @media(min-width:900px){.layout:not(.grid-only) .grid-cards{grid-template-columns:repeat(2,1fr)}}
  @media(min-width:1200px){.fgrid{grid-template-columns:repeat(5,1fr)}.check{grid-column:auto}}`]
})
export class Properties implements AfterViewInit, OnDestroy {
  private api = inject(Api);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  s = inject(Store);

  data = toSignal(this.api.listings());
  totalCount = computed(() => this.data()?.length ?? 0);
  types = computed(() => [...new Set((this.data() ?? []).map(x => x.type))].sort());

  private q = this.route.snapshot.queryParamMap;
  purpose = signal(this.q.get('purpose') || '');
  type = signal('');
  city = signal(this.q.get('city') || '');
  area = signal(this.q.get('area') || '');
  min = signal<number | null>(this.q.get('min') ? +this.q.get('min')! : null);
  max = signal<number | null>(this.q.get('max') ? +this.q.get('max')! : null);
  beds = signal<number | null>(null);
  baths = signal<number | null>(null);
  size = signal<number | null>(null);
  furn = signal(false);
  sort = signal('new');
  page = signal(1);
  view = signal<'grid' | 'split' | 'map'>(typeof window !== 'undefined' && window.innerWidth >= 1000 ? 'split' : 'grid');
  open = signal(typeof window !== 'undefined' ? window.innerWidth >= 900 : false);
  center = signal<{ lat: number; lng: number } | null>(null);
  sugg = signal<Place[]>([]);
  loadingArea = signal(false);
  private typed = new Subject<string>();
  private sub?: Subscription;

  cities = computed(() => [...new Set((this.data() ?? []).map(x => x.city))].sort());
  label = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

  shown = computed(() => {
    const d = this.data() ?? [];
    const a = this.area().trim().toLowerCase();
    const c = this.center();
    const r = d.filter(p =>
      (!this.purpose() || p.purpose === this.purpose()) &&
      (!this.type() || p.type === this.type()) &&
      (!this.city() || p.city === this.city()) &&
      (this.min() == null || p.price >= this.min()!) &&
      (this.max() == null || p.price <= this.max()!) &&
      (this.beds() == null || p.beds >= this.beds()!) &&
      (this.baths() == null || p.baths >= this.baths()!) &&
      (this.size() == null || p.size >= this.size()!) &&
      (!this.furn() || p.furnished) &&
      (c ? km(c.lat, c.lng, p.lat, p.lng) <= 30 : (!a || (p.area + ' ' + p.title + ' ' + p.city).toLowerCase().includes(a))));
    const s = this.sort();
    const grp = (x: any, y: any) => (x.purpose === y.purpose ? 0 : x.purpose === 'sale' ? -1 : 1);
    return [...r].sort((x, y) =>
      s === 'pa' ? (grp(x, y) || x.price - y.price) :
      s === 'pd' ? (grp(x, y) || y.price - x.price) :
      s === 'sd' ? y.size - x.size :
      s === 'bd' ? y.beds - x.beds :
      y.year - x.year);
  });

  pages = computed(() => Math.max(1, Math.ceil(this.shown().length / PAGE)));
  from = computed(() => (this.page() - 1) * PAGE);
  to = computed(() => Math.min(this.shown().length, this.from() + PAGE));
  pageItems = computed(() => this.shown().slice(this.from(), this.to()));
  pageNums = computed(() => Array.from({ length: this.pages() }, (_, i) => i + 1));

  activeCount = computed(() =>
    [this.purpose(), this.type(), this.city(), this.area(), this.min(), this.max(), this.beds(), this.baths(), this.size()]
      .filter(v => v !== '' && v !== null).length + (this.furn() ? 1 : 0));

  activeChips = computed(() => {
    const out: { k: string; t: string }[] = [];
    if (this.purpose()) out.push({ k: 'purpose', t: this.purpose() === 'sale' ? 'Buy' : 'Rent' });
    if (this.type()) out.push({ k: 'type', t: this.label(this.type()) });
    if (this.city()) out.push({ k: 'city', t: this.city() });
    if (this.area()) out.push({ k: 'area', t: 'Area: ' + this.area() });
    if (this.min() != null) out.push({ k: 'min', t: 'From ' + money(this.min()!) });
    if (this.max() != null) out.push({ k: 'max', t: 'Up to ' + money(this.max()!) });
    if (this.beds() != null) out.push({ k: 'beds', t: this.beds() + '+ beds' });
    if (this.baths() != null) out.push({ k: 'baths', t: this.baths() + '+ baths' });
    if (this.size() != null) out.push({ k: 'size', t: this.size() + '+ m²' });
    if (this.furn()) out.push({ k: 'furn', t: 'Furnished' });
    return out;
  });

  @ViewChild('map') mapEl!: ElementRef<HTMLElement>;
  private map?: L.Map;
  private layer = L.layerGroup();
  private markers = new Map<number, L.Marker | L.CircleMarker>();

  constructor() {
    this.sub = this.typed.pipe(debounceTime(500), distinctUntilChanged(),
      switchMap(v => {
        if (v.trim().length < 3) { this.loadingArea.set(false); return of([]); }
        this.loadingArea.set(true);
        return this.api.search(v);
      })).subscribe(r => { this.loadingArea.set(false); this.sugg.set(r); });

    effect(() => {
      const list = this.shown();
      if (!this.map) return;
      this.layer.clearLayers();
      this.markers.clear();
      list.forEach(p => {
        const mk = pin(this.map!, p.lat, p.lng);
        mk.bindPopup(
          `<div class="dpop"><b>${this.esc(p.title)}</b><span>${money(p.price)}${p.purpose === 'rent' ? ' /mo' : ''}</span>` +
          `<em>${this.esc(p.area)}, ${this.esc(p.city)}</em>` +
          `<a href="#/properties/${p.id}">View listing →</a></div>`, { closeButton: false });
        mk.addTo(this.layer);
        this.markers.set(p.id, mk);
      });
      if (list.length && !this.center()) {
        const b = L.latLngBounds(list.map(p => [p.lat, p.lng] as [number, number]));
        this.map.fitBounds(b.pad(0.18), { maxZoom: 12 });
      }
    });
  }

  ngAfterViewInit() {
    this.map = makeMap(this.mapEl.nativeElement, [30.0444, 31.2357], 8);
    this.layer.addTo(this.map);
    if (this.center()) this.map.setView([this.center()!.lat, this.center()!.lng], 11);
  }

  ngOnDestroy() { this.sub?.unsubscribe(); this.map?.remove(); }

  private esc(s: string) { return s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!)); }

  set(sig: { set: (v: any) => void }, v: any) { sig.set(v); this.page.set(1); this.syncUrl(); }
  setView(v: 'grid' | 'split' | 'map') { this.view.set(v); setTimeout(() => this.map?.invalidateSize(), 60); }
  go(n: number) {
    this.page.set(Math.min(this.pages(), Math.max(1, n)));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  onArea(v: string) {
    this.area.set(v); this.center.set(null); this.page.set(1); this.typed.next(v);
    if (this.map && this.markers.size) {
      const b = L.latLngBounds(this.shown().map(p => [p.lat, p.lng] as [number, number]));
      if (this.shown().length) this.map.fitBounds(b.pad(0.18), { maxZoom: 12 });
    }
  }
  pick(s: Place) {
    this.center.set({ lat: +s.lat, lng: +s.lon });
    this.area.set(s.display_name.split(',')[0]);
    this.sugg.set([]); this.page.set(1);
    this.map?.flyTo([+s.lat, +s.lon], 11);
  }
  clearArea() { this.area.set(''); this.center.set(null); this.page.set(1); this.sugg.set([]); }

  clear(k: string) {
    const map: Record<string, any> = { purpose: this.purpose, type: this.type, city: this.city, min: this.min, max: this.max, beds: this.beds, baths: this.baths, size: this.size, furn: this.furn };
    if (k === 'area') { this.clearArea(); return; }
    map[k].set(k === 'furn' ? false : (k === 'min' || k === 'max' || k === 'beds' || k === 'baths' || k === 'size' ? null : ''));
    this.page.set(1);
  }

  reset() {
    this.purpose.set(''); this.type.set(''); this.city.set(''); this.clearArea();
    this.min.set(null); this.max.set(null); this.beds.set(null); this.baths.set(null); this.size.set(null); this.furn.set(false);
    this.page.set(1);
    this.router.navigate(['/properties'], { replaceUrl: true });
  }

  private syncUrl() {
    this.router.navigate(['/properties'], {
      replaceUrl: true,
      queryParams: { purpose: this.purpose() || null, city: this.city() || null, area: this.area() || null },
    });
  }
}
