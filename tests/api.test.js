"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { spawn } = require("node:child_process");
const path = require("node:path");
const { COLLECTIONS, belongs } = require("../lib/collections");
const manifest = require("../scripts/demo-manifest.json");
const PORT = 3140;
const base = `http://localhost:${PORT}`;
const TOKEN = "TESTTOKEN-0123456789";
let proc;
test.before(async () => {
  proc = spawn(process.execPath, [path.join(__dirname, "fake-server.js")], { env: { ...process.env, TEST_PORT: PORT }, stdio: "ignore" });
  for (let i = 0; i < 50; i++) {
    try {
      await fetch(base + "/api/meta");
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  throw new Error("serveur de test indisponible");
});
test.after(() => proc && proc.kill());
const get = async (u, opt) => {
  const r = await fetch(base + u, opt);
  const ct = r.headers.get("content-type") || "";
  return { status: r.status, headers: r.headers, body: ct.includes("json") ? await r.json() : await r.text() };
};

test("les collections ne contiennent que leur thème", () => {
  for (const c of COLLECTIONS) {
    const items = manifest.filter((a) => belongs(c, a));
    assert.ok(items.length > 0, c.slug);
    if (c.slug === "icones-psd") assert.ok(items.every((a) => a.category === "Icônes & UI"));
    if (c.slug === "miniatures-youtube") assert.ok(items.every((a) => /^Miniature YouTube/.test(a.title)));
    if (c.slug === "cv-modernes") assert.ok(items.every((a) => /^CV/.test(a.title)));
  }
});

test("aucune icône ni couverture de stories dans les collections hors thème", () => {
  const icons = COLLECTIONS.find((c) => c.slug === "icones-psd");
  const stories = manifest.filter((a) => /stories/i.test(a.title));
  assert.ok(stories.length > 0);
  assert.ok(stories.every((a) => !belongs(icons, a)));
  for (const c of COLLECTIONS.filter((x) => x.slug !== "icones-psd")) {
    assert.ok(manifest.filter((a) => belongs(c, a)).every((a) => a.category !== "Icônes & UI"), c.slug);
  }
});

test("compteur de collection = ressources réellement listées", async () => {
  for (const c of COLLECTIONS) {
    const expected = manifest.filter((a) => belongs(c, a)).length;
    const r = await get(`/api/assets?collection=${c.slug}`);
    assert.strictEqual(r.body.total, expected, c.slug);
    const page = await get(`/collections/${c.slug}`);
    assert.ok(page.body.includes(`${expected} ressource`), c.slug);
  }
});

test("collection inconnue refusée", async () => {
  assert.strictEqual((await get("/api/assets?collection=nope")).status, 404);
});

test("recherche : total, pagination et hasMore cohérents", async () => {
  const p1 = await get("/api/assets?page=1");
  assert.strictEqual(p1.body.items.length, 24);
  assert.strictEqual(p1.body.total, require("../scripts/demo-manifest.json").length);
  assert.strictEqual(p1.body.hasMore, true);
  const total = require("../scripts/demo-manifest.json").length, pages = Math.ceil(total / 24);
  const last = await get("/api/assets?page=" + pages);
  assert.strictEqual(last.body.items.length, total - (pages - 1) * 24);
  assert.strictEqual(last.body.hasMore, false);
});

test("recherche sans résultat : total 0, aucune carte, pas de suite", async () => {
  const r = await get("/api/assets?q=zzzzqq");
  assert.strictEqual(r.body.total, 0);
  assert.deepStrictEqual(r.body.items, []);
  assert.strictEqual(r.body.hasMore, false);
});

test("page Explorer sans résultat : état vide affiché et bouton « Afficher plus » masqué", async () => {
  const r = await get("/explorer?q=zzzzqq");
  assert.match(r.body, /id="empty"[^>]*role="status">/);
  assert.match(r.body, /id="moreBtn" type="button" hidden/);
});

test("page Explorer avec résultats : état vide masqué", async () => {
  const r = await get("/explorer");
  assert.match(r.body, /id="empty"[^>]*role="status" hidden>/);
  assert.match(r.body, /id="moreBtn" type="button">/);
});

test("Favoris : un seul état visible au chargement", async () => {
  const r = await get("/favoris");
  assert.match(r.body, /id="favLoading"[^>]*>Chargement/);
  assert.match(r.body, /id="favEmpty" class="empty fancy" hidden/);
  assert.match(r.body, /id="moreBtn" type="button" hidden/);
  assert.match(r.body, /id="error"[^>]*hidden/);
});

test("ids de favoris inexistants : liste vide", async () => {
  const r = await get("/api/assets?ids=999999");
  assert.strictEqual(r.body.total, 0);
});

test("assets CSS/JS versionnés dans le HTML", async () => {
  const r = await get("/");
  assert.match(r.body, /\/styles\.css\?v=[a-f0-9]{8}/);
  assert.match(r.body, /\/app\.js\?v=[a-f0-9]{8}/);
});

test("icônes marquées transparentes, affiches non", async () => {
  const icon = (await get("/api/assets?category=Ic%C3%B4nes%20%26%20UI")).body.items[0];
  const poster = (await get("/api/assets?q=affiche")).body.items[0];
  assert.strictEqual(icon.transparent, true);
  assert.strictEqual(poster.transparent, false);
});

test("fiche : calques, éléments modifiables et textes d'exemple", async () => {
  const a = (await get("/api/assets?q=Couverture%20de%20carrousel")).body.items[0];
  const page = await get(`/a/${a.slug}`);
  assert.match(page.body, /Calques du fichier \(7\)/);
  assert.doesNotMatch(page.body, /Libre d’usage pour vos projets|Fichier PSD à \d+ calques/);
  assert.match(page.body, /Éléments modifiables/);
  assert.match(page.body, /Textes d’exemple à personnaliser/);
});

test("téléchargement : fichier présent redirigé, compteur incrémenté une seule fois", async () => {
  const before = (await get("/api/assets/200")).body.downloads;
  const r = await fetch(base + "/api/assets/200/download", { redirect: "manual" });
  assert.strictEqual(r.status, 302);
  assert.match(r.headers.get("location"), /\.psd\?download=/);
  await fetch(base + "/api/assets/200/download", { redirect: "manual" });
  const after = (await get("/api/assets/200")).body.downloads;
  assert.strictEqual(after, before + 1);
});

test("téléchargement : HEAD et robots ne comptent pas", async () => {
  const before = (await get("/api/assets/201")).body.downloads;
  await fetch(base + "/api/assets/201/download", { method: "HEAD", redirect: "manual" });
  await fetch(base + "/api/assets/201/download", { redirect: "manual", headers: { "user-agent": "Googlebot/2.1" } });
  assert.strictEqual((await get("/api/assets/201")).body.downloads, before);
});

test("téléchargement : ressource inconnue en 404", async () => {
  assert.strictEqual((await get("/api/assets/99999/download")).status, 404);
});

test("admin : toutes les routes refusent sans jeton ou avec mauvais jeton", async () => {
  const routes = [["GET", "/api/admin/stats"], ["GET", "/api/admin/assets"], ["PATCH", "/api/admin/assets/200"], ["DELETE", "/api/admin/assets/200"], ["DELETE", "/api/assets/200"], ["POST", "/api/admin/assets"], ["POST", "/api/admin/upload-urls"], ["POST", "/api/admin/login"]];
  for (const [method, url] of routes) {
    for (const headers of [{}, { "x-admin-token": "mauvais" }, { "x-admin-token": TOKEN.slice(0, -1) }]) {
      const r = await fetch(base + url, { method, headers: { "content-type": "application/json", ...headers }, body: method === "GET" || method === "DELETE" ? undefined : "{}" });
      assert.strictEqual(r.status, 401, `${method} ${url}`);
    }
  }
  assert.strictEqual((await get("/api/assets/200")).status, 200);
});

test("admin : dépublier retire la ressource du public, republier la remet", async () => {
  const h = { "content-type": "application/json", "x-admin-token": TOKEN };
  const off = await fetch(base + "/api/admin/assets/150", { method: "PATCH", headers: h, body: JSON.stringify({ published: false }) });
  assert.strictEqual(off.status, 200);
  assert.strictEqual((await get("/api/assets/150")).status, 404);
  assert.strictEqual((await get("/api/assets?ids=150")).body.total, 0);
  await fetch(base + "/api/admin/assets/150", { method: "PATCH", headers: h, body: JSON.stringify({ published: true }) });
  assert.strictEqual((await get("/api/assets/150")).status, 200);
});

test("admin : validation des entrées", async () => {
  const h = { "content-type": "application/json", "x-admin-token": TOKEN };
  const bad = (b) => fetch(base + "/api/admin/assets/150", { method: "PATCH", headers: h, body: JSON.stringify(b) });
  assert.strictEqual((await bad({ title: "" })).status, 400);
  assert.strictEqual((await bad({ category: "Inconnue" })).status, 400);
  assert.strictEqual((await bad({})).status, 400);
  assert.strictEqual((await fetch(base + "/api/admin/assets/abc", { method: "PATCH", headers: h, body: "{}" })).status, 400);
});

test("réponses admin non mises en cache et /admin non indexé", async () => {
  const r = await fetch(base + "/api/admin/stats", { headers: { "x-admin-token": TOKEN } });
  assert.match(r.headers.get("cache-control"), /no-store/);
  const p = await fetch(base + "/admin");
  assert.match(p.headers.get("x-robots-tag"), /noindex/);
});

test("aucun secret dans les fichiers servis au navigateur", async () => {
  for (const f of ["/app.js", "/admin/admin.js", "/styles.css"]) {
    const r = await get(f);
    assert.ok(!/service_role|SUPABASE_SERVICE|TESTTOKEN/.test(r.body), f);
  }
});

test("SEO : titres uniques, canonicals, sitemap et robots", async () => {
  const titles = new Set();
  for (const u of ["/", "/explorer", "/categories", "/collections", "/collections/cv-modernes", "/c/mockups"]) {
    const r = await get(u);
    assert.strictEqual(r.status, 200, u);
    const t = /<title>([^<]+)<\/title>/.exec(r.body)[1];
    assert.ok(!titles.has(t), t);
    titles.add(t);
    assert.match(r.body, /<link rel="canonical"/);
    assert.match(r.body, /og:image/);
  }
  const sm = await get("/sitemap.xml");
  assert.ok(sm.body.includes("/collections/cv-modernes"));
  assert.match((await get("/robots.txt")).body, /Disallow: \/admin/);
});
test("studio : modèles, document, routes et protection", async () => {
  const list = await get("/api/studio/templates");
  assert.strictEqual(list.status, 200);
  assert.ok(list.body.items.length >= 200);
  const first = list.body.items[0];
  const meta = await get(`/api/studio/template/${first.id}`);
  assert.strictEqual(meta.status, 200);
  const doc = await get(meta.body.url);
  assert.strictEqual(doc.status, 200);
  assert.strictEqual(doc.body.format, "gratlab");
  assert.ok(Array.isArray(doc.body.pages) && doc.body.pages[0].objects.length > 0);
  assert.strictEqual((await get("/api/studio/template/999999")).status, 404);
  assert.strictEqual((await get("/api/studio/template/abc")).status, 404);
  const shell = await get("/studio/new");
  assert.strictEqual(shell.status, 200);
  assert.ok(!shell.body.includes("__V__"));
  assert.match(shell.body, /fabric\.min\.js/);
  assert.strictEqual((await get("/studio/inconnu/x")).status, 404);
  const fiche = await get(`/a/${first.id}`, { redirect: "manual" });
  assert.ok([200, 301].includes(fiche.status));
});
