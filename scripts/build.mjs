/* ============================================================
   BUILD · assemble src/ en deux fichiers servis par la page
     src/css/**  →  assets/dist/app.css
     src/js/**   →  assets/dist/app.js
   Aucune dépendance : Node 18+ suffit.
     node scripts/build.mjs           construit une fois
     node scripts/build.mjs --watch   reconstruit à chaque modification
     node scripts/build.mjs --check   échoue si assets/dist/ n'est pas à jour
     node scripts/build.mjs --public  construit, puis copie le site seul dans public/
                                      (c'est ce que publie Vercel, voir vercel.json)
   L'ordre ci-dessous EST la cascade CSS : un fichier ajouté dans src/
   doit aussi être ajouté ici (le build refuse un fichier oublié).
   ============================================================ */

import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, watch, rmSync, cpSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "src");
const DIST = join(ROOT, "assets", "dist");

const CSS = [
  // 1. Réglages : polices hébergées et variables de la charte
  "settings/fonts.css",
  "settings/tokens.css",
  // 2. Socle
  "base/reset.css",
  "base/typography.css",
  "base/layout.css",
  // 3. Composants réutilisables
  "components/section-head.css",
  "components/button.css",
  "components/ledger.css",
  "components/placeholder.css",
  "components/phone.css",
  "components/calculator.css",
  "components/receipt.css",
  "components/slip.css",
  "components/stamp.css",
  "components/seats.css",
  "components/ticker.css",
  "components/faq.css",
  "components/sticky-bar.css",
  "components/whatsapp.css",
  "components/pay.css",
  // 4. Sections, dans l'ordre de la page
  "sections/announce.css",
  "sections/hero.css",
  "sections/proof.css",
  "sections/pull-quote.css",
  "sections/imagine.css",
  "sections/who.css",
  "sections/lost.css",
  "sections/dark-room.css",
  "sections/origin.css",
  "sections/solution.css",
  "sections/steps.css",
  "sections/offer.css",
  "sections/accelerators.css",
  "sections/compare.css",
  "sections/guarantee.css",
  "sections/mentor.css",
  "sections/testimonials.css",
  "sections/last-call.css",
  "sections/choice.css",
  "sections/footer.css",
  // 5. Pages légales (pages/*.html)
  "pages/legal.css",
  // 6. Animations (toutes sous html.motion)
  "motion/splash.css",
  "motion/hero-entrance.css",
  "motion/reveal.css",
  "motion/phone.css",
  "motion/receipt.css",
  "motion/slip.css",
  "motion/stamp.css",
  "motion/seats.css",
  "motion/button-shine.css",
  "motion/progress.css",
  "motion/exit-popup.css",
];

const JS = [
  // 1. Noyau : espace de noms et outils
  "core/cercle.js",
  "core/dom.js",
  "core/env.js",
  "core/storage.js",
  "core/format.js",
  "core/whatsapp.js",
  // 2. Fonctions de la page
  "features/video.js",
  "features/images.js",
  "features/checkout-links.js",
  "features/seats.js",
  "features/sticky-bar.js",
  "features/calculator.js",
  "features/whatsapp-button.js",
  "features/self-check.js",
  "features/slip.js",
  // 3. Animations et fenêtre de sortie
  "motion/reveal.js",
  "motion/count-up.js",
  "motion/scroll-progress.js",
  "motion/exit-popup.js",
  // 4. Démarrage
  "app.js",
];

const BANNER = (kind) =>
  `/* Le Cercle Signaux X · ${kind} généré par scripts/build.mjs.\n` +
  `   Ne pas modifier ce fichier : modifier src/ puis lancer « npm run build ». */\n`;

function listFiles(dir, ext) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return listFiles(path, ext);
    return path.endsWith(ext) ? [relative(SRC, path).split("\\").join("/")] : [];
  });
}

function assertManifest(folder, manifest, ext) {
  const onDisk = listFiles(join(SRC, folder), ext).map((f) => f.slice(folder.length + 1));
  const missing = manifest.filter((f) => !onDisk.includes(f));
  const forgotten = onDisk.filter((f) => !manifest.includes(f));
  if (missing.length) throw new Error(`Fichiers introuvables dans src/${folder} : ${missing.join(", ")}`);
  if (forgotten.length) throw new Error(`Fichiers absents du manifeste (${folder}) : ${forgotten.join(", ")}`);
}

