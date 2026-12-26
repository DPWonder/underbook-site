// own-check.js: is a hotel's own site in Google's price list? WRITTEN BY scripts/own_site_missing_page.py from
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
  var dayFmt = function (s) {
    var d = parseYmd(s);
    var dl = /^en(-|$)/i.test(navigator.language || 'en-US') ? (navigator.language || 'en-US') : 'en-GB';
    try { return new Intl.DateTimeFormat(dl, { weekday: 'short', month: 'short', day: 'numeric', year: d.getFullYear() === today.getFullYear() ? undefined : 'numeric' }).format(d); } catch (e) { return s; }
  };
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
  // own_check_app.js: the look-up on /hotel-website-missing-from-google-hotels (X207, 2026-12-22, the owner chat; docs/EXPERIMENTS.md).
  // scripts/own_site_missing_page.py puts the price checker's own pieces in front of it and writes landing/public/own-check.js: edit this file.
  //
  // A hotel's owner types its name and town and presses the button. Nothing runs before that, also not when a link brings the name along
  // (?hotel=): mail programs open links by themselves. We ask our price service for two stays, a weeknight and a weekend, and say for each
  // whether the hotel's own site stands in Google's price list. "Not in the list" is said only when three or more booking sites had a price
  // for that stay: the rule of our own count (listed-1222/count.py), and a row that carries the hotel's own name counts as its site there too.
  var field = $('oc-hotel'), btn = $('oc-go'), month = $('oc-month'), out = $('oc-out'), said = $('oc-said'), busy = false, LABEL = btn.textContent;
  // Our own look: ?ubask=test, or a tab opened with utm_source=fleet-check, until it is closed (app.js and ask.js know the same mark). Asked with dev=1, never counted.
  var TEST = /[?&]ubask=test\b/.test(location.search) || (function () { try { if (/[?&]utm_source=fleet-check\b/.test(location.search)) sessionStorage.setItem('ub_ours', '1'); return sessionStorage.getItem('ub_ours') === '1'; } catch (x) { return false; } })();
  var MANUAL = 'You can also <a href="#check-yours" class="underline">look on Google yourself in a minute</a>.';

  // ---- the two stays ----
  // By itself: the first Wednesday at least 20 days ahead for one night and the first Friday at least 37 days ahead for two, the stays of our
  // count. In a month the owner picks (a house that is closed now): the second Wednesday and the third Friday.
  function plus(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); }
  function first(d, weekday) { return plus(d, (weekday - d.getDay() + 7) % 7); }
  function stays() {
    var m = /^(\d{4})-(\d\d)$/.exec(month.value), t = new Date();
    var w = m ? first(new Date(+m[1], +m[2] - 1, 8, 12), 3) : first(plus(t, 20), 3), f = m ? first(new Date(+m[1], +m[2] - 1, 15, 12), 5) : first(plus(t, 37), 5);
    return [{ i: ymd(w), o: ymd(plus(w, 1)) }, { i: ymd(f), o: ymd(plus(f, 2)) }];
  }
  (function () {   // the next ten months: Google's list ends about 330 days ahead. This month too while both its stays lie ahead: a letter names January, and its reader may open it in January
    var t = new Date(), dl = /^en(-|$)/i.test(navigator.language || '') ? navigator.language : 'en-US';
    for (var k = first(new Date(t.getFullYear(), t.getMonth(), 8, 12), 3) > plus(t, 0) ? 0 : 1; k <= 10; k++) {
      var d = new Date(t.getFullYear(), t.getMonth() + k, 1, 12), o = document.createElement('option');
      o.value = ymd(d).slice(0, 7); o.textContent = new Intl.DateTimeFormat(dl, { month: 'long', year: 'numeric' }).format(d);
      month.appendChild(o);
    }
  })();

  // ---- counting ----
  // One anonymous line for a finished look-up or a press here (ask.js writes the same kind for the page's visits): what happened and the letter's code.
  // Never the hotel, never from a browser that says it is automated, never from our own tests. The kinds stand in scripts/outreach_opens.py.
  function tell(what) {
    try {
      if (TEST || navigator.webdriver || /bot|crawl|spider|headless|preview|scan|monitor|python|curl|wget|inspectiontool/i.test(navigator.userAgent || '')) return;
      var from = ''; try { from = sessionStorage.getItem('ub_o') || ''; } catch (x) { from = ''; }
      fetch('https://firestore.googleapis.com/v1/projects/underbook-prod/databases/(default)/documents/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
        body: JSON.stringify({ fields: { type: { stringValue: 'install_click' }, source: { stringValue: 'hotel:own:' + what }, offer: { stringValue: (from || 'none').slice(0, 19) }, createdAt: { timestampValue: new Date().toISOString() } } }) }).catch(function () {});
    } catch (x) { /* ignore */ }
  }

  // ---- asking ----
  async function ask(p) {   // 75 seconds, then the answer counts as not come
    var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 75000), a = null;
    try { var r = await fetch(API + '/compare?' + p.toString(), ctl ? { signal: ctl.signal } : {}); try { a = await r.json(); } catch (x) { a = null; } return { status: r.status, a: a }; }
    catch (x) { return { status: 0, a: null }; } finally { clearTimeout(t); }
  }
  // The town goes apart from the name (`loc`) when the owner has picked one of the names we offered, when a search failed, and when the price server
  // offers the very name that was typed: a name of everyday words only ("City House, Beaufort") it does not find together with its town.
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

  // ---- reading one answer ----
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

  // ---- words ----
  // Google's list depends on the country its guest looks from, so every answer and the text for the booking company say whose list it is (2026-12-23: a
  // newsletter for hoteliers in France, Italy and Spain printed our count that day). The hotel's own country stands at the end of its address; a US
  // address ends with the ZIP code.
  function region(style) { try { return new Intl.DisplayNames(['en'], { type: 'region', style: style }).of(gl.toUpperCase()); } catch (x) { return gl === 'us' ? 'US' : ''; } }
  function the(n) { return (/^(US|UK|United |Netherlands|Philippines|Bahamas|Maldives|Seychelles|Dominican Republic|.* Islands$)/.test(n) ? 'the ' : '') + n; }
  var FROM = region('short');
  function land(f) {   // the hotel's country, when it is another than the guest's
    var l = String((f && f.address) || '').split(',').pop().trim();
    return /^\p{L}[\p{L}\p{M} .'\u2019-]{3,}$/u.test(l) && !/^(USA|United States( of America)?)$/i.test(gl === 'us' ? l : '') && l !== FROM && l !== region('long') ? l : '';
  }
  // Since September 8, 2026 Google's normal search in the European Economic Area names hotels without a price; Google Hotels, where our link leads, still has the
  // prices (yourdigitalweb.com/en/google-dma-hotels, read 2026-12-23). An owner there who types the hotel's name into the search finds no list and doubts us.
  var EEA = /^(at|be|bg|hr|cy|cz|dk|ee|fi|fr|de|gr|hu|ie|it|lv|lt|lu|mt|nl|pl|pt|ro|sk|si|es|se|is|li|no)$/;
  function whose(f, bare) {
    var l = land(f);
    return (FROM ? ' This is Google\u2019s list for guests in ' + the(FROM) + (gl === 'us' && !bare ? ', who see the price before taxes first, so its page can look lower.' : '.') + (EEA.test(gl) ? ' Google\u2019s normal search no longer shows hotel prices there; Google Hotels does.' : '') : '') + (FROM && l ? ' Guests in ' + esc(the(l)) + ' can see another list.' : '');
  }
  var LISTS = { out: 'Not in the list', in: 'In the list', few: 'Can\u2019t say', none: 'No prices', far: 'Too far ahead', error: 'No answer' };
  function money(x, r) { return fmt(r.p, x.cur); }
  function day(s) { return esc(dayFmt(s.i)) + ', ' + nightsOf(s.i, s.o) + (nightsOf(s.i, s.o) === 1 ? ' night' : ' nights'); }
  function sitesWord(x) { return x.n + (x.n === 1 ? ' booking site has' : ' booking sites have') + ' a price, the lowest ' + money(x, x.low) + ' a night (' + esc(x.low.s) + ').'; }
  function rowWords(x) {
    if (x.k === 'out') return sitesWord(x);
    if (x.k === 'few') return x.n ? sitesWord(x) + ' That is too few to say more.' : 'We could not read a price from a booking site.';
    if (x.k === 'none') return 'Google knows the hotel, but no site has a price for this stay, your own included.';
    if (x.k === 'far') return 'Google\u2019s list ends before this stay. Its prices begin around ' + esc(dayFmt(x.opens)) + '.';
    if (x.k === 'error') return 'We could not read Google\u2019s list for this stay just now.';
    if (!x.own) return 'Your price stands there in another form than the others, so we do not compare it. ' + (x.low ? sitesWord(x) : '');
    if (!x.low) return 'Your price: ' + money(x, x.own) + ' a night. No booking site has one.';
    if (x.below.length) return 'Your price: ' + money(x, x.own) + ' a night. ' + (x.n === 1 ? 'The one booking site asks less:' : x.below.length === x.n ? 'All ' + x.n + ' booking sites ask less:' : x.below.length + ' of ' + x.n + ' booking sites' + (x.below.length === 1 ? ' asks' : ' ask') + ' less:');
    var d = Math.round(x.own.p) - Math.round(x.low.p);
    return 'Your price: ' + money(x, x.own) + ' a night. ' + (x.own.t !== x.low.t ? 'Lowest booking site: ' + money(x, x.low) + ' (' + esc(x.low.s) + '), one of the two before taxes.'
      : d > 0 ? 'The lowest booking site asks about the same: ' + esc(x.low.s) + ', ' + money(x, x.low) + '.' : d < 0 ? 'The lowest booking site asks ' + fmt(-d, x.cur) + ' more than you: ' + esc(x.low.s) + ', ' + money(x, x.low) + '.' : 'The lowest booking site asks the same: ' + esc(x.low.s) + '.');
  }
  // "Below it" on a list of prices says the opposite to somebody who reads fast (a second reader of our letters, 2026-12-24): every sentence here says who asks less.
  // The list itself: up to five sites; of more the first three, the rest after a press. With five of ten a stay the field for the free report stood 1,400 px below
  // the headline on a phone; before the list it was 600.
  function belowRow(x, b) {
    var d = Math.round(x.own.p) - Math.round(b.p);
    return '<tr><th scope="row">' + esc(b.s) + (b.q ? ' <span class="oc-q">taxes may not be in</span>' : '') + '</th><td>' + money(x, b) + '</td><td>' + fmt(d, x.cur) + ' (' + Math.max(1, Math.round(d / x.own.p * 100)) + '%)</td></tr>';
  }
  function belowList(x) {
    var L = x.below || []; if (!L.length) return '';
    var k = L.length > 5 ? 3 : L.length, rows = L.map(function (b) { return belowRow(x, b); });
    return '<table class="oc-below"><thead><tr><th scope="col">Booking site</th><th scope="col">A night</th><th scope="col">Less than you</th></tr></thead><tbody>' + rows.slice(0, k).join('') + '</tbody>'
      + (k < L.length ? '<tbody class="oc-rest" hidden>' + rows.slice(k).join('') + '</tbody>' : '') + '</table>' + (k < L.length ? '<p><button type="button" class="oc-more">Show all ' + L.length + '</button></p>' : '');
  }
  function oddLine(x) {
    var L = x.odd || []; if (!L.length) return '';
    return '<p>' + (L.length === 1 ? esc(L[0].s) + ' shows ' + money(x, L[0]) + ' before taxes, so we do not compare it.' : L.length + ' more show a lower price before taxes, so we do not compare them.') + '</p>';
  }
  function headline(R) {
    var has = function (k) { return R.filter(function (x) { return x.k === k; }).length; }, o = has('out'), n = has('in');
    var u = R.filter(function (x) { return (x.below || []).length; }).length, c = R.filter(function (x) { return x.k === 'in' && x.own && x.low && x.own.t === x.low.t && !x.odd.length; }).length;   // stays with sites below, stays that can be compared
    if (o === 2) return ['out', 'Your own site is not in Google\u2019s price list on either stay.'];
    if (o && n) return ['one', 'Your own site is in Google\u2019s price list on one stay and not on the other.'];
    if (o) return ['out', 'Your own site is not in Google\u2019s price list on the stay we could read.'];
    if (n === 2) return ['in', 'Your own site is in Google\u2019s price list on both stays' + (u === 2 ? ', and booking sites ask less than you on both.' : u ? ', and booking sites ask less than you on one of them.' : c === 2 ? ', and no booking site undercuts you by more than 1%.' : '.')];
    if (n) return ['in', 'Your own site is in Google\u2019s price list on the stay we could read' + (u ? ', and booking sites ask less than you.' : c ? ', and no booking site undercuts you by more than 1%.' : '.')];
    if (has('few')) return ['few', 'Too few booking sites have a price to say more.'];
    if (has('error') === 2) return ['error', 'We could not read Google\u2019s list just now.'];
    return ['none', 'Nobody has a price for your hotel on these stays, the booking sites neither.'];
  }
  // What a hotel sends to the company behind its booking page: the same questions as in the request we write for the hotels we help.
  function request(name, R) {
    var gone = R.filter(function (x) { return x.k === 'out'; }), there = R.filter(function (x) { return x.k === 'in'; }), long = function (x) { return dayFmt(x.i) + ' (' + nightsOf(x.i, x.o) + (nightsOf(x.i, x.o) === 1 ? ' night' : ' nights') + ')'; };
    return ['Hello,', '', 'We take bookings through your system for ' + name + '. On Google Hotels the booking sites show our prices, and our own website ' + (there.length ? 'is among them for one stay and missing for another. We would like it there on every date we sell, as a free booking link' : 'is not among them. We would like it listed there as a free booking link') + ' (https://support.google.com/hotelprices/answer/10472393).', '',
      'Please tell us:', '1. Is our hotel connected to Google for free booking links, and is that switched on?', '2. Do you send Google our prices for every date and every length of stay, weekends and stays of two nights too?',
      '3. Which page does the link open? It should be our booking page with the guest\'s dates filled in.', '4. What does it cost us, if anything, and on which day will it be live?', '',
      'What Google\'s list showed ' + (FROM ? 'guests in ' + the(FROM) + ' ' : '') + 'on ' + dayFmt(ymd(new Date())) + ', for 2 adults:'].concat(gone.map(function (x) { return long(x) + ': ' + x.n + ' booking sites had a price, our own site was not listed.'; }),
      there.map(function (x) { return long(x) + ': our own site was listed.'; }), ['', 'If you cannot connect us, please say so, so that we can ask another company.', '', 'Thank you,', '']).join('\n');
  }
  // Google's address for one stay (2026-12-25, a walk as strangers: "with the same dates" opened Google without a date). `ts` is Google's own small binary block: two adults,
  // the two dates, the nights, the currency; read off its address bar and tried that day. With Google's id of the house (found.id) its own price list opens on that stay,
  // without it the search for its name and address.
  function ts(a, b, cur) {
    function v(n) { return n > 127 ? [n & 127 | 128].concat(v(n >> 7)) : [n]; }
    function f(k, x) { return Array.isArray(x) ? v(k << 3 | 2).concat(v(x.length), x) : v(k << 3).concat(v(x)); }
    function d(s) { var p = s.split('-'); return f(1, +p[0]).concat(f(2, +p[1]), f(3, +p[2])); }
    var stay = f(2, f(1, d(a)).concat(f(2, d(b)), f(3, nightsOf(a, b)))).concat(f(6, f(2, 0))), one = f(1, f(1, 3)), money = cur.split('').map(function (c) { return c.charCodeAt(0); });
    var all = f(1, 1).concat(f(2, one.concat(one, f(2, 0))), f(3, f(1, f(3, [])).concat(f(2, stay))), f(5, f(1, f(7, money))));
    return btoa(String.fromCharCode.apply(null, all)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function onGoogle(f, x) {
    var when = 'ts=' + ts(x.i, x.o, x.cur || CUR[gl] || 'USD') + '&hl=en&gl=' + gl;
    return 'https://www.google.com/travel/' + (f.id ? 'hotels/entity/' + encodeURIComponent(f.id) + '/prices?' + when : 'search?q=' + encodeURIComponent(f.name + (f.address ? ', ' + f.address : '')) + '&' + when);
  }
  function brief(s) { return esc(dayFmt(s.i).replace(/^\S+ /, '').replace(/,? 20\d\d$/, '')); }   // "Jan 13", "13 Jan"
  function hotelLine(R, typed) {
    var F = R.map(function (x) { return x.found; }).filter(Boolean), f = F[0];
    if (!f) return 'We looked for <strong class="text-ink">' + esc(typed) + '</strong>.';
    return 'We looked at <strong class="text-ink">' + esc(f.name) + '</strong>' + (f.address ? ', ' + esc(f.address) : '') + (f.site ? ' (' + esc(f.site) + ')' : '') + '. See it on Google: ' + R.map(function (x, k) { return '<a href="' + esc(onGoogle(x.found || f, x)) + '" target="_blank" rel="noopener"' + (k ? '' : ' id="oc-google"') + ' class="oc-google underline">' + brief(x) + '</a>'; }).join(' or ') + '. Not your hotel? Add the town or the street and look again.';
  }
  var LINK = 'class="text-ink underline decoration-accent decoration-2 underline-offset-2"';
  // What Google gives guests on its page about the hotel: the address behind its Website button (found.site; for some small hotels it is a stranger's page), and the
  // hours (found.in and found.out). At 1 in 100 US hotels on file one of them looks like a
  // slip, mostly AM for PM: check-in before 10 AM, check-out before 6 AM or from 4 PM on, or guests who may come before the others have to go.
  function clock(t) { var m = /^(\d{1,2}):(\d\d) ([AP])M$/.exec(t || ''); return m ? +m[1] % 12 + (m[3] === 'P' ? 12 : 0) + m[2] / 60 : null; }
  function slip(f) { var a = f && clock(f.in), b = f && clock(f.out); return (a != null && a < 10) || (b != null && (b < 6 || b >= 16)) || (a != null && b != null && a < b); }
  function hours(f) {
    var a = !!f && clock(f.in) != null, b = !!f && clock(f.out) != null;
    if (!f || (!f.site && !a && !b)) return '';
    return '<div class="oc-stay mt-5" id="oc-hours"><p><strong class="text-ink">What Google tells your guests</strong>' + (slip(f) ? '<span class="oc-tag oc-k-out">Look here</span>' : '') + '</p><p>'
      + (f.site ? 'Website: ' + esc(f.site) + '. ' : '') + (a ? 'Check-in from ' + esc(f.in) : '') + (b ? (a ? ', check-out until ' : 'Check-out until ') + esc(f.out) : '') + (a || b ? '. ' : '') + (slip(f) ? 'That looks like a slip.' : 'Not right?')
      + ' You can change it free, on a computer: your Google Business Profile, \u201cEdit profile\u201d.' + (a || b ? ' The hours are under \u201cHotel details\u201d.' : '') + '</p></div>';
  }
  // The report, asked for right under the answer, where the owner is curious (2026-12-22: the form stood twelve phone screens further down). One field, one press, sent
  // as the page's other forms are (ask.js): four fields to the write-only `words`, and a page id that begins with "for-hotels" reaches us within two minutes. The field
  // belongs to no form (form="oc-none"): Enter sends it, and "Look it up" never stops at what stands in it.
  // `hand` (2026-12-22, the operator's idea): no answer, no such hotel or the day's looks used up. An owner who came from a letter must not leave with nothing.
  function asker(words, hand) {
    return '<div id="oc-report" class="mt-4"><p class="text-slate-600 leading-relaxed">' + words + '</p><p class="flex flex-wrap gap-2 mt-3"><input type="email" id="oc-email" form="oc-none" class="oc-field" maxlength="100" autocomplete="email" placeholder="Your email" aria-label="Your email, for the report">'
      + '<button type="button" id="oc-send" class="oc-btn">' + (hand ? 'Look it up for me' : 'Send me the four weekends') + '</button></p><p id="oc-small" class="text-xs text-slate-500 leading-relaxed mt-2">Free. ' + (hand ? 'We look by hand, and the answer comes from hi@underbook.co by the next working day.' : 'It comes from hi@underbook.co within two working days.') + ' We use your email only to send it and to write to you about it (<a href="/privacy" class="underline">privacy</a>).</p>'
      + '<p id="oc-sent" class="text-sm text-slate-600 leading-relaxed mt-2" role="status" aria-live="polite" tabindex="-1" style="outline:0"></p></div>';
  }
  function wire(f, typed, hand) {
    var box = $('oc-email'), b = $('oc-send'), note = $('oc-sent'), sending = false, cut = function (s, n) { return String(s || '').replace(/[|\s]+/g, ' ').trim().slice(0, n); };
    if (!box) return;
    async function send() {
      var to = box.value.trim(), hotel = cut(f ? f.name : typed.replace(/,.*$/, ''), 80), town = cut(f && f.address ? f.address : typed.replace(/^[^,]*,?/, ''), 300), left = 254 - hotel.length - to.length;
      if (town.length > left) town = town.slice(-left).replace(/^[^,]*,\s*/, '');   // 300 letters in all; the town and the country stand at the end
      if (sending) return;
      if (!/^[^\s@|]+@[^\s@|]+\.[^\s@|]{2,}$/.test(to)) { note.textContent = 'Type the email address the report should go to.'; box.focus(); return; }
      sending = true; b.disabled = true; note.textContent = '';
      var text = 'Hotel name: ' + hotel + (town ? ' | Town: ' + town : '') + ' | Email for the report: ' + to, ctl = window.AbortController ? new AbortController() : null;
      if (ctl) setTimeout(function () { ctl.abort(); }, 30000);
      try {
        var r = await fetch('https://firestore.googleapis.com/v1/projects/underbook-prod/databases/(default)/documents/words', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl ? ctl.signal : undefined,
          body: JSON.stringify({ fields: { text: { stringValue: text }, page: { stringValue: (TEST ? 'test:' : '') + 'for-hotels-lookup' + (hand ? '-by-hand' : '') }, lang: { stringValue: String(navigator.language || '').slice(0, 12) }, createdAt: { timestampValue: new Date().toISOString() } } }) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        box.parentNode.remove(); $('oc-small').remove();
        note.textContent = hand ? 'Thank you. We look by hand; the answer on ' + hotel + ' comes from hi@underbook.co by the next working day. If you do not see it then, look in the spam folder.' : 'Thank you. The report on ' + hotel + ' comes from hi@underbook.co within two working days. If you do not see it then, look in the spam folder. A date you care about? Reply to it and we add it.'; note.focus();
        tell('report');
      } catch (x) {
        sending = false; b.disabled = false;
        note.innerHTML = 'That did not send. You can email it to <a class="underline" href="mailto:hi@underbook.co?subject=' + esc(encodeURIComponent('First rate report for my hotel')) + '&amp;body=' + esc(encodeURIComponent('Hotel name: ' + hotel + '\r\nTown: ' + town)) + '">hi@underbook.co</a> instead.';
      }
    }
    b.addEventListener('click', send);
    box.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); send(); } });
  }
  // Our own test look (?ubask=test) asks with dev=1: when the hour's searches are used up it gets no paid standby, so it can say "no answer" where a visitor has one.
  function mark() { return TEST ? '<p class="text-xs text-slate-500 leading-relaxed mt-4" translate="no">Test mark: nobody is counted, and the paid standby source is off. A visitor may get an answer where this look has none.</p>' : ''; }
  // The maker opens on this hotel's finished box, for the stay the owner has just seen (2026-12-24). The address for "Book direct" is left to the owner: what stands
  // behind Google's Website button is now and then a stranger's page.
  // The form of the paid help starts with the hotel and the town just looked up (2026-12-24, a walk as strangers: both had to be typed again).
  function toForm(typed) { var m = /^([^,]*),?\s*(.*)$/.exec(typed); return '/for-hotels?hotel=' + encodeURIComponent(m[1].trim()) + (m[2] ? '&town=' + encodeURIComponent(m[2].trim()) : '') + '#see-it-through'; }
  function toBox(R, typed) { var x = R.filter(function (r) { return r.own && r.low; })[0]; return '/price-comparison-widget-for-hotels?hotel=' + encodeURIComponent(typed) + (x ? '&in=' + x.i + '&out=' + x.o : ''); }
  function show(R, typed) {
    var H = headline(R), kind = H[0], f = R.map(function (x) { return x.found; }).filter(Boolean)[0], name = f ? f.name + (f.address ? ', ' + f.address : '') : typed;
    var under = R.filter(function (x) { return (x.below || []).length; }).length;
    var h = '<h2 class="text-xl font-bold tracking-tight mb-2" tabindex="-1" id="oc-head">' + H[1] + '</h2><p class="text-sm text-slate-600 leading-relaxed mb-3">' + hotelLine(R, typed) + '</p>'
      + '<div' + (under === 2 ? ' class="oc-two"' : '') + '>' + R.map(function (x) { return '<div class="oc-stay"><p><strong class="text-ink">' + day(x) + '</strong><span class="oc-tag oc-k-' + x.k + '">' + LISTS[x.k] + '</span></p><p>' + rowWords(x) + '</p>' + belowList(x) + oddLine(x) + '</div>'; }).join('') + '</div>'
      + (R.some(function (x) { return x.low; }) ? '<p class="text-xs text-slate-500 leading-relaxed mt-2">A night, 2 adults' + (R.some(function (x) { return x.bare; }) ? ', as each site lists it.' : ', taxes and fees included.') + whose(f, R.some(function (x) { return x.bare; })) + ' Rooms can differ from site to site.' + (under ? ' A price within 1% of yours counts as the same.' : '') + '</p>' : '');
    var next = !under ? '' : '<p class="text-slate-600 leading-relaxed mt-4" id="oc-next">Want to act on one of these prices yourself? Open it on Google first: it only counts when the room, the taxes and the cancellation terms are the same as yours. <a href="/how-to-trace-wholesale-hotel-rate-leaks" id="oc-trace" ' + LINK + '>Where such a price comes from, and whom to ask</a>.</p>';
    // Nobody below on any stay we could compare: the owner has something to show. The price box (X244) puts it on the hotel's own website.
    var proud = kind === 'in' && R.some(function (x) { return x.own && x.low; }) && !R.some(function (x) { return (x.below || []).length || (x.odd || []).length; });
    if (slip(f)) h += hours(f);
    if (kind === 'out' || kind === 'one') {
      h += (kind === 'one' ? '<p class="text-slate-600 leading-relaxed mt-4">A minimum stay, a sold-out room type or a price that is not sent for those nights can each do that. Your booking company sees which.</p>' : '')
        + '<h3 class="font-bold mt-5 mb-2">Free: send this to the company behind your booking page</h3><textarea id="oc-text" readonly rows="9" aria-label="The text for your booking company" class="oc-text"></textarea>'
        + '<p class="flex flex-wrap gap-2 mt-2"><button type="button" id="oc-copy" class="oc-btn">Copy the text</button><a id="oc-mail" class="oc-btn oc-plain">Open it in my email</a></p>'
        + '<p class="text-sm text-slate-600 leading-relaxed mt-3">Not sure who that is, or whether they can? <a href="/hotel-booking-systems-google-free-booking-links" ' + LINK + '>Find your booking system</a>. On innRoad you switch it on yourself.</p>'
        + (kind === 'one' ? '' : '<p class="text-slate-600 leading-relaxed mt-4"><strong class="text-ink">Rather not chase it alone?</strong> We look at Google every working day and tell you what to ask next. $99 for a hotel, once, and only when its own site shows. <a href="' + toForm(typed) + '" id="oc-fee" ' + LINK + '>How that works</a>.</p>')
        + asker(kind === 'one' ? 'Want to know on which of your next four weekends it is missing?' : 'Want to know whether it is missing on your next four weekends too?') + next;
    } else if (kind === 'in') {
      h += asker('Want to know how your next four weekends look, and which sites ask less than you on each?') + next
        + (proud ? '<p class="text-slate-600 leading-relaxed mt-4" id="oc-proud"><strong class="text-ink">Let your guests see that.</strong> <a href="' + esc(toBox(R, typed)) + '" id="oc-box" ' + LINK + '>Put your price next to theirs on your own website</a>, free, with one line.</p>' : '');
    } else if (kind === 'none' || kind === 'few') {
      h += '<p class="text-slate-600 leading-relaxed mt-4">Closed on those nights? Pick a month when you are open and look again.' + (kind === 'none' ? ' Open, and taking bookings? Then Google gets no price from your booking system either: <a href="#how-to-fix" ' + LINK + '>what to ask it</a>.' : '') + '</p>' + asker('Want us to look at your next four weekends?');
    } else h += '<p class="text-slate-600 leading-relaxed mt-4">Please try again in a minute. ' + MANUAL + '</p>' + asker('No time to try again? Leave your email.', true);
    if (!slip(f)) h += hours(f);   // plain hours come last: the list is what was asked
    h += mark();
    out.innerHTML = h; out.hidden = false;
    var ta = $('oc-text');
    if (ta) {
      ta.value = request(name, R);
      $('oc-mail').href = 'mailto:?subject=' + encodeURIComponent('Google free booking links for ' + (f ? f.name : typed)) + '&body=' + encodeURIComponent(ta.value.replace(/\n/g, '\r\n'));
      $('oc-mail').addEventListener('click', function () { tell('mail'); });
      if ($('oc-fee')) $('oc-fee').addEventListener('click', function () { tell('fee'); });
      $('oc-copy').addEventListener('click', async function () {
        var ok = false, b = this;
        try { await navigator.clipboard.writeText(ta.value); ok = true; } catch (x) { ta.focus(); ta.select(); try { ok = document.execCommand('copy'); } catch (y) { ok = false; } }
        b.textContent = ok ? 'Copied' : 'Press Ctrl or \u2318 and C'; setTimeout(function () { b.textContent = 'Copy the text'; }, 4000);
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
  // The report's form further down starts with the hotel we found, where the owner has typed nothing yet.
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
    out.innerHTML = '<h2 class="text-xl font-bold tracking-tight mb-2" tabindex="-1" id="oc-head">' + (S.length ? 'Which one is yours?' : 'We could not find that hotel on Google.') + '</h2>'
      + (S.length ? '<p class="flex flex-wrap gap-2">' + S.slice(0, 4).map(function (s) { return '<button type="button" class="oc-btn oc-plain" data-name="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</p>' : '')
      + '<p class="text-sm text-slate-600 leading-relaxed mt-3">' + (S.length ? 'None of them? ' : '') + 'Type the name as Google shows it, then a comma and the town. ' + MANUAL + '</p>' + asker('Still not there? Leave your email.', true) + mark();
    out.hidden = false; wire(null, typed, true);
    [].forEach.call(out.querySelectorAll('[data-name]'), function (b) { b.addEventListener('click', function () { field.value = b.getAttribute('data-name') + (/,/.test(b.getAttribute('data-name')) ? '' : typed.replace(/^[^,]*/, '')); run(true); }); });
    tell('which');
    return S.length ? 'Which one is yours?' : 'We could not find that hotel on Google.';
  }

  // ---- running ----
  function speak(t) { said.textContent = ''; setTimeout(function () { said.textContent = t; }, 120); }
  async function run(apart) {
    var h = field.value.replace(/\s+/g, ' ').trim();
    if (busy) return;
    if (h.length < 3) { field.focus(); speak('Type the hotel\u2019s name and its town.'); return; }
    busy = true; btn.disabled = true; btn.textContent = 'Looking\u2026';
    var S = stays(), end = '';
    out.hidden = false;
    out.innerHTML = '<p class="text-slate-600 leading-relaxed">Looking at Google\u2019s price list for ' + S.map(day).join(' and ') + '. This takes 5 to 20 seconds.</p>';
    try {
      var R = await Promise.all(S.map(function (s) { return look(h, s, apart === true); }));
      if (R.some(function (x) { return x.k === 'limit'; })) {
        out.innerHTML = '<p class="text-slate-600 leading-relaxed">This connection has used its free look-ups for today, 80 stays. Come back tomorrow. ' + MANUAL + '</p>' + asker('Rather not wait? Leave your email.', true) + mark(); wire(null, h, true); end = 'Today\u2019s free look-ups are used up.'; tell('limit');
      } else if (R.every(function (x) { return x.k === 'which' || x.k === 'error'; }) && R.some(function (x) { return x.k === 'which'; })) end = which(R, h);
      else { R.forEach(function (x) { if (x.k === 'which') x.k = 'error'; }); end = show(R, h); }
    } catch (x) {
      out.innerHTML = '<p class="text-slate-600 leading-relaxed">We could not read Google\u2019s list just now. Please try again in a minute. ' + MANUAL + '</p>' + asker('No time to try again? Leave your email.', true) + mark(); wire(null, h, true); end = 'That did not work. Please try again.';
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
})();
