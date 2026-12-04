/* ============================================================
   TESTS · vérifie la page dans un vrai navigateur (Chromium)
     npm test
   Demande Playwright (npm i -D playwright && npx playwright install chromium),
   déjà présent sur certaines machines de travail.
   Vérifie : aucune erreur JavaScript, aucun débordement horizontal de 320
   à 1440 px, les 27 places, le calculateur, les cases à cocher, les
   animations, et une page entièrement statique si les animations sont coupées.
   ============================================================ */

import { createRequire } from "node:module";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  console.error("Playwright est introuvable : npm i -D playwright && npx playwright install chromium");
  process.exit(1);
}

const PAGE = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), "..", "index.html")).href;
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
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/ERR_FILE_NOT_FOUND|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  // Les polices Google ne sont pas nécessaires aux tests
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto(PAGE);
  await page.waitForLoadState("load");
  return { context, page, errors };
}

const browser = await chromium.launch();

try {
  /* 1. Page normale, animations autorisées */
  const { context, page, errors } = await open(browser);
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

  /* 3. Aucun débordement horizontal */
  for (const width of WIDTHS) {
    const { context: c, page: p } = await open(browser, { viewport: { width, height: 900 }, reducedMotion: "reduce" });
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(`aucun débordement à ${width} px`, overflow <= 0, overflow > 0 ? `${overflow} px` : "");
    await c.close();
  }
} finally {
  await browser.close();
}

console.log(failures ? `\n${failures} échec(s).` : "\nTout est bon.");
process.exit(failures ? 1 : 0);
