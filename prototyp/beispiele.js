// Beispieldaten, damit der Prototyp unter realen Bedingungen ausprobiert werden kann: 50 Meldungen.
// ALLE PERSONEN, MELDUNGEN UND EMAILS HIER SIND ERFUNDEN.
// Nur im Prototyp zum Ausprobieren. In der Fassung ohne Beispiele (Repo der Organisation, node fabs-export.js) fehlt diese Datei,
// die App startet dann leer mit einer Platzhalter-Person (ANGEMELDET in daten.js).

function beispielBild(text, farbe) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><rect width="640" height="420" fill="${farbe}"/><circle cx="520" cy="90" r="60" fill="rgba(255,255,255,.25)"/><rect x="80" y="150" width="300" height="190" rx="14" fill="rgba(255,255,255,.35)"/><text x="320" y="390" font-family="sans-serif" font-size="26" fill="#fff" text-anchor="middle">${text}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

const KARLSSON = { id: 'p5', name: 'Karlsson vom Dach', tuer: '51', email: 'karlsson@example.org', tel: '0660 000 00 05', matrix: '@karlsson:treibhaus', hausmeisterei: false };

// Die fünf Grundbeispiele mit zwei Hausmeistern, Emails und einer Antwort der HV im Posteingang
// (die Ticketnummern sind Platzhalter, startDaten() nummeriert am Ende nach Datum durch)
function beispielStart(d) {
  const jetzt = Date.now();
  const vor = (tage, stunden = 0) => jetzt - tage * TAG - stunden * 3600000;
  const hv = d.einstellungen.hvEmail, hm = d.einstellungen.absender;
  const basis = { abfrageTage: 14, hvErinnerungTage: 7, hvErinnerungPause: false, hvNr: '', anhaenge: [], abfrageGesendetFuer: null };
  d.personen.push(
      { id: 'p1', name: 'Mira Beispiel', tuer: '7', email: 'mira@example.org', tel: '0660 000 00 01', matrix: '@mira:treibhaus', hausmeisterei: false },
      { id: 'p2', name: 'Jonas Muster', tuer: '14', email: 'jonas@example.org', tel: '0660 000 00 02', matrix: '@jonas:treibhaus', hausmeisterei: true },
      { id: 'p3', name: 'Aylin Probe', tuer: '21', email: 'aylin@example.org', tel: '0660 000 00 03', matrix: '@aylin:treibhaus', hausmeisterei: false },
      { id: 'p4', name: 'Theo Vorlage', tuer: '35', email: 'theo@example.org', tel: '0660 000 00 04', matrix: '@theo:treibhaus', hausmeisterei: true },
      KARLSSON,
  );
  d.dokumente.push(
      { id: 'd1', art: 'email', zeit: vor(8), von: hm, an: hv, betreff: 'Schadensmeldung Treibhaus Donaufeld: 07-2026-001', anhaenge: ['a1'],
        text: 'Sehr geehrte Damen und Herren,\n\nim Namen der Hausmeisterei der Baugruppe Treibhaus Donaufeld melden wir folgenden Schaden:\n\nTicket 07-2026-001\nBetrifft: Heizung im Wohnzimmer bleibt kalt\nOrt: Wohnung, Top 7\n\nDer Heizkörper im Wohnzimmer wird seit drei Tagen nicht mehr warm.\n\nVielen Dank und freundliche Grüße\nJonas Muster\nHausmeisterei Treibhaus Donaufeld' },
      { id: 'd2', art: 'email', zeit: vor(19), von: hm, an: hv, betreff: 'Schadensmeldung Treibhaus Donaufeld: 21-2026-002', anhaenge: [],
        text: 'Sehr geehrte Damen und Herren,\n\nwir melden folgenden Schaden:\n\nTicket 21-2026-002\nBetrifft: Wasserhahn in der Küche tropft\nOrt: Wohnung, Top 21\n\nVielen Dank und freundliche Grüße\nTheo Vorlage\nHausmeisterei Treibhaus Donaufeld' },
      { id: 'd3', art: 'email', zeit: vor(12), von: hv, an: hm, betreff: 'AW: Schadensmeldung Treibhaus Donaufeld: 21-2026-002', anhaenge: [],
        text: 'Sehr geehrte Hausmeisterei,\n\nzu 21-2026-002: Der Installateur ist beauftragt und meldet sich wegen eines Termins. Unsere Vorgangsnummer: HV-48213\n\nMit freundlichen Grüßen\nIhre Hausverwaltung' },
      { id: 'd4', art: 'nachricht', zeit: vor(11), von: 'Theo Vorlage (Hausmeisterei)', an: 'Aylin Probe', betreff: 'Nachricht zu 21-2026-002', anhaenge: [],
        text: 'Hallo Aylin,\n\ndie Hausverwaltung hat einen Installateur beauftragt. Er meldet sich bei Dir wegen eines Termins.\n\nLiebe Grüße\nTheo (Hausmeisterei)' },
  );
  d.meldungen.push(
      { ...basis, id: '07-2026-001', personId: 'p1', titel: 'Heizung im Wohnzimmer bleibt kalt',
        beschreibung: 'Der Heizkörper im Wohnzimmer wird seit drei Tagen nicht mehr warm, die anderen funktionieren. Entlüften hat nichts gebracht.',
        ort: 'Wohnung', dringlichkeit: 1, kontakt: ['matrix'], status: 'gemeldet',
        erstellt: vor(9), naechsteAbfrage: vor(9) + 14 * TAG, letzteHvAktion: vor(8),
        anhaenge: [{ id: 'a1', name: 'heizkoerper.jpg', typ: 'image/svg+xml', groesse: 48000, daten: beispielBild('Beispielfoto: Heizkörper', '#c2553f'), von: 'Mira Beispiel', zeit: vor(9) }],
        verlauf: [
          { zeit: vor(9), wer: 'Mira Beispiel', art: 'mieter', text: 'Meldung erstellt, 1 Datei angehängt.' },
          { zeit: vor(8), wer: 'Jonas Muster (Hausmeisterei)', art: 'hm', text: 'Per Email an die Hausverwaltung gemeldet.', dok: 'd1' },
        ] },
      { ...basis, id: '21-2026-002', personId: 'p3', titel: 'Wasserhahn in der Küche tropft',
        beschreibung: 'Der Wasserhahn tropft dauerhaft, auch wenn er fest zugedreht ist.',
        ort: 'Wohnung', dringlichkeit: 3, kontakt: ['email'], status: 'gemeldet', hvNr: 'HV-48213',
        erstellt: vor(20), naechsteAbfrage: vor(6), letzteHvAktion: vor(12),
        verlauf: [
          { zeit: vor(20), wer: 'Aylin Probe', art: 'mieter', text: 'Meldung erstellt.' },
          { zeit: vor(19), wer: 'Theo Vorlage (Hausmeisterei)', art: 'hm', text: 'Per Email an die Hausverwaltung gemeldet.', dok: 'd2' },
          { zeit: vor(12), wer: 'Hausverwaltung', art: 'hv', text: 'Der Installateur ist beauftragt und meldet sich wegen eines Termins.\nVorgangsnummer der HV: HV-48213', dok: 'd3' },
          { zeit: vor(11), wer: 'Theo Vorlage (Hausmeisterei)', art: 'hm', text: 'Nachricht an Aylin gesendet.', dok: 'd4' },
        ] },
      { ...basis, id: '07-2026-003', personId: 'p1', titel: 'Licht vor Top 7 flackert',
        beschreibung: 'Die Deckenlampe vor Top 7 flackert und geht manchmal ganz aus.',
        ort: 'Gang Stiege', dringlichkeit: 2, kontakt: ['matrix'], status: 'neu',
        erstellt: vor(1, 3), naechsteAbfrage: vor(1, 3) + 14 * TAG, letzteHvAktion: null,
        anhaenge: [{ id: 'a2', name: 'lampe-gang.jpg', typ: 'image/svg+xml', groesse: 51000, daten: beispielBild('Beispielfoto: Lampe im Gang', '#45508a'), von: 'Mira Beispiel', zeit: vor(1, 3) }],
        verlauf: [{ zeit: vor(1, 3), wer: 'Mira Beispiel', art: 'mieter', text: 'Meldung erstellt, 1 Datei angehängt.' }] },
      { ...basis, id: '35-2026-004', personId: 'p4', titel: 'Tür zum Fahrradkeller schließt nicht',
        beschreibung: 'Die Tür fällt nicht mehr ins Schloss und steht nachts offen.',
        ort: 'Fahrradkeller', dringlichkeit: 1, kontakt: ['email', 'matrix'], status: 'neu',
        erstellt: vor(0, 5), naechsteAbfrage: vor(0, 5) + 14 * TAG, letzteHvAktion: null,
        verlauf: [{ zeit: vor(0, 5), wer: 'Theo Vorlage', art: 'mieter', text: 'Meldung erstellt.' }] },
      { ...basis, id: '21-2026-005', personId: 'p3', titel: 'Saunaofen heizt nicht auf',
        beschreibung: 'Der Ofen bleibt lauwarm, die Kontrolllampe blinkt.',
        ort: 'Sauna', dringlichkeit: 2, kontakt: ['email'], status: 'erledigt', hvNr: 'HV-47990',
        erstellt: vor(40), naechsteAbfrage: null, letzteHvAktion: vor(33),
        verlauf: [
          { zeit: vor(40), wer: 'Aylin Probe', art: 'mieter', text: 'Meldung erstellt.' },
          { zeit: vor(39), wer: 'Jonas Muster (Hausmeisterei)', art: 'hm', text: 'Per Email an die Hausverwaltung gemeldet.' },
          { zeit: vor(33), wer: 'Hausverwaltung', art: 'hv', text: 'Elektriker kommt am Donnerstag.\nVorgangsnummer der HV: HV-47990' },
          { zeit: vor(30), wer: 'Aylin Probe', art: 'mieter', text: 'Als abgeschlossen markiert: Elektriker war da, funktioniert wieder.' },
        ] },
  );
  d.hvPost.push(
      { id: 'm1', von: hv, betreff: 'AW: Schadensmeldungen Treibhaus Donaufeld', zeit: vor(0, 2), verarbeitet: false,
        text: 'Sehr geehrte Hausmeisterei,\n\nvielen Dank für Ihre Meldungen.\n\nZu 07-2026-001 (Heizung): Wir haben die Firma für Heizungstechnik beauftragt. Der Techniker meldet sich telefonisch bei der Mieterin. Unsere Vorgangsnummer: HV-48377\n\nZu 21-2026-002 (Wasserhahn): Der Installateur kommt am kommenden Dienstag zwischen 8 und 10 Uhr. Unsere Vorgangsnummer: HV-48213\n\nMit freundlichen Grüßen\nIhre Hausverwaltung' },
  );
}

