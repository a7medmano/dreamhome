import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { Api, Listing, photoSrcset } from '../core/api';

@Component({
  selector: 'app-about',
  imports: [RouterLink],
  template: `
  <div class="wrap page">
    <header class="phead">
      <p class="kicker">About</p>
      <h1 class="h2">A property search built in Angular, on live map data</h1>
      <p class="lede">DreamHome is a front end for browsing property listings: filters that combine, five sorts, pagination, a map view, a photo gallery per listing, saved listings and a three-way compare. It is built with Angular standalone components, signals, HttpClient and RxJS.</p>
    </header>

    <div class="two">
      <section>
        <h2 class="h3">What is live and what is sample</h2>
        <p>Being straight about this matters more than the demo looking busy, so here is the split.</p>

        <div class="split">
          <div class="card pnl">
            <p class="lbl live">Live</p>
            <ul>
              <li>Map tiles and pins — OpenStreetMap standard tiles via Leaflet</li>
              <li>Area search — Nominatim geocoding, filtered to a 30 km radius</li>
              <li>Address under each listing — Nominatim reverse geocoding</li>
              <li>Filtering, sorting, pagination, compare maths — computed in the browser from the loaded dataset</li>
            </ul>
          </div>
          <div class="card pnl">
            <p class="lbl sample">Sample</p>
            <ul>
              <li>All 60 listings: titles, prices, sizes, years, amenities and descriptions</li>
              <li>Listing contacts — desks, not real agents</li>
              <li>Photos: illustrative only, from Wikimedia Commons, not the listed properties</li>
            </ul>
          </div>
        </div>

        <h2 class="h3 sec">Why the listings are not from a portal API</h2>
        <p>The brief suggested Listingrail. Its free tier issues a key per account and its published portal list covers the US, UK and Gulf portals rather than Egypt, so coverage could not be confirmed without signing up. Rather than ship invented “real” listings behind a key, the app loads a labelled sample dataset of 60 listings whose coordinates sit in real Cairo, Giza, Alexandria, North Coast, Red Sea and South Sinai areas. Swapping in a live feed means replacing one JSON endpoint in <code>core/api.ts</code>; the rest of the app already works off that interface.</p>

        <h2 class="h3 sec">Built with</h2>
        <ul class="chips stacklist">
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

        <h2 class="h3 sec">Photo credits</h2>
        <p class="small muted">Every photo is from Wikimedia Commons and used under the licence named. They illustrate a listing type, not a specific property.</p>
        <ul class="credits">
          @for(c of credits(); track c.file){
            <li>
              <img [src]="'img/' + c.file + '.jpg'" [srcset]="srcset('img/' + c.file + '.jpg')" sizes="140px" width="980" height="735" alt="" loading="lazy" decoding="async">
              <div>
                <p class="ct">“{{ c.title }}”</p>
                <p class="small muted">{{ c.artist }} · {{ c.license }}</p>
              </div>
              <a class="clink" [href]="c.url" target="_blank" rel="noopener">Commons
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M9 7h8v8"/></svg>
              </a>
            </li>
          }
        </ul>
      </section>

      <aside class="side">
        <div class="card facts">
          <p class="lbl">In numbers</p>
          <dl>
            <div><dt>Listings</dt><dd>60</dd></div>
            <div><dt>Areas</dt><dd>20</dd></div>
            <div><dt>Cities</dt><dd>6</dd></div>
            <div><dt>Photos credited</dt><dd>{{ credits().length }}</dd></div>
            <div><dt>One per listing</dt><dd>{{ inUse() }}</dd></div>
            <div><dt>Compare slots</dt><dd>3</dd></div>
          </dl>
          <p class="small muted">Counts of this dataset, not market figures.</p>
        </div>
        <div class="card cta">
          <h2 class="h3">Start browsing</h2>
          <p class="small muted">Filters, map and sort are all on the properties page.</p>
          <a routerLink="/properties" class="btn btn-primary btn-block">Open properties</a>
        </div>
      </aside>
    </div>
  </div>`,
  styles: [`
  .phead{margin-bottom:28px;max-width:70ch}
  .phead h1{margin:10px 0 0}
  .two{display:grid;gap:32px}
  p{margin-bottom:12px;font-size:15px;color:var(--fg-2)}
  .sec{margin:32px 0 12px}
  .split{display:grid;gap:12px;margin:16px 0 8px}
  .pnl{padding:16px}
  .lbl{font-size:10.5px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--mut);margin-bottom:10px}
  .lbl.live{color:var(--acc-2)}
  .pnl ul{display:flex;flex-direction:column;gap:8px}
  .pnl li{position:relative;padding-left:16px;font-size:13px;color:#d5d5de;line-height:1.5}
  .pnl li::before{content:"";position:absolute;left:0;top:7px;width:5px;height:5px;border-radius:50%;background:var(--acc)}
  .pnl:nth-child(2) li::before{background:#6f6f7b}
  code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12.5px;background:#16206a;border:1px solid var(--line);border-radius:6px;padding:1px 6px;color:var(--acc-2)}
  .stacklist{margin-top:4px}

  .credits{display:grid;gap:1px;background:var(--line);border:1px solid var(--line);border-radius:var(--r);overflow:hidden;margin-top:12px}
  .credits li{display:grid;grid-template-columns:52px 1fr auto;gap:12px;align-items:center;background:var(--card);padding:10px 12px}
  .credits img{width:52px;height:38px;object-fit:cover;border-radius:6px}
  .ct{font-size:12.5px;font-weight:600;color:#dfe6ff;line-height:1.35;margin:0}
  .clink{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:700;color:var(--acc-2);white-space:nowrap}
  .clink svg{width:11px;height:11px}
  .clink:hover{color:#fff}

  .side{display:flex;flex-direction:column;gap:12px}
  .facts{padding:16px}
  .facts dl{display:flex;flex-direction:column;gap:0}
  .facts dl div{display:flex;justify-content:space-between;align-items:baseline;padding:8px 0;border-bottom:1px solid var(--line)}
  .facts dl div:last-child{border:0}
  .facts dt{font-size:12.5px;color:var(--mut)}
  .facts dd{font-family:var(--ff-d);font-weight:800;color:#fff;font-size:16px}
  .facts p{margin:10px 0 0}
  .cta{padding:18px;display:flex;flex-direction:column;gap:10px}
  .cta .btn{margin-top:2px}

  @media(min-width:700px){.split{grid-template-columns:1fr 1fr}}
  @media(min-width:1000px){
    .two{grid-template-columns:1.6fr .8fr;align-items:start}
    .side{position:sticky;top:88px}
  }`]
})
export class About {
  protected readonly srcset = photoSrcset;
  private api = inject(Api);
  credits = toSignal(this.api.credits(), { initialValue: [] });
  private listings = toSignal(this.api.listings(), { initialValue: [] as Listing[] });
  inUse = computed(() => new Set((this.listings() ?? []).map(l => l.images[0])).size);
}

@Component({
  selector: 'app-notfound',
  imports: [RouterLink],
  template: `
  <div class="wrap nf">
    <p class="kicker">404</p>
    <h1 class="display">That page<br>isn't here.</h1>
    <p class="lede">The link may be old or mistyped. Everything lives off the properties page.</p>
    <div class="row">
      <a routerLink="/properties" class="btn btn-primary">Browse properties</a>
      <a routerLink="/" class="btn btn-ghost">Back home</a>
    </div>
  </div>`,
  styles: [`
  .nf{padding-block:64px 96px;max-width:640px}
  h1{margin:14px 0 0}
  .row{display:flex;flex-wrap:wrap;gap:10px;margin-top:24px}`]
})
export class NotFound {}
