"use strict";
window.GL = window.GL || {};
(() => {
  const GL = window.GL;
  const FSM = 1.13, FR = 0.222;
  GL.baseOff = (fs) => fs * FSM * (1 - FR);
  GL.FSM = FSM;
  GL.uid = () => "o" + Math.random().toString(36).slice(2, 10);
  GL.clone = (o) => JSON.parse(JSON.stringify(o));

  GL.FONTS = {
    "DM Sans": { dir: "dm-sans", weights: [400, 500, 600, 700, 800], key: "sans" },
    "Bricolage Grotesque": { dir: "bricolage-grotesque", weights: [400, 500, 600, 700, 800], key: "brico" },
    "Syne": { dir: "syne", weights: [400, 500, 600, 700, 800], key: "syne" },
    "Space Grotesk": { dir: "space-grotesk", weights: [400, 500, 600, 700], key: "grot" },
    "DM Serif Display": { dir: "dm-serif-display", weights: [400], key: "serif" },
    "Bebas Neue": { dir: "bebas-neue", weights: [400], key: "bebas" }
  };
  const loaded = new Map();
  GL.nearestWeight = (family, w) => {
    const f = GL.FONTS[family];
    if (!f) return w;
    return f.weights.reduce((a, b) => (Math.abs(b - w) < Math.abs(a - w) ? b : a));
  };
  GL.ensureFont = (family, weight) => {
    const f = GL.FONTS[family];
    if (!f) return Promise.resolve();
    const w = GL.nearestWeight(family, weight);
    const k = family + w;
    if (!loaded.has(k)) {
      const face = new FontFace(family, `url(/studio/fonts/${f.dir}-${w}.ttf)`, { weight: String(w) });
      loaded.set(k, face.load().then((ff) => { document.fonts.add(ff); }).catch(() => { loaded.delete(k); }));
    }
    return loaded.get(k);
  };
  GL.ensureDocFonts = async (doc) => {
    const need = new Set();
    for (const p of doc.pages) for (const o of GL.walk(p.objects)) if (o.type === "text") need.add(o.fontFamily + "|" + o.fontWeight);
    await Promise.all([...need].map((s) => GL.ensureFont(...s.split("|").map((v, i) => (i ? Number(v) : v)))));
  };
  GL.walk = function* (objs) {
    for (const o of objs) {
      yield o;
      if (o.type === "group" && o.fabric && o.fabric.objects) for (const c of o.fabric.objects) yield { ...c, type: c.type === "textbox" ? "text" : c.type, fontFamily: c.fontFamily, fontWeight: c.fontWeight };
    }
  };

  const OK_SRC = /^(data:image\/(png|jpeg|webp|svg\+xml|gif);|\/studio\/img\/|\/demo\/)/;
  const okSrc = (v) => {
    const s = String(v);
    if (OK_SRC.test(s)) return true;
    const o = location.origin;
    return s.startsWith(o + "/studio/img/") || s.startsWith(o + "/demo/");
  };
  GL.okSrc = okSrc;
  const srcs = (v, out = []) => {
    if (Array.isArray(v)) v.forEach((x) => srcs(x, out));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) { if (k === "src" && typeof x === "string") out.push(x); else srcs(x, out); }
    return out;
  };
  GL.validateDoc = (d) => {
    if (!d || d.format !== "gratlab" || typeof d.version !== "number") throw new Error("Ce fichier n’est pas un projet GratLab.");
    if (d.version > 1) throw new Error("Ce projet a été créé avec une version plus récente de GratLab Studio.");
    const W = Number(d.width), H = Number(d.height);
    if (!(W >= 16 && W <= 8000 && H >= 16 && H <= 8000)) throw new Error("Dimensions du document invalides.");
    if (!Array.isArray(d.pages) || !d.pages.length || d.pages.length > 40) throw new Error("Pages invalides (1 à 40).");
    const TYPES = ["text", "image", "rect", "ellipse", "path", "group", "fabric"];
    for (const p of d.pages) {
      if (!Array.isArray(p.objects) || p.objects.length > 2000) throw new Error("Trop d’objets dans une page.");
      for (const o of p.objects) {
        if (!TYPES.includes(o.type)) throw new Error("Type d’objet inconnu : " + String(o.type).slice(0, 20));
        if (srcs(o).some((x) => !okSrc(x))) throw new Error("Source d’image non autorisée.");
      }
    }
    return d;
  };

  GL.gradient = (g, w, h) => {
    const a = ((g.angle || 0) * Math.PI) / 180;
    const dx = Math.sin(a), dy = -Math.cos(a);
    return new fabric.Gradient({ type: "linear", gradientUnits: "pixels", coords: { x1: w / 2 - (dx * w) / 2, y1: h / 2 - (dy * h) / 2, x2: w / 2 + (dx * w) / 2, y2: h / 2 + (dy * h) / 2 }, colorStops: g.stops.map(([offset, color]) => ({ offset, color })) });
  };

  const shadowOf = (s) => (s && typeof s.color === "string" && /^[#a-z0-9(),.\s%]+$/i.test(s.color) ? new fabric.Shadow({ color: s.color, blur: Math.min(200, Math.max(0, Number(s.blur) || 0)), offsetX: Number(s.x) || 0, offsetY: Number(s.y) || 0 }) : null);
  const common = (o) => ({ shadow: shadowOf(o.shadow), flipX: !!o.flipX, flipY: !!o.flipY, originX: "left", originY: "top", left: o.x, top: o.y, angle: o.angle || 0, opacity: o.opacity ?? 1, glId: o.id || GL.uid(), glName: o.name || "", glLocked: !!o.locked, glHidden: !!o.hidden, glReplace: !!o.replaceable, visible: !o.hidden, lockMovementX: !!o.locked, lockMovementY: !!o.locked, lockRotation: !!o.locked, lockScalingX: !!o.locked, lockScalingY: !!o.locked, objectCaching: true, strokeUniform: true, transparentCorners: false });
  const fillOf = (o, w, h) => (o.fill && typeof o.fill === "object" ? GL.gradient(o.fill, w, h) : o.fill || null);

  GL.applyCrop = (img, o) => {
    const nat = img.getElement();
    const nw = nat.naturalWidth || nat.width, nh = nat.naturalHeight || nat.height;
    const fw = o.width, fh = o.height, c = o.crop || { zoom: 1, fx: 0.5, fy: 0.5 };
    const s = Math.max(fw / nw, fh / nh) * (c.zoom || 1);
    const cw = Math.min(nw, fw / s), ch = Math.min(nh, fh / s);
    img.set({ cropX: (nw - cw) * c.fx, cropY: (nh - ch) * c.fy, width: cw, height: ch, scaleX: s, scaleY: s });
    img.glCrop = { zoom: c.zoom || 1, fx: c.fx, fy: c.fy };
    img.glFrame = { w: fw, h: fh };
  };
  GL.applyFilters = (img, f) => {
    f = f || {};
    const fl = [];
    const F = fabric.filters;
    if (f.brightness) fl.push(new F.Brightness({ brightness: f.brightness }));
    if (f.contrast) fl.push(new F.Contrast({ contrast: f.contrast }));
    if (f.saturation) fl.push(new F.Saturation({ saturation: f.saturation }));
    if (f.grayscale) fl.push(new F.Grayscale());
    if (f.blur) fl.push(new F.Blur({ blur: f.blur }));
    img.filters = fl;
    img.glFilters = { ...f };
    img.applyFilters();
  };

  GL.toFabric = async (o) => {
    const base = common(o);
    if (o.type === "text") {
      await GL.ensureFont(o.fontFamily, o.fontWeight);
      const t = new fabric.Textbox(o.text, { ...base, top: o.baseline - GL.baseOff(o.fontSize), width: o.width, fontFamily: o.fontFamily, fontWeight: o.fontWeight, fontStyle: o.italic ? "italic" : "normal", fontSize: o.fontSize, fill: o.fill, textAlign: o.align || "left", charSpacing: ((o.letterSpacing || 0) / o.fontSize) * 1000, lineHeight: (o.lineHeight || 1.2) / FSM, splitByGrapheme: false, underline: !!o.underline, lockUniScaling: true });
      t.glEditable = o.editable !== false;
      return t;
    }
    if (o.type === "rect") {
      const r = new fabric.Rect({ ...base, width: o.width, height: o.height, rx: o.rx || 0, ry: o.rx || 0, stroke: o.stroke || null, strokeWidth: o.strokeWidth || 0 });
      r.set("fill", fillOf(o, o.width, o.height));
      if (o.fill && typeof o.fill === "object") r.glGradient = o.fill;
      return r;
    }
    if (o.type === "ellipse") {
      const e = new fabric.Ellipse({ ...base, rx: o.width / 2, ry: o.height / 2, stroke: o.stroke || null, strokeWidth: o.strokeWidth || 0 });
      e.set("fill", fillOf(o, o.width, o.height));
      return e;
    }
    if (o.type === "path") {
      const sw = o.strokeWidth || 0;
      const p = new fabric.Path(o.d, { ...base, fill: o.fill || null, stroke: o.stroke || null, strokeWidth: sw, strokeLineCap: "round", strokeLineJoin: "round", strokeUniform: true });
      p.glPath = o.d;
      let x = o.x, y = o.y, w = o.width, hh = o.height;
      if (o.tf) {
        const minX = p.pathOffset.x - p.width / 2, minY = p.pathOffset.y - p.height / 2;
        x = o.tf.x + minX * o.tf.s; y = o.tf.y + minY * o.tf.s; w = p.width * o.tf.s; hh = p.height * o.tf.s;
      }
      p.set({ scaleX: w / (p.width || 1), scaleY: hh / (p.height || 1), left: x - sw / 2, top: y - sw / 2 });
      return p;
    }
    if (o.type === "image") {
      const img = await fabric.FabricImage.fromURL(o.src, { crossOrigin: "anonymous" });
      img.set(base);
      img.glSrc = o.src;
      GL.applyCrop(img, o);
      if (o.filters) GL.applyFilters(img, o.filters);
      return img;
    }
    if (o.type === "group" || o.type === "fabric") {
      const [obj] = await fabric.util.enlivenObjects([o.fabric]);
      obj.set({ glId: o.id || GL.uid(), glName: o.name || "Groupe" });
      return obj;
    }
    throw new Error("Type inconnu");
  };

  const round = (n) => Math.round(n * 100) / 100;
  GL.normalize = (f) => {
    const t = String(f.type).toLowerCase();
    if (t === "textbox") {
      if (f.scaleX !== 1 || f.scaleY !== 1) {
        const s = f.scaleY;
        f.set({ fontSize: round(f.fontSize * s), width: Math.max(20, f.width * f.scaleX), scaleX: 1, scaleY: 1, charSpacing: f.charSpacing });
        f.initDimensions();
      }
    } else if (t === "rect" || t === "ellipse") {
      if (f.scaleX !== 1 || f.scaleY !== 1) {
        if (t === "rect") f.set({ width: f.width * f.scaleX, height: f.height * f.scaleY, scaleX: 1, scaleY: 1 });
        else f.set({ rx: f.rx * f.scaleX, ry: f.ry * f.scaleY, scaleX: 1, scaleY: 1 });
        if (f.glGradient) f.set("fill", GL.gradient(f.glGradient, f.getScaledWidth(), f.getScaledHeight()));
      }
    } else if (t === "fabricimage" || t === "image") {
      if (f.glFrame) {
        const fw = f.width * f.scaleX, fh = f.height * f.scaleY;
        f.glFrame = { w: round(fw), h: round(fh) };
      }
    }
  };

  GL.fromFabric = (f) => {
    const t = String(f.type).toLowerCase();
    const b = { id: f.glId || GL.uid(), name: f.glName || "", x: round(f.left), y: round(f.top), angle: round(f.angle || 0), opacity: f.opacity ?? 1, locked: !!f.glLocked, hidden: !!f.glHidden };
    if (f.shadow) b.shadow = { color: String(f.shadow.color), blur: round(f.shadow.blur), x: round(f.shadow.offsetX), y: round(f.shadow.offsetY) };
    if (f.flipX) b.flipX = true;
    if (f.flipY) b.flipY = true;
    if (f.group && f.group.type !== "activeselection") return null;
    if (t === "textbox") {
      GL.normalize(f);
      const fs = f.fontSize;
      return { ...b, type: "text", text: f.text, x: round(f.left), baseline: round(f.top + GL.baseOff(fs)), width: round(f.width * f.scaleX), fontFamily: f.fontFamily, fontKey: (GL.FONTS[f.fontFamily] || {}).key, fontWeight: Number(f.fontWeight) || 400, italic: f.fontStyle === "italic", underline: !!f.underline, fontSize: fs, fill: typeof f.fill === "string" ? f.fill : "#000000", align: f.textAlign, letterSpacing: round((f.charSpacing / 1000) * fs), lineHeight: round(f.lineHeight * FSM), editable: f.glEditable !== false };
    }
    if (t === "rect") {
      GL.normalize(f);
      return { ...b, type: "rect", width: round(f.width), height: round(f.height), rx: round(f.rx || 0), fill: f.glGradient || (typeof f.fill === "string" ? f.fill : null), stroke: f.stroke || null, strokeWidth: f.strokeWidth || 0 };
    }
    if (t === "ellipse") {
      GL.normalize(f);
      return { ...b, type: "ellipse", width: round(f.rx * 2), height: round(f.ry * 2), fill: typeof f.fill === "string" ? f.fill : null, stroke: f.stroke || null, strokeWidth: f.strokeWidth || 0 };
    }
    if (t === "path" && f.glPath) {
      return { ...b, type: "path", d: f.glPath, x: round(f.left + (f.strokeWidth || 0) / 2), y: round(f.top + (f.strokeWidth || 0) / 2), width: round(f.width * f.scaleX), height: round(f.height * f.scaleY), fill: typeof f.fill === "string" ? f.fill : null, stroke: f.stroke || null, strokeWidth: f.strokeWidth || 0 };
    }
    if ((t === "fabricimage" || t === "image") && f.glSrc) {
      GL.normalize(f);
      return { ...b, type: "image", src: f.glSrc, width: f.glFrame.w, height: f.glFrame.h, crop: f.glCrop, filters: f.glFilters || undefined, replaceable: !!f.glReplace };
    }
    const raw = f.toObject(["glId", "glName", "glLocked", "glHidden"]);
    return { ...b, type: String(f.type).toLowerCase() === "group" ? "group" : "fabric", fabric: raw };
  };

  GL.newDoc = (name, w, h, extra = {}) => ({ format: "gratlab", version: 1, id: GL.uid(), name, category: "Personnalisé", width: w, height: h, unit: "px", dpi: 96, orientation: w > h * 1.02 ? "paysage" : w < h * 0.98 ? "portrait" : "carré", source: null, pages: [{ id: "p1", background: "#ffffff", objects: [] }], fonts: [], export: { formats: ["png", "jpg", "svg", "pdf", "gratlab"], bleedMm: 0 }, ...extra });
  GL.FORMATS = [
    ["Instagram carré", 1080, 1080], ["Publication verticale", 1080, 1350], ["Story", 1080, 1920], ["Miniature YouTube", 1280, 720],
    ["A4 (150 dpi)", 1240, 1754], ["A3 (150 dpi)", 1754, 2480], ["A5 (150 dpi)", 874, 1240], ["Carte de visite (300 dpi)", 1004, 650]
  ];
})();
