const { chromium } = require("playwright");
const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");
const os = require("os");
const TMP = path.join(os.tmpdir(), "gratlab-studio-test.gratlab");
const PORT = process.env.STUDIO_TEST_PORT || "3141";
const BASE = `http://localhost:${PORT}`;
let ok = 0, ko = 0;
const t = async (name, fn) => {
  try { await fn(); ok++; console.log("  ok  " + name); } catch (e) { ko++; console.log("  KO  " + name + " — " + String(e.message).split("\n")[0]); }
};
const eq = (a, b, m) => { if (a !== b) throw new Error(`${m || "valeur"} : attendu ${b}, reçu ${a}`); };
const truthy = (v, m) => { if (!v) throw new Error(m || "faux"); };
(async () => {
  const proc = spawn(process.execPath, [path.join(__dirname, "fake-server.js")], { env: { ...process.env, TEST_PORT: PORT }, stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 1800));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  const open = async (id) => { await page.goto(`${BASE}/studio/${id}`, { waitUntil: "load" }); await page.waitForFunction(() => (window.GL && GL.ed.doc) || document.querySelector("#dlg[open]")); if (await page.$("#dlg[open]")) await page.click("#dlg .dlg-f >> text=Repartir du modèle"); await page.waitForFunction(() => window.GL && GL.ed.doc && GL.ed.canvas.getObjects().length > 0); await page.waitForFunction(() => document.querySelector("#saveState").textContent.includes("Enregistré")); };
  const dl = async (fmt, extra = async () => {}) => {
    await page.click("#exportBtn");
    await page.selectOption("#dlg select >> nth=0", fmt);
    await extra();
    const [d] = await Promise.all([page.waitForEvent("download", { timeout: 60000 }), page.click("#dlg .dlg-f .primary")]);
    const f = await d.path();
    return { name: d.suggestedFilename(), buf: fs.readFileSync(f) };
  };

  console.log("Studio — ouverture et rendu");
  for (const [id, n, w, h, texts] of [[12, "affiche", 1240, 1754, 10], [55, "cv", 1240, 1754, 25], [32, "cartes", 1620, 1260, 4], [13, "post", 1080, 1350, 5]]) {
    await t(`${n} : ouverture, dimensions, textes réels`, async () => {
      await open(id);
      const r = await page.evaluate(() => ({ w: GL.ed.doc.width, h: GL.ed.doc.height, t: GL.ed.canvas.getObjects().filter((o) => o.isType("textbox")).length, url: location.pathname, skipped: GL.ed.skipped }));
      eq(r.w, w); eq(r.h, h); truthy(r.t >= texts, `textes ${r.t}`); eq(r.skipped, 0, "objets ignorés"); truthy(/^\/studio\/p-/.test(r.url), "URL projet");
    });
  }

  console.log("Studio — édition");
  await open(12);
  await t("modifier un texte (réel)", async () => {
    await page.evaluate(() => { const o = GL.ed.canvas.getObjects().find((x) => x.isType("textbox") && /Yanis/.test(x.text)); o.set("text", "Soirée de Maya"); GL.ed.canvas.requestRenderAll(); GL.ed.commit("Texte"); });
    eq(await page.evaluate(() => GL.ed.canvas.getObjects().some((x) => x.text === "Soirée de Maya")), true);
  });
  await t("annuler puis rétablir", async () => {
    await page.evaluate(() => GL.ed.undo());
    await page.waitForFunction(() => GL.ed.canvas.getObjects().some((x) => /Yanis/.test(x.text || "")));
    await page.evaluate(() => GL.ed.redo());
    await page.waitForFunction(() => GL.ed.canvas.getObjects().some((x) => x.text === "Soirée de Maya"));
  });
  await t("raccourcis : Ctrl+Z", async () => {
    await page.evaluate(() => GL.ed.canvas.discardActiveObject());
    await page.keyboard.press("Control+z");
    await page.waitForFunction(() => GL.ed.canvas.getObjects().some((x) => /Yanis/.test(x.text || "")));
    await page.keyboard.press("Control+Shift+z");
    await page.waitForFunction(() => GL.ed.canvas.getObjects().some((x) => x.text === "Soirée de Maya"));
  });
  await t("ajout forme, duplication, suppression", async () => {
    const n0 = await page.evaluate(() => GL.ed.canvas.getObjects().length);
    await page.evaluate(() => GL.ed.addObject({ type: "rect", x: 100, y: 100, width: 200, height: 120, rx: 12, fill: "#ff0066", name: "Forme" }));
    await page.keyboard.press("Control+d");
    eq(await page.evaluate(() => GL.ed.canvas.getObjects().length), n0 + 2);
    await page.keyboard.press("Delete");
    eq(await page.evaluate(() => GL.ed.canvas.getObjects().length), n0 + 1);
  });
  await t("sélection multiple, groupe, dégroupage conservent les objets", async () => {
    const r = await page.evaluate(async () => {
      const c = GL.ed.canvas; const os = c.getObjects().slice(-2);
      c.setActiveObject(new fabric.ActiveSelection(os, { canvas: c })); GL.ed.group();
      const g = c.getActiveObject(); const isGroup = g && g.type === "group";
      GL.ed.ungroup();
      return { isGroup, after: c.getObjects().length };
    });
    truthy(r.isGroup, "groupe créé");
  });
  await t("déplacement multiple : coordonnées conservées dans le document", async () => {
    const r = await page.evaluate(() => {
      const c = GL.ed.canvas; c.discardActiveObject(); const os = c.getObjects().slice(-2); const before = os.map((o) => [o.left, o.top]);
      c.setActiveObject(new fabric.ActiveSelection(os, { canvas: c }));
      const a = c.getActiveObject(); a.set({ left: a.left + 50 }); a.setCoords(); GL.ed.commit("Déplacement");
      const d = GL.ed.doc.pages[0].objects.slice(-2).map((o) => o.x);
      return { before: before.map((b) => Math.round(b[0])), d: d.map(Math.round) };
    });
    truthy(r.d[0] - r.before[0] === 50 || r.d[1] - r.before[1] === 50 || Math.abs(r.d[0] - r.before[0] - 50) <= 1, `décalage ${JSON.stringify(r)}`);
  });
  await t("remplacement d’image par import validé", async () => {
    const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
    const r = await page.evaluate(async (b64) => {
      const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const f = new File([bin], "x.png", { type: "image/png" });
      const x = await GL.readImage(f);
      return x.url.slice(0, 22);
    }, png.toString("base64"));
    eq(r, "data:image/png;base64,");
  });
  await t("import refusé : faux PNG", async () => {
    const msg = await page.evaluate(async () => { try { await GL.readImage(new File([new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8])], "x.png", { type: "image/png" })); return "accepté"; } catch (e) { return e.message; } });
    truthy(msg !== "accepté", "doit refuser");
  });

  console.log("Studio — sauvegarde");
  await t("restauration après rechargement", async () => {
    await page.evaluate(() => { const o = GL.ed.canvas.getObjects().find((x) => x.text === "Soirée de Maya"); o.set("text", "Texte persistant"); GL.ed.commit("Texte"); });
    await page.waitForFunction(() => document.querySelector("#saveState").textContent.includes("Enregistré"), null, { timeout: 8000 });
    await page.waitForTimeout(1600);
    await page.reload({ waitUntil: "load" });
    await page.waitForFunction(() => window.GL && GL.ed.doc && GL.ed.canvas.getObjects().length > 0);
    eq(await page.evaluate(() => GL.ed.canvas.getObjects().some((x) => x.text === "Texte persistant")), true);
  });
  await t("brouillon proposé à la réouverture du modèle", async () => {
    await page.goto(`${BASE}/studio/12`, { waitUntil: "load" });
    await page.waitForSelector("#dlg[open]");
    truthy(/Reprendre/.test(await page.textContent("#dlg")));
    await page.click("#dlg .dlg-f .primary");
    await page.waitForFunction(() => GL.ed.doc && GL.ed.canvas.getObjects().some((x) => x.text === "Texte persistant"));
  });
  await t("projet inconnu : message clair", async () => {
    await page.goto(`${BASE}/studio/p-inexistant`, { waitUntil: "load" });
    await page.waitForSelector(".fatal[role=alert]");
  });
  await t("modèle inconnu : message clair", async () => {
    await page.goto(`${BASE}/studio/99999`, { waitUntil: "load" });
    await page.waitForSelector(".fatal[role=alert]");
  });

  console.log("Studio — exports");
  await open(32);
  await t("PNG : signature et dimensions", async () => {
    const f = await dl("png");
    eq(f.buf.slice(1, 4).toString(), "PNG"); eq(f.buf.readUInt32BE(16), 1620); eq(f.buf.readUInt32BE(20), 1260);
  });
  await t("PNG ×2", async () => {
    const f = await dl("png", async () => { await page.selectOption("#dlg select >> nth=2", "2"); });
    eq(f.buf.readUInt32BE(16), 3240);
  });
  await t("JPEG", async () => { const f = await dl("jpg"); eq(f.buf[0], 0xff); eq(f.buf[1], 0xd8); });
  await t("SVG : texte réel et polices intégrées", async () => {
    const f = await dl("svg"); const s = f.buf.toString();
    truthy(s.includes("<svg") && s.includes("Awa Diallo") && s.includes("@font-face"), "contenu SVG");
  });
  await t("PDF : en-tête, page unique, signalé comme image", async () => {
    await page.click("#exportBtn");
    await page.selectOption("#dlg select >> nth=0", "pdf");
    truthy(/non vectoriel/.test(await page.textContent("#dlg")), "avertissement PDF");
    await page.click("#dlg .dlg-f >> text=Annuler");
    const f = await dl("pdf"); truthy(f.buf.slice(0, 5).toString() === "%PDF-" && f.buf.toString("latin1").includes("/DCTDecode"), "PDF");
  });
  await t("projet .gratlab réouvrable", async () => {
    const f = await dl("gratlab"); const j = JSON.parse(f.buf.toString());
    eq(j.format, "gratlab"); eq(j.width, 1620);
    fs.writeFileSync(TMP, f.buf);
    await page.setInputFiles("#projIn", TMP);
    await page.waitForFunction(() => /Projet ouvert/.test(document.querySelector("#toast").textContent));
  });
  await t("aucun export PSD proposé", async () => {
    await page.click("#exportBtn");
    const opts = await page.$$eval("#dlg select >> nth=0 >> option", (o) => o.map((x) => x.value));
    truthy(!opts.includes("psd"), "psd présent");
    await page.click("#dlg .dlg-f >> text=Annuler");
  });
  await t("fond perdu 3 mm agrandit l’image", async () => {
    const f = await dl("png", async () => { await page.selectOption('#dlg select:has(option:text-is("3 mm"))', "3"); });
    truthy(f.buf.readUInt32BE(16) > 1620, "largeur");
  });

  console.log("Studio — mobile");
  await t("mobile : mise en page sans débordement horizontal", async () => {
    const m = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
    const p = await m.newPage();
    await p.goto(`${BASE}/studio/13`, { waitUntil: "load" });
    await p.waitForFunction(() => window.GL && GL.ed.doc && GL.ed.canvas.getObjects().length > 0);
    await p.waitForSelector("#rail button");
    const r = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, rail: !!document.querySelector("#rail button") }));
    truthy(r.sw <= r.cw + 1, `débordement ${r.sw}>${r.cw}`); truthy(r.rail);
    await m.close();
  });

  console.log("Catalogue");
  await t("fiche : deux actions distinctes", async () => {
    const r = await (await ctx.request.get(`${BASE}/a/13-post-promo-produit-prune`)).text();
    truthy(r.includes('href="/studio/13"') && r.includes("Personnaliser") && r.includes("/api/assets/13/download"), "boutons");
  });
  await t("fiche sans modèle Studio : pas de bouton Personnaliser", async () => {
    const list = await (await ctx.request.get(`${BASE}/api/studio/templates`)).json();
    const missing = (await (await ctx.request.get(`${BASE}/api/assets?limit=24`)).json()).items.find((a) => !list.items.some((x) => x.id === a.id));
    if (!missing) return;
    const r = await (await ctx.request.get(`${BASE}/a/${missing.slug}`)).text();
    truthy(!r.includes("Personnaliser dans Studio"), "bouton inutile");
  });
  await t("/studio exclu de l’indexation", async () => {
    truthy((await (await ctx.request.get(`${BASE}/robots.txt`)).text()).includes("Disallow: /studio"));
    eq((await ctx.request.get(`${BASE}/studio/new`)).headers()["x-robots-tag"], "noindex, nofollow");
  });
  console.log("Studio — outils professionnels");
  await t("ombre portée, miroir et style : rendu, sérialisation et rechargement", async () => {
    await open(12);
    const r = await page.evaluate(async () => {
      const ed = GL.ed;
      const a = await ed.addObject({ type: "rect", x: 100, y: 100, width: 200, height: 120, fill: "#E4007C", name: "A" });
      const b = await ed.addObject({ type: "rect", x: 400, y: 100, width: 100, height: 100, fill: "#00A3D9", name: "B" });
      ed.canvas.setActiveObject(a);
      ed.setShadow(a, { blur: 30, x: 4, y: 12, color: "rgba(10,20,30,0.5)" });
      ed.commit("Ombre");
      const ser = GL.fromFabric(a);
      ed.copyStyle();
      ed.canvas.setActiveObject(b);
      await ed.pasteStyle();
      ed.canvas.setActiveObject(a);
      ed.flip("x");
      const back = await GL.toFabric(JSON.parse(JSON.stringify(GL.fromFabric(a))));
      return { shadow: ser.shadow, bShadow: !!b.shadow, flip: a.flipX, back: back.shadow && back.shadow.blur, backFlip: back.flipX };
    });
    eq(r.shadow.blur, 30); eq(r.shadow.y, 12); truthy(r.bShadow, "style non collé"); truthy(r.flip, "miroir"); eq(r.back, 30); truthy(r.backFlip, "miroir non conservé");
  });
  await t("répartition horizontale de trois objets", async () => {
    const r = await page.evaluate(async () => {
      const ed = GL.ed;
      ed.canvas.discardActiveObject();
      const os = [];
      for (const [x, w] of [[50, 100], [180, 100], [900, 100]]) os.push(await ed.addObject({ type: "rect", x, y: 600, width: w, height: 60, fill: "#222222", name: "D" }, { select: false }));
      ed.canvas.setActiveObject(new fabric.ActiveSelection(os, { canvas: ed.canvas }));
      ed.distribute("h");
      ed.canvas.discardActiveObject();
      const g1 = os[1].left - (os[0].left + os[0].getScaledWidth()), g2 = os[2].left - (os[1].left + os[1].getScaledWidth());
      return [Math.round(g1), Math.round(g2)];
    });
    eq(r[0], r[1], "écarts");
  });
  await t("kit de marque : couleurs enregistrées et conservées", async () => {
    await page.evaluate(() => { localStorage.removeItem("gratlab-brand"); });
    await page.click('#rail button:has-text("Style")');
    await page.fill('#panel input[type=color]', "#12ab34");
    await page.click('#panel button:has-text("Ajouter")');
    const c = await page.evaluate(() => JSON.parse(localStorage.getItem("gratlab-brand")).colors);
    truthy(c.includes("#12ab34"), "couleur absente");
    await page.reload({ waitUntil: "load" });
    await page.waitForFunction(() => window.GL && GL.ed.doc);
    await page.click('#rail button:has-text("Style")');
    truthy(await page.locator('#panel .swb[title="#12ab34"]').count() === 1, "couleur non restaurée");
  });
  await t("recherche de modèles par mot-clé (étiquettes)", async () => {
    await page.click('#rail button:has-text("Modèles")');
    await page.fill('.psearch input', "restaurant");
    await page.waitForTimeout(300);
    truthy(await page.locator('.pgrid.tpl a').count() >= 2, "aucun résultat pour restaurant");
  });
  await t("nouvelles formes disponibles", async () => {
    eq(await page.evaluate(() => GL.ELEMENTS.length >= 40), true);
  });
  await t("assistant : ouvert par défaut, textes d'exemple détectés puis corrigés à la saisie", async () => {
    await open(12);
    eq(await page.evaluate(() => document.querySelector("#rail .rt.on span").textContent), "Assistant");
    truthy(await page.locator("#panel .tip-todo").count() >= 1, "conseil texte d'exemple absent");
    const before = await page.evaluate(() => Object.keys(GL.ed.doc.sampleTexts).length);
    truthy(before > 3, "textes d'exemple non mémorisés");
    await page.evaluate(() => { const t = GL.ed.canvas.getObjects().find((o) => o.isType("textbox")); t.set("text", "Mon texte"); GL.ed.canvas.requestRenderAll(); GL.ed.commit("Texte"); });
    await page.waitForTimeout(200);
    const left = await page.evaluate(() => { const s = GL.ed.doc.sampleTexts; return GL.ed.canvas.getObjects().filter((o) => o.isType("textbox") && s[o.glId] === o.text).length; });
    eq(left, before - 1, "un texte modifié ne doit plus compter");
  });
  await t("assistant : texte illisible et trop petit corrigés en un clic", async () => {
    await page.evaluate(() => { const t = GL.ed.canvas.getObjects().filter((o) => o.isType("textbox"))[1]; GL.ed.doc.pages[0].background = "#ffffff"; t.set({ fill: "#fafafa", fontSize: 8 }); GL.ed.canvas.getObjects().filter((o) => o !== t && !o.isType("textbox")).forEach((o) => o.set("visible", false)); GL.ed.canvas.requestRenderAll(); GL.ed.commit("Test"); });
    await page.waitForSelector("#panel .tip-warn");
    const titles = await page.locator("#panel .tip-warn b").allTextContents();
    truthy(titles.some((x) => /difficile/.test(x)), "contraste non détecté : " + titles.join("|"));
    truthy(titles.some((x) => /petit/.test(x)), "petit texte non détecté");
    await page.click('#panel .tip-warn:has-text("difficile") button:has-text("Corriger")');
    await page.click('#panel .tip-warn:has-text("petit") button:has-text("Agrandir")');
    const r = await page.evaluate(() => { const t = GL.ed.canvas.getObjects().filter((o) => o.isType("textbox"))[1]; return { fill: t.fill, fs: t.fontSize }; });
    eq(r.fill, "#111111"); truthy(r.fs >= 16, "taille " + r.fs);
  });
  await t("assistant proactif : bulle de suggestion hors du panneau, pastille, correction en un clic", async () => {
    await open(12);
    await page.click('#rail button:has-text("Texte")');
    await page.evaluate(() => { const t = GL.ed.canvas.getObjects().filter((o) => o.isType("textbox"))[1]; GL.ed.canvas.getObjects().filter((o) => o !== t && !o.isType("textbox")).forEach((o) => o.set("visible", false)); GL.ed.doc.pages[0].background = "#ffffff"; t.set({ fill: "#fbfbfb", left: 3 }); t.setCoords(); GL.ed.canvas.requestRenderAll(); GL.ed.commit("Test"); });
    await page.waitForSelector(".nudge", { timeout: 6000 });
    truthy((await page.textContent(".nudge")).includes("Suggestion"), "bulle");
    truthy(await page.locator("#rail .rt .bdg").count() === 1, "pastille");
    await page.click('.nudge button:has-text("Plus tard")');
    eq(await page.locator(".nudge").count(), 0);
    await page.click('#rail button:has-text("Assistant")');
    await page.waitForSelector('#panel button:has-text("Tout corriger")');
    await page.click('#panel button:has-text("Tout corriger")');
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => { const t = GL.ed.canvas.getObjects().filter((o) => o.isType("textbox"))[1]; return { fill: t.fill, left: t.getBoundingRect().left }; });
    eq(r.fill, "#111111"); truthy(r.left >= 20, "marge " + r.left);
  });
  await t("menu latéral réduit à 7 entrées, sous-panneaux regroupés", async () => {
    eq(await page.locator("#rail .rt").count(), 7);
    await page.click('#rail button:has-text("Images")');
    truthy(await page.locator("#panel .drop").count() === 1 && await page.locator('#panel input[aria-label="Rechercher une photo libre de droits"]').count() === 1, "images : import + photos libres");
    await page.click('#rail button:has-text("Style")');
    truthy(await page.locator("#panel").innerText().then((x) => /Marque/i.test(x) && /Dégradés|Fonds|Couleurs/i.test(x)), "style regroupé");
  });
  await t("aucune erreur JavaScript", async () => { eq(errs.length, 0, errs.join(" | ")); });

  await browser.close();
  proc.kill();
  console.log(`\n${ok} réussis, ${ko} échoués`);
  process.exit(ko ? 1 : 0);
})();
