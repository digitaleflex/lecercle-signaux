/* ============================================================
   TESTS · vérifie la page dans un vrai navigateur (Chromium)
     npm test
   Demande Playwright (npm i -D playwright && npx playwright install chromium),
   déjà présent sur certaines machines de travail.
   Vérifie : aucune erreur JavaScript, aucun débordement horizontal de 320
   à 1440 px, les 27 places (même sans JavaScript), le calculateur, les cases
   à cocher, les animations, une intro courte, les pages légales, et une page
   entièrement statique si les animations sont coupées.
   ============================================================ */

import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, dirname, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  console.error("Playwright est introuvable : npm i -D playwright && npx playwright install chromium");
  process.exit(1);
}

/* Petit serveur local : la page est testée comme chez un hébergeur
   (les polices préchargées, par exemple, ne se chargent pas en file://). */
// SITE_ROOT=public npm test : teste l'export publié par Vercel au lieu du dépôt
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", process.env.SITE_ROOT || "");
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp",
  ".woff2": "font/woff2", ".json": "application/json",
};
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  const file = join(ROOT, path || "index.html");
  if (!file.startsWith(ROOT)) return res.writeHead(403).end();
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const ORIGIN = `http://127.0.0.1:${server.address().port}`;
const PAGE = `${ORIGIN}/index.html`;
const WIDTHS = [320, 360, 390, 430, 768, 1024, 1366, 1440];

