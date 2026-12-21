"use strict";
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const { svgDoc, measure } = require("./lib");
const { splitTop, stripMeta, toRaw } = require("./render");

const FONT_NAMES = { brico: "Bricolage Grotesque", serif: "DM Serif Display", bebas: "Bebas Neue", sans: "DM Sans", grot: "Space Grotesk", syne: "Syne" };
const SHAPE_ATTRS = new Set(["x", "y", "width", "height", "rx", "ry", "cx", "cy", "r", "fill", "opacity", "stroke", "stroke-width"]);
const unesc = (t) => t.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const attrs = (tag) => {
  const out = {};
  const re = /([\w:-]+)="([^"]*)"/g;
  let m;
  while ((m = re.exec(tag))) out[m[1]] = m[2];
  return out;
};
const num = (v, d = 0) => (v === undefined || v === "" ? d : Number(v));

function unwrap(raw) {
  const w = /^<g\b([^>]*)>([\s\S]*)<\/g>$/.exec(raw);
  if (!w) return { tx: 0, ty: 0, el: raw };
  const t = /^\s*transform="translate\(\s*(-?[\d.]+)[ ,]+(-?[\d.]+)\s*\)"\s*$/.exec(w[1]);
  if (!t) return null;
  return { tx: +t[1], ty: +t[2], el: w[2] };
}

function classify(raw) {
  const u = unwrap(raw);
  if (!u) return { kind: "raster" };
  const { tx, ty, el } = u;
  const head = /^<([a-zA-Z]+)([^>]*?)\/?>/.exec(el);
  if (!head) return { kind: "raster" };
  const tag = head[1];
  const a = attrs(head[2]);
  if (tag === "path" && a["data-t"] !== undefined && /^<path [^>]*\/>$/.test(el)) {
    if (!HEX.test(a.fill || "") || !FONT_NAMES[a["data-f"]]) return { kind: "raster" };
    return {
      kind: "text",
      text: unesc(a["data-t"]),
      fam: a["data-f"],
      weight: num(a["data-w"], 400),
      size: num(a["data-s"], 40),
      x: num(a["data-x"]) + tx,
      y: num(a["data-y"]) + ty,
      anchor: a["data-a"] || "start",
      ls: num(a["data-ls"]),
      fill: a.fill,
      opacity: num(a.opacity, 1)
    };
  }
  if (!["rect", "circle", "ellipse"].includes(tag) || !/\/>$/.test(el) || (el.match(/</g) || []).length !== 1) return { kind: "raster" };
  if (Object.keys(a).some((k) => !SHAPE_ATTRS.has(k))) return { kind: "raster" };
  const plain = (v) => v === undefined || v === "none" || HEX.test(v);
  if (!plain(a.fill) || !plain(a.stroke)) return { kind: "raster" };
  const base = { kind: "shape", fill: a.fill === "none" ? null : a.fill || "#000000", stroke: a.stroke && a.stroke !== "none" ? a.stroke : null, strokeWidth: num(a["stroke-width"]), opacity: num(a.opacity, 1) };
  if (tag === "rect") return { ...base, shape: "rect", x: num(a.x) + tx, y: num(a.y) + ty, width: num(a.width), height: num(a.height), rx: num(a.rx) };
  if (tag === "circle") return { ...base, shape: "ellipse", x: num(a.cx) - num(a.r) + tx, y: num(a.cy) - num(a.r) + ty, width: num(a.r) * 2, height: num(a.r) * 2 };
  return { ...base, shape: "ellipse", x: num(a.cx) - num(a.rx) + tx, y: num(a.cy) - num(a.ry) + ty, width: num(a.rx) * 2, height: num(a.ry) * 2 };
}

function elementsOf(layer) {
  let els = splitTop(layer.svg);
  for (let n = 0; n < 3 && els.length === 1; n++) {
    const g = /^(<g\b[^>]*[^/]>)([\s\S]*)<\/g>$/.exec(els[0]);
    if (!g) break;
    const inner = splitTop(g[2]);
    if (inner.length <= 1) break;
    els = inner.map((e) => g[1] + e + "</g>");
  }
  return els;
}

