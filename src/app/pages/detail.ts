import { Component, HostListener, ElementRef, ViewChild, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { combineLatest, map, switchMap } from 'rxjs';
import { Api, photoSrcset } from '../core/api';
import { Store, money } from '../core/store';
import { loadLeaflet, makeMap, pin } from '../core/map';
import { Card } from './card';

const THUMB = 'flex-none cursor-pointer overflow-hidden rounded-[10px] border border-line bg-transparent p-0 opacity-[.55] [transition:opacity_.2s,border-color_.2s] hover:opacity-90 [&.on]:border-acc [&.on]:opacity-100';

@Component({
  selector: 'app-detail',
  imports: [RouterLink, FormsModule, Card],
  template: `
  <div class="wrap page">
    <a routerLink="/properties" class="mb-[16px] inline-flex items-center gap-[7px] text-[13px] font-bold text-mut hover:text-white">
      <svg class="h-[15px] w-[15px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H6"/><path d="m11 6-6 6 6 6"/></svg>
      All properties
    </a>

    @if(!res()){
      <div class="skel mt-[18px] mb-[14px] h-[340px]"></div>
      <div class="skel h-[26px] w-[55%]"></div>
    } @else if(!p()) {
      <div class="flex flex-col items-start gap-[16px] py-[40px]">
        <h1 class="h2">Listing not found</h1>
        <p class="lede">That property id is not in the dataset. It may have been a mistyped link.</p>
        <a routerLink="/properties" class="btn btn-primary">Browse all properties</a>
      </div>
    } @else {
      <header class="flex flex-col gap-[14px] min-[700px]:flex-row min-[700px]:items-end min-[700px]:justify-between min-[700px]:gap-[24px]">
        <div>
          <span class="mb-[10px] inline-block rounded-[999px] border border-[rgba(245,166,35,.45)] bg-[rgba(245,166,35,.12)] px-[10px] py-[5px] text-[10.5px] font-extrabold tracking-[.14em] text-acc-2 uppercase">{{ p()!.purpose === 'rent' ? 'For rent' : 'For sale' }} · {{ p()!.type }}</span>
          <h1 class="h2">{{ p()!.title }}</h1>
          <p class="mt-[8px] flex items-center gap-[6px] text-[13.5px] text-mut">
            <svg class="h-[14px] w-[14px] text-acc" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>
            {{ p()!.area }}, {{ p()!.city }}
          </p>
        </div>
        <div class="flex flex-wrap gap-[8px]">
          <button type="button" class="btn btn-quiet btn-sm" (click)="s.toggleFav(p()!.id)" [attr.aria-pressed]="s.isFav(p()!.id)">
            <svg viewBox="0 0 24 24" [attr.fill]="s.isFav(p()!.id) ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-7.5-9.6A4.4 4.4 0 0 1 12 8a4.4 4.4 0 0 1 7.5 2.9c0 5-7.5 9.6-7.5 9.6z"/></svg>
            {{ s.isFav(p()!.id) ? 'Saved' : 'Save' }}
          </button>
          <button type="button" class="btn btn-quiet btn-sm" (click)="s.toggleCmp(p()!.id)" [attr.aria-pressed]="s.inCmp(p()!.id)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h7M4 12h7M4 17h7"/><path d="m16 7 2 2 4-4" [attr.opacity]="s.inCmp(p()!.id) ? 1 : .25"/></svg>
            {{ s.inCmp(p()!.id) ? 'In compare' : 'Compare' }}
          </button>
          <button type="button" class="btn btn-quiet btn-sm" (click)="copy()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 5.5A1.5 1.5 0 0 0 13.5 4H5.5A1.5 1.5 0 0 0 4 5.5v8A1.5 1.5 0 0 0 5.5 15"/></svg>
            Copy link
          </button>
        </div>
      </header>

      <section class="my-[20px] mb-[26px] min-[1000px]:my-[24px] min-[1000px]:mb-[32px]" aria-label="Photos">
        <button type="button" class="group/main relative block w-full cursor-zoom-in overflow-hidden rounded-[var(--r-lg)] border border-line bg-[#141c55] p-0" (click)="lb.set(true)" [attr.aria-label]="'Open photo ' + (idx() + 1) + ' full screen'">
          <img class="aspect-[4/3] w-full object-cover [transition:transform_.5s_var(--ease)] group-hover/main:scale-[1.02] min-[700px]:aspect-[16/9] min-[1000px]:aspect-[21/9] min-[1000px]:max-h-[560px]" [src]="p()!.images[idx()]" [srcset]="srcset(p()!.images[idx()])" sizes="(max-width:1000px) 100vw, 1000px" width="980" height="735" [alt]="p()!.title + ' — photo ' + (idx() + 1)" decoding="async" fetchpriority="high">
          @if(p()!.images.length > 1){<span class="absolute bottom-[12px] left-[12px] rounded-[999px] border border-line-2 bg-[rgba(0,0,0,.66)] px-[11px] py-[5px] text-[12px] font-bold text-white backdrop-blur-[8px]">{{ idx() + 1 }} / {{ p()!.images.length }}</span>}
          <span class="absolute right-[12px] bottom-[12px] grid h-[34px] w-[34px] place-items-center rounded-[50%] border border-line-2 bg-[rgba(0,0,0,.66)] text-white" aria-hidden="true">
            <svg class="h-[16px] w-[16px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 4H4v5M15 4h5v5M15 20h5v-5M9 20H4v-5"/></svg>
          </span>
        </button>
        @if(p()!.images.length > 1){
        <div class="mt-[10px] flex gap-[8px] overflow-x-auto pb-[4px] [scrollbar-width:thin]">
          @for(im of p()!.images; track $index){
            <button type="button" [class]="thumb" [class.on]="$index === idx()" (click)="idx.set($index)" [attr.aria-label]="'Photo ' + ($index + 1)">
              <img class="h-[62px] w-[88px] object-cover min-[700px]:h-[76px] min-[700px]:w-[110px]" [src]="im" [srcset]="srcset(im)" sizes="120px" width="980" height="735" alt="" loading="lazy" decoding="async">
            </button>
          }
        </div>
        }
      </section>
      <p class="mt-[-14px] mb-[22px] text-[12px] leading-[1.55] text-mut">Illustrative photo of an Egyptian building, not this property.@if(p()!.photo){ <a class="ml-[5px] text-acc-2 underline underline-offset-[2px]" [href]="p()!.photo!.url" target="_blank" rel="noopener">{{ p()!.photo!.artist }}</a> · {{ p()!.photo!.license }} · Wikimedia Commons }</p>

      <div class="grid gap-[26px] min-[1000px]:grid-cols-[1.55fr_.85fr] min-[1000px]:items-start min-[1000px]:gap-[32px]">
        <div>
          <div class="flex flex-col gap-[16px] rounded-[var(--r-lg)] border border-line bg-card p-[18px] min-[700px]:flex-row min-[700px]:items-center min-[700px]:justify-between min-[700px]:p-[22px]">
            <div>
              <p class="font-display text-[clamp(26px,7vw,36px)] leading-[1] font-extrabold tracking-[-.025em] text-white">{{ money(p()!.price) }}@if(p()!.purpose === 'rent'){<span class="ml-[4px] font-body text-[14px] font-semibold text-mut">/mo</span>}</p>
              @if(p()!.purpose === 'sale'){
                <p class="small text-mut">≈ {{ money(ppm()) }} per m² <span class="text-[#6f6f7b]">derived: price ÷ size</span></p>
              } @else {
                <p class="small text-mut">Monthly rent, sample figure</p>
              }
            </div>
            <ul class="grid grid-cols-4 gap-[8px] border-t border-line pt-[14px] min-[700px]:grid-cols-[repeat(4,auto)] min-[700px]:gap-[26px] min-[700px]:border-0 min-[700px]:pt-0">
              <li class="flex flex-col gap-[2px]"><b class="font-display text-[19px] leading-[1] font-extrabold text-white">{{ p()!.beds }}</b><span class="text-[10px] tracking-[.1em] text-mut uppercase">Beds</span></li>
              <li class="flex flex-col gap-[2px]"><b class="font-display text-[19px] leading-[1] font-extrabold text-white">{{ p()!.baths }}</b><span class="text-[10px] tracking-[.1em] text-mut uppercase">Baths</span></li>
              <li class="flex flex-col gap-[2px]"><b class="font-display text-[19px] leading-[1] font-extrabold text-white">{{ p()!.size }}</b><span class="text-[10px] tracking-[.1em] text-mut uppercase">m²</span></li>
              <li class="flex flex-col gap-[2px]"><b class="font-display text-[19px] leading-[1] font-extrabold text-white">{{ p()!.year }}</b><span class="text-[10px] tracking-[.1em] text-mut uppercase">Built</span></li>
            </ul>
          </div>

          <h2 class="h3 mt-[28px] mb-[12px]">About this property</h2>
          <p class="text-[15px] text-fg-2">{{ p()!.description }}</p>

          <h2 class="h3 mt-[28px] mb-[12px]">Specifications</h2>
          <dl class="grid grid-cols-2 gap-[1px] overflow-hidden rounded-[var(--r-sm)] border border-line bg-line min-[700px]:grid-cols-4">
            <div class="bg-card px-[13px] py-[11px]"><dt class="text-[10.5px] tracking-[.1em] text-mut uppercase">Type</dt><dd class="mt-[3px] text-[14px] font-semibold text-white capitalize">{{ p()!.type }}</dd></div>
            <div class="bg-card px-[13px] py-[11px]"><dt class="text-[10.5px] tracking-[.1em] text-mut uppercase">Purpose</dt><dd class="mt-[3px] text-[14px] font-semibold text-white capitalize">{{ p()!.purpose === 'rent' ? 'Rent' : 'Sale' }}</dd></div>
            <div class="bg-card px-[13px] py-[11px]"><dt class="text-[10.5px] tracking-[.1em] text-mut uppercase">Bedrooms</dt><dd class="mt-[3px] text-[14px] font-semibold text-white capitalize">{{ p()!.beds }}</dd></div>
            <div class="bg-card px-[13px] py-[11px]"><dt class="text-[10.5px] tracking-[.1em] text-mut uppercase">Bathrooms</dt><dd class="mt-[3px] text-[14px] font-semibold text-white capitalize">{{ p()!.baths }}</dd></div>
            <div class="bg-card px-[13px] py-[11px]"><dt class="text-[10.5px] tracking-[.1em] text-mut uppercase">Size</dt><dd class="mt-[3px] text-[14px] font-semibold text-white capitalize">{{ p()!.size }} m²</dd></div>
            <div class="bg-card px-[13px] py-[11px]"><dt class="text-[10.5px] tracking-[.1em] text-mut uppercase">Year built</dt><dd class="mt-[3px] text-[14px] font-semibold text-white capitalize">{{ p()!.year }}</dd></div>
            <div class="bg-card px-[13px] py-[11px]"><dt class="text-[10.5px] tracking-[.1em] text-mut uppercase">Furnished</dt><dd class="mt-[3px] text-[14px] font-semibold text-white capitalize">{{ p()!.furnished ? 'Yes' : 'No' }}</dd></div>
            <div class="bg-card px-[13px] py-[11px]"><dt class="text-[10.5px] tracking-[.1em] text-mut uppercase">Listing ID</dt><dd class="mt-[3px] text-[14px] font-semibold text-white capitalize">#{{ p()!.id }}</dd></div>
          </dl>

          <h2 class="h3 mt-[28px] mb-[12px]">Amenities</h2>
          <ul class="chips">
            @for(a of p()!.amenities; track a){<li class="chip text-[12.5px]">{{ a }}</li>}
          </ul>

          <h2 class="h3 mt-[28px] mb-[12px]">Location</h2>
          <div class="mb-[12px] flex items-start gap-[8px] text-[13.5px] leading-[1.5] text-[#dfe6ff]">
            @if(addr() === undefined){
              <span class="loading-note"><span class="dot"></span> Looking up the nearest address on OpenStreetMap…</span>
            } @else if(addr()) {
              <svg class="mt-[3px] h-[15px] w-[15px] flex-none text-acc" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>
              <span>{{ addr() }}</span>
            } @else {
              <span class="text-mut">No address returned for these coordinates.</span>
            }
          </div>
          <div #map class="z-0 h-[280px] rounded-[var(--r)] border border-line bg-[#141c55] min-[700px]:h-[340px]" aria-label="Map of the listing location"></div>
          <p class="small mt-[10px] text-mut">Pins are the sample listing coordinates. Address text comes from Nominatim reverse geocoding.</p>

          @if(p()!.purpose === 'sale'){
            <h2 class="h3 mt-[28px] mb-[12px]">Monthly payment estimate</h2>
            <div class="grid grid-cols-2 gap-[12px] rounded-[var(--r)] border border-line bg-card p-[16px] min-[700px]:grid-cols-3">
              <label class="field"><span>Down payment %</span><input type="number" [(ngModel)]="down" min="0" max="90"></label>
              <label class="field"><span>Interest % / year</span><input type="number" [(ngModel)]="rate" min="0" max="40" step="0.5"></label>
              <label class="field col-span-full min-[700px]:col-auto"><span>Years</span><input type="number" [(ngModel)]="years" min="1" max="30"></label>
              <div class="col-span-full flex flex-col gap-[2px] border-t border-line pt-[12px]">
                <span class="text-[11px] tracking-[.1em] text-mut uppercase">Estimated monthly payment</span>
                <b class="font-display text-[24px] font-extrabold tracking-[-.02em] text-acc-2">{{ money(monthly()) }}</b>
              </div>
            </div>
            <p class="small mt-[10px] text-mut">Straight amortisation from the numbers you enter. Not a bank offer, and no fees or insurance are included.</p>
          }
        </div>

        <aside class="flex flex-col gap-[12px] min-[1000px]:sticky min-[1000px]:top-[88px]">
          <div class="card p-[16px] min-[700px]:p-[20px]">
            <div class="flex items-center gap-[12px]">
              <span class="grid h-[44px] w-[44px] flex-none place-items-center rounded-[50%] border border-[rgba(196,181,253,.4)] bg-[linear-gradient(135deg,#ffbf47,#c77d0a)] text-white" aria-hidden="true">
                <svg class="h-[22px] w-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20v-1.5A4.5 4.5 0 0 1 8.5 14h7a4.5 4.5 0 0 1 4.5 4.5V20"/><circle cx="12" cy="7.5" r="3.5"/></svg>
              </span>
              <div>
                <b class="font-display text-[16px] font-extrabold text-white">{{ agent()?.name || 'Listing desk' }}</b>
                <p class="small text-mut">{{ agent()?.role }} · {{ agent()?.languages?.join(', ') }}</p>
              </div>
            </div>
            <p class="small mt-[12px] border-t border-line pt-[12px] text-mut">Sample contact details for this demo. There is no real agent behind them.</p>
          </div>

          <form class="card flex flex-col gap-[11px] p-[16px] min-[700px]:p-[20px]" (ngSubmit)="send(f)" #f="ngForm" novalidate>
            <h2 class="h3 mb-[2px]">Ask about this property</h2>
            @if(sent()){
              <div class="flex items-start gap-[10px] rounded-[var(--r-sm)] border border-[rgba(134,239,172,.35)] bg-[rgba(134,239,172,.08)] p-[12px]" role="status">
                <svg class="mt-[2px] h-[20px] w-[20px] flex-none text-ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 5 4.5L19 7"/></svg>
                <div>
                  <b class="block text-[14px] text-white">Message captured, {{ name || 'there' }}.</b>
                  <p class="small mt-[3px]">This demo has no backend, so nothing was transmitted. Your text stays in this browser session.</p>
                </div>
              </div>
            } @else {
              <label class="field"><span>Name</span><input name="n" [(ngModel)]="name" required placeholder="Your name"></label>
              <label class="field"><span>Email</span><input name="e" type="email" [(ngModel)]="email" required email placeholder="you@example.com"></label>
              <label class="field"><span>Phone (optional)</span><input name="ph" type="tel" [(ngModel)]="phone" placeholder="+20 100 000 0000"></label>
              <label class="field"><span>Message</span><textarea name="m" [(ngModel)]="msg" required rows="4" placeholder="I would like to view this property…"></textarea></label>
              <button type="submit" class="btn btn-primary btn-block mt-[4px]" [disabled]="f.invalid">Send message</button>
              <p class="small text-mut">Demo form. Nothing leaves this page.</p>
            }
          </form>
        </aside>
      </div>

      @if(similar().length){
        <section class="mt-[48px]">
          <div class="section-head">
            <div>
              <p class="kicker">Close to this one</p>
              <h2 class="h2">Similar properties</h2>
            </div>
            <a routerLink="/properties" class="more">All properties
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13"/><path d="m13 6 6 6-6 6"/></svg>
            </a>
          </div>
          <div class="grid-cards four">@for(x of similar(); track x.id){<app-card [p]="x"/>}</div>
          <p class="small mt-[10px] text-mut">Matched on purpose, type, city and price across the sample dataset.</p>
        </section>
      }
    }
  </div>

  @if(lb() && p()){
    <div class="fixed inset-0 z-[3000] grid place-items-center bg-[rgba(0,0,0,.94)] p-[16px]" (click)="lb.set(false)" role="dialog" aria-modal="true" aria-label="Photo viewer">
      <button type="button" class="absolute top-[16px] right-[16px] grid h-[44px] w-[44px] cursor-pointer place-items-center rounded-[50%] border border-line-2 bg-[rgba(20,20,26,.8)] text-white" (click)="lb.set(false)" aria-label="Close viewer">
        <svg class="h-[20px] w-[20px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
      </button>
      @if(p()!.images.length > 1){
      <button type="button" class="absolute top-1/2 left-[10px] grid h-[64px] w-[46px] -translate-y-1/2 cursor-pointer place-items-center rounded-[12px] border border-line-2 bg-[rgba(20,20,26,.8)] text-white" (click)="step(-1); $event.stopPropagation()" aria-label="Previous photo">
        <svg class="h-[22px] w-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m14 6-6 6 6 6"/></svg>
      </button>
      }
      <img class="max-h-[86vh] max-w-[94vw] rounded-[12px] object-contain" [src]="p()!.images[idx()]" [srcset]="srcset(p()!.images[idx()])" sizes="100vw" width="980" height="735" alt="" (click)="$event.stopPropagation()">
      @if(p()!.images.length > 1){
      <button type="button" class="absolute top-1/2 right-[10px] grid h-[64px] w-[46px] -translate-y-1/2 cursor-pointer place-items-center rounded-[12px] border border-line-2 bg-[rgba(20,20,26,.8)] text-white" (click)="step(1); $event.stopPropagation()" aria-label="Next photo">
        <svg class="h-[22px] w-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m10 6 6 6-6 6"/></svg>
      </button>
      }
    </div>
  }`
})
export class Detail {
  protected readonly srcset = photoSrcset;
  protected readonly thumb = THUMB;
  private api = inject(Api);
  private route = inject(ActivatedRoute);
  s = inject(Store);
  money = money;

  res = toSignal(this.route.paramMap.pipe(
    switchMap(m => combineLatest([this.api.listing(+m.get('id')!), this.api.listings(), this.api.agents()])
      .pipe(map(([p, all, ag]) => ({ p, all, ag }))))));

  p = computed(() => this.res()?.p);
  agent = computed(() => this.res()?.ag.find(a => a.id === this.p()?.agent));
  similar = computed(() => {
    const r = this.res(); const p = r?.p;
    if (!r || !p) return [];
    return r.all.filter(x => x.id !== p.id && x.purpose === p.purpose)
      .map(x => ({ x, sc: (x.city === p.city ? 0 : 2) + (x.type === p.type ? 0 : 1) + Math.abs(x.price - p.price) / p.price }))
      .sort((a, b) => a.sc - b.sc).slice(0, 4).map(o => o.x);
  });
  ppm = computed(() => Math.round((this.p()?.price ?? 0) / (this.p()?.size ?? 1)));

  idx = signal(0);
  lb = signal(false);
  addr = signal<string | null | undefined>(undefined);
  sent = signal(false);
  name = ''; email = ''; phone = ''; msg = '';
  down = 20; rate = 22; years = 15;

  monthly = () => {
    const price = this.p()?.price ?? 0;
    const P = price * (1 - this.down / 100), r = this.rate / 1200, n = Math.max(1, this.years * 12);
    return Math.round(r === 0 ? P / n : (P * r) / (1 - Math.pow(1 + r, -n)));
  };

  private made = 0;
  @ViewChild('map') set mapEl(e: ElementRef<HTMLElement> | undefined) {
    const p = this.p();
    if (e && p && this.made !== p.id) {
      this.made = p.id;
      loadLeaflet().then(L => {
        const m = makeMap(L, e.nativeElement, [p.lat, p.lng], 14);
        pin(L, m, p.lat, p.lng, p.title).openPopup();
      });
      this.addr.set(undefined);
      this.api.reverse(p.lat, p.lng).subscribe(a => this.addr.set(a));
    }
  }

  step(d: number) { const n = this.p()!.images.length; this.idx.update(i => (i + d + n) % n); }

  @HostListener('window:keydown', ['$event'])
  key(e: KeyboardEvent) {
    if (!this.lb()) return;
    if (e.key === 'Escape') this.lb.set(false);
    if (e.key === 'ArrowRight') this.step(1);
    if (e.key === 'ArrowLeft') this.step(-1);
  }

  copy() {
    const url = location.href;
    navigator.clipboard?.writeText(url).then(
      () => this.s.say('Listing link copied'),
      () => this.s.say('Copy failed — the address bar has the link'));
  }

  send(f: any) { if (f.invalid) return; this.sent.set(true); }
}
