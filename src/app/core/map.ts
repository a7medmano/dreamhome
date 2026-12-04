import type * as Leaflet from 'leaflet';


export type LeafletNs = typeof Leaflet;
let lib: Promise<LeafletNs> | undefined;

/** Leaflet touches `window` on import, so it is loaded in the browser only, when a map is first needed. */
export function loadLeaflet(): Promise<LeafletNs> {
  if (typeof window === 'undefined') return new Promise<LeafletNs>(() => {}); // server: never resolves, no map is drawn
  return (lib ??= import('leaflet').then(m => ((m as any).default ?? m) as LeafletNs));
}

export function makeMap(L: LeafletNs, el: HTMLElement, center: [number, number], zoom: number) {
  const m = L.map(el, { zoomControl: true, scrollWheelZoom: false, attributionControl: true }).setView(center, zoom);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',
  }).addTo(m);
  return m;
}

export const pin = (L: LeafletNs, m: Leaflet.Map, lat: number, lng: number, label?: string) => {
  const mk = L.circleMarker([lat, lng], {
    radius: 9, color: '#ffd27a', weight: 2, fillColor: '#f5a623', fillOpacity: 1,
  }).addTo(m);
  if (label) mk.bindPopup(label);
  return mk;
};