function read(folder, file) {
  return readFileSync(join(SRC, folder, file), "utf8").trim();
}

function buildCss() {
  assertManifest("css", CSS, ".css");
  const body = CSS.map((f) => `/* --- src/css/${f} --- */\n${read("css", f)}`).join("\n\n");
  return `${BANNER("CSS")}\n${body}\n`;
}

function buildJs() {
  assertManifest("js", JS, ".js");
  const body = JS.map((f) => `/* --- src/js/${f} --- */\n${read("js", f)}`).join("\n\n");
  // Une seule fonction englobante : aucun nom ne fuit dans la page
  return `${BANNER("JavaScript")}\n(function () {\n"use strict";\n\n${body}\n})();\n`;
}

/* Version des fichiers dans les pages (app.css?v=1a2b3c4d) : elle change avec
   le contenu, donc les navigateurs reprennent la nouvelle version après chaque
   mise à jour, au lieu de garder l'ancienne en cache.
   index.html doit charger app.css et app.js ; les pages de pages/ au moins app.css. */
function htmlPages() {
  const pages = [join(ROOT, "index.html")];
  try {
    for (const name of readdirSync(join(ROOT, "pages"))) {
      if (name.endsWith(".html")) pages.push(join(ROOT, "pages", name));
    }
  } catch {}
  return pages;
}

function versionedHtml(path, outputs) {
  const html = readFileSync(path, "utf8");
  const isHome = path === join(ROOT, "index.html");
  let next = html;
  for (const [name, content] of Object.entries(outputs)) {
    const hash = createHash("sha1").update(content).digest("hex").slice(0, 8);
    const pattern = new RegExp(`assets/dist/${name.replace(".", "\\.")}(\\?v=[0-9a-f]+)?"`, "g");
    if (!pattern.test(next)) {
      if (isHome || name === "app.css") throw new Error(`${relative(ROOT, path)} ne charge pas assets/dist/${name}`);
      continue;
    }
    next = next.replace(pattern, `assets/dist/${name}?v=${hash}"`);
  }
  return { path, html, next };
}

function build({ check = false } = {}) {
  const outputs = { "app.css": buildCss(), "app.js": buildJs() };
  mkdirSync(DIST, { recursive: true });

  let stale = [];
  for (const [name, content] of Object.entries(outputs)) {
    const path = join(DIST, name);
    let current = "";
    try { current = readFileSync(path, "utf8"); } catch {}
    if (current === content) continue;
    if (check) stale.push(name);
    else writeFileSync(path, content);
  }

  for (const path of htmlPages()) {
    const page = versionedHtml(path, outputs);
    if (page.next === page.html) continue;
    if (check) stale.push(`version dans ${relative(ROOT, path)}`);
    else writeFileSync(page.path, page.next);
  }

  if (check) {
    if (stale.length) {
      console.error(`assets/dist/ n'est pas à jour (${stale.join(", ")}) : lancer « npm run build ».`);
      process.exit(1);
    }
    console.log("assets/dist/ est à jour.");
    return;
  }

  const size = (n) => (Buffer.byteLength(outputs[n]) / 1024).toFixed(1) + " Ko";
  console.log(`Construit : assets/dist/app.css (${size("app.css")}), assets/dist/app.js (${size("app.js")})`);
}

/* Dossier public/ : uniquement ce que le visiteur doit recevoir.
   Ni src/, ni scripts/, ni la charte, ni les README ne sont publiés. */
const PUBLIC = join(ROOT, "public");
const PUBLISHED = ["index.html", "config.js", "pages", "assets"];

function exportPublic() {
  rmSync(PUBLIC, { recursive: true, force: true });
  for (const entry of PUBLISHED) {
    cpSync(join(ROOT, entry), join(PUBLIC, entry), {
      recursive: true,
      filter: (src) => !src.endsWith(".md"),
    });
  }
  console.log(`Exporté : public/ (${PUBLISHED.join(", ")})`);
}

const args = process.argv.slice(2);

try {
  build({ check: args.includes("--check") });
  if (args.includes("--public")) exportPublic();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

if (args.includes("--watch")) {
  console.log("Surveillance de src/… (Ctrl+C pour arrêter)");
  let timer;
  watch(SRC, { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      try { build(); } catch (error) { console.error(error.message); }
    }, 80);
  });
}
