"use strict";
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const { svgDoc, font } = require("./lib");
const EDITABLE = process.env.TEXT_LAYERS !== "0";
const slug = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const stripMeta = (s) => s.replace(/ data-[a-z]+="[^"]*"/g, "");
const compositeSvg = (prod) => stripMeta(svgDoc(prod.w, prod.h, prod.layers.map((l) => `<g id="${slug(l.name)}">${l.svg}</g>`).join(""), prod.defs || ""));
async function toRaw(svg) {
  const { data, info } = await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { width: info.width, height: info.height, data: new Uint8ClampedArray(data) };
}
function splitTop(svg) {
  const out = [];
  const re = /<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g;
  let m, depth = 0, start = -1;
  while ((m = re.exec(svg))) {
    const close = m[1] === "/", self = m[4] === "/";
    if (!close && depth === 0) start = m.index;
    if (!close && !self) depth++;
    else if (close) depth--;
    if (depth === 0 && start >= 0) {
      out.push(svg.slice(start, re.lastIndex));
      start = -1;
    }
  }
  return out;
}
const KIND = { rect: "Rectangle", circle: "Ellipse", ellipse: "Ellipse", line: "Trait", polygon: "Polygone", polyline: "Tracé", path: "Forme", g: "Groupe", image: "Image", text: "Texte" };
function nameOf(el, counts) {
  el = el.replace(/^<g\b[^>]*>/, "").replace(/<\/g>$/, "");
  const t = /^<path data-t="([^"]*)"/.exec(el);
  if (t) return t[1].replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").trim().slice(0, 48) || "Texte";
  const tag = /^<([a-zA-Z]+)/.exec(el)[1];
  const k = KIND[tag] || "Forme";
  counts[k] = (counts[k] || 0) + 1;
  return `${k} ${counts[k]}`;
}
const hex = (c) => {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c || "");
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].replace(/./g, (d) => d + d) : m[1];
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
};
const attr = (el, k) => { const m = new RegExp(" " + (k === "fill" || k === "opacity" ? k : "data-" + k) + '="([^"]*)"').exec(el); return m ? m[1] : null; };
function textInfo(svg) {
  const w = /^<g\b([^>]*)>([\s\S]*)<\/g>$/.exec(svg);
  let tx = 0, ty = 0, el = svg;
  if (w) {
    const t = /^\s*transform="translate\(\s*(-?[\d.]+)[ ,]+(-?[\d.]+)\s*\)"\s*$/.exec(w[1]);
    if (!t) return null;
    tx = +t[1]; ty = +t[2]; el = w[2];
  }
  if (!/^<path data-t="[^"]*" data-f="[^"]*"[^>]*\/>$/.test(el)) return null;
  const col = hex(attr(el, "fill"));
  if (!col) return null;
  const fam = attr(el, "f"), wt = +attr(el, "w"), size = +attr(el, "s");
  let ps;
  try { ps = font(fam, wt).names.postScriptName.en; } catch (e) { return null; }
  const unesc = (t) => t.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  const a = attr(el, "a");
  return { ps, opacity: attr(el, "opacity") ? +attr(el, "opacity") : 1, text: {
    text: unesc(attr(el, "t")), transform: [1, 0, 0, 1, +attr(el, "x") + tx, +attr(el, "y") + ty], antiAlias: "smooth", orientation: "horizontal", useFractionalGlyphWidths: true,
    style: { font: { name: ps }, fontSize: size, fillColor: col, tracking: Math.round((+attr(el, "ls") / size) * 1000), autoKerning: true },
    paragraphStyle: { justification: a === "middle" ? "center" : a === "end" ? "right" : "left" }
  }, fam };
}
async function layerOf(prod, name, raw) {
  const svg = stripMeta(raw);
  const { width: w, height: h, data } = await toRaw(svgDoc(prod.w, prod.h, svg, prod.defs || ""));
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    const row = y * w * 4;
    for (let x = 0; x < w; x++) if (data[row + x * 4 + 3] > 0) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  if (x1 < 0) return null;
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1, out = new Uint8ClampedArray(cw * ch * 4);
  for (let y = 0; y < ch; y++) out.set(data.subarray(((y + y0) * w + x0) * 4, ((y + y0) * w + x0 + cw) * 4), y * cw * 4);
  const out2 = { name, top: y0, left: x0, imageData: { width: cw, height: ch, data: out } };
  const ti = EDITABLE ? textInfo(raw) : null;
  if (ti) { out2.text = ti.text; if (ti.opacity !== 1) out2.opacity = ti.opacity; (prod._fonts = prod._fonts || new Set()).add(ti.fam); }
  return out2;
}
async function writePsd(prod, comp, outPath) {
  const { writePsd: writePsd2 } = require("ag-psd");
  const children = [];
  for (const l of prod.layers) {
    let els = splitTop(l.svg);
    for (let n = 0; n < 3 && els.length === 1; n++) {
      const g = /^(<g\b[^>]*[^/]>)([\s\S]*)<\/g>$/.exec(els[0]);
      if (!g) break;
      const inner = splitTop(g[2]);
      if (inner.length <= 1) break;
      els = inner.map((e) => g[1] + e + "</g>");
    }
    if (els.length <= 1 || els.length > 80) {
      const one = await layerOf(prod, l.name, l.svg);
      children.push(one || { name: l.name, top: 0, left: 0, imageData: { width: 1, height: 1, data: new Uint8ClampedArray(4) } });
      continue;
    }
    const counts = {};
    const subs = [];
    for (let i = 0; i < els.length; i += 6) {
      const batch = els.slice(i, i + 6);
      const names = batch.map((e) => nameOf(e, counts));
      const res = await Promise.all(batch.map((e, j) => layerOf(prod, names[j], e)));
      res.forEach((r) => r && subs.push(r));
    }
    if (subs.length === 0) continue;
    if (subs.length === 1) {
      subs[0].name = l.name;
      children.push(subs[0]);
    } else children.push({ name: l.name, opened: false, children: subs });
  }
  const psd = { width: prod.w, height: prod.h, imageData: await toRaw(comp), children };
  let buf = Buffer.from(writePsd2(psd, { generateThumbnail: false }));
  if (buf.length > 1.5 * 1024 * 1024) buf = Buffer.from(writePsd2(psd, { generateThumbnail: false, compress: true }));
  fs.writeFileSync(outPath, buf);
}
async function renderProduct(prod, format, name, outDir) {
  const comp = compositeSvg(prod);
  const filePath = path.join(outDir, "files", `${name}.${format}`);
  const png = await sharp(Buffer.from(comp)).png({ compressionLevel: 9, palette: false }).toBuffer();
  if (format === "psd") await writePsd(prod, comp, filePath);
  else if (format === "svg") fs.writeFileSync(filePath, comp);
  else fs.writeFileSync(filePath, png);
  await sharp(png).resize({ width: 640, withoutEnlargement: true }).webp({ quality: 80, effort: 4 }).toFile(path.join(outDir, "thumbs", `${name}.webp`));
  fs.mkdirSync(path.join(outDir, "previews"), { recursive: true });
  await sharp(png).resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 88, effort: 4 }).toFile(path.join(outDir, "previews", `${name}.webp`));
  const { dominant } = await sharp(png).resize(64).stats();
  const color = "#" + [dominant.r, dominant.g, dominant.b].map((v) => v.toString(16).padStart(2, "0")).join("");
  return { file: `/demo/files/${name}.${format}`, thumb: `/demo/thumbs/${name}.webp`, size: fs.statSync(filePath).size, w: prod.w, h: prod.h, color, layers: prod.layers.map((l) => l.name), fonts: [...(prod._fonts || [])] };
}
module.exports = { renderProduct, compositeSvg, slug, splitTop, stripMeta, toRaw };
