// QuizMaster — tiny hash router. URLs look like  #/game?mode=classic
// Each screen module exports { tab, render(view, params) } and render may return a cleanup function.

const routes = new Map();
let cleanup = null;
let onChange = () => {};
let memo = {}; // params that can't live in a URL (e.g. a finished game summary)

export function register(name, screen) { routes.set(name, screen); }
export function onRoute(fn) { onChange = fn; }

export function parse(hash = location.hash) {
  const raw = hash.replace(/^#\/?/, '');
  const [name, query = ''] = raw.split('?');
  const params = Object.fromEntries(new URLSearchParams(query));
  return { name: name || 'home', params };
}

export function go(name, params = {}, { replace = false, state = null } = {}) {
  const simple = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && typeof v !== 'object'));
  const q = new URLSearchParams(simple).toString();
  const hash = `#/${name}${q ? `?${q}` : ''}`;
  memo = state ? { [hash]: state } : {};
  if (location.hash === hash) render();
  else if (replace) { history.replaceState(null, '', hash); render(); }
  else location.hash = hash;
}

export function back(fallback = 'home') {
  if (history.length > 1) history.back();
  else go(fallback, {}, { replace: true });
}

export async function render() {
  const { name, params } = parse();
  const screen = routes.get(name) || routes.get('home');
  if (cleanup) { try { cleanup(); } catch { /* ignore */ } cleanup = null; }
  const view = document.getElementById('view');
  view.className = 'view';
  view.innerHTML = '';
  window.scrollTo(0, 0);
  onChange(name, screen);
  const res = await screen.render(view, params, memo[location.hash] || null);
  cleanup = typeof res === 'function' ? res : null;
  requestAnimationFrame(() => view.classList.add('view-enter'));
}

export function start() {
  window.addEventListener('hashchange', render);
  return render();
}
