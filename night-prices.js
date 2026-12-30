// night-prices.js: the seven days on /hotel-price-by-night. WRITTEN BY scripts/night_prices_page.py from landing/public/hotel-price-checker.html
// and scripts/trip_list_app.js (the lifted parts), scripts/answer_offer_app.js and scripts/night_prices_app.js: edit those, never this file.
(function () {
  var form = document.getElementById('nt-form');
  if (!form || form.dataset.on) return;
  form.dataset.on = '1';
  var $ = function (id) { return document.getElementById(id); };
  // ---- lifted from the checker ----
  var L10N = window.UBI18N && UBI18N.lang !== 'en' ? UBI18N : null;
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
  var list = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'INR', 'JPY', 'MXN', 'BRL', 'PLN', 'TRY', 'AED', 'SGD', 'THB', 'UAH',
    'ILS', 'CZK', 'HUF', 'RON', 'DKK', 'NOK', 'SEK', 'CHF', 'MYR', 'KRW', 'IDR', 'VND', 'TWD', 'HKD', 'SAR', 'MAD', 'QAR', 'NZD', 'ZAR', 'PHP', 'COP', 'CLP'];
  var fmt = function (n, cur) { try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n); } catch (e) { return cur + ' ' + Math.round(n); } };
  var SHARED_MARK = /^(?:\$|¥|￥)$/;
  var fmtNamed = function (n, cur) {
    var mark = '';
    try {
      var parts = new Intl.NumberFormat(undefined, { style: 'currency', currency: cur, maximumFractionDigits: 0 }).formatToParts(n);
      for (var i = 0; i < parts.length; i++) if (parts[i].type === 'currency') mark = parts[i].value;
    } catch (e) { mark = ''; }
    return fmt(n, cur) + (SHARED_MARK.test(mark) ? ' ' + cur : '');
  };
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
  var handheld = (function () {
    try {
      if (navigator.userAgentData && navigator.userAgentData.mobile) return true;
      if (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '')) return true;
      return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    } catch (x) { return false; }
  })();
  var TRUST_PAGE = /^is-[a-z0-9]+(?:-[a-z0-9]+)*-legit$/;
  function trustNote(a, source) {
    var all = a && a.siteNotes;
    var n = all && typeof all === 'object' && source && Object.prototype.hasOwnProperty.call(all, source) ? all[source] : null;
    if (!n || typeof n !== 'object') return null;
    var page = typeof n.legit === 'string' && TRUST_PAGE.test(n.legit) && typeof n.name === 'string' && n.name.trim() ? n.legit : '';
    var signIn = n.signIn === true;
    return page || signIn ? { page: page, name: page ? n.name.trim().slice(0, 40) : '', signIn: signIn } : null;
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
  function ownLine(a, name, shown, cur) {
    if (L10N || !a || a.own === undefined || a.engine === 'makcorps') return '';
    var o = a.own;
    if (o === null) return 'Google&#39;s list has no price from the hotel&#39;s own site for these dates. Ask the hotel too: it may have one.';
    if (o.source === name) return esc(name) + ' is the hotel&#39;s own site.';
    var d = shown == null ? null : Math.round(o.allIn) - Math.round(shown), m = o.memberPrice ? o.memberPrice.allIn : null;
    return 'The hotel&#39;s own site: ' + (o.allInEstimated ? 'about ' : '') + '<strong>' + fmt(o.allIn, cur) + '</strong> a night' + (a.feesUnverified ? '' : ' all in') +
      (d == null ? '' : d > 0 ? ', ' + fmt(d, cur) + ' more than ' + esc(name) : d < 0 ? ', ' + fmt(-d, cur) + ' less than ' + esc(name) : ', the same as ' + esc(name)) + '.' +
      (m != null && Math.round(m) < Math.round(o.allIn) ? ' Members who sign in there: ' + fmt(m, cur) + '.' : '');
  }
  var CRAWLER_UA = /bot|crawl|spider|slurp|headless|lighthouse|phantom|puppeteer|playwright|selenium|preview|scan|monitor|python|curl|wget|httpclient|inspectiontool|\bYeti\/|\bDaum\/\d|\bDaumoa|\bia_archiver|facebookexternalhit|\bmeta-(webindexer|external)|^WhatsApp\/\d|\bEmbedly\b|\bIframely\/|\bGoogle-(InspectionTool|Read-Aloud|Site-Verification|CWS)\b|\bGoogleOther\b|\bPTST\/|\bFleetQA\b/i;
  var adLk = function (u) { u = String(u || ''); var m = /^https:\/\/[^\/?#]+\/go\?(.*)$/.exec(u); if (m) { try { u = new URLSearchParams(m[1]).get('u') || ''; } catch (x) { u = ''; } } return /^https:\/\/www\.google\.[a-z.]+\/(?:pagead\/)?aclk\?/.test(u); };
  var KNOWN_SITES = ' agoda booking expedia hotels priceline trip kayak orbitz travelocity hotwire trivago tripadvisor skyscanner hopper hoteltonight ';
  var siteKey = function (source) {
    var s = String(source || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    s = s.replace(/\s*\([^)]*\)\s*$/, '');
    s = s.replace(/^(?:www|[a-z]{2})\.(?=[a-z0-9-]+\.[a-z]{2,})/, '');
    s = s.replace(/\.(?:com|net|org|co|travel)(?:\.[a-z]{2})?$|\.[a-z]{2}$/, '');
    return s.replace(/[^a-z0-9]/g, '');
  };
  var isKnown = function (source) { var k = siteKey(source); return !!k && KNOWN_SITES.indexOf(' ' + k + ' ') >= 0; };
  // ---- lifted from the list ----
  var isAuto = false, byMail = false, watchSet = '';
  try { isAuto = navigator.webdriver === true || CRAWLER_UA.test(navigator.userAgent || ''); } catch (x) { isAuto = false; }
  var lastInput = 0;
  ['pointerdown', 'touchstart', 'keydown', 'click'].forEach(function (t) {
    document.addEventListener(t, function (e) { if (e.isTrusted) lastInput = Date.now(); }, { capture: true, passive: true });
  });
  var human = function (e) { return !isAuto && !(e && e.isTrusted === false) && Date.now() - lastInput <= 5000; };
  var sent = {};
  function count(name) {
    if (isAuto || sent[name]) return;
    sent[name] = 1;
    var body = JSON.stringify({ ev: name });
    try { if (navigator.sendBeacon && navigator.sendBeacon(API + '/event', body)) return; } catch (x) { /* fall through */ }
    try { fetch(API + '/event', { method: 'POST', body: body, keepalive: true }).catch(function () {}); } catch (x) { /* ignore */ }
  }
  function addDays(s, n) { var d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); }
  var price = function (s) { return s.allIn != null ? s.allIn : s.nightly; };
  function reading(a) {
    var raw = (a.sources || []).concat(a.more || []);
    var L = sitesDedup(raw).filter(function (s) { return s && !s.country && price(s) != null; }).sort(byShown);
    if (!L.length) return null;
    var low = L[0], pf = a.verdict === 'REAL_LOWER_MATCHED' && a.roomMatch ? a.roomMatch.proof : null, going = '', twin = null;
    if (pf && pf.source && pf.room && pf.allIn != null && a.consensusAllIn != null && pf.allIn < a.consensusAllIn) {
      var own = L.filter(function (s) { return s.source === pf.source; })[0] || {}, from = pf.goingSource || a.roomMatch.goingSource || '';
      var its = { source: pf.source, nightly: pf.nightly, allIn: pf.allIn, link: pf.link || own.link, freeCancellation: pf.freeCancellation, memberPrice: pf.memberPrice, rooms: [pf.room] };
      if (low.allIn == null || pf.allIn < low.allIn) { low = its; L = [low].concat(L); going = from; }
      else if (pf.source === low.source && pf.allIn === low.allIn) { L = [its].concat(L.slice(1)); low = its; going = from; }
      else if (from) twin = { s: pf.source, p: pf.allIn, room: pf.room, as: from };
    }
    var mine = a.own && a.engine !== 'makcorps' ? L.filter(function (s) { return s.source === a.own.source; })[0] : null, level = function (s) { return s.allIn != null && low.allIn != null && Math.round(s.allIn) === Math.round(low.allIn); };
    if (mine && mine !== low && !going && mine.link && level(mine) && !(low.freeCancellation === true && mine.freeCancellation !== true)) { low = mine; L = [mine].concat(L.filter(function (s) { return s !== mine; })); }
    var direct = !!mine && low.source === mine.source, same = direct ? L.filter(function (s) { return s.source !== low.source && level(s); }).map(function (s) { return esc(s.source); }) : [];
    var fc = low.freeCancellation === true ? null : L.filter(function (s) { return s !== low && s.freeCancellation === true && (s.allIn == null) === (low.allIn == null); })[0];
    var member = function (s) { var m = s.memberPrice; return m ? (s.allIn != null && m.allIn != null ? m.allIn : s.allIn == null ? m.nightly : null) : null; };
    var known = L.map(function (s) {
      if (s === low || s.source === low.source || !s.link || !isKnown(s.source) || (s.allIn == null) !== (low.allIn == null)) return null;
      var free = !adLk(s.link) ? s : raw.filter(function (o) { return o && o.link && !o.country && o.source === s.source && o.allIn === s.allIn && o.nightly === s.nightly && !adLk(o.link); })[0];
      return free ? { s: s.source, p: price(s), l: free.link } : null;
    }).filter(Boolean).slice(0, 3);
    var tn = trustNote(a, low.source) || {};
    var plain = adLk(low.link) ? raw.filter(function (o) { return o && o.link && !o.country && o.source === low.source && o.allIn === low.allIn && o.nightly === low.nightly && !adLk(o.link); })[0] : null;
    return { cur: a.currency || S.cur, all: low.allIn != null && !a.feesUnverified, p: price(low), s: low.source, l: (plain || low).link || '', room: (low.rooms && low.rooms[0]) || '', same: going,
      free: low.freeCancellation === true, g: a.consensusAllIn != null ? a.consensusAllIn : a.consensus, gAll: a.consensusAllIn != null, gRoom: !going && low.rooms && low.rooms[0] && a.roomMatch && a.roomMatch.goingRoom && a.roomMatch.goingRoom !== low.rooms[0] ? a.roomMatch.goingRoom : '', known: known, list: L, n: Math.max(a.sourceCount || 0, L.length),
      twin: twin, fc: fc ? { s: fc.source, p: price(fc) } : null, member: member(low), of: member, signIn: tn.signIn === true,
      direct: direct, own: direct ? (same.length ? same.slice(0, 2).join(same.length === 2 ? ' and ' : ', ') + (same.length > 2 ? ' and ' + (same.length - 2) + ' more list' : same.length === 2 ? ' list' : ' lists') + ' the same price.' : '') : ownLine(a, low.source, low.allIn, a.currency || S.cur), ownAt: a.own && a.engine !== 'makcorps' ? a.own.source : '', ownP: a.own && a.engine !== 'makcorps' ? a.own.allIn : null,
      legit: tn.page || '', legitName: tn.name || '', backup: a.engine === 'makcorps', name: a.engine === 'makcorps' ? String(a.mcName || '') : '', pos: String(a.pointOfSale || a.searchedMarket || '').toUpperCase() };
  }
  async function askOnce(p) {
    var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 75000), a = null;
    try { var r = await fetch(API + '/compare?' + p.toString(), ctl ? { signal: ctl.signal } : {}); try { a = await r.json(); } catch (x) { a = null; } return { status: r.status, a: a }; } finally { clearTimeout(t); }
  }
  var priced = function (a) { return !!(a && !a.error && !a.none && a.consensus != null); };
  async function check(r) {
    var key = keyOf(r), was = S.seen[key];
    r.s = 'run'; r.msg = ''; r.none = null; r.sugg = []; r.edit = false; draw(r);
    try {
      var as = r.as && r.as.d === r.h ? r.as : null;
      var p = new URLSearchParams({ hotel: as ? as.h : r.h, checkIn: r.i, checkOut: r.o, adults: String(S.adults), currency: S.cur, gl: (as && as.g) || gl, web: '1', rm: '2', oc: '1', nr: '1', sn: '1', ow: '1', fh: '1', src: 'nights', ref: refCat, ls: landNow() });
      if (as && as.l) p.set('loc', as.l);
      if (S.card) p.set('via', 'ext');
      var got = await ask(p), a = got.a;
      if (got.status >= 500) {  // the checker's second try, with the town beside the name
        var c = r.h.lastIndexOf(','), town = c > 0 ? r.h.slice(c + 1).trim() : '';
        if (/^[^\d@\/]{2,40}$/.test(town)) { p.set('loc', town); p.set('hotel', r.h.slice(0, c).trim()); got = await ask(p); a = got.a; }
      }
      if (got.status === 429) { capped = true; r.s = ''; draw(r); return; }
      var res = priced(a) ? reading(a) : null;
      if (res) {
        r.s = 'ok'; r.a = res; r.at = Date.now();
        r.was = was && Date.now() - was.t > FRESH ? was : r.was;
        S.seen[key] = { p: Math.round(res.p * 100) / 100, all: res.all, s: res.s, t: Date.now(), c: res.cur };
        save();
      } else {
        r.s = 'none'; r.a = null;
        r.sugg = a && Array.isArray(a.suggestions) ? a.suggestions.slice(0, 3) : [];
        if (got.status < 400 && a && a.reason === 'zero_rates' && !r.sugg.length) r.none = { name: a.found && a.found.name || '', address: a.found && a.found.address || '', far: !!a.opens };
        r.msg = got.status >= 400 || !a ? 'We could not get prices for this one just now.'
          : a.reason === 'other_country' ? 'The booking sites only list prices for travelers in another country here.'
          : r.sugg.length ? 'We could not match that name exactly. Did you mean:'
          : a.reason === 'not_found' ? 'We could not find a hotel by that name on Google Hotels, where our prices come from. Type its name as your booking site shows it, with the town.'
          : /^\d{4}-\d\d-\d\d$/.test(a.opens || '') ? 'Google Hotels, where our prices come from, lists prices up to about 330 days ahead. For this stay they begin around ' + dayFmt(a.opens) + '.'
          : r.none ? 'Google Hotels, where our prices come from, lists ' + (r.none.name ? r.none.name + (r.none.address ? ' (' + r.none.address + ')' : '') : 'this hotel') + ' but gives no price for these nights right now. That does not mean it is full: look at its page on Google, or try again in half an hour.' + (S.adults > 2 ? ' A check with 2 adults can bring prices where one with ' + S.adults + ' does not.' : '')
          : 'No booking site lists a price for this hotel and these dates right now.';
      }
    } catch (x) { r.s = 'none'; r.a = null; r.msg = 'We could not get prices for this one just now.'; }
    draw(r);
  }
  // ---- the words, from scripts/night_prices/en.json ----
  var WORDS = {
   "count": [
    "no",
    "one",
    "two",
    "three",
    "four",
    "five",
    "six",
    "seven",
    "eight",
    "nine",
    "ten",
    "eleven",
    "twelve",
    "thirteen",
    "fourteen"
   ],
   "stay": [
    "for the night",
    "for the two nights",
    "for the three nights",
    "for the four nights",
    "for the five nights",
    "for the six nights",
    "for the seven nights"
   ],
   "gap": " ",
   "comma": ", ",
   "or": " or ",
   "and": " and ",
   "on_day": "{day}",
   "what": "{nights}, {adults}. The lowest listed total for each start day, in {cur}.",
   "night_1": "1 night",
   "night_n": "{n} nights",
   "adult_1": "1 adult",
   "adult_n": "{n} adults",
   "none_1": "No site gave a price for this day.",
   "none_all": "No site gave a price for any of these {n} days.",
   "none_some": "No site gave a price for any of the {n} days we could ask about.",
   "none_try": "That does not mean the hotel is full. Try again in half an hour, or with other days.",
   "none_try_2": "That does not mean the hotel is full. Try again in half an hour, or with other days or 2 adults.",
   "only": "Only {day} has a price: <strong>{price}</strong> {stay}, on {site}.",
   "only_none": "No site gave a price for the other days.",
   "only_wait": "The other days have no price here yet.",
   "less": "Starting {days} costs <strong>{less} less</strong> {stay} than {day}: {low} instead of {price}.",
   "less_marked": "Starting on one of the {n} marked days costs <strong>{less} less</strong> {stay} than {day}: {low} instead of {price}.",
   "same": "All {n} days ask the same: <strong>{price}</strong> {stay}.",
   "same_some": "All {n} days with a price ask the same: <strong>{price}</strong> {stay}.",
   "is_low": "{Day} is already the lowest of these days: <strong>{price}</strong> {stay}.",
   "also_1": "One other day asks the same.",
   "also_n": "{N} other days ask the same.",
   "high": "The highest is {day}, {more} more.",
   "apart": "The price for {day} cannot be compared with the others (see below).",
   "none_day": "No site gave a price for {day}.",
   "low_1": "The lowest is {day}: <strong>{low}</strong> {stay}, on {site}.",
   "low_n": "The lowest are {days}: <strong>{low}</strong> {stay}.",
   "low_marked": "The lowest are the {n} marked days: <strong>{low}</strong> {stay}.",
   "room_same": "Both prices name the same room: {room}.",
   "room_two": "Not the same room: {room} on {date}, {room_2} on {date_2}.",
   "room_any": "The lowest price on one day can be for another room than on the next. Look at the room before you book.",
   "own": "{site}, the hotel&#39;s own site",
   "r_run": "Checking…",
   "r_wait": "Waiting its turn",
   "r_not": "Not checked",
   "r_fail": "No answer just now",
   "r_none": "No site gave a price",
   "r_noroom": "no room named",
   "r_free": "free cancellation",
   "r_sign": "may ask you to sign in",
   "r_low": "lowest",
   "r_to": "to {day}",
   "r_yours": "your day",
   "r_night": "{price} a night",
   "r_one": "one night",
   "r_bare": "before taxes",
   "r_all": "All sites",
   "r_open": "Open",
   "a_site": "Open {site}, {price} {stay}, {from} to {to}",
   "a_all": "All sites, {from} to {to}",
   "a_open": "Open this stay, {from} to {to}",
   "busy": "Checking {i} of {n}…",
   "first": "Checking {day} first…",
   "first_said": "Checking {day} first.",
   "first_got": "{Day}: <strong>{price}</strong> {stay}, on {site}.",
   "first_wait": "This takes about 5 to 15 seconds. Then come the days around it.",
   "next_wait": "Now the next days: {i} of {n} done. Each takes about 5 to 15 seconds.",
   "around_wait": "Now the days around it: {i} of {n} done. Each takes about 5 to 15 seconds.",
   "n_cap": "You have reached today&#39;s limit of 80 checks from this connection. The other days can be checked tomorrow.",
   "n_pause": "Price checks are paused for the moment. Press the button again later: only the missing days are asked.",
   "n_fail_1": "One day gave no answer. Press the button again: only the missing days are asked.",
   "n_fail_n": "{N} days gave no answer. Press the button again: only the missing days are asked.",
   "n_most": "This page asks {most} times and then stops. <a href=\"{url}\">Open it again</a> for the missing days.",
   "n_none_1": "One day has no price. That does not mean the hotel is full: no site gave a price when we asked.",
   "n_none_n": "{N} days have no price. That does not mean the hotel is full: no site gave a price when we asked.",
   "n_tax_1": "One price is not compared: taxes or fees may be missing there.",
   "n_tax_n": "{N} prices are not compared: taxes or fees may be missing there.",
   "n_other_1": "One price is not compared: from another source or in another currency.",
   "n_other_n": "{N} prices are not compared: from another source or in another currency.",
   "n_tax_all": "Taxes or fees may be missing in these prices.",
   "n_backup": "Some of these prices come from MakCorps, a backup price service, not from Google Hotels. It names no rooms.",
   "n_abroad": "Some prices are listed for a visitor in another country. A site may show you a different one.",
   "more_1": "1 more day: {from}",
   "more_n": "{n} more days: {from} to {to}",
   "go_on": "Go on from {date}",
   "s_meant": "We could not match that name exactly. Did you mean:",
   "s_lost": "We could not find a hotel by that name on Google Hotels, where our prices come from. Type its name as your booking site shows it, with the town.",
   "s_far": "Google Hotels, where our prices come from, lists prices up to about 330 days ahead. For this stay they begin around {date}.",
   "s_cap": "You have reached today&#39;s limit of 80 checks from this connection. Your hotel stays in the form: try again tomorrow.",
   "s_pause": "Price checks are paused for the moment. Please try again later.",
   "s_most": "This page asks {most} times and then stops. <a href=\"{url}\">Open it again</a> to go on.",
   "s_fail": "We could not get prices just now. Please try again in a minute.",
   "f_hotel": "Type the hotel and its town first.",
   "f_day": "Pick a day first.",
   "f_past": "This day has passed. Pick another one.",
   "f_link": "The day in this link has passed, so we put in a later one. Pick yours."
  };
  var BROWSER = (function () {
    try {
      var ua = navigator.userAgent || '', br = (navigator.userAgentData && navigator.userAgentData.brands) || [];
      if (br.some(function (x) { return /Microsoft Edge/i.test(x.brand); }) || /\bEdg\//.test(ua)) return 'Edge';
      if (/\bFirefox\//.test(ua) && !/\bSeamonkey\//i.test(ua)) return 'Firefox';
    } catch (x) { /* Chrome */ }
    return 'Chrome';
  })();
  // ---- the extension's offer under an answer (scripts/answer_offer_app.js, X292) ----
  // One piece for /paste-a-booking-com-link, /hotel-price-by-night, /gsa-hotel-rates-per-diem-check and /hotel-price-comparison-for-expense-report. The block itself stands in the page
  // (scripts/answer_offer.py), so that landing/public/app.js gives its button the store of the visitor's browser; this brings it out with an answer and counts it.
  // The checker's rules: computers only, "Not now" puts it away for this page view and nothing is stored. Nobody who came from the extension or its welcome page sees it.
  // word: the page's word in the counts, <word>_install_shown and <word>_install_click, each once a visit; never by a program or our own looks (isAuto). A press counts where the offer was
  // counted as shown, so the two can be divided.
  // next: what a keyboard goes on with after "Not now", the first of these ids that is on the page (none: the shared check box sees to that itself).
  function answerOffer(word, next) {
    var MARK = /[?&](?:src=(?:welcome|ext)|via=ext)(?:&|#|$)/, el = $('ub-page-offer'), lead = $('ub-page-offer-lead'), had = {}, from = MARK.test(location.search);
    try { var r = document.referrer ? new URL(document.referrer) : null; if (r && r.host === location.host && (MARK.test(r.search) || /^\/welcome(?:\.html)?\/?$/.test(r.pathname))) from = true; } catch (x) { /* no page before this one */ }
    if (!el || !lead) return function () {};
    if (handheld || from) { el.parentNode.removeChild(el); return function () {}; }
    function tell(name) {
      if (isAuto || had[name]) return;
      had[name] = 1;
      var body = JSON.stringify({ ev: word + name }), url = 'https://underbook-backend.underbook.workers.dev/event';
      try { if (navigator.sendBeacon && navigator.sendBeacon(url, body)) return; } catch (x) { /* fall through */ }
      try { fetch(url, { method: 'POST', body: body, keepalive: true }).catch(function () {}); } catch (x) { /* ignore */ }
    }
    // The sentence is written for Chrome and names the browser its button installs into. Safari: app.js does the same, with the App Store's button.
    if (BROWSER !== 'Chrome') for (var w = document.createTreeWalker(lead, NodeFilter.SHOW_TEXT), n = w.nextNode(); n; n = w.nextNode()) n.nodeValue = n.nodeValue.replace(/\bChrome\b/g, BROWSER);
    el.addEventListener('click', function (e) {
      if (e.isTrusted !== false && had._install_shown && e.target.closest('a.ub-install')) tell('_install_click');
      if (!next || !e.target.closest('#ub-page-offer-hide')) return;
      var on = el.contains(document.activeElement), to = next.map($).filter(function (x) { return x && x.getClientRects().length; })[0];
      el.parentNode.removeChild(el);
      if (on && to) to.focus({ preventScroll: true });
    });
    return function (on) { el.hidden = !on; if (on && el.getClientRects().length) tell('_install_shown'); };
  }
  // ---- this page's own side (scripts/night_prices_app.js) ----
  // One hotel, one length of stay, seven start days. The asked day is checked first and alone: a name nobody knows, the day's limit or a pause
  // costs one search, not seven. How a stay is asked and read (askOnce, reading, check) is the list's own code, lifted by scripts/night_prices_page.py.
  // Every word a visitor reads stands in scripts/night_prices/<language>.json. A page in another language carries its own (#nt-words); without them: WORDS, English.
  var MOST = 14, FRESH = 30 * 60 * 1000, OPENS = '';
  var OWN = $('nt-words') ? JSON.parse($('nt-words').textContent) : null, W = OWN ? OWN.words : WORDS, AS = OWN ? OWN.count : 'nights', GO = $('nt-go').textContent;
  var S = { adults: 2, cur: CUR[gl], seen: {}, card: false };   // the names check() reads
  var KEPT = {}, T = null, asked = 0, running = false, capped = false, paused = false, mine = false;

  var offer = answerOffer('nights', ['nt-more', 'nt-on', 'nt-go']);   // the extension's offer under the days, once there is a price (scripts/answer_offer_app.js)

  function keyOf(r) { return [r.h.toLowerCase().replace(/\s+/g, ' ').trim(), r.i, r.o, S.adults, S.cur].join('|'); }
  function save() { /* the list keeps itself in the browser; this page keeps nothing */ }
  // Every question to the price service passes here: at most MOST on one page load, a second try counted too.
  async function ask(p) {
    if (asked >= MOST || paused) return { status: 599, a: null };
    asked++;
    var got = await askOnce(p);
    if (got.status === 503 && got.a && /paused/.test(got.a.error || '')) paused = true;
    if (got.a && /^\d{4}-\d\d-\d\d$/.test(got.a.opens || '')) OPENS = got.a.opens;
    return got;
  }
  var failed = function (r) { return r.s === 'none' && /^We could not get prices/.test(r.msg); };
  var unknown = function (r) { return r.s === 'none' && (r.sugg.length > 0 || /^We could not find a hotel/.test(r.msg)); };
  var tooFar = function (r) { return r.s === 'none' && /lists prices up to about 330 days ahead/.test(r.msg); };
  var priced1 = function (r) { return r.s === 'ok'; };
  var fresh = function (r) { return (priced1(r) || (r.s === 'none' && !failed(r))) && Date.now() - r.at < FRESH; };
  function stay(h, i, n) {
    var r = { h: h, i: i, o: addDays(i, n), s: '', a: null, msg: '', sugg: [], none: null, at: 0 }, k = KEPT[keyOf(r)];
    return k && fresh(k) ? k : r;
  }
  async function one(r) { await check(r); if (r.s === 'none') r.at = Date.now(); if (fresh(r)) KEPT[keyOf(r)] = r; }

  // Our own looks (app.js, UB_OURS) are not counted. app.js is a module and runs after this script, so its own switch came too late for the view.
  try { if (/[?&]utm_source=fleet-check\b/.test(location.search)) sessionStorage.setItem('ub_ours', '1'); if (sessionStorage.getItem('ub_ours') === '1') isAuto = true; } catch (x) { /* storage blocked: a visitor like any other */ }

  // ---- words ----
  // {x} is filled from v; {X} is the same word at the start of a sentence.
  function Big(w) { return w.charAt(0).toUpperCase() + w.slice(1); }
  function tx(k, v) { return W[k].replace(/\{(\w+)\}/g, function (all, x) { var low = x.charAt(0).toLowerCase() + x.slice(1), y = v && v[low]; return y == null ? all : x === low ? y : Big(String(y)); }); }
  function join() { return Array.prototype.filter.call(arguments, Boolean).join(W.gap); }
  // Dates as the page's language writes them; money as the visitor's own country does in that language (Canada's French, Mexico's Spanish).
  var LANG = OWN ? OWN.locale : /^en(-|$)/i.test(navigator.language || 'en-US') ? (navigator.language || 'en-US') : 'en-GB';
  if (OWN) {
    var near = Array.prototype.filter.call(navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''], function (x) { return String(x).slice(0, 2).toLowerCase() === LANG.slice(0, 2); })[0] || LANG;
    fmt = function (n, cur) { try { return new Intl.NumberFormat(near, { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n); } catch (x) { return cur + ' ' + Math.round(n); } };
    dayFmt = function (s) { return day(s, 'year'); };
  }
  function day(s, how) {
    var o = how === 'long' ? { weekday: 'long', month: 'long', day: 'numeric' } : how === 'date' ? { month: 'long', day: 'numeric' } : how === 'short' ? { month: 'short', day: 'numeric' } : how === 'year' ? { month: 'long', day: 'numeric', year: 'numeric' } : { weekday: 'short', month: 'short', day: 'numeric' };
    try {
      if (how === 'long' && OWN) return OWN.long.replace('{weekday}', new Intl.DateTimeFormat(LANG, { weekday: 'long' }).format(parseYmd(s))).replace('{date}', day(s, 'date'));
      var t = new Intl.DateTimeFormat(LANG, o).format(parseYmd(s));
      return OWN && OWN.one ? t.replace(/(^|\D)1(?=\s\D)/, '$1' + OWN.one) : t;   // French: 1er janvier
    } catch (x) { return s; }
  }
  var on = function (s) { return tx('on_day', { day: day(s, 'long') }); };
  var stayWord = function () { return W.stay[T.n - 1]; };
  var total = function (r) { return Math.round(r.a.p * T.n); };
  var money = function (r) { return fmt(total(r), r.a.cur); };
  var site = function (r) { return r.a.direct ? tx('own', { site: esc(r.a.s) }) : esc(r.a.s); };
  // Only like is compared with like: one currency, taxes in or not, one source. Prices with taxes from Google Hotels come first; without two of them, the largest group.
  function compared() {
    var G = {};
    T.rows.filter(priced1).forEach(function (r) { var k = r.a.cur + (r.a.all ? '|all' : '') + (r.a.backup ? '|backup' : ''); (G[k] = G[k] || []).push(r); });
    var K = Object.keys(G), first = K.filter(function (k) { return /\|all$/.test(k) && G[k].length > 1; });
    return G[(first.length ? first : K).sort(function (a, b) { return G[b].length - G[a].length; })[0]] || [];
  }
  function lowest(G) { return Math.min.apply(null, G.map(total)); }
  // One day in full; two or three without the comma after the weekday; more are marked in the rows.
  function names(L, word) {
    var N = L.map(function (r) { return on(r.i); });
    return N.length === 1 ? N[0] : N.map(function (x) { return x.replace(',', ''); }).slice(0, -1).join(W.comma) + W[word] + N[N.length - 1].replace(',', '');
  }
  // Whether the two prices of the sentence are for one room. Said once.
  function short(x) { return esc(x.length > 40 ? x.slice(0, 38).replace(/\s+\S*$/, '') + '\u2026' : x); }   // the row and the full check have the whole name
  function rooms(a, b) {
    var x = a.a.room, y = b && b.a.room;
    if (x && y) return x.toLowerCase() === y.toLowerCase() ? tx('room_same', { room: short(x) }) : tx('room_two', { room: short(x), date: day(a.i, 'date'), room_2: short(y), date_2: day(b.i, 'date') });
    return W.room_any;
  }
  // The answer: { line, sub, less }. less: another day costs less than the asked one.
  function answer() {
    var G = compared(), P = T.rows.filter(priced1), none = T.rows.filter(function (r) { return r.s === 'none' && !failed(r); }).length, f = T.rows.filter(function (r) { return r.i === T.day; })[0], stay = stayWord();
    if (!P.length) return { line: tx(none === 1 ? 'none_1' : none === T.rows.length ? 'none_all' : 'none_some', { n: W.count[none] }), sub: S.adults > 2 ? W.none_try_2 : W.none_try };
    if (P.length === 1) return { line: tx('only', { day: on(P[0].i), price: money(P[0]), stay: stay, site: site(P[0]) }), sub: none === T.rows.length - 1 ? W.only_none : W.only_wait };
    var low = lowest(G), L = G.filter(function (r) { return total(r) === low; }), cur = L[0].a.cur, at = G.indexOf(f) >= 0, lots = L.length > 3;
    if (at && total(f) > low) return { less: true, sub: rooms(L[0], f),
      line: tx(lots ? 'less_marked' : 'less', { n: W.count[L.length], days: names(L, 'or'), less: fmt(total(f) - low, cur), stay: stay, day: on(T.day), low: fmt(low, cur), price: money(f) }) };
    if (at) {
      var top = G.reduce(function (x, r) { return total(r) > total(x) ? r : x; }), n = L.length - 1;
      if (total(top) === low) return { line: tx(G.length < T.rows.length ? 'same_some' : 'same', { n: W.count[G.length], price: money(f), stay: stay }), sub: rooms(f) };
      return { line: join(tx('is_low', { day: on(T.day), price: money(f), stay: stay }), n && tx(n === 1 ? 'also_1' : 'also_n', { n: W.count[n] })),
        sub: join(tx('high', { day: on(top.i), more: fmt(total(top) - low, cur) }), rooms(f)) };
    }
    return { line: join(priced1(f) ? tx('apart', { day: on(T.day) }) : failed(f) || !f.s ? '' : tx('none_day', { day: on(T.day) }),
      tx(L.length === 1 ? 'low_1' : lots ? 'low_marked' : 'low_n', { day: on(L[0].i), days: names(L, 'and'), n: W.count[L.length], low: fmt(low, cur), stay: stay, site: site(L[0]) })), sub: rooms(L[0]) };
  }

  // ---- drawing ----
  function open(r) { return '/hotel-price-checker?hotel=' + encodeURIComponent(r.h).replace(/%20/g, '+') + '&in=' + r.i + '&out=' + r.o + '&adults=' + S.adults + '&cur=' + S.cur + (OWN ? '&lang=' + OWN.lang : '') + '&src=nights'; }
  // The site that asks a day's lowest total, opened for that stay: the price service's own link, as on the list of hotels (go() in trip_list_app.js).
  // src and arm say which page the press came from: /stats goWebNights, and web__checker_open__x264 in the partner's report. No link: the row stays text.
  function book(r) { var l = r.a.l; return l ? (l.indexOf(API + '/go?') === 0 ? l : API + '/go?u=' + encodeURIComponent(l) + '&s=' + encodeURIComponent(r.a.s || '')) + '&ch=web&src=nights&arm=x264' : ''; }
  function here(d) { return location.pathname + '?hotel=' + encodeURIComponent(T.h).replace(/%20/g, '+') + '&in=' + d + '&nights=' + T.n + '&adults=' + S.adults + (S.cur === CUR[gl] ? '' : '&cur=' + S.cur); }
  function rowHtml(r, low) {
    var a = r.a, ok = priced1(r), who = r.s === 'run' ? W.r_run : r.s === 'wait' ? W.r_wait : r.s === '' ? W.r_not : failed(r) ? W.r_fail : W.r_none, span = { from: day(r.i), to: day(r.o) };
    if (ok) who = '<b>' + site(r) + '</b> \u00b7 ' + (a.room ? esc(a.room) : W.r_noroom) + (a.free ? ' \u00b7 ' + W.r_free : '') + (a.signIn ? ' \u00b7 ' + W.r_sign : '');
    var to = ok ? book(r) : '';
    if (ok) { span.site = esc(a.s); span.price = money(r); span.stay = stayWord(); }
    return '<div class="nt-day"><strong>' + day(r.i) + '</strong>' + (low ? ' <span class="nt-tag">' + W.r_low + '</span>' : '') + '<small>' + tx('r_to', { day: day(r.o, OWN && OWN.end) }) + (r.i === T.day ? '<span class="nt-yours"><span> \u00b7 </span>' + W.r_yours + '</span>' : '') + '</small></div>' +
      '<div class="nt-sum">' + (ok ? '<strong>' + money(r) + '</strong><small>' + (a.all ? (T.n > 1 ? tx('r_night', { price: fmt(a.p, a.cur) }) : W.r_one) : W.r_bare) + '</small>' : '<strong>\u00a0</strong><small>\u00a0</small>') + '</div>' +
      '<' + (to ? 'a href="' + esc(to) + '" target="_blank" rel="noopener sponsored" data-go="1" data-site="' + esc(a.s) + '" aria-label="' + tx('a_site', span) + '"' : 'div') + ' class="nt-who"' + (ok && a.room ? ' title="' + esc(a.room) + '"' : '') + '><span>' + who + '</span></' + (to ? 'a' : 'div') + '>' +
      (ok || r.s === 'none' ? '<a class="nt-all" href="' + esc(open(r)) + '" target="_blank" rel="opener" data-go="1" aria-label="' + tx(ok ? 'a_all' : 'a_open', span) + '">' + (ok ? W.r_all : W.r_open) + '</a>' : '<span class="nt-all" aria-hidden="true"></span>');
  }
  function mark() { var G = compared(); if (running || G.length < 2) return function () { return false; }; var low = lowest(G), any = G.some(function (r) { return total(r) > low; }); return function (r) { return any && G.indexOf(r) >= 0 && total(r) === low; }; }
  function draw(r) { var el = $('nt-d-' + r.i); if (el) el.innerHTML = rowHtml(r, false); if (running) progress(); }
  function drawRows() {
    var low = mark();
    $('nt-rows').innerHTML = T.rows.map(function (r) { var l = low(r); return '<li id="nt-d-' + r.i + '" class="nt-row' + (l ? ' nt-low' : '') + '">' + rowHtml(r, l) + '</li>'; }).join('');
  }
  function put(line, sub) { $('nt-line').innerHTML = line; $('nt-sub').innerHTML = sub || ''; }
  function say(text) { var el = $('nt-said'); el.textContent = ''; setTimeout(function () { el.textContent = text; }, 120); }
  function progress() {
    var part = T.part, over = function (r) { return r.s === 'ok' || r.s === 'none'; }, done = part.filter(over).length, f = T.rows.filter(function (r) { return r.i === T.day; })[0];
    $('nt-go').textContent = tx('busy', { i: Math.min(done + 1, part.length), n: part.length });
    var line = !over(f) ? tx('first', { day: on(T.day) }) : priced1(f) ? tx('first_got', { day: on(T.day), price: money(f), stay: stayWord(), site: site(f) }) : tx('none_day', { day: on(T.day) });
    put(line, over(f) ? tx(part.indexOf(f) < 0 ? 'next_wait' : 'around_wait', { i: done, n: part.length }) : W.first_wait);
  }
  // What the rows cannot say themselves, each once, under them.
  function notes() {
    var R = T.rows, P = R.filter(priced1), G = compared(), N = [], none = R.filter(function (r) { return r.s === 'none' && !failed(r); }).length, bad = R.filter(failed).length, left = R.filter(function (r) { return r.s === ''; }).length, out = P.length - G.length;
    if (capped) N.push(W.n_cap);
    else if (paused) N.push(W.n_pause);
    else if (bad) N.push(tx(bad === 1 ? 'n_fail_1' : 'n_fail_n', { n: W.count[bad] }));
    if (left && !capped && !paused) N.push(tx('n_most', { most: MOST, url: esc(here(T.day)) }));
    if (none && P.length) N.push(tx(none === 1 ? 'n_none_1' : 'n_none_n', { n: W.count[none] }));
    if (out) N.push(tx((P.some(function (r) { return !r.a.all; }) ? 'n_tax_' : 'n_other_') + (out === 1 ? '1' : 'n'), { n: W.count[out] }));
    else if (P.length && P.every(function (r) { return !r.a.all; })) N.push(W.n_tax_all);
    if (P.some(function (r) { return r.a.backup; })) N.push(W.n_backup);
    if (gl !== 'us' && P.some(function (r) { return r.a.pos && r.a.pos !== gl.toUpperCase(); })) N.push(W.n_abroad);
    $('nt-notes').innerHTML = N.map(function (x) { return '<p>' + x + '</p>'; }).join('');
  }
  function more() {
    var b = $('nt-more'), L = $('nt-on'), last = T.rows[T.rows.length - 1].i, n = Math.min(7, MOST - asked), ready = !running && !capped && !paused && T.rows.some(priced1);
    b.hidden = !(ready && T.rows.length < MOST && n > 0); L.hidden = !(ready && b.hidden);
    if (!b.hidden) b.textContent = tx(n === 1 ? 'more_1' : 'more_n', { n: n, from: day(addDays(last, 1)), to: day(addDays(last, n)) });
    if (!L.hidden) { L.href = here(addDays(last, 4)); L.textContent = tx('go_on', { date: day(addDays(last, 1), 'date') }); }
  }
  // Nothing to compare: one sentence instead of the table, with the names Google offers.
  function stop(line, sugg) {
    $('nt-table').hidden = true; $('nt-notes').innerHTML = '';
    put(line, sugg && sugg.length ? sugg.map(function (s) { return '<button type="button" class="nt-name" data-name="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') : '');
    say($('nt-line').textContent);
  }

  // ---- a run ----
  function view() {   // the answer comes into sight once, at the press; after that nothing moves the page
    var lid = document.querySelector('nav'), top = $('nt-out').getBoundingClientRect().top - (lid ? lid.getBoundingClientRect().bottom : 0) - 12;
    if (top < 0 || top > innerHeight * 0.45) window.scrollBy(0, top);
  }
  async function run(part, first) {
    running = true; capped = paused = false; T.part = part;
    part.forEach(function (r) { if (!fresh(r)) { r.s = 'wait'; r.a = null; } });
    $('nt-go').disabled = $('nt-more').disabled = true; $('nt-out').hidden = $('nt-table').hidden = false; $('nt-notes').innerHTML = '';
    drawRows(); more(); progress();
    var f = first && part.filter(function (r) { return r.i === T.day; })[0], halt = '';
    if (first) { offer(false); view(); say(tx('first_said', { day: on(T.day) })); }
    if (f && f.s === 'wait') await one(f);
    if (f) halt = capped ? 'cap' : unknown(f) ? 'name' : tooFar(f) ? 'far' : paused ? 'pause' : failed(f) ? 'fail' : '';
    var queue = part.filter(function (r) { return r.s === 'wait'; });
    var next = async function () { while (queue.length && !halt && !capped && !paused && asked < MOST) await one(queue.shift()); };
    await Promise.all([next(), next()]);
    part.forEach(function (r) { if (r.s === 'wait') r.s = ''; });
    running = false; $('nt-go').disabled = $('nt-more').disabled = false; $('nt-go').textContent = GO;
    if (halt === 'name') stop(f.sugg.length ? W.s_meant : W.s_lost, f.sugg);
    else if (halt === 'far') stop(tx('s_far', { date: dayFmt(OPENS) }));
    else if (halt === 'cap') stop(W.s_cap);
    else if (halt === 'pause') stop(W.s_pause);
    else if (halt === 'fail') stop(asked >= MOST ? tx('s_most', { most: MOST, url: esc(here(T.day)) }) : W.s_fail);
    else {
      var A = answer();
      drawRows(); put(A.line, A.sub); notes(); say($('nt-line').textContent); offer(T.rows.some(priced1));
      if (mine && A.less) count('try_less:' + AS);
    }
    more(); if (halt) $('nt-more').hidden = $('nt-on').hidden = true;
    if (mine && !T.rows.some(priced1)) count('try_none:' + AS);
  }
  function wrong(id, text) {
    ['nt-hotel', 'nt-day'].forEach(function (x) { if (x === id) $(x).setAttribute('aria-invalid', 'true'); else $(x).removeAttribute('aria-invalid'); });
    $('nt-msg').textContent = text; if (id) $(id).focus();
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (running) return;
    var h = $('nt-hotel').value.replace(/\s+/g, ' ').trim().slice(0, 120), d = $('nt-day').value, now = ymd(new Date());
    if (!h) return wrong('nt-hotel', W.f_hotel);
    if (!/^20\d\d-\d\d-\d\d$/.test(d)) return wrong('nt-day', W.f_day);
    if (d < now) return wrong('nt-day', W.f_past);
    wrong('', '');
    mine = human(e); if (mine) count('try_run:' + AS);
    S.adults = Number($('nt-adults').value) || 2;
    T = { h: h, n: Number($('nt-nights').value) || 2, day: d, rows: [] };
    var from = addDays(d, -3); if (from < now) from = now;
    for (var k = 0; k < 7; k++) T.rows.push(stay(h, addDays(from, k), T.n));
    $('nt-head').textContent = h;
    $('nt-what').textContent = tx('what', { nights: tx(T.n === 1 ? 'night_1' : 'night_n', { n: T.n }), adults: tx(S.adults === 1 ? 'adult_1' : 'adult_n', { n: S.adults }), cur: S.cur });
    run(T.rows.slice(), true);
  });
  $('nt-more').addEventListener('click', function (e) {
    if (running || !T) return;
    mine = human(e);
    var last = T.rows[T.rows.length - 1].i, n = Math.min(7, MOST - asked), part = [];
    for (var k = 1; k <= n; k++) part.push(stay(T.h, addDays(last, k), T.n));
    T.rows = T.rows.concat(part);
    run(part, false);
  });
  // The middle button opens a link in a new tab and sends auxclick, not click.
  $('nt-out').addEventListener('auxclick', function (e) { if (e.button === 1 && e.target.closest('[data-go]') && human(e)) count('try_go:' + AS); });
  $('nt-out').addEventListener('click', function (e) {
    if (e.target.closest('[data-go]')) { if (human(e)) count('try_go:' + AS); return; }
    var b = e.target.closest('[data-name]');
    if (b && !running) { $('nt-hotel').value = b.getAttribute('data-name'); if (form.requestSubmit) form.requestSubmit(); else $('nt-go').click(); }
  });

  // ---- open: the address fills the form, it starts nothing ----
  (function () {
    var q = new URLSearchParams(location.search), get = function (L) { for (var k = 0; k < L.length; k++) if (q.get(L[k])) return q.get(L[k]).trim(); return ''; };
    var soon = new Date(); soon.setDate(soon.getDate() + 21);
    var h = get(['hotel', 'hotel_name', 'name']).slice(0, 120), town = get(['city', 'town']).slice(0, 60), d = get(['in', 'checkin', 'check_in', 'day', 'date']), n = get(['nights']), a = get(['adults', 'guests']), c = get(['cur', 'currency']).toUpperCase(), now = ymd(new Date());
    // A name in Japanese, Chinese or Korean letters stands alone: with a town behind it the price service does not know the hotel (its own name check, 12/28).
    if (h && town && !/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(h) && h.toLowerCase().indexOf(town.toLowerCase()) < 0) h = (h + ', ' + town).slice(0, 120);
    if (h) $('nt-hotel').value = h;
    var good = /^20\d\d-\d\d-\d\d$/.test(d);
    $('nt-day').min = now; $('nt-day').value = good && d >= now ? d : ymd(soon);
    if (good && d < now) $('nt-msg').textContent = W.f_link;
    if (/^[1-7]$/.test(n)) $('nt-nights').value = n;
    if (/^[1-6]$/.test(a)) $('nt-adults').value = a;
    if (list.indexOf(c) >= 0) S.cur = c;
    count('try_view:' + AS);
  })();
})();
