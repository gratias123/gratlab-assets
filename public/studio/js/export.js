"use strict";
(() => {
  const GL = window.GL;
  const toDataUrl = async (src) => {
    if (src.startsWith("data:")) return src;
    const r = await fetch(src);
    if (!r.ok) throw new Error("Image introuvable : " + src);
    const b = await r.blob();
    return new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(b); });
  };
  GL.toDataUrl = toDataUrl;

  GL.embedDoc = async (doc) => {
    const d = GL.clone(doc);
    const cache = new Map();
    const emb = async (src) => { if (!cache.has(src)) cache.set(src, toDataUrl(src)); return cache.get(src); };
    const deep = async (o) => {
      if (o && typeof o === "object") {
        for (const k of Object.keys(o)) {
          if (k === "src" && typeof o[k] === "string") o[k] = await emb(o[k]);
          else await deep(o[k]);
        }
      }
    };
    await deep(d.pages);
    return d;
  };

  GL.buildStatic = async (doc, pageIndex, { transparent = false, embed = false } = {}) => {
    const page = doc.pages[pageIndex];
    const el = document.createElement("canvas");
    const sc = new fabric.StaticCanvas(el, { width: doc.width, height: doc.height, enableRetinaScaling: false, renderOnAddRemove: false });
    sc.backgroundColor = transparent ? "" : page.background || "#ffffff";
    const objs = embed ? JSON.parse(JSON.stringify(page.objects)) : page.objects;
    if (embed) for (const o of objs) if (o.type === "image") o.src = await toDataUrl(o.src);
    await GL.ensureDocFonts({ pages: [{ objects: objs }] });
    for (const o of objs) {
      if (o.hidden) continue;
      sc.add(await GL.toFabric(o));
    }
    sc.renderAll();
    return sc;
  };

  const withBleed = (canvas, bleed) => {
    if (!bleed) return canvas;
    const out = document.createElement("canvas");
    out.width = canvas.width + bleed * 2;
    out.height = canvas.height + bleed * 2;
    const c = out.getContext("2d");
    const w = canvas.width, h = canvas.height;
    c.drawImage(canvas, bleed, bleed);
    c.drawImage(canvas, 0, 0, w, 1, bleed, 0, w, bleed);
    c.drawImage(canvas, 0, h - 1, w, 1, bleed, bleed + h, w, bleed);
    c.drawImage(canvas, 0, 0, 1, h, 0, bleed, bleed, h);
    c.drawImage(canvas, w - 1, 0, 1, h, bleed + w, bleed, bleed, h);
    const corner = (sx, sy, dx, dy) => c.drawImage(canvas, sx, sy, 1, 1, dx, dy, bleed, bleed);
    corner(0, 0, 0, 0); corner(w - 1, 0, bleed + w, 0); corner(0, h - 1, 0, bleed + h); corner(w - 1, h - 1, bleed + w, bleed + h);
    return out;
  };

  const blobOf = (canvas, type, q) => new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("Génération impossible : image trop grande pour ce navigateur."))), type, q));

  GL.renderPage = async (doc, i, { scale = 1, transparent = false, bleedPx = 0 }) => {
    const sc = await GL.buildStatic(doc, i, { transparent });
    const max = 16000;
    if (doc.width * scale > max || doc.height * scale > max) throw new Error("Résolution trop élevée pour ce document. Choisissez une valeur plus basse.");
    const cv = sc.toCanvasElement(scale);
    sc.dispose();
    return withBleed(cv, Math.round(bleedPx * scale));
  };

  const fontCss = async (doc, pageIdx) => {
    const used = new Set();
    for (const o of GL.walk(doc.pages[pageIdx].objects)) if (o.type === "text") used.add(o.fontFamily + "|" + GL.nearestWeight(o.fontFamily, o.fontWeight));
    let css = "";
    for (const u of used) {
      const [fam, w] = u.split("|");
      const f = GL.FONTS[fam];
      if (!f) continue;
      const r = await fetch(`/studio/fonts/${f.dir}-${w}.ttf`);
      const b = await r.blob();
      const data = await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(b); });
      css += `@font-face{font-family:"${fam}";font-weight:${w};src:url(${data}) format("truetype");}`;
    }
    return css;
  };

  GL.exportSvg = async (doc, i, { transparent }) => {
    const sc = await GL.buildStatic(doc, i, { transparent, embed: true });
    let svg = sc.toSVG({ width: doc.width, height: doc.height, viewBox: { x: 0, y: 0, width: doc.width, height: doc.height } });
    sc.dispose();
    const css = await fontCss(doc, i);
    svg = svg.replace(/<defs>/, `<defs><style type="text/css"><![CDATA[${css}]]></style>`);
    return new Blob([svg], { type: "image/svg+xml" });
  };

  const crcTable = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (u8) => { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = crcTable[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  GL.zip = async (files) => {
    const enc = new TextEncoder();
    const parts = [], central = [];
    let off = 0;
    for (const f of files) {
      const data = new Uint8Array(await f.blob.arrayBuffer());
      const name = enc.encode(f.name);
      const crc = crc32(data);
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
      lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true);
      parts.push(new Uint8Array(lh.buffer), name, data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
      ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true); ch.setUint32(42, off, true);
      central.push(new Uint8Array(ch.buffer), name);
      off += 30 + name.length + data.length;
    }
    const cs = central.reduce((a, b) => a + b.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, cs, true); end.setUint32(16, off, true);
    return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: "application/zip" });
  };

  GL.pdf = async (pages, ptW, ptH) => {
    const enc = new TextEncoder();
    const chunks = [];
    const offsets = [];
    let len = 0;
    const push = (x) => { const u = typeof x === "string" ? enc.encode(x) : x; chunks.push(u); len += u.length; };
    const obj = (n, fn) => { offsets[n] = len; push(`${n} 0 obj\n`); fn(); push("\nendobj\n"); };
    push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
    const count = pages.length;
    obj(1, () => push("<< /Type /Catalog /Pages 2 0 R >>"));
    obj(2, () => push(`<< /Type /Pages /Count ${count} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}] >>`));
    for (let i = 0; i < count; i++) {
      const base = 3 + i * 3;
      const p = pages[i];
      obj(base, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ptW.toFixed(2)} ${ptH.toFixed(2)}] /Resources << /XObject << /Im0 ${base + 1} 0 R >> >> /Contents ${base + 2} 0 R >>`));
      obj(base + 1, () => {
        push(`<< /Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.bytes.length} >>\nstream\n`);
        push(p.bytes);
        push("\nendstream");
      });
      const content = `q ${ptW.toFixed(2)} 0 0 ${ptH.toFixed(2)} 0 0 cm /Im0 Do Q`;
      obj(base + 2, () => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
    }
    const xref = len;
    const total = 3 + count * 3;
    push(`xref\n0 ${total}\n0000000000 65535 f \n`);
    for (let n = 1; n < total; n++) push(String(offsets[n]).padStart(10, "0") + " 00000 n \n");
    push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(chunks, { type: "application/pdf" });
  };

  const safe = (s) => (s || "gratlab").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "gratlab";
  GL.safeName = safe;

  GL.runExport = async (doc, opt, progress) => {
    const idx = opt.pages === "all" ? doc.pages.map((_, i) => i) : [opt.page];
    const base = safe(doc.name);
    const bleedPx = opt.bleedMm ? Math.round((opt.bleedMm / 25.4) * (doc.dpi || 96)) : 0;
    const files = [];
    if (opt.format === "gratlab") {
      const d = await GL.embedDoc(doc);
      return { blob: new Blob([JSON.stringify(d)], { type: "application/json" }), name: `${base}.gratlab` };
    }
    if (opt.format === "pdf") {
      const imgs = [];
      for (const [n, i] of idx.entries()) {
        progress && progress(n, idx.length);
        const cv = await GL.renderPage(doc, i, { scale: opt.scale, transparent: false, bleedPx });
        const bytes = new Uint8Array(await (await blobOf(cv, "image/jpeg", opt.quality)).arrayBuffer());
        imgs.push({ width: cv.width, height: cv.height, bytes });
      }
      const dpi = doc.dpi || 96;
      const ptW = ((doc.width + bleedPx * 2) / dpi) * 72, ptH = ((doc.height + bleedPx * 2) / dpi) * 72;
      return { blob: await GL.pdf(imgs, ptW, ptH), name: `${base}.pdf` };
    }
    for (const [n, i] of idx.entries()) {
      progress && progress(n, idx.length);
      const suffix = idx.length > 1 ? `-page-${i + 1}` : "";
      if (opt.format === "svg") files.push({ name: `${base}${suffix}.svg`, blob: await GL.exportSvg(doc, i, { transparent: opt.transparent }) });
      else {
        const jpg = opt.format === "jpg";
        const cv = await GL.renderPage(doc, i, { scale: opt.scale, transparent: !jpg && opt.transparent, bleedPx });
        files.push({ name: `${base}${suffix}.${jpg ? "jpg" : "png"}`, blob: await blobOf(cv, jpg ? "image/jpeg" : "image/png", opt.quality) });
      }
    }
    if (files.length === 1) return { blob: files[0].blob, name: files[0].name };
    return { blob: await GL.zip(files), name: `${base}.zip` };
  };

  GL.download = (blob, name) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  };
})();
