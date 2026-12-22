import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { Api, photoSrcset } from '../core/api';
import { Store, money } from '../core/store';
import { Card } from './card';

const EMPTY_BOX = 'flex max-w-[560px] flex-col items-start gap-[12px] rounded-[var(--r-lg)] border border-dashed border-line px-[24px] py-[44px]';
const EMPTY_ICON = 'grid h-[46px] w-[46px] place-items-center rounded-[50%] border border-line bg-[rgba(245,166,35,.1)] text-acc-2';

@Component({
  selector: 'app-favs',
  imports: [Card, RouterLink],
  template: `
  <div class="wrap page">
    <header class="mb-[24px]">
      <p class="kicker">Your shortlist</p>
      <h1 class="h2 mt-[10px]">Saved properties</h1>
      @if(data() && items().length){
        <p class="lede">{{ items().length }} {{ items().length === 1 ? 'listing' : 'listings' }} kept in this browser. Nothing is sent anywhere.</p>
      } @else if(data()) {
        <p class="lede">Tap the heart on any listing to keep it here. Saved listings live in this browser only, so no account is needed.</p>
      }
    </header>

    @if(!data()){
      <div class="grid-cards">@for(i of [1,2,3]; track i){<div class="skel h-[320px]"></div>}</div>
    } @else if(!items().length){
      <div [class]="emptyBox">
        <span class="grid h-[46px] w-[46px] place-items-center rounded-[50%] border border-line bg-[rgba(245,166,35,.1)] text-acc-2" aria-hidden="true">
          <svg class="h-[22px] w-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-7.5-9.6A4.4 4.4 0 0 1 12 8a4.4 4.4 0 0 1 7.5 2.9c0 5-7.5 9.6-7.5 9.6z"/></svg>
        </span>
        <h2 class="h3">Nothing saved yet</h2>
        <p class="text-[14px] text-mut">Browse the listings and hit the heart on anything worth a second look.</p>
        <a routerLink="/properties" class="btn btn-primary">Browse properties</a>
      </div>
    } @else {
      <div class="grid-cards">@for(p of items(); track p.id){<app-card [p]="p"/>}</div>
      <div class="mt-[28px] flex flex-wrap items-center justify-between gap-[14px] border-t border-line pt-[20px]">
        <p class="small text-mut">Saved on this device only. Clearing site data removes them.</p>
        <button type="button" class="btn btn-quiet btn-sm" (click)="clear()">Clear saved list</button>
      </div>
    }
  </div>`
})
export class Favs {
  protected readonly emptyBox = EMPTY_BOX;
  s = inject(Store);
  data = toSignal(inject(Api).listings());
  items = computed(() => (this.data() ?? []).filter(p => this.s.favs().includes(p.id)));
  clear() { this.s.favs.set([]); this.s.say('Saved list cleared'); }
}

const CELL = 'border-b border-line p-[13px_14px] text-left align-top text-[13.5px]';
const ROWHEAD = 'sticky left-0 z-[2] w-[150px] min-w-[130px] bg-card p-[13px_14px] text-left align-top text-[11px] font-bold tracking-[.1em] text-mut uppercase min-[700px]:w-[190px]';

