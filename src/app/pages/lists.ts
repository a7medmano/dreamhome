import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { Api, photoSrcset } from '../core/api';
import { Store, money } from '../core/store';
import { Card } from './card';

@Component({
  selector: 'app-favs',
  imports: [Card, RouterLink],
  template: `
  <div class="wrap page">
    <header class="phead">
      <p class="kicker">Your shortlist</p>
      <h1 class="h2">Saved properties</h1>
      @if(data() && items().length){
        <p class="lede">{{ items().length }} {{ items().length === 1 ? 'listing' : 'listings' }} kept in this browser. Nothing is sent anywhere.</p>
      } @else if(data()) {
        <p class="lede">Tap the heart on any listing to keep it here. Saved listings live in this browser only, so no account is needed.</p>
      }
    </header>

    @if(!data()){
      <div class="grid-cards">@for(i of [1,2,3]; track i){<div class="skel cs"></div>}</div>
    } @else if(!items().length){
      <div class="empty">
        <span class="eico" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-7.5-9.6A4.4 4.4 0 0 1 12 8a4.4 4.4 0 0 1 7.5 2.9c0 5-7.5 9.6-7.5 9.6z"/></svg>
        </span>
        <h2 class="h3">Nothing saved yet</h2>
        <p>Browse the listings and hit the heart on anything worth a second look.</p>
        <a routerLink="/properties" class="btn btn-primary">Browse properties</a>
      </div>
    } @else {
      <div class="grid-cards">@for(p of items(); track p.id){<app-card [p]="p"/>}</div>
      <div class="foot">
        <p class="small muted">Saved on this device only. Clearing site data removes them.</p>
        <button type="button" class="btn btn-quiet btn-sm" (click)="clear()">Clear saved list</button>
      </div>
    }
  </div>`,
  styles: [`
  .phead{margin-bottom:24px}
  .phead h1{margin:10px 0 0}
  .cs{height:320px}
  .empty{display:flex;flex-direction:column;align-items:flex-start;gap:12px;padding:44px 24px;border:1px dashed var(--line);border-radius:var(--r-lg);max-width:560px}
  .empty p{color:var(--mut);font-size:14px}
  .eico{display:grid;place-items:center;width:46px;height:46px;border-radius:50%;border:1px solid var(--line);color:var(--acc-2);background:rgba(245,166,35,.1)}
  .eico svg{width:22px;height:22px}
  .foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;margin-top:28px;padding-top:20px;border-top:1px solid var(--line)}`]
})
export class Favs {
  s = inject(Store);
  data = toSignal(inject(Api).listings());
  items = computed(() => (this.data() ?? []).filter(p => this.s.favs().includes(p.id)));
  clear() { this.s.favs.set([]); this.s.say('Saved list cleared'); }
}

