// QuizMaster — avatar emblems, drawn in SVG so they work offline and stay sharp.

const GLYPHS = {
  planet: '<circle cx="32" cy="32" r="11" fill="#fff" fill-opacity=".92"/><ellipse cx="32" cy="33" rx="20" ry="6" fill="none" stroke="#fff" stroke-width="2.6" transform="rotate(-18 32 33)"/>',
  moon: '<path d="M38 14a18 18 0 1 0 12 30 15 15 0 0 1-12-30z" fill="#fff" fill-opacity=".92"/><circle cx="44" cy="20" r="2" fill="#fff"/>',
  diamond: '<path d="M20 25l6-9h12l6 9-12 21z" fill="#fff" fill-opacity=".92"/><path d="M20 25h24M26 16l6 9 6-9M32 25v21" stroke-width="1.6" stroke="rgba(0,0,0,.25)" fill="none"/>',
  mountain: '<path d="M10 46l15-22 8 11 6-7 15 18z" fill="#fff" fill-opacity=".92"/><path d="M25 24l4 6-4-1-3 3z" fill="rgba(0,0,0,.2)"/><circle cx="45" cy="19" r="4" fill="#fff"/>',
  wave: '<path d="M10 36c5-6 9-6 14 0s9 6 14 0 9-6 14 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M10 26c5-6 9-6 14 0s9 6 14 0 9-6 14 0" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>',
  flame: '<path d="M32 12c2 7 10 10 10 20a10 10 0 0 1-20 0c0-4 2-7 4-9 0 4 2 6 4 6 0-7-2-11 2-17z" fill="#fff" fill-opacity=".92"/>',
  star: '<path d="M32 13l5.6 11.4 12.6 1.8-9.1 8.9 2.1 12.5L32 41.7l-11.2 5.9 2.1-12.5-9.1-8.9 12.6-1.8z" fill="#fff" fill-opacity=".92"/>',
  bolt: '<path d="M35 11 19 35h12l-3 18 16-25H32z" fill="#fff" fill-opacity=".92"/>',
  leaf: '<path d="M16 46c0-18 12-30 32-30 0 20-12 32-30 32" fill="#fff" fill-opacity=".92"/><path d="M18 46 40 24" stroke="rgba(0,0,0,.25)" stroke-width="2" fill="none"/>',
  crown: '<path d="M14 24l9 8 9-14 9 14 9-8-4 22H18z" fill="#fff" fill-opacity=".92"/><circle cx="32" cy="18" r="2.4" fill="#fff"/>',
  eye: '<path d="M10 32s8-12 22-12 22 12 22 12-8 12-22 12-22-12-22-12z" fill="#fff" fill-opacity=".92"/><circle cx="32" cy="32" r="6.5" fill="rgba(0,0,0,.45)"/><circle cx="34" cy="30" r="2" fill="#fff"/>',
  atom: '<circle cx="32" cy="32" r="3.4" fill="#fff"/><g fill="none" stroke="#fff" stroke-width="2.4"><ellipse cx="32" cy="32" rx="20" ry="8"/><ellipse cx="32" cy="32" rx="20" ry="8" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="20" ry="8" transform="rotate(-60 32 32)"/></g>',
};

/** Avatar catalogue. `level` = level needed to unlock; `cost` = coins (0 = free once level reached). */
export const AVATARS = [
  { id: 'planet', name: 'avatar.planet', glyph: 'planet', c: ['#8b5cf6', '#4c1d95'], level: 1, cost: 0 },
  { id: 'moon', name: 'avatar.moon', glyph: 'moon', c: ['#6366f1', '#1e1b4b'], level: 1, cost: 0 },
  { id: 'wave', name: 'avatar.wave', glyph: 'wave', c: ['#0ea5e9', '#0c4a6e'], level: 1, cost: 0 },
  { id: 'leaf', name: 'avatar.leaf', glyph: 'leaf', c: ['#10b981', '#064e3b'], level: 1, cost: 0 },
  { id: 'flame', name: 'avatar.flame', glyph: 'flame', c: ['#f97316', '#7c2d12'], level: 3, cost: 0 },
  { id: 'bolt', name: 'avatar.bolt', glyph: 'bolt', c: ['#eab308', '#713f12'], level: 5, cost: 0 },
  { id: 'mountain', name: 'avatar.mountain', glyph: 'mountain', c: ['#64748b', '#1e293b'], level: 7, cost: 300 },
  { id: 'atom', name: 'avatar.atom', glyph: 'atom', c: ['#06b6d4', '#164e63'], level: 10, cost: 500 },
  { id: 'eye', name: 'avatar.eye', glyph: 'eye', c: ['#ec4899', '#831843'], level: 12, cost: 700 },
  { id: 'diamond', name: 'avatar.diamond', glyph: 'diamond', c: ['#a78bfa', '#312e81'], level: 15, cost: 1000 },
  { id: 'star', name: 'avatar.star', glyph: 'star', c: ['#e6c27a', '#78501c'], level: 20, cost: 1500 },
  { id: 'crown', name: 'avatar.crown', glyph: 'crown', c: ['#f6e3b0', '#a67c2a'], level: 25, cost: 2500 },
];

/** Avatar frames (decorative rings). */
export const FRAMES = [
  { id: 'basic', name: 'frame.basic', css: 'linear-gradient(135deg, var(--acc), var(--acc-2))', level: 1, cost: 0 },
  { id: 'silver', name: 'frame.silver', css: 'linear-gradient(135deg, #f1f3f8, #646c82, #f1f3f8)', level: 4, cost: 200 },
  { id: 'gold', name: 'frame.gold', css: 'linear-gradient(135deg, #f6e3b0, #b8893a, #f6e3b0)', level: 8, cost: 600 },
  { id: 'aurora', name: 'frame.aurora', css: 'conic-gradient(from 0deg, #22d3ee, #a78bfa, #f472b6, #e6c27a, #22d3ee)', level: 14, cost: 1200 },
  { id: 'ember', name: 'frame.ember', css: 'conic-gradient(from 90deg, #f97316, #ef4444, #e6c27a, #f97316)', level: 18, cost: 1600 },
  // Exclusive frames: only from completing a weekly event.
  ...[['geography', '#60a5fa', '#1e3a8a'], ['sports', '#34d399', '#065f46'], ['film', '#f472b6', '#831843'], ['science', '#22d3ee', '#164e63'],
    ['history', '#e6c27a', '#78350f'], ['music', '#c084fc', '#4c1d95'], ['math', '#fb923c', '#7c2d12'], ['general', '#a3e635', '#365314'], ['books', '#f87171', '#7f1d1d']]
    .map(([cat, a, b]) => ({ id: `event-${cat}`, name: `frame.event`, cat, event: true, css: `conic-gradient(from 45deg, ${a}, #fff8, ${b}, ${a}, #fff8, ${b}, ${a})`, level: 1, cost: null })),
];

export function avatarSvg(id) {
  const a = AVATARS.find((x) => x.id === id) || AVATARS[0];
  const gid = `av-${a.id}`;
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a.c[0]}"/><stop offset="1" stop-color="${a.c[1]}"/></linearGradient></defs><rect width="64" height="64" fill="url(#${gid})"/>${GLYPHS[a.glyph]}</svg>`;
}

/** Full avatar markup with frame. */
export function avatar(id, frameId = 'basic', cls = '') {
  const f = FRAMES.find((x) => x.id === frameId) || FRAMES[0];
  return `<span class="avatar ${cls}" style="--frame:${f.css}"><span>${avatarSvg(id)}</span></span>`;
}