const BEISPIEL_PERSONEN = [
  ['Lena Entwurf', '2'], ['Paul Skizze', '4'], ['Ida Modell', '11'], ['Noah Attrappe', '15'], ['Greta Platzhalter', '18'],
  ['Emil Testfall', '1'], ['Frieda Vorschau', '6'], ['Anton Schablone', '9'], ['Marta Kulisse', '12'], ['Oskar Fantasie', '17'],
  ['Selma Erfunden', '20'], ['Kaan Ausgedacht', '22'], ['Zofia Demo', '8'], ['Henri Probedruck', '31'], ['Nour Fiktiv', '34'],
  ['Valentin Blanko', '19'], ['Ruth Exempel', '23'], ['Milan Pseudonym', '27'], ['Elif Namenlos', '30'], ['Jakob Irgendwer', '36'],
  ['Carla Jedermann', '41'], ['Bruno Musterfrau', '45'], ['Hanna Unbekannt', '49'], ['Luis Probelauf', '33'], ['Tilda Lückenfüller', '38'],
  // Mitwohnende: teilen sich ein Top mit jemandem von oben, damit sich die gemeinsame Sicht ausprobieren lässt
  ['Ben Beispiel', '7'], ['Nora Entwurf', '2'], ['Sami Skizze', '4'],
];

