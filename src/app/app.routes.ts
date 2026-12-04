import { Routes } from '@angular/router';
import { Home } from './pages/home';
import { Properties } from './pages/properties';
import { Detail } from './pages/detail';
import { Favs, Compare } from './pages/lists';
import { About, NotFound } from './pages/static';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'properties', component: Properties },
  { path: 'properties/:id', component: Detail },
  { path: 'favourites', component: Favs },
  { path: 'compare', component: Compare },
  { path: 'about', component: About },
  { path: '**', component: NotFound },
];
