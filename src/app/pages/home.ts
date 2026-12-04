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
  <section class="hero">
    <div class="hero-bg" aria-hidden="true">
      <img src="img/p-290.jpg" srcset="img/p-290-480.webp 480w, img/p-290-980.webp 980w" sizes="100vw" width="980" height="735" alt="" fetchpriority="high" decoding="async">
      <span class="veil"></span>
      <span class="glow"></span>
      <span class="mesh"></span>
    </div>

    <div class="wrap hero-in">
      <p class="kicker">Cairo · Giza · Alexandria · North Coast</p>
      <h1 class="display">Find a home<br>worth coming<br>back to.</h1>
      <p class="lede">{{ total() || 60 }} sample listings across Egypt with live maps. Filter by budget, rooms and size, save what you like, and compare up to three side by side.</p>

      <form class="search" (ngSubmit)="go()" role="search" aria-label="Property search">
        <div class="seg" role="group" aria-label="Buy or rent">
          <button type="button" [class.on]="purpose==='sale'" (click)="setPurpose('sale')" [attr.aria-pressed]="purpose==='sale'">Buy</button>
          <button type="button" [class.on]="purpose==='rent'" (click)="setPurpose('rent')" [attr.aria-pressed]="purpose==='rent'">Rent</button>
          <button type="button" [class.on]="purpose===''" (click)="setPurpose('')" [attr.aria-pressed]="purpose===''">Any</button>
        </div>

        <label class="field f-city">
          <span>City</span>
          <select name="city" [(ngModel)]="city">
            <option value="">All of Egypt</option>
            @for(c of cities(); track c){<option [value]="c">{{ c }}</option>}
          </select>
        </label>

        <label class="field f-area">
          <span>Area</span>
          <input name="area" type="text" [(ngModel)]="area" placeholder="e.g. Maadi" autocomplete="off">
        </label>

        <label class="field f-budget">
          <span>Budget</span>
          <select name="range" [(ngModel)]="range">
            <option value="">{{ purpose ? 'Any price' : 'Pick buy or rent first' }}</option>
            @for(b of budgets(); track b.v){<option [value]="b.v">{{ b.t }}</option>}
          </select>
        </label>

        <button class="btn btn-primary go" type="submit">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/></svg>
          Search
        </button>
      </form>

      @if(areas().length){
        <div class="quick">
          <span>Busiest areas</span>
          @for(a of areas(); track a[0]){<a [routerLink]="['/properties']" [queryParams]="{area:a[0]}">{{ a[0] }}</a>}
        </div>
      }
    </div>
  </section>

  <div class="wrap"><ul class="stats">
    @if(data()){
      <li><b>{{ total() }}</b><span>Listings in the dataset</span></li>
      <li><b>{{ areaCount() }}</b><span>Areas covered</span></li>
      <li><b>{{ cities().length }}</b><span>Cities</span></li>
      <li><b>{{ photoCount() }}</b><span>Photos in listings</span></li>
    } @else {
      @for(i of [1,2,3,4]; track i){<li><span class="skel bar"></span></li>}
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
        @if(!data()){ @for(i of [1,2,3,4]; track i){<div class="skel cs"></div>} }
        @else { @for(p of featured(); track p.id){<app-card [p]="p"/>} }
      </div>
    </div>
  </section>

  <section class="section band">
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

      <div class="cities">
        @if(!data()){ @for(i of [1,2,3,4,5,6]; track i){<div class="skel ct"></div>} }
        @else { @for(c of cityCounts(); track c[0]){
          <a class="city" [routerLink]="['/properties']" [queryParams]="{city:c[0]}">
            <b>{{ c[0] }}</b>
            <span>{{ c[1] }} {{ c[1] === 1 ? 'listing' : 'listings' }}</span>
            <i aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M9 7h8v8"/></svg>
            </i>
          </a>
        } }
      </div>
      <p class="small muted note">Counts are computed from the sample listings loaded on this page.</p>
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
        @if(!data()){ @for(i of [1,2,3,4]; track i){<div class="skel cs"></div>} }
        @else { @for(p of rentals(); track p.id){<app-card [p]="p"/>} }
      </div>
    </div>
  </section>

  <section class="section band">
    <div class="wrap">
      <p class="kicker">How it works</p>
      <h2 class="h2">Three things this build actually does</h2>
      <div class="feat">
        <article class="card fc">
          <span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 6h16M7 12h10M10 18h4"/><circle cx="9" cy="6" r="2" fill="#141c55"/><circle cx="15" cy="12" r="2" fill="#141c55"/><circle cx="12" cy="18" r="2" fill="#141c55"/></svg></span>
          <h3 class="h3">Filter on what matters</h3>
          <p>Price, size, bedrooms, bathrooms, type and furnished, plus an area search that geocodes through OpenStreetMap Nominatim and filters within 30 km.</p>
        </article>
        <article class="card fc">
          <span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9 4 6 2 6-2v14l-6 2-6-2-6 2V6z"/><path d="M9 4v14M15 6v14"/></svg></span>
          <h3 class="h3">See it on the map</h3>
          <p>Every listing carries real coordinates. Map tiles and the address under each pin come live from OpenStreetMap and Nominatim, not from a mock.</p>
        </article>
        <article class="card fc">
          <span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-7.5-9.6A4.4 4.4 0 0 1 12 8a4.4 4.4 0 0 1 7.5 2.9c0 5-7.5 9.6-7.5 9.6z"/></svg></span>
          <h3 class="h3">Keep a shortlist</h3>
          <p>Save listings and compare three side by side on price, price per m², size and rooms. Stored in your browser, so there is no account to create.</p>
        </article>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="cta-band">
        <div>
          <p class="kicker">Ready when you are</p>
          <h2 class="h2">Start with the full list</h2>
          <p class="lede">{{ total() || 60 }} listings, eight filters, a map view and a sort that does what it says.</p>
        </div>
        <a routerLink="/properties" class="btn btn-primary">Browse properties</a>
      </div>
      <p class="small muted note">Listings, prices, sizes and descriptions are sample data written for this demo. Photos are illustrative and credited on the <a routerLink="/about" class="link">About page</a>.</p>
    </div>
  </section>`,
  styles: [`
  .hero{position:relative;overflow:hidden;border-bottom:1px solid var(--line);isolation:isolate}
  .hero-bg{position:absolute;inset:0;z-index:-1}
  .hero-bg img{width:100%;height:100%;object-fit:cover;object-position:center 45%;filter:saturate(.9) contrast(1.03) brightness(.9)}
  .veil{position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,18,64,.35) 0%,rgba(11,18,64,.6) 42%,#0b1240 100%)}
  .glow{position:absolute;width:min(720px,120vw);height:min(720px,120vw);right:-25%;top:-30%;border-radius:50%;filter:blur(110px);background:rgba(245,166,35,.34)}
  .mesh{position:absolute;inset:0;opacity:.28;background-image:linear-gradient(rgba(255,255,255,.1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.1) 1px,transparent 1px);background-size:64px 64px;-webkit-mask-image:radial-gradient(ellipse at 70% 30%,#000 5%,transparent 65%);mask-image:radial-gradient(ellipse at 70% 30%,#000 5%,transparent 65%)}
  .hero-in{position:relative;padding-block:56px 40px}
  h1{margin:16px 0 0;text-shadow:0 10px 60px rgba(0,0,0,.6)}
  .lede{max-width:52ch}

  .search{margin-top:28px;display:grid;gap:12px;background:rgba(13,22,80,.86);backdrop-filter:blur(14px);border:1px solid var(--line);border-radius:var(--r-lg);padding:16px;box-shadow:0 24px 60px rgba(0,0,0,.5)}
  .seg{display:inline-flex;background:#0d1650;border:1px solid var(--line);border-radius:var(--pill);padding:4px;gap:2px;align-self:start}
  .seg button{flex:1;border:0;background:none;color:var(--mut);font-weight:700;font-size:13px;padding:9px 16px;border-radius:var(--pill);cursor:pointer;transition:background .2s,color .2s}
  .seg button:hover{color:#fff}
  .seg button.on{background:linear-gradient(135deg,#ffbf47,#f5a623);color:#16203c;box-shadow:0 0 18px rgba(245,166,35,.35)}
  .go{width:100%;height:46px}
  .quick{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:18px;font-size:12.5px;color:var(--mut)}
  .quick span{font-weight:700;letter-spacing:.1em;text-transform:uppercase;font-size:10.5px;color:#6f6f7b;margin-right:2px}
  .quick a{border:1px solid var(--line);border-radius:var(--pill);padding:5px 11px;color:#dfe6ff;background:rgba(0,0,0,.4);transition:border-color .2s,color .2s}
  .quick a:hover{border-color:var(--acc);color:#fff}

  .stats{display:grid;grid-template-columns:1fr 1fr;gap:1px;background:var(--line);border:1px solid var(--line);border-radius:var(--r);overflow:hidden;margin-top:-1px}
  .stats li{background:var(--bg);padding:18px 16px;display:flex;flex-direction:column;gap:3px}
  .stats b{font-family:var(--ff-d);font-size:26px;font-weight:800;letter-spacing:-.02em;color:#fff;line-height:1}
  .stats span{font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--mut)}
  .stats .bar{display:block;width:60%;height:22px;border-radius:6px}

  .band{background:var(--bg-2);border-block:1px solid var(--line)}
  .cs{height:330px}
  .ct{height:96px}
  .note{margin-top:16px}

  .cities{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  .city{position:relative;display:flex;flex-direction:column;gap:2px;padding:16px;border:1px solid var(--line);border-radius:var(--r);background:var(--card);transition:border-color .25s,transform .25s,background .25s}
  .city b{font-family:var(--ff-d);font-size:17px;font-weight:800;letter-spacing:-.01em;color:#fff}
  .city span{font-size:12px;color:var(--mut)}
  .city i{position:absolute;top:14px;right:14px;color:var(--acc);opacity:.55;transition:opacity .2s,transform .25s}
  .city i svg{width:15px;height:15px;display:block}
  .city:hover{border-color:rgba(245,166,35,.6);transform:translateY(-3px);background:#18236a}
  .city:hover i{opacity:1;transform:translate(2px,-2px)}

  .feat{display:grid;gap:14px;margin-top:24px}
  .fc{padding:22px}
  .fc h3{margin-bottom:8px}
  .fc p{font-size:14px;color:var(--mut)}
  .ico{display:grid;place-items:center;width:40px;height:40px;border-radius:12px;border:1px solid rgba(245,166,35,.45);background:rgba(245,166,35,.12);color:var(--acc-2);margin-bottom:14px}
  .ico svg{width:20px;height:20px}

  .cta-band{display:flex;flex-direction:column;gap:20px;align-items:flex-start;border:1px solid var(--line);border-radius:var(--r-xl);padding:26px;background:radial-gradient(circle at 85% 0,rgba(245,166,35,.28),transparent 58%),#090e33}

  @media(min-width:600px){
    .stats{grid-template-columns:repeat(4,1fr)}
    .cities{grid-template-columns:repeat(3,1fr)}
    .feat{grid-template-columns:1fr 1fr}
    .search{grid-template-columns:1fr 1fr;gap:14px}
    .seg{grid-column:1/-1}
    .go{grid-column:1/-1}
  }
  @media(min-width:900px){
    .hero-in{padding-block:88px 64px}
    .search{grid-template-columns:auto 1.1fr 1.1fr 1fr auto;align-items:end;padding:14px}
    .seg{grid-column:auto;align-self:end;height:46px;align-items:center}
    .go{grid-column:auto;width:auto;padding-inline:26px}
    .fc{padding:28px}
    .cities{grid-template-columns:repeat(6,1fr)}
    .cta-band{flex-direction:row;align-items:center;justify-content:space-between;padding:40px;gap:32px}
    .feat{grid-template-columns:repeat(3,1fr);gap:20px}
  }
  @media(min-width:1100px){
    .hero-in{padding-block:104px 76px}
    h1{max-width:14ch}
  }`]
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