@Component({
  selector: 'app-compare',
  imports: [RouterLink],
  template: `
  <div class="wrap page">
    <header class="mb-[24px]">
      <p class="kicker">Side by side</p>
      <h1 class="h2 mt-[10px]">Compare</h1>
      <p class="lede">Up to three listings, matched on the numbers that usually decide it. The best value in each row is highlighted.</p>
    </header>

    @if(!data()){
      <div class="skel h-[340px]"></div>
    } @else if(!items().length){
      <div [class]="emptyBox">
        <span class="grid h-[46px] w-[46px] place-items-center rounded-[50%] border border-line bg-[rgba(245,166,35,.1)] text-acc-2" aria-hidden="true">
          <svg class="h-[22px] w-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h7M4 12h7M4 17h7"/><path d="m16 8 2 2 4-4"/></svg>
        </span>
        <h2 class="h3">Nothing to compare yet</h2>
        <p class="text-[14px] text-mut">Tick “Compare” on a listing card, or use the Compare button on a property page. Three at a time.</p>
        <a routerLink="/properties" class="btn btn-primary">Browse properties</a>
      </div>
    } @else {
      <div class="overflow-x-auto rounded-[var(--r-lg)] border border-line bg-card [-webkit-overflow-scrolling:touch]">
        <table class="w-full min-w-[620px] border-collapse">
          <thead>
            <tr class="[&:last-child>*]:border-b-0">
              <th [class]="rowhead + ' border-b border-line-2 pt-[16px]'"><span class="small muted">Property</span></th>
              @for(p of items(); track p.id){
                <th [class]="cell + ' border-b border-line-2 pt-[16px]'">
                  <div class="flex min-w-[160px] flex-col gap-[7px] min-[700px]:min-w-[190px]">
                    <a [routerLink]="['/properties', p.id]" class="group/pimg overflow-hidden rounded-[10px] border border-line"><img class="aspect-[4/3] w-full object-cover [transition:transform_.4s] group-hover/pimg:scale-[1.04]" [src]="p.images[0]" [srcset]="srcset(p.images[0])" sizes="180px" width="980" height="735" [alt]="p.title" loading="lazy" decoding="async"></a>
                    <a [routerLink]="['/properties', p.id]" class="font-display text-[14.5px] leading-[1.25] font-extrabold text-white hover:text-acc-2">{{ p.title }}</a>
                    <p class="small text-mut">{{ p.area }}, {{ p.city }}</p>
                    <button type="button" class="mt-[2px] inline-flex cursor-pointer items-center gap-[5px] self-start rounded-[999px] border border-line bg-transparent px-[10px] py-[5px] text-[11.5px] font-semibold text-mut hover:border-[#ff8fa3] hover:text-[#ff8fa3]" (click)="s.toggleCmp(p.id)" [attr.aria-label]="'Remove ' + p.title + ' from compare'">
                      <svg class="h-[12px] w-[12px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
                      Remove
                    </button>
                  </div>
                </th>
              }
            </tr>
          </thead>
          <tbody>
            @for(r of rows; track r.k){
              <tr class="[&:last-child>*]:border-b-0">
                <th [class]="rowhead + ' border-b border-line border-r border-line'">{{ r.k }}@if(r.note){<span class="mt-[3px] block text-[9.5px] font-medium tracking-[.04em] text-[#6f6f7b] normal-case">{{ r.note }}</span>}</th>
                @for(p of items(); track p.id){
                  <td [class]="cell + ' text-[#dfe6ff]'" [class.best]="r.best && r.best(items()) === p.id">
                    {{ r.v(p) }}
                    @if(r.best && r.best(items()) === p.id){<span class="ml-[6px] inline-block rounded-[999px] border border-[rgba(245,166,35,.5)] px-[6px] py-[1px] align-middle text-[9.5px] font-extrabold tracking-[.1em] text-acc-2 uppercase">Best</span>}
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>

      <div class="mt-[20px] flex flex-wrap items-center justify-between gap-[14px]">
        <p class="small text-mut">“Best” compares only the listings you selected. Price per m² is derived: price ÷ size. Different purposes are not compared on price.</p>
        <div class="flex flex-wrap gap-[8px]">
          <a routerLink="/properties" class="btn btn-quiet btn-sm">Add another</a>
          <button type="button" class="btn btn-quiet btn-sm" (click)="clear()">Clear all</button>
        </div>
      </div>
    }
  </div>`
})
export class Compare {
  protected readonly srcset = photoSrcset;
  protected readonly emptyBox = EMPTY_BOX;
  protected readonly cell = CELL;
  protected readonly rowhead = ROWHEAD;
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
