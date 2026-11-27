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
  for (const l of prod.layers) children.push({ name: l.name, top: 0, left: 0, imageData: await toRaw(svgDoc(prod.w, prod.h, l.svg, prod.defs || '')) });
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
  const { dominant } = await sharp(png).resize(64).stats();
  const color = '#' + [dominant.r, dominant.g, dominant.b].map(v => v.toString(16).padStart(2, '0')).join('');
  return { file: `/demo/files/${name}.${format}`, thumb: `/demo/thumbs/${name}.webp`, size: fs.statSync(filePath).size, w: prod.w, h: prod.h, color, layers: prod.layers.map(l => l.name) };
}

module.exports = { renderProduct, compositeSvg, slug };
