import { RenderMode, ServerRoute } from '@angular/ssr';

// The site is one page; render it to static HTML at build time (no server needed on GitHub Pages).
export const serverRoutes: ServerRoute[] = [{ path: '**', renderMode: RenderMode.Prerender }];
