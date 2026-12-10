// Veröffentlicht den Stand von main OHNE Beispieldaten im Repo der Organisation (Remote „treibhaus“,
// github.com/treibhausdonaufeld/meldesystem). Lokal und auf GitHub unter ChristianHaake123 (Remote „origin“,
// mit GitHub Pages zum Ausprobieren) bleibt alles MIT Beispielen.
//
// Aufruf im Projektordner, nachdem main committet und zu origin gepusht ist:
//   node fabs-export.js
//
// Arbeitsweise: Ein eigener Arbeitsordner .fabs-export (git worktree, Branch „fabs“) folgt treibhaus/main.
// Dort werden alle Dateien durch den Stand von main ersetzt, ohne beispiele.js und ohne dieses Skript,
// dann als normaler Commit obendrauf gepusht (kein force push). Hat dort jemand anderes etwas committet,
// bricht das Skript ab, damit nichts überschrieben wird.
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ORDNER = __dirname, ZIEL = path.join(ORDNER, '.fabs-export');
const OHNE = ['prototyp/beispiele.js', 'fabs-export.js'];
const MARKE = '[Export ohne Beispiele]';
const git = (befehl, wo = ORDNER, roh = false) => execSync('git ' + befehl, { cwd: wo, encoding: roh ? 'buffer' : 'utf8', maxBuffer: 100 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
const stopp = text => { console.error('ABBRUCH: ' + text); process.exit(1); };

if (git('status --porcelain').trim()) stopp('Im Projektordner gibt es nicht committete Änderungen. Erst committen.');
if (git('rev-parse --abbrev-ref HEAD').trim() !== 'main') stopp('Bitte auf dem Branch main arbeiten.');
git('fetch -q origin'); git('fetch -q treibhaus');
if (git('rev-parse main').trim() !== git('rev-parse origin/main').trim()) stopp('main ist noch nicht zu origin gepusht.');

// Fremde Commits im Repo der Organisation? Dann nichts überschreiben.
const spitze = git('log -1 --format=%B treibhaus/main');
let alterStand = true;
try { git('merge-base --is-ancestor treibhaus/main main'); } catch (e) { alterStand = false; }
if (!alterStand && !spitze.includes(MARKE)) stopp('Im Repo der Organisation gibt es Commits, die nicht von hier stammen. Erst klären, damit nichts überschrieben wird.');

// Arbeitsordner auf den Stand von treibhaus/main bringen
if (!fs.existsSync(ZIEL)) git(`worktree add -q -B fabs "${ZIEL}" treibhaus/main`);
else { git('checkout -q fabs', ZIEL); git('reset -q --hard treibhaus/main', ZIEL); }

// Alle Dateien durch den Stand von main ersetzen, ohne Beispiele
git('rm -r -q --ignore-unmatch .', ZIEL);
const dateien = git('ls-tree -r --name-only main').split('\n').filter(Boolean).filter(f => !OHNE.includes(f));
for (const f of dateien) {
  let inhalt = git(`show "main:${f}"`, ORDNER, true);
  if (f === 'prototyp/index.html') inhalt = Buffer.from(inhalt.toString('utf8').split('\n').filter(z => !/<script src="beispiele\.js/.test(z)).join('\n'));
  if (f === 'README.md') inhalt = Buffer.from(inhalt.toString('utf8').replace(/^(# .*\n)/, '$1\n> **Diese Fassung enthält keine Beispieldaten.** Die App startet leer mit einer Platzhalter-Person. Zum Ausprobieren mit erfundenen Beispielen: https://christianhaake123.github.io/Meldesystem/\n'));
  const ziel = path.join(ZIEL, f);
  fs.mkdirSync(path.dirname(ziel), { recursive: true });
  fs.writeFileSync(ziel, inhalt);
}
git('add -A', ZIEL);
if (!git('status --porcelain', ZIEL).trim()) { console.log('Nichts zu tun: Das Repo der Organisation ist schon auf dem Stand von main.'); process.exit(0); }

const kurz = git('rev-parse --short main').trim(), betreff = git('log -1 --format=%s main').trim();
const nachricht = path.join(ZIEL, '..', '.fabs-commit.txt');
fs.writeFileSync(nachricht, `Stand ${kurz}: ${betreff} ${MARKE}\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n`);
git(`commit -q -F "${nachricht}"`, ZIEL); fs.unlinkSync(nachricht);
git('push -q treibhaus fabs:main', ZIEL);
console.log(`Hochgeladen ins Repo der Organisation ohne Beispiele: ${git('rev-parse --short HEAD', ZIEL).trim()} (Stand ${kurz})`);
