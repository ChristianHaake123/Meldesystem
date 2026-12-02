// Textvorschläge. Im Prototyp SIMULIERT: Es antwortet kein Sprachmodell, die Texte werden aus Bausteinen
// zusammengesetzt. In der echten App wird nur KI.vorschlag() ersetzt: Aufruf der Nextcloud-Schnittstelle
// für KI-Aufgaben (Task Processing / Assistant), mit Referenz-Emails als Beispielen. Vorher Namen,
// Türnummern und Kontaktdaten durch Platzhalter ersetzen und im Ergebnis wieder einsetzen.
//
// auftrag: { art: 'hv-sammel' | 'hv-einzel' | 'mieter', meldungen: [...], nachfassen, absender, variante }
// Rückgabe (Promise): { text, ton }
const KI = {
  simuliert: true,
  toene: ['sachlich und kurz', 'freundlich und ausführlich', 'mit Nachdruck'],

  vorschlag(auftrag) {
    const v = auftrag.variante % this.toene.length;
    const text = this[{ 'hv-sammel': 'hvSammel', 'hv-einzel': 'hvEinzel', mieter: 'mieter' }[auftrag.art]](auftrag, v);
    return new Promise(fertig => setTimeout(() => fertig({ text, ton: this.toene[v] }), 900));
  },

  tag: t => new Date(t).toLocaleDateString('de-AT', { day: '2-digit', month: '2-digit', year: 'numeric' }),
  satz: s => { s = String(s).trim().replace(/\s+/g, ' '); return /[.!?]$/.test(s) ? s : s + '.'; },
  ort(m) { const p = DB.melder(m); return m.ort === 'Wohnung' ? `Wohnung Top ${p.tuer}` : m.ort; },
  kontakt(m) { return DB.ansprechText(m); },
  gruss(a, v) { return `${v === 1 ? 'Vielen Dank für Ihre Unterstützung und freundliche Grüße' : 'Mit freundlichen Grüßen'}\n${a.absender}\nHausmeisterei Treibhaus Donaufeld`; },
  letzteHv(m) { const e = m.verlauf.filter(x => x.art === 'hv').sort((a, b) => b.zeit - a.zeit)[0]; return e ? e.text.split('\n').filter(z => !/^Vorgangsnummer/.test(z)).join(' ').replace(/^📞 Gespräch mit der Hausverwaltung[^:]*:\s*/, '') : ''; },

  hvSammel(a, v) {
    const ml = a.meldungen, n = ml.length, nr = m => `${m.id}${m.hvNr ? ` (Ihre Nummer: ${m.hvNr})` : ''}`;
    const eilig = ml.filter(m => m.dringlichkeit === 1);
    const punkt = (m, i) => {
      const kopf = `${n > 1 ? i + 1 + '. ' : ''}${m.titel} – ${this.ort(m)} – Ticket ${nr(m)}`;
      const dring = m.dringlichkeit === 1 ? (v === 2 ? 'Die Sache ist dringend und duldet keinen Aufschub. ' : 'Die Sache ist dringend. ') : m.dringlichkeit === 3 && v === 1 ? 'Es eilt nicht, sollte aber nicht untergehen. ' : '';
      const frage = a.nachfassen ? `Gemeldet haben wir das am ${this.tag(m.letzteHvAktion || m.erstellt)}. ` : `Aufgefallen am ${this.tag(m.erstellt)}. `;
      return `${kopf}\n${v === 0 ? '' : frage}${dring}${this.satz(m.beschreibung)}\nAnsprechperson für Termine: ${this.kontakt(m)}`;
    };
    let ein;
    if (a.nachfassen) ein = [
      `zu ${n === 1 ? 'folgender Meldung' : `folgenden ${n} Meldungen`} fehlt uns noch eine Rückmeldung. Bitte teilen Sie uns den Stand mit.`,
      `wir möchten freundlich nachfragen, wie es um ${n === 1 ? 'die folgende Meldung' : `die folgenden ${n} Meldungen`} steht. Die betroffenen BewohnerInnen fragen bei uns nach, und wir würden ihnen gern eine Auskunft geben.`,
      `trotz unserer Meldung haben wir zu ${n === 1 ? 'folgendem Punkt' : `folgenden ${n} Punkten`} bisher keine Antwort erhalten. Wir ersuchen Sie um eine Rückmeldung bis Ende dieser Woche.`][v];
    else ein = [
      `wir melden ${n === 1 ? 'folgenden Schaden' : `folgende ${n} Schäden bzw. Störungen`} im Haus Treibhaus Donaufeld.`,
      `im Namen der Hausmeisterei der Baugruppe Treibhaus Donaufeld ${n === 1 ? 'möchten wir Ihnen einen Schaden melden' : `möchten wir Ihnen ${n} Schäden bzw. Störungen melden`}. Die Einzelheiten haben wir unten zusammengestellt.`,
      `wir melden ${n === 1 ? 'folgenden Schaden' : `folgende ${n} Schäden bzw. Störungen`} und ersuchen um rasche Bearbeitung.`][v];
    if (eilig.length && n > 1) ein += ` ${eilig.length === 1 ? `Besonders dringend ist ${eilig[0].id}` : `Besonders dringend sind ${eilig.map(m => m.id).join(' und ')}`}.`;
    const schluss = [
      'Bitte nennen Sie in Ihrer Antwort unsere Ticketnummer und, falls vorhanden, Ihre Vorgangsnummer.',
      'Damit wir Ihre Antwort richtig zuordnen können, bitten wir Sie, jeweils unsere Ticketnummer anzugeben und uns Ihre Vorgangsnummer mitzuteilen. Für Rückfragen stehen wir gern zur Verfügung.',
      'Bitte bestätigen Sie den Eingang und nennen Sie uns je Ticketnummer Ihre Vorgangsnummer sowie einen voraussichtlichen Termin.'][v];
    return `Sehr geehrte Damen und Herren,\n\n${ein}\n\n${ml.map(punkt).join('\n\n')}\n\n${schluss}\n\n${this.gruss(a, v)}`;
  },

  hvEinzel(a, v) {
    const m = a.meldungen[0], nr = `${m.id}${m.hvNr ? ` (Ihre Nummer: ${m.hvNr})` : ''}`, hv = this.letzteHv(m);
    const neues = m.verlauf.filter(x => x.art === 'mieter' && x.zeit > m.erstellt + 1000).sort((x, y) => y.zeit - x.zeit)[0];
    const stand = neues ? `Von der betroffenen Person haben wir zuletzt am ${this.tag(neues.zeit)} gehört: ${this.satz(neues.text.replace(/\n/g, ' '))}` : `Der Schaden besteht nach unserem Stand weiterhin: ${this.satz(m.beschreibung)}`;
    const bezug = hv ? ` Ihre letzte Auskunft dazu war: „${this.satz(hv)}“` : '';
    const bitte = [
      'Bitte teilen Sie uns den aktuellen Stand mit.',
      'Wir würden uns freuen, wenn Sie uns kurz mitteilen, wie es weitergeht und wann mit einem Termin zu rechnen ist.',
      m.dringlichkeit === 1 ? 'Da die Sache dringend ist, ersuchen wir um eine Rückmeldung bis morgen.' : 'Wir ersuchen um eine Rückmeldung bis Ende dieser Woche.'][v];
    return `Sehr geehrte Damen und Herren,\n\nzu unserer Meldung ${nr} „${m.titel}“ (${this.ort(m)}) ${v === 1 ? 'möchten wir uns noch einmal melden' : 'melden wir uns erneut'}.${bezug}\n\n${stand}\n\nAnsprechperson für Termine: ${this.kontakt(m)}\n\n${bitte}\n\n${this.gruss(a, v)}`;
  },

  // Zusammenfassung des Verlaufs mit aktuellem Stand, als Bausteine für das Blatt in der App.
  // Sie nimmt Bezug auf den Inhalt der Emails und Nachrichten, auf Reaktionen darauf und auf Gesprächsprotokolle
  // und zieht daraus eine Quintessenz. v = 0 kurz, 1 ausführlich.
  // Im Prototyp aus den Daten gebaut; in der echten App liefert das Sprachmodell dieselben Bausteine.

  // Kern eines Email- oder Nachrichtentexts: ohne Anrede, Gruß, Ticketblock und Verwaltungszeilen
  kern(text, max = 230) {
    const raus = /^(Sehr geehrte|Hallo|Liebe[rs]? |Guten |Ticket |Betrifft:|Ort:|Dringlichkeit:|Gemeldet am:|Ansprechperson|Kontakt:|Meldung \d+ von|─|Ja, erledigt:|Nein, noch offen:|Bitte geben Sie in Ihrer Antwort|Auf der Seite kannst Du)/;
    const ende = /^(Mit freundlichen|Vielen Dank|Liebe Grüße|Freundliche Grüße|Beste Grüße|Ihre Hausverwaltung|Deine Hausmeisterei)/;
    const zeilen = [];
    for (const z of String(text || '').split('\n').map(x => x.trim())) { if (!z) continue; if (ende.test(z)) break; if (!raus.test(z)) zeilen.push(z.replace(/\s*(Unsere\s+)?Vorgangsnummer( der HV)?\s*:\s*\S+\.?/i, '').replace(/^📞 Gespräch mit [^:]*:\s*/, '').trim()); }
    let s = zeilen.filter(Boolean).join(' ').replace(/\s+/g, ' ').replace(/^zu \d{2,3}-\d{4}-\d{3,}\s*(\([^)]*\))?\s*:\s*/i, '').trim();
    s = s.charAt(0).toUpperCase() + s.slice(1);
    if (s.length > max) { const kurz = s.slice(0, max), punkt = kurz.lastIndexOf('. '); s = punkt > 80 ? kurz.slice(0, punkt + 1) : kurz.replace(/ [^ ]*$/, '') + ' …'; }
    return s;
  },
  zusDaten(m, v) {
    const p = DB.melder(m), jetzt = DB.jetzt(), offen = m.status !== 'erledigt', vor = DB.vorname(p);
    const kurzTag = t => new Date(t).toLocaleDateString('de-AT', { day: '2-digit', month: '2-digit' });
    const tageSeit = (a, b = jetzt) => Math.max(0, Math.round((b - a) / TAG)), nachTagen = n => n === 0 ? 'am selben Tag' : n === 1 ? 'nach 1 Tag' : `nach ${n} Tagen`;
    const lauf = m.verlauf.slice().sort((a, b) => a.zeit - b.zeit);
    const eine = s => String(s).split('\n').map(z => z.trim()).filter(Boolean);
    const inhalt = e => { const dok = e.dok && DB.dokument(e.dok); return this.kern(dok ? dok.text : e.text) || this.kern(e.text) || eine(e.text)[0] || ''; };
    const anHv = e => e.art === 'hm' && /an die Hausverwaltung (gemeldet|gesendet)/.test(e.text), anMelder = e => e.art === 'hm' && /^Nachricht an /.test(e.text);
    const nachfrage = e => e.art === 'system' && /^Nachfrage per Email/.test(e.text), gespraech = e => /^📞/.test(e.text), massnahme = e => /^🧰/.test(e.text);

    // Fäden: jede Nachricht, jedes Gespräch, jeweils mit der Reaktion darauf
    const faeden = [], verbraucht = new Set();
    lauf.forEach((e, i) => {
      if (verbraucht.has(i)) return;
      const danach = (passt, stopp) => { for (let j = i + 1; j < lauf.length; j++) { if (stopp(lauf[j])) return -1; if (!verbraucht.has(j) && passt(lauf[j])) return j; } return -1; };
      const f = { tag: kurzTag(e.zeit), zeit: e.zeit, art: e.art };
      if (anHv(e)) {
        const erste = !lauf.slice(0, i).some(anHv), dok = e.dok && DB.dokument(e.dok);
        f.titel = `${e.wer.replace(' (Hausmeisterei)', '')} an die Hausverwaltung`; f.art = 'raus';
        const ausDok = dok ? this.kern(dok.text) : ''; f.inhalt = (ausDok && !/:$/.test(ausDok) && ausDok) || (erste ? `Schaden gemeldet: ${this.kern(m.beschreibung, 160)}` : /Nachfrage/.test(e.text) ? 'Nach dem Stand gefragt.' : eine(e.text)[0]);
        const j = danach(x => x.art === 'hv', anHv);
        if (j >= 0) { verbraucht.add(j); const r = lauf[j]; f.reaktion = { titel: `Hausverwaltung antwortet ${nachTagen(tageSeit(e.zeit, r.zeit))} (${kurzTag(r.zeit)})`, inhalt: inhalt(r) }; f.antwortTage = tageSeit(e.zeit, r.zeit); }
        else if (offen) f.wartet = `Noch keine Reaktion der Hausverwaltung, seit ${tageSeit(e.zeit)} Tagen.`;
        f.hv = true;
      } else if (e.art === 'hv') { f.titel = gespraech(e) ? 'Gespräch mit der Hausverwaltung' : 'Hausverwaltung meldet sich'; f.inhalt = gespraech(e) ? eine(e.text).slice(1).filter(z => !/^Vorgangsnummer/.test(z)).join(' ') || inhalt(e) : inhalt(e); f.hvRein = true; if (gespraech(e)) { f.art = 'tel'; f.zeitTel = e.zeit; } }
      else if (anMelder(e) || nachfrage(e)) {
        f.titel = nachfrage(e) ? `Automatische Nachfrage an ${vor}` : `${e.wer.replace(' (Hausmeisterei)', '')} an ${e.text.replace(/^Nachricht an /, '').split(' ')[0]}`; f.art = 'raus';
        f.inhalt = nachfrage(e) ? 'Ist das Problem inzwischen gelöst?' : inhalt(e);
        const j = danach(x => x.art === 'mieter', x => anMelder(x) || nachfrage(x));
        if (j >= 0) { verbraucht.add(j); const r = lauf[j]; f.reaktion = { titel: `${r.wer.split(' ')[0]} antwortet ${nachTagen(tageSeit(e.zeit, r.zeit))} (${kurzTag(r.zeit)})`, inhalt: inhalt(r) }; }
        else if (offen && nachfrage(e)) f.wartet = `Noch keine Antwort von ${vor}.`;
      } else if (gespraech(e)) { f.titel = eine(e.text)[0].replace(/^📞\s*/, '').replace(/:$/, ''); f.inhalt = eine(e.text).slice(1).join(' ') || inhalt(e); f.art = 'tel'; f.zeitTel = e.zeit; }
      else if (massnahme(e)) { f.titel = 'Hausmeisterei übernimmt'; f.inhalt = eine(e.text).join(' ').replace(/^🧰\s*/, ''); f.art = 'hm'; }
      else if (e.art === 'mieter' && !/^Meldung erstellt/.test(e.text)) { f.titel = `${e.wer.split(' ')[0]} meldet sich`; f.inhalt = inhalt(e); }
      else return;
      faeden.push(f);
    });

    // Quintessenz
    const hvRaus = faeden.filter(f => f.hv), hvAntw = hvRaus.filter(f => f.reaktion), letzteHv = [...faeden].reverse().find(f => (f.hv && f.reaktion) || f.hvRein);
    const letzteMelder = [...lauf].reverse().find(e => e.art === 'mieter' && !/^Meldung erstellt/.test(e.text));
    const massnahmen = (m.massnahmen || []).filter(x => !x.erledigt), tageHv = m.letzteHvAktion ? tageSeit(m.letzteHvAktion) : null;
    const saetze = [`${p.name} hat am ${kurzTag(m.erstellt)} gemeldet (${this.ort(m)}): ${this.kern(m.beschreibung, 170)}`];
    if (!hvRaus.length && !letzteHv) saetze.push('Die Hausverwaltung weiß davon bisher nichts.');
    else {
      const schnitt = hvAntw.length ? Math.round(hvAntw.reduce((s, f) => s + f.antwortTage, 0) / hvAntw.length) : null;
      saetze.push(`Die Hausverwaltung ist ${hvRaus.length ? 'seit ' + kurzTag(hvRaus[0].zeit) : ''} informiert${hvRaus.length > 1 ? `, wir haben ${hvRaus.length}-mal geschrieben` : ''}${hvAntw.length ? ` und sie hat ${hvAntw.length === 1 ? 'einmal' : hvAntw.length + '-mal'} geantwortet${schnitt !== null ? ' (' + (hvAntw.length > 1 ? 'im Schnitt ' : '') + nachTagen(schnitt) + ')' : ''}` : letzteHv ? '' : ', hat aber noch nicht reagiert'}.`.replace('ist  informiert', 'ist informiert'));
      if (letzteHv) saetze.push(`Ihre letzte Auskunft: ${this.satz(letzteHv.reaktion ? letzteHv.reaktion.inhalt : letzteHv.inhalt)}`);
    }
    const tel = [...faeden].reverse().find(f => f.zeitTel), telNeu = tel && offen && (!m.letzteHvAktion || tel.zeitTel >= m.letzteHvAktion) && tageSeit(tel.zeitTel) <= 10;
    if (tel) saetze.push(`Telefonat am ${tel.tag} (${tel.titel.replace(/^Gespräch mit (der )?/, '').replace(/\s*\(Tel\.[^)]*\)/, '')}): ${this.satz(tel.inhalt)}`);
    if (letzteMelder) saetze.push(`${letzteMelder.wer.split(' ')[0]} schrieb zuletzt am ${kurzTag(letzteMelder.zeit)}: ${this.satz(inhalt(letzteMelder))}`);
    saetze.push(!offen ? 'Die Sache ist erledigt.' : massnahmen.length ? 'Die Hausmeisterei kümmert sich jetzt selbst darum.' : telNeu ? `Der letzte Stand stammt aus dem Telefonat vom ${tel.tag.slice(0, -1)}.` : m.status === 'neu' ? 'Es liegt im Moment bei der Hausmeisterei: Die Meldung ist noch nicht weitergegeben.' : tageHv !== null && tageHv > 7 ? `Es hängt an der Hausverwaltung: seit ${tageHv} Tagen keine Nachricht.` : 'Es liegt im Moment bei der Hausverwaltung.');

    let naechst;
    if (!offen) naechst = 'Nichts mehr zu tun.';
    else if (massnahmen.length) naechst = `${massnahmen.map(x => x.wer + (x.was ? ': ' + x.was : ' kümmert sich') + (x.bis ? ', bis ' + new Date(x.bis).toLocaleDateString('de-AT', { weekday: 'long', day: 'numeric', month: 'long' }) : '')).join('; ')}. Danach als erledigt abhaken und ${vor} Bescheid geben.`;
    else if (telNeu) naechst = `Abwarten, was am Telefon vereinbart wurde: ${this.satz(tel.inhalt)} Danach prüfen, ob es erledigt ist, und ${vor} Bescheid geben.`;
    else if (m.status === 'neu') naechst = 'An die Hausverwaltung melden oder selbst erledigen („Hausmeister machen das“).';
    else if (tageHv !== null && tageHv > 7) naechst = `Bei der Hausverwaltung nachfragen${m.hvNr ? ' (deren Nummer: ' + m.hvNr + ')' : ''} und um einen Termin bitten. ${vor} über den Stand informieren.`;
    else naechst = `Auf die Hausverwaltung warten${m.hvNr ? ' (deren Nummer: ' + m.hvNr + ')' : ''}; ohne Nachricht in einigen Tagen nachfragen.`;

    return {
      titel: m.titel, quintessenz: saetze.join('\n'), naechst, worum: v ? this.satz(m.beschreibung) : '',
      fakten: [['📍', 'Ort', this.ort(m)], ['👤', 'Gemeldet von', `${p.name} am ${this.tag(m.erstellt)}`], ['📞', 'Ansprechperson', DB.ansprechText(m)], m.hvNr ? ['🏢', 'Nummer der Hausverwaltung', m.hvNr] : null].filter(Boolean),
      faeden: v ? faeden : faeden.slice(-4), faedenGesamt: faeden.length,
      eintraege: v ? lauf.map(e => { const z = eine(e.text); return { art: e.art, tag: kurzTag(e.zeit), text: z.join(' ') }; }) : [], gesamt: lauf.length,
    };
  },

  // Nachricht „Hausmeister machen das“ an meldende Person und Ansprechpartner; {Vorname} wird beim Senden eingesetzt
  toeneMassnahme: ['sachlich und kurz', 'freundlich und ausführlich', 'mit Bitte um Rückmeldung'],
  massnahme(a, v) {
    const m = a.meldungen[0], ich = a.absender.split(' ')[0], wer = a.subjekt + ' ' + a.verb;
    const bis = a.bis ? ` bis ${a.bis}` : '', was = a.was ? ` Geplant: ${this.satz(a.was)}` : '';
    const kern = [
      `zur Meldung ${m.id} („${m.titel}“): ${wer} selbst darum${bis}.${was}`,
      `gute Nachricht zur Meldung ${m.id} („${m.titel}“): Dafür müssen wir nicht auf die Hausverwaltung warten. ${wer} selbst darum${bis}.${was} Sobald es erledigt ist, steht es in der Meldung.`,
      `zur Meldung ${m.id} („${m.titel}“): ${wer} selbst darum${bis}.${was} Passt das für Dich? Wenn etwas dagegen spricht oder wir vorher etwas wissen sollten, schreib uns bitte kurz über die Meldung.`][v % 3];
    return `Hallo {Vorname},\n\n${kern}\n\nLiebe Grüße\n${ich} (Hausmeisterei)`;
  },

  mieter(a, v) {
    const m = a.meldungen[0], p = DB.melder(m), vor = DB.vorname(p), hv = this.letzteHv(m);
    const ich = a.absender.split(' ')[0];
    let kern;
    if (m.status === 'neu') kern = [
      `Deine Meldung ${m.id} („${m.titel}“) ist bei uns angekommen. Wir geben sie an die Hausverwaltung weiter.`,
      `danke für Deine Meldung ${m.id} („${m.titel}“). Wir haben sie uns angesehen und geben sie in den nächsten Tagen an die Hausverwaltung weiter. Sobald wir von dort etwas hören, melden wir uns bei Dir.`,
      `Deine Meldung ${m.id} („${m.titel}“) haben wir vorgemerkt${m.dringlichkeit === 1 ? ' und melden sie noch heute als dringend an die Hausverwaltung' : ' und melden sie an die Hausverwaltung'}.`][v];
    else if (m.status === 'gemeldet') kern = [
      `kurzer Zwischenstand zu ${m.id} („${m.titel}“): Die Hausverwaltung ist informiert${m.hvNr ? ` (deren Nummer: ${m.hvNr})` : ''}.${hv ? ` Letzte Auskunft: ${this.satz(hv)}` : ' Eine Antwort haben wir noch nicht.'}`,
      `wir wollten Dir kurz sagen, wie es um ${m.id} („${m.titel}“) steht. Wir haben das an die Hausverwaltung gemeldet${m.hvNr ? `, dort läuft es unter der Nummer ${m.hvNr}` : ''}.${hv ? ` Die letzte Auskunft von dort: ${this.satz(hv)}` : ' Bisher haben wir noch keine Antwort, wir fragen aber nach.'} Wenn sich bei Dir etwas ändert, schreib uns gern über die Meldung.`,
      `zu ${m.id} („${m.titel}“): Die Hausverwaltung hat die Meldung${m.hvNr ? ` (deren Nummer: ${m.hvNr})` : ''}. Wir bleiben dran und melden uns, sobald wir mehr wissen.${hv ? ` Stand von dort: ${this.satz(hv)}` : ''}`][v];
    else kern = [
      `die Meldung ${m.id} („${m.titel}“) ist abgeschlossen.`,
      `die Meldung ${m.id} („${m.titel}“) ist jetzt abgeschlossen. Sollte das Problem wieder auftreten, kannst Du die Meldung jederzeit wieder öffnen.`,
      `wir haben ${m.id} („${m.titel}“) abgeschlossen. Passt etwas nicht, öffne die Meldung bitte wieder.`][v];
    return `Hallo ${vor},\n\n${kern}\n\nLiebe Grüße\n${ich} (Hausmeisterei)`;
  },
};
