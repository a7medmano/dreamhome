import { RenderMode, ServerRoute } from '@angular/ssr';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Ids of the sample listings, read at build time so every detail page is prerendered. */
function listingIds(): { id: string }[] {
  const file = join(process.cwd(), 'public', 'data', 'listings.json');
  return (JSON.parse(readFileSync(file, 'utf8')) as { id: number }[]).map(l => ({ id: String(l.id) }));
}

export const serverRoutes: ServerRoute[] = [
  { path: 'properties/:id', renderMode: RenderMode.Prerender, getPrerenderParams: async () => listingIds() },
  { path: 'favourites', renderMode: RenderMode.Client },
  { path: 'compare', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Prerender },
];
