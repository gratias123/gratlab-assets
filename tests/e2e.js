"use strict";
const { spawn } = require("node:child_process");
const path = require("node:path");
const { chromium } = require("playwright");
const PORT = 3141;
const base = `http://localhost:${PORT}`;
const results = [];
const check = (name, ok, extra = "") => {
  results.push(ok);
  console.log(`${ok ? "OK  " : "KO  "} ${name}${ok ? "" : " " + extra}`);
};
(async () => {
  const proc = spawn(process.execPath, [path.join(__dirname, "fake-server.js")], { env: { ...process.env, TEST_PORT: PORT }, stdio: "ignore" });
  for (let i = 0; i < 50; i++) {
    try { await fetch(base + "/api/meta"); break; } catch { await new Promise((r) => setTimeout(r, 200)); }
  }
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  const vis = (sel) => page.locator(sel).isVisible();
  const cards = () => page.locator("#grid .card").count();

  await page.goto(base + "/explorer");
  check("Explorer : 24 cartes, Afficher plus visible, aucun message vide", (await cards()) === 24 && (await vis("#moreBtn")) && !(await vis("#empty")));
  await page.click("#moreBtn");
  await page.waitForFunction(() => document.querySelectorAll("#grid .card").length === 48);
  check("Afficher plus : 48 cartes", true);

  await page.fill("#q", "zzzzqq");
  await page.waitForSelector("#empty:not([hidden])");
  check("Recherche sans résultat : message vide, 0 carte, pas de bouton Afficher plus, pas de compteur", (await cards()) === 0 && !(await vis("#moreBtn")) && (await page.textContent("#resultLine")) === "" && (await page.textContent("#emptyTitle")).includes("zzzzqq"));

  await page.fill("#q", "affiche");
  await page.waitForFunction(() => document.querySelectorAll("#grid .card").length > 0 && document.getElementById("empty").hidden);
  const n = await cards();
  const line = await page.textContent("#resultLine");
  check("Recherche existante : compteur = cartes", line.startsWith(`${n} ressource`) && !(await vis("#empty")), line);

  await page.click("#resetBtn");
  await page.waitForFunction(() => document.querySelectorAll("#grid .card").length === 24);
  check("Réinitialiser : retour à 24 cartes", (await page.inputValue("#q")) === "");

  await page.click('#chips .chip[data-cat="Mockups"]');
  await page.waitForFunction(() => document.querySelectorAll("#grid .card").length === 12);
  check("Filtre catégorie Mockups : 12 cartes, pas de suite", !(await vis("#moreBtn")) && (await page.textContent("#resultLine")).startsWith("12 "));
  await page.selectOption("#format", "psd");
  await page.selectOption("#sort", "downloads");
  await page.waitForFunction(() => document.querySelectorAll("#grid .card").length === 12);
  check("Filtres combinés cohérents", page.url().includes("format=psd") && page.url().includes("sort=downloads"));

  await page.route("**/api/assets?*", (r) => r.abort());
  await page.click("#resetBtn");
  await page.waitForSelector("#error:not([hidden])");
  check("Erreur réseau : message avec réessayer, aucun autre état", (await vis("#retryBtn")) && !(await vis("#empty")) && !(await vis("#moreBtn")) && (await cards()) === 0);
  await page.unroute("**/api/assets?*");
  await page.click("#retryBtn");
  await page.waitForFunction(() => document.querySelectorAll("#grid .card").length === 24);
  check("Réessayer rétablit la liste", !(await vis("#error")));

  await page.goto(base + "/favoris");
  await page.waitForSelector("#favEmpty:not([hidden])");
  check("Favoris vides : seul le message vide est visible", !(await vis("#favLoading")) && !(await vis("#moreBtn")) && !(await vis("#error")) && (await cards()) === 0);

  await page.goto(base + "/explorer");
  await page.locator("#grid .card .fav").nth(0).click();
  await page.locator("#grid .card .fav").nth(1).click();
  check("Compteur favoris du menu = 2", (await page.textContent("#favCount")) === "2");
  await page.reload();
  check("Favoris conservés après actualisation", (await page.locator('#grid .fav[aria-pressed="true"]').count()) === 2);
  await page.goto(base + "/favoris");
  await page.waitForFunction(() => document.querySelectorAll("#grid .card").length === 2);
  check("Page Favoris : 2 cartes, aucun état contradictoire", !(await vis("#favEmpty")) && !(await vis("#favLoading")) && !(await vis("#moreBtn")) && (await page.textContent("#resultLine")) === "2 favoris");
  const href = await page.locator("#grid .card-title").first().getAttribute("href");
  await page.goto(base + href);
  check("Fiche : bouton favori synchronisé", (await page.locator('[data-fav][data-label]').getAttribute("aria-pressed")) === "true");
  await page.locator('[data-fav][data-label]').click();
  await page.goto(base + "/favoris");
  await page.waitForFunction(() => document.querySelectorAll("#grid .card").length === 1);
  await page.locator("#grid .fav").click();
  await page.waitForSelector("#favEmpty:not([hidden])");
  check("Retrait du dernier favori : message vide", (await cards()) === 0 && !(await vis("#favLoading")));
  await page.evaluate(() => localStorage.setItem("ga-favs", "[999999]"));
  await page.reload();
  await page.waitForSelector("#favEmpty:not([hidden])");
  check("Favori d'une ressource supprimée : nettoyé, message vide", (await page.evaluate(() => localStorage.getItem("ga-favs"))) === "[]");

  await page.goto(base + "/collections/icones-psd");
  check("Collection icônes : 150 ressources, 24 cartes, suite possible", (await page.textContent("#resultLine")).startsWith("150 ") && (await cards()) === 24 && (await vis("#moreBtn")));
  const titles = await page.locator("#grid .card-title").allTextContents();
  check("Collection icônes : uniquement des icônes", titles.every((t) => t.startsWith("Icône")));
  await page.goto(base + "/collections/cv-modernes");
  check("Collection CV : uniquement des CV", (await page.locator("#grid .card-title").allTextContents()).every((t) => t.startsWith("CV")));

  await page.goto(base + "/explorer?category=icones-ui");
  const icon = page.locator("#grid .card-img.transp").first();
  check("Icônes : cadre damier transparent", (await icon.count()) === 1 && (await icon.evaluate((e) => getComputedStyle(e).backgroundImage)).includes("gradient"));
  await page.locator("#grid .card-title").first().click();
  await page.click("#zoomBtn");
  await page.waitForSelector("#lightbox[open]");
  check("Visionneuse : sélecteur de fond visible pour une icône", await vis(".lb-bg"));
  await page.click('[data-bg="light"]');
  check("Visionneuse : fond clair appliqué", (await page.getAttribute(".lb-scroll", "class")).includes("bg-light"));
  await page.keyboard.press("Escape");
  check("Visionneuse : fermeture clavier", !(await page.locator("#lightbox[open]").count()));

  await page.goto(base + "/a/200-x");
  await page.waitForURL(/\/a\/200-/);
  const dl = await page.locator("[data-dl]").getAttribute("href");
  const head = await ctx.request.fetch(base + dl, { maxRedirects: 0, method: "GET" });
  check("Téléchargement : redirection vers le fichier", head.status() === 302 && /\.psd\?download=/.test(head.headers().location));
  const file = await ctx.request.get(base + new URL(head.headers().location, base).pathname);
  const bytes = await file.body();
  check("Téléchargement : contenu PSD valide", file.ok() && bytes.toString("latin1", 0, 4) === "8BPS");
  await page.goto(base + page.url().split(base)[1].split("?")[0] + "?dl=indisponible");
  check("Message d'indisponibilité accessible", await page.locator('.alert[role="alert"]').isVisible());

  const sizes = [[320, 700], [360, 740], [390, 844], [414, 896], [768, 1024], [1280, 800], [1920, 1080]];
  const pages = ["/", "/explorer", "/categories", "/collections", "/collections/cv-modernes", "/favoris", "/a/200-x", "/admin"];
  for (const [w, h] of sizes) {
    const p = await browser.newPage({ viewport: { width: w, height: h } });
    const bad = [];
    for (const u of pages) {
      await p.goto(base + u);
      await p.waitForTimeout(150);
      const o = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (o > 1) bad.push(`${u}(+${o})`);
    }
    check(`Aucun défilement horizontal à ${w}px`, bad.length === 0, bad.join(" "));
    if (w <= 414) {
      await p.goto(base + "/explorer");
      const small = await p.evaluate(() => [...document.querySelectorAll(".fav,.chip,.btn")].filter((e) => e.offsetParent && (e.getBoundingClientRect().height < 34 || e.getBoundingClientRect().width < 34)).length);
      check(`Zones tactiles suffisantes à ${w}px`, small === 0, String(small));
    }
    await p.close();
  }
  check("Aucune erreur JavaScript", errors.length === 0, errors.join(" | "));
  await browser.close();
  proc.kill();
  const ko = results.filter((r) => !r).length;
  console.log(`\n${results.length - ko}/${results.length} contrôles réussis`);
  process.exit(ko ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