// Ansprechpersonen der Raumteams im Beispiel: nur zwei Teams haben schon jemanden benannt
const BEISPIEL_RAUMTEAMS = {
  PG: { personId: 'p18', ersatzId: '', ersatzAktiv: false },
  RT3: { personId: 'p11', ersatzId: 'p22', ersatzAktiv: false },
};

// [Titel, Beschreibung, Ort, Dringlichkeit, Stand, Alter in Tagen, Kontaktwege, Beispielfoto]
// Stand: n = noch nicht gemeldet, g = an die HV gemeldet, a = gemeldet und HV hat geantwortet, e = abgeschlossen
const BEISPIEL_MELDUNGEN = [
  ['Kein Warmwasser im Bad', 'Seit gestern Abend kommt im Bad nur kaltes Wasser. In der Küche ist es auch nur lauwarm.', 'Wohnung', 1, 'g', 2, ['matrix', 'email']],
  ['Fenster im Schlafzimmer schließt nicht dicht', 'Der Fenstergriff lässt sich nicht ganz zudrehen, es zieht deutlich.', 'Wohnung', 2, 'n', 3, ['email']],
  ['Waschmaschine 2 pumpt nicht ab', 'Die mittlere Waschmaschine bleibt mit Wasser in der Trommel stehen, Fehler E21.', 'Waschküche', 2, 'a', 12, ['matrix'], 'Anzeige Waschmaschine'],
  ['Briefkasten lässt sich nicht öffnen', 'Der Schlüssel dreht durch, das Schloss greift nicht mehr.', 'Haustür vorne', 3, 'n', 6, ['email']],
  ['Aufzug bleibt im 3. Stock hängen', 'Der Aufzug hält im 3. Stock, die Tür geht aber erst nach mehreren Versuchen auf.', 'Stiegenhaus', 1, 'a', 4, ['matrix']],
  ['Dunstabzug macht laute Geräusche', 'Der Abzug in der Gemeinschaftsküche rattert auf Stufe 2 und 3.', 'Gemeinschaftsküche', 3, 'g', 16, ['email']],
  ['Balkontür klemmt', 'Die Balkontür lässt sich nur mit viel Kraft öffnen und schleift am Boden.', 'Balkon', 2, 'g', 9, ['email', 'matrix']],
  ['Licht im Fahrradkeller geht nicht an', 'Der Bewegungsmelder reagiert nicht, es bleibt dunkel.', 'Fahrradkeller', 2, 'e', 35, ['email']],
  ['Wasserfleck an der Decke', 'Im Vorraum ist ein gelblicher Fleck an der Decke aufgetaucht, etwa handtellergroß. Er wird langsam größer.', 'Wohnung', 1, 'a', 6, ['matrix', 'email'], 'Fleck an der Decke'],
  ['Türschließer Haustür hinten zu stark', 'Die Tür knallt laut zu, Kinder bekommen sie kaum auf.', 'Haustür hinten', 2, 'n', 1, ['matrix']],
  ['Heizkörper im Bad gluckert', 'Der Heizkörper gluckert und wird nur oben warm.', 'Wohnung', 3, 'n', 8, ['email']],
  ['Steckdose in der Werkstatt ohne Strom', 'Die Doppelsteckdose an der Werkbank ist tot, die Sicherung ist drin.', 'Werkstatt', 2, 'g', 20, ['email']],
  ['Abfluss in der Dusche verstopft', 'Das Wasser läuft sehr langsam ab und steht nach dem Duschen knöcheltief.', 'Wohnung', 2, 'e', 28, ['email']],
  ['Gegensprechanlage rauscht', 'Man hört an der Wohnungsstation nur Rauschen, öffnen funktioniert.', 'Wohnung', 3, 'a', 24, ['email']],
  ['Lampe im Gang fällt immer wieder aus', 'Die zweite Lampe vom Stiegenhaus aus geht nach wenigen Minuten wieder aus.', 'Gang Stock 2', 2, 'n', 2, ['matrix']],
  ['Schimmel in der Fensterlaibung', 'In der Ecke beim Schlafzimmerfenster zeigen sich schwarze Punkte, trotz Lüften.', 'Wohnung', 1, 'g', 11, ['email', 'matrix'], 'Fensterecke'],
  ['Kühlschrank der Foodcoop kühlt nicht', 'Der große Kühlschrank zeigt 14 Grad, die Ware haben wir umgelagert.', 'Foodcoop', 1, 'e', 18, ['matrix']],
  ['Rollo lässt sich nicht hochziehen', 'Der Gurt vom Außenrollo im Wohnzimmer ist gerissen, das Rollo hängt unten.', 'Wohnung', 2, 'a', 15, ['email']],
  ['Geländer auf der Außenstiege wackelt', 'Der Handlauf im unteren Teil ist locker, zwei Schrauben fehlen.', 'Außenbereich', 1, 'n', 0, ['matrix'], 'Handlauf'],
  ['Trockner heizt nicht', 'Der Trockner läuft durch, die Wäsche bleibt aber nass.', 'Waschküche', 2, 'g', 5, ['email']],
  ['WC-Spülung läuft nach', 'Der Spülkasten füllt sich dauernd nach, man hört es die ganze Nacht.', 'Wohnung', 2, 'e', 44, ['email']],
  ['Beamer im Viertelraum startet nicht', 'Der Beamer blinkt rot und geht nach ein paar Sekunden wieder aus.', 'Viertelraum', 3, 'n', 13, ['email']],
  ['Fliese im Stiegenhaus gesprungen', 'Auf dem Absatz zwischen 1. und 2. Stock ist eine Fliese gesprungen und steht hoch.', 'Stiegenhaus', 2, 'g', 23, ['matrix']],
  ['Wohnungstür schleift am Boden', 'Die Eingangstür schleift seit dem Wetterumschwung und geht schwer zu.', 'Wohnung', 3, 'n', 17, ['email']],
  ['Regal in der Bibliothek hat sich gelöst', 'Das obere Wandregal hängt schief, wir haben es leer geräumt.', 'Bibliothek', 2, 'e', 50, ['email']],
  ['Kein Strom in der Küche', 'Alle Steckdosen an der Arbeitsplatte sind ausgefallen, der FI fliegt sofort wieder.', 'Wohnung', 1, 'a', 1, ['matrix']],
  ['Lüftung im Bad läuft nicht', 'Der Lüfter springt nicht mehr an, der Spiegel bleibt lange beschlagen.', 'Wohnung', 2, 'g', 14, ['email']],
  ['Schloss am Fahrradkäfig hakt', 'Der Zylinder dreht nur mit Rütteln, manchmal gar nicht.', 'Fahrradkäfig Erdgeschoss', 2, 'n', 4, ['matrix']],
  ['Wasserhahn im Bewegungsraum tropft', 'Der Hahn am kleinen Waschbecken tropft durchgehend.', 'Bewegungsraum', 3, 'e', 60, ['email']],
  ['Silikonfuge an der Badewanne offen', 'Die Fuge hat sich an der Längsseite gelöst, Wasser läuft dahinter.', 'Wohnung', 2, 'n', 10, ['email']],
  ['Notlicht im Gang leuchtet nicht', 'Das grüne Fluchtwegschild beim Stiegenhaus ist dunkel.', 'Gang Stock 4', 1, 'g', 7, ['email']],
  ['Herdplatte hinten links ohne Funktion', 'Am Herd in der Quartiersküche bleibt die Platte hinten links kalt.', 'Quartiersküche', 3, 'a', 30, ['email']],
  ['Thermostat lässt sich nicht drehen', 'Der Thermostatkopf im Kinderzimmer sitzt fest auf Stufe 5.', 'Wohnung', 2, 'e', 21, ['email', 'matrix']],
  ['Regenrinne am Balkon tropft', 'Bei Regen läuft Wasser neben dem Fallrohr auf den Balkon darunter.', 'Balkon', 2, 'g', 27, ['email'], 'Fallrohr'],
  ['Lagerabteil steht unter Wasser', 'Im Gang vor den Abteilen steht nach dem Regen eine Lacke, zwei Abteile sind betroffen.', 'Lager', 1, 'a', 3, ['matrix', 'email']],
  ['Klingel funktioniert nicht', 'Die Klingel an der Wohnungstür gibt keinen Ton mehr.', 'Wohnung', 3, 'n', 5, ['email']],
  ['Saunatür schließt nicht richtig', 'Die Glastür steht einen Spalt offen, der Magnet hält nicht.', 'Sauna', 3, 'n', 9, ['matrix']],
  ['Parkett wölbt sich beim Fenster', 'Vor dem Wohnzimmerfenster hebt sich das Parkett auf etwa einem halben Meter.', 'Wohnung', 2, 'g', 33, ['email']],
  ['Liege im Ruheraum gebrochen', 'Bei einer Liege ist die Querstrebe gebrochen, wir haben sie beiseite gestellt.', 'Ruheraum', 3, 'e', 25, ['email']],
  ['Heizung im ganzen Stock kalt', 'Seit heute früh sind bei uns und bei den Nachbarn alle Heizkörper kalt.', 'Gang Stock 5', 1, 'a', 0, ['matrix']],
  ['Tür zum Müllraum fällt nicht ins Schloss', 'Die Tür bleibt angelehnt, der Schnapper greift nicht.', 'Sonstiges', 2, 'n', 2, ['email']],
  ['Wasseranschluss im Garten undicht', 'Am Außenwasserhahn spritzt es an der Verschraubung heraus.', 'Außenbereich', 3, 'e', 70, ['email']],
  ['Fenstergriff abgebrochen', 'Der Griff am Küchenfenster ist abgebrochen, das Fenster steht gekippt.', 'Wohnung', 1, 'n', 0, ['matrix']],
  ['Geschirrspüler zeigt Fehler', 'Der Geschirrspüler in der Gemeinschaftsküche bricht mit „Zulauf prüfen“ ab.', 'Gemeinschaftsküche', 2, 'g', 8, ['email']],
  ['Riss in der Wand im Stiegenhaus', 'Zwischen 4. und 5. Stock ist ein feiner Riss in der Wand, etwa ein Meter lang.', 'Stiegenhaus', 3, 'e', 90, ['email']],
];

