import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Listing, photoSrcset } from '../core/api';
import { Store, money } from '../core/store';

@Component({
  selector: 'app-card',
  imports: [RouterLink],
  template: `
  <article class="card pc">
    <a class="ph" [routerLink]="['/properties', p().id]" [attr.aria-label]="p().title + ' — view listing'">
      <img [src]="p().images[0]" [srcset]="srcset(p().images[0])" sizes="(max-width:640px) calc(100vw - 32px), (max-width:1024px) 50vw, 400px" width="980" height="735" [alt]="p().title" loading="lazy" decoding="async">
      <span class="badge">{{ p().purpose === 'rent' ? 'For rent' : 'For sale' }}</span>
    </a>

    <button class="fav" type="button" (click)="s.toggleFav(p().id)"
      [class.on]="s.isFav(p().id)" [attr.aria-pressed]="s.isFav(p().id)"
      [attr.aria-label]="s.isFav(p().id) ? 'Remove ' + p().title + ' from saved' : 'Save ' + p().title">
      <svg viewBox="0 0 24 24" [attr.fill]="s.isFav(p().id) ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-7.5-9.6A4.4 4.4 0 0 1 12 8a4.4 4.4 0 0 1 7.5 2.9c0 5-7.5 9.6-7.5 9.6z"/></svg>
    </button>

    <div class="body">
      <p class="price">{{ money(p().price) }}@if(p().purpose === 'rent'){<span class="per">/mo</span>}</p>
      <a [routerLink]="['/properties', p().id]" class="ttl"><h3>{{ p().title }}</h3></a>
      <p class="loc">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>
        {{ p().area }}, {{ p().city }}
      </p>
      <ul class="meta">
        <li>{{ p().beds }} bed</li>
        <li>{{ p().baths }} bath</li>
        <li>{{ p().size }} m²</li>
      </ul>
      <div class="foot">
        <button type="button" class="cmp" (click)="s.toggleCmp(p().id)" [class.on]="s.inCmp(p().id)" [attr.aria-pressed]="s.inCmp(p().id)">
          <span class="box" aria-hidden="true">
            @if(s.inCmp(p().id)){<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17l9-10"/></svg>}
          </span>
          Compare
        </button>
        <a class="view" [routerLink]="['/properties', p().id]">View
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13"/><path d="m13 6 6 6-6 6"/></svg>
        </a>
      </div>
    </div>
  </article>`,
  styles: [`
  .pc{position:relative;display:flex;flex-direction:column;overflow:hidden;height:100%}
  .ph{position:relative;display:block;aspect-ratio:4/3;overflow:hidden;background:#111a5c}
  .ph img{width:100%;height:100%;object-fit:cover;transition:transform .6s var(--ease),filter .4s}
  .pc:hover .ph img{transform:scale(1.05)}
  .ph::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35) 0%,rgba(0,0,0,0) 38%,rgba(0,0,0,.55) 100%)}
  .badge{position:absolute;top:12px;left:12px;z-index:1;background:rgba(0,0,0,.62);border:1px solid var(--line-2);backdrop-filter:blur(8px);color:#fff;font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:5px 10px;border-radius:var(--pill)}
  .fav{position:absolute;top:10px;right:10px;z-index:2;width:38px;height:38px;border-radius:50%;border:1px solid var(--line-2);background:rgba(0,0,0,.55);backdrop-filter:blur(8px);color:#fff;display:grid;place-items:center;cursor:pointer;transition:background .2s,color .2s,transform .2s}
  .fav svg{width:18px;height:18px}
  .fav:hover{background:rgba(245,166,35,.9);transform:scale(1.06)}
  .fav.on{color:#fff;background:var(--acc);border-color:var(--acc-2)}

  .body{padding:16px 16px 14px;display:flex;flex-direction:column;flex:1;gap:6px}
  .price{font-family:var(--ff-d);font-size:20px;font-weight:800;letter-spacing:-.02em;color:#fff;line-height:1.15}
  .per{font-family:var(--ff-b);font-size:12.5px;font-weight:600;color:var(--mut);margin-left:2px}
  .ttl h3{font-size:15.5px;font-weight:700;letter-spacing:-.01em;line-height:1.3;transition:color .2s;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .ttl:hover h3{color:var(--acc-2)}
  .loc{display:flex;align-items:center;gap:5px;color:var(--mut);font-size:12.5px;margin-top:1px}
  .loc svg{width:13px;height:13px;flex:0 0 auto;color:var(--acc)}
  .meta{display:flex;flex-wrap:wrap;gap:0;margin-top:8px;border-top:1px solid var(--line);padding-top:10px}
  .meta li{font-size:12.5px;color:#b9b9c6;padding-right:12px;margin-right:12px;border-right:1px solid var(--line)}
  .meta li:last-child{border:0;margin:0;padding:0}
  .foot{margin-top:auto;padding-top:12px;display:flex;align-items:center;justify-content:space-between;gap:10px}
  .cmp{display:inline-flex;align-items:center;gap:7px;background:none;border:0;cursor:pointer;font-size:12.5px;font-weight:600;color:var(--mut);padding:4px 0;transition:color .2s}
  .cmp:hover{color:#fff}
  .box{width:15px;height:15px;border-radius:4px;border:1px solid var(--line-2);display:grid;place-items:center;transition:background .2s,border-color .2s}
  .box svg{width:11px;height:11px;color:#fff}
  .cmp.on{color:#fff}
  .cmp.on .box{background:var(--acc);border-color:var(--acc)}
  .view{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:700;color:var(--acc-2)}
  .view svg{width:14px;height:14px;transition:transform .2s}
  .view:hover{color:#fff}
  .view:hover svg{transform:translateX(3px)}`]
})
export class Card {
  protected readonly srcset = photoSrcset;
  p = input.required<Listing>();
  s = inject(Store);
  money = money;
}
