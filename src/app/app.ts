import { DOCUMENT } from '@angular/common';
import { Component, HostListener, effect, inject, signal } from '@angular/core';
import { Store } from './core/store';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
  <a class="skip fixed -top-[60px] left-[12px] z-[5000] rounded-b-[12px] bg-acc px-[16px] py-[10px] font-bold text-white [transition:top_.2s] focus:top-0" href="#main">Skip to content</a>

  <header [class.scrolled]="scrolled()" class="sticky top-0 z-[1200] border-b border-transparent bg-[rgba(11,18,64,.8)] backdrop-blur-[16px] [transition:border-color_.3s] [&.scrolled]:border-line">
    <div class="wrap bar flex h-[62px] items-center gap-[14px] min-[820px]:h-[72px] min-[820px]:gap-[24px]">
      <a routerLink="/" class="logo inline-flex shrink-0 items-center gap-[10px] font-display text-[19px] font-extrabold tracking-[-.02em] text-white" (click)="open.set(false)" aria-label="DreamHome home">
        <span class="mark grid h-[30px] w-[30px] shrink-0 place-items-center rounded-[9px] bg-[linear-gradient(135deg,#ffbf47,#c77d0a)] text-[#16203c] shadow-[0_0_18px_rgba(245,166,35,.45)]" aria-hidden="true">
          <svg class="h-[17px] w-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/></svg>
        </span>
        <span class="word">Dream<span class="text-acc">Home</span></span>
      </a>

      <nav class="desk hidden min-[820px]:ml-auto min-[820px]:flex min-[820px]:items-center min-[820px]:gap-[26px] min-[820px]:text-[14.5px] min-[820px]:font-semibold" aria-label="Main">
        <a routerLink="/" routerLinkActive="on" [routerLinkActiveOptions]="{exact:true}" class="relative inline-flex items-center gap-[6px] py-[6px] text-[#dfe6ff] [transition:color_.2s] after:absolute after:right-full after:bottom-0 after:left-0 after:h-[2px] after:rounded-[2px] after:bg-acc after:content-[''] after:[transition:right_.25s_var(--ease)] hover:text-white hover:after:right-0 [&.on]:text-acc-2 [&.on]:after:right-0">Home</a>
        <a routerLink="/properties" routerLinkActive="on" class="relative inline-flex items-center gap-[6px] py-[6px] text-[#dfe6ff] [transition:color_.2s] after:absolute after:right-full after:bottom-0 after:left-0 after:h-[2px] after:rounded-[2px] after:bg-acc after:content-[''] after:[transition:right_.25s_var(--ease)] hover:text-white hover:after:right-0 [&.on]:text-acc-2 [&.on]:after:right-0">Properties</a>
        <a routerLink="/favourites" routerLinkActive="on" class="relative inline-flex items-center gap-[6px] py-[6px] text-[#dfe6ff] [transition:color_.2s] after:absolute after:right-full after:bottom-0 after:left-0 after:h-[2px] after:rounded-[2px] after:bg-acc after:content-[''] after:[transition:right_.25s_var(--ease)] hover:text-white hover:after:right-0 [&.on]:text-acc-2 [&.on]:after:right-0">Saved@if(s.favs().length){<i class="bd font-body text-[11px] font-extrabold not-italic rounded-[999px] border border-[rgba(245,166,35,.4)] bg-[rgba(245,166,35,.22)] px-[7px] py-[1px] text-acc-2">{{s.favs().length}}</i>}</a>
        <a routerLink="/compare" routerLinkActive="on" class="relative inline-flex items-center gap-[6px] py-[6px] text-[#dfe6ff] [transition:color_.2s] after:absolute after:right-full after:bottom-0 after:left-0 after:h-[2px] after:rounded-[2px] after:bg-acc after:content-[''] after:[transition:right_.25s_var(--ease)] hover:text-white hover:after:right-0 [&.on]:text-acc-2 [&.on]:after:right-0">Compare@if(s.compare().length){<i class="bd font-body text-[11px] font-extrabold not-italic rounded-[999px] border border-[rgba(245,166,35,.4)] bg-[rgba(245,166,35,.22)] px-[7px] py-[1px] text-acc-2">{{s.compare().length}}</i>}</a>
        <a routerLink="/about" routerLinkActive="on" class="relative inline-flex items-center gap-[6px] py-[6px] text-[#dfe6ff] [transition:color_.2s] after:absolute after:right-full after:bottom-0 after:left-0 after:h-[2px] after:rounded-[2px] after:bg-acc after:content-[''] after:[transition:right_.25s_var(--ease)] hover:text-white hover:after:right-0 [&.on]:text-acc-2 [&.on]:after:right-0">About</a>
      </nav>

      <a routerLink="/properties" class="btn btn-ghost btn-sm cta hidden min-[820px]:ml-[6px] min-[820px]:inline-flex">Browse listings</a>

      <button class="burger ml-auto grid h-[42px] w-[42px] cursor-pointer place-items-center rounded-[50%] border border-line bg-[#0d1650] hover:border-acc min-[820px]:hidden" type="button" (click)="open.set(!open())" [attr.aria-expanded]="open()" aria-controls="mnav" aria-label="Menu">
        @if(open()){
          <svg class="h-[20px] w-[20px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
        } @else {
          <svg class="h-[20px] w-[20px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        }
      </button>
    </div>

    <div class="drawer absolute top-full right-0 left-0 hidden border-b border-line bg-bg px-[var(--gut)] pt-[10px] pb-[20px] [&.open]:block min-[820px]:hidden" id="mnav" [class.open]="open()">
      <nav class="flex flex-col py-[6px]" aria-label="Mobile">
        <a routerLink="/" routerLinkActive="on" [routerLinkActiveOptions]="{exact:true}" (click)="open.set(false)" class="flex items-center gap-[8px] border-b border-line px-[2px] py-[14px] font-display text-[18px] font-bold text-white [&.on]:text-acc-2">Home</a>
        <a routerLink="/properties" routerLinkActive="on" (click)="open.set(false)" class="flex items-center gap-[8px] border-b border-line px-[2px] py-[14px] font-display text-[18px] font-bold text-white [&.on]:text-acc-2">Properties</a>
        <a routerLink="/favourites" routerLinkActive="on" (click)="open.set(false)" class="flex items-center gap-[8px] border-b border-line px-[2px] py-[14px] font-display text-[18px] font-bold text-white [&.on]:text-acc-2">Saved@if(s.favs().length){<i class="bd font-body text-[11px] font-extrabold not-italic rounded-[999px] border border-[rgba(245,166,35,.4)] bg-[rgba(245,166,35,.22)] px-[7px] py-[1px] text-acc-2">{{s.favs().length}}</i>}</a>
        <a routerLink="/compare" routerLinkActive="on" (click)="open.set(false)" class="flex items-center gap-[8px] border-b border-line px-[2px] py-[14px] font-display text-[18px] font-bold text-white [&.on]:text-acc-2">Compare@if(s.compare().length){<i class="bd font-body text-[11px] font-extrabold not-italic rounded-[999px] border border-[rgba(245,166,35,.4)] bg-[rgba(245,166,35,.22)] px-[7px] py-[1px] text-acc-2">{{s.compare().length}}</i>}</a>
        <a routerLink="/about" routerLinkActive="on" (click)="open.set(false)" class="flex items-center gap-[8px] border-b border-line px-[2px] py-[14px] font-display text-[18px] font-bold text-white [&.on]:text-acc-2">About</a>
      </nav>
      <a routerLink="/properties" class="btn btn-primary btn-block mt-[16px]" (click)="open.set(false)">Browse listings</a>
    </div>
  </header>

  @if(s.toast()){<div class="toast fixed bottom-[22px] left-1/2 z-[4000] max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-[999px] border border-acc bg-[#16203c] px-[20px] py-[12px] text-center text-[13.5px] font-semibold text-white shadow-[0_18px_40px_rgba(0,0,0,.6)]" role="status" aria-live="polite">{{s.toast()}}</div>}

  <main id="main"><router-outlet/></main>

  <footer class="mt-[40px] border-t border-line bg-bg-2">
    <div class="wrap foot grid gap-[24px] pt-[36px] pb-[28px] min-[820px]:grid-cols-[1.4fr_.8fr_1fr] min-[820px]:items-start min-[820px]:gap-[32px] min-[820px]:pt-[44px] min-[820px]:pb-[36px]">
      <div class="fcol">
        <a routerLink="/" class="logo inline-flex shrink-0 items-center gap-[10px] font-display text-[17px] font-extrabold tracking-[-.02em] text-white">
          <span class="mark grid h-[26px] w-[26px] shrink-0 place-items-center rounded-[8px] bg-[linear-gradient(135deg,#ffbf47,#c77d0a)] text-[#16203c] shadow-[0_0_18px_rgba(245,166,35,.45)]" aria-hidden="true">
            <svg class="h-[17px] w-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/></svg>
          </span>
          <span class="word">Dream<span class="text-acc">Home</span></span>
        </a>
        <p class="small mt-[12px] max-w-[44ch] text-mut">A property search front end built with Angular, HttpClient and RxJS. Listings are sample data; maps and location search are live OpenStreetMap.</p>
      </div>
      <nav class="fnav flex flex-wrap gap-x-[22px] gap-y-[8px] text-[14px] font-semibold" aria-label="Footer">
        <a routerLink="/properties" class="text-[#dfe6ff] hover:text-acc-2">Properties</a>
        <a routerLink="/favourites" class="text-[#dfe6ff] hover:text-acc-2">Saved</a>
        <a routerLink="/compare" class="text-[#dfe6ff] hover:text-acc-2">Compare</a>
        <a routerLink="/about" class="text-[#dfe6ff] hover:text-acc-2">About &amp; credits</a>
      </nav>
      <div class="fmeta small flex flex-col gap-[6px] text-[12px] text-[#6f6f7b] min-[820px]:items-end min-[820px]:text-right">
        <span>Map data © <a class="link" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors</span>
        <span>Photos from Wikimedia Commons · <a routerLink="/about" class="link">credits</a></span>
      </div>
    </div>
  </footer>`
})
export class App {
  open = signal(false);
  scrolled = signal(false);
  s = inject(Store);
  private doc = inject(DOCUMENT);

  constructor() {
    effect(() => {
      const isOpen = this.open();
      this.doc.body.style.overflow = isOpen ? 'hidden' : '';
    });
  }

  @HostListener('window:scroll')
  onScroll() { this.scrolled.set(this.doc.defaultView!.scrollY > 8); }

  @HostListener('document:keydown.escape')
  onEsc() { this.open.set(false); }
}
