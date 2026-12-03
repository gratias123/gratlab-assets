'use strict';
/**
 * Génère le catalogue de produits originaux dans public/demo/ (PNG, PSD à calques, SVG + miniatures WebP),
 * l'image de partage public/og.png et les polices du site dans public/fonts/.
 * Exécuté au build (npm run build). Écrit aussi scripts/demo-manifest.json (utilisé pour alimenter la base).
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { renderProduct, slug } = require('./assets/render');
const { text, rect, circle, PAL } = require('./assets/lib');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'public', 'demo');

const DROP = /^(Flyer A5|Certificat de réussite|Bannière LinkedIn|Couverture Facebook|Icônes essentielles)/;
const GROUPS = ['scenes', 'posters', 'mockups', 'documents', 'icons', 'iconsingles', 'digital', 'social', 'print', 'graphics'].map(n => (n === 'iconsingles' ? require('./assets/icons').singles : require('./assets/' + n).list).filter(it => it && (!['social', 'print', 'graphics'].includes(n) || !DROP.test(it[0]))));

// Ordre d'affichage : on alterne les familles pour que l'accueil soit varié
function ordered() {
  // ordre d'affichage (tourniquet entre familles) ; le manifeste est inversé pour que les ids les plus hauts s'affichent en premier
  const items = [];
  const max = Math.max(...GROUPS.map(g => g.length));
  for (let i = 0; i < max; i++) for (const g of GROUPS) if (g[i]) items.push(g[i]);
  return items.reverse();
}

function copyFonts() {
  const src = path.join(ROOT, 'node_modules', '@fontsource-variable', 'bricolage-grotesque', 'files');
  const dst = path.join(ROOT, 'public', 'fonts');
  fs.mkdirSync(dst, { recursive: true });
  for (const f of ['bricolage-grotesque-latin-wght-normal.woff2', 'bricolage-grotesque-latin-ext-wght-normal.woff2']) {
    if (fs.existsSync(path.join(src, f))) fs.copyFileSync(path.join(src, f), path.join(dst, f));
  }
}

async function ogImage(thumbs) {
  const W = 1200, H = 630;
  const p = PAL.indigo;
  const base = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${rect(0, 0, W, H, '#E4E8E2')}${rect(64, 64, 56, 56, '#E4007C', 12, 'opacity=".95"')}${rect(78, 78, 56, 56, '#00A3D9', 12, 'opacity=".95"')}${rect(92, 92, 56, 56, '#FFD200', 12, 'opacity=".95"')}${text('GratLab Assets', { x: 64, y: 330, fam: 'brico', weight: 800, size: 96, fill: '#12202B' })}${text('Mockups, modèles et visuels', { x: 66, y: 400, fam: 'brico', weight: 500, size: 40, fill: '#12202B' })}${text('PSD à calques, PNG et SVG à télécharger', { x: 66, y: 452, fam: 'brico', weight: 500, size: 40, fill: '#12202B' })}${text('gratlab-assets.vercel.app', { x: 66, y: 560, fam: 'brico', weight: 700, size: 30, fill: '#E4007C' })}</svg>`);
  const layers = [];
  const pos = [[760, 46, 190, 250], [930, 150, 220, 300], [760, 330, 200, 250]];
  for (let i = 0; i < 3 && i < thumbs.length; i++) {
    const [x, y, w, h] = pos[i];
    const t = await sharp(thumbs[i]).resize(w, h, { fit: 'cover' }).composite([{ input: Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="16" fill="#fff"/></svg>`), blend: 'dest-in' }]).png().toBuffer();
    layers.push({ input: t, left: x, top: y });
  }
  await sharp(base).composite(layers).png().toFile(path.join(ROOT, 'public', 'og.png'));
}

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(path.join(OUT, 'files'), { recursive: true });
  fs.mkdirSync(path.join(OUT, 'thumbs'), { recursive: true });
  copyFonts();

  const manifest = [];
  const thumbsForOg = [];
  for (const [title, category, fn, args, tags, desc, fmt] of ordered()) {
    const prod = fn(args);
    const format = fmt || (prod.layers.length > 1 && category !== 'Motifs & Textures' && category !== 'Arrière-plans' ? 'psd' : 'png');
    const name = slug(title);
    const r = await renderProduct(prod, format, name, OUT);
    const layerNote = format === 'psd' ? ` Fichier PSD à ${r.layers.length} calque${r.layers.length > 1 ? 's' : ''} : ${r.layers.join(', ')}.` : '';
    manifest.push({
      title, category, tags, format, width: r.w, height: r.h, size: r.size, color: r.color,
      file_path: r.file, thumb_path: r.thumb,
      description: `${desc}${layerNote} ${r.w}×${r.h} px. Libre d’usage pour vos projets personnels et commerciaux.`
    });
    if (thumbsForOg.length < 3 && category === 'Mockups') thumbsForOg.push(fs.readFileSync(path.join(OUT, 'thumbs', `${name}.webp`)));
    console.log(`  ${format.toUpperCase().padEnd(3)} ${title}`);
  }
  await ogImage(thumbsForOg);
  fs.writeFileSync(path.join(__dirname, 'demo-manifest.json'), JSON.stringify(manifest, null, 1));
  console.log(`${manifest.length} produits générés dans public/demo`);
})().catch(e => { console.error(e); process.exit(1); });
