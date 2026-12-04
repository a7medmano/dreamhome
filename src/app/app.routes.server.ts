import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * Property detail pages render in the browser: prerendering one page per listing
 * (60 of them) added about 96 seconds to every build for little gain, since the
 * pages are client data anyway. Deep links are covered by the rewrite in
 * vercel.json, which serves index.csr.html and lets the router take over.
 */
export const serverRoutes: ServerRoute[] = [
  { path: 'properties/:id', renderMode: RenderMode.Client },
  { path: 'favourites', renderMode: RenderMode.Client },
  { path: 'compare', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Prerender },
];
