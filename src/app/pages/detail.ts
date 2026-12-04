import { Component, HostListener, ElementRef, ViewChild, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { combineLatest, map, switchMap } from 'rxjs';
import { Api, photoSrcset } from '../core/api';
import { Store, money } from '../core/store';
import { loadLeaflet, makeMap, pin } from '../core/map';
import { Card } from './card';

@Component({
  selector: 'app-detail',
  imports: [RouterLink, FormsModule, Card],
  template: `
  <div class="wrap page">
    <a routerLink="/properties" class="back">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H6"/><path d="m11 6-6 6 6 6"/></svg>
      All properties
    </a>

    @if(!res()){
      <div class="skel big"></div>
      <div class="skel line"></div>
    } @else if(!p()) {
      <div class="missing">
        <h1 class="h2">Listing not found</h1>
        <p class="lede">That property id is not in the dataset. It may have been a mistyped link.</p>
        <a routerLink="/properties" class="btn btn-primary">Browse all properties</a>
      </div>
    } @else {
      <header class="dhead">
        <div class="dtitle">
          <span class="badge">{{ p()!.purpose === 'rent' ? 'For rent' : 'For sale' }} · {{ p()!.type }}</span>
          <h1 class="h2">{{ p()!.title }}</h1>
          <p class="loc">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>
            {{ p()!.area }}, {{ p()!.city }}
          </p>
        </div>
        <div class="acts">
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

      <section class="gallery" aria-label="Photos">
        <button type="button" class="main" (click)="lb.set(true)" [attr.aria-label]="'Open photo ' + (idx() + 1) + ' full screen'">
          <img [src]="p()!.images[idx()]" [srcset]="srcset(p()!.images[idx()])" sizes="(max-width:1000px) 100vw, 1000px" width="980" height="735" [alt]="p()!.title + ' — photo ' + (idx() + 1)" decoding="async" fetchpriority="high">
          @if(p()!.images.length > 1){<span class="count">{{ idx() + 1 }} / {{ p()!.images.length }}</span>}
          <span class="zoom" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 4H4v5M15 4h5v5M15 20h5v-5M9 20H4v-5"/></svg>
          </span>
        </button>
        @if(p()!.images.length > 1){
        <div class="thumbs">
          @for(im of p()!.images; track $index){
            <button type="button" [class.on]="$index === idx()" (click)="idx.set($index)" [attr.aria-label]="'Photo ' + ($index + 1)">
              <img [src]="im" [srcset]="srcset(im)" sizes="120px" width="980" height="735" alt="" loading="lazy" decoding="async">
            </button>
          }
        </div>
        }
      </section>
      <p class="pcredit">Illustrative photo of an Egyptian building, not this property.@if(p()!.photo){ <a [href]="p()!.photo!.url" target="_blank" rel="noopener">{{ p()!.photo!.artist }}</a> · {{ p()!.photo!.license }} · Wikimedia Commons }</p>

      <div class="cols">
        <div class="maincol">
          <div class="priceblock">
            <div>
              <p class="price">{{ money(p()!.price) }}@if(p()!.purpose === 'rent'){<span class="per">/mo</span>}</p>
              @if(p()!.purpose === 'sale'){
                <p class="small muted">≈ {{ money(ppm()) }} per m² <span class="derived">derived: price ÷ size</span></p>
              } @else {
                <p class="small muted">Monthly rent, sample figure</p>
              }
            </div>
            <ul class="kf">
              <li><b>{{ p()!.beds }}</b><span>Beds</span></li>
              <li><b>{{ p()!.baths }}</b><span>Baths</span></li>
              <li><b>{{ p()!.size }}</b><span>m²</span></li>
              <li><b>{{ p()!.year }}</b><span>Built</span></li>
            </ul>
          </div>

          <h2 class="h3 sec">About this property</h2>
          <p class="desc">{{ p()!.description }}</p>

          <h2 class="h3 sec">Specifications</h2>
          <dl class="specs">
            <div><dt>Type</dt><dd>{{ p()!.type }}</dd></div>
            <div><dt>Purpose</dt><dd>{{ p()!.purpose === 'rent' ? 'Rent' : 'Sale' }}</dd></div>
            <div><dt>Bedrooms</dt><dd>{{ p()!.beds }}</dd></div>
            <div><dt>Bathrooms</dt><dd>{{ p()!.baths }}</dd></div>
            <div><dt>Size</dt><dd>{{ p()!.size }} m²</dd></div>
            <div><dt>Year built</dt><dd>{{ p()!.year }}</dd></div>
            <div><dt>Furnished</dt><dd>{{ p()!.furnished ? 'Yes' : 'No' }}</dd></div>
            <div><dt>Listing ID</dt><dd>#{{ p()!.id }}</dd></div>
          </dl>

          <h2 class="h3 sec">Amenities</h2>
          <ul class="chips am">
            @for(a of p()!.amenities; track a){<li class="chip">{{ a }}</li>}
          </ul>

          <h2 class="h3 sec">Location</h2>
          <div class="addr">
            @if(addr() === undefined){
              <span class="loading-note"><span class="dot"></span> Looking up the nearest address on OpenStreetMap…</span>
            } @else if(addr()) {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>
              <span>{{ addr() }}</span>
            } @else {
              <span class="muted">No address returned for these coordinates.</span>
            }
          </div>
          <div #map class="map" aria-label="Map of the listing location"></div>
          <p class="small muted mt">Pins are the sample listing coordinates. Address text comes from Nominatim reverse geocoding.</p>

          @if(p()!.purpose === 'sale'){
            <h2 class="h3 sec">Monthly payment estimate</h2>
            <div class="calc">
              <label class="field"><span>Down payment %</span><input type="number" [(ngModel)]="down" min="0" max="90"></label>
              <label class="field"><span>Interest % / year</span><input type="number" [(ngModel)]="rate" min="0" max="40" step="0.5"></label>
              <label class="field"><span>Years</span><input type="number" [(ngModel)]="years" min="1" max="30"></label>
              <div class="out">
                <span>Estimated monthly payment</span>
                <b>{{ money(monthly()) }}</b>
              </div>
            </div>
            <p class="small muted mt">Straight amortisation from the numbers you enter. Not a bank offer, and no fees or insurance are included.</p>
          }
        </div>

        <aside class="side">
          <div class="card agent">
            <div class="arow">
              <span class="av" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20v-1.5A4.5 4.5 0 0 1 8.5 14h7a4.5 4.5 0 0 1 4.5 4.5V20"/><circle cx="12" cy="7.5" r="3.5"/></svg>
              </span>
              <div>
                <b>{{ agent()?.name || 'Listing desk' }}</b>
                <p class="small muted">{{ agent()?.role }} · {{ agent()?.languages?.join(', ') }}</p>
              </div>
            </div>
            <p class="small muted adesk">Sample contact details for this demo. There is no real agent behind them.</p>
          </div>

          <form class="card cform" (ngSubmit)="send(f)" #f="ngForm" novalidate>
            <h2 class="h3">Ask about this property</h2>
            @if(sent()){
              <div class="ok" role="status">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 5 4.5L19 7"/></svg>
                <div>
                  <b>Message captured, {{ name || 'there' }}.</b>
                  <p class="small">This demo has no backend, so nothing was transmitted. Your text stays in this browser session.</p>
                </div>
              </div>
            } @else {
              <label class="field"><span>Name</span><input name="n" [(ngModel)]="name" required placeholder="Your name"></label>
              <label class="field"><span>Email</span><input name="e" type="email" [(ngModel)]="email" required email placeholder="you@example.com"></label>
              <label class="field"><span>Phone (optional)</span><input name="ph" type="tel" [(ngModel)]="phone" placeholder="+20 100 000 0000"></label>
              <label class="field"><span>Message</span><textarea name="m" [(ngModel)]="msg" required rows="4" placeholder="I would like to view this property…"></textarea></label>
              <button type="submit" class="btn btn-primary btn-block" [disabled]="f.invalid">Send message</button>
              <p class="small muted">Demo form. Nothing leaves this page.</p>
            }
          </form>
        </aside>
      </div>

      @if(similar().length){
        <section class="simsec">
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
          <p class="small muted mt">Matched on purpose, type, city and price across the sample dataset.</p>
        </section>
      }
    }
  </div>

  @if(lb() && p()){
    <div class="lb" (click)="lb.set(false)" role="dialog" aria-modal="true" aria-label="Photo viewer">
      <button type="button" class="x" (click)="lb.set(false)" aria-label="Close viewer">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
      </button>
      @if(p()!.images.length > 1){
      <button type="button" class="nav l" (click)="step(-1); $event.stopPropagation()" aria-label="Previous photo">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m14 6-6 6 6 6"/></svg>
      </button>
      }
      <img [src]="p()!.images[idx()]" [srcset]="srcset(p()!.images[idx()])" sizes="100vw" width="980" height="735" alt="" (click)="$event.stopPropagation()">
      @if(p()!.images.length > 1){
      <button type="button" class="nav r" (click)="step(1); $event.stopPropagation()" aria-label="Next photo">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m10 6 6 6-6 6"/></svg>
      </button>
      }
    </div>
  }`,
  styles: [`
  .back{display:inline-flex;align-items:center;gap:7px;font-size:13px;font-weight:700;color:var(--mut);margin-bottom:16px}
  .back svg{width:15px;height:15px}
  .back:hover{color:#fff}

  .dhead{display:flex;flex-direction:column;gap:14px}
  .badge{display:inline-block;font-size:10.5px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--acc-2);border:1px solid rgba(245,166,35,.45);background:rgba(245,166,35,.12);padding:5px 10px;border-radius:var(--pill);margin-bottom:10px}
  .dtitle h1{margin:0}
  .loc{display:flex;align-items:center;gap:6px;color:var(--mut);font-size:13.5px;margin-top:8px}
  .loc svg{width:14px;height:14px;color:var(--acc)}
  .acts{display:flex;flex-wrap:wrap;gap:8px}

  .gallery{margin:20px 0 26px}
  .main{position:relative;display:block;width:100%;padding:0;border:1px solid var(--line);border-radius:var(--r-lg);overflow:hidden;background:#141c55;cursor:zoom-in}
  .main img{width:100%;aspect-ratio:4/3;object-fit:cover;transition:transform .5s var(--ease)}
  .main:hover img{transform:scale(1.02)}
  .count{position:absolute;bottom:12px;left:12px;background:rgba(0,0,0,.66);border:1px solid var(--line-2);backdrop-filter:blur(8px);color:#fff;font-size:12px;font-weight:700;padding:5px 11px;border-radius:var(--pill)}
  .zoom{position:absolute;bottom:12px;right:12px;width:34px;height:34px;display:grid;place-items:center;border-radius:50%;background:rgba(0,0,0,.66);border:1px solid var(--line-2);color:#fff}
  .zoom svg{width:16px;height:16px}
  .thumbs{display:flex;gap:8px;margin-top:10px;overflow-x:auto;padding-bottom:4px;scrollbar-width:thin}
  .thumbs button{flex:0 0 auto;padding:0;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:none;cursor:pointer;opacity:.55;transition:opacity .2s,border-color .2s}
  .thumbs button img{width:88px;height:62px;object-fit:cover}
  .thumbs button.on{opacity:1;border-color:var(--acc)}
  .thumbs button:hover{opacity:.9}
  .pcredit{font-size:12px;color:var(--mut);margin:-14px 0 22px;line-height:1.55}
  .pcredit a{color:var(--acc-2);text-decoration:underline;text-underline-offset:2px;margin-left:5px}

  .cols{display:grid;gap:26px}
  .priceblock{display:flex;flex-direction:column;gap:16px;border:1px solid var(--line);background:var(--card);border-radius:var(--r-lg);padding:18px}
  .price{font-family:var(--ff-d);font-size:clamp(26px,7vw,36px);font-weight:800;letter-spacing:-.025em;color:#fff;line-height:1}
  .per{font-family:var(--ff-b);font-size:14px;font-weight:600;color:var(--mut);margin-left:4px}
  .derived{color:#6f6f7b}
  .kf{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;border-top:1px solid var(--line);padding-top:14px}
  .kf li{display:flex;flex-direction:column;gap:2px}
  .kf b{font-family:var(--ff-d);font-size:19px;font-weight:800;color:#fff;line-height:1}
  .kf span{font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--mut)}

  .sec{margin:28px 0 12px}
  .desc{color:var(--fg-2);font-size:15px}
  .specs{display:grid;grid-template-columns:1fr 1fr;gap:1px;background:var(--line);border:1px solid var(--line);border-radius:var(--r-sm);overflow:hidden}
  .specs div{background:var(--card);padding:11px 13px}
  .specs dt{font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--mut)}
  .specs dd{margin:3px 0 0;font-weight:600;color:#fff;font-size:14px;text-transform:capitalize}
  .am .chip{font-size:12.5px}
  .addr{display:flex;align-items:flex-start;gap:8px;font-size:13.5px;color:#dfe6ff;margin-bottom:12px;line-height:1.5}
  .addr svg{width:15px;height:15px;flex:0 0 auto;color:var(--acc);margin-top:3px}
  .map{height:280px;border-radius:var(--r);border:1px solid var(--line);z-index:0;background:#141c55}
  .mt{margin-top:10px}

  .calc{display:grid;grid-template-columns:1fr 1fr;gap:12px;border:1px solid var(--line);background:var(--card);border-radius:var(--r);padding:16px}
  .calc .field:nth-child(3){grid-column:1/-1}
  .out{grid-column:1/-1;display:flex;flex-direction:column;gap:2px;border-top:1px solid var(--line);padding-top:12px}
  .out span{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--mut)}
  .out b{font-family:var(--ff-d);font-size:24px;font-weight:800;color:var(--acc-2);letter-spacing:-.02em}

  .side{display:flex;flex-direction:column;gap:12px}
  .agent{padding:16px}
  .arow{display:flex;align-items:center;gap:12px}
  .arow b{font-family:var(--ff-d);font-size:16px;font-weight:800;color:#fff}
  .av{width:44px;height:44px;flex:0 0 auto;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#ffbf47,#c77d0a);color:#fff;border:1px solid rgba(196,181,253,.4)}
  .av svg{width:22px;height:22px}
  .adesk{margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}

  .cform{padding:16px;display:flex;flex-direction:column;gap:11px}
  .cform h2{margin-bottom:2px}
  .cform .btn{margin-top:4px}
  .ok{display:flex;gap:10px;align-items:flex-start;border:1px solid rgba(134,239,172,.35);background:rgba(134,239,172,.08);border-radius:var(--r-sm);padding:12px}
  .ok svg{width:20px;height:20px;flex:0 0 auto;color:var(--ok);margin-top:2px}
  .ok b{display:block;color:#fff;font-size:14px}
  .ok p{margin-top:3px}

  .simsec{margin-top:48px}
  .missing{padding:40px 0;display:flex;flex-direction:column;align-items:flex-start;gap:16px}

  .skel.big{height:340px;margin:18px 0 14px}
  .skel.line{height:26px;width:55%}

  .lb{position:fixed;inset:0;z-index:3000;background:rgba(0,0,0,.94);display:grid;place-items:center;padding:16px}
  .lb img{max-width:94vw;max-height:86vh;border-radius:12px;object-fit:contain}
  .x{position:absolute;top:16px;right:16px;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;border:1px solid var(--line-2);background:rgba(20,20,26,.8);color:#fff;cursor:pointer}
  .x svg{width:20px;height:20px}
  .nav{position:absolute;top:50%;transform:translateY(-50%);width:46px;height:64px;display:grid;place-items:center;border:1px solid var(--line-2);background:rgba(20,20,26,.8);color:#fff;border-radius:12px;cursor:pointer}
  .nav svg{width:22px;height:22px}
  .nav.l{left:10px}.nav.r{right:10px}
  .cnt{position:absolute;bottom:18px;left:50%;transform:translateX(-50%);color:#fff;font-size:13px;font-weight:700;letter-spacing:.06em}

  @media(min-width:700px){
    .dhead{flex-direction:row;align-items:flex-end;justify-content:space-between;gap:24px}
    .main img{aspect-ratio:16/9}
    .thumbs button img{width:110px;height:76px}
    .priceblock{flex-direction:row;align-items:center;justify-content:space-between;padding:22px}
    .kf{grid-template-columns:repeat(4,auto);gap:26px;border:0;padding:0}
    .specs{grid-template-columns:repeat(4,1fr)}
    .calc{grid-template-columns:repeat(3,1fr)}
    .calc .field:nth-child(3){grid-column:auto}
    .map{height:340px}
    .cform,.agent{padding:20px}
  }
  @media(min-width:1000px){
    .cols{grid-template-columns:1.55fr .85fr;gap:32px;align-items:start}
    .side{position:sticky;top:88px}
    .main img{aspect-ratio:21/9;max-height:560px}
    .gallery{margin:24px 0 32px}
  }`]
})
export class Detail {
  protected readonly srcset = photoSrcset;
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
