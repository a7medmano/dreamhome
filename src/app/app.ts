import { DOCUMENT } from '@angular/common';
import { Component, HostListener, effect, inject, signal } from '@angular/core';
import { Store } from './core/store';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
  <a class="skip" href="#main">Skip to content</a>

  <header [class.scrolled]="scrolled()">
    <div class="wrap bar">
      <a routerLink="/" class="logo" (click)="open.set(false)" aria-label="DreamHome home">
        <span class="mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/></svg>
        </span>
        <span class="word">Dream<span>Home</span></span>
      </a>

      <nav class="desk" aria-label="Main">
        <a routerLink="/" routerLinkActive="on" [routerLinkActiveOptions]="{exact:true}">Home</a>
        <a routerLink="/properties" routerLinkActive="on">Properties</a>
        <a routerLink="/favourites" routerLinkActive="on">Saved@if(s.favs().length){<i class="bd">{{s.favs().length}}</i>}</a>
        <a routerLink="/compare" routerLinkActive="on">Compare@if(s.compare().length){<i class="bd">{{s.compare().length}}</i>}</a>
        <a routerLink="/about" routerLinkActive="on">About</a>
      </nav>

      <a routerLink="/properties" class="btn btn-ghost btn-sm cta">Browse listings</a>

      <button class="burger" type="button" (click)="open.set(!open())" [attr.aria-expanded]="open()" aria-controls="mnav" aria-label="Menu">
        @if(open()){
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
        } @else {
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        }
      </button>
    </div>

    <div class="drawer" id="mnav" [class.open]="open()">
      <nav aria-label="Mobile">
        <a routerLink="/" routerLinkActive="on" [routerLinkActiveOptions]="{exact:true}" (click)="open.set(false)">Home</a>
        <a routerLink="/properties" routerLinkActive="on" (click)="open.set(false)">Properties</a>
        <a routerLink="/favourites" routerLinkActive="on" (click)="open.set(false)">Saved@if(s.favs().length){<i class="bd">{{s.favs().length}}</i>}</a>
        <a routerLink="/compare" routerLinkActive="on" (click)="open.set(false)">Compare@if(s.compare().length){<i class="bd">{{s.compare().length}}</i>}</a>
        <a routerLink="/about" routerLinkActive="on" (click)="open.set(false)">About</a>
      </nav>
      <a routerLink="/properties" class="btn btn-primary btn-block" (click)="open.set(false)">Browse listings</a>
    </div>
  </header>

  @if(s.toast()){<div class="toast" role="status" aria-live="polite">{{s.toast()}}</div>}

  <main id="main"><router-outlet/></main>

  <footer>
    <div class="wrap foot">
      <div class="fcol">
        <a routerLink="/" class="logo sm">
          <span class="mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/></svg>
          </span>
          <span class="word">Dream<span>Home</span></span>
        </a>
        <p class="small">A property search front end built with Angular, HttpClient and RxJS. Listings are sample data; maps and location search are live OpenStreetMap.</p>
      </div>
      <nav class="fnav" aria-label="Footer">
        <a routerLink="/properties">Properties</a>
        <a routerLink="/favourites">Saved</a>
        <a routerLink="/compare">Compare</a>
        <a routerLink="/about">About &amp; credits</a>
      </nav>
      <div class="fmeta small">
        <span>Map data © <a class="link" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors</span>
        <span>Photos from Wikimedia Commons · <a routerLink="/about" class="link">credits</a></span>
      </div>
    </div>
  </footer>`,
  styles: [`
  .skip{position:fixed;top:-60px;left:12px;z-index:5000;background:var(--acc);color:#fff;padding:10px 16px;border-radius:0 0 12px 12px;font-weight:700;transition:top .2s}
  .skip:focus{top:0}

  header{position:sticky;top:0;z-index:1200;background:rgba(11,18,64,.8);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-bottom:1px solid transparent;transition:border-color .3s}
  header.scrolled{border-bottom-color:var(--line)}
  .bar{display:flex;align-items:center;gap:14px;height:62px}

  .logo{display:inline-flex;align-items:center;gap:10px;font-family:var(--ff-d);font-weight:800;font-size:19px;letter-spacing:-.02em;color:#fff;flex:0 0 auto}
  .logo.sm{font-size:17px}
  .logo .word span{color:var(--acc)}
  .mark{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:linear-gradient(135deg,#ffbf47,#c77d0a);box-shadow:0 0 18px rgba(245,166,35,.45);color:#16203c;flex:0 0 auto}
  .logo.sm .mark{width:26px;height:26px;border-radius:8px}
  .mark svg{width:17px;height:17px}

  nav.desk{display:none}
  .burger{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;border:1px solid var(--line);background:#0d1650;cursor:pointer;margin-left:auto}
  .burger svg{width:20px;height:20px}
  .burger:hover{border-color:var(--acc)}
  .cta{display:none}

  .drawer{display:none;position:absolute;top:100%;left:0;right:0;background:#0b1240;border-bottom:1px solid var(--line);padding:10px var(--gut) 20px}
  .drawer.open{display:block}
  .drawer nav{display:flex;flex-direction:column;padding-block:6px}
  .drawer nav a{padding:14px 2px;border-bottom:1px solid var(--line);font-family:var(--ff-d);font-weight:700;font-size:18px;color:#fff;display:flex;align-items:center;gap:8px}
  .drawer nav a.on{color:var(--acc-2)}
  .drawer .btn{margin-top:16px}

  .bd{font-family:var(--ff-b);font-style:normal;font-size:11px;font-weight:800;background:rgba(245,166,35,.22);color:var(--acc-2);border:1px solid rgba(245,166,35,.4);border-radius:999px;padding:1px 7px}

  .toast{position:fixed;bottom:22px;left:50%;transform:translateX(-50%);z-index:4000;background:#16203c;border:1px solid var(--acc);color:#fff;padding:12px 20px;border-radius:999px;box-shadow:0 18px 40px rgba(0,0,0,.6);font-size:13.5px;font-weight:600;max-width:calc(100vw - 32px);text-align:center}

  footer{border-top:1px solid var(--line);margin-top:40px;background:var(--bg-2)}
  .foot{display:grid;gap:24px;padding-block:36px 28px}
  .fcol p{margin-top:12px;max-width:44ch;color:var(--mut)}
  .fnav{display:flex;flex-wrap:wrap;gap:8px 22px;font-weight:600;font-size:14px}
  .fnav a{color:#dfe6ff}
  .fnav a:hover{color:var(--acc-2)}
  .fmeta{display:flex;flex-direction:column;gap:6px;color:#6f6f7b;font-size:12px}

  @media(min-width:820px){
    .bar{height:72px;gap:24px}
    nav.desk{display:flex;align-items:center;gap:26px;margin-left:auto;font-weight:600;font-size:14.5px}
    nav.desk a{color:#dfe6ff;position:relative;display:inline-flex;align-items:center;gap:6px;padding-block:6px;transition:color .2s}
    nav.desk a::after{content:"";position:absolute;left:0;right:100%;bottom:0;height:2px;background:var(--acc);transition:right .25s var(--ease);border-radius:2px}
    nav.desk a:hover{color:#fff}
    nav.desk a:hover::after{right:0}
    nav.desk a.on{color:var(--acc-2)}
    nav.desk a.on::after{right:0}
    .cta{display:inline-flex;margin-left:6px}
    .burger,.drawer{display:none!important}
    .foot{grid-template-columns:1.4fr .8fr 1fr;align-items:start;gap:32px;padding-block:44px 36px}
    .fmeta{text-align:right;align-items:flex-end}
  }`]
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
