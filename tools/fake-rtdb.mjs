// A tiny stand-in for the Firebase Realtime Database REST API, only for testing online play
// on a computer: node tools/fake-rtdb.mjs 8790   (then set localStorage 'quizmaster:db').
import http from 'node:http';

let db = null;
const clients = new Set(); // { res, parts }
const split = (p) => p.replace(/^\/|\.json$/g, '').split('/').filter(Boolean);
const getIn = (o, parts) => parts.reduce((x, k) => (x && typeof x === 'object' ? x[k] ?? null : null), o);
function setIn(root, parts, value) {
  if (!parts.length) return value;
  const out = root && typeof root === 'object' ? { ...root } : {};
  const [k, ...rest] = parts;
  const v = setIn(out[k], rest, value);
  if (v === null || v === undefined) delete out[k]; else out[k] = v;
  return Object.keys(out).length ? out : null;
}
function notify(parts, value, kind) {
  for (const c of clients) {
    const p = c.parts;
    const under = parts.slice(0, p.length).join('/') === p.join('/');
    const over = p.slice(0, parts.length).join('/') === parts.join('/');
    if (under) c.res.write(`event: ${kind}\ndata: ${JSON.stringify({ path: `/${parts.slice(p.length).join('/')}`, data: value })}\n\n`);
    else if (over) c.res.write(`event: put\ndata: ${JSON.stringify({ path: '/', data: getIn(db, p) })}\n\n`);
  }
}
http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,PUT,PATCH,DELETE,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.end();
  const parts = split(new URL(req.url, 'http://x').pathname);
  if (req.method === 'GET' && (req.headers.accept || '').includes('text/event-stream')) {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
    res.write(`event: put\ndata: ${JSON.stringify({ path: '/', data: getIn(db, parts) })}\n\n`);
    const c = { res, parts };
    clients.add(c);
    req.on('close', () => clients.delete(c));
    return;
  }
  if (req.method === 'GET') return res.end(JSON.stringify(getIn(db, parts)));
  let body = '';
  req.on('data', (d) => { body += d; });
  req.on('end', () => {
    const v = body ? JSON.parse(body) : null;
    if (req.method === 'PUT') { db = setIn(db, parts, v); notify(parts, v, 'put'); }
    else if (req.method === 'PATCH') { for (const [k, x] of Object.entries(v)) db = setIn(db, [...parts, ...k.split('/')], x); notify(parts, v, 'patch'); }
    else if (req.method === 'DELETE') { db = setIn(db, parts, null); notify(parts, null, 'put'); }
    res.end(new URL(req.url, 'http://x').searchParams.get('print') === 'silent' ? '' : body);
  });
}).listen(Number(process.argv[2] || 8790));
