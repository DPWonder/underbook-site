// own-check-fr.js: the French box of /fr/site-officiel-google-hotels. WRITTEN BY scripts/own_site_missing_page_fr.py from
// landing/public/hotel-price-checker.html (the lifted part) and scripts/own_check_app.js: edit those, never this file.
(function () {
  var form = document.getElementById('own-check');
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  // ---- lifted from the checker ----
  var API = 'https://underbook-backend.underbook.workers.dev';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };
  var CUR = { us: 'USD', gb: 'GBP', de: 'EUR', fr: 'EUR', it: 'EUR', es: 'EUR', pt: 'EUR', nl: 'EUR', br: 'BRL', in: 'INR', ua: 'UAH', ca: 'CAD', au: 'AUD', jp: 'JPY', mx: 'MXN', pl: 'PLN', tr: 'TRY', ae: 'AED', sg: 'SGD', th: 'THB',
    il: 'ILS', cz: 'CZK', hu: 'HUF', ro: 'RON', dk: 'DKK', no: 'NOK', se: 'SEK', ch: 'CHF', my: 'MYR', kr: 'KRW', id: 'IDR', vn: 'VND', tw: 'TWD', hk: 'HKD', sa: 'SAR',
    ma: 'MAD', qa: 'QAR', nz: 'NZD', za: 'ZAR', ph: 'PHP', co: 'COP', cl: 'CLP' };
  var ymd = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  var today = new Date(), d1 = new Date(); d1.setDate(d1.getDate() + 21); var d2 = new Date(d1); d2.setDate(d2.getDate() + 2);
  var parseYmd = function (s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var nightsOf = function (a, b) { var x = parseYmd(a), y = parseYmd(b); return Math.round((Date.UTC(y.getFullYear(), y.getMonth(), y.getDate()) - Date.UTC(x.getFullYear(), x.getMonth(), x.getDate())) / 864e5); };
  var refCat = (function () {
    var h = ''; try { h = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : ''; } catch (x) { h = ''; }
    if (!h) return 'direct';
    if (/(^|\.)underbook\.co$/.test(h)) return 'ours';
    if (/(^|\.)(google|bing|duckduckgo|yahoo|ecosia|yandex|baidu|brave|startpage|qwant|naver)\./.test(h)) return 'search';
    if (/(^|\.)(facebook|instagram|twitter|x|t|reddit|linkedin|pinterest|tiktok|youtube|threads|bsky)\./.test(h) || /(^|\.)t\.co$/.test(h)) return 'social';
    return 'other';
  })();
  var LANDS = ['outreach', 'ai', 'youtube', 'store', 'search', 'direct', 'other'];
  function ubLandOf(search, referrer, host) {
    var q = null, src = '', med = '', h = '';
    try { q = new URLSearchParams(search || ''); src = (q.get('utm_source') || '').trim().toLowerCase(); med = (q.get('utm_medium') || '').trim().toLowerCase(); } catch (e) { q = null; }
    try { h = referrer ? new URL(referrer).hostname.toLowerCase() : ''; } catch (e) { h = '-'; }
    var AI = /^(chatgpt(\.com)?|chat\.openai\.com|com\.openai\.chatgpt|perplexity|(www\.)?perplexity\.ai|ai\.perplexity\.app\.android|claude(\.ai)?|com\.anthropic\.claude|copilot|(www\.)?copilot\.com|copilot\.microsoft\.com|edgeservices\.bing\.com|m365\.cloud\.microsoft|com\.microsoft\.copilot|gemini|gemini\.google\.com|bard\.google\.com|com\.google\.android\.apps\.bard|you\.com|phind|(www\.)?phind\.com|(www\.)?meta\.ai|deepseek|chat\.deepseek\.com|grok(\.com)?|mistral|chat\.mistral\.ai)$/;
    var YT = /^(youtube|(www\.|m\.)?youtube\.com|youtu\.be|com\.google\.android\.youtube)$/;
    var STORE = /^(chromewebstore\.google\.com|chrome\.google\.com|addons\.mozilla\.org|microsoftedge\.microsoft\.com|apps\.apple\.com)$/;
    var SEARCH = /^(google|bing|duckduckgo|yahoo|ecosia|yandex|baidu|brave|startpage|qwant|naver)$|(^|\.)(google|bing|duckduckgo|yahoo|ecosia|yandex|baidu|brave|startpage|qwant|naver)\.|^com\.google\.android\.googlequicksearchbox$/;
    if (src === 'underbook.co') src = ''; // our own tags (the send-to-self link) say nothing about how the visit began
    if ((q && q.get('o')) || src === 'outreach' || med === 'email') return 'outreach'; // ?o=<code>: our outreach emails
    if (src) return AI.test(src) ? 'ai' : YT.test(src) ? 'youtube' : STORE.test(src) ? 'store' : SEARCH.test(src) || med === 'cpc' ? 'search' : 'other';
    if (q && q.get('src') === 'welcome') return 'store';
    if (!h) return 'direct';
    if (h === String(host || '').toLowerCase() || /(^|\.)underbook\.co$/.test(h)) return ''; // a later page of the visit
    return AI.test(h) ? 'ai' : YT.test(h) ? 'youtube' : STORE.test(h) ? 'store' : SEARCH.test(h) ? 'search' : 'other';
  }
  function landNow() {
    var v = '';
    try { v = sessionStorage.getItem('ub_ls') || ''; } catch (x) { v = ''; }
    return LANDS.indexOf(v) >= 0 ? v : (ubLandOf(location.search, document.referrer, location.hostname) || 'other');
  }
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
  // ---- this page's own: whose list, prices and days ----
  // A guest in France, unless the browser's French is Swiss or Canadian: an owner who reads this page with an English browser still wants the list for France.
  var gl = (function () {
    var L = []; try { L = Array.prototype.slice.call(navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]); } catch (x) { L = []; }
    for (var i = 0; i < L.length; i++) { var m = /^fr(?:-(ch|ca))?(?:-|$)/i.exec(L[i] || ''); if (m) return (m[1] || 'fr').toLowerCase(); }
    return 'fr';
  })();
  var fmt = function (n, cur) { try { return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n); } catch (e) { return Math.round(n) + '\u00a0' + cur; } };
  var dayFmt = function (s) {
    var d = parseYmd(s);
    try { return new Intl.DateTimeFormat('fr-FR', { weekday: 'long', month: 'long', day: 'numeric', year: d.getFullYear() === today.getFullYear() ? undefined : 'numeric' }).format(d).replace(/(^|\D)1 (?=\D)/, function (_, a) { return a + '1er '; }); } catch (e) { return s; }
  };
  var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  // "3:00 PM" as France writes it
  var heure = function (t) { var m = /^(\d{1,2}):(\d\d) ([AP])M$/.exec(t || ''); return m ? (+m[1] % 12 + (m[3] === 'P' ? 12 : 0)) + '\u00a0h' + (m[2] === '00' ? '' : '\u00a0' + m[2]) : ''; };
  // ---- scripts/own_check_app.js, in French ----
  var field = $('oc-hotel'), btn = $('oc-go'), month = $('oc-month'), out = $('oc-out'), said = $('oc-said'), busy = false, LABEL = btn.textContent;
  var TEST = /[?&]ubask=test\b/.test(location.search) || (function () { try { if (/[?&]utm_source=fleet-check\b/.test(location.search)) sessionStorage.setItem('ub_ours', '1'); return sessionStorage.getItem('ub_ours') === '1'; } catch (x) { return false; } })();
  var MANUAL = 'Vous pouvez aussi <a href="#check-yours" class="underline">vérifier vous-même sur Google, en une minute</a>.';

  function plus(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); }
  function first(d, weekday) { return plus(d, (weekday - d.getDay() + 7) % 7); }
  function stays() {
    var m = /^(\d{4})-(\d\d)$/.exec(month.value), t = new Date();
    var w = m ? first(new Date(+m[1], +m[2] - 1, 8, 12), 3) : first(plus(t, 20), 3), f = m ? first(new Date(+m[1], +m[2] - 1, 15, 12), 5) : first(plus(t, 37), 5);
    return [{ i: ymd(w), o: ymd(plus(w, 1)) }, { i: ymd(f), o: ymd(plus(f, 2)) }];
  }
  (function () {   // the next ten months: Google's list ends about 330 days ahead. This month too while both its stays lie ahead: a letter names January, and its reader may open it in January
    var t = new Date(), dl = 'fr-FR';
    for (var k = first(new Date(t.getFullYear(), t.getMonth(), 8, 12), 3) > plus(t, 0) ? 0 : 1; k <= 10; k++) {
      var d = new Date(t.getFullYear(), t.getMonth() + k, 1, 12), o = document.createElement('option');
      o.value = ymd(d).slice(0, 7); o.textContent = new Intl.DateTimeFormat(dl, { month: 'long', year: 'numeric' }).format(d);
      month.appendChild(o);
    }
  })();

  function tell(what) {
    try {
      if (TEST || navigator.webdriver || /bot|crawl|spider|headless|preview|scan|monitor|python|curl|wget|inspectiontool/i.test(navigator.userAgent || '')) return;
      var from = ''; try { from = sessionStorage.getItem('ub_o') || ''; } catch (x) { from = ''; }
      fetch('https://firestore.googleapis.com/v1/projects/underbook-prod/databases/(default)/documents/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
        body: JSON.stringify({ fields: { type: { stringValue: 'install_click' }, source: { stringValue: 'hotel:own:fr-' + what }, offer: { stringValue: (from || 'none').slice(0, 19) }, createdAt: { timestampValue: new Date().toISOString() } } }) }).catch(function () {});
    } catch (x) { /* ignore */ }
  }

  async function ask(p) {   // 75 seconds, then the answer counts as not come
    var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 75000), a = null;
    try { var r = await fetch(API + '/compare?' + p.toString(), ctl ? { signal: ctl.signal } : {}); try { a = await r.json(); } catch (x) { a = null; } return { status: r.status, a: a }; }
    catch (x) { return { status: 0, a: null }; } finally { clearTimeout(t); }
  }
  async function look(h, s, apart) {
    var p = new URLSearchParams({ hotel: h, checkIn: s.i, checkOut: s.o, adults: '2', currency: CUR[gl] || 'USD', gl: gl, web: '1', rm: '2', oc: '1', nr: '1', sn: '1', ow: '1', fh: '1', src: 'own', ref: refCat, ls: landNow() });
    if (TEST) p.set('dev', '1');
    var c = h.lastIndexOf(','), head = c > 0 ? h.slice(0, c).trim() : h, town = c > 0 ? h.slice(c + 1).trim() : '', split = /^[^\d@\/]{2,40}$/.test(town);
    var two = function () { p.set('hotel', head); p.set('loc', town); };
    if (apart && split) two();
    var got = await ask(p), a = got.a || {};
    if (split && !p.has('loc') && (got.status >= 500 || got.status === 0 || (a.none && a.reason === 'not_found' && (a.suggestions || []).some(function (n) { return norm(n) === norm(head); })))) { two(); got = await ask(p); }
    return read(got, h, s);
  }

  var norm = function (s) { return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); };
  var price = function (r) { return r.allIn != null ? r.allIn : r.nightly; };
  function read(got, typed, s) {
    var a = got.a, x = { i: s.i, o: s.o };
    if (got.status === 429) { x.k = 'limit'; return x; }
    if (!a || a.error || got.status >= 400 || a.engine === 'makcorps' || a.engine === 'brightdata') { x.k = 'error'; return x; }
    x.found = a.found || null;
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
    x.cur = a.currency || CUR[gl] || 'USD'; x.n = sites.length ? Math.max(sites.length - (a.own === undefined ? 1 : 0), (a.sourceCount || 0) - (own || a.own === undefined ? 1 : 0)) : 0; x.bare = !!a.feesUnverified;
    x.low = x.n ? { s: sites[0].source, p: price(sites[0]), t: sites[0].allIn != null } : null;
    x.own = own && price(own) != null ? { s: own.source, p: price(own), t: own.allIn != null } : null;
    x.k = own || a.own === undefined ? 'in' : x.n >= 3 ? 'out' : 'few';
    x.below = !x.own ? [] : sites.filter(function (r) { return (r.allIn != null) === x.own.t && price(r) < x.own.p * 0.99 && Math.round(price(r)) < Math.round(x.own.p); })
      .map(function (r) { return { s: r.source, p: price(r), q: own.beforeTax != null && r.beforeTax == null }; });
    x.odd = !x.own || !x.own.t ? [] : sites.filter(function (r) { return r.allIn == null && price(r) < x.own.p * 0.99; }).map(function (r) { return { s: r.source, p: price(r) }; });
    return x;
  }

  var IN = { fr: 'en France', ch: 'en Suisse', ca: 'au Canada' }[gl];
  function land(f) {
    var l = String((f && f.address) || '').split(',').pop().trim().toLowerCase(), A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', c = '';
    if (l.length < 2) return '';
    try {
      var D = [['en', 'short'], ['en', 'long'], ['fr', 'long']].map(function (x) { return new Intl.DisplayNames([x[0]], { type: 'region', style: x[1] }); });
      for (var i = 0; i < 26 && !c; i++) for (var j = 0; j < 26 && !c; j++) { var k = A[i] + A[j]; if (D.some(function (d) { var v = d.of(k); return v && v !== k && v.toLowerCase() === l; })) c = k; }
      return c && c !== gl.toUpperCase() ? D[2].of(c) : '';
    } catch (x) { return ''; }
  }
  var EEA = /^(at|be|bg|hr|cy|cz|dk|ee|fi|fr|de|gr|hu|ie|it|lv|lt|lu|mt|nl|pl|pt|ro|sk|si|es|se|is|li|no)$/;
  function whose(f) {
    var l = land(f);
    return ' C\'est la liste de Google pour un client ' + IN + '.' + (EEA.test(gl) ? ' Elle se trouve sur Google Hotels et sur Google Maps, et non plus dans la recherche Google classique.' : '') + (l ? ' Un client d\'un autre pays (' + esc(l) + ') peut voir une autre liste.' : '');
  }
  var LISTS = { out: 'Absent de la liste', in: 'Dans la liste', few: 'Trop peu de prix', none: 'Aucun prix', far: 'Date trop lointaine', error: 'Pas de réponse' };
  function money(x, r) { return fmt(r.p, x.cur); }
  function day(s) { return esc(dayFmt(s.i)) + ', ' + nightsOf(s.i, s.o) + (nightsOf(s.i, s.o) === 1 ? ' nuit' : ' nuits'); }
  function sitesWord(x) { return x.n + (x.n === 1 ? ' site de réservation affiche un prix\u00a0: ' : ' sites de réservation affichent un prix, le plus bas à ') + money(x, x.low) + ' la nuit (' + esc(x.low.s) + ').'; }
  function rowWords(x) {
    if (x.k === 'out') return sitesWord(x);
    if (x.k === 'few') return x.n ? sitesWord(x) + ' C\'est trop peu pour en dire plus.' : 'Nous n\'avons pu lire aucun prix de site de réservation.';
    if (x.k === 'none') return 'Google connaît l\'hôtel, mais aucun site n\'a de prix pour ce séjour, le vôtre non plus.';
    if (x.k === 'far') return 'Google n\'a pas encore de prix pour ce séjour. Les premiers devraient arriver vers le ' + esc(dayFmt(x.opens)) + '.';
    if (x.k === 'error') return 'Nous n\'arrivons pas à lire la liste de Google pour ce séjour en ce moment.';
    if (!x.own) return 'Votre prix y figure sous une autre forme que les autres\u00a0: nous ne le comparons pas. ' + (x.low ? sitesWord(x) : '');
    if (!x.low) return 'Votre prix\u00a0: ' + money(x, x.own) + ' la nuit. Aucun site de réservation n\'en affiche.';
    if (x.below.length) return 'Votre prix\u00a0: ' + money(x, x.own) + ' la nuit. ' + (x.n === 1 ? 'Le seul site de réservation de la liste affiche moins que vous\u00a0:' : x.below.length === x.n ? 'Les ' + x.n + ' sites de réservation affichent tous moins que vous\u00a0:' : 'Sur ' + x.n + ' sites de réservation, ' + x.below.length + (x.below.length === 1 ? ' affiche' : ' affichent') + ' moins que vous\u00a0:');
    var d = Math.round(x.own.p) - Math.round(x.low.p);
    return 'Votre prix\u00a0: ' + money(x, x.own) + ' la nuit. ' + (x.own.t !== x.low.t ? 'Le prix le plus bas des sites de réservation\u00a0: ' + money(x, x.low) + ' (' + esc(x.low.s) + '). L\'un des deux est hors taxes.'
      : d > 0 ? 'Le prix le plus bas des sites de réservation est à peu près le même\u00a0: ' + esc(x.low.s) + ', ' + money(x, x.low) + '.' : d < 0 ? 'Le prix le plus bas des sites de réservation est ' + fmt(-d, x.cur) + ' au-dessus du vôtre\u00a0: ' + esc(x.low.s) + ', ' + money(x, x.low) + '.' : 'Le prix le plus bas des sites de réservation est le même\u00a0: ' + esc(x.low.s) + '.');
  }
  function belowRow(x, b) {
    var d = Math.round(x.own.p) - Math.round(b.p);
    return '<tr><th scope="row">' + esc(b.s) + (b.q ? ' <span class="oc-q">taxes peut-être non comprises</span>' : '') + '</th><td>' + money(x, b) + '</td><td>' + fmt(d, x.cur) + ' (' + Math.max(1, Math.round(d / x.own.p * 100)) + '\u00a0%)</td></tr>';
  }
  function belowList(x) {
    var L = x.below || []; if (!L.length) return '';
    var k = L.length > 5 ? 3 : L.length, rows = L.map(function (b) { return belowRow(x, b); });
    return '<table class="oc-below"><thead><tr><th scope="col">Site de réservation</th><th scope="col">Par nuit</th><th scope="col">Écart</th></tr></thead><tbody>' + rows.slice(0, k).join('') + '</tbody>'
      + (k < L.length ? '<tbody class="oc-rest" hidden>' + rows.slice(k).join('') + '</tbody>' : '') + '</table>' + (k < L.length ? '<p><button type="button" class="oc-more">Afficher les ' + L.length + '</button></p>' : '');
  }
  function oddLine(x) {
    var L = x.odd || []; if (!L.length) return '';
    return '<p>' + (L.length === 1 ? esc(L[0].s) + ' affiche ' + money(x, L[0]) + ' hors taxes\u00a0: nous ne le comparons pas.' : L.length + ' autres sites affichent un prix plus bas, mais hors taxes\u00a0: nous ne les comparons pas.') + '</p>';
  }
  function headline(R) {
    var has = function (k) { return R.filter(function (x) { return x.k === k; }).length; }, o = has('out'), n = has('in');
    var u = R.filter(function (x) { return (x.below || []).length; }).length, c = R.filter(function (x) { return x.k === 'in' && x.own && x.low && x.own.t === x.low.t && !x.odd.length; }).length;   // stays with sites below, stays that can be compared
    if (o === 2) return ['out', 'Votre site est absent de la liste des prix de Google Hotels pour les deux séjours.'];
    if (o && n) return ['one', 'Votre site est dans la liste des prix de Google Hotels pour un séjour, mais pas pour l\'autre.'];
    if (o) return ['out', 'Votre site est absent de la liste des prix de Google Hotels pour le seul séjour que nous avons pu vérifier.'];
    if (n === 2) return ['in', 'Votre site est dans la liste des prix de Google Hotels pour les deux séjours' + (u === 2 ? ', mais des sites de réservation affichent moins que vous pour les deux.' : u ? ', mais des sites de réservation affichent moins que vous pour l\'un des deux.' : c === 2 ? ', et aucun site de réservation ne descend à plus de 1\u00a0% sous votre prix.' : '.')];
    if (n) return ['in', 'Votre site est dans la liste des prix de Google Hotels pour le seul séjour que nous avons pu vérifier' + (u ? ', mais des sites de réservation affichent moins que vous.' : c ? ', et aucun site de réservation ne descend à plus de 1\u00a0% sous votre prix.' : '.')];
    if (has('few')) return ['few', 'Trop peu de sites de réservation affichent un prix pour en dire plus.'];
    if (has('error') === 2) return ['error', 'Nous n\'arrivons pas à lire la liste de Google en ce moment.'];
    return ['none', 'Personne n\'affiche de prix pour votre hôtel à ces dates, pas même les sites de réservation.'];
  }
  function request(name, R) {
    var gone = R.filter(function (x) { return x.k === 'out'; }), there = R.filter(function (x) { return x.k === 'in'; }), long = function (x) { return cap(dayFmt(x.i)) + ' (' + nightsOf(x.i, x.o) + (nightsOf(x.i, x.o) === 1 ? ' nuit' : ' nuits') + ')'; };
    return ['Bonjour,', '', 'Notre hôtel prend ses réservations en ligne avec votre système\u00a0: ' + name + '. Sur Google Hotels, les sites de réservation affichent nos prix, mais notre propre site ' + (there.length ? 'y figure pour un séjour et pas pour un autre. Nous souhaitons qu\'il y apparaisse à toutes les dates ouvertes à la vente' : 'n\'y figure pas. Nous souhaitons qu\'il y apparaisse') + ' grâce à un lien de réservation gratuit (https://support.google.com/hotelprices/answer/10472393?hl=fr).', '',
      'Pourriez-vous répondre à ces quatre questions\u00a0?', '1. Notre hôtel est-il connecté à Google pour les liens de réservation gratuits, et est-ce activé\u00a0?', '2. Envoyez-vous à Google nos prix pour toutes les dates et toutes les durées de séjour, week-ends et séjours de deux nuits compris\u00a0?',
      '3. Quelle page le lien ouvre-t-il\u00a0? Il devrait mener à notre page de réservation, avec les dates du client déjà renseignées.', '4. Combien cela nous coûterait-il\u00a0: mise en service, forfait mensuel, commission\u00a0? Faut-il une campagne Google Hotel Ads\u00a0? À quelle date le lien sera-t-il en ligne\u00a0?', '',
      'Ce que la liste de Google montrait le ' + dayFmt(ymd(new Date())) + ' à un client ' + IN + ', pour 2 adultes\u00a0:'].concat(gone.map(function (x) { return long(x) + '\u00a0: ' + x.n + ' sites de réservation affichaient un prix, notre propre site n\'y était pas.'; }),
      there.map(function (x) { return long(x) + '\u00a0: notre propre site y était.'; }), ['', 'Si vous n\'êtes pas connectés à Google, pouvez-vous nous indiquer avec lequel de ses partenaires vous travaillez\u00a0?', '', 'Bien cordialement,', '']).join('\n');
  }
  function ts(a, b, cur) {
    function v(n) { return n > 127 ? [n & 127 | 128].concat(v(n >> 7)) : [n]; }
    function f(k, x) { return Array.isArray(x) ? v(k << 3 | 2).concat(v(x.length), x) : v(k << 3).concat(v(x)); }
    function d(s) { var p = s.split('-'); return f(1, +p[0]).concat(f(2, +p[1]), f(3, +p[2])); }
    var stay = f(2, f(1, d(a)).concat(f(2, d(b)), f(3, nightsOf(a, b)))).concat(f(6, f(2, 0))), one = f(1, f(1, 3)), money = cur.split('').map(function (c) { return c.charCodeAt(0); });
    var all = f(1, 1).concat(f(2, one.concat(one, f(2, 0))), f(3, f(1, f(3, [])).concat(f(2, stay))), f(5, f(1, f(7, money))));
    return btoa(String.fromCharCode.apply(null, all)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function onGoogle(f, x) {
    var when = 'ts=' + ts(x.i, x.o, x.cur || CUR[gl] || 'USD') + '&hl=fr&gl=' + gl;
    return 'https://www.google.com/travel/' + (f.id ? 'hotels/entity/' + encodeURIComponent(f.id) + '/prices?' + when : 'search?q=' + encodeURIComponent(f.name + (f.address ? ', ' + f.address : '')) + '&' + when);
  }
  function brief(s) { return esc(dayFmt(s.i).replace(/^\S+ /, '').replace(/,? 20\d\d$/, '')); }   // "Jan 13", "13 Jan"
  function hotelLine(R, typed) {
    var F = R.map(function (x) { return x.found; }).filter(Boolean), f = F[0];
    if (!f) return 'Hôtel recherché\u00a0: <strong class="text-ink">' + esc(typed) + '</strong>.';
    return 'Hôtel vérifié\u00a0: <strong class="text-ink">' + esc(f.name) + '</strong>' + (f.address ? ', ' + esc(f.address) : '') + (f.site ? ' (' + esc(f.site) + ')' : '') + '. Voir sur Google\u00a0: ' + R.map(function (x, k) { return '<a href="' + esc(onGoogle(x.found || f, x)) + '" target="_blank" rel="noopener"' + (k ? '' : ' id="oc-google"') + ' class="oc-google underline">' + brief(x) + '</a>'; }).join(' ou ') + '. Ce n\'est pas votre hôtel\u00a0? Ajoutez la ville ou la rue, puis relancez la vérification.';
  }
  var LINK = 'class="text-ink underline decoration-accent decoration-2 underline-offset-2"';
  function clock(t) { var m = /^(\d{1,2}):(\d\d) ([AP])M$/.exec(t || ''); return m ? +m[1] % 12 + (m[3] === 'P' ? 12 : 0) + m[2] / 60 : null; }
  function slip(f) { var a = f && clock(f.in), b = f && clock(f.out); return (a != null && a < 10) || (b != null && (b < 6 || b >= 16)) || (a != null && b != null && a < b); }
  function hours(f) {
    var a = !!f && clock(f.in) != null, b = !!f && clock(f.out) != null;
    if (!f || (!f.site && !a && !b)) return '';
    return '<div class="oc-stay mt-5" id="oc-hours"><p><strong class="text-ink">Ce que Google dit à vos clients</strong>' + (slip(f) ? '<span class="oc-tag oc-k-out">À vérifier</span>' : '') + '</p><p>'
      + (f.site ? 'Site\u00a0: ' + esc(f.site) + '. ' : '') + (a ? 'Arrivée à partir de ' + heure(f.in) : '') + (b ? (a ? ', départ avant ' : 'Départ avant ') + heure(f.out) : '') + (a || b ? '. ' : '') + (slip(f) ? 'Cela ressemble à une erreur.' : 'Ce n\'est pas exact\u00a0?')
      + ' La correction est gratuite et se fait sur ordinateur, dans votre fiche d\'établissement Google.' + (a || b ? ' Les horaires s\'y trouvent parmi les informations sur l\'hôtel.' : '') + '</p></div>';
  }
  function asker(words, hand) {
    return '<div id="oc-report" class="mt-4"><p class="text-slate-600 leading-relaxed">' + words + '</p><p class="flex flex-wrap gap-2 mt-3"><input type="email" id="oc-email" form="oc-none" class="oc-field" maxlength="100" autocomplete="email" placeholder="Votre adresse e-mail" aria-label="Votre adresse e-mail, pour la réponse">'
      + '<button type="button" id="oc-send" class="oc-btn">' + (hand ? 'Vérifiez pour moi' : 'Recevoir la réponse par e-mail') + '</button></p><p id="oc-small" class="text-xs text-slate-500 leading-relaxed mt-2">Gratuit. ' + (hand ? 'Nous vérifions à la main\u00a0: vous recevrez la réponse de hi@underbook.co au plus tard le jour ouvré suivant.' : 'Vous recevrez la réponse de hi@underbook.co sous deux jours ouvrés.') + ' Nous n\'utiliserons votre adresse que pour vous répondre et vous écrire à ce sujet (<a href="/privacy" hreflang="en" class="underline">confidentialité, en anglais</a>).</p>'
      + '<p id="oc-sent" class="text-sm text-slate-600 leading-relaxed mt-2" role="status" aria-live="polite" tabindex="-1" style="outline:0"></p></div>';
  }
  function wire(f, typed, hand) {
    var box = $('oc-email'), b = $('oc-send'), note = $('oc-sent'), sending = false, cut = function (s, n) { return String(s || '').replace(/[|\s]+/g, ' ').trim().slice(0, n); };
    if (!box) return;
    async function send() {
      var to = box.value.trim(), hotel = cut(f ? f.name : typed.replace(/,.*$/, ''), 80), town = cut(f && f.address ? f.address : typed.replace(/^[^,]*,?/, ''), 300), left = 254 - hotel.length - to.length;
      if (town.length > left) town = town.slice(-left).replace(/^[^,]*,\s*/, '');   // 300 letters in all; the town and the country stand at the end
      if (sending) return;
      if (!/^[^\s@|]+@[^\s@|]+\.[^\s@|]{2,}$/.test(to)) { note.textContent = 'Indiquez l\'adresse e-mail où envoyer la réponse.'; box.focus(); return; }
      sending = true; b.disabled = true; note.textContent = '';
      var text = 'Hotel name: ' + hotel + (town ? ' | Town: ' + town : '') + ' | Email for the report: ' + to, ctl = window.AbortController ? new AbortController() : null;
      if (ctl) setTimeout(function () { ctl.abort(); }, 30000);
      try {
        var r = await fetch('https://firestore.googleapis.com/v1/projects/underbook-prod/databases/(default)/documents/words', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl ? ctl.signal : undefined,
          body: JSON.stringify({ fields: { text: { stringValue: text }, page: { stringValue: (TEST ? 'test:' : '') + 'for-hotels-lookup-fr' + (hand ? '-by-hand' : '') }, lang: { stringValue: String(navigator.language || '').slice(0, 12) }, createdAt: { timestampValue: new Date().toISOString() } } }) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        box.parentNode.remove(); $('oc-small').remove();
        note.textContent = hand ? 'Merci. Nous vérifions à la main\u00a0; la réponse pour ' + hotel + ' arrive de hi@underbook.co au plus tard le jour ouvré suivant. Si vous ne la voyez pas, regardez dans le dossier des indésirables.' : 'Merci. La réponse pour ' + hotel + ' arrive de hi@underbook.co sous deux jours ouvrés. Si vous ne la voyez pas, regardez dans le dossier des indésirables. Une date vous intéresse\u00a0? Répondez-nous, nous l\'ajouterons.'; note.focus();
        tell('report');
      } catch (x) {
        sending = false; b.disabled = false;
        note.innerHTML = 'L\'envoi n\'a pas marché. Vous pouvez nous écrire à <a class="underline" href="mailto:hi@underbook.co?subject=' + esc(encodeURIComponent('Les prochains week-ends de mon hôtel sur Google Hotels')) + '&amp;body=' + esc(encodeURIComponent('Nom de l\'hôtel\u00a0: ' + hotel + '\r\nVille\u00a0: ' + town)) + '">hi@underbook.co</a>.';
      }
    }
    b.addEventListener('click', send);
    box.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); send(); } });
  }
  function mark() { return TEST ? '<p class="text-xs text-slate-500 leading-relaxed mt-4" translate="no">Essai de notre part\u00a0: personne n\'est compté, et la source de secours est coupée. Un visiteur peut avoir une réponse là où cet essai n\'en a pas.</p>' : ''; }
  function toBox(R, typed) { var x = R.filter(function (r) { return r.own && r.low; })[0]; return '/price-comparison-widget-for-hotels?hotel=' + encodeURIComponent(typed) + (x ? '&in=' + x.i + '&out=' + x.o : ''); }
  function show(R, typed) {
    var H = headline(R), kind = H[0], f = R.map(function (x) { return x.found; }).filter(Boolean)[0], name = f ? f.name + (f.address ? ', ' + f.address : '') : typed;
    var under = R.filter(function (x) { return (x.below || []).length; }).length;
    var h = '<h2 class="text-xl font-bold tracking-tight mb-2" tabindex="-1" id="oc-head">' + H[1] + '</h2><p class="text-sm text-slate-600 leading-relaxed mb-3">' + hotelLine(R, typed) + '</p>'
      + '<div' + (under === 2 ? ' class="oc-two"' : '') + '>' + R.map(function (x) { return '<div class="oc-stay"><p><strong class="text-ink">' + cap(day(x)) + '</strong><span class="oc-tag oc-k-' + x.k + '">' + LISTS[x.k] + '</span></p><p>' + rowWords(x) + '</p>' + belowList(x) + oddLine(x) + '</div>'; }).join('') + '</div>'
      + (R.some(function (x) { return x.low; }) ? '<p class="text-xs text-slate-500 leading-relaxed mt-2">Prix par nuit pour 2 adultes' + (R.some(function (x) { return x.bare; }) ? ', tels que chaque site les affiche.' : ', taxes et frais compris\u00a0; la taxe de séjour peut s\'ajouter.') + whose(f) + ' La chambre peut différer d\'un site à l\'autre.' + (under ? ' Un écart de 1\u00a0% ou moins compte comme le même prix.' : '') + '</p>' : '');
    var next = !under ? '' : '<p class="text-slate-600 leading-relaxed mt-4" id="oc-next">Vous voulez agir vous-même sur l\'un de ces prix\u00a0? Ouvrez-le d\'abord sur Google\u00a0: il n\'est comparable que si la chambre, les taxes et les conditions d\'annulation sont les mêmes que chez vous.</p>';
    var proud = kind === 'in' && R.some(function (x) { return x.own && x.low; }) && !R.some(function (x) { return (x.below || []).length || (x.odd || []).length; });
    if (slip(f)) h += hours(f);
    if (kind === 'out' || kind === 'one') {
      h += (kind === 'one' ? '<p class="text-slate-600 leading-relaxed mt-4">Un séjour minimum, une catégorie de chambres complète ou un prix non envoyé pour ces nuits peuvent l\'expliquer. Votre prestataire voit ce qu\'il en est.</p>' : '')
        + '<h3 class="font-bold mt-5 mb-2">Gratuit\u00a0: le message à envoyer au support de votre système de réservation</h3><textarea id="oc-text" readonly rows="9" aria-label="Le message pour le support de votre système de réservation" class="oc-text"></textarea>'
        + '<p class="flex flex-wrap gap-2 mt-2"><button type="button" id="oc-copy" class="oc-btn">Copier le texte</button><a id="oc-mail" class="oc-btn oc-plain">L\'ouvrir dans ma messagerie</a></p>'
        + '<p class="text-sm text-slate-600 leading-relaxed mt-3">Vous ne savez pas quel est votre système\u00a0? Cliquez sur «\u00a0Réserver\u00a0» sur votre site\u00a0: le nom du prestataire figure souvent dans l\'adresse de la page ou tout en bas. Est-il connecté à Google\u00a0? <a href="#systemes" ' + LINK + '>Voyez ce que disent les prestataires</a>. Chez elloha et Sirvoy, vous activez le lien vous-même.</p>'
        + asker(kind === 'one' ? 'Voulez-vous savoir pour lesquels des quatre prochains week-ends votre site est absent\u00a0?' : 'Voulez-vous savoir si votre site est dans la liste pour les quatre prochains week-ends\u00a0?') + next;
    } else if (kind === 'in') {
      h += asker('Voulez-vous savoir ce qu\'il en est pour les quatre prochains week-ends, et quels sites affichent moins que vous\u00a0?') + next
        + (proud ? '<p class="text-slate-600 leading-relaxed mt-4" id="oc-proud"><strong class="text-ink">Montrez-le à vos clients.</strong> <a href="' + esc(toBox(R, typed)) + '" id="oc-box" ' + LINK + '>Affichez votre prix à côté des leurs sur votre propre site</a>, gratuitement, avec une seule ligne de code (page en anglais, encadré en français).</p>' : '');
    } else if (kind === 'none' || kind === 'few') {
      h += '<p class="text-slate-600 leading-relaxed mt-4">Fermé ou complet à ces dates\u00a0? Choisissez un autre mois, puis relancez la vérification.' + (kind === 'none' ? ' Vous êtes ouvert et il vous reste des chambres\u00a0? Alors votre système n\'envoie sans doute pas vos prix à Google\u00a0: <a href="#message" ' + LINK + '>voici ce qu\'il faut demander à votre prestataire</a>.' : '') + '</p>' + asker('Voulez-vous la même vérification pour les quatre prochains week-ends\u00a0?');
    } else h += '<p class="text-slate-600 leading-relaxed mt-4">Réessayez dans une minute. ' + MANUAL + '</p>' + asker('Pas le temps de réessayer\u00a0? Laissez-nous votre adresse e-mail.', true);
    if (!slip(f)) h += hours(f);   // plain hours come last: the list is what was asked
    h += mark();
    out.innerHTML = h; out.hidden = false;
    var ta = $('oc-text');
    if (ta) {
      ta.value = request(name, R);
      $('oc-mail').href = 'mailto:?subject=' + encodeURIComponent('Google Hotels, liens de réservation gratuits (Free Booking Links) pour ' + (f ? f.name : typed)) + '&body=' + encodeURIComponent(ta.value.replace(/\n/g, '\r\n'));
      $('oc-mail').addEventListener('click', function () { tell('mail'); });
      $('oc-copy').addEventListener('click', async function () {
        var ok = false, b = this;
        try { await navigator.clipboard.writeText(ta.value); ok = true; } catch (x) { ta.focus(); ta.select(); try { ok = document.execCommand('copy'); } catch (y) { ok = false; } }
        b.textContent = ok ? 'Copié' : 'Appuyez sur Ctrl (ou \u2318) et C'; setTimeout(function () { b.textContent = 'Copier le texte'; }, 4000);
        tell('copy');
      });
    }
    wire(f, typed, kind === 'error');
    [].forEach.call(out.querySelectorAll('.oc-google'), function (g) { g.addEventListener('click', function () { tell('google'); }); });
    if ($('oc-trace')) $('oc-trace').addEventListener('click', function () { tell('trace'); });
    if ($('oc-box')) $('oc-box').addEventListener('click', function () { tell('box'); });
    [].forEach.call(out.querySelectorAll('.oc-more'), function (b) { b.addEventListener('click', function () {
      var rest = b.parentNode.previousElementSibling.querySelector('.oc-rest'), first = rest.querySelector('th');
      rest.hidden = false; b.parentNode.remove(); first.tabIndex = -1; first.style.outline = '0'; first.focus({ preventScroll: true }); tell('all');
    }); });
    fill(f);
    tell(kind); if (slip(f)) tell('hours'); if (under) tell('below');
    return H[1];
  }
  function fill(f) {
    if (!f) return;
    var part = String(f.address || '').split(',').map(function (s) { return s.trim(); }), town = part.length > 2 ? part[part.length - 2] + ', ' + part[part.length - 1].replace(/\s*\d[\d-]*$/, '') : '';
    ['for-hotels-missing', 'for-hotels-shows'].forEach(function (id) {
      var box = document.querySelector('[data-ub-ask="' + id + '"]'); if (!box) return;
      [].forEach.call(box.querySelectorAll('input'), function (el) { var l = el.getAttribute('aria-label') || ''; if (!el.value && /^hotel/i.test(l)) el.value = f.name; if (!el.value && town && /^town/i.test(l)) el.value = town; });
    });
  }
  function which(R, typed) {
    var S = []; R.forEach(function (x) { (x.sugg || []).forEach(function (s) { if (S.indexOf(s) < 0) S.push(s); }); });
    out.innerHTML = '<h2 class="text-xl font-bold tracking-tight mb-2" tabindex="-1" id="oc-head">' + (S.length ? 'Lequel est le vôtre\u00a0?' : 'Nous n\'avons pas trouvé cet hôtel sur Google.') + '</h2>'
      + (S.length ? '<p class="flex flex-wrap gap-2">' + S.slice(0, 4).map(function (s) { return '<button type="button" class="oc-btn oc-plain" data-name="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</p>' : '')
      + '<p class="text-sm text-slate-600 leading-relaxed mt-3">' + (S.length ? 'Aucun de ceux-là\u00a0? ' : '') + 'Tapez le nom tel que Google l\'affiche, puis une virgule et la ville. ' + MANUAL + '</p>' + asker('Toujours pas\u00a0? Laissez-nous votre adresse e-mail.', true) + mark();
    out.hidden = false; wire(null, typed, true);
    [].forEach.call(out.querySelectorAll('[data-name]'), function (b) { b.addEventListener('click', function () { field.value = b.getAttribute('data-name') + (/,/.test(b.getAttribute('data-name')) ? '' : typed.replace(/^[^,]*/, '')); run(true); }); });
    tell('which');
    return S.length ? 'Lequel est le vôtre\u00a0?' : 'Nous n\'avons pas trouvé cet hôtel sur Google.';
  }

  function speak(t) { said.textContent = ''; setTimeout(function () { said.textContent = t; }, 120); }
  async function run(apart) {
    var h = field.value.replace(/\s+/g, ' ').trim();
    if (busy) return;
    if (h.length < 3) { field.focus(); speak('Indiquez le nom de l\'hôtel et sa ville.'); return; }
    busy = true; btn.disabled = true; btn.textContent = 'Recherche en cours\u2026';
    var S = stays(), end = '';
    out.hidden = false;
    out.innerHTML = '<p class="text-slate-600 leading-relaxed">Nous lisons la liste des prix de Google\u00a0: ' + S.map(day).join(', et ') + '. Cela prend de 5 à 20 secondes.</p>';
    try {
      var R = await Promise.all(S.map(function (s) { return look(h, s, apart === true); }));
      if (R.some(function (x) { return x.k === 'limit'; })) {
        out.innerHTML = '<p class="text-slate-600 leading-relaxed">Les vérifications gratuites du jour sont épuisées pour votre accès internet (80 séjours). Revenez demain. ' + MANUAL + '</p>' + asker('Pas envie d\'attendre\u00a0? Laissez-nous votre adresse e-mail.', true) + mark(); wire(null, h, true); end = 'Les vérifications gratuites du jour sont épuisées.'; tell('limit');
      } else if (R.every(function (x) { return x.k === 'which' || x.k === 'error'; }) && R.some(function (x) { return x.k === 'which'; })) end = which(R, h);
      else { R.forEach(function (x) { if (x.k === 'which') x.k = 'error'; }); end = show(R, h); }
    } catch (x) {
      out.innerHTML = '<p class="text-slate-600 leading-relaxed">Nous n\'arrivons pas à lire la liste de Google en ce moment. Réessayez dans une minute. ' + MANUAL + '</p>' + asker('Pas le temps de réessayer\u00a0? Laissez-nous votre adresse e-mail.', true) + mark(); wire(null, h, true); end = 'Cela n\'a pas marché. Réessayez.';
    }
    busy = false; btn.disabled = false; btn.textContent = LABEL;
    speak(end);
    if ($('oc-head')) { try { $('oc-head').focus({ preventScroll: true }); } catch (x) { /* ignore */ } }
    var r = out.getBoundingClientRect(); if (r.top < 0 || r.top > window.innerHeight * 0.6) out.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
  try { var hq = (new URLSearchParams(location.search).get('hotel') || '').replace(/\s+/g, ' ').trim().slice(0, 120); if (hq && !field.value) field.value = hq; } catch (x) { /* ignore */ }
  try { var mq = new URLSearchParams(location.search).get('month') || ''; if ([].some.call(month.options, function (o) { return o.value === mq; })) month.value = mq; } catch (x) { /* ignore */ }   // ?month=2027-01: the letters' stays
  form.hidden = false;
  if (location.hash === '#own-check') form.scrollIntoView();   // the box was not there yet when the browser looked for it
  (function () {
    try {
      if (TEST || navigator.webdriver || /bot|crawl|spider|headless|preview|scan|monitor|python|curl|wget|inspectiontool/i.test(navigator.userAgent || '')) return;
      var page = location.pathname.replace(/^\/|\.html$|\/$/g, '').slice(0, 53), key = 'ub_hv_' + page;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
      var from = (new URLSearchParams(location.search).get('o') || sessionStorage.getItem('ub_o') || 'none').slice(0, 19);
      sessionStorage.setItem('ub_o', from);
      fetch('https://firestore.googleapis.com/v1/projects/underbook-prod/databases/(default)/documents/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
        body: JSON.stringify({ fields: { type: { stringValue: 'page_view' }, source: { stringValue: 'hotel:' + page }, offer: { stringValue: from }, createdAt: { timestampValue: new Date().toISOString() } } }) }).catch(function () {});
    } catch (x) { /* ignore */ }
  })();
})();
