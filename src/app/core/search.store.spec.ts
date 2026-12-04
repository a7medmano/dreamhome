import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { readFileSync } from 'node:fs';
import { Api, Listing, photoSrcset } from './api';
import { SearchStore, applyFilters, distanceKm, emptyFilters, PAGE_SIZE } from './search.store';

const data: Listing[] = JSON.parse(readFileSync('public/data/listings.json', 'utf8'));
const f = (o: Partial<typeof emptyFilters> = {}) => ({ ...emptyFilters, ...o });

describe('sample data', () => {
  it('has 60 listings with unique ids and one photo each', () => {
    expect(data.length).toBe(60);
    expect(new Set(data.map(d => d.id)).size).toBe(60);
    expect(new Set(data.map(d => d.images[0])).size).toBe(60);
  });
});

describe('applyFilters', () => {
  it('returns everything with empty filters', () => {
    expect(applyFilters(data, f(), null, 'new').length).toBe(60);
  });
  it('filters by purpose and city', () => {
    const r = applyFilters(data, f({ purpose: 'sale', city: 'Giza' }), null, 'new');
    expect(r.length).toBeGreaterThan(0);
    expect(r.every(p => p.purpose === 'sale' && p.city === 'Giza')).toBe(true);
  });
  it('applies price range, beds and size as minimums', () => {
    const r = applyFilters(data, f({ min: 1_000_000, max: 5_000_000, beds: 3, size: 150 }), null, 'new');
    expect(r.every(p => p.price >= 1_000_000 && p.price <= 5_000_000 && p.beds >= 3 && p.size >= 150)).toBe(true);
  });
  it('"built in or after" keeps only newer buildings', () => {
    const r = applyFilters(data, f({ year: 2018 }), null, 'new');
    expect(r.length).toBeLessThan(60);
    expect(r.every(p => p.year >= 2018)).toBe(true);
  });
  it('amenities require ALL chosen items', () => {
    const r = applyFilters(data, f({ amenities: ['Gym', 'Elevator'] }), null, 'new');
    expect(r.every(p => p.amenities.includes('Gym') && p.amenities.includes('Elevator'))).toBe(true);
    expect(r.length).toBeLessThanOrEqual(applyFilters(data, f({ amenities: ['Gym'] }), null, 'new').length);
  });
  it('keyword search matches every word across title, area, city and amenities', () => {
    const r = applyFilters(data, f({ q: 'zamalek studio' }), null, 'new');
    expect(r.length).toBeGreaterThan(0);
    expect(r.every(p => /zamalek/i.test(p.title + p.area) && /studio/i.test(p.title + p.type))).toBe(true);
    expect(applyFilters(data, f({ q: 'zzzz-no-match' }), null, 'new')).toEqual([]);
  });
  it('sorts by price within purpose and by size', () => {
    const asc = applyFilters(data, f({ purpose: 'sale' }), null, 'pa').map(p => p.price);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    const big = applyFilters(data, f(), null, 'sd').map(p => p.size);
    expect(big).toEqual([...big].sort((a, b) => b - a));
  });
  it('map-centre search keeps listings within 30 km', () => {
    const c = { lat: 30.0444, lng: 31.2357 };
    const r = applyFilters(data, f(), c, 'new');
    expect(r.length).toBeGreaterThan(0);
    expect(r.every(p => distanceKm(c.lat, c.lng, p.lat, p.lng) <= 30)).toBe(true);
  });
});

describe('distanceKm', () => {
  it('is 0 for the same point and about 111 km per degree of latitude', () => {
    expect(distanceKm(30, 31, 30, 31)).toBe(0);
    expect(distanceKm(30, 31, 31, 31)).toBeGreaterThan(110);
    expect(distanceKm(30, 31, 31, 31)).toBeLessThan(112);
  });
});

describe('photoSrcset', () => {
  it('builds 480w and 980w WebP candidates from a jpg path', () => {
    expect(photoSrcset('img/p-085.jpg')).toBe('img/p-085-480.webp 480w, img/p-085-980.webp 980w');
  });
});

describe('SearchStore', () => {
  let st: InstanceType<typeof SearchStore>;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [{ provide: Api, useValue: { listings: () => of(data) } }] });
    st = TestBed.inject(SearchStore);
  });

  it('paginates results by PAGE_SIZE', () => {
    expect(st.shown().length).toBe(60);
    expect(st.pageItems().length).toBe(PAGE_SIZE);
  });
  it('round-trips filters through URL query params', () => {
    const q = new URLSearchParams({ city: 'Giza', purpose: 'sale', am: 'Gym', sort: 'pd' });
    st.fromQuery(q);
    expect(st.city()).toBe('Giza');
    expect(st.amenities()).toEqual(['Gym']);
    const out = st.toQuery();
    expect(out['city']).toBe('Giza');
    expect(out['sort']).toBe('pd');
    expect(st.shown().every(p => p.city === 'Giza' && p.purpose === 'sale' && p.amenities.includes('Gym'))).toBe(true);
  });
});
