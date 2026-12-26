"use strict";
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "public", "demo", "scenes");
const W = 800, H = 1000;
const SKIP = new Set(["Icônes & UI", "Mockups"]);

const hex = (c) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(c || ""));
  const n = parseInt(m ? m[1] : "e4e8e2", 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (a) => "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => a.map((v, i) => v * (1 - t) + b[i] * t);
const lum = (a) => (0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]) / 255;

function backdrop(tint) {
  const base = mix(hex(tint), [238, 235, 229], 0.8);
  const hi = toHex(mix(base, [255, 255, 255], 0.55));
  const lo = toHex(mix(base, [60, 56, 52], 0.16));
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
<radialGradient id="l" cx="30%" cy="18%" r="95%"><stop offset="0" stop-color="${hi}"/><stop offset="1" stop-color="${lo}"/></radialGradient>
<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".10"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#l)"/><rect width="${W}" height="${H}" fill="url(#f)"/></svg>`);
}

const roundMask = (w, h, r) => Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}" fill="#fff"/></svg>`);

async function shadowOf(layer, blur, opacity) {
  const pad = Math.ceil(blur * 3);
  const padded = await sharp(layer).ensureAlpha().extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const meta = await sharp(padded).metadata();
  const alpha = await sharp(padded).extractChannel(3).blur(blur / 2).linear(opacity, 0).toBuffer();
  const input = await sharp({ create: { width: meta.width, height: meta.height, channels: 3, background: "#14110d" } }).joinChannel(alpha).png().toBuffer();
  return { input, pad };
}
const shade = async (layer, blur, opacity, left, top) => {
  const s = await shadowOf(layer, blur, opacity);
  const meta = await sharp(s.input).metadata();
  let x = left - s.pad, y = top - s.pad, w = meta.width, h = meta.height, cx = 0, cy = 0;
  if (x < 0) { cx = -x; w += x; x = 0; }
  if (y < 0) { cy = -y; h += y; y = 0; }
  w = Math.min(w, W - x);
  h = Math.min(h, H - y);
  const input = await sharp(s.input).extract({ left: cx, top: cy, width: w, height: h }).png().toBuffer();
  return { input, left: x, top: y };
};

async function framed(design, tint) {
  const meta = await sharp(design).metadata();
  const k = Math.min(500 / meta.width, 650 / meta.height);
  const dw = Math.round(meta.width * k), dh = Math.round(meta.height * k);
  const img = await sharp(design).resize(dw, dh).png().toBuffer();
  const dark = lum(mix(hex(tint), [238, 235, 229], 0.8)) < 0.55;
  const frame = dark ? "#e9e4da" : "#23211f";
  const mat = 26, border = 14;
  const iw = dw + mat * 2, ih = dh + mat * 2;
  const ow = iw + border * 2, oh = ih + border * 2;
  const gloss = Buffer.from(`<svg width="${dw}" height="${dh}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="${dw}" height="${dh}" fill="url(#g)"/></svg>`);
  const body = Buffer.from(`<svg width="${ow}" height="${oh}"><rect width="${ow}" height="${oh}" fill="${frame}"/><rect x="${border - 1}" y="${border - 1}" width="${iw + 2}" height="${ih + 2}" fill="#000" opacity=".28"/><rect x="${border}" y="${border}" width="${iw}" height="${ih}" fill="#f8f6f1"/><rect x="${border + mat - 1}" y="${border + mat - 1}" width="${dw + 2}" height="${dh + 2}" fill="#000" opacity=".14"/></svg>`);
  const layer = await sharp(body).composite([{ input: img, left: border + mat, top: border + mat }, { input: gloss, left: border + mat, top: border + mat }]).png().toBuffer();
  return { layer, w: ow, h: oh };
}

async function card(design) {
  const meta = await sharp(design).metadata();
  const k = Math.min(600 / meta.width, 640 / meta.height);
  const dw = Math.round(meta.width * k), dh = Math.round(meta.height * k);
  const r = Math.max(8, Math.round(Math.min(dw, dh) * 0.025));
  const face = await sharp(design).resize(dw, dh).composite([{ input: roundMask(dw, dh, r), blend: "dest-in" }]).png().toBuffer();
  const paper = await sharp({ create: { width: dw, height: dh, channels: 4, background: "#fbfaf7" } }).composite([{ input: roundMask(dw, dh, r), blend: "dest-in" }]).png().toBuffer();
  const rot = async (buf, a) => sharp(buf).rotate(a, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  return { face: await rot(face, -3), paper: await rot(paper, 4.5), dw, dh };
}

async function scene(thumbFile, tint) {
  const design = await sharp(thumbFile).flatten({ background: "#ffffff" }).png().toBuffer();
  const meta = await sharp(design).metadata();
  const parts = [];
  if (meta.width / meta.height <= 0.85) {
    const f = await framed(design, tint);
    const left = Math.round((W - f.w) / 2), top = Math.round((H - f.h) / 2) - 10;
    parts.push(await shade(f.layer, 40, 0.3, left + 10, top + 38), await shade(f.layer, 5, 0.35, left + 2, top + 6), { input: f.layer, left, top });
  } else {
    const c = await card(design);
    const place = async (buf, dx, dy, blur, op) => {
      const m = await sharp(buf).metadata();
      const left = Math.round((W - m.width) / 2) + dx, top = Math.round((H - m.height) / 2) + dy;
      parts.push(await shade(buf, blur, op, left + 6, top + 20), { input: buf, left, top });
    };
    await place(c.paper, 20, 26, 18, 0.28);
    await place(c.face, -6, -8, 22, 0.36);
  }
  return sharp(backdrop(tint)).composite(parts).webp({ quality: 82 }).toBuffer();
}

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "demo-manifest.json"), "utf8"));
  const names = [];
  for (const p of manifest) {
    if (SKIP.has(p.category) || !/^\/demo\/thumbs\/[a-z0-9-]+\.webp$/.test(p.thumb_path)) continue;
    const name = path.basename(p.thumb_path, ".webp");
    try {
      fs.writeFileSync(path.join(OUT, name + ".webp"), await scene(path.join(ROOT, "public", p.thumb_path), p.color));
      names.push(name);
    } catch (e) {
      console.error("  scène ignorée :", name, e.message);
    }
  }
  fs.writeFileSync(path.join(ROOT, "lib", "scenes-index.json"), JSON.stringify(names));
  console.log(`${names.length} mises en situation générées`);
})();
