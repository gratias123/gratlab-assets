'use strict';
/** Éléments graphiques réutilisables : étoiles, rayons, sceau, guillochis, faux QR, avatars, bulles… */
const { text, rect, circle, measure, rng, r2, PAL, paragraph } = require('./lib');

const T = (s, o) => text(s, { fam: 'sans', ...o });
const grad = (id, a, b, ang = 135) => `<linearGradient id="${id}" gradientTransform="rotate(${ang} .5 .5)"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const radial = (id, a, b) => `<radialGradient id="${id}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
const poly = (pts, fill, extra = '') => `<polygon points="${pts.map(p => `${r2(p[0])},${r2(p[1])}`).join(' ')}" fill="${fill}" ${extra}/>`;
const line = (x, y, w, c, h = 2) => rect(x, y, w, h, c);
const star = (cx, cy, R, r, n, fill, rot = -Math.PI / 2, extra = '') => poly(Array.from({ length: n * 2 }, (_, i) => { const a = rot + i * Math.PI / n, d = i % 2 ? r : R; return [cx + Math.cos(a) * d, cy + Math.sin(a) * d]; }), fill, extra);
const rays = (cx, cy, R, n, fill, op = 0.2, rot = 0) => Array.from({ length: n }, (_, i) => { const a = rot + i * 2 * Math.PI / n, b = a + Math.PI / n; return poly([[cx, cy], [cx + Math.cos(a) * R, cy + Math.sin(a) * R], [cx + Math.cos(b) * R, cy + Math.sin(b) * R]], fill, `opacity="${op}"`); }).join('');
const sparkle = (cx, cy, r, fill, op = 1) => `<path d="M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r}Z" fill="${fill}" opacity="${op}"/>`;
const ring = (cx, cy, r, stroke, w, op = 1) => `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(r)}" fill="none" stroke="${stroke}" stroke-width="${w}" opacity="${op}"/>`;
const pill = (x, y, label, bg, fg, { size = 30, padX = 36, h = 72, fam = 'sans', weight = 700, ls = 0 } = {}) => {
  const w = measure(label, { fam, weight, size, ls }) + padX * 2;
  return { w, h, svg: rect(x, y, w, h, bg, h / 2) + text(label, { x: x + w / 2, y: y + h / 2 + size * 0.36, fam, weight, size, fill: fg, anchor: 'middle', ls }) };
};
/** Sceau dentelé (rosette) */
const rosette = (cx, cy, R, n, fill) => poly(Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n, d = i % 2 ? R * 0.9 : R; return [cx + Math.cos(a) * d, cy + Math.sin(a) * d]; }), fill);
/** Bordure guillochée : n courbes sinusoïdales entrelacées le long d'un rectangle */
function guilloche(W, H, inset, amp, color, { waves = 90, curves = 3, sw = 1.6, op = 0.9 } = {}) {
  const x0 = inset, y0 = inset, w = W - 2 * inset, h = H - 2 * inset, per = 2 * (w + h);
  const at = (s, off) => {
    s = ((s % per) + per) % per;
    if (s < w) return [x0 + s, y0 + off];
    if (s < w + h) return [x0 + w - off, y0 + (s - w)];
    if (s < 2 * w + h) return [x0 + w - (s - w - h), y0 + h - off];
    return [x0 + off, y0 + h - (s - 2 * w - h)];
  };
  let out = '';
  for (let c = 0; c < curves; c++) {
    const ph = (c / curves) * Math.PI * 2;
    const pts = [];
    for (let i = 0; i <= 1600; i++) { const s = i / 1600 * per; pts.push(at(s, amp + Math.sin(s / per * Math.PI * 2 * waves + ph) * amp)); }
    out += `<path d="M${pts.map(p => `${r2(p[0])} ${r2(p[1])}`).join(' L')}Z" fill="none" stroke="${color}" stroke-width="${sw}" opacity="${op}"/>`;
  }
  return out;
}
/** Faux QR (non scannable) */
function fakeQr(x, y, size, fill, seed = 3, bg = '#fff') {
  const n = 21, c = size / n, r = rng(seed);
  let s = rect(x, y, size, size, bg);
  const eye = (ex, ey) => rect(x + ex * c, y + ey * c, 7 * c, 7 * c, fill) + rect(x + (ex + 1) * c, y + (ey + 1) * c, 5 * c, 5 * c, bg) + rect(x + (ex + 2) * c, y + (ey + 2) * c, 3 * c, 3 * c, fill);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if ((i < 8 && j < 8) || (i > n - 9 && j < 8) || (i < 8 && j > n - 9)) continue;
    if (r() > 0.52) s += rect(x + i * c, y + j * c, c * 1.02, c * 1.02, fill);
  }
  return s + eye(0, 0) + eye(n - 7, 0) + eye(0, n - 7);
}
/** Buste (avatar) : fond rond + tête + épaules */
function avatar(cx, cy, R, { skin = '#8A5A3C', bg = '#FFD200', top = '#12202B', hair = '#1B1210', style = 'short' } = {}) {
  const id = `av${Math.round(cx)}_${Math.round(cy)}`;
  const k = R / 100;
  let hs = '';
  if (style === 'afro') hs = circle(cx, cy - 8 * k, 44 * k, hair);
  if (style === 'bun') hs = circle(cx, cy - 56 * k, 15 * k, hair);
  if (style === 'long') hs = `<path d="M${cx - 34 * k} ${cy - 4 * k} Q${cx - 36 * k} ${cy + 46 * k} ${cx - 24 * k} ${cy + 56 * k} L${cx + 24 * k} ${cy + 56 * k} Q${cx + 36 * k} ${cy + 46 * k} ${cx + 34 * k} ${cy - 4 * k}Z" fill="${hair}"/>`;
  return `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>${circle(cx, cy, R, bg)}<g clip-path="url(#${id})">${hs}<path d="M${cx - 76 * k} ${cy + 100 * k} Q${cx - 70 * k} ${cy + 36 * k} ${cx} ${cy + 36 * k} Q${cx + 70 * k} ${cy + 36 * k} ${cx + 76 * k} ${cy + 100 * k}Z" fill="${top}"/><rect x="${cx - 9 * k}" y="${cy + 12 * k}" width="${18 * k}" height="${28 * k}" rx="${8 * k}" fill="${skin}"/><ellipse cx="${cx}" cy="${cy - 10 * k}" rx="${27 * k}" ry="${31 * k}" fill="${skin}"/>${style === 'short' ? `<path d="M${cx - 28 * k} ${cy - 14 * k} Q${cx - 30 * k} ${cy - 46 * k} ${cx} ${cy - 44 * k} Q${cx + 30 * k} ${cy - 46 * k} ${cx + 28 * k} ${cy - 14 * k} Q${cx + 18 * k} ${cy - 30 * k} ${cx} ${cy - 30 * k} Q${cx - 18 * k} ${cy - 30 * k} ${cx - 28 * k} ${cy - 14 * k}Z" fill="${hair}"/>` : style === 'afro' || style === 'bun' || style === 'long' ? `<path d="M${cx - 28 * k} ${cy - 14 * k} Q${cx - 30 * k} ${cy - 44 * k} ${cx} ${cy - 42 * k} Q${cx + 30 * k} ${cy - 44 * k} ${cx + 28 * k} ${cy - 14 * k} Q${cx + 18 * k} ${cy - 28 * k} ${cx} ${cy - 28 * k} Q${cx - 18 * k} ${cy - 28 * k} ${cx - 28 * k} ${cy - 14 * k}Z" fill="${hair}"/>` : ''}</g>`;
}
/** Bulle de dialogue */
const bubble = (x, y, w, h, fill, tailLeft = true) => rect(x, y, w, h, fill, Math.min(28, h / 2)) + `<path d="M${tailLeft ? x + 36 : x + w - 36} ${y + h - 2} l${tailLeft ? -4 : 4} 34 l${tailLeft ? 34 : -34} -34Z" fill="${fill}"/>`;
/** Plante en pot (décor) */
const plant = (x, y, s, leaf, pot) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 0 L-30 -70 H30 L40 0Z" fill="${pot}"/>${[[-30, -150, -24], [0, -190, 0], [30, -150, 24], [-14, -118, -50], [14, -118, 50]].map(([lx, ly, a]) => `<path d="M0 -70 Q${lx * 1.3} ${ly * 0.7} ${lx} ${ly} Q${lx * 0.2} ${ly * 0.6} 0 -70Z" fill="${leaf}" transform="rotate(${a} 0 -70)"/>`).join('')}</g>`;

module.exports = { T, grad, radial, poly, line, star, rays, sparkle, ring, pill, rosette, guilloche, fakeQr, avatar, bubble, plant };
