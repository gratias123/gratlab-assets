"use strict";
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const { spawn } = require("node:child_process");
const path = require("node:path");
const PORT = 3142, UP = 3143;
const base = `http://localhost:${PORT}`;
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
const A = "11111111-1111-4111-8111-111111111111", B = "22222222-2222-4222-8222-222222222222", C = "33333333-3333-4333-8333-333333333333";
const fs = require("node:fs");
const INDEX = path.join(__dirname, "..", "lib", "library-index.json");
let hadIndex = null;
let up, proc, hits = { search: 0 }, queries = [];
test.before(async () => {
  hadIndex = fs.existsSync(INDEX) ? fs.readFileSync(INDEX) : null;
  fs.writeFileSync(INDEX, JSON.stringify([{ id: "lib-marche-cotonou", title: "Marché de Cotonou", creator: "Awa", creatorUrl: null, source: "GratLab", license: "Libre d’usage", landing: null, w: 1600, h: 900, tags: ["marché", "afrique"] }, { id: "lib-portrait-test", title: "Portrait test", creator: null, creatorUrl: null, source: "GratLab", license: "Libre d’usage", landing: null, w: 800, h: 1200, tags: [] }]));
  up = http.createServer((req, res) => {
    const u = new URL(req.url, "http://x");
    const send = (o) => res.setHeader("Content-Type", "application/json").end(JSON.stringify(o));
    if (u.pathname === "/ov/images/") {
      hits.search++;
      queries.push(u.searchParams.get("q"));
      if (u.searchParams.get("q") === "boom") return res.writeHead(500).end();
      if (u.searchParams.get("q") === "nothing") return send({ result_count: 0, page_count: 0, results: [] });
      return send({ result_count: 30, page_count: 2, results: [
        { id: A, title: "Marché <b>de</b> Cotonou", creator: "Awa", creator_url: "https://example.org/awa", source: "flickr", license: "cc0", width: 1600, height: 900, foreign_landing_url: "https://flickr.com/p/1" },
        { id: B, title: "Sous licence", license: "by", width: 100, height: 100 },
        { id: C, title: "Carte ancienne", source: "met", license: "pdm", width: 800, height: 1200, creator_url: "javascript:alert(1)" }
      ] });
    }
    if (u.pathname === `/ov/images/${A}/`) return send({ license: "cc0", url: `http://127.0.0.1:${UP}/img/ok.png`, title: "Marché de Cotonou" });
    if (u.pathname === `/ov/images/${C}/`) return send({ license: "pdm", url: `http://127.0.0.1:${UP}/img/big.png`, title: "Carte ancienne" });
    if (u.pathname === `/ov/images/${B}/`) return send({ license: "by", url: `http://127.0.0.1:${UP}/img/ok.png`, title: "x" });
    if (u.pathname.endsWith("/thumb/")) return res.setHeader("Content-Type", "image/png").end(PNG);
    if (u.pathname === "/img/ok.png") return res.setHeader("Content-Type", "image/png").end(PNG);
    if (u.pathname === "/img/big.png") return res.setHeader("Content-Type", "image/png").end(Buffer.alloc(5 * 1024 * 1024));
    if (u.pathname === "/wm") {
      if (u.searchParams.get("pageids")) return send({ query: { pages: { 7: { pageid: 7, title: "File:Plage.jpg", imageinfo: [{ thumburl: `http://127.0.0.1:${UP}/img/ok.png`, url: `http://127.0.0.1:${UP}/img/ok.png`, extmetadata: { LicenseShortName: { value: "Public domain" } } }] } } } });
      return send({ query: { pages: {
        7: { pageid: 7, index: 1, title: "File:Plage.jpg", imageinfo: [{ mime: "image/jpeg", width: 2000, height: 1000, descriptionurl: "https://commons.wikimedia.org/wiki/File:Plage.jpg", extmetadata: { LicenseShortName: { value: "Public domain" }, Artist: { value: "<a>Jean</a>" } } }] },
        8: { pageid: 8, index: 2, title: "File:Protegee.jpg", imageinfo: [{ mime: "image/jpeg", width: 2000, height: 1000, extmetadata: { LicenseShortName: { value: "CC BY-SA 4.0" } } }] }
      } } });
    }
    res.writeHead(404).end();
  });
  await new Promise((r) => up.listen(UP, r));
  proc = spawn(process.execPath, [path.join(__dirname, "fake-server.js")], { env: { ...process.env, TEST_PORT: PORT, OPENVERSE_BASE: `http://127.0.0.1:${UP}/ov`, WIKIMEDIA_BASE: `http://127.0.0.1:${UP}/wm`, PHOTOS_ALLOW_HTTP: "1" }, stdio: "ignore" });
  for (let i = 0; i < 50; i++) {
    try { await fetch(base + "/api/meta"); return; } catch { await new Promise((r) => setTimeout(r, 200)); }
  }
  throw new Error("serveur de test indisponible");
});
test.after(() => { proc && proc.kill(); up && up.close(); if (hadIndex) fs.writeFileSync(INDEX, hadIndex); else fs.rmSync(INDEX, { force: true }); });
const j = async (u) => { const r = await fetch(base + u); return { r, d: await r.json().catch(() => ({})) }; };
test("recherche : licences CC0 et domaine public seulement, texte nettoyé", async () => {
  const { r, d: all } = await j("/api/photos?q=marché&page=1");
  assert.equal(r.status, 200);
  const d = { ...all, items: all.items.filter((x) => !x.id.startsWith("lib-")) };
  assert.deepEqual(d.items.map((x) => x.license), ["CC0", "Domaine public"]);
  assert.equal(d.items[0].title, "Marché de Cotonou");
  assert.equal(d.items[0].source, "Flickr");
  assert.equal(d.items[1].creatorUrl, null);
  assert.ok(d.items.every((x) => /^ov-[0-9a-f-]{36}$/.test(x.id)));
  assert.equal(d.hasMore, true);
  assert.ok(queries.includes("market"), "traduction du français");
});
test("recherche : mise en cache", async () => {
  await j("/api/photos?q=plage&page=1");
  const n = hits.search;
  await j("/api/photos?q=plage&page=1");
  assert.equal(hits.search, n);
});
test("recherche : repli sur Wikimedia quand Openverse est vide, licences filtrées", async () => {
  const { d } = await j("/api/photos?q=nothing");
  assert.equal(d.items.length, 1);
  assert.equal(d.items[0].id, "wm-7");
  assert.equal(d.items[0].license, "Domaine public");
  assert.equal(d.items[0].creator, "Jean");
});
test("recherche : erreur amont => message propre", async () => {
  const { r, d } = await j("/api/photos?q=boom");
  assert.ok([200, 502].includes(r.status));
  if (r.status === 502) assert.match(d.error, /indisponible/);
});
test("image : miniature, plein format et téléchargement", async () => {
  const t = await fetch(`${base}/photos/img/ov-${A}?s=thumb`);
  assert.equal(t.status, 200);
  assert.equal(t.headers.get("content-type"), "image/png");
  const f = await fetch(`${base}/photos/img/ov-${A}?s=full&dl=1`);
  assert.equal(f.status, 200);
  assert.match(f.headers.get("content-disposition"), /attachment; filename="marche-de-cotonou\.png"/);
  assert.ok(Buffer.from(await f.arrayBuffer()).equals(PNG));
});
test("image : fichier trop lourd => repli sur la miniature", async () => {
  const f = await fetch(`${base}/photos/img/ov-${C}?s=full`);
  assert.equal(f.status, 200);
  assert.equal((await f.arrayBuffer()).byteLength, PNG.length);
});
test("image : licence non libre ou identifiant invalide refusés", async () => {
  assert.equal((await fetch(`${base}/photos/img/ov-${B}?s=thumb`)).status, 404);
  assert.equal((await fetch(`${base}/photos/img/..%2F..%2Fetc`)).status, 400);
  assert.equal((await fetch(`${base}/photos/img/ov-nope`)).status, 400);
  assert.equal((await fetch(`${base}/photos/img/https%3A%2F%2Fevil.test%2Fa.png`)).status, 400);
});
test("image Wikimedia", async () => {
  const f = await fetch(`${base}/photos/img/wm-7?s=full`);
  assert.equal(f.status, 200);
});
test("page /photos : rendue, indexable, dans le menu et le sitemap", async () => {
  const h = await (await fetch(base + "/photos")).text();
  assert.match(h, /<h1>Photos libres de droits<\/h1>/);
  assert.match(h, /href="\/photos" data-nav="photos" aria-current="page"/);
  assert.match(h, /<script src="\/photos\.js" defer>/);
  assert.match(h, /name="robots" content="index, follow/);
  assert.match(await (await fetch(base + "/sitemap.xml")).text(), /<loc>[^<]*\/photos<\/loc>/);
});

test("bibliothèque locale : passe en premier, filtre par mots et format, miniature directe", async () => {
  const { d } = await j("/api/photos?q=marche");
  assert.equal(d.items[0].id, "lib-marche-cotonou");
  assert.equal(d.items[0].thumb, "/library/marche-cotonou-t.webp");
  assert.equal(d.items[0].license, "Libre d’usage");
  assert.equal(d.items[0].tags, undefined);
  const t = await j("/api/photos?q=portrait&o=tall");
  assert.equal(t.d.items[0].id, "lib-portrait-test");
  const w = await j("/api/photos?q=portrait&o=wide");
  assert.ok(!w.d.items.some((x) => x.id === "lib-portrait-test"));
});
test("bibliothèque locale : redirection des images, identifiant inconnu refusé", async () => {
  const r = await fetch(`${base}/photos/img/lib-marche-cotonou?s=full&dl=1`, { redirect: "manual" });
  assert.equal(r.status, 302);
  assert.equal(r.headers.get("location"), "/library/marche-cotonou.webp");
  assert.equal((await fetch(`${base}/photos/img/lib-inconnu`, { redirect: "manual" })).status, 404);
  assert.equal((await fetch(`${base}/photos/img/lib-..%2Fx`, { redirect: "manual" })).status, 400);
});
