import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { Api } from '../core/api';
import { Card } from './card';

@Component({
  selector: 'app-home',
  imports: [FormsModule, RouterLink, Card],
  template: `
  <section class="relative overflow-hidden border-b border-line [isolation:isolate]">
    <div class="absolute inset-0 z-[-1]" aria-hidden="true">
      <img class="h-full w-full object-cover [object-position:center_45%] [filter:saturate(.9)_contrast(1.03)_brightness(.9)]" src="img/p-290.jpg" srcset="img/p-290-480.webp 480w, img/p-290-980.webp 980w" sizes="100vw" width="980" height="735" alt="" fetchpriority="high" decoding="async">
      <span class="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,18,64,.35)_0%,rgba(11,18,64,.6)_42%,#0b1240_100%)]"></span>
      <span class="absolute top-[-30%] right-[-25%] h-[min(720px,120vw)] w-[min(720px,120vw)] rounded-[50%] bg-[rgba(245,166,35,.34)] blur-[110px]"></span>
      <span class="absolute inset-0 opacity-[.28] bg-[linear-gradient(rgba(255,255,255,.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.1)_1px,transparent_1px)] bg-[length:64px_64px] [mask-image:radial-gradient(ellipse_at_70%_30%,#000_5%,transparent_65%)] [-webkit-mask-image:radial-gradient(ellipse_at_70%_30%,#000_5%,transparent_65%)]"></span>
    </div>

    <div class="wrap relative pt-[56px] pb-[40px] min-[900px]:pt-[88px] min-[900px]:pb-[64px] min-[1100px]:pt-[104px] min-[1100px]:pb-[76px]">
      <p class="kicker">Cairo · Giza · Alexandria · North Coast</p>
      <h1 class="display mt-[16px] [text-shadow:0_10px_60px_rgba(0,0,0,.6)] min-[1100px]:max-w-[14ch]">Find a home<br>worth coming<br>back to.</h1>
      <p class="lede max-w-[52ch]">{{ total() || 60 }} sample listings across Egypt with live maps. Filter by budget, rooms and size, save what you like, and compare up to three side by side.</p>

      <form class="mt-[28px] grid gap-[12px] rounded-[var(--r-lg)] border border-line bg-[rgba(13,22,80,.86)] p-[16px] shadow-[0_24px_60px_rgba(0,0,0,.5)] backdrop-blur-[14px] min-[600px]:grid-cols-2 min-[600px]:gap-[14px] min-[900px]:grid-cols-[auto_1.1fr_1.1fr_1fr_auto] min-[900px]:items-end min-[900px]:p-[14px]" (ngSubmit)="go()" role="search" aria-label="Property search">
        <div class="col-span-full inline-flex gap-[2px] self-start rounded-[999px] border border-line bg-[#0d1650] p-[4px] min-[900px]:col-auto min-[900px]:h-[46px] min-[900px]:items-center min-[900px]:self-end" role="group" aria-label="Buy or rent">
          <button type="button" class="flex-1 cursor-pointer rounded-[999px] border-0 bg-transparent px-[16px] py-[9px] text-[13px] font-bold text-mut [transition:background_.2s,color_.2s] hover:text-white [&.on]:bg-[linear-gradient(135deg,#ffbf47,#f5a623)] [&.on]:text-[#16203c] [&.on]:shadow-[0_0_18px_rgba(245,166,35,.35)]" [class.on]="purpose==='sale'" (click)="setPurpose('sale')" [attr.aria-pressed]="purpose==='sale'">Buy</button>
          <button type="button" class="flex-1 cursor-pointer rounded-[999px] border-0 bg-transparent px-[16px] py-[9px] text-[13px] font-bold text-mut [transition:background_.2s,color_.2s] hover:text-white [&.on]:bg-[linear-gradient(135deg,#ffbf47,#f5a623)] [&.on]:text-[#16203c] [&.on]:shadow-[0_0_18px_rgba(245,166,35,.35)]" [class.on]="purpose==='rent'" (click)="setPurpose('rent')" [attr.aria-pressed]="purpose==='rent'">Rent</button>
          <button type="button" class="flex-1 cursor-pointer rounded-[999px] border-0 bg-transparent px-[16px] py-[9px] text-[13px] font-bold text-mut [transition:background_.2s,color_.2s] hover:text-white [&.on]:bg-[linear-gradient(135deg,#ffbf47,#f5a623)] [&.on]:text-[#16203c] [&.on]:shadow-[0_0_18px_rgba(245,166,35,.35)]" [class.on]="purpose===''" (click)="setPurpose('')" [attr.aria-pressed]="purpose===''">Any</button>
        </div>

        <label class="field">
          <span>City</span>
          <select name="city" [(ngModel)]="city">
            <option value="">All of Egypt</option>
            @for(c of cities(); track c){<option [value]="c">{{ c }}</option>}
          </select>
        </label>

        <label class="field">
          <span>Area</span>
          <input name="area" type="text" [(ngModel)]="area" placeholder="e.g. Maadi" autocomplete="off">
        </label>

        <label class="field">
          <span>Budget</span>
          <select name="range" [(ngModel)]="range">
            <option value="">{{ purpose ? 'Any price' : 'Pick buy or rent first' }}</option>
            @for(b of budgets(); track b.v){<option [value]="b.v">{{ b.t }}</option>}
          </select>
        </label>

        <button class="btn btn-primary col-span-full h-[46px] w-full min-[900px]:col-auto min-[900px]:w-auto min-[900px]:px-[26px]" type="submit">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/></svg>
          Search
        </button>
      </form>

      @if(areas().length){
        <div class="mt-[18px] flex flex-wrap items-center gap-[8px] text-[12.5px] text-mut">
          <span class="mr-[2px] text-[10.5px] font-bold tracking-[.1em] text-[#6f6f7b] uppercase">Busiest areas</span>
          @for(a of areas(); track a[0]){<a class="rounded-[999px] border border-line bg-[rgba(0,0,0,.4)] px-[11px] py-[5px] text-[#dfe6ff] [transition:border-color_.2s,color_.2s] hover:border-acc hover:text-white" [routerLink]="['/properties']" [queryParams]="{area:a[0]}">{{ a[0] }}</a>}
        </div>
      }
    </div>
  </section>

  <div class="wrap"><ul class="stats grid grid-cols-2 gap-[1px] overflow-hidden rounded-[var(--r)] border border-line bg-line -mt-px min-[600px]:grid-cols-4">
    @if(data()){
      <li class="flex flex-col gap-[3px] bg-bg px-[16px] py-[18px]"><b class="font-display text-[26px] leading-[1] font-extrabold tracking-[-.02em] text-white">{{ total() }}</b><span class="text-[10.5px] tracking-[.12em] text-mut uppercase">Listings in the dataset</span></li>
      <li class="flex flex-col gap-[3px] bg-bg px-[16px] py-[18px]"><b class="font-display text-[26px] leading-[1] font-extrabold tracking-[-.02em] text-white">{{ areaCount() }}</b><span class="text-[10.5px] tracking-[.12em] text-mut uppercase">Areas covered</span></li>
      <li class="flex flex-col gap-[3px] bg-bg px-[16px] py-[18px]"><b class="font-display text-[26px] leading-[1] font-extrabold tracking-[-.02em] text-white">{{ cities().length }}</b><span class="text-[10.5px] tracking-[.12em] text-mut uppercase">Cities</span></li>
      <li class="flex flex-col gap-[3px] bg-bg px-[16px] py-[18px]"><b class="font-display text-[26px] leading-[1] font-extrabold tracking-[-.02em] text-white">{{ photoCount() }}</b><span class="text-[10.5px] tracking-[.12em] text-mut uppercase">Photos in listings</span></li>
    } @else {
      @for(i of [1,2,3,4]; track i){<li class="flex flex-col gap-[3px] bg-bg px-[16px] py-[18px]"><span class="skel block h-[22px] w-[60%] rounded-[6px]"></span></li>}
    }
  </ul></div>

  <section class="section">
    <div class="wrap">
      <div class="section-head">
        <div>
          <p class="kicker">Newest builds</p>
          <h2 class="h2">Recently completed</h2>
        </div>
        <a routerLink="/properties" class="more">All properties
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13"/><path d="m13 6 6 6-6 6"/></svg>
        </a>
      </div>

      <div class="grid-cards four">
        @if(!data()){ @for(i of [1,2,3,4]; track i){<div class="skel h-[330px]"></div>} }
        @else { @for(p of featured(); track p.id){<app-card [p]="p"/>} }
      </div>
    </div>
  </section>

  <section class="section border-y border-line bg-bg-2">
    <div class="wrap">
      <div class="section-head">
        <div>
          <p class="kicker">Browse</p>
          <h2 class="h2">By city</h2>
        </div>
        <a routerLink="/properties" class="more">Open the map
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13"/><path d="m13 6 6 6-6 6"/></svg>
        </a>
      </div>

      <div class="grid grid-cols-2 gap-[12px] min-[600px]:grid-cols-3 min-[900px]:grid-cols-6">
        @if(!data()){ @for(i of [1,2,3,4,5,6]; track i){<div class="skel h-[96px]"></div>} }
        @else { @for(c of cityCounts(); track c[0]){
          <a class="group/city relative flex flex-col gap-[2px] rounded-[var(--r)] border border-line bg-card p-[16px] [transition:border-color_.25s,transform_.25s,background_.25s] hover:-translate-y-[3px] hover:border-[rgba(245,166,35,.6)] hover:bg-[#18236a]" [routerLink]="['/properties']" [queryParams]="{city:c[0]}">
            <b class="font-display text-[17px] font-extrabold tracking-[-.01em] text-white">{{ c[0] }}</b>
            <span class="text-[12px] text-mut">{{ c[1] }} {{ c[1] === 1 ? 'listing' : 'listings' }}</span>
            <i class="absolute top-[14px] right-[14px] text-acc opacity-[.55] [transition:opacity_.2s,transform_.25s] group-hover/city:translate-x-[2px] group-hover/city:-translate-y-[2px] group-hover/city:opacity-100" aria-hidden="true">
              <svg class="block h-[15px] w-[15px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M9 7h8v8"/></svg>
            </i>
          </a>
        } }
      </div>
      <p class="small note mt-[16px] text-mut">Counts are computed from the sample listings loaded on this page.</p>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="section-head">
        <div>
          <p class="kicker">For rent</p>
          <h2 class="h2">Rentals, ready to view</h2>
        </div>
        <a routerLink="/properties" [queryParams]="{purpose:'rent'}" class="more">All rentals
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13"/><path d="m13 6 6 6-6 6"/></svg>
        </a>
      </div>

      <div class="grid-cards four">
        @if(!data()){ @for(i of [1,2,3,4]; track i){<div class="skel h-[330px]"></div>} }
        @else { @for(p of rentals(); track p.id){<app-card [p]="p"/>} }
      </div>
    </div>
  </section>

  <section class="section border-y border-line bg-bg-2">
    <div class="wrap">
      <p class="kicker">How it works</p>
      <h2 class="h2">Three things this build actually does</h2>
      <div class="mt-[24px] grid gap-[14px] min-[600px]:grid-cols-2 min-[900px]:grid-cols-3 min-[900px]:gap-[20px]">
        <article class="card p-[22px] min-[900px]:p-[28px]">
          <span class="mb-[14px] grid h-[40px] w-[40px] place-items-center rounded-[12px] border border-[rgba(245,166,35,.45)] bg-[rgba(245,166,35,.12)] text-acc-2" aria-hidden="true"><svg class="h-[20px] w-[20px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 6h16M7 12h10M10 18h4"/><circle cx="9" cy="6" r="2" fill="#141c55"/><circle cx="15" cy="12" r="2" fill="#141c55"/><circle cx="12" cy="18" r="2" fill="#141c55"/></svg></span>
          <h3 class="h3 mb-[8px]">Filter on what matters</h3>
          <p class="text-[14px] text-mut">Price, size, bedrooms, bathrooms, type and furnished, plus an area search that geocodes through OpenStreetMap Nominatim and filters within 30 km.</p>
        </article>
        <article class="card p-[22px] min-[900px]:p-[28px]">
          <span class="mb-[14px] grid h-[40px] w-[40px] place-items-center rounded-[12px] border border-[rgba(245,166,35,.45)] bg-[rgba(245,166,35,.12)] text-acc-2" aria-hidden="true"><svg class="h-[20px] w-[20px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9 4 6 2 6-2v14l-6 2-6-2-6 2V6z"/><path d="M9 4v14M15 6v14"/></svg></span>
          <h3 class="h3 mb-[8px]">See it on the map</h3>
          <p class="text-[14px] text-mut">Every listing carries real coordinates. Map tiles and the address under each pin come live from OpenStreetMap and Nominatim, not from a mock.</p>
        </article>
        <article class="card p-[22px] min-[900px]:p-[28px]">
          <span class="mb-[14px] grid h-[40px] w-[40px] place-items-center rounded-[12px] border border-[rgba(245,166,35,.45)] bg-[rgba(245,166,35,.12)] text-acc-2" aria-hidden="true"><svg class="h-[20px] w-[20px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-7.5-9.6A4.4 4.4 0 0 1 12 8a4.4 4.4 0 0 1 7.5 2.9c0 5-7.5 9.6-7.5 9.6z"/></svg></span>
          <h3 class="h3 mb-[8px]">Keep a shortlist</h3>
          <p class="text-[14px] text-mut">Save listings and compare three side by side on price, price per m², size and rooms. Stored in your browser, so there is no account to create.</p>
        </article>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="flex flex-col items-start gap-[20px] rounded-[var(--r-xl)] border border-line bg-[#090e33] bg-[image:radial-gradient(circle_at_85%_0,rgba(245,166,35,.28),transparent_58%)] p-[26px] min-[900px]:flex-row min-[900px]:items-center min-[900px]:justify-between min-[900px]:gap-[32px] min-[900px]:p-[40px]">
        <div>
          <p class="kicker">Ready when you are</p>
          <h2 class="h2">Start with the full list</h2>
          <p class="lede">{{ total() || 60 }} listings, eight filters, a map view and a sort that does what it says.</p>
        </div>
        <a routerLink="/properties" class="btn btn-primary">Browse properties</a>
      </div>
      <p class="small note mt-[16px] text-mut">Listings, prices, sizes and descriptions are sample data written for this demo. Photos are illustrative and credited on the <a routerLink="/about" class="link">About page</a>.</p>
    </div>
  </section>`
})
export class Home {
  private router = inject(Router);
  data = toSignal(inject(Api).listings());

