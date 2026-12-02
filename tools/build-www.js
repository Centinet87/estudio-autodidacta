// Copies the app into www/, the folder Firebase Hosting and Capacitor (Android) publish, with the Firebase SDK bundled locally.
// Usage, from app-estudio:  node tools/build-www.js            (web)
//                           node tools/build-www.js --android  (APK)
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'www');
const FILES = ['index.html', 'styles.css', 'icon.svg'];
const FIREBASE = ['firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-firestore-compat.js'];

/**
 * Capacitor's Android bridge is injected as an inline <script>, which script-src 'self' blocks.
 * shortcut: the APK allows inline scripts; the app itself never builds HTML from data. Upgrade if Capacitor ships a CSP-safe bridge.
 */
const forAndroid = html => html.replace("script-src 'self'", "script-src 'self' 'unsafe-inline'");

/** KaTeX with its fonts (woff2 is enough for every browser the app supports) and the chemistry extension. */
function copyKatex() {
  const dist = path.join(ROOT, 'node_modules', 'katex', 'dist');
  const out = path.join(OUT, 'vendor', 'katex');
  fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });
  for (const file of ['katex.min.js', 'katex.min.css']) fs.copyFileSync(path.join(dist, file), path.join(out, file));
  fs.copyFileSync(path.join(dist, 'contrib', 'mhchem.min.js'), path.join(out, 'mhchem.min.js'));
  for (const font of fs.readdirSync(path.join(dist, 'fonts')).filter(f => f.endsWith('.woff2'))) {
    fs.copyFileSync(path.join(dist, 'fonts', font), path.join(out, 'fonts', font));
  }
}

function build(isAndroid) {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(path.join(OUT, 'vendor'), { recursive: true });
  for (const file of FILES) fs.copyFileSync(path.join(ROOT, file), path.join(OUT, file));
  fs.cpSync(path.join(ROOT, 'js'), path.join(OUT, 'js'), { recursive: true, filter: src => !path.basename(src).startsWith('.') });
  for (const file of FIREBASE) fs.copyFileSync(path.join(ROOT, 'node_modules', 'firebase', file), path.join(OUT, 'vendor', file));
  copyKatex();
  if (isAndroid) {
    const index = path.join(OUT, 'index.html');
    const html = fs.readFileSync(index, 'utf8');
    if (!html.includes("script-src 'self'")) throw new Error('No encontré script-src en el CSP de index.html.');
    fs.writeFileSync(index, forAndroid(html));
  }
  process.stdout.write(`Listo: www/ para ${isAndroid ? 'Android' : 'la web'}.\n`);
}

if (require.main === module) {
  try { build(process.argv.includes('--android')); } catch (err) { process.stderr.write(`No pude armar www/: ${err.message}\n`); process.exit(1); }
}
module.exports = { forAndroid };
