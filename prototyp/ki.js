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

  // Zusammenfassung des Verlaufs mit aktuellem Stand. v = 0 kurz, 1 ausführlich. Im Prototyp aus den Daten gebaut.
  zusammenfassung(m, v) {
    const p = DB.melder(m), jetzt = DB.jetzt(), kurzTag = t => new Date(t).toLocaleDateString('de-AT', { day: '2-digit', month: '2-digit' });
    const lauf = m.verlauf.slice().sort((a, b) => a.zeit - b.zeit), offen = m.status !== 'erledigt';
    const eine = s => String(s).split('\n').map(z => z.trim()).filter(Boolean);
    const zeile = e => { const z = eine(e.text); return `– ${kurzTag(e.zeit)}: ${v ? z.join(' ') : z[0]}${e.art === 'hv' && !/Hausverwaltung/.test(z[0]) ? ' (Hausverwaltung)' : ''}`; };
    const wichtig = v ? lauf : lauf.filter(e => e.art !== 'system').slice(-4);
    const hv = lauf.filter(e => e.art === 'hv').pop(), massnahmen = (m.massnahmen || []).filter(x => !x.erledigt);
    const tageHv = m.letzteHvAktion ? Math.floor((jetzt - m.letzteHvAktion) / TAG) : null;
    let naechst;
    if (!offen) naechst = 'Die Meldung ist abgeschlossen, es ist nichts mehr zu tun.';
    else if (massnahmen.length) naechst = `Die Hausmeisterei erledigt es selbst: ${massnahmen.map(x => x.wer + (x.was ? ' (' + x.was + ')' : '') + (x.bis ? ', bis ' + new Date(x.bis).toLocaleDateString('de-AT', { weekday: 'long', day: 'numeric', month: 'long' }) : '')).join('; ')}.`;
    else if (m.status === 'neu') naechst = 'Die Meldung ist noch nicht an die Hausverwaltung gegangen. Nächster Schritt: melden oder selbst erledigen.';
    else if (hv) naechst = `Letzte Auskunft der Hausverwaltung vom ${kurzTag(hv.zeit)}: ${this.satz(eine(hv.text).filter(z => !/^Vorgangsnummer/.test(z)).join(' ').replace(/^📞 Gespräch mit der Hausverwaltung[^:]*:\s*/, ''))}${tageHv > 7 ? ` Seither ${tageHv} Tage ohne weitere Nachricht, Nachfragen ist sinnvoll.` : ''}`;
    else naechst = `An die Hausverwaltung gemeldet, bisher keine Antwort${tageHv ? ` (seit ${tageHv} Tagen)` : ''}. Nächster Schritt: nachfragen.`;
    return [
      `Zusammenfassung ${m.id}: ${m.titel}`,
      `Stand am ${this.tag(jetzt)}: ${STATUS[m.status]}${offen ? ' · Dringlichkeit: ' + DRINGLICHKEIT[m.dringlichkeit].lang : ''}`,
      '',
      `Ort: ${this.ort(m)}`,
      `Gemeldet von ${p.name} am ${this.tag(m.erstellt)}${m.hvNr ? ' · Nummer der Hausverwaltung: ' + m.hvNr : ''}`,
      `Ansprechperson: ${DB.ansprechText(m)}`,
      '',
      v ? 'Worum es geht:' : null, v ? this.satz(m.beschreibung) : null, v ? '' : null,
      v ? 'Verlauf:' : `Das Wichtigste (${wichtig.length} von ${lauf.length} Einträgen):`,
      ...wichtig.map(zeile),
      '',
      'Aktueller Stand und nächster Schritt:',
      naechst,
    ].filter(x => x !== null).join('\n');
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
