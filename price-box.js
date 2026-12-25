// price-box.js: the price box a hotel puts on its own website. WRITTEN BY scripts/price_box_page.py from landing/public/hotel-price-checker.html,
// scripts/own_check_app.js (the lifted parts) and scripts/price_box_app.js: edit those, never this file.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  // ---- lifted from the checker ----
  var API = 'https://underbook-backend.underbook.workers.dev';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };
  var CUR = { us: 'USD', gb: 'GBP', de: 'EUR', fr: 'EUR', it: 'EUR', es: 'EUR', pt: 'EUR', nl: 'EUR', br: 'BRL', in: 'INR', ua: 'UAH', ca: 'CAD', au: 'AUD', jp: 'JPY', mx: 'MXN', pl: 'PLN', tr: 'TRY', ae: 'AED', sg: 'SGD', th: 'THB',
    il: 'ILS', cz: 'CZK', hu: 'HUF', ro: 'RON', dk: 'DKK', no: 'NOK', se: 'SEK', ch: 'CHF', my: 'MYR', kr: 'KRW', id: 'IDR', vn: 'VND', tw: 'TWD', hk: 'HKD', sa: 'SAR',
    ma: 'MAD', qa: 'QAR', nz: 'NZD', za: 'ZAR', ph: 'PHP', co: 'COP', cl: 'CLP' };
  var LANG_MARKET = { de: 'de', fr: 'fr', it: 'it', es: 'es', nl: 'nl', pl: 'pl', pt: 'pt', ja: 'jp', tr: 'tr', th: 'th', uk: 'ua', hi: 'in',
    he: 'il', cs: 'cz', hu: 'hu', ro: 'ro', da: 'dk', nb: 'no', no: 'no', nn: 'no', sv: 'se', ms: 'my', ko: 'kr', id: 'id', vi: 'vn', fil: 'ph' };
  var EURO_REGION = /^(at|be|ch|li|lu|ie|fi|gr|sk|si|ee|lv|lt|mt|cy|hr)$/;
  var gl = (function () {
    var langs = [], away = {};
    try { langs = (navigator.languages && navigator.languages.length ? Array.prototype.slice.call(navigator.languages) : [navigator.language]); } catch (e) { langs = [navigator.language]; }
    for (var i = 0; i < langs.length; i++) {
      var m = String(langs[i] || '').trim().match(/^([A-Za-z]{2,3})(?:[-_][A-Za-z]{4})?(?:[-_]([A-Za-z]{2}|\d{3}))?(?:[-_]|$)/);
      if (!m) continue;
      var lang = m[1].toLowerCase(), region = (m[2] || '').toLowerCase();
      if (region && CUR[region]) return region;
      var mk = LANG_MARKET[lang];
      if (mk && (!region ? !away[lang] : (EURO_REGION.test(region) && CUR[mk] === 'EUR'))) return mk;
      if (region && !EURO_REGION.test(region)) away[lang] = 1;
    }
    return 'us';
  })();
  var fmt = function (n, cur) { try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n); } catch (e) { return cur + ' ' + Math.round(n); } };
  var ymd = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  var today = new Date(), d1 = new Date(); d1.setDate(d1.getDate() + 21); var d2 = new Date(d1); d2.setDate(d2.getDate() + 2);
  var parseYmd = function (s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var nightsOf = function (a, b) { var x = parseYmd(a), y = parseYmd(b); return Math.round((Date.UTC(y.getFullYear(), y.getMonth(), y.getDate()) - Date.UTC(x.getFullYear(), x.getMonth(), x.getDate())) / 864e5); };
  function sitesDedup(sources) {
    var seen = {}, out = [];
    var inner = function (u) { u = String(u || ''); var m = /^https:\/\/[^\/?#]+\/go\?(.*)$/.exec(u); if (!m) return u; try { return new URLSearchParams(m[1]).get('u') || ''; } catch (x) { return ''; } };
    var ad = function (u) { return /^https:\/\/www\.google\.[a-z.]+\/(?:pagead\/)?aclk\?/.test(inner(u)); };
    var free = function (u) { return /^https:\/\/www\.google\.[a-z.]+\/travel\/(?:[a-z]+\/)*clk\?/.test(inner(u)); };
    (sources || []).forEach(function (s) {
      if (!s || !s.source) return; var k = s.source.toLowerCase();
      if (seen.hasOwnProperty(k)) {
        var o = out[seen[k]];
        if (k === 'booking.com' && !o.adLink && ad(o.link) && free(s.link) && o.allIn === s.allIn && o.nightly === s.nightly && !o.country === !s.country) {
          var c2 = {}; for (var f in o) if (o.hasOwnProperty(f)) c2[f] = o[f];
          c2.link = s.link; c2.adLink = o.link; out[seen[k]] = c2;
        }
        return;
      }
      seen[k] = out.length; out.push(s);
    });
    return out;
  }
  function byShown(x, y) {
    var price = function (s) { return s.allIn != null ? s.allIn : s.nightly; };
    var ax = x.allIn == null, ay = y.allIn == null; if (ax !== ay) return ax - ay; var px = price(x), py = price(y); return (px == null) - (py == null) || (px == null ? 0 : px - py);
  }
  // ---- lifted from the look-up for hotels ----
  async function ask(p) {   // 75 seconds, then the answer counts as not come
    var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 75000), a = null;
    try { var r = await fetch(API + '/compare?' + p.toString(), ctl ? { signal: ctl.signal } : {}); try { a = await r.json(); } catch (x) { a = null; } return { status: r.status, a: a }; }
    catch (x) { return { status: 0, a: null }; } finally { clearTimeout(t); }
  }

  // k: 'in' (own site listed; p its price when it can be compared), 'out' (three or more booking sites, not the hotel's own), 'few' (one or two
  // booking sites, own site not there), 'none' (nobody has a price), 'far' (past Google's list), 'which' (no such hotel, or several), 'limit', 'error'.
  var norm = function (s) { return String(s == null ? '' : s).toLowerCase().replace(/&/g, ' and ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); };
  var price = function (r) { return r.allIn != null ? r.allIn : r.nightly; };
  function read(got, typed, s) {
    var a = got.a, x = { i: s.i, o: s.o };
    if (got.status === 429) { x.k = 'limit'; return x; }
    if (!a || a.error || got.status >= 400 || a.engine === 'makcorps' || a.engine === 'brightdata') { x.k = 'error'; return x; }
    x.found = a.found || null;
    // Only Google's own answer says which hotel it is about and marks the hotel's own site. A standby source does neither, so it may never call a site missing.
    if (!a.none && !x.found) { x.k = 'error'; return x; }
    if (!a.none && (a.otherCountryOnly || a.consensus == null)) { x.k = 'error'; return x; }   // prices for travelers in another country only
    if (a.none) {
      x.sugg = Array.isArray(a.suggestions) ? a.suggestions.slice(0, 4) : [];
      x.k = /^\d{4}-\d\d-\d\d$/.test(a.opens || '') ? 'far' : a.reason === 'zero_rates' ? 'none' : a.reason === 'not_found' || x.sugg.length ? 'which' : 'error';
      x.opens = a.opens || '';
      return x;
    }
    var rows = (a.sources || []).concat(a.more || [], a.noTaxes || []), names = [norm(x.found && x.found.name), norm(x.found && x.found.site), norm(typed.replace(/,.*$/, ''))].filter(Boolean);
    var mine = a.own === null ? rows.filter(function (r) { return names.indexOf(norm(r.source)) >= 0; })[0] : null, own = a.own || mine || null;
    var sites = sitesDedup(rows).filter(function (r) { return !r.country && price(r) != null && !(own && r.source === own.source); }).sort(byShown);
    // The answer names at most 28 sites and counts them all (sourceCount, the hotel's own among them when it is listed).
    // No `own` key: listed, but its price cannot be compared. Then the own site stands somewhere among the rows without a mark, and is no booking site either.
    x.cur = a.currency || CUR[gl] || 'USD'; x.n = sites.length ? Math.max(sites.length - (a.own === undefined ? 1 : 0), (a.sourceCount || 0) - (own || a.own === undefined ? 1 : 0)) : 0; x.bare = !!a.feesUnverified;
    x.low = x.n ? { s: sites[0].source, p: price(sites[0]), t: sites[0].allIn != null } : null;
    x.own = own && price(own) != null ? { s: own.source, p: price(own), t: own.allIn != null } : null;
    x.k = own || a.own === undefined ? 'in' : x.n >= 3 ? 'out' : 'few';
    // Every booking site below the hotel's own price, the lowest first (X242, 2026-12-23). Like with like only: both with taxes in, or both without.
    // More than 1% below, the line our own counts draw. `q`: the hotel's price says what its taxes are and this site's does not, so they may still be added.
    x.below = !x.own ? [] : sites.filter(function (r) { return (r.allIn != null) === x.own.t && price(r) < x.own.p * 0.99 && Math.round(price(r)) < Math.round(x.own.p); })
      .map(function (r) { return { s: r.source, p: price(r), q: own.beforeTax != null && r.beforeTax == null }; });
    // Lower, but before taxes, beside an own price with taxes in: may be less or not. Said, never compared, and then nobody may read "no booking site undercuts you".
    x.odd = !x.own || !x.own.t ? [] : sites.filter(function (r) { return r.allIn == null && price(r) < x.own.p * 0.99; }).map(function (r) { return { s: r.source, p: price(r) }; });
    return x;
  }

  // price_box_app.js: the price box a hotel puts on its own website (X244, 2026-12-23, the owner chat; docs/EXPERIMENTS.md).
  // scripts/price_box_page.py puts the price checker's own pieces and the reading part of scripts/own_check_app.js in front of it and writes
  // landing/public/price-box.js: edit this file. The frame is landing/public/box.html; the line a hotel pastes loads landing/public/box.js.
  //
  // A guest picks the stay and presses the button: one question to our price service, one list, lowest first, the hotel's own website where it
  // stands. Nothing is asked before a press, nothing is kept in the browser, no booking site is linked, and a lower price is never left out.
  var Q = new URLSearchParams(location.search), get = function (k, n) { return (Q.get(k) || '').replace(/\s+/g, ' ').trim().slice(0, n); };
  var HOTEL = get('h', 120), MARK = get('z', 60), SITE = get('w', 80).toLowerCase(), MAKER = Q.get('t') === '1';
  var TEST = /[?&]ubask=test\b/.test(location.search), FRAMED = window.top !== window.self, MATCH = FRAMED ? get('m', 140) : '', NAME = HOTEL.replace(/,.*$/, '').trim(), SHORT = get('r', 1) === '3';   // SHORT: the plain frame, which keeps one height

  // ---- words ----
  // The voice is the hotel's: the box stands on its page. {n} booking sites, {k} of them lower, {s} a site's name, {d} money, {a} adults, {w} when.
  var WORDS = {
    en: { title: 'Compare the price of your stay', arrive: 'Arrive', leave: 'Leave', adults: 'Adults', go: 'Compare prices', busy: 'Reading\u2026', wait: 'Reading prices. This takes 5 to 20 seconds.',
      low: 'Our own price is the lowest. {n} booking sites ask the same or more.', low1: 'Our own price is the lowest. The one booking site with a price asks the same or more.', one: '{s} asks {d} a night less than we do.', more: '{k} of {n} booking sites ask less than we do, {s} the least: {d} a night below us.',
      odd1: '{s} shows a price before taxes, so it is not compared.', odd: '{n} more show a price before taxes, so they are not compared.', us: 'Our own website', book: 'Book direct', all: 'Show all {n}', site: 'Site', night: 'A night',
      full: 'A night for {a} adults, taxes and fees included.', full1: 'A night for 1 adult, taxes and fees included.', bare: 'A night for {a} adults, as each site lists it: taxes can come on top.', bare1: 'A night for 1 adult, as each site lists it: taxes can come on top.',
      read: 'Read from Google\u2019s public price list, {w}. Rooms and cancellation terms can differ.', noown: 'Google\u2019s price list has no price from our own website for this stay that can be compared.', alone: 'Only our own website has a price for this stay in Google\u2019s list: {d} a night.',
      none: 'No site has a price for this stay. Try other dates.', far: 'That is too far ahead: Google has no prices for it yet.', lost: 'Our hotel could not be found in Google\u2019s list just now.', error: 'The prices could not be read just now. Please try again in a minute.', limit: 'Today\u2019s price comparisons are used up. Please come back tomorrow.', dates: 'Leaving has to be after arriving, within 30 nights.', by: 'Prices read by Underbook' },
    fr: { title: 'Comparez le prix de votre s\u00e9jour', arrive: 'Arriv\u00e9e', leave: 'D\u00e9part', adults: 'Adultes', go: 'Comparer les prix', busy: 'Lecture\u2026', wait: 'Lecture des prix : 5 \u00e0 20 secondes.',
      low: 'Notre propre prix est le plus bas. {n} sites de r\u00e9servation demandent autant ou plus.', low1: 'Notre propre prix est le plus bas. Le seul site de r\u00e9servation qui affiche un prix demande autant ou plus.', one: '{s} demande {d} de moins que nous par nuit.', more: '{k} sites de r\u00e9servation sur {n} demandent moins que nous. Le plus bas est {s} : {d} de moins par nuit.',
      odd1: '{s} affiche un prix hors taxes, il n\u2019est donc pas compar\u00e9.', odd: '{n} autres affichent un prix hors taxes, ils ne sont donc pas compar\u00e9s.', us: 'Notre site officiel', book: 'R\u00e9server en direct', all: 'Tout afficher ({n})', site: 'Site', night: 'La nuit',
      full: 'Par nuit pour {a} adultes, taxes et frais compris.', full1: 'Par nuit pour 1 adulte, taxes et frais compris.', bare: 'Par nuit pour {a} adultes, tel qu\u2019affich\u00e9 par chaque site : des taxes peuvent s\u2019ajouter.', bare1: 'Par nuit pour 1 adulte, tel qu\u2019affich\u00e9 par chaque site : des taxes peuvent s\u2019ajouter.',
      read: 'Lu dans la liste de prix publique de Google, {w}. Les chambres et les conditions d\u2019annulation peuvent diff\u00e9rer.', noown: 'La liste de prix de Google ne contient pas, pour ce s\u00e9jour, de prix de notre site officiel qui puisse \u00eatre compar\u00e9.', alone: 'Seul notre site officiel affiche un prix pour ce s\u00e9jour dans la liste de Google : {d} la nuit.',
      none: 'Aucun site n\u2019affiche de prix pour ce s\u00e9jour. Essayez d\u2019autres dates.', far: 'C\u2019est trop loin : Google n\u2019a pas encore de prix pour ces dates.', lost: 'Notre h\u00f4tel est introuvable dans la liste de Google pour le moment.', error: 'Les prix n\u2019ont pas pu \u00eatre lus. R\u00e9essayez dans une minute.', limit: 'Les comparaisons du jour sont \u00e9puis\u00e9es. Revenez demain.', dates: 'Le d\u00e9part doit suivre l\u2019arriv\u00e9e, 30 nuits au plus.', by: 'Prix lus par Underbook' },
    de: { title: 'Preise f\u00fcr Ihren Aufenthalt vergleichen', arrive: 'Anreise', leave: 'Abreise', adults: 'Erwachsene', go: 'Preise vergleichen', busy: 'Wird gelesen\u2026', wait: 'Die Preise werden gelesen, das dauert 5 bis 20 Sekunden.',
      low: 'Unser eigener Preis ist der niedrigste. {n} Buchungsseiten verlangen gleich viel oder mehr.', low1: 'Unser eigener Preis ist der niedrigste. Die einzige Buchungsseite mit einem Preis verlangt gleich viel oder mehr.', one: '{s} verlangt {d} pro Nacht weniger als wir.', more: '{k} von {n} Buchungsseiten verlangen weniger als wir, am wenigsten {s}: {d} pro Nacht unter uns.',
      odd1: '{s} zeigt einen Preis ohne Steuern und wird deshalb nicht verglichen.', odd: '{n} weitere zeigen einen Preis ohne Steuern und werden deshalb nicht verglichen.', us: 'Unsere eigene Website', book: 'Direkt buchen', all: 'Alle {n} anzeigen', site: 'Seite', night: 'Pro Nacht',
      full: 'Pro Nacht f\u00fcr {a} Erwachsene, mit Steuern und Geb\u00fchren.', full1: 'Pro Nacht f\u00fcr 1 Erwachsenen, mit Steuern und Geb\u00fchren.', bare: 'Pro Nacht f\u00fcr {a} Erwachsene, wie von jeder Seite angezeigt: Steuern k\u00f6nnen dazukommen.', bare1: 'Pro Nacht f\u00fcr 1 Erwachsenen, wie von jeder Seite angezeigt: Steuern k\u00f6nnen dazukommen.',
      read: 'Gelesen in Googles \u00f6ffentlicher Preisliste, {w}. Zimmer und Stornobedingungen k\u00f6nnen abweichen.', noown: 'In Googles Preisliste steht f\u00fcr diesen Aufenthalt kein Preis unserer eigenen Website, der sich vergleichen l\u00e4sst.', alone: 'Nur unsere eigene Website hat f\u00fcr diesen Aufenthalt einen Preis in Googles Liste: {d} pro Nacht.',
      none: 'Keine Seite hat einen Preis f\u00fcr diesen Aufenthalt. Bitte andere Daten versuchen.', far: 'Das liegt zu weit in der Zukunft: Google hat daf\u00fcr noch keine Preise.', lost: 'Unser Hotel war in Googles Liste gerade nicht zu finden.', error: 'Die Preise konnten gerade nicht gelesen werden. Bitte in einer Minute noch einmal versuchen.', limit: 'Die Preisvergleiche f\u00fcr heute sind aufgebraucht. Bitte morgen wieder.', dates: 'Die Abreise muss nach der Anreise liegen, h\u00f6chstens 30 N\u00e4chte.', by: 'Preise gelesen von Underbook' },
    es: { title: 'Compare el precio de su estancia', arrive: 'Llegada', leave: 'Salida', adults: 'Adultos', go: 'Comparar precios', busy: 'Leyendo\u2026', wait: 'Leyendo los precios. Tarda de 5 a 20 segundos.',
      low: 'Nuestro propio precio es el m\u00e1s bajo. {n} webs de reservas piden lo mismo o m\u00e1s.', low1: 'Nuestro propio precio es el m\u00e1s bajo. La \u00fanica web de reservas con precio pide lo mismo o m\u00e1s.', one: '{s} pide {d} menos que nosotros por noche.', more: '{k} de {n} webs de reservas piden menos que nosotros. La m\u00e1s baja es {s}: {d} menos por noche.',
      odd1: '{s} muestra un precio sin impuestos, por eso no se compara.', odd: '{n} m\u00e1s muestran un precio sin impuestos, por eso no se comparan.', us: 'Nuestra web oficial', book: 'Reservar directamente', all: 'Ver las {n}', site: 'Web', night: 'Por noche',
      full: 'Por noche para {a} adultos, con impuestos y cargos.', full1: 'Por noche para 1 adulto, con impuestos y cargos.', bare: 'Por noche para {a} adultos, tal como lo muestra cada web: puede haber impuestos aparte.', bare1: 'Por noche para 1 adulto, tal como lo muestra cada web: puede haber impuestos aparte.',
      read: 'Le\u00eddo en la lista p\u00fablica de precios de Google, {w}. Las habitaciones y las condiciones de cancelaci\u00f3n pueden variar.', noown: 'La lista de precios de Google no tiene para esta estancia un precio de nuestra web oficial que se pueda comparar.', alone: 'Solo nuestra web oficial tiene un precio para esta estancia en la lista de Google: {d} por noche.',
      none: 'Ninguna web tiene precio para esta estancia. Pruebe con otras fechas.', far: 'Es demasiado pronto: Google todav\u00eda no tiene precios para esas fechas.', lost: 'Ahora mismo no encontramos nuestro hotel en la lista de Google.', error: 'No se han podido leer los precios. Int\u00e9ntelo de nuevo en un minuto.', limit: 'Las comparaciones de hoy se han agotado. Vuelva ma\u00f1ana.', dates: 'La salida debe ser posterior a la llegada, 30 noches como m\u00e1ximo.', by: 'Precios le\u00eddos por Underbook' },
    it: { title: 'Confronta il prezzo del tuo soggiorno', arrive: 'Arrivo', leave: 'Partenza', adults: 'Adulti', go: 'Confronta i prezzi', busy: 'Lettura\u2026', wait: 'Lettura dei prezzi: da 5 a 20 secondi.',
      low: 'Il nostro prezzo \u00e8 il pi\u00f9 basso. {n} siti di prenotazione chiedono lo stesso o di pi\u00f9.', low1: 'Il nostro prezzo \u00e8 il pi\u00f9 basso. L\u2019unico sito di prenotazione con un prezzo chiede lo stesso o di pi\u00f9.', one: '{s} chiede {d} a notte meno di noi.', more: '{k} siti di prenotazione su {n} chiedono meno di noi. Il pi\u00f9 basso \u00e8 {s}: {d} a notte in meno.',
      odd1: '{s} mostra un prezzo senza tasse, quindi non viene confrontato.', odd: 'Altri {n} mostrano un prezzo senza tasse, quindi non vengono confrontati.', us: 'Il nostro sito ufficiale', book: 'Prenota direttamente', all: 'Mostra tutti ({n})', site: 'Sito', night: 'A notte',
      full: 'A notte per {a} adulti, tasse e costi inclusi.', full1: 'A notte per 1 adulto, tasse e costi inclusi.', bare: 'A notte per {a} adulti, come indicato da ogni sito: possono aggiungersi tasse.', bare1: 'A notte per 1 adulto, come indicato da ogni sito: possono aggiungersi tasse.',
      read: 'Letto nell\u2019elenco pubblico dei prezzi di Google, {w}. Camere e condizioni di cancellazione possono variare.', noown: 'L\u2019elenco dei prezzi di Google non contiene per questo soggiorno un prezzo del nostro sito ufficiale che si possa confrontare.', alone: 'Solo il nostro sito ufficiale ha un prezzo per questo soggiorno nell\u2019elenco di Google: {d} a notte.',
      none: 'Nessun sito ha un prezzo per questo soggiorno. Prova altre date.', far: '\u00c8 troppo presto: Google non ha ancora prezzi per queste date.', lost: 'In questo momento il nostro hotel non si trova nell\u2019elenco di Google.', error: 'Non \u00e8 stato possibile leggere i prezzi. Riprova tra un minuto.', limit: 'I confronti di oggi sono esauriti. Torna domani.', dates: 'La partenza deve essere dopo l\u2019arrivo, al massimo 30 notti.', by: 'Prezzi letti da Underbook' },
    pt: { title: 'Compare o pre\u00e7o da sua estadia', arrive: 'Chegada', leave: 'Partida', adults: 'Adultos', go: 'Comparar pre\u00e7os', busy: 'A ler\u2026', wait: 'A ler os pre\u00e7os: 5 a 20 segundos.',
      low: 'O nosso pr\u00f3prio pre\u00e7o \u00e9 o mais baixo. {n} sites de reservas pedem o mesmo ou mais.', low1: 'O nosso pr\u00f3prio pre\u00e7o \u00e9 o mais baixo. O \u00fanico site de reservas com pre\u00e7o pede o mesmo ou mais.', one: '{s} pede menos {d} por noite do que n\u00f3s.', more: '{k} de {n} sites de reservas pedem menos do que n\u00f3s. O mais baixo \u00e9 {s}: menos {d} por noite.',
      odd1: '{s} mostra um pre\u00e7o sem impostos, por isso n\u00e3o \u00e9 comparado.', odd: 'Mais {n} mostram um pre\u00e7o sem impostos, por isso n\u00e3o s\u00e3o comparados.', us: 'O nosso site oficial', book: 'Reservar diretamente', all: 'Mostrar todos ({n})', site: 'Site', night: 'Por noite',
      full: 'Por noite para {a} adultos, com impostos e taxas.', full1: 'Por noite para 1 adulto, com impostos e taxas.', bare: 'Por noite para {a} adultos, tal como cada site mostra: podem acrescer impostos.', bare1: 'Por noite para 1 adulto, tal como cada site mostra: podem acrescer impostos.',
      read: 'Lido na lista p\u00fablica de pre\u00e7os do Google, {w}. Os quartos e as condi\u00e7\u00f5es de cancelamento podem variar.', noown: 'A lista de pre\u00e7os do Google n\u00e3o tem, para esta estadia, um pre\u00e7o do nosso site oficial que se possa comparar.', alone: 'S\u00f3 o nosso site oficial tem um pre\u00e7o para esta estadia na lista do Google: {d} por noite.',
      none: 'Nenhum site tem pre\u00e7o para esta estadia. Experimente outras datas.', far: '\u00c9 demasiado cedo: o Google ainda n\u00e3o tem pre\u00e7os para essas datas.', lost: 'Neste momento n\u00e3o encontramos o nosso hotel na lista do Google.', error: 'N\u00e3o foi poss\u00edvel ler os pre\u00e7os. Tente de novo dentro de um minuto.', limit: 'As compara\u00e7\u00f5es de hoje esgotaram-se. Volte amanh\u00e3.', dates: 'A partida tem de ser depois da chegada, 30 noites no m\u00e1ximo.', by: 'Pre\u00e7os lidos pela Underbook' },
    nl: { title: 'Vergelijk de prijs van uw verblijf', arrive: 'Aankomst', leave: 'Vertrek', adults: 'Volwassenen', go: 'Prijzen vergelijken', busy: 'Bezig\u2026', wait: 'De prijzen worden gelezen. Dat duurt 5 tot 20 seconden.',
      low: 'Onze eigen prijs is de laagste. {n} boekingssites vragen evenveel of meer.', low1: 'Onze eigen prijs is de laagste. De enige boekingssite met een prijs vraagt evenveel of meer.', one: '{s} vraagt {d} per nacht minder dan wij.', more: '{k} van {n} boekingssites vragen minder dan wij. De laagste is {s}: {d} per nacht minder.',
      odd1: '{s} toont een prijs zonder belasting en wordt daarom niet vergeleken.', odd: 'Nog {n} tonen een prijs zonder belasting en worden daarom niet vergeleken.', us: 'Onze eigen website', book: 'Direct boeken', all: 'Toon alle {n}', site: 'Site', night: 'Per nacht',
      full: 'Per nacht voor {a} volwassenen, inclusief belasting en kosten.', full1: 'Per nacht voor 1 volwassene, inclusief belasting en kosten.', bare: 'Per nacht voor {a} volwassenen, zoals elke site het toont: er kan belasting bij komen.', bare1: 'Per nacht voor 1 volwassene, zoals elke site het toont: er kan belasting bij komen.',
      read: 'Gelezen in de openbare prijslijst van Google, {w}. Kamers en annuleringsvoorwaarden kunnen verschillen.', noown: 'In de prijslijst van Google staat voor dit verblijf geen prijs van onze eigen website die te vergelijken is.', alone: 'Alleen onze eigen website heeft voor dit verblijf een prijs in de lijst van Google: {d} per nacht.',
      none: 'Geen enkele site heeft een prijs voor dit verblijf. Probeer andere data.', far: 'Dat is te ver vooruit: Google heeft er nog geen prijzen voor.', lost: 'Ons hotel is op dit moment niet te vinden in de lijst van Google.', error: 'De prijzen konden niet worden gelezen. Probeer het over een minuut opnieuw.', limit: 'De prijsvergelijkingen van vandaag zijn op. Kom morgen terug.', dates: 'Vertrek moet na aankomst zijn, hooguit 30 nachten.', by: 'Prijzen gelezen door Underbook' }
  };
  var LANG = get('l', 5).slice(0, 2).toLowerCase(); if (!WORDS.hasOwnProperty(LANG)) LANG = 'en';
  function say(k, v) { return WORDS[LANG][k].replace(/\{(\w)\}/g, function (m, c) { return v && v[c] != null ? v[c] : m; }); }   // what goes in is escaped by the caller

  // ---- counting ----
  // One anonymous line in the store the page views go to: what happened and the first letters of the hotel website's address, so a hotel that uses the
  // box can be seen. Never the guest, never the stay, not from a browser that says it is automated, not from our own tests. Views: one in ten.
  var HOST = (function () { try { return new URL(document.referrer).hostname.replace(/^www\./, ''); } catch (x) { return ''; } })();
  function tell(what) {
    try {
      if (TEST || navigator.webdriver || /bot|crawl|spider|headless|preview|scan|monitor|python|curl|wget|inspectiontool/i.test(navigator.userAgent || '')) return;
      fetch('https://firestore.googleapis.com/v1/projects/underbook-prod/databases/(default)/documents/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
        body: JSON.stringify({ fields: { type: { stringValue: 'install_click' }, source: { stringValue: 'hotel:box:' + (MAKER ? 'try-' : '') + what }, offer: { stringValue: (MAKER ? 'maker' : HOST || 'none').slice(0, 19) }, createdAt: { timestampValue: new Date().toISOString() } } }) }).catch(function () {});
    } catch (x) { /* ignore */ }
  }

  // ---- the frame ----
  function post(m) { if (FRAMED) { m.ub = 'box'; try { window.parent.postMessage(m, '*'); } catch (x) { /* ignore */ } } }
  var root = $('box'), sent = 0;
  function tall() { var h = Math.ceil(root.getBoundingClientRect().height) + 4; if (h !== sent) { sent = h; post({ h: h }); } }
  if (window.ResizeObserver) new ResizeObserver(tall).observe(root);

  // ---- the hotel's own booking page ----
  // The address the hotel typed, with the guest's stay where it wrote {in}, {out}, {adults} or {nights}. Only http(s), and only inside a frame: opened
  // by itself the box offers no button, so nobody can pass a link on under our name.
  function bookAt(s) {
    var b = Q.get('b') || ''; if (!FRAMED || !b || b.length > 600) return null;
    b = b.replace(/\{in\}/g, s ? s.i : '').replace(/\{out\}/g, s ? s.o : '').replace(/\{adults\}/g, s ? s.a : '').replace(/\{nights\}/g, s ? nightsOf(s.i, s.o) : '');
    try { var u = new URL(b); return (u.protocol === 'https:' || u.protocol === 'http:') && !u.username && !u.password && /\./.test(u.hostname) ? u : null; } catch (x) { return null; }
  }
  function bookLine(s) {
    var u = bookAt(s); if (!u) return '';
    return '<p class="d"><a class="b" id="book" href="' + esc(u.href) + '" target="_blank" rel="noopener">' + say('book') + '</a> <span>' + esc(u.hostname.replace(/^www\./, '')) + '</span></p>';
  }

  // ---- the right house ----
  // The maker keeps two marks of the house its owner confirmed: the numbers in the address Google has for it and the host behind Google's Website button.
  // The host alone is not enough: every house of a chain has the same one, so then the name has to be the same too. A box made by hand has no marks:
  // the name again. Any other house is no answer: a wrong hotel's prices are worse than none.
  function numbers(t) { return (String(t || '').match(/\d+/g) || []).join('-').slice(0, 60); }
  function hostOf(t) { return String(t || '').toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/[\/?#].*$/, '').slice(0, 80); }
  function right(f) {
    if (!f) return false;
    var same = norm(f.name) === norm(NAME);
    if (MARK || SITE) return (!!MARK && numbers(f.address) === MARK) || (!!SITE && hostOf(f.site) === SITE && same);
    return MAKER || same;
  }

  // ---- asking and reading ----
  async function look(s) {
    var p = new URLSearchParams({ hotel: HOTEL, checkIn: s.i, checkOut: s.o, adults: String(s.a), currency: CUR[gl] || 'USD', gl: gl, web: '1', rm: '2', oc: '1', nr: '1', sn: '1', ow: '1', fh: '1', src: 'box' });
    if (TEST) p.set('dev', '1');
    var c = HOTEL.lastIndexOf(','), head = c > 0 ? HOTEL.slice(0, c).trim() : HOTEL, town = c > 0 ? HOTEL.slice(c + 1).trim() : '';
    var got = await ask(p), a = got.a || {};
    if (/^[^\d@\/]{2,40}$/.test(town) && (got.status >= 500 || got.status === 0 || (a.none && a.reason === 'not_found' && (a.suggestions || []).some(function (n) { return norm(n) === norm(head); })))) { p.set('hotel', head); p.set('loc', town); got = await ask(p); }
    var x = read(got, HOTEL, s); a = got.a || {};
    // Every site with a price once. Like with like: taxes in on both sides, or on neither; the others are named as not compared.
    var L = x.own ? sitesDedup((a.sources || []).concat(a.more || [], a.noTaxes || [])).filter(function (r) { return !r.country && price(r) != null && r.source !== x.own.s; }).map(function (r) { return { s: r.source, p: price(r), t: r.allIn != null }; }) : [];
    x.list = L.filter(function (r) { return r.t === x.own.t; }).sort(function (m, n) { return m.p - n.p; });
    x.rest = L.filter(function (r) { return r.t !== x.own.t && (x.own.t ? r.p < x.own.p : true); });
    x.less = x.list.filter(function (r) { return Math.round(r.p) < Math.round(x.own.p); });
    x.at = a.checkedAt || '';
    return x;
  }

  // ---- showing ----
  function when(t) {
    var d = t && !isNaN(Date.parse(t)) ? new Date(t) : new Date();
    try { return new Intl.DateTimeFormat(LANG === 'en' ? (/^en(-|$)/i.test(navigator.language || '') ? navigator.language : 'en-US') : LANG, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d); } catch (x) { return d.toISOString().slice(0, 16).replace('T', ' '); }
  }
  function table(x) {
    var rows = x.less.map(function (r) { return [r.s, r.p]; }).concat([[null, x.own.p]], x.list.slice(x.less.length).map(function (r) { return [r.s, r.p]; }));
    // SHORT: three rows in all, the hotel's own always among them, so that the button "Book direct" under the list stays inside the frame.
    var mine = x.less.length, first = SHORT ? (rows.length > 4 ? (mine > 2 ? 2 : 3) : rows.length) : rows.length > 6 ? 5 : rows.length, h = '';
    rows.forEach(function (r, i) {
      var hide = i >= first && i !== mine;
      h += '<tr class="' + (i === mine ? 'us' : '') + '"' + (hide ? ' hidden' : '') + '><th scope="row">' + (r[0] == null ? say('us') : esc(r[0])) + '</th><td>' + esc(fmt(r[1], x.cur)) + '</td></tr>';
    });
    return '<table><thead><tr><th scope="col">' + say('site') + '</th><th scope="col">' + say('night') + '</th></tr></thead><tbody>' + h + '</tbody></table>' + (rows.length > first ? '<p><button type="button" id="all">' + say('all', { n: rows.length }) + '</button></p>' : '');
  }
  function show(x, s) {
    var k = x.k, h = '', tag = k, f = x.found || null;
    if ((k === 'in' || k === 'out' || k === 'few') && !right(f)) k = 'which';
    if (k === 'in' && x.own && (x.list.length || x.rest.length)) {
      var n = x.list.length, low = x.less[0], v = low ? { k: x.less.length, n: n, s: esc(low.s), d: esc(fmt(Math.round(x.own.p) - Math.round(low.p), x.cur)) } : { n: n };
      tag = !n ? 'noown' : low ? 'lower' : 'low';
      if (n) h = head(low ? say(x.less.length === 1 ? 'one' : 'more', v) : say(n === 1 ? 'low1' : 'low', v)) + (low && MATCH ? '<p class="m">' + esc(MATCH) + '</p>' : '') + table(x)
        + (x.rest.length ? '<p class="s">' + (x.rest.length === 1 ? say('odd1', { s: esc(x.rest[0].s) }) : say('odd', { n: x.rest.length })) + '</p>' : '') + bookLine(s)
        + '<p class="s">' + say((x.bare || !x.own.t ? 'bare' : 'full') + (s.a === 1 ? '1' : ''), { a: s.a }) + ' ' + say('read', { w: esc(when(x.at)) }) + '</p>';
      else h = head(say('noown')) + bookLine(s);
    } else if (k === 'in' && x.own) { tag = 'alone'; h = head(say('alone', { d: esc(fmt(x.own.p, x.cur)) })) + bookLine(s) + '<p class="s">' + say((x.bare || !x.own.t ? 'bare' : 'full') + (s.a === 1 ? '1' : ''), { a: s.a }) + ' ' + say('read', { w: esc(when(x.at)) }) + '</p>'; }
    // Listed without a price that can be compared (`uneven`, for the hotel's owner alone) or not listed at all: one sentence that is true of both.
    else if (k === 'in' || k === 'out' || k === 'few') { tag = k === 'in' ? 'uneven' : 'noown'; h = head(say('noown')) + bookLine(s); }
    else { tag = k === 'which' ? 'lost' : k; h = head(say(tag)) + bookLine(s); }
    out.innerHTML = h; out.hidden = false; by(s);
    if ($('all')) $('all').addEventListener('click', function () { var R = out.querySelectorAll('tr[hidden]'), t = R[0].querySelector('th'); [].forEach.call(R, function (r) { r.hidden = false; }); this.parentNode.remove(); t.tabIndex = -1; t.focus({ preventScroll: true }); tell('all'); });
    if ($('book')) $('book').addEventListener('click', function () { tell('book'); });
    tell(tag);
    // For the maker page alone: which house it is and what the guest saw. Everything in it stands in the box or on Google.
    if (MAKER) post({ r: { k: tag, name: f ? f.name : '', address: f ? f.address || '' : '', site: f ? hostOf(f.site) : '', z: f ? numbers(f.address) : '', n: x.list ? x.list.length : 0, less: x.less ? x.less.length : 0, sugg: x.sugg || [] } });
  }
  function head(t) { return '<p class="h" id="head" tabindex="-1">' + t + '</p>'; }
  // The small line opens our checker with the same stay, in plain addresses that pay nobody: whoever doubts the list can press through it.
  function by(s) {
    var u = 'https://underbook.co/hotel-price-checker?hotel=' + encodeURIComponent(HOTEL) + (s ? '&in=' + s.i + '&out=' + s.o + '&adults=' + s.a : '') + '&src=hotel&via=ext';
    $('by').href = u;
  }

  // ---- running ----
  var form = $('stay'), i1 = $('in'), o1 = $('out-day'), n1 = $('adults'), go = $('go'), out = $('out'), said = $('said'), busy = false;
  function plus(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); }
  function speak(t) { said.textContent = ''; setTimeout(function () { said.textContent = t; }, 120); }
  async function run() {
    var s = { i: i1.value, o: o1.value, a: +n1.value || 2 }, n = s.i && s.o ? nightsOf(s.i, s.o) : 0, x = null;
    if (busy) return;
    if (!(n >= 1 && n <= 30) || s.i < ymd(today)) { out.innerHTML = head(say('dates')); out.hidden = false; speak(say('dates')); return; }
    busy = true; go.disabled = true; go.textContent = say('busy'); out.hidden = false; out.innerHTML = '<p class="s">' + say('wait') + '</p>'; tell('go');
    try { x = await look(s); } catch (e) { x = { k: 'error', list: [], rest: [], less: [] }; }
    busy = false; go.disabled = false; go.textContent = say('go');
    show(x, s);
    var H = $('head'); if (H) { speak(H.textContent); H.focus({ preventScroll: true }); }
  }

  // ---- the color of the button ----
  // Six letters of a color the hotel picked; the words on it are black or white, whichever reads better.
  (function () {
    var c = get('c', 6); if (!/^[0-9a-f]{6}$/i.test(c)) return;
    var L = [0, 2, 4].map(function (k) { var v = parseInt(c.slice(k, k + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }), y = 0.2126 * L[0] + 0.7152 * L[1] + 0.0722 * L[2];
    document.documentElement.style.setProperty('--c', '#' + c); document.documentElement.style.setProperty('--t', (y + 0.05) / 0.05 > 1.05 / (y + 0.05) ? '#000' : '#fff');
    if (y > 0.75) document.documentElement.style.setProperty('--e', '#78716c');   // a pale button needs an edge
  })();

  document.documentElement.lang = LANG;
  [['title', 'title'], ['l-in', 'arrive'], ['l-out', 'leave'], ['l-adults', 'adults'], ['go', 'go'], ['by', 'by']].forEach(function (p) { $(p[0]).textContent = say(p[1]); });
  if (!HOTEL || !FRAMED) $('note').hidden = false;
  if (HOTEL) {
    // The first Friday at least two weeks ahead, two nights: a stay to start from. A guest's own dates replace it.
    var t0 = plus(today, 14), f0 = plus(t0, (5 - t0.getDay() + 7) % 7);
    i1.min = ymd(today); o1.min = ymd(plus(today, 1)); i1.max = o1.max = ymd(plus(today, 360)); i1.value = ymd(f0); o1.value = ymd(plus(f0, 2));
    i1.addEventListener('change', function () { if (i1.value && (!o1.value || nightsOf(i1.value, o1.value) < 1)) o1.value = ymd(plus(parseYmd(i1.value), 1)); });
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    $('by').addEventListener('click', function () { tell('by'); });
    by(null); form.hidden = false;
    if (MAKER || Math.random() < 0.1) tell('seen');
  }
  root.hidden = false; tall();
})();
