// QuizMaster — minimal Firebase Realtime Database client using its REST API (no SDK).
// Reads and writes with fetch; live updates with EventSource (server-sent events).

import { dbUrl } from './config.js';

const url = (path) => `${dbUrl()}/${path}.json`;

async function call(method, path, body) {
  const res = await fetch(url(path) + (method === 'GET' ? '' : '?print=silent'), {
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`rtdb ${method} ${res.status}`);
  if (method !== 'GET') return null;
  return res.json();
}

export const get = (path) => call('GET', path);
export const put = (path, value) => call('PUT', path, value);
export const patch = (path, value) => call('PATCH', path, value);
export const remove = (path) => call('DELETE', path);

function setIn(root, parts, value) {
  if (!parts.length) return value;
  const out = root && typeof root === 'object' ? { ...root } : {};
  const [k, ...rest] = parts;
  const v = setIn(out[k], rest, value);
  if (v === null || v === undefined) delete out[k]; else out[k] = v;
  return Object.keys(out).length ? out : null;
}

/**
 * Listen to a path. cb(value) is called with the whole current value every time it changes.
 * If the connection drops (weak signal, the phone locked, the app went to the background) it
 * reconnects by itself and starts again from a fresh copy of the data. onStatus('lost' | 'ok')
 * reports the connection state. Returns a function that stops listening.
 */
export function listen(path, cb, onStatus = () => {}) {
  let data = null;
  let es = null;
  let closed = false;
  let retry = 0;
  let timer = 0;
  let lost = false;
  const setLost = (v) => { if (v !== lost) { lost = v; onStatus(v ? 'lost' : 'ok'); } };
  const apply = (kind) => (e) => {
    try {
      const msg = JSON.parse(e.data);
      const parts = msg.path.split('/').filter(Boolean);
      if (kind === 'put') data = setIn(data, parts, msg.data);
      else for (const [k, v] of Object.entries(msg.data || {})) data = setIn(data, [...parts, ...k.split('/').filter(Boolean)], v);
      retry = 0;
      setLost(false);
      cb(data);
    } catch { /* ignore a malformed message */ }
  };
  const open = () => {
    clearTimeout(timer);
    if (closed) return;
    if (es) es.close();
    es = new EventSource(url(path));
    es.addEventListener('put', apply('put'));
    es.addEventListener('patch', apply('patch'));
    es.addEventListener('cancel', () => { setLost(true); reopen(); });
    es.onerror = () => { setLost(true); if (es.readyState === EventSource.CLOSED) reopen(); };
  };
  const reopen = () => {
    if (closed) return;
    clearTimeout(timer);
    timer = setTimeout(open, Math.min(15000, 1000 * 2 ** retry++));
  };
  const onVisible = () => { if (document.visibilityState === 'visible' && (!es || es.readyState === EventSource.CLOSED || lost)) { retry = 0; open(); } };
  const onOnline = () => { retry = 0; open(); };
  const onOffline = () => setLost(true);
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);
  open();
  return () => {
    closed = true;
    clearTimeout(timer);
    if (es) es.close();
    document.removeEventListener('visibilitychange', onVisible);
    window.removeEventListener('online', onOnline);
    window.removeEventListener('offline', onOffline);
  };
}

/** Like put/patch/remove but tries again a few times if the network fails. */
export async function retrying(fn, tries = 4) {
  for (let i = 0; ; i++) {
    try { return await fn(); } catch (e) {
      if (i >= tries - 1) throw e;
      await new Promise((r) => setTimeout(r, 700 * (i + 1)));
    }
  }
}
