import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, map, delay, catchError, shareReplay } from 'rxjs';

export interface Listing { id:number; title:string; city:string; area:string; lat:number; lng:number; purpose:'sale'|'rent'; type:string; price:number; beds:number; baths:number; size:number; year:number; furnished:boolean; amenities:string[]; images:string[]; agent:number; description:string; photo?:{artist:string;license:string;url:string;title:string}; }
export interface Agent { id:number; name:string; role:string; languages:string[]; }
export interface Credit { file:string; title:string; artist:string; license:string; url:string; }
export interface Place { display_name:string; lat:string; lon:string; }

@Injectable({ providedIn:'root' })
export class Api {
  private http = inject(HttpClient);
  private all$ = this.http.get<Listing[]>('data/listings.json').pipe(delay(450), shareReplay(1));
  /** Sample listings. No free listings API with Egypt coverage works without a key. */
  listings(): Observable<Listing[]> { return this.all$; }
  listing(id:number) { return this.all$.pipe(map(l => l.find(x => x.id === id))); }
  agents() { return this.http.get<Agent[]>('data/agents.json'); }
  credits() { return this.http.get<Credit[]>('data/credits.json'); }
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
