import * as L from 'leaflet';

export function makeMap(el: HTMLElement, center: [number, number], zoom: number) {
  const m = L.map(el, { zoomControl: true, scrollWheelZoom: false, attributionControl: true }).setView(center, zoom);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',
  }).addTo(m);
  return m;
}

export const pin = (m: L.Map, lat: number, lng: number, label?: string) => {
  const mk = L.circleMarker([lat, lng], {
    radius: 9, color: '#c4b5fd', weight: 2, fillColor: '#8b5cf6', fillOpacity: 1,
  }).addTo(m);
  if (label) mk.bindPopup(label);
  return mk;
};

export { L };