async function rasterRun(prod, svgs, file) {
  const body = stripMeta(svgs.join(""));
  const { width: w, height: h, data } = await toRaw(svgDoc(prod.w, prod.h, body, prod.defs || ""));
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
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
  await sharp(Buffer.from(data.buffer, data.byteOffset, data.byteLength), { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: x0, top: y0, width: cw, height: ch })
    .webp({ quality: 92, alphaQuality: 100, effort: 3 })
    .toFile(file);
  return { x: x0, y: y0, width: cw, height: ch };
}

function mergeLines(items) {
  const out = [];
  for (const it of items) {
    const last = out[out.length - 1];
    const same = last && it.kind === "text" && last.kind === "text" && last.fam === it.fam && last.weight === it.weight && last.size === it.size && last.fill === it.fill && last.anchor === it.anchor && last.ls === it.ls && last.opacity === it.opacity && Math.abs(last.x - it.x) < 0.6;
    if (same) {
      const step = it.y - last.y0;
      const prev = last.lines.length > 1 ? last.step : step;
      if (step > it.size * 1.05 && step < it.size * 1.9 && Math.abs(step - prev) < 0.6) {
        last.lines.push(it.text);
        last.step = step;
        last.y0 = it.y;
        continue;
      }
    }
    if (it.kind === "text") out.push({ ...it, lines: [it.text], y0: it.y, yFirst: it.y, step: 0 });
    else out.push(it);
  }
  return out;
}

function textObject(it, id, layerName, editable) {
  const widest = Math.max(...it.lines.map((l) => measure(l, { fam: it.fam, weight: it.weight, size: it.size, ls: it.ls })));
  const boxW = Math.ceil(widest * 1.04 + 4);
  const left = it.anchor === "middle" ? it.x - boxW / 2 : it.anchor === "end" ? it.x - boxW : it.x;
  return {
    id,
    type: "text",
    name: layerName,
    text: it.lines.join("\n"),
    x: Math.round(left * 100) / 100,
    baseline: it.yFirst,
    width: boxW,
    fontKey: it.fam,
    fontFamily: FONT_NAMES[it.fam],
    fontWeight: it.weight,
    fontSize: it.size,
    fill: it.fill,
    opacity: it.opacity,
    align: it.anchor === "middle" ? "center" : it.anchor === "end" ? "right" : "left",
    letterSpacing: it.ls,
    lineHeight: it.lines.length > 1 ? Math.round((it.step / it.size) * 1000) / 1000 : 1.2,
    angle: 0,
    editable
  };
}

