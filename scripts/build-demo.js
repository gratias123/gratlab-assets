'use strict';
/**
 * Génère les 31 visuels de démonstration (100 % originaux : PNG + PSD à calques) et leurs miniatures WebP
 * dans public/demo/. Exécuté au build (npm run build) : les fichiers sont ensuite servis par le CDN.
 * Écrit aussi scripts/demo-manifest.json (métadonnées pour la base).
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const sharp = require('sharp');

// PRNG déterministe : mêmes assets à chaque exécution
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const PALETTES = [
  ['#0f172a', '#6366f1', '#22d3ee', '#f8fafc'],
  ['#1c1917', '#f97316', '#fde68a', '#fafaf9'],
  ['#052e16', '#22c55e', '#bef264', '#f7fee7'],
  ['#3b0764', '#d946ef', '#fb7185', '#fdf4ff'],
  ['#082f49', '#0ea5e9', '#a5f3fc', '#f0f9ff'],
  ['#450a0a', '#ef4444', '#fdba74', '#fff7ed'],
  ['#18181b', '#eab308', '#fafafa', '#fefce8'],
  ['#042f2e', '#14b8a6', '#fcd34d', '#f0fdfa']
];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const FONT = "font-family='DejaVu Sans, Arial, sans-serif'";

function svgWrap(w, h, body, defs = '') {
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'><defs>${defs}</defs>${body}</svg>`;
}

// ----- Générateurs -----
function gradientBg(w, h, p, r) {
  const a = Math.floor(r() * 360);
  const blobs = Array.from({ length: 5 }, () => {
    const c = p[1 + Math.floor(r() * 2)];
    return `<circle cx='${r() * w}' cy='${r() * h}' r='${(0.25 + r() * 0.4) * Math.max(w, h)}' fill='${c}' opacity='${0.35 + r() * 0.4}'/>`;
  }).join('');
  return svgWrap(w, h,
    `<rect width='${w}' height='${h}' fill='url(#g)'/><g filter='url(#b)'>${blobs}</g>`,
    `<linearGradient id='g' gradientTransform='rotate(${a})'><stop offset='0' stop-color='${p[0]}'/><stop offset='1' stop-color='${p[1]}'/></linearGradient>
     <filter id='b' x='-30%' y='-30%' width='160%' height='160%'><feGaussianBlur stdDeviation='${Math.max(w, h) / 9}'/></filter>`);
}

function geoPoster(w, h, p, r, title, sub) {
  const shapes = Array.from({ length: 9 }, () => {
    const c = p[1 + Math.floor(r() * 3) % 3];
    const x = r() * w, y = r() * h * 0.7, s = (0.12 + r() * 0.3) * w;
    const k = Math.floor(r() * 3);
    if (k === 0) return `<circle cx='${x}' cy='${y}' r='${s / 2}' fill='${c}' opacity='.9'/>`;
    if (k === 1) return `<rect x='${x}' y='${y}' width='${s}' height='${s}' rx='${s * .12}' fill='${c}' opacity='.85' transform='rotate(${r() * 40 - 20} ${x} ${y})'/>`;
    return `<polygon points='${x},${y} ${x + s},${y + s * .2} ${x + s * .4},${y + s}' fill='${c}' opacity='.85'/>`;
  }).join('');
  return svgWrap(w, h, `
    <rect width='${w}' height='${h}' fill='${p[0]}'/>${shapes}
    <rect y='${h * .68}' width='${w}' height='${h * .32}' fill='${p[0]}' opacity='.92'/>
    <text x='${w * .07}' y='${h * .8}' ${FONT} font-weight='800' font-size='${w * .105}' fill='${p[3]}'>${esc(title)}</text>
    <text x='${w * .07}' y='${h * .87}' ${FONT} font-size='${w * .04}' fill='${p[2]}'>${esc(sub)}</text>
    <rect x='${w * .07}' y='${h * .92}' width='${w * .2}' height='${h * .008}' fill='${p[1]}'/>`);
}

function socialPost(w, h, p, r, title, sub) {
  const rings = Array.from({ length: 4 }, (_, i) =>
    `<circle cx='${w * .85}' cy='${h * .15}' r='${w * (.12 + i * .1)}' fill='none' stroke='${p[2]}' stroke-width='${w * .004}' opacity='${.7 - i * .15}'/>`).join('');
  return svgWrap(w, h, `
    <rect width='${w}' height='${h}' fill='url(#g)'/>${rings}
    <rect x='${w * .08}' y='${h * .1}' width='${w * .22}' height='${h * .05}' rx='${h * .025}' fill='${p[2]}'/>
    <text x='${w * .08}' y='${h * .52}' ${FONT} font-weight='800' font-size='${w * .12}' fill='${p[3]}'>${esc(title)}</text>
    <text x='${w * .08}' y='${h * .6}' ${FONT} font-size='${w * .045}' fill='${p[3]}' opacity='.85'>${esc(sub)}</text>
    <rect x='${w * .08}' y='${h * .78}' width='${w * .3}' height='${h * .09}' rx='${h * .045}' fill='${p[3]}'/>
    <text x='${w * .115}' y='${h * .84}' ${FONT} font-weight='700' font-size='${w * .038}' fill='${p[0]}'>Découvrir</text>`,
    `<linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${p[0]}'/><stop offset='1' stop-color='${p[1]}'/></linearGradient>`);
}

function logoMark(w, h, p, r, name) {
  const k = Math.floor(r() * 3);
  const mark = k === 0
    ? `<circle cx='0' cy='0' r='90' fill='${p[1]}'/><circle cx='28' cy='-10' r='62' fill='${p[0]}'/><circle cx='42' cy='-16' r='34' fill='${p[2]}'/>`
    : k === 1
      ? `<polygon points='0,-100 87,50 -87,50' fill='${p[1]}'/><polygon points='0,-50 44,25 -44,25' fill='${p[2]}'/>`
      : `<rect x='-80' y='-80' width='160' height='160' rx='36' fill='${p[1]}' transform='rotate(45)'/><rect x='-40' y='-40' width='80' height='80' rx='18' fill='${p[3]}' transform='rotate(45)'/>`;
  return svgWrap(w, h, `
    <rect width='${w}' height='${h}' fill='${p[3]}'/>
    <g transform='translate(${w / 2} ${h * .4}) scale(${w / 520})'>${mark}</g>
    <text x='${w / 2}' y='${h * .78}' text-anchor='middle' ${FONT} font-weight='800' font-size='${w * .09}' letter-spacing='${w * .006}' fill='${p[0]}'>${esc(name)}</text>
    <text x='${w / 2}' y='${h * .86}' text-anchor='middle' ${FONT} font-size='${w * .032}' letter-spacing='${w * .012}' fill='${p[1]}'>STUDIO · BRAND</text>`);
}

function phoneMockup(w, h, p, r, title) {
  const pw = w * .5, ph = pw * 2.05, x = (w - pw) / 2, y = (h - ph) / 2;
  const cards = Array.from({ length: 4 }, (_, i) =>
    `<rect x='${x + pw * .08}' y='${y + ph * (.3 + i * .14)}' width='${pw * .84}' height='${ph * .115}' rx='${pw * .04}' fill='${p[3]}' opacity='${.95 - i * .1}'/>
     <circle cx='${x + pw * .17}' cy='${y + ph * (.3575 + i * .14)}' r='${pw * .05}' fill='${p[1 + i % 2]}'/>`).join('');
  return svgWrap(w, h, `
    <rect width='${w}' height='${h}' fill='url(#g)'/>
    <rect x='${x - 10}' y='${y - 10}' width='${pw + 20}' height='${ph + 20}' rx='${pw * .15}' fill='#0b0b0f'/>
    <rect x='${x}' y='${y}' width='${pw}' height='${ph}' rx='${pw * .12}' fill='${p[0]}'/>
    <rect x='${x + pw * .33}' y='${y + ph * .018}' width='${pw * .34}' height='${ph * .02}' rx='${ph * .01}' fill='#0b0b0f'/>
    <text x='${x + pw * .08}' y='${y + ph * .17}' ${FONT} font-weight='800' font-size='${pw * .1}' fill='${p[3]}'>${esc(title)}</text>
    <rect x='${x + pw * .08}' y='${y + ph * .2}' width='${pw * .3}' height='${ph * .008}' fill='${p[2]}'/>${cards}`,
    `<linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${p[1]}'/><stop offset='1' stop-color='${p[2]}'/></linearGradient>`);
}

function texture(w, h, p, r, kind) {
  const f = kind === 'grain'
    ? `<feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' seed='${Math.floor(r() * 99)}'/><feColorMatrix type='saturate' values='0'/>`
    : kind === 'marble'
      ? `<feTurbulence type='turbulence' baseFrequency='.008 .02' numOctaves='5' seed='${Math.floor(r() * 99)}'/>`
      : `<feTurbulence type='fractalNoise' baseFrequency='.012' numOctaves='4' seed='${Math.floor(r() * 99)}'/>`;
  return svgWrap(w, h, `
    <rect width='${w}' height='${h}' fill='${p[0]}'/>
    <rect width='${w}' height='${h}' filter='url(#n)' opacity='${kind === 'grain' ? .5 : .85}' style='mix-blend-mode:overlay'/>
    <rect width='${w}' height='${h}' fill='${p[1]}' opacity='.28' style='mix-blend-mode:soft-light'/>`,
    `<filter id='n' x='0' y='0' width='100%' height='100%'>${f}</filter>`);
}

function iconGrid(w, h, p, r) {
  const cols = 4, rows = 4, cw = w / cols, ch = h / rows;
  const cells = [];
  for (let i = 0; i < cols * rows; i++) {
    const cx = (i % cols + .5) * cw, cy = (Math.floor(i / cols) + .5) * ch, s = Math.min(cw, ch) * .3;
    const c = p[1 + i % 3 % 3];
    const k = i % 6;
    const g = k === 0 ? `<circle cx='${cx}' cy='${cy}' r='${s}' fill='none' stroke='${c}' stroke-width='${s * .22}'/>`
      : k === 1 ? `<rect x='${cx - s}' y='${cy - s}' width='${s * 2}' height='${s * 2}' rx='${s * .35}' fill='${c}'/>`
        : k === 2 ? `<path d='M${cx - s} ${cy + s * .7} L${cx} ${cy - s} L${cx + s} ${cy + s * .7} Z' fill='none' stroke='${c}' stroke-width='${s * .22}' stroke-linejoin='round'/>`
          : k === 3 ? `<path d='M${cx - s} ${cy} H${cx + s} M${cx} ${cy - s} V${cy + s}' stroke='${c}' stroke-width='${s * .3}' stroke-linecap='round'/>`
            : k === 4 ? `<circle cx='${cx}' cy='${cy}' r='${s}' fill='${c}'/><circle cx='${cx}' cy='${cy}' r='${s * .45}' fill='${p[0]}'/>`
              : `<path d='M${cx - s} ${cy} Q${cx} ${cy - s * 1.6} ${cx + s} ${cy} T${cx + s * 3} ${cy}' transform='translate(${-s} 0)' fill='none' stroke='${c}' stroke-width='${s * .22}' stroke-linecap='round'/>`;
    cells.push(`<rect x='${cx - cw * .42}' y='${cy - ch * .42}' width='${cw * .84}' height='${ch * .84}' rx='${cw * .1}' fill='${p[3]}' opacity='.07'/>${g}`);
  }
  return svgWrap(w, h, `<rect width='${w}' height='${h}' fill='${p[0]}'/>${cells.join('')}`);
}

function illustration(w, h, p, r) {
  const hills = [0, 1, 2].map(i => {
    const y = h * (.55 + i * .13);
    return `<path d='M0 ${y} Q${w * .25} ${y - h * (.12 + r() * .1)} ${w * .5} ${y} T${w} ${y} V${h} H0Z' fill='${p[1 + i % 2]}' opacity='${.55 + i * .2}'/>`;
  }).join('');
  const stars = Array.from({ length: 28 }, () =>
    `<circle cx='${r() * w}' cy='${r() * h * .5}' r='${1 + r() * 2.4}' fill='${p[3]}' opacity='${.4 + r() * .6}'/>`).join('');
  return svgWrap(w, h, `
    <rect width='${w}' height='${h}' fill='url(#g)'/>${stars}
    <circle cx='${w * .72}' cy='${h * .3}' r='${w * .11}' fill='${p[2]}'/>
    <circle cx='${w * .75}' cy='${h * .28}' r='${w * .1}' fill='${p[0]}' opacity='.25'/>${hills}`,
    `<linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${p[0]}'/><stop offset='1' stop-color='${p[1]}'/></linearGradient>`);
}

// ----- Catalogue -----
const SPEC = [
  // Affiches
  ['Affiche Concert Néon', 'Affiches', 'poster', [1080, 1500], 0, ['affiche', 'concert', 'musique', 'événement'], 'psd', ['SOUNDWAVE', 'Live · 14 décembre']],
  ['Affiche Festival Géométrique', 'Affiches', 'poster', [1080, 1440], 3, ['festival', 'géométrique', 'été'], 'png', ['FESTIVAL', 'Cotonou · Porto-Novo']],
  ['Affiche Conférence Tech', 'Affiches', 'poster', [1000, 1400], 4, ['conférence', 'tech', 'startup'], 'png', ['TECH DAY', 'Innover ensemble']],
  ['Affiche Soldes Flash', 'Affiches', 'poster', [1080, 1350], 5, ['soldes', 'promo', 'commerce'], 'png', ['-50%', 'Soldes flash ce week-end']],
  ['Affiche Formation Express', 'Affiches', 'poster', [1000, 1500], 2, ['formation', 'éducation', 'étudiants'], 'psd', ['APPRENDRE', 'Inscriptions ouvertes']],
  // Réseaux sociaux
  ['Post Instagram Lancement', 'Réseaux sociaux', 'social', [1080, 1080], 1, ['instagram', 'lancement', 'produit'], 'psd', ['NOUVEAU', 'Disponible dès maintenant']],
  ['Story Promo Violette', 'Réseaux sociaux', 'social', [1080, 1920], 3, ['story', 'promo', 'mobile'], 'png', ['PROMO', 'Offre limitée']],
  ['Bannière Facebook Business', 'Réseaux sociaux', 'social', [1640, 720], 4, ['facebook', 'bannière', 'business'], 'png', ['VOTRE MARQUE', 'Services & solutions']],
  ['Post Citation Minimal', 'Réseaux sociaux', 'social', [1080, 1350], 6, ['citation', 'minimal', 'motivation'], 'png', ['OSER', 'Chaque jour compte']],
  ['Miniature YouTube Tutoriel', 'Réseaux sociaux', 'social', [1280, 720], 5, ['youtube', 'miniature', 'tutoriel'], 'png', ['TUTO', 'Pas à pas']],
  // Logos
  ['Logo Orbite', 'Logos & Branding', 'logo', [900, 900], 0, ['logo', 'orbite', 'tech'], 'png', ['ORBITE']],
  ['Logo Prisme', 'Logos & Branding', 'logo', [900, 900], 7, ['logo', 'prisme', 'studio'], 'png', ['PRISME']],
  ['Logo Losange', 'Logos & Branding', 'logo', [900, 900], 1, ['logo', 'losange', 'mode'], 'psd', ['LOSANGE']],
  // Mockups
  ['Mockup App Mobile Fintech', 'Mockups', 'mockup', [1200, 1500], 0, ['mockup', 'application', 'mobile', 'fintech'], 'psd', ['Portefeuille']],
  ['Mockup App Livraison', 'Mockups', 'mockup', [1200, 1400], 5, ['mockup', 'livraison', 'ui'], 'png', ['Commandes']],
  ['Mockup App Éducation', 'Mockups', 'mockup', [1200, 1600], 2, ['mockup', 'éducation', 'app'], 'png', ['Cours']],
  // Textures
  ['Texture Grain Papier', 'Textures', 'texture', [1600, 1100], 1, ['texture', 'grain', 'papier'], 'png', ['grain']],
  ['Texture Marbre Nuit', 'Textures', 'texture', [1400, 1800], 0, ['texture', 'marbre', 'luxe'], 'png', ['marble']],
  ['Texture Nuage Doux', 'Textures', 'texture', [1600, 900], 4, ['texture', 'nuage', 'doux'], 'png', ['cloud']],
  ['Texture Grain Néon', 'Textures', 'texture', [1200, 1500], 3, ['texture', 'grain', 'néon'], 'png', ['grain']],
  // Icônes
  ['Pack Icônes Géométriques', 'Icônes & UI', 'icons', [1200, 1200], 0, ['icônes', 'ui', 'pack', 'géométrique'], 'png', []],
  ['Pack Icônes Chaleureux', 'Icônes & UI', 'icons', [1200, 1200], 1, ['icônes', 'ui', 'orange'], 'png', []],
  ['Pack Icônes Nature', 'Icônes & UI', 'icons', [1200, 1200], 2, ['icônes', 'nature', 'vert'], 'psd', []],
  // Arrière-plans
  ['Dégradé Aurore', 'Arrière-plans', 'bg', [1920, 1080], 3, ['dégradé', 'aurore', 'fond'], 'png', []],
  ['Dégradé Océan Vertical', 'Arrière-plans', 'bg', [1080, 1920], 4, ['dégradé', 'océan', 'mobile'], 'png', []],
  ['Dégradé Braise', 'Arrière-plans', 'bg', [1600, 1200], 5, ['dégradé', 'chaud', 'fond'], 'png', []],
  ['Dégradé Forêt', 'Arrière-plans', 'bg', [1500, 1500], 2, ['dégradé', 'vert', 'fond'], 'png', []],
  // Illustrations
  ['Paysage Nocturne', 'Illustrations', 'illus', [1600, 1000], 0, ['illustration', 'nuit', 'paysage'], 'png', []],
  ['Collines & Lune', 'Illustrations', 'illus', [1200, 1500], 3, ['illustration', 'lune', 'collines'], 'png', []],
  ['Soir d’Été', 'Illustrations', 'illus', [1500, 1500], 5, ['illustration', 'été', 'coucher de soleil'], 'png', []],
  ['Horizon Turquoise', 'Illustrations', 'illus', [1800, 1000], 7, ['illustration', 'horizon', 'turquoise'], 'psd', []]
];

function render(kind, w, h, p, r, text) {
  switch (kind) {
    case 'poster': return geoPoster(w, h, p, r, text[0], text[1]);
    case 'social': return socialPost(w, h, p, r, text[0], text[1]);
    case 'logo': return logoMark(w, h, p, r, text[0]);
    case 'mockup': return phoneMockup(w, h, p, r, text[0]);
    case 'texture': return texture(w, h, p, r, text[0]);
    case 'icons': return iconGrid(w, h, p, r);
    case 'bg': return gradientBg(w, h, p, r);
    default: return illustration(w, h, p, r);
  }
}

async function writePsdFile(pngBuffer, w, h, outPath, palette) {
  const { writePsd } = require('ag-psd');
  const raw = async (buf) => {
    const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    return { width: info.width, height: info.height, data: new Uint8ClampedArray(data) };
  };
  // Calque 1 : image complète ; Calque 2 : bandeau d'accent éditable
  const band = await sharp({ create: { width: w, height: Math.round(h * .06), channels: 4, background: palette[2] } }).png().toBuffer();
  const psd = {
    width: w, height: h,
    imageData: await raw(pngBuffer),
    children: [
      { name: 'Visuel', top: 0, left: 0, imageData: await raw(pngBuffer) },
      { name: 'Accent (modifiable)', top: Math.round(h * .94), left: 0, imageData: await raw(band) }
    ]
  };
  fs.writeFileSync(outPath, Buffer.from(writePsd(psd, { generateThumbnail: false })));
}


const OUT = path.join(__dirname, '..', 'public', 'demo');
const slug = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(path.join(OUT, 'files'), { recursive: true });
  fs.mkdirSync(path.join(OUT, 'thumbs'), { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'demo-'));
  const manifest = [];
  for (const [i, spec] of SPEC.entries()) {
    const [title, category, kind, [w, h], pal, tags, format, text] = spec;
    const p = PALETTES[pal % PALETTES.length];
    const r = rng(1000 + i * 7919);
    const svg = render(kind, w, h, p, r, text);
    const pngBuf = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
    const name = `${slug(title)}`;
    const filePath = path.join(OUT, 'files', `${name}.${format}`);
    if (format === 'psd') await writePsdFile(pngBuf, w, h, filePath, p);
    else fs.writeFileSync(filePath, pngBuf);
    await sharp(pngBuf).resize({ width: 640, withoutEnlargement: true }).webp({ quality: 78, effort: 4 }).toFile(path.join(OUT, 'thumbs', `${name}.webp`));
    const { dominant } = await sharp(pngBuf).stats();
    const color = '#' + [dominant.r, dominant.g, dominant.b].map(v => v.toString(16).padStart(2, '0')).join('');
    manifest.push({
      title, category, tags, format, width: w, height: h, size: fs.statSync(filePath).size, color,
      file_path: `/demo/files/${name}.${format}`, thumb_path: `/demo/thumbs/${name}.webp`,
      description: `${title} — ${w}×${h}px, ${format.toUpperCase()}${format === 'psd' ? ' à calques' : ''}. Libre pour vos projets web, mobile et print.`
    });
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.writeFileSync(path.join(__dirname, 'demo-manifest.json'), JSON.stringify(manifest, null, 1));
  console.log(`${manifest.length} visuels de démo générés dans public/demo`);
})().catch(e => { console.error(e); process.exit(1); });
