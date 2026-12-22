import { Injectable, signal, effect, inject } from '@angular/core';
import { Favourites } from './favourites';

const load = (k:string):number[] => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } };

@Injectable({ providedIn:'root' })
export class Store {
  private api = inject(Favourites);
  /** The shortlist is mirrored in localStorage so the hearts paint instantly, and kept on the server. */
  favs = signal<number[]>(load('dh_favs'));
  compare = signal<number[]>(load('dh_cmp'));
  toast = signal('');
  constructor(){
    effect(() => { try { localStorage.setItem('dh_favs', JSON.stringify(this.favs())); } catch {} });
    effect(() => { try { localStorage.setItem('dh_cmp', JSON.stringify(this.compare())); } catch {} });
    this.api.ids().subscribe(ids => { if (ids.length) this.favs.set(ids); });
  }
  isFav = (id:number) => this.favs().includes(id);
  toggleFav(id:number){
    const on = !this.isFav(id);
    this.favs.update(f => on ? [...f, id] : f.filter(x => x !== id));
    (on ? this.api.add(id) : this.api.remove(id)).subscribe();
  }
  inCmp = (id:number) => this.compare().includes(id);
  toggleCmp(id:number){
    if (this.inCmp(id)) { this.compare.update(c => c.filter(x=>x!==id)); return; }
    if (this.compare().length >= 3) { this.say('You can compare up to 3 properties.'); return; }
    this.compare.update(c => [...c, id]);
  }
  clearFavs(){ this.favs.set([]); this.api.clear().subscribe(); }
  say(m:string){ this.toast.set(m); setTimeout(() => this.toast.set(''), 2500); }
}
export const money = (n:number) => 'EGP ' + n.toLocaleString('en-US');
