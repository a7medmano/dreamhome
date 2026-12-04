import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, map, delay, catchError, shareReplay, MonoTypeOperatorFunction } from 'rxjs';

export interface Listing { id:number; title:string; city:string; area:string; lat:number; lng:number; purpose:'sale'|'rent'; type:string; price:number; beds:number; baths:number; size:number; year:number; furnished:boolean; amenities:string[]; images:string[]; agent:number; description:string; photo?:{artist:string;license:string;url:string;title:string}; }
export interface Agent { id:number; name:string; role:string; languages:string[]; }
export interface Credit { file:string; title:string; artist:string; license:string; url:string; }
export interface Place { display_name:string; lat:string; lon:string; }

/** Responsive WebP srcset for a photo path like "img/p-085.jpg" (480w and 980w variants sit next to it). */
export function photoSrcset(jpg: string): string {
  const base = jpg.replace(/\.jpg$/, '');
  return `${base}-480.webp 480w, ${base}-980.webp 980w`;
}

@Injectable({ providedIn:'root' })
export class Api {
  private http = inject(HttpClient);
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  /** Short pause in the browser so the loading skeletons are visible. Skipped when prerendering so the HTML carries the listings. */
  private pause = <T>(): MonoTypeOperatorFunction<T> => (this.browser ? delay<T>(450) : (o: Observable<T>) => o);
  private all$ = this.http.get<Listing[]>('/data/listings.json').pipe(this.pause(), shareReplay(1));
  /** Sample listings. No free listings API with Egypt coverage works without a key. */
  listings(): Observable<Listing[]> { return this.all$; }
  listing(id:number) { return this.all$.pipe(map(l => l.find(x => x.id === id))); }
  agents() { return this.http.get<Agent[]>('/data/agents.json'); }
  credits() { return this.http.get<Credit[]>('/data/credits.json'); }
  /** Live Nominatim (OpenStreetMap) geocoding */
  search(q:string): Observable<Place[]> {
    const p = new HttpParams().set('q', q).set('format','json').set('limit','5').set('countrycodes','eg').set('accept-language','en');
    return this.http.get<Place[]>('https://nominatim.openstreetmap.org/search', { params:p }).pipe(catchError(() => of([])));
  }
  reverse(lat:number, lng:number): Observable<string|null> {
    const p = new HttpParams().set('lat',lat).set('lon',lng).set('format','json').set('accept-language','en');
    return this.http.get<{display_name?:string}>('https://nominatim.openstreetmap.org/reverse', { params:p }).pipe(map(r => r.display_name ?? null), catchError(() => of(null)));
  }
}