async function emit({ prod, title, category, name, file, format, root }) {
  const imgDir = path.join(root, "public", "studio", "img", name);
  const docDir = path.join(root, "public", "studio", "docs");
  fs.rmSync(imgDir, { recursive: true, force: true });
  fs.mkdirSync(imgDir, { recursive: true });
  fs.mkdirSync(docDir, { recursive: true });
  const objects = [];
  const fonts = new Set();
  let n = 0, k = 0;
  const nextId = () => `o${++n}`;
  const ICON = /^<g transform="translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+)\)" fill="none" stroke="(#[0-9a-fA-F]{3,8})" stroke-width="([\d.]+)" stroke-linecap="round" stroke-linejoin="round"><path d="([^"]+)"\/><\/g>$/;
  for (const layer of prod.layers) {
    const ic = ICON.exec(String(layer.svg).trim());
    if (ic) {
      const tx = Number(ic[1]), ty = Number(ic[2]), sc = Number(ic[3]), sw = Number(ic[5]);
      objects.push({ id: nextId(), type: "path", name: layer.name, d: ic[6], tf: { x: tx, y: ty, s: sc }, x: tx, y: ty, width: 24 * sc, height: 24 * sc, angle: 0, opacity: 1, fill: null, stroke: ic[4], strokeWidth: Math.round(sw * sc * 100) / 100 });
      continue;
    }
    const editableLayer = /\(modifiable\)|\(à personnaliser\)|\(à remplacer\)/.test(layer.name) || true;
    const items = mergeLines(elementsOf(layer).map((raw) => ({ raw, ...classify(raw) })));
    let run = [];
    const flush = async () => {
      if (!run.length) return;
      k++;
      const rel = `${name}/${k}.webp`;
      const box = await rasterRun(prod, run.map((r) => r.raw), path.join(root, "public", "studio", "img", rel));
      run = [];
      if (box) objects.push({ id: nextId(), type: "image", name: layer.name, src: `/studio/img/${rel}`, ...box, angle: 0, opacity: 1, replaceable: /à remplacer/i.test(layer.name) });
    };
    for (const it of items) {
      if (it.kind === "raster") {
        run.push(it);
        continue;
      }
      await flush();
      if (it.kind === "text") {
        fonts.add(it.fam);
        objects.push(textObject(it, nextId(), layer.name, editableLayer));
      } else {
        objects.push({ id: nextId(), type: it.shape, name: layer.name, x: it.x, y: it.y, width: it.width, height: it.height, rx: it.rx || 0, fill: it.fill, stroke: it.stroke, strokeWidth: it.strokeWidth, opacity: it.opacity, angle: 0 });
      }
    }
    await flush();
  }
  const ratio = prod.w / prod.h;
  const doc = {
    format: "gratlab",
    version: 1,
    id: name,
    name: title,
    category,
    width: prod.w,
    height: prod.h,
    unit: "px",
    dpi: category === "Print & papeterie" ? 150 : 96,
    orientation: ratio > 1.02 ? "paysage" : ratio < 0.98 ? "portrait" : "carré",
    source: { file, format },
    pages: [{ id: "p1", background: "#ffffff", objects }],
    fonts: [...fonts].map((key) => ({ key, family: FONT_NAMES[key] })),
    export: { formats: ["png", "jpg", "svg", "pdf", "gratlab"], bleedMm: 0 }
  };
  fs.writeFileSync(path.join(docDir, `${name}.json`), JSON.stringify(doc));
  return { name, w: prod.w, h: prod.h, objects: objects.length, texts: objects.filter((o) => o.type === "text").length, images: objects.filter((o) => o.type === "image").length, shapes: objects.filter((o) => o.type === "rect" || o.type === "ellipse" || o.type === "path").length, fonts: doc.fonts.map((f) => f.family) };
}

function copyStudioAssets(root) {
  const dst = path.join(root, "public", "studio");
  const fontDst = path.join(dst, "fonts");
  fs.mkdirSync(path.join(dst, "vendor"), { recursive: true });
  fs.mkdirSync(fontDst, { recursive: true });
  fs.copyFileSync(path.join(root, "node_modules", "fabric", "dist", "index.min.js"), path.join(dst, "vendor", "fabric.min.js"));
  const base = path.join(root, "node_modules", "@expo-google-fonts");
  const FILES = { "dm-sans": ["DMSans", [400, 500, 600, 700, 800]], "syne": ["Syne", [400, 500, 600, 700, 800]], "bricolage-grotesque": ["BricolageGrotesque", [400, 500, 600, 700, 800]], "space-grotesk": ["SpaceGrotesk", [400, 500, 600, 700]], "dm-serif-display": ["DMSerifDisplay", [400]], "bebas-neue": ["BebasNeue", [400]] };
  const NAMES = { 200: "200ExtraLight", 300: "300Light", 400: "400Regular", 500: "500Medium", 600: "600SemiBold", 700: "700Bold", 800: "800ExtraBold" };
  for (const [dir, [prefix, weights]] of Object.entries(FILES)) {
    for (const w of weights) {
      const nm = NAMES[w];
      const f = path.join(base, dir, nm, `${prefix}_${nm}.ttf`);
      if (fs.existsSync(f)) fs.copyFileSync(f, path.join(fontDst, `${dir}-${w}.ttf`));
    }
  }
}
module.exports = { emit, copyStudioAssets };
