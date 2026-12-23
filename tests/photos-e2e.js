const { chromium } = require("playwright");
const { spawn } = require("child_process");
const http = require("http");
const path = require("path");
const PORT = process.env.PHOTOS_TEST_PORT || "3144", UP = 3145;
const BASE = `http://localhost:${PORT}`;
let ok = 0, ko = 0;
const t = async (name, fn) => { try { await fn(); ok++; console.log("  ok  " + name); } catch (e) { ko++; console.log("  KO  " + name + " — " + String(e.message).split("\n")[0]); } };
const eq = (a, b, m) => { if (a !== b) throw new Error(`${m || "valeur"} : attendu ${b}, reçu ${a}`); };
const truthy = (v, m) => { if (!v) throw new Error(m || "faux"); };
const A = "11111111-1111-4111-8111-111111111111", C = "33333333-3333-4333-8333-333333333333";
(async () => {
  const browser0 = await chromium.launch();
  const bp = await browser0.newPage();
  const png = Buffer.from(await bp.evaluate(() => { const c = document.createElement("canvas"); c.width = 320; c.height = 180; const x = c.getContext("2d"); x.fillStyle = "#c46a2b"; x.fillRect(0, 0, 320, 180); x.fillStyle = "#2b6ac4"; x.fillRect(0, 90, 320, 90); return c.toDataURL("image/png").split(",")[1]; }), "base64");
  await browser0.close();
  const up = http.createServer((req, res) => {
    const u = new URL(req.url, "http://x");
    const send = (o) => res.setHeader("Content-Type", "application/json").end(JSON.stringify(o));
    if (u.pathname === "/ov/images/") return send({ result_count: 2, page_count: 1, results: [{ id: A, title: "Marché de Cotonou", creator: "Awa", source: "flickr", license: "cc0", width: 1600, height: 900, foreign_landing_url: "https://flickr.com/p/1" }, { id: C, title: "Carte ancienne", source: "met", license: "pdm", width: 800, height: 1200 }] });
    if (/^\/ov\/images\/[0-9a-f-]{36}\/$/.test(u.pathname)) return send({ license: "cc0", url: `http://127.0.0.1:${UP}/i.png`, title: "x" });
    if (u.pathname.endsWith("/thumb/") || u.pathname === "/i.png") return res.setHeader("Content-Type", "image/png").end(png);
    res.writeHead(404).end();
  });
  await new Promise((r) => up.listen(UP, r));
  const proc = spawn(process.execPath, [path.join(__dirname, "fake-server.js")], { env: { ...process.env, TEST_PORT: PORT, OPENVERSE_BASE: `http://127.0.0.1:${UP}/ov`, PHOTOS_ALLOW_HTTP: "1" }, stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 1800));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  console.log("Photos — page publique");
  await t("la grille se remplit, miniatures chargées", async () => {
    await page.goto(BASE + "/photos", { waitUntil: "load" });
    await page.waitForFunction(() => document.querySelectorAll("#pg .pitem:not(.skel)").length === 2);
    await page.waitForFunction(() => [...document.querySelectorAll("#pg img")].every((i) => i.complete && i.naturalWidth > 0));
  });
  await t("détail : crédit, licence, liens Studio et téléchargement", async () => {
    await page.click("#pg button[data-i='0']");
    await page.waitForSelector("#pdlg[open]");
    truthy((await page.textContent("#pdcredit")).includes("Awa · Flickr · CC0"), "crédit");
    eq(await page.getAttribute("#pdstudio", "href"), `/studio/new?photo=ov-${A}&r=1600x900`);
    truthy((await page.getAttribute("#pddl", "href")).includes("dl=1"), "lien de téléchargement");
    await page.click("#pdcopy");
    truthy((await page.evaluate(() => navigator.clipboard.readText())).includes("Awa"), "presse-papiers");
    await page.keyboard.press("Escape");
  });
  await t("thème et filtre déclenchent une nouvelle recherche", async () => {
    await page.click("#ptopics [data-q='Plage']");
    await page.waitForFunction(() => document.querySelectorAll("#pg .pitem:not(.skel)").length === 2);
    truthy(page.url().includes("q=Plage"), "URL");
  });
  console.log("Photos — Studio");
  await t("lien Studio : document aux dimensions du format, photo plein cadre", async () => {
    await page.goto(`${BASE}/studio/new?photo=ov-${A}&r=1600x900`, { waitUntil: "load" });
    await page.waitForFunction(() => window.GL && GL.ed.doc && GL.ed.canvas.getObjects().length > 0);
    const r = await page.evaluate(() => ({ w: GL.ed.doc.width, h: GL.ed.doc.height, n: GL.ed.canvas.getObjects().length, t: GL.ed.canvas.getObjects()[0].type, fw: GL.ed.canvas.getObjects()[0].glFrame.w }));
    eq(r.w, 1920); eq(r.h, 1080); eq(r.n, 1); eq(r.fw, 1920);
  });
  await t("portrait => 1080×1350", async () => {
    await page.goto(`${BASE}/studio/new?photo=ov-${C}&r=800x1200`, { waitUntil: "load" });
    await page.waitForFunction(() => window.GL && GL.ed.doc && GL.ed.canvas.getObjects().length > 0);
    eq(await page.evaluate(() => GL.ed.doc.height), 1350);
  });
  await t("identifiant invalide : document vierge sans photo", async () => {
    await page.goto(`${BASE}/studio/new?photo=../../x&f=1080x1080`, { waitUntil: "load" });
    await page.waitForFunction(() => window.GL && GL.ed.doc);
    eq(await page.evaluate(() => GL.ed.canvas.getObjects().length), 0);
  });
  await t("panneau Images : recherche, ajout d'une photo, puis remplacement de l'image sélectionnée", async () => {
    await page.click("#rail button[aria-label='Images'], #rail button:has-text('Images')");
    await page.waitForSelector("#panel .phc");
    eq(await page.locator("#panel .phc").count(), 2);
    await page.click("#panel .phc >> nth=0");
    await page.waitForFunction(() => GL.ed.canvas.getObjects().length === 1);
    const before = await page.evaluate(() => GL.ed.canvas.getObjects()[0].glSrc.slice(0, 40));
    truthy(before.startsWith("data:image/"), "image intégrée au document");
    await page.evaluate(() => { const o = GL.ed.canvas.getObjects()[0]; GL.ed.canvas.setActiveObject(o); GL.ed.canvas.fire("selection:created", { selected: [o] }); });
    await page.click("#panel .phc >> nth=1");
    await page.waitForFunction(() => GL.ed.canvas.getObjects().length === 1);
    eq(await page.evaluate(() => GL.ed.canvas.getObjects().length), 1, "remplacé, pas ajouté");
  });
  await t("aucune erreur JavaScript", async () => eq(errs.length, 0, errs.join(" | ")));
  console.log(`\n${ok} réussis, ${ko} échoués`);
  await browser.close(); proc.kill(); up.close();
  process.exit(ko ? 1 : 0);
})();
