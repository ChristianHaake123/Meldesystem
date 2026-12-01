// Anmerkungen zum Prototyp: Wer ausprobiert, kann Bereiche einkringeln und etwas dazuschreiben.
// Gehört NICHT zur späteren App, nur zum Sammeln von Rückmeldungen. Eigenständig: braucht nur feedback.css.
// Gespeichert wird im Browser (localStorage). „Abschicken“ erzeugt eine Datei mit Bildern und Texten,
// die per Email oder Matrix weitergegeben wird; es gibt keinen Server.
(() => {
  const SCHLUESSEL_FB = 'treibhaus-feedback-v1';
  const ROT = '#e5352b';
  const OHNE_TEXT = 'Bitte den rot markierten Bereich ansehen.';
  let daten = { name: '', gesehen: false, notizen: [] };
  try { daten = { ...daten, ...JSON.parse(localStorage.getItem(SCHLUESSEL_FB) || '{}') }; } catch (e) {}
  const merke = () => { try { localStorage.setItem(SCHLUESSEL_FB, JSON.stringify(daten)); return true; } catch (e) { return false; } };

  const baue = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const sicher = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wann = t => new Date(t).toLocaleString('de-AT', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const melde = text => { if (typeof toast === 'function') toast(text); };
  const svg = (inhalt, g = 20) => `<svg viewBox="0 0 24 24" width="${g}" height="${g}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inhalt}</svg>`;
  const ICON = {
    notiz: svg('<path d="M5.5 3.5H15l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 4 19V5a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M15 3.5v4h4"/><path d="M7.5 10.5h6M7.5 14h3.5"/><path class="fb-stiftchen" d="M12.2 19.6l.9-3.1 5.7-5.7 2.2 2.2-5.7 5.7z" fill="#fff"/>', 22),
    stift: svg('<path d="M4 20l1.2-4.6L16.8 3.8a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.6 18.8z"/><path d="M14.5 6l3.5 3.5"/>'),
    blase: svg('<path d="M4.5 5.5h15a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H11l-4.5 3.5v-3.5h-2A1.5 1.5 0 0 1 3 15V7a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M7.5 9.5h9M7.5 12.5h5.5"/>'),
    stapel: svg('<path d="M12 3.5l8.5 4.5-8.5 4.5L3.5 8z"/><path d="M3.5 12l8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5"/>'),
    zurueck: svg('<path d="M8 5.5L3.5 10 8 14.5"/><path d="M3.5 10H14a5 5 0 0 1 0 10h-3"/>'),
    vor: svg('<path d="M16 5.5l4.5 4.5-4.5 4.5"/><path d="M20.5 10H10a5 5 0 0 0 0 10h3"/>'),
    tonne: svg('<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5M10 10.5v6M14 10.5v6"/>'),
    wechsel: svg('<path d="M8 4v16M8 4L4.5 7.5M8 4l3.5 3.5M16 20V4M16 20l-3.500-3.5M16 20l3.500-3.5"/>'),
    kreuz: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    senden: svg('<path d="M20.500 3.500L3.500 10.500l6.500 3 3 6.500z"/><path d="M20.500 3.500L10 13.500"/>'),
  };

  // ---------- Knopf und Aufklapp-Menü ----------
  const fb = baue(`<div id="fb">
    <button id="fb-knopf" type="button" aria-label="Anmerkung zum Prototyp machen" aria-expanded="false">${ICON.notiz}<span class="fb-zahl" hidden></span></button>
    <span class="fb-ruf">Etwas aufgefallen? Hier anmerken</span>
    <div class="fb-menue" hidden>
      <button type="button" data-fb="markieren"><span class="fb-rund rot">${ICON.stift}</span><span><b>Bereich markieren</b><small>Mit dem Stift einkringeln</small></span></button>
      <button type="button" data-fb="schreiben"><span class="fb-rund blau">${ICON.blase}</span><span><b>Anmerkung schreiben</b><small>Nur Text zu dieser Seite</small></span></button>
      <button type="button" data-fb="liste" class="fb-klein"><span class="fb-rund grau">${ICON.stapel}</span><span><b>Meine Anmerkungen</b><small class="fb-listentext"></small></span></button>
    </div>
  </div>`);
  document.body.append(fb);
  const knopf = fb.querySelector('#fb-knopf'), menue = fb.querySelector('.fb-menue'), zahl = fb.querySelector('.fb-zahl');

  function zeigeZahl(hupf) {
    const n = daten.notizen.length, offen = daten.notizen.filter(x => !x.gesendet).length;
    zahl.hidden = !n; zahl.textContent = n; zahl.classList.toggle('alle-weg', n > 0 && !offen);
    fb.querySelector('[data-fb="liste"]').hidden = !n;
    fb.querySelector('.fb-listentext').textContent = n ? `${n} gespeichert${offen && offen < n ? `, ${offen} noch nicht abgeschickt` : !offen ? ', alle abgeschickt' : ''}` : '';
    if (hupf) { zahl.classList.remove('hupf'); void zahl.offsetWidth; zahl.classList.add('hupf'); }
  }
  function menueAuf(auf) {
    menue.hidden = !auf; fb.classList.toggle('offen', auf); knopf.setAttribute('aria-expanded', auf);
    fb.classList.remove('ruft');
    if (auf && !daten.gesehen) { daten.gesehen = true; merke(); }
  }
  knopf.addEventListener('click', () => menueAuf(menue.hidden));
  document.addEventListener('click', e => { if (!menue.hidden && !fb.contains(e.target)) menueAuf(false); });
  zeigeZahl();
  if (!daten.gesehen) { setTimeout(() => fb.classList.add('ruft'), 900); setTimeout(() => fb.classList.remove('ruft'), 7500); }

  // ---------- Wo bin ich gerade? ----------
  function wo() {
    const kopf = document.querySelector('#content h1, #content h2');
    const rolle = typeof S !== 'undefined' && S.modus === 'hm' ? 'Hausmeisterei' : 'Meine Meldungen';
    return rolle + ' › ' + (kopf ? kopf.textContent.trim().replace(/\s+/g, ' ').slice(0, 80) : 'Übersicht');
  }

  // ---------- Markieren und Schreiben ----------
  let ebene = null, striche = [], verworfen = [], zeichnet = null, stiftAn = true;

  function stiftZeiger() {
    try {
      const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d');
      x.translate(3, 29); x.rotate(-Math.PI / 4); x.lineJoin = 'round'; x.strokeStyle = '#222'; x.lineWidth = 1.5;
      x.fillStyle = ROT; x.beginPath(); x.rect(9, -4, 21, 8); x.fill(); x.stroke();
      x.fillStyle = '#f3d9a4'; x.beginPath(); x.moveTo(0, 0); x.lineTo(9, -4); x.lineTo(9, 4); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = '#222'; x.beginPath(); x.moveTo(0, 0); x.lineTo(3.5, -1.6); x.lineTo(3.5, 1.6); x.closePath(); x.fill();
      return `url(${c.toDataURL()}) 3 29, crosshair`;
    } catch (e) { return 'crosshair'; }
  }
  const ZEIGER = stiftZeiger();

  // Striche sind relativ zur Fenstergröße gespeichert (0 bis 1), damit sie auf jedes Bild passen
  function maleStriche(x, liste, breite, hoehe, dicke) {
    x.lineCap = x.lineJoin = 'round';
    for (const s of liste) {
      if (!s.length) continue;
      const p = s.map(([a, b]) => [a * breite, b * hoehe]);
      for (const [farbe, d] of [['rgba(255,255,255,.85)', dicke + 3], [ROT, dicke]]) {
        x.strokeStyle = farbe; x.fillStyle = farbe; x.lineWidth = d; x.beginPath();
        if (p.length === 1) { x.arc(p[0][0], p[0][1], d / 2, 0, 7); x.fill(); continue; }
        x.moveTo(p[0][0], p[0][1]);
        for (let i = 1; i < p.length - 1; i++) x.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
        x.lineTo(p[p.length - 1][0], p[p.length - 1][1]); x.stroke();
      }
    }
  }
  function maleEbene() {
    if (!ebene) return;
    const c = ebene.querySelector('canvas'), dpr = window.devicePixelRatio || 1;
    if (c.width !== Math.round(innerWidth * dpr) || c.height !== Math.round(innerHeight * dpr)) { c.width = Math.round(innerWidth * dpr); c.height = Math.round(innerHeight * dpr); }
    const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height);
    maleStriche(x, striche, c.width, c.height, 4 * dpr);
    ebene.querySelector('[data-fb="zurueck"]').disabled = !striche.length;
    ebene.querySelector('[data-fb="vor"]').disabled = !verworfen.length;
    ebene.querySelector('[data-fb="leer"]').disabled = !striche.length;
  }
  function setzeStift(an) {
    stiftAn = an; if (!ebene) return;
    ebene.classList.toggle('stift', an);
    ebene.querySelector('canvas').style.cursor = an ? ZEIGER : '';
    const k = ebene.querySelector('[data-fb="stift"]'); k.classList.toggle('on', an); k.setAttribute('aria-pressed', an);
    k.querySelector('span').textContent = an ? 'Stift ist an' : 'Stift ist aus';
    ebene.querySelector('.fb-tipp').textContent = an ? 'Kringle ein, was Du meinst' : 'Stift aus: Du kannst die Seite normal bedienen';
  }

  function oeffne(mitStift) {
    menueAuf(false); if (ebene) return;
    striche = []; verworfen = [];
    ebene = baue(`<div id="fb-ebene">
      <canvas></canvas>
      <div class="fb-tipp"></div>
      <div class="fb-leiste" role="dialog" aria-label="Anmerkung">
        <div class="fb-werkzeug">
          <button type="button" data-fb="stift" class="fb-wz breit" aria-pressed="true">${ICON.stift}<span></span></button>
          <button type="button" data-fb="zurueck" class="fb-wz" title="Rückgängig" aria-label="Rückgängig">${ICON.zurueck}</button>
          <button type="button" data-fb="vor" class="fb-wz" title="Wiederholen" aria-label="Wiederholen">${ICON.vor}</button>
          <button type="button" data-fb="leer" class="fb-wz" title="Alle Markierungen löschen" aria-label="Alle Markierungen löschen">${ICON.tonne}</button>
          <span class="fb-luecke"></span>
          <button type="button" data-fb="seite" class="fb-wz" title="Leiste nach oben oder unten" aria-label="Leiste nach oben oder unten">${ICON.wechsel}</button>
        </div>
        <textarea rows="2" placeholder="Was meinst Du? Zum Beispiel: „Dieser Knopf sollte größer sein.“"></textarea>
        <div class="fb-knoepfe">
          <span class="fb-wo">${sicher(wo())}</span>
          <button type="button" data-fb="abbrechen" class="btn">Abbrechen</button>
          <button type="button" data-fb="speichern" class="btn primary">Anmerkung speichern</button>
        </div>
      </div>
    </div>`);
    document.body.append(ebene);
    const c = ebene.querySelector('canvas');
    const punkt = e => [e.clientX / innerWidth, e.clientY / innerHeight];
    c.addEventListener('pointerdown', e => { if (!stiftAn) return; e.preventDefault(); c.setPointerCapture(e.pointerId); zeichnet = [punkt(e)]; striche.push(zeichnet); verworfen = []; ebene.classList.add('malt'); maleEbene(); });
    c.addEventListener('pointermove', e => { if (!zeichnet) return; zeichnet.push(punkt(e)); maleEbene(); });
    const ende = () => { zeichnet = null; if (ebene) ebene.classList.remove('malt'); };
    c.addEventListener('pointerup', ende); c.addEventListener('pointercancel', ende);
    setzeStift(mitStift); maleEbene();
    if (!mitStift) ebene.querySelector('textarea').focus();
  }
  function schliesse() { if (ebene) { ebene.remove(); ebene = null; zeichnet = null; } }

  // ---------- Bildschirmfoto der Seite (ohne fremde Bibliothek) ----------
  // Die Seite wird kopiert, in ein SVG gesteckt und vom Browser gezeichnet. Klappt das nicht
  // (manche Browser sperren das), gibt es ein Ersatzbild nur mit den Markierungen.
  async function aufnahme(liste) {
    const breite = innerWidth, hoehe = innerHeight;
    const klon = document.documentElement.cloneNode(true);
    const alle = sel => [...document.querySelectorAll(sel)], alleK = sel => [...klon.querySelectorAll(sel)];
    const felderO = alle('input, textarea, select'), felderK = alleK('input, textarea, select');
    felderO.forEach((o, i) => {
      const k = felderK[i]; if (!k) return;
      if (o.tagName === 'TEXTAREA') k.textContent = o.value;
      else if (o.tagName === 'SELECT') [...k.options].forEach((op, j) => op.toggleAttribute('selected', o.options[j] && o.options[j].selected));
      else if (o.type === 'checkbox' || o.type === 'radio') k.toggleAttribute('checked', o.checked);
      else k.setAttribute('value', o.value);
    });
    for (const sel of ['#nav', '#content']) {
      const o = document.querySelector(sel), k = klon.querySelector(sel); if (!o || !k || !o.scrollTop) continue;
      const stil = getComputedStyle(o), huelle = document.createElement('div');
      huelle.style.cssText = `margin-top:${-o.scrollTop}px;display:${stil.display};flex-direction:${stil.flexDirection};gap:${stil.gap}`;
      while (k.firstChild) huelle.append(k.firstChild);
      k.append(huelle); k.style.overflow = 'hidden';
    }
    let css = '';
    for (const l of alle('link[rel="stylesheet"]')) css += await (await fetch(l.href)).text() + '\n';
    // Farben so festschreiben, wie sie gerade gelten (hell oder dunkel)
    const stilRoot = getComputedStyle(document.documentElement), namen = [...new Set(css.match(/--[a-zA-Z0-9-]+(?=\s*:)/g) || [])];
    css += ':root{' + namen.map(n => `${n}:${stilRoot.getPropertyValue(n)}`).join(';') + '}';
    css += '*,*::before,*::after{animation:none!important;transition:none!important}'; // im Bild laufen keine Animationen, sonst bliebe manches unsichtbar
    alleK('script, link, #fb, #fb-ebene, #fb-liste, #fb-gross, .fb-flug').forEach(e => e.remove());
    const stil = document.createElement('style'); stil.textContent = css; klon.querySelector('head').append(stil);
    const xml = new XMLSerializer().serializeToString(klon);
    const bild = new Image();
    await new Promise((gut, schlecht) => {
      bild.onload = gut; bild.onerror = schlecht;
      bild.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${breite}" height="${hoehe}"><foreignObject width="100%" height="100%">${xml}</foreignObject></svg>`);
    });
    const f = Math.min(1, 1200 / breite), c = document.createElement('canvas'); c.width = Math.round(breite * f); c.height = Math.round(hoehe * f);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bild, 0, 0, c.width, c.height);
    maleStriche(x, liste, c.width, c.height, Math.max(3, 4 * f));
    return c.toDataURL('image/jpeg', 0.72);
  }
  function ersatzbild(liste, ort) {
    const c = document.createElement('canvas'); c.width = 900; c.height = Math.round(900 * innerHeight / innerWidth);
    const x = c.getContext('2d'); x.fillStyle = '#f1f2f7'; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#6b6b6b'; x.font = '18px system-ui, sans-serif'; x.textAlign = 'center';
    x.fillText('Bildschirmfoto war in diesem Browser nicht möglich', c.width / 2, c.height / 2 - 12);
    x.fillText(ort, c.width / 2, c.height / 2 + 16);
    maleStriche(x, liste, c.width, c.height, 4);
    return c.toDataURL('image/jpeg', 0.8);
  }

  async function speichere() {
    const feld = ebene.querySelector('textarea'), text = feld.value.trim(), ort = wo(), liste = striche.filter(s => s.length);
    if (!liste.length && !text) { melde('Bitte etwas markieren oder schreiben'); feld.focus(); return; }
    ebene.classList.add('wartet');
    let bild;
    try { bild = await aufnahme(liste); } catch (e) { bild = ersatzbild(liste, ort); }
    const n = { id: Date.now().toString(36), zeit: Date.now(), wo: ort, text: text || OHNE_TEXT, markiert: liste.length > 0, striche: liste.map(s => s.map(([a, b]) => [Math.round(a * 1e4) / 1e4, Math.round(b * 1e4) / 1e4])), bild };
    daten.notizen.push(n);
    if (!merke()) { n.bild = ''; melde(merke() ? 'Speicher voll: ohne Bild gespeichert. Bitte Anmerkungen abschicken.' : 'Speicher voll: bitte erst Anmerkungen abschicken'); }
    else melde('Anmerkung gespeichert');
    schliesse(); fliege(bild);
  }
  // Das Bild schrumpft zum Knopf hin, dann zählt die Zahl hoch
  function fliege(bild) {
    const ziel = knopf.getBoundingClientRect(), b = baue('<img class="fb-flug" alt="">'); b.src = bild;
    document.body.append(b);
    const start = b.getBoundingClientRect();
    const dx = ziel.left + ziel.width / 2 - (start.left + start.width / 2), dy = ziel.top + ziel.height / 2 - (start.top + start.height / 2);
    const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lauf = b.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.04)', opacity: 1, offset: 0.25 }, { transform: `translate(${dx}px, ${dy}px) scale(.04) rotate(8deg)`, opacity: 0.6 }], { duration: ruhig ? 1 : 750, easing: 'cubic-bezier(.5,-0.2,.7,.4)' });
    lauf.onfinish = () => { b.remove(); zeigeZahl(true); };
  }

  // ---------- Meine Anmerkungen ----------
  let liste = null;
  function zeigeListe() {
    menueAuf(false);
    if (!liste) { liste = baue('<aside id="fb-liste" aria-label="Meine Anmerkungen"></aside>'); document.body.append(liste); requestAnimationFrame(() => liste.classList.add('da')); }
    const offen = daten.notizen.filter(x => !x.gesendet).length;
    liste.innerHTML = `
      <header><h2>${ICON.stapel} Meine Anmerkungen</h2><button type="button" class="fb-wz" data-fb="listezu" aria-label="Schließen">${ICON.kreuz}</button></header>
      <label class="fb-name">Dein Name<input type="text" value="${sicher(daten.name)}" placeholder="damit klar ist, von wem es kommt" autocomplete="name"></label>
      <div class="fb-karten">${daten.notizen.length ? daten.notizen.map((n, i) => `
        <article class="fb-karte ${n.gesendet ? 'weg' : ''}" style="--i:${i}">
          ${n.bild ? `<button type="button" class="fb-bild" data-fb="gross" data-id="${n.id}" title="Groß ansehen"><img src="${n.bild}" alt="Bildschirmfoto mit Markierung"></button>` : ''}
          <div class="fb-kartentext"><p>${sicher(n.text)}</p><small>${sicher(n.wo)} · ${wann(n.zeit)}${n.gesendet ? ' · <b>abgeschickt</b>' : ''}</small></div>
          <button type="button" class="fb-wz" data-fb="weg" data-id="${n.id}" title="Diese Anmerkung löschen" aria-label="Diese Anmerkung löschen">${ICON.tonne}</button>
        </article>`).join('') : '<p class="fb-leer">Noch keine Anmerkungen. Oben am gelben Knopf kannst Du einen Bereich markieren oder etwas schreiben.</p>'}</div>
      <footer>
        <p class="fb-hinweis">„Abschicken“ erzeugt eine Datei mit allen Bildern und Texten. Schick sie bitte an Christian, per Email oder Matrix.</p>
        <button type="button" class="btn primary" data-fb="senden" ${daten.notizen.length ? '' : 'disabled'}>${ICON.senden} ${offen || !daten.notizen.length ? `Abschicken${offen ? ` (${offen})` : ''}` : 'Noch einmal abschicken'}</button>
      </footer>`;
    liste.querySelector('.fb-name input').addEventListener('input', e => { daten.name = e.target.value; merke(); });
  }
  function schliesseListe() { if (!liste) return; const l = liste; liste = null; l.classList.remove('da'); setTimeout(() => l.remove(), 260); }

  function bericht(auswahl) {
    const name = daten.name.trim() || 'ohne Namen', roh = auswahl.map(({ bild, ...rest }) => rest);
    return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Anmerkungen zum Meldesystem – ${sicher(name)}</title>
<style>body{font-family:system-ui,sans-serif;max-width:980px;margin:0 auto;padding:24px 16px 60px;background:#f6f7fb;color:#222}h1{font-size:22px}article{background:#fff;border:1px solid #e0e2ea;border-radius:16px;padding:16px;margin:18px 0}article h2{font-size:16px;margin:0 0 4px}small{color:#6b6b6b}p{white-space:pre-wrap;font-size:16px;margin:10px 0}img{max-width:100%;border:1px solid #e0e2ea;border-radius:10px}</style></head><body>
<h1>Anmerkungen zum Meldesystem (Prototyp)</h1><p>Von <b>${sicher(name)}</b> · erstellt am ${wann(Date.now())} · ${auswahl.length} ${auswahl.length === 1 ? 'Anmerkung' : 'Anmerkungen'}</p>
${auswahl.map((n, i) => `<article><h2>${i + 1}. ${sicher(n.wo)}</h2><small>${wann(n.zeit)}${n.markiert ? ' · mit Markierung' : ''}</small><p>${sicher(n.text)}</p>${n.bild ? `<img src="${n.bild}" alt="">` : ''}</article>`).join('\n')}
<script type="application/json" id="anmerkungen">${JSON.stringify({ name, erstellt: Date.now(), seite: location.href, fenster: [innerWidth, innerHeight], anmerkungen: roh }).replace(/</g, '\\u003c')}</script>
</body></html>`;
  }
  async function sende() {
    if (!daten.name.trim()) { melde('Bitte trag oben Deinen Namen ein'); liste.querySelector('.fb-name input').focus(); return; }
    const offene = daten.notizen.filter(x => !x.gesendet), auswahl = offene.length ? offene : daten.notizen;
    const tag = new Date().toISOString().slice(0, 10), kurz = daten.name.trim().replace(/[^a-zA-Z0-9äöüÄÖÜß]+/g, '-');
    const datei = new File([bericht(auswahl)], `Anmerkungen-Meldesystem-${kurz}-${tag}.html`, { type: 'text/html' });
    let geteilt = false;
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [datei] })) {
      try { await navigator.share({ files: [datei], title: 'Anmerkungen zum Meldesystem' }); geteilt = true; } catch (e) { if (e.name === 'AbortError') return; }
    }
    if (!geteilt) { const a = document.createElement('a'); a.href = URL.createObjectURL(datei); a.download = datei.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
    auswahl.forEach(n => { n.gesendet = true; }); merke(); zeigeZahl(); zeigeListe();
    liste.querySelector('.fb-hinweis').innerHTML = geteilt ? '<b>Danke!</b> Die Anmerkungen sind geteilt.' : `<b>Danke!</b> Die Datei <i>${sicher(datei.name)}</i> liegt jetzt in Deinen Downloads. Schick sie bitte an Christian, per Email oder Matrix.`;
    liste.querySelector('.fb-hinweis').classList.add('danke');
  }
  function zeigeGross(id) {
    const n = daten.notizen.find(x => x.id === id); if (!n) return;
    const g = baue(`<div id="fb-gross" role="dialog" aria-label="Bildschirmfoto"><img alt="Bildschirmfoto mit Markierung"><p></p></div>`);
    g.querySelector('img').src = n.bild; g.querySelector('p').textContent = n.text;
    g.addEventListener('click', () => g.remove()); document.body.append(g);
  }

  // ---------- Klicks und Tasten ----------
  document.addEventListener('click', e => {
    const k = e.target.closest('[data-fb]'); if (!k) return;
    const a = k.dataset.fb;
    if (a === 'markieren') oeffne(true);
    else if (a === 'schreiben') oeffne(false);
    else if (a === 'liste') zeigeListe();
    else if (a === 'listezu') schliesseListe();
    else if (a === 'stift') setzeStift(!stiftAn);
    else if (a === 'zurueck') { if (striche.length) verworfen.push(striche.pop()); maleEbene(); }
    else if (a === 'vor') { if (verworfen.length) striche.push(verworfen.pop()); maleEbene(); }
    else if (a === 'leer') { verworfen = []; striche = []; maleEbene(); }
    else if (a === 'seite') ebene.classList.toggle('oben');
    else if (a === 'abbrechen') schliesse();
    else if (a === 'speichern') speichere();
    else if (a === 'senden') sende();
    else if (a === 'gross') zeigeGross(k.dataset.id);
    else if (a === 'weg') { daten.notizen = daten.notizen.filter(x => x.id !== k.dataset.id); merke(); zeigeZahl(); zeigeListe(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { const g = document.querySelector('#fb-gross'); if (g) g.remove(); else if (ebene) schliesse(); else if (liste) schliesseListe(); else menueAuf(false); }
    else if (ebene && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && e.target.tagName !== 'TEXTAREA') { e.preventDefault(); ebene.querySelector(e.shiftKey ? '[data-fb="vor"]' : '[data-fb="zurueck"]').click(); }
  });
  window.addEventListener('resize', maleEbene);
})();
