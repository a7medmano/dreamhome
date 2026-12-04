import { Injectable, signal, effect } from '@angular/core';
const load = (k:string):number[] => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } };
@Injectable({ providedIn:'root' })
export class Store {
  favs = signal<number[]>(load('dh_favs'));
  compare = signal<number[]>(load('dh_cmp'));
  toast = signal('');
  constructor(){
    effect(() => { try { localStorage.setItem('dh_favs', JSON.stringify(this.favs())); } catch {} });
    effect(() => { try { localStorage.setItem('dh_cmp', JSON.stringify(this.compare())); } catch {} });
  }
  isFav = (id:number) => this.favs().includes(id);
  toggleFav(id:number){ this.favs.update(f => f.includes(id) ? f.filter(x=>x!==id) : [...f,id]); }
  inCmp = (id:number) => this.compare().includes(id);
  toggleCmp(id:number){
    if (this.inCmp(id)) { this.compare.update(c => c.filter(x=>x!==id)); return; }
    if (this.compare().length >= 3) { this.say('You can compare up to 3 properties.'); return; }
    this.compare.update(c => [...c,id]);
  }
  say(m:string){ this.toast.set(m); setTimeout(() => this.toast.set(''), 2500); }
}
export const money = (n:number) => 'EGP ' + n.toLocaleString('en-US');
