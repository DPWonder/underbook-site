// group-vote.js: the hotel vote on /group-hotel-poll. WRITTEN BY scripts/group_vote_page.py from landing/public/hotel-price-checker.html,
// scripts/trip_list_app.js and backend/cloudflare/worker.js (the lifted parts) and scripts/group_vote_app.js: edit those, never this file.
(function () {
  var form = document.getElementById('gv-form');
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
      var p = new URLSearchParams({ hotel: as ? as.h : r.h, checkIn: r.i, checkOut: r.o, adults: String(S.adults), currency: S.cur, gl: (as && as.g) || gl, web: '1', rm: '2', oc: '1', nr: '1', sn: '1', ow: '1', fh: '1', src: 'vote', ref: refCat, ls: landNow() });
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
  // ---- lifted from the price server ----
  var VOTE = { min: 2, max: 8, words: 80, digits: 6, nights: 30, ahead: 500, newDay: 10, castDay: 60, devices: 60, keep: 30, body: 8000, roomMs: 1500 };
  var VOTE_WEB = /:\s*\/|\bwww\b|@\S*\.\p{L}|[\p{L}\p{N}-]{2,}\.\p{L}{2,}|[\p{L}\p{N}]\.\p{L}{2,}\/|\d\.\d+\.\d|\s*(?:\.|\bdot\b)\s*(?:com|net|org|info|biz|xyz|shop|online|site)(?!\p{L})/iu;
  var VOTE_SHORT = /(^|[\s,(&-])(St|Ste|Sta|Sto|Mt|Ft|Dr|Bd|Nr|No)\.(?=\p{L})/giu;
  function voteWords(x) {
    if (typeof x !== 'string' || x.length > 400) return null;
    const open = (t) => t.normalize('NFKC').replace(VOTE_SHORT, '$1$2. ');
    if (VOTE_WEB.test(open(x))) return null;
    const s = open(x).replace(/[\u2010-\u2015]/g, '-').replace(/[^\p{L}\p{M}\p{N} ,.'\u2018\u2019&()+!\u00b0*#"-]/gu, ' ').replace(/\s+/g, ' ').trim();
    return s.length > VOTE.words || VOTE_WEB.test(s) || (s.match(/\p{N}/gu) || []).length > VOTE.digits ? null : s;
  }
  // ---- this page's own side (scripts/group_vote_app.js) ----
  // Two faces of one page. Without ?v= somebody types 2 to 8 hotels, each is asked once (askOnce, reading, check: the list's own code) and the price server
  // keeps the vote and gives its id. With ?v=ID everybody sees the hotels and presses. The rules for a name, and the vote itself, are backend/cloudflare/worker.js's (VOTE).
  // What stands in a vote is a stranger's text: it is only ever put on the page as text (el() below). This file writes no markup at all, and group_vote_page.py --check holds it to that.
  var MOST = 24, FRESH = 30 * 60 * 1000, MADE = 'Get the prices and make the link';
  var S = { adults: 2, cur: CUR[gl], seen: {}, card: false };   // the names check() reads
  var KEPT = {}, T = null, asked = 0, running = false, capped = false, paused = false, held = '';

  function keyOf(r) { return [r.h.toLowerCase().replace(/\s+/g, ' ').trim(), r.i, r.o, S.adults, S.cur].join('|'); }
  function save() { /* the list keeps itself in the browser; a vote stands on the server */ }
  async function ask(p) {
    if (asked >= MOST || paused) return { status: 599, a: null };
    asked++;
    var got = await askOnce(p);
    if (got.status === 503 && got.a && /paused/.test(got.a.error || '')) paused = true;
    return got;
  }
  var failed = function (r) { return r.s === 'none' && /^We could not get prices/.test(r.msg); };
  var unknown = function (r) { return r.s === 'none' && (r.sugg.length > 0 || /^We could not find a hotel/.test(r.msg)); };
  var tooFar = function (r) { return r.s === 'none' && /lists prices up to about 330 days ahead/.test(r.msg); };
  var fresh = function (r) { return (r.s === 'ok' || (r.s === 'none' && !failed(r))) && Date.now() - r.at < FRESH; };
  // Our own looks (app.js, UB_OURS) are not counted.
  try { if (/[?&]utm_source=fleet-check\b/.test(location.search)) sessionStorage.setItem('ub_ours', '1'); if (sessionStorage.getItem('ub_ours') === '1') isAuto = true; } catch (x) { /* storage blocked: a visitor like any other */ }

  // ---- words ----
  var LANG = /^en(-|$)/i.test(navigator.language || 'en-US') ? (navigator.language || 'en-US') : 'en-GB';
  function date(d, o) { try { return new Intl.DateTimeFormat(LANG, o).format(d); } catch (x) { return ymd(d); } }
  function short(s) { return date(parseYmd(s), { weekday: 'short', month: 'short', day: 'numeric' }); }
  var many = function (n, a, b) { return n + ' ' + (n === 1 ? a : b); };
  var nights = function (n) { return many(n, 'night', 'nights'); };
  // One element: its class, its content (a text, or a list of texts and elements), its attributes.
  function el(tag, cls, kids, at) {
    var x = document.createElement(tag);
    if (cls) x.className = cls;
    put(x, kids);
    Object.keys(at || {}).forEach(function (k) { x.setAttribute(k, at[k]); });
    return x;
  }
  function put(x, kids) {
    x.textContent = '';
    [].concat(kids === undefined || kids === null ? [] : kids).forEach(function (k) { if (k !== '') x.appendChild(typeof k === 'object' ? k : document.createTextNode(String(k))); });
  }
  function say(text) { var el = $('gv-said'); el.textContent = ''; setTimeout(function () { el.textContent = text; }, 120); }

  // ---- making a vote: the lines ----
  var HINTS = ['e.g. Pod 51, New York', 'the next hotel and its town'];
  function boxes() { return Array.prototype.slice.call(document.querySelectorAll('.gv-h')); }
  function line(value) {
    var b = el('input', 'gv-h', null, { type: 'text', maxlength: 120, autocomplete: 'off', autocapitalize: 'words' });
    b.value = value || '';
    $('gv-lines').appendChild(el('li', 'gv-line', [b, el('button', 'gv-x', '\u00d7', { type: 'button', 'aria-label': 'Take this hotel out' }), el('p', 'gv-note')]));
    return b;
  }
  function count8() {
    var B = boxes();
    B.forEach(function (b, k) { b.setAttribute('aria-label', 'Hotel ' + (k + 1) + ' and its town'); b.placeholder = HINTS[k ? 1 : 0]; });
    $('gv-lines').classList.toggle('gv-two', B.length <= VOTE.min);
    $('gv-add').hidden = B.length >= VOTE.max;
  }
  function note(b, kids, bad) { var p = b.parentNode.querySelector('.gv-note'); put(p, kids || ''); p.className = 'gv-note' + (bad ? ' gv-bad' : ''); }
  var lone = null;   // an address brought one hotel (X268, from an answer of the checker): the empty line under it, which says the next step until something is typed or pressed
  function free() { if (lone) { note(lone); lone = null; } held = ''; if (!running) $('gv-go').textContent = MADE; }   // something was changed: what the last press said no longer holds
  function msg(text) { $('gv-msg').textContent = text || ''; }
  function wrong(el, text) { msg(text); el.setAttribute('aria-invalid', 'true'); el.focus(); return null; }
  function fill(L, at) {   // hotels into the lines from line `at` on; says how many did not fit
    var B = boxes(), over = 0;
    L.forEach(function (h, k) { var b = B[at + k]; if (!b && boxes().length < VOTE.max) b = line(); if (b) { b.value = h.slice(0, 120); note(b); } else over++; });
    count8();
    if (over) msg('A vote holds ' + VOTE.max + ' hotels, so the last ' + (over === 1 ? 'one is' : over + ' are') + ' not in it.');
  }
  // "Pod 51, New York" as the server keeps it: hotel and town apart. No comma, or a street number behind it: all of it is the hotel.
  function parts(h) {
    var c = h.lastIndexOf(','), t = c > 0 ? h.slice(c + 1).trim() : '';
    return /^[^\d@\/]{2,40}$/.test(t) ? { h: h.slice(0, c).trim(), t: t } : { h: h, t: '' };
  }
  function read() {
    ['gv-in', 'gv-out'].forEach(function (x) { $(x).removeAttribute('aria-invalid'); });
    boxes().forEach(function (b) { b.removeAttribute('aria-invalid'); b.value = b.value.replace(/\s+/g, ' ').trim(); });
    var i = $('gv-in').value, o = $('gv-out').value, D = /^20\d\d-\d\d-\d\d$/, B = boxes().filter(function (b) { return b.value; }), seen = {};
    if (!D.test(i)) return wrong($('gv-in'), 'Pick the check-in day.');
    if (i < ymd(new Date())) return wrong($('gv-in'), 'This check-in day has passed. Pick another one.');
    if (!D.test(o) || o <= i) return wrong($('gv-out'), 'Pick a check-out day after the check-in.');
    if (nightsOf(i, o) > VOTE.nights) return wrong($('gv-out'), 'A vote is for ' + VOTE.nights + ' nights at most.');
    if (B.length < VOTE.min) return wrong(boxes().filter(function (b) { return !b.value; })[0], 'Type at least two hotels, each with its town.');
    for (var k = 0; k < B.length; k++) {
      var p = parts(B[k].value), h = voteWords(p.h), t = voteWords(p.t), key = (h + '|' + t).toLowerCase();
      if (VOTE_WEB.test(B[k].value)) return wrong(B[k], 'Type the hotel\u2019s name and town, not a web address.');
      if (h === null || t === null || !/[\p{L}\p{N}].*[\p{L}\p{N}]/u.test(h)) return wrong(B[k], 'We cannot take this name. Type the hotel and its town, as on a booking site.');
      if (seen[key]) return wrong(B[k], 'This hotel is in the vote twice.');
      seen[key] = 1;
    }
    return { i: i, o: o, n: nightsOf(i, o), B: B };
  }

  // ---- making a vote: the prices, then the link ----
  var sum = function (r) { return Math.round(r.a.p * T.n); };
  function draw(r) {   // check() calls it when a line's state changes
    if (!r.b) return;
    var a = r.a;
    if (r.s === 'wait') note(r.b, 'Waiting its turn');
    else if (r.s === 'run') note(r.b, 'Looking up the price\u2026 this takes 5 to 15 seconds.');
    else if (r.s === 'ok') note(r.b, [el('strong', '', fmt(sum(r), a.cur)), ' for ' + nights(T.n) + ', on ' + (a.direct ? 'the hotel\u2019s own site' : a.s) + (a.all ? '' : ', taxes or fees may be missing')]);
    else if (r.s === 'none') note(r.b, unknown(r) ? [r.msg].concat(r.sugg.map(function (s) { return el('button', 'gv-name', s, { type: 'button', 'data-name': s }); })) : failed(r) ? 'No answer for this one just now.' : 'No price found for these nights. The hotel stays in the vote.', unknown(r));
    else note(r.b, '');
    if (running) { var R = T.rows, done = R.filter(function (x) { return x.s === 'ok' || x.s === 'none'; }).length; $('gv-go').textContent = done < R.length ? 'Price ' + (done + 1) + ' of ' + R.length + '\u2026' : 'Making the link\u2026'; }
  }
  // One reason to stop before the link is made, told once: the next press goes on with what there is.
  function doubt() {
    var R = T.rows, U = R.filter(unknown).length, F = R.filter(failed).length;
    if (capped) return 'You have reached today\u2019s limit of 80 checks from this connection. Press again to make the link with the prices we have.';
    if (paused) return 'Price checks are paused for the moment. Press again to make the link with the prices we have.';
    if (U) return (U === 1 ? 'We do not know one of the hotels' : 'We do not know ' + U + ' of the hotels') + '. Correct the name, or press again to keep it as it is, without a price.';
    if (R.some(tooFar)) return 'Google Hotels, where our prices come from, lists prices up to about 330 days ahead. Press again to make the link without prices.';
    if (F) return (F === 1 ? 'One hotel' : F + ' hotels') + ' gave no answer. Press again: we ask once more and then make the link.';
    return '';
  }
  async function make(e) {
    var L = read();
    if (!L) return;
    var mine = human(e), stop = false, on = held === 'asked';   // on: the limit, a pause or a stay too far ahead was told, so nothing is asked again
    msg('');
    S.adults = Number($('gv-adults').value) || 2;
    T = { i: L.i, o: L.o, n: L.n, rows: L.B.map(function (b) {
      var r = { h: b.value, i: L.i, o: L.o, s: '', a: null, msg: '', sugg: [], none: null, at: 0 }, k = KEPT[keyOf(r)];
      if (k && fresh(k)) r = k;
      r.b = b; return r;
    }) };
    running = true; capped = paused = false; lock(true);
    var queue = on ? [] : T.rows.filter(function (r) { return !fresh(r); });
    queue.forEach(function (r) { r.s = 'wait'; r.a = null; r.sugg = []; }); T.rows.forEach(draw);
    if (queue.length) say('Looking up ' + many(queue.length, 'price', 'prices') + '. Each takes about 5 to 15 seconds.');
    var next = async function () {
      while (queue.length && !stop && !capped && !paused) {
        var r = queue.shift();
        await check(r);
        if (r.s === 'none') r.at = Date.now();
        if (fresh(r)) KEPT[keyOf(r)] = r;
        if (tooFar(r)) stop = true;
      }
    };
    await Promise.all([next(), next()]);
    T.rows.forEach(function (r) { if (r.s === 'wait') { r.s = ''; draw(r); } });
    var why = held ? '' : doubt();
    if (why) {
      held = capped || paused || stop ? 'asked' : 'told';
      running = false; lock(false); $('gv-go').textContent = 'Make the link'; msg(why);
      return;
    }
    await keep(mine);
    running = false; lock(false); $('gv-go').textContent = held ? 'Make the link' : MADE;
  }
  function lock(on) { $('gv-go').disabled = $('gv-add').disabled = on; ['gv-in', 'gv-out', 'gv-adults'].forEach(function (x) { $(x).disabled = on; }); boxes().forEach(function (b) { b.readOnly = on; }); $('gv-lines').classList.toggle('gv-busy', on); }
  // The price server's own routes. The body goes as plain text, so the browser asks nothing first.
  async function send(path, body) {
    var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 20000);
    try {
      var r = await fetch(API + path, body ? { method: 'POST', body: JSON.stringify(body), signal: ctl && ctl.signal } : { signal: ctl && ctl.signal }), a = null;
      try { a = await r.json(); } catch (x) { a = null; }
      return { status: r.status, a: a || {} };
    } catch (x) { return { status: 0, a: {} }; } finally { clearTimeout(t); }
  }
  async function keep(mine) {
    $('gv-go').textContent = 'Making the link\u2026';
    var P = T.rows.filter(function (r) { return r.s === 'ok'; }), cur = P.length ? P[0].a.cur : S.cur;
    // Lowest price first, for everybody who opens it; a hotel without a price, or with one in another currency, comes last.
    var L = T.rows.map(function (r) { return { r: r, p: r.s === 'ok' && r.a.cur === cur ? sum(r) : null }; }).sort(function (a, b) { return (a.p === null) - (b.p === null) || a.p - b.p; });
    var body = { in: T.i, out: T.o, adults: S.adults, cur: cur, hotels: L.map(function (x) {
      var n = parts(x.r.h), h = { h: n.h, t: n.t, p: x.p, s: x.p === null ? null : x.r.a.direct ? 'direct' : x.r.a.s };
      if (x.p !== null && !x.r.a.all) h.x = 1;
      return h;
    }) };
    var got = await send('/vote/new', body), a = got.a;
    if (got.status === 200 && a.id) {
      if (mine) { count('try_run:vote'); if (!P.length) count('try_none:vote'); }
      ID = a.id; ME = { mine: 1 }; remember();
      try { history.replaceState(null, '', location.pathname + '?v=' + ID); } catch (x) { /* the link stands in its box all the same */ }
      open(a); window.scrollTo(0, 0); say('The link is ready. Send it to your group.');
      return;
    }
    held = 'told';
    if (got.status === 429) msg('Ten votes a day can be made from one connection, and today\u2019s are used up. Your hotels stay here: press again tomorrow.');
    else if (got.status === 400 && a.i >= 0 && L[a.i]) wrong(L[a.i].r.b, 'We cannot take this name. Type the hotel and its town, as on a booking site.');
    else msg('The link was not made. Your hotels and prices are still here: press again.');
  }

  // ---- a vote ----
  // What this device knows of a vote: { mine: it made it, d: its number in this vote, p: its picks, k: the picks the server said it keeps, t: when it said so, n: forgotten after this day }.
  var KEY = 'ub_vote', ID = '', ME = null, V = null, sending = false, dirty = false, lost = '', first = false, looking = false, lastSent = 0, touched = Date.now();
  var AGAIN = 20000, REST = 15 * 60 * 1000, LATE = 2 * 60 * 1000;   // the count is read again every 20 seconds, until 15 minutes without a touch; the store can be a minute behind
  function store() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (x) { return {}; } }
  function remember() {
    try {
      var all = store(), now = ymd(new Date()); ME.n = V ? addDays(V.out, 31) : ME.n || addDays(now, 60); all[ID] = ME;
      Object.keys(all).forEach(function (k) { if (!all[k] || !(all[k].n >= now)) delete all[k]; });
      localStorage.setItem(KEY, JSON.stringify(all));
    } catch (x) { /* storage blocked: the vote counts, and this device forgets it */ }
  }
  function number() { return Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(12)), function (b) { return (b + 256).toString(16).slice(1); }).join(''); }
  var picks = function () { return ME.p || []; }, alike = function (a, b) { return String(a) === String(b); };
  // What the others chose (V.o), from an answer that counts this device as `was`; this device's own picks are added as they stand here, at once.
  // The store's list can be up to a minute behind, so an answer with fewer voters than the page shows is only believed when the next reading says the same.
  function take(a, was, again) {
    var o = { c: a.counts.map(function (n, k) { return n - (was.indexOf(k) >= 0); }), v: a.voted - (was.length > 0) }, s = JSON.stringify(o);
    if (V.o && o.v < V.o.v && !(again && s === V.low)) { if (again) V.low = s; return; }
    V.o = o; V.low = '';
  }
  var votes = function (k) { return V.o.c[k] + (picks().indexOf(k) >= 0); }, voters = function () { return V.o.v + (picks().length > 0); };
  var link = function () { return location.origin + location.pathname + '?v=' + ID; };
  function where(h) { return h.h + (h.t ? ', ' + h.t : ''); }
  function full(h) { return '/hotel-price-checker?hotel=' + encodeURIComponent(where(h)).replace(/%20/g, '+') + '&in=' + V.in + '&out=' + V.out + '&adults=' + V.adults + '&cur=' + V.cur + '&src=vote'; }
  // A vote keeps no web address, so only the two sites whose search takes a hotel and nights (the checker's own two links) can be opened from here.
  function site(h) {
    var q = function (o) { return Object.keys(o).map(function (k) { return k + '=' + encodeURIComponent(o[k]); }).join('&'); };
    var u = h.s === 'Booking.com' ? 'https://www.booking.com/searchresults.html?' + q({ ss: where(h), checkin: V.in, checkout: V.out, group_adults: V.adults, no_rooms: 1, group_children: 0 })
      : h.s === 'Expedia' ? 'https://www.expedia.com/Hotel-Search?' + q({ destination: where(h), startDate: V.in, endDate: V.out, adults: V.adults, rooms: 1 }) : '';
    return u ? API + '/go?u=' + encodeURIComponent(u) + '&s=' + encodeURIComponent(h.s) + '&ch=web&src=vote&arm=x267' : '';
  }
  function card(h, k) {   // once a vote; what changes in it is written in place by drawVote(), so that no press under way loses its button
    var to = h.p === null ? '' : site(h), name = h.s === 'direct' ? 'the hotel\u2019s own site' : h.s || 'a booking site', none = h.p === null;
    var out = function (cls, t) { return el('a', cls, t, { href: to, target: '_blank', rel: 'noopener sponsored', 'data-go': 1, 'aria-label': 'Open ' + name + ' for ' + h.h }); };
    var go = to ? out('', name) : name.charAt(0).toUpperCase() + name.slice(1);
    return el('li', 'gv-card', [
      el('div', 'gv-top', [el('h2', '', [h.h, h.t ? el('small', '', h.t) : '']),
        el('div', 'gv-sum', none ? '' : [el('strong', '', to ? out('gv-price', fmtNamed(h.p, V.cur)) : fmtNamed(h.p, V.cur)), el('small', '', 'for ' + nights(nightsOf(V.in, V.out)) + (h.x ? ', before taxes' : ''))])]),
      el('button', 'gv-pick', [el('span', 'gv-say'), el('span', 'gv-n')], { type: 'button', 'data-k': k }),
      el('p', 'gv-under', [el('span', '', none ? 'No price found for these nights' : [go, ', listed ' + day(V.at)]),
        el('a', '', none ? 'Check again' : 'Check today\u2019s price', { href: full(h), target: '_blank', rel: 'opener', 'data-go': 1, 'aria-label': 'Check today\u2019s price of ' + h.h })])]);
  }
  function day(t) { return date(new Date(t), { month: 'short', day: 'numeric' }); }
  function seen() { return !!ME.mine || picks().length > 0; }   // the count is shown after one's own press, and always to who made the vote
  function lead() {   // the sentence over the hotels, as a list of texts and names
    var C = V.hotels.map(function (h, k) { return votes(k); }), top = Math.max.apply(null, C), L = V.hotels.filter(function (h, k) { return top > 0 && C[k] === top; }).map(function (h) { return el('strong', '', h.h); }), who = many(voters(), 'person', 'people') + ' voted. ';
    if (!voters()) return ME.mine ? 'Nobody has voted yet. Send the link, and press your own hotels below.' : 'Press every hotel you would stay at. No account, no name.';
    if (!seen()) return who + 'Press every hotel you would stay at, and you see the count.';
    if (!L.length) return who;
    if (L.length === 1) return [who + 'In front: ', L[0], ' with ' + many(top, 'vote', 'votes') + '.'];
    if (L.length === V.hotels.length || L.length > 3) return who + (L.length === V.hotels.length ? 'All hotels are tied.' : L.length + ' hotels are tied in front.');
    return [who + 'Tied in front: ', L[0]].concat(L.length === 3 ? [', ', L[1]] : [], [' and ', L[L.length - 1], ', ' + many(top, 'vote', 'votes') + ' each.']);
  }
  function drawVote(opening) {
    var box = $('gv-cards'), was = box.getBoundingClientRect().top, on = seen(), L = $('gv-lead');
    put(L, lead());
    $('gv-soon').style.visibility = on ? 'visible' : 'hidden';
    var state = lost ? [lost + ' ', lost === LOST ? el('button', 'gv-plain', 'Send my vote again', { type: 'button', id: 'gv-again' }) : ''] : sending || dirty ? 'Sending your vote\u2026' : picks().length ? 'Your vote is in. Press again to change it.' : '';
    put($('gv-state'), state); $('gv-state').className = lost ? 'gv-bad' : '';
    V.hotels.forEach(function (h, k) {
      var li = box.children[k], b = li.querySelector('.gv-pick'), mine = picks().indexOf(k) >= 0;
      li.classList.toggle('gv-mine', mine); b.setAttribute('aria-pressed', mine);
      b.firstChild.textContent = (mine ? '\u2713 ' : '') + 'I\u2019d stay here'; b.lastChild.textContent = on ? many(votes(k), 'vote', 'votes') : '';
    });
    $('gv-sendon').hidden = first || !(ME.mine || picks().length);
    if (opening) return;
    // A longer sentence over the hotels must not push them away from under a thumb: the page goes along, and the sentence keeps its room.
    L.style.minHeight = L.getBoundingClientRect().height + 'px';
    var moved = Math.round(box.getBoundingClientRect().top - was);
    if (moved) window.scrollBy({ top: moved, behavior: 'instant' });
  }
  function open(a) {
    V = { in: a.in, out: a.out, adults: a.adults, cur: a.cur, at: a.at, hotels: a.hotels, o: null, low: '' };
    take(a, a.you || []);
    document.documentElement.classList.add('gv-voting');
    var year = V.in.slice(0, 4) === String(new Date().getFullYear()) ? '' : ', ' + V.in.slice(0, 4);
    first = !!ME.mine && a.voted === ((a.you || []).length ? 1 : 0);   // nobody else has voted yet: for who made it, sending the link comes first, later the count does
    $('gv-h1').textContent = first ? 'Send this link to your group' : ME.mine ? 'Your group\u2019s vote' : 'Which hotel would you stay at?';
    put($('gv-nights'), [short(V.in) + ' to ' + short(V.out) + year, el('br'), nights(nightsOf(V.in, V.out)) + ', prices for one room with ' + many(V.adults, 'adult', 'adults')]);
    $('gv-basis').textContent = 'Prices as booking sites listed them on ' + date(new Date(V.at), { month: 'long', day: 'numeric', year: 'numeric' }) + ', for one room and ' + many(V.adults, 'adult', 'adults') + ' for the whole stay, with taxes and fees as each site reported them. They change. One hotel\u2019s lowest price can be for another kind of room than the next one\u2019s.';
    $('gv-share').hidden = !first; $('gv-wait').hidden = $('gv-retry').hidden = true; $('gv-box').hidden = false;
    $(first ? 'gv-share' : 'gv-sendon').appendChild($('gv-link'));
    $('gv-url').value = link();
    var text = 'Which hotel would you stay at, ' + short(V.in) + ' to ' + short(V.out) + '? Press the ones you like, no account: ';
    $('gv-wa').href = 'https://wa.me/?text=' + encodeURIComponent(text + link());
    $('gv-phone').hidden = !(handheld && navigator.share); $('gv-copy').classList.toggle('gv-main', $('gv-phone').hidden); $('gv-phone').onclick = function () { navigator.share({ title: 'Vote on our hotel', text: text.replace(/: $/, '.'), url: link() }).catch(function () { /* closed without sending */ }); };
    document.title = 'Vote on our hotel';
    put($('gv-cards'), V.hotels.map(card));
    remember(); drawVote(true);
  }
  function ended(head, text) {
    document.documentElement.classList.add('gv-voting');
    $('gv-h1').textContent = head; $('gv-nights').textContent = ''; $('gv-box').hidden = $('gv-share').hidden = true; $('gv-wait').hidden = false; $('gv-wait').textContent = text; $('gv-retry').hidden = head === 'This vote has ended';
  }
  // The picks as they stand, one letter at a time and at most one a second (the store takes no more for one device). Said to be in only when the server said so.
  async function cast() {
    if (sending) return;
    sending = true; lost = '';
    var tries = 0;
    while (dirty) {
      var rest = lastSent + 1100 - Date.now();
      if (rest > 0) await new Promise(function (r) { setTimeout(r, rest); });
      var p = picks().slice(), got;
      dirty = false; lastSent = Date.now();
      got = await send('/vote/cast', { id: ID, d: ME.d, picks: p });
      if (got.status === 200 && got.a.counts) {
        tries = 0; take(got.a, got.a.you || p);
        var once = !ME.k; ME.k = got.a.you || p; ME.t = Date.now(); remember(); if (once && !ME.mine && pressed) count('vote_cast');
      } else if (got.status === 404) { sending = false; return ended('This vote has ended', ENDED); }
      else if (got.status === 409) refused('This vote is full: ' + VOTE.devices + ' devices have voted. Yours is not counted.');
      else if (got.status === 429) refused('Too many presses from this connection today, so your last one is not counted. Try again tomorrow, or from another connection.');
      else if (++tries < 3) { dirty = true; lastSent = Date.now(); }
      else { lost = LOST; dirty = false; }
    }
    sending = false; drawVote();
    if (!lost && picks().length) say($('gv-lead').textContent);
  }
  function refused(why) { ME.p = ME.k || []; remember(); lost = why; dirty = false; }   // the page goes back to what the server keeps
  var pressed = false, LOST = 'Your vote did not reach us.', ENDED = 'A vote is deleted 30 days after check-out. If yours is newer, the link may have lost its last letters on the way: ask for it again.';
  function press(k, e) {
    var now = picks(), at = now.indexOf(k);
    ME.p = (at >= 0 ? now.filter(function (x) { return x !== k; }) : now.concat(k)).sort(function (a, b) { return a - b; });
    if (!ME.d) ME.d = number();
    dirty = true; lost = ''; if (human(e)) pressed = true;
    remember(); drawVote(); cast();
  }
  async function load() {
    if (looking) return;
    looking = true;
    if (V && !sending && !dirty) ME = store()[ID] || ME;   // the same person may have pressed in a second tab since
    var got = await send('/vote?id=' + encodeURIComponent(ID) + (ME.k ? '&d=' + ME.d : ''));   // its number only once its vote is in: a number the store has just not found stays unknown for a minute
    looking = false;
    if (got.status === 200 && got.a.hotels) {
      if (V && (sending || dirty)) return;
      if (V) { take(got.a, got.a.you || [], true); drawVote(); } else open(got.a);
      // The last press never arrived, or the store lost it. A change of the last two minutes is not doubted: the store may still answer the one before.
      if (ME.d && (!alike(ME.k || [], picks()) || (!alike(got.a.you || [], picks()) && !(Date.now() - ME.t < LATE)))) { dirty = true; cast(); drawVote(); }
      return true;
    }
    if (V) return;
    if (got.status === 404) ended('This vote has ended', ENDED);
    else ended('The vote did not open', 'We could not read it just now. It is still there: please try again.');
  }

  // ---- presses ----
  form.addEventListener('submit', function (e) { e.preventDefault(); if (!running) make(e); });
  form.addEventListener('input', function (e) { if (running) return; free(); msg(''); e.target.removeAttribute('aria-invalid'); if (e.target.classList.contains('gv-h')) note(e.target); });
  $('gv-in').addEventListener('change', function () { var i = this.value; if (i && !($('gv-out').value > i)) $('gv-out').value = addDays(i, 2); });
  $('gv-add').addEventListener('click', function () { if (boxes().length < VOTE.max) { line().focus(); count8(); free(); } });
  $('gv-lines').addEventListener('paste', function (e) {
    var b = e.target.closest('.gv-h'), t = e.clipboardData ? e.clipboardData.getData('text') : '', L = t.split(/[\r\n]+/).map(function (x) { return x.replace(/^\s*(?:[-*\u2022]|\d{1,2}[.)])\s+/, '').replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    if (!b || running || L.length < 2) return;
    e.preventDefault(); free(); msg(''); fill(L, boxes().indexOf(b));
  });
  $('gv-lines').addEventListener('click', function (e) {
    if (running) return;
    var x = e.target.closest('.gv-x'), n = e.target.closest('[data-name]');
    if (x && boxes().length > VOTE.min) { x.parentNode.remove(); count8(); free(); msg(''); }
    if (n) { var b = n.closest('.gv-line').querySelector('.gv-h'); b.value = n.getAttribute('data-name').slice(0, 120); note(b); free(); msg(''); if (!document.querySelector('.gv-name')) { if (form.requestSubmit) form.requestSubmit(); else $('gv-go').click(); } }
  });
  $('gv-copy').addEventListener('click', async function () {
    var ok = false, u = $('gv-url');
    try { await navigator.clipboard.writeText(link()); ok = true; } catch (x) { u.focus(); u.select(); try { ok = document.execCommand('copy'); } catch (y) { ok = false; } }
    $('gv-copied').textContent = ok ? 'Copied. Paste it into your group chat.' : 'Copy the link from the box.';
  });
  $('gv-url').addEventListener('focus', function () { this.select(); });
  $('gv-vote').addEventListener('click', function (e) {
    var b = e.target.closest('.gv-pick');
    if (b) return press(Number(b.getAttribute('data-k')), e);
    if (e.target.id === 'gv-again') { dirty = true; cast(); drawVote(); }
    if (e.target.id === 'gv-retry') { $('gv-wait').textContent = 'One moment\u2026'; load(); }
  });
  ['click', 'auxclick'].forEach(function (t) { $('gv-vote').addEventListener(t, function (e) { if ((t === 'click' || e.button === 1) && e.target.closest('[data-go]') && human(e)) count('try_go:vote'); }); });
  // Leaving with a press still under way: the browser takes it along. The count is read again while somebody looks at it, and at once when they come back to it.
  window.addEventListener('pagehide', function () { if ((dirty || sending) && ME && ME.d && navigator.sendBeacon) navigator.sendBeacon(API + '/vote/cast', JSON.stringify({ id: ID, d: ME.d, picks: picks() })); });
  var insight = function () { return !!V && document.visibilityState === 'visible' && !sending && !dirty; };
  document.addEventListener('visibilitychange', function () { if (insight()) { touched = Date.now(); load(); } });
  setInterval(function () { if (insight() && Date.now() - touched < REST) load(); }, AGAIN);
  ['pointerdown', 'keydown', 'wheel'].forEach(function (t) { document.addEventListener(t, function () { var rested = Date.now() - touched >= REST; touched = Date.now(); if (rested && insight()) load(); }, { passive: true }); });

  // ---- open ----
  (function () {
    var q = new URLSearchParams(location.search), v = q.get('v');
    if (v !== null) {
      ID = v.toLowerCase().replace(/[^a-z2-9]/g, ''); ME = store()[ID] || {};
      var known = !!ME.n;
      if (ID.length !== 12) return ended('This vote has ended', ENDED);
      load().then(function (ok) { if (ok && !known) count('vote_open'); });
      return;
    }
    var soon = new Date(), now = ymd(new Date()), i = q.get('in') || '', o = q.get('out') || '', a = q.get('adults') || '', c = (q.get('cur') || '').toUpperCase(), D = /^20\d\d-\d\d-\d\d$/;
    soon.setDate(soon.getDate() + 21);
    if (!D.test(i) || i < now) i = ymd(soon);
    $('gv-in').min = $('gv-out').min = now; $('gv-in').value = i; $('gv-out').value = D.test(o) && o > i ? o : addDays(i, 2);
    if (/^[1-6]$/.test(a)) $('gv-adults').value = a;
    if (list.indexOf(c) >= 0) S.cur = c;
    for (var k = 0; k < 3; k++) line();
    fill(q.getAll('hotel').slice(0, 30).map(function (h) { return h.replace(/\s+/g, ' ').trim(); }).filter(Boolean), 0);
    var B = boxes(); if (B[0].value && !B[1].value) { lone = B[1]; note(lone, 'Add at least one more hotel.'); }
    count8(); count('try_view:vote');
  })();
})();
