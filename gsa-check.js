// gsa-check.js: the check on /gsa-hotel-rates-per-diem-check. WRITTEN BY scripts/per_diem_page.py from landing/public/hotel-price-checker.html, scripts/trip_list_app.js and
// scripts/paste_link_read.js (the lifted parts), scripts/answer_offer_app.js, scripts/per_diem_read.js and scripts/per_diem_app.js: edit those, never this file.
(function () {
  var form = document.getElementById('gh-form');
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
      var p = new URLSearchParams({ hotel: as ? as.h : r.h, checkIn: r.i, checkOut: r.o, adults: String(S.adults), currency: S.cur, gl: (as && as.g) || gl, web: '1', rm: '2', oc: '1', nr: '1', sn: '1', ow: '1', fh: '1', src: 'gsa', ref: refCat, ls: landNow() });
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
  function between(a, b) { return Math.round((parseYmd(b) - parseYmd(a)) / 864e5); }
  // ---- the link reader of /paste-a-booking-com-link, in a room of its own (it has names the checker has too) ----
  var readLink = (function () {
    // ---- reading a pasted link (scripts/paste_link_read.js; its cases: scripts/paste-link-test.mjs) ----
    // The hotel's name, town, nights and adults, taken from the letters of the link itself. The link is not opened and not sent anywhere.
    // readLink(text) gives { site, hotel, in, out, start, adults, people, rooms, kids, why, cut, more, mute }. adults is for ONE room (the check looks up one room for 1 to 6 adults); people, rooms and kids
    // are what the link says (0 when it does not). start is the check-in of a link that has no check-out. hotel is '' when the link does not name it; why says which kind of link that is:
    //   'none' no link in the text, 'short' a share link without a name, 'list' a page with many hotels, 'home' a holiday home site, 'noname' any other.
    // cut: the link ends in the middle of a word. more: the other hotels of a text with several links, each read like the first. mute: how many of its links to booking sites name no hotel.
    // readLink.has(t): a whole link stands in t, with https or without it. readLink.begun(t): one is being typed.
    // readLink.same(x, y, address): x and y can be the same hotel. readLink.apart(L, o): what these links hold and the page does not check.
    var SITES = [['booking', 'Booking.com'], ['expedia', 'Expedia'], ['hotels', 'Hotels.com'], ['agoda', 'Agoda'], ['trip', 'Trip.com'], ['priceline', 'Priceline'], ['kayak', 'KAYAK'], ['momondo', 'momondo'], ['hotelscombined', 'HotelsCombined'],
      ['trivago', 'trivago'], ['tripadvisor', 'Tripadvisor'], ['orbitz', 'Orbitz'], ['travelocity', 'Travelocity'], ['cheaptickets', 'CheapTickets'], ['hotwire', 'Hotwire'], ['ebookers', 'ebookers'], ['wotif', 'Wotif'], ['google', 'Google'],
      ['marriott', 'Marriott'], ['hilton', 'Hilton'], ['hyatt', 'Hyatt'], ['airbnb', 'Airbnb'], ['vrbo', 'Vrbo'], ['super', 'Super.com'], ['vio', 'Vio.com'], ['ihg', 'IHG'], ['wyndhamhotels', 'Wyndham'], ['bestwestern', 'Best Western'], ['choicehotels', 'Choice Hotels']];
    var STATE = /-(alabama|alaska|arizona|arkansas|california|colorado|connecticut|delaware|florida|georgia|hawaii|idaho|illinois|indiana|iowa|kansas|kentucky|louisiana|maine|maryland|massachusetts|michigan|minnesota|mississippi|missouri|montana|nebraska|nevada|new-hampshire|new-jersey|new-mexico|new-york|north-carolina|north-dakota|ohio|oklahoma|oregon|pennsylvania|rhode-island|south-carolina|south-dakota|tennessee|texas|utah|vermont|virginia|washington|west-virginia|wisconsin|wyoming|ontario|quebec|british-columbia|alberta|manitoba|saskatchewan|nova-scotia|new-brunswick)$/;
    var EXPEDIAS = /^(?:expedia|orbitz|travelocity|cheaptickets|ebookers|wotif|hotwire|hotels|lastminute)$/;
    var LANDS = /-(?:united-states-of-america|united-states|usa|united-kingdom|england|scotland|wales|ireland|france|germany|spain|italy|portugal|greece|netherlands|belgium|austria|switzerland|croatia|turkey|turkiye|czech-republic|czechia|hungary|poland|denmark|sweden|norway|finland|iceland|canada|mexico|dominican-republic|puerto-rico|jamaica|bahamas|aruba|costa-rica|brazil|argentina|chile|peru|colombia|japan|south-korea|china|taiwan|hong-kong-sar|hong-kong|macau|thailand|vietnam|indonesia|malaysia|singapore|philippines|india|sri-lanka|maldives|united-arab-emirates|qatar|israel|egypt|morocco|south-africa|kenya|australia|new-zealand|fiji|etats-unis(?:-d-?amerique)?|royaume-uni|angleterre|ecosse|irlande|allemagne|espagne|italie|grece|pays-bas|belgique|autriche|suisse|croatie|turquie|republique-tcheque|tchequie|hongrie|pologne|danemark|suede|norvege|finlande|islande|mexique|republique-dominicaine|porto-rico|jamaique|bresil|argentine|perou|colombie|japon|coree-du-sud|chine|thailande|indonesie|malaisie|singapour|emirats-arabes-unis|egypte|maroc|tunisie|afrique-du-sud|australie|nouvelle-zelande|martinique|guadeloupe|espana|estados-unidos(?:-de-america)?|reino-unido|inglaterra|escocia|irlanda|francia|alemania|italia|grecia|paises-bajos|belgica|suiza|croacia|turquia|republica-checa|chequia|hungria|polonia|dinamarca|suecia|noruega|finlandia|islandia|republica-dominicana|brasil|corea-del-sur|tailandia|malasia|singapur|emiratos-arabes-unidos|egipto|marruecos|tunez|sudafrica|nueva-zelanda)$/;   // the second and third line: fr.hotels.com, es.hotels.com
    var LOWER = /^(?:a|an|and|at|by|e|de|del|della|der|des|di|du|do|da|dos|das|el|en|et|for|in|la|las|le|les|los|of|on|the|to|und|y)$/, UPPER = /^(?:jw|mgm|ihg|nh|nyc|ny|la|dc|usa|uk|rsa|ac|w|ii|iii|iv|vi|vii|citizenm|yotel|sls|nyx|h10|cbd|nw|ne|sw|se)$/;
    var FULL = { citizenm: 'citizenM', yotel: 'YOTEL' };
    // "hotel-de-l-europe", "villa-d-este": a French or Italian l' or d' lost its mark in the link.
    var ELIDED = /(^|(?:^| )(?:de|du|et|\u00e0|a|sur|sous|h[o\u00f4]tel|auberge|ch[a\u00e2]teau|villa|domaine|manoir|relais|logis|clos|casa|ca|palais|palazzo|r[e\u00e9]sidence|hostellerie) )([LlDd]) (?=[aeiouyh\u00e9\u00e8\u00ea][a-z\u00e0-\u00ff]{2})/gi;
    function nameFrom(slug) {
      var x = slug;
      try { x = decodeURIComponent(slug); } catch (e) { /* a broken escape: as it stands */ }
      var W = x.replace(/[-_+\s]+/g, ' ').replace(/[<>"{}|\\^`]/g, '').trim().split(' ');
      return W.map(function (w, n) {
        if (/[A-Z\u00c0-\u00de]/.test(w)) return w;   // the site wrote it with capitals: as it is
        if (FULL[w]) return FULL[w];
        if (n && LOWER.test(w)) return w;
        return UPPER.test(w) && !(LOWER.test(w) && !n) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1);
      }).join(' ').replace(/\b(las) (?=vegas)|\b(los) (?=angeles|cabos)|\b(la) (?=jolla|quinta|jolla|paz|spezia|rochelle)|\b(el) (?=paso)|\b(des) (?=moines)|\b(san|santa|new|saint|st) (?=\S)/gi, function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).replace(/ (\S+) S (?=\S)/g, ' $1\u2019s ').replace(/^(\S+) S (?=\S)/, '$1\u2019s ').replace(ELIDED, function (m, a, l) { return a + (a ? l.toLowerCase() : 'L' === l.toUpperCase() ? 'L' : 'D') + '\u2019'; }).slice(0, 110);
    }
    function pad(n) { return (n < 10 ? '0' : '') + Number(n); }
    // 2027-02-12, 2027-2-12, 20270212, 2027/02/12, 2027_02_12. Day and month alone are a guess: 02/12/2027 is read only when one of them is above 12, or on a site that writes one way.
    function dayOf(s, us) {
      s = String(s || ''); var m = /^(20\d\d)[-\/_.]?(\d\d?)[-\/_.]?(\d\d?)(?!\d)/.exec(s), y, a, b;
      if (m) { y = +m[1]; a = +m[2]; b = +m[3]; }
      else {
        m = /^(\d\d?)[-\/.](\d\d?)[-\/.](20\d\d)$/.exec(s); if (!m) return '';
        y = +m[3]; a = +m[1]; b = +m[2];
        if (a > 12 || us === false) { var t = a; a = b; b = t; } else if (b <= 12 && us !== true) return '';
      }
      var d = new Date(y, a - 1, b);
      return a >= 1 && a <= 12 && d.getMonth() === a - 1 && d.getDate() === b ? y + '-' + pad(a) + '-' + pad(b) : '';
    }
    function laterBy(s, n) { var p = s.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2] + n); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
    // Mail and chat programs break a long link with a line or a space, often in the middle of a word. What follows is joined again when it can only be the link's own rest:
    // it holds "&name=", is a long run of letters and digits no language writes, or is a piece of a path. l: the link so far, x: the next piece without a blank in it, line: it stands on a new line.
    function goesOn(l, x, line) {
      if (/:\/\/|^www\./i.test(x) || NAMED.test(x) || !/^[\w%&?;#=.,:+~\/-]+[)\].!'\u2019]*$/.test(x)) return false;
      if (/^[&?;#=][\w%-]/.test(x)) return true;
      if (/[&;][\w.%-]+=/.test(x)) return true;
      if (/[-_=&%]$/.test(l) && /^[\w%][\w%.,:+-]*(?:$|[=&?#;])/.test(x) && (/^\d|[-=&_]|\.html?/i.test(x) || /[=%]$/.test(l))) return true;
      if (/^-\w/.test(x) && /[=&]|\.html?|-\w+-/i.test(x)) return true;
      if (!/\.html?(?:[?#;]|$)|\.h\d+\.|\?/i.test(l) && (/^[\w%.,-]*(?:\/[\w%.,-]+)*\.(?:html?|h\d+\.[\w-]+)(?:[?#;]|$)/i.test(x) || (line && !/\/share-/i.test(l) && /^[\w%,.]+(?:-[\w%,.]+){2,}(?:\/|$)/.test(x)))) return true;
      if (x.length > 24 && /\d/.test(x) && /[A-Za-z]/.test(x) && !/[.,:]./.test(x)) return true;
      if (/\/(?:adults|rooms|children|to|from)\/|^[\w-]*\/\d+adults?\b|\/20\d\d-\d\d-\d\d(?:\/|$)/i.test(x)) return true;
      return /[?&;]/.test(l) && /[a-z_]$/i.test(l) && /^[\w%.,:+-]*=[\w%.,:+-]+$/.test(x);
    }
    // A program that breaks at a fixed width leaves lines of one length: all of them belong to the link, and so does the shorter one after them.
    function unwrap(t) {
      var A = t.split(/\r?\n/).map(function (x) { return x.replace(/\s+$/, ''); }), out = [], alone = function (x) { return x && !/\s|:\/\//.test(x) && !NAMED.test(x); };
      for (var k = 0; k < A.length; k++) {
        var x = A[k], w = x.length, n = 0;
        if (w > 28 && readLink.begun(x.split(/\s/).pop())) {
          while (alone(A[k + 1]) && A[k + 1].length === w) { x += A[++k]; n++; }
          if (n && alone(A[k + 1]) && A[k + 1].length < w) x += A[++k];
        }
        out.push(x);
      }
      return out.join('\n');
    }
    function whole(t) {
      for (var n = 0, m, end, x; n < 40; n++) {
        m = LINK.exec(t) || BARE.exec(t); if (!m) return t;
        end = m.index + m[0].length; x = /^\s+([^\s<>"\u201c\u201d]+)/.exec(t.slice(end));
        if (!x || !goesOn(m[1] || m[0], x[1], /^\s*[\r\n]/.test(t.slice(end)))) return t;
        t = t.slice(0, end) + t.slice(end).replace(/^\s+/, '');
      }
      return t;
    }
    // An address without https counts only with an ending that addresses have: "St.Regis/Boston" is a name.
    var ENDS = '(?:com|net|org|info|biz|travel|hotels?|eu|co|de|fr|es|it|pt|nl|be|ch|at|uk|ie|us|ca|au|nz|jp|kr|in|sg|hk|th|br|mx|se|no|dk|fi|pl|cz|gr|tr|ae)';
    var LINK = /https?:\/\/[^\s<>"\u201c\u201d]+/i, HOST = '(?:[a-z0-9-]+\\.)+' + ENDS + '\\/', BARE = new RegExp('(?:^|[^\\w\\/@.=%-])(' + HOST + '[^\\s<>"]+)', 'i');
    var NAMED = new RegExp('(?:^|[^\\w\\/@.=%-])(?:www\\.[a-z0-9.-]+\\/|' + HOST + ')[^\\s]', 'i');
    readLink.has = function (t) { return /https?:\/\/[^\s\/]+\/\S/i.test(t) || NAMED.test(t); };
    readLink.begun = function (t) { return /https?:\/\//i.test(t) || NAMED.test(t); };
    // Every link of a text, cut where the next one begins: also behind a comma, a bullet, "2." or with nothing between. A link inside a link stays where it is.
    var START = new RegExp('(^|[^=\\/%])(?=https?:\\/\\/)|(^|[\\s,;|()<>\\[\\]"\u201c\u201d\u2022\u00b7*]|(?:^|\\s)\\d\\d?[.)])(?=(?:www\\.[a-z0-9.-]+\\/|(?:[a-z0-9-]+\\.)*(?:' + SITES.map(function (s) { return s[0]; }).join('|') + ')\\.[a-z]{2,6}(?:\\.[a-z]{2})?\\/)[^\\s])', 'gi');
    function links(t) { return t.replace(START, '$1$2\u0001').split('\u0001').slice(1).map(function (x) { var m = (/^https?:/i.test(x) ? LINK : BARE).exec(whole(x)); return m ? (m[1] || m[0]).replace(/[)\].,;|*\u2022\u00b7]+$/, '') : ''; }).filter(Boolean); }
    function bare(s) { return plainly(s).split(',')[0].replace(/\b(?:hotel|hotels|the|and|by)\b/g, ' ').replace(/[^a-z0-9\u0370-\uffff]+/g, ' ').trim(); }
    function readLink(text) {
      var t = String(text || '').replace(/[\u200b-\u200f\u2060\ufeff\u0001]/g, '').trim(), A, r, seen = {}, L, f;
      t = unwrap(t); A = links(t);
      if (A.length < 2) { r = readOneLink(whole(t)); r.more = []; r.mute = 0; return r; }
      L = A.map(readOneLink); f = L[0]; r = L.filter(function (x) { return x.hotel; })[0] || f;
      if (r === f && !r.hotel) r = readOneLink(t.slice(0, t.indexOf(A[0].slice(0, 12))) + A[0]);   // the words before a share link may name it
      // A list for some nights, then one hotel out of it: the nights and the people of the list count for the hotel.
      if (r !== f && !f.hotel) {
        if (!r.in && !r.start) { r.in = f.in; r.out = f.out; r.start = f.start; }
        if (!r.people) { r.adults = f.adults; r.people = f.people; r.rooms = f.rooms; r.kids = f.kids; }
      }
      seen[bare(r.hotel)] = 1;
      r.more = L.filter(function (x) { if (!x.hotel) return false; var k = bare(x.hotel); return seen[k] ? false : (seen[k] = 1); });
      r.mute = r.hotel ? L.filter(function (x) { return !x.hotel && /^(?:short|noname|home)$/.test(x.why) && SITES.some(function (s) { return s[1] === x.site; }); }).length : 0;
      return r;
    }
    // Two names that can be the same hotel: the first word that carries a name (no town, no "Downtown") of one stands in the other. address: the found hotel's, its words are the town.
    function carry(s, A) { var W = plainly(s).split(/[^a-z0-9\u0370-\uffff]+/).filter(function (w) { return w.length > 2 && !/^(?:hotels?|the|and|inn|resort|suites?|downtown|airport|cent(?:er|re)|city|north|south|east|west|beach|midtown|near|old|town)$/.test(w); }), L = W.filter(function (w) { return A.indexOf(w) < 0; }); return L.length ? L : W; }   // a hotel named after its street keeps its name
    readLink.same = function (x, y, address) {
      var A = plainly(address || '').split(/[^a-z0-9\u0370-\uffff]+/), X = carry(x, A), Y = carry(y, A);
      if (!X.length || !Y.length || Y.indexOf(X[0]) >= 0 || X.indexOf(Y[0]) >= 0) return true;
      var run = function (s) { return plainly(s).replace(/[^a-z0-9\u0370-\uffff]+/g, ''); };   // many links write the name in one word: novotelkoelncity
      var inside = function (w, s) { return w.length > 3 && A.indexOf(w) < 0 && run(s).indexOf(w) >= 0; };
      return inside(X[0], y) || inside(Y[0], x);
    };
    // What a link holds and the page does not check (more rooms, children, another party, other nights), each thing said once. o: { adults, in, out, page: 'This page checks', day: a date in words }.
    readLink.apart = function (L, o) {
      var some = function (n, one, more) { return n + ' ' + (n === 1 ? one : more || one + 's'); }, and = function (a) { return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]; }, said = [], one = L.length === 1;
      var the = function (R) { return R.length > 2 ? ' ' + R.length + ' of your links are' : R.length > 1 ? ' The links for ' + and(R.map(function (r) { return r.hotel || r.as || 'a hotel without a name'; })) + ' are' : ' The link ' + (!(R[0].hotel || R[0].as) || one && !o.name ? '' : 'for ' + (R[0].hotel || R[0].as) + ' ') + 'is'; };
      var groups = function (key) { var G = []; L.forEach(function (r) { var k = key(r), g; if (!k) return; g = G.filter(function (x) { return x.k === k; })[0]; if (g) g.R.push(r); else G.push({ k: k, R: [r] }); }); return G; };
      var P = groups(function (r) { return r.rooms > 1 || r.kids > 0 || r.people > 0 && r.people !== o.adults ? and([r.rooms > 1 ? some(r.rooms, 'room') : '', r.people ? some(r.people, 'adult') : '', r.kids ? some(r.kids, 'child', 'children') : ''].filter(Boolean)) : ''; });
      P.forEach(function (g) { said.push(the(g.R) + ' for ' + g.k + '.'); });
      var kids = Math.max.apply(null, [0].concat(L.map(function (r) { return r.kids || 0; })));
      if (P.length) said.push(' ' + o.page + ' one room for ' + some(o.adults, 'adult') + (kids ? ', without the ' + (kids === 1 ? 'child' : 'children') : '') + '.');
      var N = o.in && o.out ? groups(function (r) { return r.in && r.out && (r.in !== o.in || r.out !== o.out) ? o.day(r.in) + ' to ' + o.day(r.out) : ''; }) : [];
      N.forEach(function (g) { said.push(the(g.R) + ' for other nights, ' + g.k + '.'); });
      if (N.length) said.push(' ' + o.page + ' ' + o.day(o.in) + ' to ' + o.day(o.out) + '.');
      return said.join('');
    };
    // Said for every link: cut off, and other links in the text that name no hotel.
    readLink.also = function (r) { return (r.cut || r.more.some(function (x) { return x.cut; }) ? ' The link looks cut off, so check the nights and the people.' : '') + (r.mute ? ' ' + (r.mute === 1 ? 'One more link in your text names no hotel: type its' : r.mute + ' more links in your text name no hotel: type their') + ' name.' : ''); };
    function readOneLink(text) {
      var r = { site: '', hotel: '', in: '', out: '', start: '', adults: 0, people: 0, rooms: 0, kids: 0, why: '', cut: false, more: [] }, t = text;
      var m = LINK.exec(t) || BARE.exec(t);
      if (!m) { r.why = 'none'; return r; }
      var u, raw = (m[1] || m[0]).trim().replace(/[)\].,;!'\u2019]+$/, '').replace(/&amp;/g, '&');
      try { u = new URL(/^https?:/i.test(raw) ? raw : 'https://' + raw); } catch (e) { r.why = 'none'; return r; }
      // It ends in the middle: behind =, inside a name (&group_adu) or inside a day (checkin=2027-02-1). Half a day is no day. A long code that ends with = is whole. A last & is no sign: Booking.com's own links out of a list end with one.
      r.cut = /[-%]$|[?&;][^=&;]+=$/.test(raw) || /[?&;][^=&;?#]*=[^#]*[&;][a-z_]{2,}$/i.test(raw) || /=20\d\d(?:-\d{0,2}|-\d\d-\d?)$/.test(raw);
      if (r.cut) raw = raw.replace(/=20\d\d(?:-\d{0,2}|-\d\d-\d?)$/, '=');
      // A link inside a link: a search result, a mail program's safety link, Facebook's way out.
      for (var k = 0; k < 3; k++) {
        var inner = ['url', 'q', 'u', 'pcurl', 'adurl', 'continue', 'link', 'target', 'murl'].map(function (p) { return u.searchParams.get(p) || ''; }).filter(function (x) { return /^https?:\/\/[^\/]+\/./i.test(x); })[0];
        if (!inner) break;
        try { u = new URL(inner); } catch (e) { break; }
      }
      var host = u.hostname.toLowerCase().replace(/^(?:www|m|mobile|secure|[a-z]{2}|[a-z]{2}-[a-z]{2})\.(?=[^.]+\.)/, ''), base = host.replace(/\.(?:com?|org|net)?\.?(?:deals|travel|[a-z]{2,4})$/, '').split('.').pop();
      if (host === 'trip.com') base = 'trip'; else if (host === 'g.co' || /^(?:maps\.app\.)?goo\.gl$/.test(host)) base = 'google';
      var known = SITES.filter(function (s) { return s[0] === base; })[0], path = u.pathname, q = {}, get = function () { for (var n = 0; n < arguments.length; n++) if (q[arguments[n]]) return q[arguments[n]]; return ''; };
      r.site = known ? known[1] : host;
      u.searchParams.forEach(function (v, p) { p = p.toLowerCase().replace(/[-_\[\]]/g, ''); if (!q[p]) q[p] = v.trim(); });
      if (u.search.indexOf(';') > 0) new URLSearchParams(u.search.replace(/;/g, '&')).forEach(function (v, p) { p = p.toLowerCase().replace(/[-_\[\]]/g, ''); if (!q[p]) q[p] = v.trim(); });   // older Booking.com links part their words with ;
      if (u.hash.indexOf('=') > 0) new URLSearchParams(u.hash.slice(1).replace(/^.*\?/, '')).forEach(function (v, p) { p = p.toLowerCase().replace(/[-_]/g, ''); if (!q[p]) q[p] = v.trim(); });

      // ---- the nights and the adults ----
      var us = /^(?:marriott|hilton|hyatt|ihg|wyndhamhotels|bestwestern|choicehotels)$/.test(base) || (EXPEDIAS.test(base) && /\.com$/.test(host)) ? true : EXPEDIAS.test(base) && /\.(?:uk|au|nz|ie|in|fr|de|es|it)$/.test(host) ? false : null;
      r.in = dayOf(get('checkin', 'chkin', 'checkindate', 'arrival', 'arrivaldate', 'arrive', 'fromdate', 'startdate', 'datein', 'datefrom', 'from', 'ci'), us);
      r.out = dayOf(get('checkout', 'chkout', 'checkoutdate', 'departure', 'departuredate', 'depart', 'todate', 'enddate', 'dateout', 'dateto', 'to', 'co'), us);
      if (!r.in && q.checkinyear && q.checkinmonth && q.checkinmonthday) { r.in = dayOf(q.checkinyear + '-' + pad(q.checkinmonth) + '-' + pad(q.checkinmonthday)); r.out = dayOf(q.checkoutyear + '-' + pad(q.checkoutmonth) + '-' + pad(q.checkoutmonthday)); }
      var span = /\/(20\d\d-\d\d-\d\d)\/(20\d\d-\d\d-\d\d)(?:\/(\d\d?)adults?)?/.exec(path) || /\/from\/(20\d{6})\/to\/(20\d{6})(?:.*\/adults\/(\d\d?))?/.exec(path) || /;dr-(20\d{6})-(20\d{6})(?:.*;rc-\d-(\d\d?))?/.exec(u.search) || /(20\d\d_\d\d_\d\d)_(20\d\d_\d\d_\d\d)/.exec(get('staydates'));
      if (span) { r.in = dayOf(span[1]); r.out = dayOf(span[2]); r.adults = +span[3] || 0; }
      var los = parseInt(get('los', 'nights', 'numberofnights', 'lengthofstay'), 10);
      if (r.in && !r.out && los >= 1 && los <= 30) r.out = laterBy(r.in, los);
      if (r.in && !r.out) r.start = r.in;
      if (!r.in || !r.out || r.out <= r.in) r.in = r.out = '';
      // Who travels. Some sites write every room by itself (rm1=a2:c7&rm2=a2, adults=2,2, room1NumAdults=2), the others all people together.
      var each = [], num = function (v) { var x = /^(\d\d?)(?!\d)/.exec(v); return x ? +x[1] : 0; }, some = function (v) { return /^\d+(?:_\d+)?(?:,\d+(?:_\d+)?)*$/.test(v) ? v.split(',') : []; };
      for (k = 1; k < 10; k++) {
        if ((m = /^a(\d\d?)((?::c\d+)*)$/.exec(q['rm' + k] || ''))) { each.push(+m[1]); r.kids += m[2] ? m[2].split(':').length - 1 : 0; }
        else if (num(q['room' + k + 'numadults'] || '')) { each.push(num(q['room' + k + 'numadults'])); r.kids += num(q['room' + k + 'numchildren'] || ''); }
      }
      var crowd = get('groupadults', 'adults', 'adult', 'numadults', 'numberofadults', 'noofadults', 'guests', 'qadlt'), young = get('groupchildren', 'children', 'qchld', 'child', 'kids', 'numchildren', 'numberofchildren', 'noofchildren', 'childrencount');
      if (!each.length && /,/.test(crowd)) each = some(crowd).map(Number);
      if (each.length) { r.rooms = each.length; r.people = each.reduce(function (a, b) { return a + b; }, 0); r.adults = each[0]; }
      else {
        r.rooms = num(get('norooms', 'rooms', 'numrooms', 'numberofrooms', 'noofrooms', 'roomcount', 'crn', 'qrms')) || +(/\/(\d)rooms?(?:\/|$|\?)/.exec(path) || /\/rooms\/(\d\d?)(?:\/|$)/.exec(path) || /;rc-(\d)-\d/.exec(u.search) || [])[1] || 0;
        var per = num(get('numadultsperroom')); r.people = per ? per * (r.rooms || 1) : num(crowd) || r.adults;
        r.adults = per || Math.ceil(r.people / (r.rooms || 1));
      }
      if (!r.kids) r.kids = /[,_]/.test(young) ? some(young).length : num(young) || +(/\/(\d)children/.exec(path) || /\/children\/(\d)(?:\/|$)/.exec(path) || [])[1] || 0;
      if (r.adults > 6) r.adults = 6;
      // Nights and people read: a link that ends in some other name lost nothing we would check.
      if (r.cut && r.in && r.out && r.people) { var end = (/[?&;]([a-z_]{2,})=?$/i.exec(raw) || [])[1] || ''; r.cut = !!end && ['group_adults', 'group_children', 'no_rooms', 'adults', 'children', 'rooms', 'rm1', 'rm2'].some(function (w) { return w.indexOf(end.toLowerCase()) === 0; }); }

      // ---- the hotel ----
      var town = '', slug = '', hit = function (re) { return (m = re.exec(path)); };
      if (base === 'booking') {
        if (hit(/^\/hotel\/[a-z]{2}\/([^\/]+?)(?:\.[a-z]{2}(?:-[a-z]{2,4})?)?\.html/i)) slug = m[1];
        else if (/^\/share-/i.test(path)) r.why = 'short';
        else if (/^\/searchresults/i.test(path)) { if (/hotel/i.test(get('desttype')) && q.ss) slug = q.ss; else r.why = 'list'; }
      } else if (EXPEDIAS.test(base) && hit(/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?([^\/]+)\.h\d+\./i)) {
        slug = m[1];
        var cut = /^(.+?)-(?:Hotels?|Hoteles|H\u00f4tels?|Hoteis|Hot\u00e9is|Alberghi|Hotell?er|Motels?|Resorts?|Aparthotels?|Inns?|Vacation-Rentals?)-(.+)$/.exec((function () { try { return decodeURIComponent(slug); } catch (e) { return slug; } })());
        if (cut) { town = nameFrom(cut[1]); slug = cut[2]; }
      } else if (base === 'hotels' && hit(/^\/(?:[a-z]{2}\/)?ho\d+\/([^\/]{4,})/i)) slug = once(m[1].replace(LANDS, ''));
      else if (base === 'agoda' && hit(/^\/(?:[a-z]{2}-[a-z]{2}\/)?([^\/]+)\/hotel\/([^\/]+?)-[a-z]{2}\.html/i)) { slug = m[1]; town = nameFrom(m[2].replace(/-[a-z]{2}$/, /-(?:us|ca|au)\.html/i.test(path) ? '' : '$&')); }
      else if (base === 'trip' && hit(/\/hotels\/([a-z-]+?)-hotel-detail-\d+\/([^\/]+)/i)) { slug = m[2]; town = nameFrom(m[1]); }
      else if (base === 'priceline' && hit(/^\/hotel-deals\/h\d+\/[^\/]+\/[^\/]+\/([^\/]+)\/([^\/]+?)(?:\.html)?$/i)) { slug = m[2]; town = nameFrom(m[1]); }
      else if (/^(?:kayak|momondo|hotelscombined)$/.test(base) && hit(/\/(?:hotels|hoteles|hoteis|hotel)\/([^\/]+?)(?:-[cp]\d+)?-h\d+(?:-details)?(?:\/|$|;)/i)) {
        var P = m[1].split(',');
        if (P.length > 2 && LANDS.test('-' + P[P.length - 1].toLowerCase())) P.pop();
        if (P.length > 2 && /^[A-Z]{2}$/.test(P[P.length - 1])) P.pop();   // Las Vegas,NV
        if (P.length > 1) town = nameFrom(P.pop());
        slug = P.join('-');
      } else if (base === 'trivago' && (hit(/\/oar\/(?:hotel-)?([^\/]+)/i) || hit(/^\/hotels\/[^\/]+\/\d+_([^\/]+)/i))) { slug = m[1]; if ((m = /^\/hotels\/[a-z-]+_[a-z0-9]+_([a-z-]+)\//i.exec(path))) town = nameFrom(m[1]); }
      else if (base === 'tripadvisor' && hit(/Hotel_Review-g\d+-d\d+-(?:Reviews-|r\d+-)(?:or\d+-)?([^-]+)-([^-.]+)/)) { slug = m[1]; town = nameFrom(m[2]).split(' ').slice(0, 3).join(' '); if (/_/.test(m[2])) town = ''; }
      else if (base === 'marriott' && hit(/\/hotels\/(?:travel\/)?[a-z0-9]{5}-([a-z0-9-]+)/i)) slug = m[1];
      else if (base === 'hilton' && hit(/\/hotels\/[a-z0-9]{5,8}-([a-z0-9-]+)/i)) slug = m[1];
      else if (base === 'wyndhamhotels' && !/^\/(?:[a-z]{2}-[a-z]{2}\/)?(?:wyndham-rewards|about-us|hotels|deals|locations)\//i.test(path) && hit(/^\/(?:[a-z]{2}-[a-z]{2}\/)?[a-z0-9-]+\/([a-z.'-]+-[a-z-]+)\/([a-z0-9-]*[a-z]-[a-z0-9-]+)(?:\/|$)/i)) {
        slug = m[2]; var st = STATE.exec(m[1].toLowerCase()), city = nameFrom(st ? m[1].slice(0, st.index) : (m[1] + '-').replace(LANDS, '').replace(/-$/, ''));
        town = st ? (plainly(nameFrom(slug)).indexOf(plainly(city)) < 0 ? city + ', ' : '') + nameFrom(st[1]).replace(/ (?=\S)/g, ' ') : city;
      } else if (base === 'bestwestern' && (hit(/\/book\/hotels-in-([^\/]+)\/([a-z0-9-]+)\/propertycode/i) || hit(/\/book\/hotel\/([^\/]+)\/([a-z0-9-]*[a-z]-[a-z0-9-]+)\/\d/i))) { slug = m[2]; town = nameFrom(m[1]); }
      else if (base === 'hyatt' && (hit(/\/hotel\/[a-z-]+\/([a-z0-9-]+)\/[a-z0-9]{4,6}(?:\/|$)/i) || hit(/\/[a-z]{2}-[A-Z]{2}\/[a-z0-9]{4,6}-([a-z0-9-]+)/))) slug = m[1];
      else if (base === 'google') {
        if (hit(/^\/maps\/place\/([^\/@]+)/)) slug = m[1].split(',')[0];
        else if (q.q && !/^https?:/.test(q.q) && /\/(?:travel|search|maps)/.test(path)) { slug = q.q; if (!/h[o\u00f4]tel|inn|resort|suites|lodge|marriott|hilton|hyatt|hostel|ryokan|palace|hostal|parador|auberge/i.test(slug) || /\bh[o\u00f4]tels\b|\bhoteles\b/i.test(slug)) { slug = ''; r.why = 'list'; } }
      } else if (/^(?:airbnb|vrbo|homeaway|fewo-direkt|abritel)$/.test(base)) r.why = 'home';
      if (!slug && !r.why) slug = get('hotelname', 'propertyname', 'hname');
      if (slug) r.hotel = nameFrom(slug.replace(/\.html?$/i, ''));
      if (r.hotel && !/[A-Za-z\u00c0-\uffff]{2}/.test(r.hotel)) r.hotel = '';
      if (r.hotel && town && plainly(r.hotel).indexOf(plainly(town)) < 0) r.hotel = (r.hotel + ', ' + town).slice(0, 120);
      if (!r.hotel) {
        // The words a phone's share button puts around a link that names nothing: "Check out Hotel Boss on Booking.com!"
        var around = t.replace(m0(t), ' ').replace(/\s+/g, ' ').trim(), w = /(?:check out|found|look at|see|stay at|book)\s+(?:this (?:hotel|place|property)[:,]?\s+)?(.{3,90}?)\s+(?:on|at|with|via|through)\s+(?:booking|expedia|hotels\.com|agoda|trip\.com|priceline|kayak|trivago|hopper)/i.exec(around);
        if (w && /^(?:[\u201c"'(]?[A-Z0-9\u00c0-\u00de\u0370-\uffff]|citizenM|the [A-Z])/.test(w[1]) && !/\b(?:found|saw|booked|sent|shared|liked|likes|wants?|has|is|was|more|it|this|that)$/.test(w[1]) && !/^(?:this|a|an|the|my)\b(?!\s+[A-Z])/.test(w[1]) && !/^(?:[Ii]|[Ww]e|[Yy]ou|[Tt]hey|[Ss]?[Hh]e|[Ii]t|[Ww]hat|[Ww]hich|[Ww]here|[Ww]ho|[Hh]ow)(?:['\u2019]\w+)?(?:\s+[a-z]|$)/.test(w[1])) { r.hotel = w[1].replace(/^[\u201c"']|[\u201d"']$/g, '').trim(); r.why = ''; }
        if (!r.hotel) r.hotel = nameBeside(around);
        if (r.hotel) r.why = '';
      } else r.why = '';
      if (!r.hotel && !r.why) r.why = !get('hotelid', 'hotelids', 'propertyid', 'selected') && (/search|results|\/hotels?\/?$|city|region|destination/i.test(path) || /^\/(?:hotels|hoteles)\/[^\/]+-[cp]\d+\//i.test(path)) ? 'list' : 'noname';
      // A share button's link names nothing, but the words around it may: "Hyatt Place Nashville Downtown https://...". The visitor sees the name before pressing.
      if (!r.hotel && /^(?:short|noname)$/.test(r.why)) {
        var c = t.replace(m0(t), ' ').replace(/\s+/g, ' ').trim().replace(/^[^:]*\b(?:found|booked|check|look|see|saw|shar\w+|like|this|here|hotel)\b[^:]*:\s*/i, '').replace(HELLO, '')
          .replace(/[\s,(|\u2013-]*(?:\b(?:on|at|via|from|sur|chez|en)\s+)?(?:booking\.com|expedia(?:\.(?:com|fr|es))?|hotels\.com|agoda(?:\.com)?|trip\.com|priceline(?:\.com)?|kayak(?:\.com)?|trivago|hopper)\)?[!.:]?\s*$/i, '').replace(/^[\s"'\u201c\u2018]+|[\s"'\u201d\u2019:,.!|\u2013-]+$/g, '');
        if (!OURS.test(c) && !SMALL.test(c) && /^[A-Z0-9\u00c0-\u00de]/.test(c) && /[A-Za-z\u00c0-\uffff]{3}/.test(c) && c.length < 90 && c.split(' ').length > 1 && c.split(' ').length < 11 && !/[?!:;]|https?/.test(c)
          && !/\b(?:at|on|is|was|for|with|and|or|to|of|from|found|saw|booked)$/.test(c) && !/^(?:also|then|or|and|maybe|another|compare|try|versus|vs|this|that|these|check|look|see|i|i.m|we|we.re|you|hi|hey|hello|my|our|your|what|which|who|how|is|are|can|could|do|does|book|booked|found|here|it|it.s|please|share|shared|sent|open|click|tap|the (?:link|hotel|property|place|one)|a|an)\b/i.test(c)) { r.hotel = c; r.why = ''; }
      }
      return r;
    }
    // French and Spanish words around a link. OURS: words that say something about it ("Voici le lien", "Este es el enlace"), so they are no hotel's name.
    var OURS = /^[\u00a1\u00bf\s]*(?:j['\u2019]|qu['\u2019]|(?:voici|voil\u00e0|voila|bonjour|bonsoir|salut|coucou|bien s\u00fbr|avec plaisir|parfait|merci|ci-joint|c['\u2019]est|est-ce|cet|ce (?:lien|sera|n)|le (?:lien|m\u00eame|voici)|lien|regarde[zs]?|d\u00e9couvre[zs]?|on (?:a|est|part|sera|va|y|dort|h\u00e9site|pourrait)|quelle?|peux|peut|pouvez|h\u00f4tel (?:trouv\u00e9|vu|r\u00e9serv\u00e9|sur|pour)|hola|buenas|buenos|claro|perfecto|gracias|aqu\u00ed|este|esta|esto|es (?:el|este|un)|el (?:enlace|link|mismo)|enlace|mira|mirad|mire|descubre|hemos|encontr\u00e9|puedes|podr\u00edas|qu\u00e9|cu\u00e1l|cu\u00e1nto|por favor|vamos|somos|hotel (?:encontrado|visto|reservado|para|en)|dates? ?:|fechas? ?:|prix|precio|combien|(?:du|del|le|el|desde el|au|al)? ?\d\d?(?:er)? ?(?:au|al|-|\u2013|et|y|\/) ?\d|(?:(?:le|el) )?\d\d?(?:er)? (?:de )?(?:janv|f\u00e9vr|mars|avr|mai|juin|juil|ao\u00fbt|sept|oct|nov|d\u00e9c|enero|feb|marzo|abr|mayo|junio|julio|agosto|dic)[a-z\u00e9]*|\d\d? (?:nuits?|adultes?|personnes?|enfants?|chambres?|noches?|adultos?|personas?|ni\u00f1[oa]s?|habitaci\u00f3n|habitaciones))(?![\w\u00c0-\u024f-]))/i;
    // The same words may begin a name ("Mon Repos", "Una Hotel Roma"): they are a sentence when the next word is small ("Mon mari l'aime").
    var SMALL = /^(?:Je|Tu|Il|Elle|Nous|Vous|On|Un|Une|Mon|Ma|Mes|Notre|Nos|Votre|Vos|Pour|Que|Qui|Du|Avec|Dans|Et|Cette|Ces|Yo|He|Te|Os|Un|Una|Mi|Mis|Nuestr[oa]|Tus|Para|Con|Del|Y|Les|Los|Las|En|Week-end|Vacances|Vacaciones|S\u00e9jour) [a-z\u00e0-\u00ff]/;
    // "Bonjour ! ", "\u00a1Claro! ", "Voici le lien : ", "Aqu\u00ed tienes el enlace: " in front of a name.
    var HELLO = /^(?:[\u00a1\s]*(?:bonjour|bonsoir|salut|coucou|bien s\u00fbr|avec plaisir|parfait|hola|buenas(?: tardes| noches)?|buenos d\u00edas|claro|perfecto|por supuesto)(?: \u00e0 tous| a todos)?\s*[!,.:]+\s*)*(?:(?:voici|voil\u00e0|ci-joint|aqu\u00ed|este es|esta es|notre h\u00f4tel|nuestro hotel|l['\u2019]h\u00f4tel|el hotel|lien|enlace)[^:]{0,60}:\s*)?/i;
    var OTA = '(?:booking|expedia|hotels\\.com|hoteles\\.com|agoda|trip\\.com|priceline|kayak|trivago|abritel)';
    var SHARED = new RegExp('(?:^|[\\s\u00a1!:.,])(?:d\u00e9couvre[zs]?|regarde[zs]?|voici|voil\u00e0|trouv\u00e9|vu|s\u00e9journe[rz]?(?: au| \u00e0| chez)?|r\u00e9serve[rz]?|descubre|mira(?:d)?|echa un vistazo a|\u00e9chale un vistazo a|encontrado|encontr\u00e9|encontramos|visto|vimos|aqu\u00ed tienes|reserva(?:r)?|al\u00f3jate en)\\s+(?:(?:cet|ce|este)\\s+(?:h\u00f4tel|hotel|h\u00e9bergement|\u00e9tablissement|alojamiento)\\s*[:,]?\\s+)?(?:(?:l[\'\u2019]|le |el |la |au )(?=(?:h[o\u00f4]tel|[A-Z\u00c0-\u00de])))?(.{3,90}?)\\s+(?:sur|via|chez|en|a trav\u00e9s de)\\s+' + OTA, 'i');
    function nameBeside(around) {
      var w = SHARED.exec(around), x = w ? w[1].replace(/^[\u201c\u00ab"'\s]+|[\u201d\u00bb"'\s:,]+$/g, '').trim() : '';
      if (/^h[o\u00f4]tel [A-Z\u00c0-\u00de0-9]/.test(x)) x = 'H' + x.slice(1);
      return x && /^[A-Z0-9\u00c0-\u00de]/.test(x) && x.length > 3 && !OURS.test(x) && !SMALL.test(x) && !/[?!:;]|https?/.test(x) && !/^(?:h[o\u00f4]tel|hostal)$/i.test(x) && !/(?:^|\s)(?:trouv\u00e9|vu|que|qui|de|du|avec|pour|encontrado|visto|con|para|y|et)$/i.test(x) ? x : '';
    }
    // Hotels.com ends its links with the town, also when the name holds it: "hyatt-place-nashville-downtown-nashville" is one Nashville too many.
    function once(slug) {
      var W = slug.split('-'), n, k;
      for (n = 3; n; n--) {
        var end = W.slice(-n).join('-').toLowerCase();
        if (W.length < n * 2 + 1 || /^(?:walla|baden|bora|pago)$/.test(end)) continue;
        for (k = 0; k <= W.length - 2 * n; k++) if (W.slice(k, k + n).join('-').toLowerCase() === end) return W.slice(0, -n).join('-');
      }
      return slug;
    }
    function m0(t) { var m = LINK.exec(t); return m ? m[0] : '\u0000'; }
    function plainly(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
    return readLink;
  })();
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
  // per_diem_read.js: the GSA lodging rate of a ZIP code and a night, and what a list of prices says against it. No page, no network: scripts/per_diem_page.py puts it into
  // landing/public/gsa-check.js, and scripts/per-diem-test.mjs and scripts/gsa_share.mjs read this same file. D is landing/public/data/gsa-lodging-2027.json.
  function gsaRates(D) {
    var by = null, MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    // zips: base-36 steps from the ZIP code before, "s-n" = a run of n more (scripts/gsa_rates.py).
    function open() {
      by = {};
      Object.keys(D.zips).forEach(function (id) {
        var at = 0;
        D.zips[id].split(',').forEach(function (x) { var p = x.split('-'), n = p[1] ? parseInt(p[1], 36) : 0; at += parseInt(p[0], 36); for (var k = 0; k <= n; k++) (by[at + k] = by[at + k] || []).push(id); at += n; });
      });
    }
    // The areas a ZIP code lies in, the lowest rate first: [] when GSA does not list it.
    function areas(zip) {
      if (!/^\d{5}$/.test(zip || '')) return [];
      if (!by) open();
      return (by[+zip] || []).slice().sort(function (a, b) { return Math.min.apply(null, rates(a)) - Math.min.apply(null, rates(b)) || a - b; });
    }
    function rates(id) { var a = D.areas[id]; return a ? a[3] : [D.std, D.std, D.std, D.std, D.std, D.std, D.std, D.std, D.std, D.std, D.std, D.std]; }
    function name(id) { var a = D.areas[id]; return !a ? 'the standard rate' : id === '75' ? 'Washington, DC, and its suburbs' : a[0] + ', ' + a[1]; }   // 75: GSA's "District of Columbia"
    // Alaska, Hawaii and the territories have rates of the Defense Department, not of GSA.
    function far(zip) { return /^(?:99[5-9]|96[789]|00[6-9])\d\d$/.test(zip || ''); }
    function night(id, day) { return day < D.from || day > D.to ? null : rates(id)[+day.slice(5, 7) - 1]; }
    // The nights of a stay, together where the rate is the same and the nights follow each other: [{ first, last, n, rate }].
    function stay(id, days) {
      var out = [];
      days.forEach(function (d) { var r = night(id, d), z = out[out.length - 1]; if (z && z.rate === r) { z.last = d; z.n++; } else out.push({ first: d, last: d, n: 1, rate: r }); });
      return out;
    }
    // "$189 in January and February, $296 from March to June": the year of one area, October first, as GSA's year runs.
    function year(id) {
      var R = rates(id), out = [];
      [9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8].forEach(function (m) { var z = out[out.length - 1]; if (z && z.rate === R[m]) z.to = MON[m]; else out.push({ rate: R[m], from: MON[m], to: MON[m], first: m }); });
      return out;
    }
    // Which of a ZIP code's areas a hotel lies in: the one its address names as its town, else the one with the lowest rate. The page shows the choice whenever there is one.
    function pick(ids, address) {
      var t = String(address || '').toLowerCase(), hit = ids.filter(function (id) { return D.areas[id] && D.areas[id][0].toLowerCase().split(/\s*\/\s*/).some(function (c) { return c && t.indexOf(', ' + c + ',') >= 0; }); });
      return hit.length === 1 ? hit[0] : ids[0];
    }
    return { from: D.from, to: D.to, areas: areas, pick: pick, name: name, far: far, night: night, stay: stay, year: year, rates: rates, meals: function (id) { return D.areas[id] ? D.areas[id][4] : D.stdMeals; }, own: function (id) { return !!D.areas[id]; } };
  }
  // "1 Main Street, Austin, TX 78701, United States" -> "78701"; '' when the address holds no US ZIP code behind a state.
  function zipOf(address) { var m = /\b(?:A[KLRZ]|C[AOT]|D[CE]|FL|G[AU]|HI|I[ADLN]|K[SY]|LA|M[ADEINOST]|N[CDEHJMVY]|O[HKR]|P[AR]|RI|S[CD]|T[NX]|UT|V[AIT]|W[AIVY])\s+(\d{5})(?:-\d{4})?(?:,?\s*(?:USA|United States|U\.S\.A?\.?))?\s*$/.exec(String(address || '').trim()); return m ? m[1] : ''; }
  // One listed price against one rate. pre: its price before taxes, null when the site states one price only (fig). A single price holds the taxes or it does not: the price
  // before taxes is never above it, so at or under the rate is certain, and over it is not.
  function against(row, rate) { return row.pre != null ? (row.pre <= rate ? 'in' : 'over') : row.fig <= rate ? 'in' : 'maybe'; }
  // A whole answer: rows against the rates of the stay (lo and hi, the lowest and the highest of its nights).
  function verdict(rows, lo, hi) {
    var n = function (k, rate) { return rows.filter(function (r) { return against(r, rate) === k; }).length; };
    return { all: rows.length, 'in': n('in', lo), some: n('in', hi) - n('in', lo), maybe: n('maybe', hi), over: n('over', hi), kind: n('in', lo) ? 'in' : n('in', hi) ? 'some' : n('maybe', hi) ? 'maybe' : 'over' };
  }
  // ---- this page's own side (scripts/per_diem_app.js) ----
  // One hotel and its nights, one press: the GSA lodging rate of each night (landing/public/data/gsa-lodging-2027.json, read with scripts/per_diem_read.js) beside every site's listed
  // price before taxes. How a stay is asked (askOnce, check) is the list's own code, lifted by scripts/per_diem_page.py; how an answer is read stands here (reading), because this page
  // measures the price BEFORE taxes, and says for every site whether it stated one.
  // Without a hotel the page answers from GSA's table alone and asks nobody. The work place's ZIP code stays in the browser.
  var MOST = 24, SPAN = 10 * 60 * 1000, FRESH = 30 * 60 * 1000, FIRST = 8, GO = $('gh-go').textContent, RATES = '/data/gsa-lodging-2027.json';
  gl = 'us';   // GSA's rates are for the US: its prices are asked as a traveler in the US sees them, in dollars, whatever language the browser speaks
  var S = { adults: 1, cur: 'USD', seen: {}, card: false };   // the names check() reads
  var G = null, T = null, HAD = [], asked = [], running = false, capped = false, paused = false, open = false;
  // Our own looks (app.js, UB_OURS) are not counted. app.js is a module and runs after this script, so its own switch came too late for the view.
  try { if (/[?&]utm_source=fleet-check\b/.test(location.search)) sessionStorage.setItem('ub_ours', '1'); if (sessionStorage.getItem('ub_ours') === '1') isAuto = true; } catch (x) { /* storage blocked: a visitor like any other */ }

  function keyOf(r) { return [r.h.toLowerCase().replace(/\s+/g, ' ').trim(), r.i, r.o, S.adults, S.cur].join('|'); }
  function save() { /* the list keeps itself in the browser; this page keeps nothing */ }
  function draw() { /* the answer is drawn when it is whole */ }
  // Every question to the price service passes here: at most MOST in ten minutes, a second try counted too. It guards against a runaway page; a person who compares a lot goes on after it.
  function spent() { var now = Date.now(); asked = asked.filter(function (t) { return now - t < SPAN; }); return asked.length; }
  async function ask(p) {
    if (spent() >= MOST || paused) return { status: 599, a: null };
    asked.push(Date.now());
    var got = await askOnce(p);
    if (got.status === 503 && got.a && /paused/.test(got.a.error || '')) paused = true;
    return got;
  }
  // GSA's table, fetched once, at the first press.
  async function table() {
    if (G) return G;
    try { var r = await fetch(RATES + '?v=' + form.getAttribute('data-rates')); if (r.ok) G = gsaRates(await r.json()); } catch (x) { G = null; }
    return G;
  }

  // ---- one answer: every site once, lowest first, by its price before taxes. A site that states one price only stands by that price: before taxes it is never higher ----
  function short(x, n) { x = String(x || '').replace(/\s+/g, ' ').trim(); return x.length > n ? x.slice(0, n - 1).replace(/\s+\S*$/, '') + '\u2026' : x; }
  function reading(a) {
    var backup = a.engine === 'makcorps', f = a.found || {}, own = a.own && !backup ? a.own.source : '';
    var L = sitesDedup((a.sources || []).concat(a.more || [], a.noTaxes || [])).filter(function (s) { return s && !s.country && (s.beforeTax > 0 || s.nightly > 0 || s.allIn > 0); }).map(function (s) {
      var pre = s.beforeTax > 0 ? s.beforeTax : null;
      return { s: s.source, room: short(s.rooms && s.rooms[0], 60), free: s.freeCancellation === true, pre: pre, fig: pre != null ? pre : s.nightly > 0 ? s.nightly : s.allIn, all: pre != null ? s.allIn : null, own: s.source === own, link: s.link || '' };
    }).sort(function (x, y) { return x.fig - y.fig || (x.pre == null) - (y.pre == null); });
    if (!L.length) return null;
    var at = Date.parse(a.checkedAt || '');
    return { cur: a.currency || S.cur, all: true, p: L[0].fig, s: L[0].s, L: L, name: String((backup ? a.mcName : f.name) || ''), address: String(f.address || ''), at: at > 0 ? at : Date.now() };
  }

  // ---- words ----
  var LANG = /^en(-|$)/i.test(navigator.language || 'en-US') ? (navigator.language || 'en-US') : 'en-US';
  var usd = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  var n2 = function (n, one) { return n + ' ' + one + (n === 1 ? '' : 's'); };
  function day(s, long) { return new Intl.DateTimeFormat(LANG, long ? { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' } : { weekday: 'short', month: 'short', day: 'numeric' }).format(parseYmd(s)); }
  var site = function (x) { return x.own ? 'the hotel\u2019s own site' : x.s; };
  var called = function (r) { return r.a && r.a.name || r.h; };
  var LIMIT = 'the GSA rate';
  function place(id) { return G.own(id) ? 'for ' + G.name(id) : 'the standard rate'; }
  function nights() { var out = [], d = T.i; while (d < T.o && out.length < 31) { out.push(d); d = addDays(d, 1); } return out; }
  var span = function (g) { return g.n === 1 ? day(g.first) : day(g.first) + ' to ' + day(g.last); };

  // Which rate counts: the ZIP code typed as the work place, else the hotel's own.
  function where() {
    var typed = T.zip, zip = typed || (T.r && T.r.a ? zipOf(T.r.a.address) : '') || (T.r && T.r.none ? zipOf(T.r.none.address) : ''), ids = zip ? G.areas(zip) : [];
    if (!zip) return { why: T.r && T.r.a && T.r.a.address && !/\b(?:USA|United States)\b/.test(T.r.a.address) && !/\b[A-Z]{2}\b\s*$/.test(T.r.a.address) ? 'abroad' : 'nozip' };
    if (G.far(zip)) return { why: 'far', zip: zip };
    if (!ids.length) return { why: 'unknown', zip: zip };
    var id = ids.indexOf(T.area) >= 0 ? T.area : G.pick(ids, typed ? '' : T.r && (T.r.a ? T.r.a.address : T.r.none && T.r.none.address));
    return { zip: zip, ids: ids, id: id, typed: !!typed };
  }
  var NOT = {
    nozip: ['We could not read the hotel\u2019s ZIP code.', 'Type the ZIP code of the hotel or of your work place above and press again: the prices below stay, and the GSA rate comes beside them.'],
    abroad: ['This hotel is outside the area GSA sets rates for.', 'GSA\u2019s table covers the 48 states between Canada and Mexico and Washington, DC. Rates for other countries come from the State Department. The listed prices stand below.'],
    far: ['GSA sets no rate for this ZIP code.', 'Rates for Alaska, Hawaii and the US territories come from the Defense Department (travel.dod.mil). GSA\u2019s table covers the other 48 states and Washington, DC.'],
    unknown: ['GSA\u2019s table does not list this ZIP code.', 'Check the five digits, or look the place up on gsa.gov.'],
    money: ['The prices came back in another currency.', 'GSA\u2019s rates are in US dollars, so this page does not compare them. Check the hotel on <a href="/hotel-price-checker" class="underline">the price checker</a>.'],
    past: ['This page has no GSA rate for all of these nights.', 'It holds the rates from October 1, 2026 to September 30, 2027. Look older nights up on <a href="https://www.gsa.gov/travel/per-diem-rates" target="_blank" rel="noopener" class="underline">gsa.gov</a>.'],
    year: ['GSA has not set a rate for all of these nights yet.', 'This page knows the rates for nights up to September 30, 2027. GSA usually announces the next year\u2019s in mid-August.']
  };

  // ---- the parts of an answer ----
  function put(line, sub) { $('gh-line').textContent = line; $('gh-sub').innerHTML = sub || ''; }
  function say(text) { var el = $('gh-said'); el.textContent = ''; setTimeout(function () { el.textContent = text; }, 120); }
  var P = function (t) { return '<p>' + t + '</p>'; };
  // Which stay an answer is for: it stands in every answer about a hotel, because the form above may have moved on.
  function forStay() { return '<p id="gh-stay">' + esc(dayFmt(T.i) + ' to ' + dayFmt(T.o) + ', ' + n2(T.n, 'night') + ', one room for ' + n2(S.adults, 'adult') + '.') + '</p>' + (T.held ? '<p id="gh-held">' + esc(T.held) + '</p>' : ''); }
  // Two areas for one ZIP code: said, and the reader picks.
  function choice(w) {
    if (!w.ids || w.ids.length < 2) return '';
    return '<label class="gh-pick">ZIP code ' + w.zip + ' lies in ' + w.ids.length + ' GSA areas. Used here:<select id="gh-area">' + w.ids.map(function (id) {
      var y = G.rates(id), lo = Math.min.apply(null, y), hi = Math.max.apply(null, y);
      return '<option value="' + id + '"' + (id === w.id ? ' selected' : '') + '>' + esc((G.own(id) ? G.name(id) : 'The standard rate') + ', ' + usd(lo) + (hi > lo ? ' to ' + usd(hi) : '')) + '</option>';
    }).join('') + '</select></label>';
  }
  function nightTable(stay, low) {
    return '<table class="gh-t gh-n"><caption>' + (low ? 'Your nights against ' + LIMIT : 'The GSA lodging rate for your nights') + '</caption><thead><tr><th scope="col">Nights</th><th scope="col">GSA rate</th>' + (low ? '<th scope="col">Lowest listed</th><th scope="col">Against it</th>' : '<th scope="col">Together</th>') + '</tr></thead><tbody>' +
      stay.map(function (g) {
        return '<tr><th scope="row">' + esc(span(g)) + (g.n > 1 ? '<small>' + n2(g.n, 'night') + '</small>' : '') + '</th><td>' + usd(g.rate) + '</td>' + (low ? '<td>' + usd(low.fig) + '</td><td>' + mark(low, g.rate) + '</td>' : '<td>' + usd(g.rate * g.n) + '</td>') + '</tr>';
      }).join('') + '</tbody></table>';
  }
  function mark(x, rate) {
    var k = against(x, rate), d = Math.round(Math.abs(x.fig - rate));
    return k === 'in' ? '<b class="gh-in">' + (d ? usd(d) + ' under' : 'at the rate') + '</b>' : k === 'over' ? '<b class="gh-over">' + (d ? usd(d) + ' over' : 'over by cents') + '</b>' : '<b class="gh-maybe">cannot tell</b>';
  }
  function book(x) { var l = x.link; return l ? (l.indexOf(API + '/go?') === 0 ? l : API + '/go?u=' + encodeURIComponent(l) + '&s=' + encodeURIComponent(x.s)) + '&ch=web&src=gsa&arm=x277' : ''; }
  function siteTable(r, rate, two) {
    var L = r.a.L, cut = !open && L.length > FIRST + 2 ? FIRST : L.length;
    return '<table class="gh-t gh-s"><caption>' + esc(called(r)) + (r.a.address ? '<small>' + esc(r.a.address) + '</small>' : '') + '</caption><thead><tr><th scope="col">Site and room</th><th scope="col">Before taxes</th><th scope="col">With taxes and fees</th>' + (rate ? '<th scope="col">Against ' + (two ? usd(rate) : 'the rate') + '</th>' : '') + '</tr></thead><tbody>' +
      L.slice(0, cut).map(function (x) {
        var to = book(x), who = esc(x.own ? 'The hotel\u2019s own site' : x.s), under = esc((x.room || 'names no room') + (x.free ? ', free cancellation' : ''));
        return '<tr><th scope="row">' + (to ? '<a href="' + esc(to) + '" target="_blank" rel="noopener sponsored" data-go="1" data-site="' + esc(x.s) + '">' + who + '</a>' : who) + '<small>' + under + '</small></th><td>' + usd(x.fig) + (x.pre != null ? '' : '<small>its only price</small>') + '</td><td>' + (x.all != null ? usd(x.all) : 'not stated') + '</td>' + (rate ? '<td>' + mark(x, rate) + '</td>' : '') + '</tr>';
      }).join('') + '</tbody></table>' + (cut < L.length ? '<button type="button" id="gh-all" class="gh-btn">Show all ' + L.length + ' sites</button>' : '');
  }
  // The other hotels checked for the same nights and the same place of work, so that a second and a third stand beside the first.
  function before() {
    var rows = HAD.filter(function (h) { return h.i === T.i && h.o === T.o && h.adults === S.adults && h.zip === T.zip && h.r !== T.r; });
    if (!rows.length) return '';
    return '<table class="gh-t gh-n"><caption>Also checked for these nights</caption><thead><tr><th scope="col">Hotel</th><th scope="col">GSA rate</th><th scope="col">Lowest listed</th><th scope="col">Against it</th></tr></thead><tbody>' + rows.map(function (h) {
      return '<tr><th scope="row">' + esc(called(h.r)) + '</th><td>' + usd(h.rate) + '</td><td>' + usd(h.low.fig) + '</td><td>' + mark(h.low, h.rate) + '</td></tr>';
    }).join('') + '</tbody></table>';
  }

  var offer = answerOffer('gsa', ['gh-next']);   // the extension's offer under the prices, once there are any (scripts/answer_offer_app.js)
  function show() {
    var r = T.r, w = where(), days = nights(), out = '', ok = r.s === 'ok', names = r.sugg.map(function (s) { return '<button type="button" class="gh-btn" data-name="' + esc(s) + '">' + esc(s) + '</button>'; }).join('');
    var stay = w.id != null ? G.stay(w.id, days) : [];
    if (stay.some(function (g) { return g.rate == null; })) { w = { why: days[0] < G.from ? 'past' : 'year' }; stay = []; }
    var rates = stay.map(function (g) { return g.rate; }), lo = Math.min.apply(null, rates), hi = Math.max.apply(null, rates);
    if (!ok) {
      put(capped ? 'You have reached today\u2019s limit of checks from this connection.' : paused || /^We could not get prices/.test(r.msg) ? 'We could not get prices just now.' : r.sugg.length ? 'Which hotel is it?' : 'No price came back for this hotel.',
        forStay() + P(esc(capped ? 'Tomorrow it starts again.' : paused || /^We could not get prices/.test(r.msg) ? 'Try again in a few minutes.' : r.msg)) + names + (stay.length ? choice(w) : ''));
      $('gh-body').innerHTML = stay.length ? nightTable(stay) + P('The GSA lodging rate ' + esc(G.own(w.id) ? 'for ' + G.name(w.id) : 'for this ZIP code (the standard rate)') + ', before taxes.') : '';
      return finish(stay.length ? 'rates' : '');
    }
    var L = r.a.L, low = L[0], notes = [];
    if (r.a.cur !== 'USD') w = { why: 'money' };
    if (w.why) {
      put(NOT[w.why][0], forStay() + P(NOT[w.why][1]) + (w.why === 'money' ? '' : P('The lowest listed price is ' + usd(low.fig) + ' a night' + (low.pre != null ? ' before taxes' : '') + ', on ' + esc(site(low)) + '.')));
      $('gh-body').innerHTML = w.why === 'money' ? '' : siteTable(r, 0);
      return finish('', w.why !== 'money');
    }
    var v = verdict(L, lo, hi), two = hi > lo, sites = n2(v.all, 'site'), at = usd(low.fig) + ' a night' + (T.n > 1 ? ' on average' : '') + (low.pre != null ? ' before taxes' : ', its only price') + ', on ' + esc(site(low));
    var rate = two ? 'The GSA lodging rate ' + place(w.id) + ' changes during your stay: ' + stay.map(function (g) { return usd(g.rate) + ' for ' + span(g); }).join(', ') + '.' : 'The GSA lodging rate ' + (G.own(w.id) ? 'for ' + G.name(w.id) : 'here is the standard rate,') + (G.own(w.id) ? ' is ' : ' ') + usd(lo) + ' a night for ' + (T.n === 1 ? 'this night' : 'these nights') + '.';
    var line = v.kind === 'in' ? (v['in'] === v.all ? 'Yes: ' + (v.all === 1 ? 'the only site with a price lists it' : v.all === 2 ? 'both sites list it' : 'all ' + sites + ' list it') : 'Yes, on ' + v['in'] + ' of ' + sites + ': listed') + ' at or under ' + LIMIT + '.'
      : v.kind === 'some' ? 'On some of your nights: the lowest listed price fits the higher GSA rate and is over the lower one.'
      : v.kind === 'maybe' ? (v.over ? 'No, on ' + v.over + ' of ' + sites + ': over ' + LIMIT + '. ' + (v.maybe === 1 ? 'The other one states' : 'The others state') + ' one price only.' : 'We cannot tell: no site here states its price before taxes.') : 'No: every listed price is over ' + LIMIT + '.';
    if (v.kind === 'maybe') notes.push((v.maybe === 1 ? 'One site states' : v.maybe + ' sites state') + ' one price only, above the rate. Taxes may be in it, so the price before taxes may be lower. Open the site and read the line before taxes.');
    if (v.kind === 'in' && v['in'] < v.all) notes.push('It depends on where you book: the others list the same hotel over the rate, or state no price before taxes.');
    if (Math.round(low.fig) === lo && low.pre != null) notes.push('The lowest price equals the rate to the dollar. Sites show cents only on their last page: look there.');
    if (T.n > 1) notes.push('A site\u2019s price here is the average of your ' + T.n + ' nights. If your rule looks at each night alone, read the nights on the booking site.');
    if (v.kind === 'over' || v.kind === 'some' || v.kind === 'maybe') notes.push('Check another hotel for the same nights, or read <a href="#when-over" class="underline">what you can do when a hotel is over the rate</a>.');
    if (r.a.name && !readLink.same(r.h, r.a.name, r.a.address)) notes.unshift('For \u201c' + esc(r.h) + '\u201d Google Hotels has \u201c' + esc(r.a.name) + '\u201d. Is that your hotel?');
    put(line, forStay() + P('The lowest is ' + at + '. ' + esc(rate)) + (w.typed ? P('Measured at your work place, ZIP code ' + w.zip + ', not at the hotel.') : '') + choice(w));
    $('gh-body').innerHTML = (two ? nightTable(stay, low) : '') + siteTable(r, lo, two) + '<div class="gh-notes">' + notes.map(P).join('') + P('Public prices, read ' + esc(new Intl.DateTimeFormat(LANG, { hour: 'numeric', minute: '2-digit', month: 'long', day: 'numeric' }).format(new Date(r.a.at))) + ', from the booking sites Google Hotels lists. They are not the hotel\u2019s government rate, for which hotels ask an ID. \u201cBefore taxes\u201d leaves out fees too: ask who pays a resort fee.') + '</div>' + before();
    HAD = HAD.filter(function (h) { return h.r !== r; }).concat([{ r: r, i: T.i, o: T.o, adults: S.adults, zip: T.zip, rate: lo, low: low }]);
    finish(v.kind, true);
  }
  function finish(kind, prices) { T.kind = kind; offer(!!prices); $('gh-next').hidden = !T.r; say($('gh-line').textContent + ' ' + $('gh-sub').textContent); }
  // No hotel: GSA's table alone, nobody is asked.
  function only() {
    var w = where();
    if (!w.why && T.n) { var s = G.stay(w.id, nights()); if (s.some(function (g) { return g.rate == null; })) w = { why: T.i < G.from ? 'past' : 'year' }; }
    if (w.why) { put(NOT[w.why][0], P(NOT[w.why][1])); $('gh-body').innerHTML = ''; return finish(''); }
    var y = G.year(w.id);
    put('The GSA lodging rate for ZIP code ' + w.zip + (y.length === 1 ? ' is ' + usd(y[0].rate) + ' a night.' : T.n ? ' and your nights:' : ', month by month:'), P(esc(G.own(w.id) ? 'GSA counts it to ' + G.name(w.id) + '.' : 'It has no rate of its own, so the standard rate counts.') + ' Before taxes. Its rate for meals and incidentals there is ' + usd(G.meals(w.id)) + ' a day.') + choice(w));
    $('gh-body').innerHTML = (T.n ? nightTable(G.stay(w.id, nights())) : '') + '<table class="gh-t gh-n"><caption>October 2026 to September 2027</caption><thead><tr><th scope="col">Months</th><th scope="col">GSA rate</th></tr></thead><tbody>' +
      y.map(function (m) { var yr = function (x) { return /^(October|November|December)$/.test(x) ? 2026 : 2027; }; return '<tr><th scope="row">' + (m.from === m.to ? m.from + ' ' + yr(m.from) : m.from + (yr(m.from) === yr(m.to) ? '' : ' ' + yr(m.from)) + ' to ' + m.to + ' ' + yr(m.to)) + '</th><td>' + usd(m.rate) + '</td></tr>'; }).join('') + '</tbody></table>';
    finish('rates');
  }
  function view() {   // the answer comes into sight once, when it is there
    var lid = document.querySelector('nav'), top = $('gh-out').getBoundingClientRect().top - (lid ? lid.getBoundingClientRect().bottom : 0) - 12;
    if (top < 0 || top > innerHeight * 0.45) window.scrollBy(0, top);
  }
  function again() { if (T.r) show(); else only(); }

  async function run(mine) {
    running = true; capped = paused = open = false; old.hidden = true; $('gh-go').disabled = true; $('gh-go').textContent = T.r ? 'Checking\u2026' : 'Looking\u2026';
    $('gh-out').hidden = false; $('gh-body').innerHTML = ''; $('gh-next').hidden = true; offer(false);
    put(T.r ? 'Asking the booking sites. This takes about 5 to 15 seconds.' : 'Looking it up.'); view();
    if (!(await table())) { put('GSA\u2019s table did not load.', P('Try again in a moment.')); T = null; }
    else if (!T.r) only();
    else {
      if (!(T.r.s === 'ok' && Date.now() - T.r.at < FRESH)) await check(T.r);
      if (T.r.s !== 'ok' && T.r.s !== 'none') { T.r.s = 'none'; T.r.msg = 'Not checked.'; }
      show();
      if (mine && T.r.s !== 'ok') count('try_none:gsa');
      if (mine && T.kind === 'in') count('try_less:gsa');   // here: a site lists it at or under the rate
    }
    running = false; $('gh-go').disabled = false; $('gh-go').textContent = GO; stale();
  }

  // ---- the form ----
  var old = document.createElement('p'); old.id = 'gh-old'; old.className = 'gh-bad'; old.style.marginBottom = '12px'; old.hidden = true; $('gh-out').insertBefore(old, $('gh-out').firstChild);
  function formKey() { return JSON.stringify(['gh-hotel', 'gh-in', 'gh-out-day', 'gh-adults', 'gh-zip'].map(function (x) { return $(x).value.replace(/\s+/g, ' ').trim(); })); }
  function stale() { var was = !!T && !running && T.f !== formKey(); old.hidden = !was; old.textContent = was ? 'You changed the form. What stands below is for what you asked before: press \u201c' + GO + '\u201d for the new one.' : ''; }
  // What the link holds and this page does not check is said under the form, follows the form, and stands again beside the answer.
  var base = '';   // what was said when the link came in
  function behind() { var v = $('gh-hotel').value.replace(/\s+/g, ' ').trim(); if (!held || (v ? held.hotel && !readLink.same(held.hotel, v) : held.hotel)) return []; held.as = v; return [held]; }
  function apart() { var L = behind(); return readLink.apart(L, { adults: Number($('gh-adults').value) || 1, in: $('gh-in').value, out: $('gh-out-day').value, page: 'This page checks', day: dayFmt, name: L.some(function (r) { return r.hotel && r.as && r.hotel !== r.as; }) }); }
  function note() { if (!behind().length) base = ''; took((base + apart()).trim()); }
  ['input', 'change'].forEach(function (t) { form.addEventListener(t, function () { setTimeout(function () { stale(); note(); }, 0); }); });
  var FIELDS = ['gh-hotel', 'gh-in', 'gh-out-day', 'gh-zip'].map($);
  function wrong(el, text) { FIELDS.forEach(function (x) { if (x === el) x.setAttribute('aria-invalid', 'true'); else x.removeAttribute('aria-invalid'); }); $('gh-msg').textContent = text; if (el) el.focus(); }
  function took(text) { $('gh-took').textContent = text; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (running) return;
    var h = $('gh-hotel').value.replace(/\s+/g, ' ').trim().slice(0, 120), i = $('gh-in').value, o = $('gh-out-day').value, zip = $('gh-zip').value.replace(/\D/g, '').slice(0, 5), now = ymd(new Date()), dated = /^20\d\d-\d\d-\d\d$/;
    if ($('gh-zip').value.trim() && !/^\d{5}(?:-?\d{4})?$/.test($('gh-zip').value.trim())) return wrong($('gh-zip'), 'A US ZIP code has five digits.');
    if (!h && !zip) return wrong($('gh-hotel'), 'Type the hotel with its town, or only a ZIP code to see its rate.');
    if (h || i || o) {
      if (!dated.test(i)) return wrong($('gh-in'), 'Pick your check-in.');
      if (h && i < now) return wrong($('gh-in'), 'This check-in is over. Booking sites list no prices for past nights.');
      if (!dated.test(o) || o <= i) return wrong($('gh-out-day'), 'Pick a check-out after your check-in.');
      if (between(i, o) > 30) return wrong($('gh-out-day'), 'Booking sites list stays of up to 30 nights here. Pick an earlier check-out.');
    }
    var mine = human(e), adults = Number($('gh-adults').value) || 1;
    var had = HAD.filter(function (x) { return h && x.r.h.toLowerCase() === h.toLowerCase() && x.i === i && x.o === o && x.adults === adults; })[0], same = T && T.r && T.r.s === 'ok' && T.r.h.toLowerCase() === h.toLowerCase() && T.i === i && T.o === o && S.adults === adults ? T.r : had && had.r;
    if (h && !(same && Date.now() - same.at < FRESH) && spent() >= MOST) return wrong(null, 'This page makes ' + MOST + ' checks in ten minutes, and they are used up. Wait a few minutes and press again.');
    wrong(null, ''); base = ''; note();
    if (mine && h) count('try_run:gsa');
    S.adults = adults;
    // as: the hotel's name goes out as typed, asked in the US market (check() reads r.as.g)
    T = { i: i, o: o, n: i && o ? between(i, o) : 0, zip: zip, area: '', kind: '', f: formKey(), held: h ? apart().trim() : '', r: !h ? null : same || { h: h, i: i, o: o, s: '', a: null, msg: '', sugg: [], none: null, at: 0 } };
    run(mine);
  });
  // A link of a hotel's page, pasted where the name goes: the name is read out of its letters, here in the browser. The link is not opened, sent or kept.
  var held = null, chosen = false, DEF = $('gh-adults').value, fromLink = '';   // the link behind the field; whether somebody has said for how many; the adults the last link set
  $('gh-adults').addEventListener('change', function () { chosen = true; fromLink = ''; base = base.replace(/ It does not say for how many[^.]*\./, ''); });
  function link(x, t) {
    var r = readLink(t), now = ymd(new Date()), back = '';
    if (r.why === 'none') return false;
    x.value = r.hotel || ''; held = r;
    var stay = r.in >= now && !$('gh-in').value && !$('gh-out-day').value, half = !stay && !$('gh-in').value && r.start >= now;
    if (stay) { $('gh-in').value = r.in; $('gh-out-day').min = addDays(r.in, 1); $('gh-out-day').value = r.out; }
    if (half) { $('gh-in').value = r.start; $('gh-out-day').min = addDays(r.start, 1); }
    if (!chosen && r.adults) $('gh-adults').value = fromLink = String(Math.min(r.adults, 6));
    else if (!r.adults && fromLink && $('gh-adults').value === fromLink) { if (fromLink !== DEF) back = ' It does not say for how many, so this is for ' + n2(+DEF, 'adult') + '.'; $('gh-adults').value = DEF; fromLink = ''; }
    var nights = stay ? dayFmt(r.in) + ' to ' + dayFmt(r.out) : '';
    base = (r.hotel ? 'From your link: ' + r.hotel + (nights ? ', ' + nights : '') + '. Is that the hotel?' : 'This link does not name the hotel. Type its name.' + (nights ? ' Its nights are filled in: ' + nights + '.' : ''))
      + (r.in && r.in < now ? ' Its nights are over, so pick yours.' : half ? ' It has a check-in, ' + dayFmt(r.start) + ', but no check-out: pick it.' : '') + readLink.also(r)
      + (r.more.length ? ' Your text has ' + (r.more.length + 1) + ' hotels in it. This page checks one at a time, the first.' : '') + back;
    note(); stale();
    return true;
  }
  $('gh-hotel').addEventListener('paste', function (e) { var t = e.clipboardData ? e.clipboardData.getData('text') : ''; if (readLink.has(t) && link(this, t)) e.preventDefault(); });
  // The field has room for a whole link (some keyboards put one in without a paste); a name is still cut at 120 letters. A link typed letter by letter is read when the field is left.
  $('gh-hotel').addEventListener('input', function (e) {
    if (!this.value.trim()) held = null;   // an emptied field has no link behind it
    if (readLink.begun(this.value)) { if (readLink.has(this.value) && (!/^(insertText|insertComp|delete|history)/.test(e.inputType || '') || (e.data || '').length > 12)) link(this, this.value); }
    else if (this.value.length > 120) this.value = this.value.slice(0, 120);
  });
  $('gh-hotel').addEventListener('change', function () { if (readLink.has(this.value)) link(this, this.value); if (this.value.length > 120) this.value = this.value.slice(0, 120); });
  $('gh-in').addEventListener('change', function () { var i = this.value; if (!/^20\d\d-/.test(i)) return; $('gh-out-day').min = addDays(i, 1); if ($('gh-out-day').value && $('gh-out-day').value <= i) $('gh-out-day').value = addDays(i, 1); });
  $('gh-out').addEventListener('change', function (e) { if (e.target.id === 'gh-area' && T) { T.area = e.target.value; again(); $('gh-area').focus(); } });
  $('gh-out').addEventListener('click', function (e) {
    var b = e.target.closest('[data-name]');
    if (b && !running) { $('gh-hotel').value = b.getAttribute('data-name'); if (form.requestSubmit) form.requestSubmit(); else $('gh-go').click(); return; }
    if (e.target.id === 'gh-all') { open = true; again(); return; }
    if (e.target.closest('[data-go]') && human(e)) count('try_go:gsa');
  });
  // The middle button opens a link in a new tab and sends auxclick, not click.
  $('gh-out').addEventListener('auxclick', function (e) { if (e.button === 1 && e.target.closest('[data-go]') && human(e)) count('try_go:gsa'); });
  $('gh-next').addEventListener('click', function () { $('gh-hotel').value = ''; held = null; took(''); stale(); form.scrollIntoView({ block: 'center' }); $('gh-hotel').focus({ preventScroll: true }); });

  // ---- open: the address fills the form (?hotel=NAME+TOWN&in=2027-05-10&out=2027-05-13&adults=1&zip=37203), it starts nothing ----
  (function () {
    var q = new URLSearchParams(location.search), get = function (k) { return (q.get(k) || '').replace(/\s+/g, ' ').trim(); }, now = ymd(new Date()), good = /^20\d\d-\d\d-\d\d$/, i = get('in'), o = get('out'), town = get('city').slice(0, 60), h = get('hotel').slice(0, 100);
    if (h) $('gh-hotel').value = (town && h.toLowerCase().indexOf(town.toLowerCase()) < 0 ? h + ', ' + town : h).slice(0, 120);
    $('gh-in').min = now; $('gh-out-day').min = addDays(now, 1);
    if (good.test(i) && good.test(o) && i >= now && o > i) { $('gh-in').value = i; $('gh-out-day').value = o; $('gh-out-day').min = addDays(i, 1); }
    if (/^[1-6]$/.test(get('adults'))) { $('gh-adults').value = get('adults'); chosen = true; }
    if (/^\d{5}$/.test(get('zip'))) $('gh-zip').value = get('zip');
    count('try_view:gsa');
  })();
})();
