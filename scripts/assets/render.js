'use strict';
/** Rendu d'un produit (composite + calques) vers PNG / PSD / SVG + miniature WebP. */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { svgDoc } = require('./lib');

const slug = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const compositeSvg = prod => svgDoc(prod.w, prod.h, prod.layers.map(l => `<g id="${slug(l.name)}">${l.svg}</g>`).join(''), prod.defs || '');

async function toRaw(svg) {
  const { data, info } = await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { width: info.width, height: info.height, data: new Uint8ClampedArray(data) };
}

async function writePsd(prod, comp, outPath) {
  const { writePsd } = require('ag-psd');
  const children = [];
  for (const l of prod.layers) {
    const raw = await toRaw(svgDoc(prod.w, prod.h, l.svg, prod.defs || ''));
    // recadre le calque sur son contenu (PSD plus léger, calque plus facile à manipuler)
    const { width: w, height: h, data } = raw;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) { children.push({ name: l.name, top: 0, left: 0, imageData: { width: 1, height: 1, data: new Uint8ClampedArray(4) } }); continue; }
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1, out = new Uint8ClampedArray(cw * ch * 4);
    for (let y = 0; y < ch; y++) out.set(data.subarray(((y + y0) * w + x0) * 4, ((y + y0) * w + x0 + cw) * 4), y * cw * 4);
    children.push({ name: l.name, top: y0, left: x0, imageData: { width: cw, height: ch, data: out } });
  }
  const psd = { width: prod.w, height: prod.h, imageData: await toRaw(comp), children };
  fs.writeFileSync(outPath, Buffer.from(writePsd(psd, { generateThumbnail: false })));
}

/**
 * @returns {Promise<{file:string, thumb:string, size:number, w:number, h:number, color:string}>}
 */
async function renderProduct(prod, format, name, outDir) {
  const comp = compositeSvg(prod);
  const filePath = path.join(outDir, 'files', `${name}.${format}`);
  const png = await sharp(Buffer.from(comp)).png({ compressionLevel: 9, palette: false }).toBuffer();
  if (format === 'psd') await writePsd(prod, comp, filePath);
  else if (format === 'svg') fs.writeFileSync(filePath, comp);
  else fs.writeFileSync(filePath, png);
  await sharp(png).resize({ width: 640, withoutEnlargement: true }).webp({ quality: 80, effort: 4 }).toFile(path.join(outDir, 'thumbs', `${name}.webp`));
  fs.mkdirSync(path.join(outDir, 'previews'), { recursive: true });
  await sharp(png).resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 88, effort: 4 }).toFile(path.join(outDir, 'previews', `${name}.webp`));
  const { dominant } = await sharp(png).resize(64).stats();
  const color = '#' + [dominant.r, dominant.g, dominant.b].map(v => v.toString(16).padStart(2, '0')).join('');
  return { file: `/demo/files/${name}.${format}`, thumb: `/demo/thumbs/${name}.webp`, size: fs.statSync(filePath).size, w: prod.w, h: prod.h, color, layers: prod.layers.map(l => l.name) };
}

module.exports = { renderProduct, compositeSvg, slug };
