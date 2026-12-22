import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Listing, photoSrcset } from '../core/api';
import { Store, money } from '../core/store';

/** Saved-state colours, kept out of the template because the hover variants carry brackets. */
const FAV = 'absolute top-[10px] right-[10px] z-[2] grid h-[38px] w-[38px] cursor-pointer place-items-center rounded-[50%] border border-line-2 text-white backdrop-blur-[8px] [transition:background_.2s,color_.2s,transform_.2s] hover:scale-[1.06]';

@Component({
  selector: 'app-card',
  imports: [RouterLink],
  template: `
  <article class="card group relative flex h-full flex-col overflow-hidden">
    <a class="ph relative block aspect-[4/3] overflow-hidden bg-[#111a5c] after:absolute after:inset-0 after:content-[''] after:bg-[linear-gradient(180deg,rgba(0,0,0,.35)_0%,rgba(0,0,0,0)_38%,rgba(0,0,0,.55)_100%)]" [routerLink]="['/properties', p().id]" [attr.aria-label]="p().title + ' — view listing'">
      <img class="h-full w-full object-cover [transition:transform_.6s_var(--ease),filter_.4s] group-hover:scale-105" [src]="p().images[0]" [srcset]="srcset(p().images[0])" sizes="(max-width:640px) calc(100vw - 32px), (max-width:1024px) 50vw, 400px" width="980" height="735" [alt]="p().title" loading="lazy" decoding="async">
      <span class="absolute top-[12px] left-[12px] z-[1] rounded-[999px] border border-line-2 bg-[rgba(0,0,0,.62)] px-[10px] py-[5px] text-[11px] font-bold tracking-[.1em] text-white uppercase backdrop-blur-[8px]">{{ p().purpose === 'rent' ? 'For rent' : 'For sale' }}</span>
    </a>

    <button [class]="favClass(s.isFav(p().id))"
      type="button" (click)="s.toggleFav(p().id)"
      [attr.aria-pressed]="s.isFav(p().id)"
      [attr.aria-label]="s.isFav(p().id) ? 'Remove ' + p().title + ' from saved' : 'Save ' + p().title">
      <svg class="h-[18px] w-[18px]" viewBox="0 0 24 24" [attr.fill]="s.isFav(p().id) ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-7.5-9.6A4.4 4.4 0 0 1 12 8a4.4 4.4 0 0 1 7.5 2.9c0 5-7.5 9.6-7.5 9.6z"/></svg>
    </button>

    <div class="flex flex-1 flex-col gap-[6px] px-[16px] pt-[16px] pb-[14px]">
      <p class="font-display text-[20px] leading-[1.15] font-extrabold tracking-[-.02em] text-white">{{ money(p().price) }}@if(p().purpose === 'rent'){<span class="ml-[2px] font-body text-[12.5px] font-semibold text-mut">/mo</span>}</p>
      <a [routerLink]="['/properties', p().id]" class="group/t"><h3 class="line-clamp-2 text-[15.5px] leading-[1.3] font-bold tracking-[-.01em] [transition:color_.2s] group-hover/t:text-acc-2">{{ p().title }}</h3></a>
      <p class="mt-[1px] flex items-center gap-[5px] text-[12.5px] text-mut">
        <svg class="h-[13px] w-[13px] flex-none text-acc" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>
        {{ p().area }}, {{ p().city }}
      </p>
      <ul class="mt-[8px] flex flex-wrap gap-0 border-t border-line pt-[10px]">
        <li class="mr-[12px] border-r border-line pr-[12px] text-[12.5px] text-[#b9b9c6] last:mr-0 last:[border:0] last:pr-0">{{ p().beds }} bed</li>
        <li class="mr-[12px] border-r border-line pr-[12px] text-[12.5px] text-[#b9b9c6] last:mr-0 last:[border:0] last:pr-0">{{ p().baths }} bath</li>
        <li class="mr-[12px] border-r border-line pr-[12px] text-[12.5px] text-[#b9b9c6] last:mr-0 last:[border:0] last:pr-0">{{ p().size }} m²</li>
      </ul>
      <div class="mt-auto flex items-center justify-between gap-[10px] pt-[12px]">
        <button type="button" class="inline-flex cursor-pointer items-center gap-[7px] [border:0] bg-transparent px-0 py-[4px] text-[12.5px] font-semibold text-mut [transition:color_.2s] hover:text-white"
          [class.text-white]="s.inCmp(p().id)" (click)="s.toggleCmp(p().id)" [attr.aria-pressed]="s.inCmp(p().id)">
          <span class="grid h-[15px] w-[15px] place-items-center rounded-[4px] border border-line-2 [transition:background_.2s,border-color_.2s]" [class.border-acc]="s.inCmp(p().id)" [class.bg-acc]="s.inCmp(p().id)" aria-hidden="true">
            @if(s.inCmp(p().id)){<svg class="h-[11px] w-[11px] text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17l9-10"/></svg>}
          </span>
          Compare
        </button>
        <a class="group/v inline-flex items-center gap-[5px] text-[12.5px] font-bold text-acc-2 hover:text-white" [routerLink]="['/properties', p().id]">View
          <svg class="h-[14px] w-[14px] [transition:transform_.2s] group-hover/v:translate-x-[3px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13"/><path d="m13 6 6 6-6 6"/></svg>
        </a>
      </div>
    </div>
  </article>`
})
export class Card {
  protected readonly srcset = photoSrcset;
  p = input.required<Listing>();
  s = inject(Store);
  money = money;
  /** The heart button: dark glass normally, solid amber once the listing is saved. */
  favClass = (on: boolean) => `${FAV} ${on ? 'bg-acc border-acc-2 hover:bg-acc' : 'bg-[rgba(0,0,0,.55)] hover:bg-[rgba(245,166,35,.9)]'}`;
}
