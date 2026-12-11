// Hash router: works on GitHub Pages without server rewrites (#/results/abc?filter=incorrect).
import { useSyncExternalStore } from 'react';

const subscribe = (cb) => { window.addEventListener('hashchange', cb); return () => window.removeEventListener('hashchange', cb); };
const snapshot = () => window.location.hash || '#/';

export function useRoute() {
  const hash = useSyncExternalStore(subscribe, snapshot);
  const [path, qs = ''] = hash.slice(1).split('?');
  const parts = path.split('/').filter(Boolean);
  return { path: '/' + parts.join('/'), parts, query: Object.fromEntries(new URLSearchParams(qs)) };
}

export function navigate(to, { replace = false } = {}) {
  const url = '#' + to;
  if (replace) window.location.replace(url); else window.location.hash = to;
  window.scrollTo(0, 0);
}

export function link(to) { return '#' + to; }