const BEISPIEL_HV_ANTWORTEN = [
  'Die Firma ist beauftragt und meldet sich wegen eines Termins.',
  'Ein Techniker kommt am Donnerstag zwischen 8 und 12 Uhr.',
  'Wir haben das an den Generalunternehmer weitergegeben und warten auf Antwort.',
  'Der Kostenvoranschlag liegt vor, die Freigabe erfolgt diese Woche.',
  'Das Ersatzteil ist bestellt, die Lieferzeit beträgt etwa zwei Wochen.',
];
// Diese Beispiele fallen unter die Gewährleistung des Generalunternehmers (Index in BEISPIEL_MELDUNGEN)
const BEISPIEL_GEWAEHRLEISTUNG = [1, 15, 22, 29, 37, 44];
const BEISPIEL_ABSCHLUSS = ['Handwerker war da, funktioniert wieder.', 'Ist repariert, danke!', 'Wurde getauscht, alles in Ordnung.', 'Hat sich erledigt.'];

// Ergänzt die Daten d um die weiteren Beispiele (einmalig, erkennbar an d.beispiele50)
function mehrBeispiele(d) {
  const jetzt = Date.now() + (d.zeitVersatz || 0), jahr = new Date(jetzt).getFullYear();
  const hm = ['Jonas Muster', 'Theo Vorlage'], farben = ['#c2553f', '#45508a', '#3c9a55', '#e09b1a', '#4a90c2'];
  let neu = false;
  BEISPIEL_PERSONEN.forEach(([name, tuer], i) => {
    const id = 'p' + (i + 6), vor = name.split(' ')[0].toLowerCase();
    if (!d.personen.some(p => p.id === id)) neu = !!d.personen.push({ id, name, tuer, email: vor + '@example.org', tel: '0660 000 00 ' + String(i + 6).padStart(2, '0'), matrix: '@' + vor + ':treibhaus', hausmeisterei: false });
  });
  if (d.beispiele50) return neu;
  BEISPIEL_MELDUNGEN.forEach(([titel, beschreibung, ort, dringlichkeit, stand, alter, kontakt, foto], i) => {
    const p = d.personen.find(x => x.id === 'p' + (i % 25 + 6)), wer = hm[i % 2] + ' (Hausmeisterei)';
    const erstellt = jetzt - alter * TAG - (2 + i % 9) * 3600000;
    const id = ticketNr(erstellt, naechsteTicketNr(d.meldungen, new Date(erstellt).getFullYear()));
    const anhaenge = foto ? [{ id: 'b' + i, name: 'foto-' + (i + 1) + '.jpg', typ: 'image/svg+xml', groesse: 45000 + i * 700, daten: beispielBild('Beispielfoto: ' + foto, farben[i % 5]), von: p.name, zeit: erstellt }] : [];
    const verlauf = [{ zeit: erstellt, wer: p.name, art: 'mieter', text: 'Meldung erstellt' + (foto ? ', 1 Datei angehängt.' : '.') }];
    const gemeldetAm = erstellt + Math.min(TAG, (jetzt - erstellt) / 3);
    let letzteHvAktion = null, hvNr = '';
    if (stand !== 'n') { verlauf.push({ zeit: gemeldetAm, wer, art: 'hm', text: 'Per Email an die Hausverwaltung gemeldet.' }); letzteHvAktion = gemeldetAm; }
    if (stand === 'a' || stand === 'e') {
      const antwortAm = gemeldetAm + (jetzt - gemeldetAm) / 3; hvNr = 'HV-' + (48400 + i * 7);
      verlauf.push({ zeit: antwortAm, wer: 'Hausverwaltung', art: 'hv', text: BEISPIEL_HV_ANTWORTEN[i % 5] + '\nVorgangsnummer der HV: ' + hvNr }); letzteHvAktion = antwortAm;
    }
    if (stand === 'e') verlauf.push({ zeit: alter <= 21 ? jetzt - (5 + i % 20) * 3600000 : jetzt - (jetzt - erstellt) / 4, wer: p.name, art: 'mieter', text: 'Als abgeschlossen markiert: ' + BEISPIEL_ABSCHLUSS[i % 4] });
    d.meldungen.push({
      id, personId: p.id, titel, beschreibung, ort, dringlichkeit, kontakt, status: stand === 'n' ? 'neu' : stand === 'e' ? 'erledigt' : 'gemeldet', hvNr,
      erstellt, abfrageTage: 14, naechsteAbfrage: stand === 'e' ? null : erstellt + (Math.floor((jetzt - erstellt) / (14 * TAG)) + 1) * 14 * TAG, abfrageGesendetFuer: null,
      hvErinnerungTage: 7, hvErinnerungPause: false, letzteHvAktion, anhaenge, verlauf, gewaehrleistung: BEISPIEL_GEWAEHRLEISTUNG.includes(i),
    });
  });
  d.beispiele50 = true;
  return true;
}