@Component({
  selector: 'app-compare',
  imports: [RouterLink],
  template: `
  <div class="wrap page">
    <header class="phead">
      <p class="kicker">Side by side</p>
      <h1 class="h2">Compare</h1>
      <p class="lede">Up to three listings, matched on the numbers that usually decide it. The best value in each row is highlighted.</p>
    </header>

    @if(!data()){
      <div class="skel cbox"></div>
    } @else if(!items().length){
      <div class="empty">
        <span class="eico" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h7M4 12h7M4 17h7"/><path d="m16 8 2 2 4-4"/></svg>
        </span>
        <h2 class="h3">Nothing to compare yet</h2>
        <p>Tick “Compare” on a listing card, or use the Compare button on a property page. Three at a time.</p>
        <a routerLink="/properties" class="btn btn-primary">Browse properties</a>
      </div>
    } @else {
      <div class="scroller">
        <table>
          <thead>
            <tr>
              <th class="rowhead"><span class="small muted">Property</span></th>
              @for(p of items(); track p.id){
                <th>
                  <div class="pcol">
                    <a [routerLink]="['/properties', p.id]" class="pimg"><img [src]="p.images[0]" [srcset]="srcset(p.images[0])" sizes="180px" width="980" height="735" [alt]="p.title" loading="lazy" decoding="async"></a>
                    <a [routerLink]="['/properties', p.id]" class="pttl">{{ p.title }}</a>
                    <p class="small muted">{{ p.area }}, {{ p.city }}</p>
                    <button type="button" class="rm" (click)="s.toggleCmp(p.id)" [attr.aria-label]="'Remove ' + p.title + ' from compare'">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
                      Remove
                    </button>
                  </div>
                </th>
              }
            </tr>
          </thead>
          <tbody>
            @for(r of rows; track r.k){
              <tr>
                <th class="rowhead">{{ r.k }}@if(r.note){<span class="note">{{ r.note }}</span>}</th>
                @for(p of items(); track p.id){
                  <td [class.best]="r.best && r.best(items()) === p.id">
                    {{ r.v(p) }}
                    @if(r.best && r.best(items()) === p.id){<span class="tag">Best</span>}
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>

      <div class="foot">
        <p class="small muted">“Best” compares only the listings you selected. Price per m² is derived: price ÷ size. Different purposes are not compared on price.</p>
        <div class="fbtns">
          <a routerLink="/properties" class="btn btn-quiet btn-sm">Add another</a>
          <button type="button" class="btn btn-quiet btn-sm" (click)="clear()">Clear all</button>
        </div>
      </div>
    }
  </div>`,
  styles: [`
  .phead{margin-bottom:24px}
  .phead h1{margin:10px 0 0}
  .cbox{height:340px}
  .empty{display:flex;flex-direction:column;align-items:flex-start;gap:12px;padding:44px 24px;border:1px dashed var(--line);border-radius:var(--r-lg);max-width:560px}
  .empty p{color:var(--mut);font-size:14px}
  .eico{display:grid;place-items:center;width:46px;height:46px;border-radius:50%;border:1px solid var(--line);color:var(--acc-2);background:rgba(245,166,35,.1)}
  .eico svg{width:22px;height:22px}

  .scroller{overflow-x:auto;border:1px solid var(--line);border-radius:var(--r-lg);background:var(--card);-webkit-overflow-scrolling:touch}
  table{border-collapse:collapse;width:100%;min-width:620px}
  th,td{text-align:left;vertical-align:top;padding:13px 14px;border-bottom:1px solid var(--line);font-size:13.5px}
  thead th{border-bottom:1px solid var(--line-2);padding-top:16px}
  .rowhead{width:150px;min-width:130px;position:sticky;left:0;z-index:2;background:var(--card);font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--mut)}
  tbody th.rowhead{border-right:1px solid var(--line)}
  .note{display:block;font-size:9.5px;letter-spacing:.04em;color:#6f6f7b;text-transform:none;margin-top:3px;font-weight:500}
  .pcol{display:flex;flex-direction:column;gap:7px;min-width:160px}
  .pimg{border-radius:10px;overflow:hidden;border:1px solid var(--line)}
  .pimg img{width:100%;aspect-ratio:4/3;object-fit:cover;transition:transform .4s}
  .pimg:hover img{transform:scale(1.04)}
  .pttl{font-family:var(--ff-d);font-weight:800;font-size:14.5px;color:#fff;line-height:1.25}
  .pttl:hover{color:var(--acc-2)}
  .rm{display:inline-flex;align-items:center;gap:5px;align-self:flex-start;background:none;border:1px solid var(--line);border-radius:var(--pill);padding:5px 10px;font-size:11.5px;font-weight:600;color:var(--mut);cursor:pointer;margin-top:2px}
  .rm svg{width:12px;height:12px}
  .rm:hover{border-color:#ff8fa3;color:#ff8fa3}
  tbody td{color:#dfe6ff}
  td.best{background:rgba(245,166,35,.12);color:#fff;font-weight:700}
  .tag{display:inline-block;margin-left:6px;font-size:9.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--acc-2);border:1px solid rgba(245,166,35,.5);border-radius:var(--pill);padding:1px 6px;vertical-align:middle}
  tbody tr:last-child th,tbody tr:last-child td{border-bottom:0}
  .foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;margin-top:20px}
  .fbtns{display:flex;gap:8px;flex-wrap:wrap}
  @media(min-width:700px){.rowhead{width:190px}.pcol{min-width:190px}}`]
})
export class Compare {
  protected readonly srcset = photoSrcset;
  s = inject(Store);
  data = toSignal(inject(Api).listings());
  items = computed(() => this.s.compare().map(id => (this.data() ?? []).find(p => p.id === id)).filter(<T>(x: T | undefined): x is T => !!x));

  private samePurpose = (a: any[]) => a.length > 1 && a.every(x => x.purpose === a[0].purpose);

  rows: { k: string; note?: string; v: (p: any) => string; best?: (a: any[]) => number }[] = [
    { k: 'Price', v: (p: any) => money(p.price) + (p.purpose === 'rent' ? ' /mo' : ''), best: (a) => this.samePurpose(a) ? [...a].sort((x, y) => x.price - y.price)[0].id : -1 },
    { k: 'Price per m²', note: 'derived: price ÷ size', v: (p: any) => money(Math.round(p.price / p.size)), best: (a) => this.samePurpose(a) ? [...a].sort((x, y) => x.price / x.size - y.price / y.size)[0].id : -1 },
    { k: 'Purpose', v: (p: any) => p.purpose === 'rent' ? 'For rent' : 'For sale' },
    { k: 'Type', v: (p: any) => p.type.charAt(0).toUpperCase() + p.type.slice(1) },
    { k: 'City', v: (p: any) => p.city },
    { k: 'Area', v: (p: any) => p.area },
    { k: 'Size', v: (p: any) => p.size + ' m²', best: (a) => [...a].sort((x, y) => y.size - x.size)[0].id },
    { k: 'Bedrooms', v: (p: any) => String(p.beds), best: (a) => [...a].sort((x, y) => y.beds - x.beds)[0].id },
    { k: 'Bathrooms', v: (p: any) => String(p.baths), best: (a) => [...a].sort((x, y) => y.baths - x.baths)[0].id },
    { k: 'Year built', v: (p: any) => String(p.year), best: (a) => [...a].sort((x, y) => y.year - x.year)[0].id },
    { k: 'Furnished', v: (p: any) => p.furnished ? 'Yes' : 'No' },
    { k: 'Amenities', v: (p: any) => p.amenities.join(', ') },
  ];

  clear() { this.s.compare.set([]); this.s.say('Compare list cleared'); }
}
