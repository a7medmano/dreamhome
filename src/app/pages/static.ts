import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { Api, Listing, photoSrcset } from '../core/api';

const P = 'mb-[12px] text-[15px] text-fg-2';
const PANEL_ITEM = "relative pl-[16px] text-[13px] leading-[1.5] text-[#d5d5de] before:absolute before:top-[7px] before:left-0 before:h-[5px] before:w-[5px] before:rounded-[50%] before:content-['']";
const LABEL = 'mb-[10px] text-[10.5px] font-extrabold tracking-[.16em] text-mut uppercase';

@Component({
  selector: 'app-about',
  imports: [RouterLink],
  template: `
  <div class="wrap page">
    <header class="mb-[28px] max-w-[70ch]">
      <p class="kicker mb-[12px] text-[15px] text-fg-2">About</p>
      <h1 class="h2 mt-[10px]">A property search built in Angular, on live map data</h1>
      <p class="lede mb-[12px] text-[15px] text-fg-2">DreamHome is a front end for browsing property listings: filters that combine, five sorts, pagination, a map view, a photo gallery per listing, saved listings and a three-way compare. It is built with Angular standalone components, signals, HttpClient and RxJS.</p>
    </header>

    <div class="grid gap-[32px] min-[1000px]:grid-cols-[1.6fr_.8fr] min-[1000px]:items-start">
      <section>
        <h2 class="h3">What is live and what is sample</h2>
        <p [class]="p">Being straight about this matters more than the demo looking busy, so here is the split.</p>

        <div class="my-[16px] mb-[8px] grid gap-[12px] min-[700px]:grid-cols-2">
          <div class="card p-[16px]">
            <p [class]="label + ' text-acc-2'">Live</p>
            <ul class="flex flex-col gap-[8px]">
              <li [class]="item + ' before:bg-acc'">Map tiles and pins — OpenStreetMap standard tiles via Leaflet</li>
              <li [class]="item + ' before:bg-acc'">Area search — Nominatim geocoding, filtered to a 30 km radius</li>
              <li [class]="item + ' before:bg-acc'">Address under each listing — Nominatim reverse geocoding</li>
              <li [class]="item + ' before:bg-acc'">Filtering, sorting, pagination, compare maths — computed in the browser from the loaded dataset</li>
            </ul>
          </div>
          <div class="card p-[16px]">
            <p [class]="label">Sample</p>
            <ul class="flex flex-col gap-[8px]">
              <li [class]="item + ' before:bg-[#6f6f7b]'">All 60 listings: titles, prices, sizes, years, amenities and descriptions</li>
              <li [class]="item + ' before:bg-[#6f6f7b]'">Listing contacts — desks, not real agents</li>
              <li [class]="item + ' before:bg-[#6f6f7b]'">Photos: illustrative only, from Wikimedia Commons, not the listed properties</li>
            </ul>
          </div>
        </div>

        <h2 class="h3 mt-[32px] mb-[12px]">Why the listings are not from a portal API</h2>
        <p [class]="p">The brief suggested Listingrail. Its free tier issues a key per account and its published portal list covers the US, UK and Gulf portals rather than Egypt, so coverage could not be confirmed without signing up. Rather than ship invented “real” listings behind a key, the app loads a labelled sample dataset of 60 listings whose coordinates sit in real Cairo, Giza, Alexandria, North Coast, Red Sea and South Sinai areas. Swapping in a live feed means replacing one JSON endpoint in <code class="rounded-[6px] border border-line bg-[#16206a] px-[6px] py-[1px] font-mono text-[12.5px] text-acc-2">core/api.ts</code>; the rest of the app already works off that interface.</p>

        <h2 class="h3 mt-[32px] mb-[12px]">Built with</h2>
        <ul class="chips mt-[4px]">
          <li class="chip">Angular 22, standalone</li>
          <li class="chip">Signals + computed</li>
          <li class="chip">HttpClient + RxJS</li>
          <li class="chip">NgRx Signal Store</li>
          <li class="chip">Angular prerendering (SSG)</li>
          <li class="chip">Responsive WebP images</li>
          <li class="chip">Leaflet 1.9</li>
          <li class="chip">OpenStreetMap / Nominatim</li>
          <li class="chip">localStorage for saved &amp; compare</li>
        </ul>

        <h2 class="h3 mt-[32px] mb-[12px]">Photo credits</h2>
        <p class="small mb-[12px] text-[15px] text-fg-2">Every photo is from Wikimedia Commons and used under the licence named. They illustrate a listing type, not a specific property.</p>
        <ul class="mt-[12px] grid gap-[1px] overflow-hidden rounded-[var(--r)] border border-line bg-line">
          @for(c of credits(); track c.file){
            <li class="grid grid-cols-[52px_1fr_auto] items-center gap-[12px] bg-card px-[12px] py-[10px]">
              <img class="h-[38px] w-[52px] rounded-[6px] object-cover" [src]="'img/' + c.file + '.jpg'" [srcset]="srcset('img/' + c.file + '.jpg')" sizes="140px" width="980" height="735" alt="" loading="lazy" decoding="async">
              <div>
                <p class="mb-0 text-[12.5px] leading-[1.35] font-semibold text-[#dfe6ff]">“{{ c.title }}”</p>
                <p class="small mb-[12px] text-[15px] text-fg-2">{{ c.artist }} · {{ c.license }}</p>
              </div>
              <a class="inline-flex items-center gap-[4px] text-[11.5px] font-bold whitespace-nowrap text-acc-2 hover:text-white" [href]="c.url" target="_blank" rel="noopener">Commons
                <svg class="h-[11px] w-[11px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M9 7h8v8"/></svg>
              </a>
            </li>
          }
        </ul>
      </section>

      <aside class="flex flex-col gap-[12px] min-[1000px]:sticky min-[1000px]:top-[88px]">
        <div class="card p-[16px]">
          <p [class]="label">In numbers</p>
          <dl class="flex flex-col gap-0">
            <div class="flex items-baseline justify-between border-b border-line py-[8px] last:border-0"><dt class="text-[12.5px] text-mut">Listings</dt><dd class="font-display text-[16px] font-extrabold text-white">60</dd></div>
            <div class="flex items-baseline justify-between border-b border-line py-[8px] last:border-0"><dt class="text-[12.5px] text-mut">Areas</dt><dd class="font-display text-[16px] font-extrabold text-white">20</dd></div>
            <div class="flex items-baseline justify-between border-b border-line py-[8px] last:border-0"><dt class="text-[12.5px] text-mut">Cities</dt><dd class="font-display text-[16px] font-extrabold text-white">6</dd></div>
            <div class="flex items-baseline justify-between border-b border-line py-[8px] last:border-0"><dt class="text-[12.5px] text-mut">Photos credited</dt><dd class="font-display text-[16px] font-extrabold text-white">{{ credits().length }}</dd></div>
            <div class="flex items-baseline justify-between border-b border-line py-[8px] last:border-0"><dt class="text-[12.5px] text-mut">One per listing</dt><dd class="font-display text-[16px] font-extrabold text-white">{{ inUse() }}</dd></div>
            <div class="flex items-baseline justify-between border-b border-line py-[8px] last:border-0"><dt class="text-[12.5px] text-mut">Compare slots</dt><dd class="font-display text-[16px] font-extrabold text-white">3</dd></div>
          </dl>
          <p class="small mt-[10px] text-[15px] text-fg-2">Counts of this dataset, not market figures.</p>
        </div>
        <div class="card flex flex-col gap-[10px] p-[18px]">
          <h2 class="h3">Start browsing</h2>
          <p class="small mb-[12px] text-[15px] text-fg-2">Filters, map and sort are all on the properties page.</p>
          <a routerLink="/properties" class="btn btn-primary btn-block mt-[2px]">Open properties</a>
        </div>
      </aside>
    </div>
  </div>`
})
export class About {
  protected readonly srcset = photoSrcset;
  protected readonly p = P;
  protected readonly label = LABEL;
  protected readonly item = PANEL_ITEM;
  private api = inject(Api);
  credits = toSignal(this.api.credits(), { initialValue: [] });
  private listings = toSignal(this.api.listings(), { initialValue: [] as Listing[] });
  inUse = computed(() => new Set((this.listings() ?? []).map(l => l.images[0])).size);
}

@Component({
  selector: 'app-notfound',
  imports: [RouterLink],
  template: `
  <div class="wrap max-w-[640px] pt-[64px] pb-[96px]">
    <p class="kicker">404</p>
    <h1 class="display mt-[14px]">That page<br>isn't here.</h1>
    <p class="lede">The link may be old or mistyped. Everything lives off the properties page.</p>
    <div class="mt-[24px] flex flex-wrap gap-[10px]">
      <a routerLink="/properties" class="btn btn-primary">Browse properties</a>
      <a routerLink="/" class="btn btn-ghost">Back home</a>
    </div>
  </div>`
})
export class NotFound {}
