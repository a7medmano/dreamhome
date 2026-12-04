import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, map, catchError } from 'rxjs';
import { algolia } from '../../environments/algolia';

/**
 * Keyword search through Algolia's REST API (Search-only key). It returns the ids of matching listings,
 * ranked by Algolia with typo tolerance. When Algolia is not configured, or a request fails, it returns
 * null and the Signal Store falls back to its local keyword match.
 */
@Injectable({ providedIn: 'root' })
export class AlgoliaSearch {
  private http = inject(HttpClient);
  readonly enabled = !!(algolia.appId && algolia.searchKey);

  ids(q: string): Observable<number[] | null> {
    if (!this.enabled || !q.trim()) return of(null);
    const url = `https://${algolia.appId}-dsn.algolia.net/1/indexes/${algolia.index}/query`;
    return this.http.post<{ hits: { objectID: string }[] }>(
      url,
      { query: q.trim(), hitsPerPage: 100, attributesToRetrieve: ['objectID'], attributesToHighlight: [] },
      { headers: { 'X-Algolia-Application-Id': algolia.appId, 'X-Algolia-API-Key': algolia.searchKey } },
    ).pipe(map(r => r.hits.map(h => +h.objectID)), catchError(() => of(null)));
  }
}