  purpose = 'sale';
  city = '';
  area = '';
  range = '';

  saleBudgets = [
    { v: '0-3000000', t: 'Up to EGP 3M' },
    { v: '3000000-6000000', t: 'EGP 3M – 6M' },
    { v: '6000000-12000000', t: 'EGP 6M – 12M' },
    { v: '12000000-', t: 'EGP 12M and up' },
  ];
  rentBudgets = [
    { v: '0-10000', t: 'Up to EGP 10k /mo' },
    { v: '10000-25000', t: 'EGP 10k – 25k /mo' },
    { v: '25000-50000', t: 'EGP 25k – 50k /mo' },
    { v: '50000-', t: 'EGP 50k+ /mo' },
  ];
  budgets = computed(() => (this.purpose === 'rent' ? this.rentBudgets : this.purpose === 'sale' ? this.saleBudgets : []));

  setPurpose(v: string) {
    this.purpose = v;
    if (this.range && !this.budgets().some(b => b.v === this.range)) this.range = '';
  }

  total = computed(() => this.data()?.length ?? 0);
  cities = computed(() => [...new Set((this.data() ?? []).map(x => x.city))].sort());
  areaCount = computed(() => new Set((this.data() ?? []).map(x => x.area)).size);
  photoCount = computed(() => new Set((this.data() ?? []).flatMap(x => x.images)).size);

  cityCounts = computed(() => {
    const m = new Map<string, number>();
    (this.data() ?? []).forEach(x => m.set(x.city, (m.get(x.city) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  });

  areas = computed(() => {
    const m = new Map<string, number>();
    (this.data() ?? []).forEach(x => m.set(x.area, (m.get(x.area) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  });

  featured = computed(() => (this.data() ?? []).filter(p => p.purpose === 'sale')
    .sort((a, b) => b.year - a.year || b.price - a.price).slice(0, 4));
  rentals = computed(() => (this.data() ?? []).filter(p => p.purpose === 'rent').slice(0, 4));

  go() {
    const [min, max] = this.range.split('-');
    this.router.navigate(['/properties'], {
      queryParams: {
        purpose: this.purpose || null,
        city: this.city || null,
        area: this.area.trim() || null,
        min: min || null,
        max: max || null,
      },
    });
  }
}
