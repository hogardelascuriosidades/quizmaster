// QuizMaster — progress backup as a text code. Nothing is uploaded: the code is the whole save,
// compressed, so it can be kept in Notes or sent to yourself and pasted on another phone.

import { defaultState } from '../storage.js';

const b64url = (bytes) => {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromB64url = (str) => {
  const s = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
};

async function pipe(bytes, Stream, format) {
  const stream = new Blob([bytes]).stream().pipeThrough(new Stream(format));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** Make a backup code from a saved state. */
export async function makeCode(state) {
  const raw = new TextEncoder().encode(JSON.stringify(state));
  if (typeof CompressionStream === 'function') {
    try { return `QM1.${b64url(await pipe(raw, CompressionStream, 'gzip'))}`; } catch { /* fall back */ }
  }
  return `QM0.${b64url(raw)}`;
}

/** Read a backup code. Returns the saved state, or throws if the code is not valid. */
export async function readCode(code) {
  const clean = String(code || '').replace(/\s+/g, '');
  const m = /^QM([01])\.([A-Za-z0-9_-]+)$/.exec(clean);
  if (!m) throw new Error('format');
  let bytes = fromB64url(m[2]);
  if (m[1] === '1') {
    if (typeof DecompressionStream !== 'function') throw new Error('unsupported');
    bytes = await pipe(bytes, DecompressionStream, 'gzip');
  }
  const data = JSON.parse(new TextDecoder().decode(bytes));
  const base = defaultState();
  if (!data || typeof data !== 'object' || data.v !== base.v || !data.profile || !data.progress || !data.stats) throw new Error('content');
  return data;
}