let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "ok  " : "ÉCHEC"}  ${name}${detail ? ` (${detail})` : ""}`);
  if (!ok) failures++;
}

async function open(browser, options = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, ...options });
  const page = await context.newPage();
  const errors = [];
  const external = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // Les 404 attendus viennent des images pas encore fournies (cadres [NEED])
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  page.on("request", (r) => { if (!r.url().startsWith(ORIGIN) && !r.url().startsWith("data:")) external.push(r.url()); });
  await page.goto(PAGE);
  await page.waitForLoadState("load");
  return { context, page, errors, external };
}

const browser = await chromium.launch();

try {
  /* 1. Page normale, animations autorisées */
  const { context, page, errors, external } = await open(browser);
  await page.evaluate(() => document.fonts.ready);
  const fonts = await page.evaluate(() =>
    ["800 condensed 20px Archivo", "400 20px Archivo", "italic 20px 'Instrument Serif'", "600 20px 'IBM Plex Mono'"]
      .filter((f) => !document.fonts.check(f.replace("condensed ", ""))));
  check("polices hébergées chargées", fonts.length === 0, fonts.join(", "));
  check("aucune requête vers un service tiers", external.length === 0, external.slice(0, 3).join(", "));
  const state = await page.evaluate(() => ({
    motion: document.documentElement.classList.contains("motion"),
    seats: document.querySelectorAll("#seats li").length,
    reveal: document.querySelectorAll(".reveal").length,
    progress: Boolean(document.querySelector(".progress")),
    leaked: ["Cercle", "setVideo", "REVEAL"].filter((n) => n in window),
  }));
  check("classe motion posée", state.motion);
  check("27 places dessinées", state.seats === 27, `${state.seats}`);
  check("blocs à faire apparaître", state.reveal > 100, `${state.reveal}`);
  check("barre de progression", state.progress);
  check("aucun nom global ajouté", state.leaked.length === 0, state.leaked.join(", "));

  await page.fill("#calc-capital", "250000");
  const calc = await page.evaluate(() => [
    document.getElementById("calc-capital").value,
    document.getElementById("calc-result").textContent,
  ]);
  check("calculateur", calc[0] === "250 000" && calc[1] === "2 500 FCFA", calc.join(" → "));

  await page.fill("#calc-capital", "99999999999999999999999");
  const huge = await page.inputValue("#calc-capital");
  check("calculateur : nombre géant plafonné", huge === "999 999 999 999", huge);

  await page.fill("#calc-capital", "250000");
  await page.evaluate(() => document.getElementById("calc-capital").setSelectionRange(2, 2));
  await page.keyboard.type("1");
  const caret = await page.evaluate(() => {
    const i = document.getElementById("calc-capital");
    return [i.value, i.selectionStart];
  });
  check("calculateur : le curseur reste en place", caret[0] === "2 510 000" && caret[1] === 4, caret.join(" @ "));

  await page.locator(".who label").nth(0).click();
  await page.locator(".who label").nth(2).click();
  const who = await page.textContent("#who-result");
  check("cases « c'est pour toi »", /^2 cases sur 6/.test(who), who);

  /* Hero : bouton et preuve dans le premier écran d'un téléphone (390 × 844) */
  await page.evaluate(() => window.scrollTo(0, 0));
  const firstScreen = await page.evaluate(() => ({
    btn: Math.round(document.querySelector(".hero .btn").getBoundingClientRect().bottom),
    proof: Math.round(document.querySelector(".hero__proof").getBoundingClientRect().bottom),
    sticky: document.getElementById("sticky").classList.contains("is-visible"),
  }));
  check("hero : bouton et preuve visibles sans défiler", firstScreen.btn <= 844 && firstScreen.proof <= 844, `bouton ${firstScreen.btn} px, preuve ${firstScreen.proof} px`);
  check("barre d'achat cachée en haut de page", !firstScreen.sticky);

  /* Hero : la ligne vide du bordereau se remplit et mène à l'offre */
  await page.click(".slip__cta");
  await page.waitForFunction(() => location.hash === "#offre", null, { timeout: 3000 });
  // Le défilement est animé : on attend l'arrivée sur l'offre
  await page.waitForFunction(() => Math.abs(document.getElementById("offre").getBoundingClientRect().top) < 5, null, { timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(200);
  const slip = await page.evaluate(() => ({
    filled: document.querySelector(".slip").classList.contains("is-filled"),
    text: document.querySelector(".slip__foot-text").textContent,
    offer: Math.round(document.getElementById("offre").getBoundingClientRect().top),
    sticky: document.getElementById("sticky").classList.contains("is-visible"),
  }));
  check("bordereau : la ligne se remplit et mène à l'offre", slip.filled && Math.abs(slip.offer) < 5, `${slip.text} · offre à ${slip.offer} px`);
  check("barre d'achat visible une fois le bouton du hero passé", slip.sticky);

  await page.addStyleTag({ content: "html{scroll-behavior:auto!important}" });
  for (let y = 0; y < 40000; y += 700) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(25);
  }
  await page.waitForTimeout(400);
  const shown = await page.evaluate(() => [
    document.querySelectorAll(".reveal").length,
    document.querySelectorAll(".reveal.is-in").length,
  ]);
  check("tout apparaît au défilement", shown[0] === shown[1], `${shown[1]}/${shown[0]}`);
  check("fenêtre de sortie fermée avant 8 s", !(await page.evaluate(() => document.getElementById("exit").open)));
  check("aucune erreur JavaScript", errors.length === 0, errors.join(" | "));
  await context.close();

  /* 2. Animations coupées par le téléphone */
  const still = await open(browser, { reducedMotion: "reduce" });
  const s = await still.page.evaluate(() => ({
    cls: document.documentElement.className,
    reveal: document.querySelectorAll(".reveal").length,
    seats: document.querySelectorAll("#seats li").length,
  }));
  check("sans animations : page statique", s.cls === "" && s.reveal === 0 && s.seats === 27, JSON.stringify(s));
  await still.context.close();

  /* 3. Sans JavaScript : la page reste complète (27 places comprises) */
  const noJs = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
  const nj = await noJs.newPage();
  await nj.goto(PAGE);
  check("sans JavaScript : 27 places affichées", (await nj.locator("#seats li").count()) === 27);
  await noJs.close();

  /* 4. Première visite : le titre est lisible en moins d'une seconde et demie */
  const first = await open(browser);
  await first.page.evaluate(() => sessionStorage.removeItem("cx-intro"));
  await first.page.reload();
  const t1 = Date.now();
  await first.page.waitForFunction(() =>
    parseFloat(getComputedStyle(document.querySelector(".hero h1")).opacity) > 0.95 &&
    getComputedStyle(document.querySelector(".splash")).visibility === "hidden", null, { timeout: 5000 });
  const introMs = Date.now() - t1;
  check("intro courte : titre lisible rapidement", introMs < 1500, `${introMs} ms`);
  await first.context.close();

  /* 5. Pages légales : chaque lien du pied de page mène à une vraie page */
  const legal = await open(browser, { reducedMotion: "reduce" });
  const hrefs = await legal.page.$$eval(".footer__links a", (as) => as.map((a) => a.href));
  check("liens légaux renseignés", hrefs.length === 4 && hrefs.every((h) => h.endsWith(".html")), hrefs.length + " liens");
  for (const href of hrefs) {
    const resp = await legal.page.goto(href);
    const info = await legal.page.evaluate(() => ({
      h1: document.querySelector("h1")?.textContent,
      styled: getComputedStyle(document.body).backgroundColor !== "rgba(0, 0, 0, 0)",
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    }));
    const name = href.split("/").pop();
    check(`page ${name}`, resp && resp.ok() && info.h1 && info.styled && info.overflow <= 0, info.h1 || "introuvable");
  }
  check("aucune erreur JavaScript (pages légales)", legal.errors.length === 0, legal.errors.join(" | "));
  await legal.context.close();

  /* 6. Aucun débordement horizontal */
  for (const width of WIDTHS) {
    const { context: c, page: p } = await open(browser, { viewport: { width, height: 900 }, reducedMotion: "reduce" });
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(`aucun débordement à ${width} px`, overflow <= 0, overflow > 0 ? `${overflow} px` : "");
    await c.close();
  }
  /* 7. Export Vercel : référencement et aucune image cherchée pour rien */
  if (process.env.SITE_ROOT) {
    const { readFileSync, existsSync } = await import("node:fs");
    const html = readFileSync(join(ROOT, "index.html"), "utf8");
    const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    let types = [];
    try { types = JSON.parse(ld[1])["@graph"].map((g) => g["@type"]); } catch { /* reste vide */ }
    check("référencement : données structurées", ["Organization", "Product", "FAQPage"].every((t) => types.includes(t)), types.join(", "));
    check("référencement : adresse canonique", /<link rel="canonical" href="https?:\/\//.test(html));
    check("référencement : robots.txt et sitemap.xml", existsSync(join(ROOT, "robots.txt")) && existsSync(join(ROOT, "sitemap.xml")));
    const { context: c, page: p } = await open(browser, { viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    const missing = [];
    p.on("response", (r) => { if (r.status() >= 400) missing.push(r.url()); });
    await p.goto(PAGE, { waitUntil: "load" });
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } });
    await p.waitForTimeout(500);
    check("export : aucune requête en erreur (404)", missing.length === 0, missing.slice(0, 3).join(", "));
    await c.close();
  }
} finally {
  await browser.close();
  server.close();
}

console.log(failures ? `\n${failures} échec(s).` : "\nTout est bon.");
process.exit(failures ? 1 : 0);
