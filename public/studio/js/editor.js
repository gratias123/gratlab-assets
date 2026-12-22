"use strict";
(() => {
  const GL = window.GL;
  const ed = (GL.ed = { doc: null, page: 0, canvas: null, zoom: 1, pan: { x: 0, y: 0 }, hist: [], hi: -1, grid: false, margins: false, snap: true, listeners: {}, loading: false, clipboard: null });
  const on = (n, f) => ((ed.listeners[n] = ed.listeners[n] || []).push(f));
  const emit = (n, ...a) => (ed.listeners[n] || []).forEach((f) => f(...a));
  ed.on = on;
  ed.emit = emit;

  ed.init = (el, wrap) => {
    const c = (ed.canvas = new fabric.Canvas(el, { preserveObjectStacking: true, selection: true, fireRightClick: false, stopContextMenu: true, uniformScaling: true, enableRetinaScaling: true, allowTouchScrolling: false, backgroundColor: "" }));
    ed.wrap = wrap;
    fabric.FabricObject.ownDefaults.originX = "left";
    fabric.FabricObject.ownDefaults.originY = "top";
    fabric.InteractiveFabricObject.ownDefaults.cornerStyle = "circle";
    fabric.InteractiveFabricObject.ownDefaults.cornerColor = "#ffffff";
    fabric.InteractiveFabricObject.ownDefaults.cornerStrokeColor = "#E4007C";
    fabric.InteractiveFabricObject.ownDefaults.borderColor = "#E4007C";
    fabric.InteractiveFabricObject.ownDefaults.cornerSize = matchMedia("(pointer:coarse)").matches ? 16 : 10;
    fabric.InteractiveFabricObject.ownDefaults.transparentCorners = false;
    fabric.InteractiveFabricObject.ownDefaults.borderScaleFactor = 1.5;
    c.on("before:render", drawBackdrop);
    c.on("after:render", drawGuides);
    c.on("object:moving", snapMove);
    c.on("mouse:up", () => { ed.guides = null; c.requestRenderAll(); });
    c.on("object:modified", () => ed.commit("Modification"));
    c.on("text:changed", () => ed.commitSoon("Texte"));
    c.on("text:editing:exited", () => ed.commit("Texte"));
    c.on("selection:created", () => emit("selection"));
    c.on("selection:updated", () => emit("selection"));
    c.on("selection:cleared", () => emit("selection"));
    c.on("object:scaling", () => emit("transform"));
    c.on("object:moving", () => emit("transform"));
    c.on("object:rotating", () => emit("transform"));
    bindPan(wrap);
    new ResizeObserver(() => ed.resize()).observe(wrap);
    wrap.addEventListener("wheel", (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        ed.zoomAt(ed.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1), e.offsetX, e.offsetY);
      } else {
        e.preventDefault();
        ed.pan.x -= e.deltaX;
        ed.pan.y -= e.deltaY;
        ed.applyView();
      }
    }, { passive: false });
  };

  ed.resize = () => {
    const r = ed.wrap.getBoundingClientRect();
    if (!r.width || !r.height) return;
    ed.canvas.setDimensions({ width: r.width, height: r.height });
    if (ed.fitOnResize) ed.fit();
    else ed.applyView();
  };
  ed.applyView = () => {
    ed.canvas.setViewportTransform([ed.zoom, 0, 0, ed.zoom, ed.pan.x, ed.pan.y]);
    ed.canvas.requestRenderAll();
    emit("zoom", ed.zoom);
  };
  ed.fit = () => {
    const w = ed.canvas.getWidth(), h = ed.canvas.getHeight();
    const pad = w < 700 ? 16 : 48;
    const z = Math.max(0.05, Math.min((w - pad * 2) / ed.doc.width, (h - pad * 2) / ed.doc.height));
    ed.zoom = z;
    ed.pan = { x: (w - ed.doc.width * z) / 2, y: (h - ed.doc.height * z) / 2 };
    ed.fitOnResize = true;
    ed.applyView();
  };
  ed.zoomAt = (z, cx, cy) => {
    z = Math.min(8, Math.max(0.05, z));
    cx = cx ?? ed.canvas.getWidth() / 2;
    cy = cy ?? ed.canvas.getHeight() / 2;
    const k = z / ed.zoom;
    ed.pan = { x: cx - (cx - ed.pan.x) * k, y: cy - (cy - ed.pan.y) * k };
    ed.zoom = z;
    ed.fitOnResize = false;
    ed.applyView();
  };

  function bindPan(wrap) {
    const c = ed.canvas;
    const pts = new Map();
    let last = null, panning = false, pinch = null, spaceDown = false;
    ed.setSpace = (v) => { spaceDown = v; wrap.style.cursor = v ? "grab" : ""; c.selection = !v; };
    wrap.addEventListener("pointerdown", (e) => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: ed.zoom, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
        c.discardActiveObject();
        c.selection = false;
        panning = false;
      }
    }, true);
    c.on("mouse:down", (o) => {
      const e = o.e;
      const empty = !o.target;
      if (spaceDown || e.button === 1 || (e.pointerType === "touch" && empty && pts.size < 2)) {
        panning = true;
        last = { x: e.clientX, y: e.clientY };
        c.selection = false;
        wrap.style.cursor = "grabbing";
      }
    });
    wrap.addEventListener("pointermove", (e) => {
      if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size >= 2) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        const r = wrap.getBoundingClientRect();
        const mx = (a.x + b.x) / 2 - r.left, my = (a.y + b.y) / 2 - r.top;
        const z = Math.min(8, Math.max(0.05, pinch.z * (d / pinch.d)));
        const k = z / ed.zoom;
        ed.pan = { x: mx - (mx - ed.pan.x) * k + (mx - (pinch.mx - r.left)) * 0, y: my - (my - ed.pan.y) * k };
        ed.zoom = z;
        ed.fitOnResize = false;
        ed.applyView();
        return;
      }
      if (panning && last) {
        ed.pan.x += e.clientX - last.x;
        ed.pan.y += e.clientY - last.y;
        last = { x: e.clientX, y: e.clientY };
        ed.fitOnResize = false;
        ed.applyView();
      }
    });
    const up = (e) => {
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = null;
      if (!pts.size) {
        panning = false;
        last = null;
        c.selection = !spaceDown;
        wrap.style.cursor = spaceDown ? "grab" : "";
      }
    };
    wrap.addEventListener("pointerup", up, true);
    wrap.addEventListener("pointercancel", up, true);
  }

  function drawBackdrop() {
    const c = ed.canvas, ctx = c.getContext();
    if (!ed.doc) return;
    const v = c.viewportTransform;
    const p = ed.doc.pages[ed.page];
    ctx.save();
    ctx.setTransform(v[0], 0, 0, v[3], v[4], v[5]);
    ctx.shadowColor = "rgba(0,0,0,.18)";
    ctx.shadowBlur = 24 / ed.zoom;
    ctx.shadowOffsetY = 6 / ed.zoom;
    ctx.fillStyle = p.background || "#ffffff";
    ctx.fillRect(0, 0, ed.doc.width, ed.doc.height);
    ctx.shadowColor = "transparent";
    if (ed.grid) {
      const step = ed.doc.width > 1500 ? 100 : 50;
      ctx.strokeStyle = "rgba(120,120,140,.28)";
      ctx.lineWidth = 1 / ed.zoom;
      ctx.beginPath();
      for (let x = step; x < ed.doc.width; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, ed.doc.height); }
      for (let y = step; y < ed.doc.height; y += step) { ctx.moveTo(0, y); ctx.lineTo(ed.doc.width, y); }
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawGuides() {
    const c = ed.canvas, ctx = c.getContext();
    if (!ed.doc) return;
    const v = c.viewportTransform;
    ctx.save();
    ctx.setTransform(v[0], 0, 0, v[3], v[4], v[5]);
    ctx.lineWidth = 1 / ed.zoom;
    if (ed.margins) {
      const m = Math.round(Math.min(ed.doc.width, ed.doc.height) * 0.05);
      ctx.setLineDash([6 / ed.zoom, 4 / ed.zoom]);
      ctx.strokeStyle = "rgba(0,163,217,.9)";
      ctx.strokeRect(m, m, ed.doc.width - m * 2, ed.doc.height - m * 2);
    }
    if (ed.guides) {
      ctx.setLineDash([]);
      ctx.strokeStyle = "#E4007C";
      ctx.beginPath();
      for (const x of ed.guides.x) { ctx.moveTo(x, -4000); ctx.lineTo(x, ed.doc.height + 4000); }
      for (const y of ed.guides.y) { ctx.moveTo(-4000, y); ctx.lineTo(ed.doc.width + 4000, y); }
      ctx.stroke();
    }
    ctx.restore();
  }
  function snapMove(e) {
    if (!ed.snap) return;
    const o = e.target, c = ed.canvas;
    const th = 6 / ed.zoom;
    const r = o.getBoundingRect();
    const z = ed.zoom, v = c.viewportTransform;
    const b = { l: (r.left - v[4]) / z, t: (r.top - v[5]) / z, w: r.width / z, h: r.height / z };
    const xs = [0, ed.doc.width / 2, ed.doc.width], ys = [0, ed.doc.height / 2, ed.doc.height];
    const sel = new Set(o.type === "activeselection" ? o.getObjects() : [o]);
    for (const q of c.getObjects()) {
      if (sel.has(q) || !q.visible) continue;
      const qr = q.getBoundingRect();
      const l = (qr.left - v[4]) / z, t = (qr.top - v[5]) / z, w = qr.width / z, h = qr.height / z;
      xs.push(l, l + w / 2, l + w);
      ys.push(t, t + h / 2, t + h);
    }
    let dx = null, dy = null, gx = [], gy = [];
    for (const x of xs) for (const a of [b.l, b.l + b.w / 2, b.l + b.w]) { const d = x - a; if (Math.abs(d) <= th && (dx === null || Math.abs(d) < Math.abs(dx))) { dx = d; gx = [x]; } else if (dx !== null && Math.abs(d - dx) < 0.01) gx.push(x); }
    for (const y of ys) for (const a of [b.t, b.t + b.h / 2, b.t + b.h]) { const d = y - a; if (Math.abs(d) <= th && (dy === null || Math.abs(d) < Math.abs(dy))) { dy = d; gy = [y]; } else if (dy !== null && Math.abs(d - dy) < 0.01) gy.push(y); }
    if (dx !== null) o.left += dx;
    if (dy !== null) o.top += dy;
    if (ed.grid && dx === null && dy === null) {
      const step = ed.doc.width > 1500 ? 100 : 50;
      const gl = Math.round(o.left / step) * step, gt = Math.round(o.top / step) * step;
      if (Math.abs(gl - o.left) < th) o.left = gl;
      if (Math.abs(gt - o.top) < th) o.top = gt;
    }
    o.setCoords();
    ed.guides = { x: gx, y: gy };
  }

  ed.toDoc = () => {
    const p = ed.doc.pages[ed.page];
    ed.canvas.discardActiveObject();
    const out = [];
    for (const f of ed.canvas.getObjects()) {
      const n = GL.fromFabric(f);
      if (n) out.push(n);
    }
    p.objects = out;
    return ed.doc;
  };

  ed.showPage = async (i, { keepHistory = true } = {}) => {
    ed.loading = true;
    const c = ed.canvas;
    const page = ed.doc.pages[i];
    await GL.ensureDocFonts({ pages: [page] });
    const objs = [];
    for (const o of page.objects) {
      try { objs.push(await GL.toFabric(o)); } catch (e) { console.warn("Objet ignoré", o.type, e.message); ed.skipped = (ed.skipped || 0) + 1; }
    }
    c.discardActiveObject();
    c.remove(...c.getObjects());
    ed.page = i;
    for (const f of objs) c.add(f);
    ed.loading = false;
    c.requestRenderAll();
    emit("page");
    emit("selection");
  };

  ed.load = async (doc) => {
    ed.doc = doc;
    ed.page = 0;
    ed.hist = [];
    ed.hi = -1;
    ed.skipped = 0;
    await ed.showPage(0);
    ed.snapshot("Ouverture");
    ed.resize();
    ed.fit();
  };

  ed.snapshot = (label) => {
    ed.toDoc();
    const s = JSON.stringify({ doc: ed.doc, page: ed.page });
    if (ed.hist[ed.hi] && ed.hist[ed.hi].s === s) return false;
    ed.hist = ed.hist.slice(0, ed.hi + 1);
    ed.hist.push({ s, label });
    if (ed.hist.length > 120) ed.hist.shift();
    ed.hi = ed.hist.length - 1;
    return true;
  };
  let soon;
  ed.commitSoon = (label) => { clearTimeout(soon); soon = setTimeout(() => ed.commit(label), 500); };
  ed.commit = (label = "Modification") => {
    if (ed.loading) return false;
    clearTimeout(soon);
    const changed = ed.snapshotLive(label);
    if (changed) emit("change", label);
    return changed;
  };
  ed.snapshotLive = (label) => {
    const c = ed.canvas;
    const p = ed.doc.pages[ed.page];
    const act = c.getActiveObject();
    const multi = act && act.type === "activeselection" ? act.getObjects().slice() : null;
    if (multi) c.discardActiveObject();
    const objs = [];
    for (const f of c.getObjects()) {
      const n = GL.fromFabric(f);
      if (n) objs.push(n);
    }
    p.objects = objs;
    if (multi) { const as = new fabric.ActiveSelection(multi, { canvas: c }); c.setActiveObject(as); c.requestRenderAll(); }
    const s = JSON.stringify({ doc: ed.doc, page: ed.page });
    if (ed.hist[ed.hi] && ed.hist[ed.hi].s === s) return false;
    ed.hist = ed.hist.slice(0, ed.hi + 1);
    ed.hist.push({ s, label });
    if (ed.hist.length > 120) ed.hist.shift();
    ed.hi = ed.hist.length - 1;
    return true;
  };
  ed.restore = async (i) => {
    const h = ed.hist[i];
    if (!h) return;
    const { doc, page } = JSON.parse(h.s);
    ed.hi = i;
    ed.doc = doc;
    await ed.showPage(Math.min(page, doc.pages.length - 1));
    emit("change", "history");
  };
  ed.undo = () => { if (ed.hi > 0) return ed.restore(ed.hi - 1); };
  ed.redo = () => { if (ed.hi < ed.hist.length - 1) return ed.restore(ed.hi + 1); };

  ed.add = (fobj, { select = true, center = false } = {}) => {
    const c = ed.canvas;
    if (center) {
      fobj.set({ left: (ed.doc.width - fobj.getScaledWidth()) / 2, top: (ed.doc.height - fobj.getScaledHeight()) / 2 });
    }
    c.add(fobj);
    fobj.setCoords();
    if (select) c.setActiveObject(fobj);
    c.requestRenderAll();
    ed.commit("Ajout");
    return fobj;
  };
  ed.addObject = async (o, opt) => ed.add(await GL.toFabric({ id: GL.uid(), ...o }), opt);

  ed.sel = () => ed.canvas.getActiveObjects();
  ed.deleteSel = () => {
    const s = ed.sel();
    if (!s.length) return;
    ed.canvas.discardActiveObject();
    s.forEach((o) => ed.canvas.remove(o));
    ed.canvas.requestRenderAll();
    ed.commit("Suppression");
  };
  ed.duplicateSel = async () => {
    const s = ed.sel();
    if (!s.length) return;
    const clones = [];
    ed.canvas.discardActiveObject();
    for (const o of s) {
      const c2 = await o.clone(["glId", "glName", "glLocked", "glHidden", "glSrc", "glCrop", "glFrame", "glFilters", "glReplace", "glPath", "glGradient", "glEditable"]);
      c2.set({ left: o.left + 24, top: o.top + 24, glId: GL.uid() });
      ed.canvas.add(c2);
      clones.push(c2);
    }
    if (clones.length === 1) ed.canvas.setActiveObject(clones[0]);
    else ed.canvas.setActiveObject(new fabric.ActiveSelection(clones, { canvas: ed.canvas }));
    ed.canvas.requestRenderAll();
    ed.commit("Duplication");
  };
  ed.copy = () => { ed.clipboard = ed.sel().map((o) => GL.fromFabric(o)).filter(Boolean); };
  ed.paste = async () => {
    if (!ed.clipboard || !ed.clipboard.length) return;
    const made = [];
    ed.canvas.discardActiveObject();
    for (const o of ed.clipboard) {
      const n = { ...GL.clone(o), id: GL.uid(), x: (o.x || 0) + 30, y: (o.y || 0) + 30, baseline: o.baseline ? o.baseline + 30 : undefined };
      const f = await GL.toFabric(n);
      ed.canvas.add(f);
      made.push(f);
    }
    ed.clipboard = ed.clipboard.map((o) => ({ ...o, x: o.x + 30, y: o.y + 30, baseline: o.baseline ? o.baseline + 30 : undefined }));
    ed.canvas.setActiveObject(made.length === 1 ? made[0] : new fabric.ActiveSelection(made, { canvas: ed.canvas }));
    ed.canvas.requestRenderAll();
    ed.commit("Collage");
  };
  ed.group = () => {
    const a = ed.canvas.getActiveObject();
    if (!a || a.type !== "activeselection") return;
    const objs = a.getObjects();
    ed.canvas.discardActiveObject();
    const g = new fabric.Group(objs.slice(), { glId: GL.uid(), glName: "Groupe", objectCaching: true });
    objs.forEach((o) => ed.canvas.remove(o));
    ed.canvas.add(g);
    ed.canvas.setActiveObject(g);
    ed.canvas.requestRenderAll();
    ed.commit("Groupement");
  };
  ed.ungroup = () => {
    const g = ed.canvas.getActiveObject();
    if (!g || g.type !== "group") return;
    const items = g.removeAll();
    ed.canvas.remove(g);
    items.forEach((o) => { o.set({ glId: o.glId || GL.uid() }); ed.canvas.add(o); });
    ed.canvas.setActiveObject(new fabric.ActiveSelection(items, { canvas: ed.canvas }));
    ed.canvas.requestRenderAll();
    ed.commit("Dégroupement");
  };
  ed.order = (dir) => {
    const s = ed.sel();
    const c = ed.canvas;
    const objs = dir === "front" || dir === "up" ? s.slice() : s.slice().reverse();
    for (const o of objs) {
      if (dir === "front") c.bringObjectToFront(o);
      else if (dir === "back") c.sendObjectToBack(o);
      else if (dir === "up") c.bringObjectForward(o);
      else c.sendObjectBackwards(o);
    }
    c.requestRenderAll();
    ed.commit("Ordre des calques");
    emit("layers");
  };
  ed.align = (how) => {
    const s = ed.sel();
    if (!s.length) return;
    const a = ed.canvas.getActiveObject();
    const box = s.length > 1 ? { l: a.left + (a.group ? 0 : 0), t: a.top, w: a.getScaledWidth(), h: a.getScaledHeight() } : { l: 0, t: 0, w: ed.doc.width, h: ed.doc.height };
    const ref = s.length > 1 ? box : { l: 0, t: 0, w: ed.doc.width, h: ed.doc.height };
    const items = s.length > 1 ? s.map((o) => ({ o, r: o.getBoundingRect() })) : s.map((o) => ({ o, r: o.getBoundingRect() }));
    const toDoc = (r) => ({ l: r.left, t: r.top, w: r.width, h: r.height });
    if (s.length > 1) ed.canvas.discardActiveObject();
    const bb = s.length > 1 ? (() => { const rs = items.map((i) => toDoc(i.r)); const l = Math.min(...rs.map((r) => r.l)), t = Math.min(...rs.map((r) => r.t)), r2 = Math.max(...rs.map((r) => r.l + r.w)), b2 = Math.max(...rs.map((r) => r.t + r.h)); return { l, t, w: r2 - l, h: b2 - t }; })() : ref;
    for (const { o, r } of items) {
      const d = toDoc(r);
      if (how === "left") o.left += bb.l - d.l;
      if (how === "hcenter") o.left += bb.l + bb.w / 2 - (d.l + d.w / 2);
      if (how === "right") o.left += bb.l + bb.w - (d.l + d.w);
      if (how === "top") o.top += bb.t - d.t;
      if (how === "vcenter") o.top += bb.t + bb.h / 2 - (d.t + d.h / 2);
      if (how === "bottom") o.top += bb.t + bb.h - (d.t + d.h);
      o.setCoords();
    }
    if (s.length > 1) ed.canvas.setActiveObject(new fabric.ActiveSelection(s, { canvas: ed.canvas }));
    ed.canvas.requestRenderAll();
    ed.commit("Alignement");
  };
  ed.flip = (axis) => {
    const s = ed.sel().filter((o) => o.type !== "textbox" && !o.glLocked);
    if (!s.length) return;
    s.forEach((o) => { o.set(axis === "x" ? "flipX" : "flipY", !(axis === "x" ? o.flipX : o.flipY)); o.setCoords(); });
    ed.canvas.requestRenderAll();
    ed.commit("Miroir");
  };
  ed.distribute = (axis) => {
    const s = ed.sel();
    if (s.length < 3) return;
    ed.canvas.discardActiveObject();
    const items = s.map((o) => { const r = o.getBoundingRect(); return { o, p: axis === "h" ? r.left : r.top, d: axis === "h" ? r.width : r.height }; }).sort((a, b) => a.p - b.p);
    const first = items[0], last = items[items.length - 1];
    const gap = (last.p + last.d - first.p - items.reduce((t, i) => t + i.d, 0)) / (items.length - 1);
    let cur = first.p + first.d + gap;
    for (let i = 1; i < items.length - 1; i++) {
      const it = items[i];
      if (axis === "h") it.o.left += cur - it.p; else it.o.top += cur - it.p;
      it.o.setCoords();
      cur += it.d + gap;
    }
    ed.canvas.setActiveObject(new fabric.ActiveSelection(s, { canvas: ed.canvas }));
    ed.canvas.requestRenderAll();
    ed.commit("Répartition");
  };
  ed.shadowOf = (o) => (o.shadow ? { color: String(o.shadow.color), blur: o.shadow.blur, x: o.shadow.offsetX, y: o.shadow.offsetY } : null);
  ed.setShadow = (o, patch) => {
    if (patch === null) o.set("shadow", null);
    else {
      const n = { color: "rgba(0,0,0,0.35)", blur: 24, x: 0, y: 10, ...(ed.shadowOf(o) || {}), ...patch };
      o.set("shadow", new fabric.Shadow({ color: n.color, blur: n.blur, offsetX: n.x, offsetY: n.y }));
    }
    o.dirty = true;
    ed.canvas.requestRenderAll();
  };
  ed.copyStyle = () => {
    const o = ed.sel()[0];
    if (!o) return false;
    const txt = o.type === "textbox";
    ed.styleClip = { txt, fill: typeof o.fill === "string" ? o.fill : null, grad: o.glGradient || null, stroke: o.stroke || null, sw: o.strokeWidth || 0, opacity: o.opacity ?? 1, shadow: ed.shadowOf(o), font: txt ? { fontFamily: o.fontFamily, fontWeight: o.fontWeight, charSpacing: o.charSpacing, lineHeight: o.lineHeight, textAlign: o.textAlign } : null };
    return true;
  };
  ed.pasteStyle = async () => {
    const c = ed.styleClip;
    const s = ed.sel();
    if (!c || !s.length) return false;
    for (const o of s) {
      if (o.glLocked) continue;
      const txt = o.type === "textbox", img = o.type === "image";
      o.set("opacity", c.opacity);
      ed.setShadow(o, c.shadow);
      if (!img && c.txt === txt) {
        if (c.grad) { o.glGradient = c.grad; o.set("fill", GL.gradient(c.grad, o.getScaledWidth(), o.getScaledHeight())); }
        else if (c.fill) { o.glGradient = null; o.set("fill", c.fill); }
      }
      if (!img && !txt && !c.txt) { o.set({ stroke: c.stroke, strokeWidth: c.sw }); }
      if (txt && c.font) { await GL.ensureFont(c.font.fontFamily, c.font.fontWeight); o.set(c.font); o.initDimensions(); }
      o.setCoords();
    }
    ed.canvas.requestRenderAll();
    ed.commit("Coller le style");
    return true;
  };
  ed.nudge = (dx, dy) => {
    const s = ed.sel();
    if (!s.length) return;
    s.forEach((o) => { if (!o.glLocked) { o.left += dx; o.top += dy; o.setCoords(); } });
    ed.canvas.requestRenderAll();
    ed.commitSoon("Déplacement");
    emit("transform");
  };
  ed.setBackground = (color) => { ed.doc.pages[ed.page].background = color; ed.canvas.requestRenderAll(); ed.commit("Arrière-plan"); };

  ed.addPage = async (dup) => {
    ed.toDoc();
    const src = ed.doc.pages[ed.page];
    const p = { id: "p" + Math.random().toString(36).slice(2, 7), background: dup ? src.background : "#ffffff", objects: dup ? GL.clone(src.objects).map((o) => ({ ...o, id: GL.uid() })) : [] };
    ed.doc.pages.splice(ed.page + 1, 0, p);
    await ed.showPage(ed.page + 1);
    ed.snapshot("Page ajoutée");
    emit("change", "page");
  };
  ed.deletePage = async () => {
    if (ed.doc.pages.length < 2) return false;
    ed.toDoc();
    ed.doc.pages.splice(ed.page, 1);
    await ed.showPage(Math.min(ed.page, ed.doc.pages.length - 1));
    ed.snapshot("Page supprimée");
    emit("change", "page");
    return true;
  };
  ed.movePage = async (d) => {
    const i = ed.page, j = i + d;
    if (j < 0 || j >= ed.doc.pages.length) return;
    ed.toDoc();
    const [p] = ed.doc.pages.splice(i, 1);
    ed.doc.pages.splice(j, 0, p);
    await ed.showPage(j);
    ed.snapshot("Page déplacée");
    emit("change", "page");
  };
  ed.goPage = async (i) => { ed.toDoc(); await ed.showPage(i); };

  ed.resizeDoc = async (w, h) => {
    ed.toDoc();
    const W = ed.doc.width, H = ed.doc.height;
    const s = Math.min(w / W, h / H);
    for (const p of ed.doc.pages) {
      for (const o of p.objects) {
        const full = o.width && o.height && o.width >= W * 0.95 && o.height >= H * 0.95 && o.x <= W * 0.02 && o.y <= H * 0.02;
        if (full) { o.x = 0; o.y = 0; o.width = w; o.height = h; continue; }
        const bw = o.width || 0;
        const cx = (o.x + bw / 2) / W, top = o.type === "text" ? o.baseline - GL.baseOff(o.fontSize) : o.y;
        const bh = o.type === "text" ? o.fontSize * 1.13 * (o.lineHeight || 1.2) * (o.text || "x").split("\n").length : o.height || 0;
        const cy = (top + bh / 2) / H;
        const nw = bw * s, nh = bh * s;
        o.x = Math.round(cx * w - nw / 2);
        const ny = cy * h - nh / 2;
        if (o.type === "text") {
          o.fontSize = Math.round(o.fontSize * s * 100) / 100;
          o.letterSpacing = (o.letterSpacing || 0) * s;
          o.width = nw;
          o.baseline = ny + GL.baseOff(o.fontSize);
        } else {
          o.y = Math.round(ny);
          o.width = nw;
          if (o.height !== undefined) o.height = nh;
          if (o.rx) o.rx *= s;
          if (o.strokeWidth) o.strokeWidth *= s;
        }
      }
    }
    ed.doc.width = w;
    ed.doc.height = h;
    ed.doc.orientation = w > h * 1.02 ? "paysage" : w < h * 0.98 ? "portrait" : "carré";
    await ed.showPage(ed.page);
    ed.snapshot("Format adapté");
    ed.fit();
    emit("change", "format");
  };
})();
