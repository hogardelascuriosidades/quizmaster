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
 * Returns a function that stops listening. onError(err) is called if the connection fails.
 */
export function listen(path, cb, onError = () => {}) {
  let data = null;
  const es = new EventSource(url(path));
  const apply = (kind) => (e) => {
    try {
      const msg = JSON.parse(e.data);
      const parts = msg.path.split('/').filter(Boolean);
      if (kind === 'put') data = setIn(data, parts, msg.data);
      else for (const [k, v] of Object.entries(msg.data || {})) data = setIn(data, [...parts, ...k.split('/').filter(Boolean)], v);
      cb(data);
    } catch (err) { onError(err); }
  };
  es.addEventListener('put', apply('put'));
  es.addEventListener('patch', apply('patch'));
  es.addEventListener('cancel', () => onError(new Error('cancel')));
  es.onerror = () => { if (es.readyState === EventSource.CLOSED) onError(new Error('closed')); };
  return () => es.close();
}
