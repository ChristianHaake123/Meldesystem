// Hängt an alle Skripte und Stile in prototyp/index.html eine neue Versionsnummer.
// So lädt jeder Browser nach einer Änderung sicher die neuen Dateien (kein Strg+F5 nötig).
// Aufruf vor jedem Hochladen: node version.js
const fs = require('fs'), datei = 'prototyp/index.html';
const v = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);
let h = fs.readFileSync(datei, 'utf8');
h = h.replace(/((?:src|href)="(?!https?:)[^"?]+\.(?:js|css))(?:\?v=\d+)?"/g, `$1?v=${v}"`);
fs.writeFileSync(datei, h);
console.log('Version', v, (h.match(/\?v=/g) || []).length, 'Verweise');
