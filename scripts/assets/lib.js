'use strict';
/**
 * Outils communs du générateur d'assets : polices (texte converti en tracés → aucun besoin de police système),
 * PRNG déterministe, palettes, helpers SVG.
 */
const fs = require('fs');
const path = require('path');
const opentype = require('opentype.js');

const FONT_ROOT = path.join(__dirname, '..', '..', 'node_modules', '@expo-google-fonts');
const WNAME = { 200: '200ExtraLight', 300: '300Light', 400: '400Regular', 500: '500Medium', 600: '600SemiBold', 700: '700Bold', 800: '800ExtraBold', 900: '900Black' };
const FAMILY = { brico: ['bricolage-grotesque', 'BricolageGrotesque'], serif: ['dm-serif-display', 'DMSerifDisplay'], bebas: ['bebas-neue', 'BebasNeue'], grot: ['space-grotesk', 'SpaceGrotesk'], sans: ['dm-sans', 'DMSans'], syne: ['syne', 'Syne'] };
const cache = new Map();

function font(fam, weight = 400) {
  const key = `${fam}${weight}`;
  if (!cache.has(key)) {
    const [dir, prefix] = FAMILY[fam];
    const w = fam === 'serif' || fam === 'bebas' ? '400Regular' : WNAME[weight];
    const file = path.join(FONT_ROOT, dir, w, `${prefix}_${w}.ttf`);
    const buf = fs.readFileSync(file);
    cache.set(key, opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)));
  }
  return cache.get(key);
}

const r2 = n => Math.round(n * 100) / 100;

/** Largeur d'un texte */
function measure(str, { fam = 'brico', weight = 700, size = 40, ls = 0 } = {}) {
  return font(fam, weight).getAdvanceWidth(str, size, { letterSpacing: ls / size });
}

/** Texte → <path> (ancrage start | middle | end), x/y = ligne de base */
function text(str, { x = 0, y = 0, fam = 'brico', weight = 700, size = 40, fill = '#000', anchor = 'start', ls = 0, opacity = 1 } = {}) {
  const f = font(fam, weight);
  const w = f.getAdvanceWidth(str, size, { letterSpacing: ls / size });
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  const d = f.getPath(str, x0, y, size, { letterSpacing: ls / size }).toPathData(1);
  return `<path d="${d}" fill="${fill}"${opacity !== 1 ? ` opacity="${opacity}"` : ''}/>`;
}

/** Texte multi-lignes : découpe automatique à maxW, retourne {svg, height, lines} */
function paragraph(str, { x = 0, y = 0, maxW = 400, lh = 1.3, ...o } = {}) {
  const size = o.size || 40;
  const words = String(str).split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (cur && measure(t, o) > maxW) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  const svg = lines.map((l, i) => text(l, { ...o, x, y: y + i * size * lh })).join('');
  return { svg, lines: lines.length, height: lines.length * size * lh };
}

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// Palettes : [fond profond, couleur vive, couleur douce, clair]
const PAL = {
  indigo: ['#161A52', '#4B57F0', '#9AE6FF', '#F5F7FF'],
  sunset: ['#3A0F1E', '#FF4D2E', '#FFC25A', '#FFF4E5'],
  forest: ['#0E2A22', '#1F9D6B', '#D6F26B', '#F3FAEE'],
  rose: ['#2B0B2E', '#E4007C', '#FF9BC9', '#FFF1F8'],
  ocean: ['#06263A', '#0A8FD1', '#8FE3F5', '#EEFAFF'],
  sand: ['#2A2118', '#C98A3E', '#F2D49B', '#FBF5E9'],
  ink: ['#101820', '#F2B705', '#E9EDEF', '#FFFFFF'],
  lilac: ['#201A3A', '#8A6CF0', '#D7C8FF', '#F7F3FF']
};

const svgDoc = (w, h, body, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${body}</svg>`;

const rect = (x, y, w, h, fill, rx = 0, extra = '') => `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" rx="${r2(rx)}" fill="${fill}" ${extra}/>`;
const circle = (cx, cy, r, fill, extra = '') => `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(r)}" fill="${fill}" ${extra}/>`;

/** Ombre portée douce (filtre) */
const shadowDef = (id, dy = 24, blur = 30, op = 0.35) =>
  `<filter id="${id}" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur in="SourceAlpha" stdDeviation="${blur}"/><feOffset dy="${dy}"/><feComponentTransfer><feFuncA type="linear" slope="${op}"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

module.exports = { font, text, paragraph, measure, rng, PAL, svgDoc, rect, circle, shadowDef, r2 };
