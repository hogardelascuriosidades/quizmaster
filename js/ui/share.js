// QuizMaster — share a result or an achievement as a picture (drawn on a canvas, nothing is uploaded).
// On the iPhone the share sheet opens with the image; elsewhere the image is shown to save it.

import { esc } from './dom.js';
import { t } from '../i18n.js';
import { avatarSvg } from './avatars.js';
import { logo, medalArt } from './icons.js';
import { getState } from '../storage.js';

const W = 1080;
const H = 1350;

function svgImage(svg, size) {
  return new Promise((resolve) => {
    let s = svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" `)
      .replace(/var\(--acc\)/g, '#8b5cf6');
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`;
  });
}

function wrap(ctx, text, maxW) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

export const appUrl = () => `${location.origin}${location.pathname}`.replace(/index\.html$/, '');

/**
 * Draw the share card. Returns a canvas.
 * card: { kicker, title, big, sub, stats: [[value, label]], art: svg string, color }
 */
export async function drawCard(card) {
  if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch { /* fonts are optional */ } }
  const st = getState();
  const color = card.color || '#8b5cf6';
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  // Background: deep night with a glow in the card colour.
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#12152b'); bg.addColorStop(1, '#07080f');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * 0.75, 120, 40, W * 0.75, 120, 760);
  glow.addColorStop(0, `${color}66`); glow.addColorStop(1, '#00000000');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  const glow2 = ctx.createRadialGradient(120, H - 120, 20, 120, H - 120, 620);
  glow2.addColorStop(0, '#8b5cf633'); glow2.addColorStop(1, '#00000000');
  ctx.fillStyle = glow2; ctx.fillRect(0, 0, W, H);

  // Header: logo + name of the game, player on the right.
  const lg = await svgImage(logo(''), 96);
  if (lg) ctx.drawImage(lg, 72, 64, 96, 96);
  ctx.fillStyle = '#f4f4fa'; ctx.textBaseline = 'middle';
  ctx.font = '700 46px Sora, system-ui, sans-serif';
  ctx.fillText('QuizMaster', 186, 112);
  const av = await svgImage(avatarSvg(st.profile.avatar), 88);
  ctx.textAlign = 'right';
  ctx.font = '600 34px Manrope, system-ui, sans-serif';
  ctx.fillStyle = '#c9cce0';
  const name = (st.profile.name || '').slice(0, 18);
  if (av) {
    ctx.save(); ctx.beginPath(); ctx.arc(W - 72 - 44, 112, 44, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(av, W - 72 - 88, 68, 88, 88); ctx.restore();
    ctx.fillText(name, W - 72 - 88 - 22, 112);
  } else ctx.fillText(name, W - 72, 112);
  ctx.textAlign = 'center';

  // Panel.
  roundRect(ctx, 64, 220, W - 128, 870, 56);
  const pg = ctx.createLinearGradient(0, 220, 0, 1090);
  pg.addColorStop(0, '#1a1e36'); pg.addColorStop(1, '#12152a');
  ctx.fillStyle = pg; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = `${color}88`; ctx.stroke();

  let y = 300;
  if (card.kicker) {
    ctx.font = '700 32px Manrope, system-ui, sans-serif'; ctx.fillStyle = color;
    ctx.fillText(card.kicker.toUpperCase(), W / 2, y); y += 40;
  }
  if (card.art) {
    const art = await svgImage(card.art, 230);
    if (art) ctx.drawImage(art, W / 2 - 115, y, 230, 230);
    y += 250;
  }
  ctx.fillStyle = '#f4f4fa';
  ctx.font = '700 64px Sora, system-ui, sans-serif';
  for (const line of wrap(ctx, card.title, W - 240).slice(0, 2)) { ctx.fillText(line, W / 2, y + 30); y += 76; }
  if (card.big) {
    const g = ctx.createLinearGradient(0, y, 0, y + 150);
    g.addColorStop(0, '#ffffff'); g.addColorStop(1, color);
    ctx.fillStyle = g;
    ctx.font = '700 150px Sora, system-ui, sans-serif';
    ctx.fillText(card.big, W / 2, y + 90); y += 175;
  }
  if (card.sub) {
    ctx.fillStyle = '#9aa0bd'; ctx.font = '600 36px Manrope, system-ui, sans-serif';
    for (const line of wrap(ctx, card.sub, W - 240).slice(0, 2)) { ctx.fillText(line, W / 2, y + 10); y += 48; }
  }
  const stats = (card.stats || []).slice(0, 3);
  if (stats.length) {
    const bw = (W - 128 - 80 - (stats.length - 1) * 24) / stats.length;
    const by = Math.max(y + 30, 900);
    stats.forEach(([v, label], i) => {
      const bx = 104 + i * (bw + 24);
      roundRect(ctx, bx, by, bw, 150, 32); ctx.fillStyle = '#0d1024'; ctx.fill();
      ctx.fillStyle = '#f4f4fa'; ctx.font = '700 54px Sora, system-ui, sans-serif'; ctx.fillText(String(v), bx + bw / 2, by + 60);
      ctx.fillStyle = '#9aa0bd'; ctx.font = '600 28px Manrope, system-ui, sans-serif'; ctx.fillText(String(label), bx + bw / 2, by + 112);
    });
  }

  // Footer: invitation + address.
  ctx.fillStyle = '#f4f4fa'; ctx.font = '700 44px Sora, system-ui, sans-serif';
  ctx.fillText(t('share.challenge'), W / 2, 1170);
  ctx.fillStyle = color; ctx.font = '600 32px Manrope, system-ui, sans-serif';
  ctx.fillText(appUrl().replace(/^https?:\/\//, ''), W / 2, 1232);
  return c;
}

function preview(url, fileName) {
  const back = document.createElement('div');
  back.className = 'modal-backdrop';
  back.innerHTML = `<div class="modal share-preview" role="dialog" aria-modal="true">
    <img src="${url}" alt="${esc(t('share.imageAlt'))}">
    <p class="small center">${esc(t('share.saveHint'))}</p>
    <a class="btn" href="${url}" download="${esc(fileName)}">${esc(t('share.download'))}</a>
    <button class="btn ghost" data-id="close">${esc(t('share.close'))}</button>
  </div>`;
  back.addEventListener('click', (e) => { if (e.target === back || e.target.closest('[data-id=close]')) back.remove(); });
  document.body.appendChild(back);
}

/** Draw the card and open the share sheet (or show the picture to save it). */
export async function shareCard(card, text, fileName = 'quizmaster.png') {
  const canvas = await drawCard(card);
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
  const fullText = `${text} ${appUrl()}`;
  if (blob && typeof File === 'function') {
    const file = new File([blob], fileName, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text: fullText }); return 'shared'; }
      catch (e) { if (e && e.name === 'AbortError') return 'cancelled'; }
    }
  }
  preview(canvas.toDataURL('image/png'), fileName);
  return 'preview';
}

/** A round badge with a stroke icon inside, for achievements. */
export function badgeArt(iconSvg, color = '#e6c27a') {
  const inner = iconSvg.replace('<svg ', '<svg x="30" y="30" width="60" height="60" ').replace(/currentColor/g, '#ffffff').replace('stroke-width="1.8"', 'stroke-width="2"');
  return `<svg viewBox="0 0 120 120"><defs><radialGradient id="bg-b" cx=".3" cy=".3" r=".9"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="${color}"/><stop offset="1" stop-color="#7a5a1e"/></radialGradient></defs><circle cx="60" cy="60" r="56" fill="url(#bg-b)"/><circle cx="60" cy="60" r="47" fill="none" stroke="#ffffff55" stroke-width="2"/>${inner}</svg>`;
}

export { medalArt };
