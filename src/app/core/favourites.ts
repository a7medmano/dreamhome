import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, map, catchError } from 'rxjs';
import { Api } from './api';

/** A stable id for this browser, so the shortlist is stored server-side without an account. */
function clientKey(): string {
  const key = 'dh_client';
  try {
    const existing = localStorage.getItem(key);
    if (existing) return existing;
    const id = crypto.randomUUID();
    localStorage.setItem(key, id);
    return id;
  } catch {
    return 'anonymous';
  }
}

@Injectable({ providedIn: 'root' })
export class Favourites {
  private http = inject(HttpClient);
  private base = inject(Api).base;
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  private clientId = this.browser ? clientKey() : '';

  /** Saved listing ids, newest last. Falls back to an empty list when the API is unreachable. */
  ids(): Observable<number[]> {
    if (!this.browser) return of([]);
    const params = new HttpParams().set('clientId', this.clientId);
    return this.http.get<{ ids: number[] }>(`${this.base}/api/favourites`, { params })
      .pipe(map(r => r.ids), catchError(() => of([])));
  }

  add(listingId: number): Observable<unknown> {
    return this.http.post(`${this.base}/api/favourites`, { clientId: this.clientId, listingId })
      .pipe(catchError(() => of(null)));
  }

  remove(listingId: number): Observable<unknown> {
    const params = new HttpParams().set('clientId', this.clientId);
    return this.http.delete(`${this.base}/api/favourites/${listingId}`, { params })
      .pipe(catchError(() => of(null)));
  }

  clear(): Observable<unknown> {
    const params = new HttpParams().set('clientId', this.clientId);
    return this.http.delete(`${this.base}/api/favourites`, { params }).pipe(catchError(() => of(null)));
  }
}
