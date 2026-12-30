// proof-sheet.js: the dated sheet on /hotel-price-comparison-for-expense-report. WRITTEN BY scripts/proof_sheet_page.py from landing/public/hotel-price-checker.html,
// scripts/trip_list_app.js and scripts/paste_link_read.js (the lifted parts), scripts/answer_offer_app.js and scripts/proof_sheet_app.js: edit those, never this file.
(function () {
  var form = document.getElementById('ps-form');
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
      var p = new URLSearchParams({ hotel: as ? as.h : r.h, checkIn: r.i, checkOut: r.o, adults: String(S.adults), currency: S.cur, gl: (as && as.g) || gl, web: '1', rm: '2', oc: '1', nr: '1', sn: '1', ow: '1', fh: '1', src: 'proof', ref: refCat, ls: landNow() });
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
  // ---- this page's own side (scripts/proof_sheet_app.js) ----
  // Up to four hotels, the same nights, one press: a dated sheet for an expense report. How a stay is asked (askOnce, check) is the list's own code, lifted by
  // scripts/proof_sheet_page.py; how an answer is read stands here (reading), because the sheet shows every site and not only the lowest.
  // The time on the sheet is the one the price service gives with each answer (checkedAt: when Google was searched), never this computer's clock.
  // Only the hotel, the nights, the adults, the currency and the market go to the price service. Which hotel is marked as booked, and the sheet itself, stay in this page.
  var MOST = 24, SPAN = 10 * 60 * 1000, FRESH = 30 * 60 * 1000, HOTELS = 4, GO = $('ps-go').textContent;
  var SHOWN = { 1: 20, 2: 10, 3: 6, 4: 4 };   // sites a hotel, by the number of hotels: one printed page (engine/proof-sheet-e2e.mjs counts the pages)
  var S = { adults: 1, cur: CUR[gl], seen: {}, card: false };   // the names check() reads
  var T = null, asked = [], running = false, capped = false, paused = false, opens = '';
  var FIELDS = []; for (var f0 = 1; f0 <= HOTELS; f0++) FIELDS.push($('ps-h' + f0));
  // Our own looks (app.js, UB_OURS) are not counted. app.js is a module and runs after this script, so its own switch came too late for the view.
  try { if (/[?&]utm_source=fleet-check\b/.test(location.search)) sessionStorage.setItem('ub_ours', '1'); if (sessionStorage.getItem('ub_ours') === '1') isAuto = true; } catch (x) { /* storage blocked: a visitor like any other */ }

  function keyOf(r) { return [r.h.toLowerCase().replace(/\s+/g, ' ').trim(), r.i, r.o, S.adults, S.cur].join('|'); }
  function save() { /* the list keeps itself in the browser; this page keeps nothing */ }
  function draw() { if (running) progress(); }
  // Every question to the price service passes here: at most MOST in ten minutes, a second try counted too. It guards against a runaway page; a person who compares a lot goes on after it.
  function spent() { var now = Date.now(); asked = asked.filter(function (t) { return now - t < SPAN; }); return asked.length; }
  async function ask(p) {
    if (spent() >= MOST || paused) return { status: 599, a: null };
    asked.push(Date.now());
    var got = await askOnce(p);
    got.a = elsewhere(got.a);
    if (got.status === 503 && got.a && /paused/.test(got.a.error || '')) paused = true;
    if (got.a && /^\d{4}-\d\d-\d\d$/.test(got.a.opens || '')) opens = got.a.opens;
    return got;
  }

  // Outside the US the service often holds only the prices as another country's travelers see them, all of one country, and says so (labelledOf in the worker). They are public prices all the
  // same: the sheet prints them and names that country (Market). An answer that mixes countries stays without a price.
  function elsewhere(a) {
    if (gl === 'us' || !a || !a.none || a.reason !== 'other_country' || !a.labelled || !a.pointOfSale || !Array.isArray(a.otherCountry)) return a;
    var L = a.otherCountry.filter(function (s) { return s && s.country === a.pointOfSale; }), o = {};
    if (!L.length) return a;
    for (var k in a) if (Object.prototype.hasOwnProperty.call(a, k)) o[k] = a[k];
    o.none = false; o.reason = ''; o.consensus = 0; o.more = []; o.otherCountry = [];
    o.sources = L.map(function (s) { var c = {}; for (var k in s) if (k !== 'country' && Object.prototype.hasOwnProperty.call(s, k)) c[k] = s[k]; return c; });
    return o;
  }

  // ---- one answer: every site with a price, lowest first; those without taxes after those with them ----
  function short(x, n) { x = String(x || '').replace(/\s+/g, ' ').trim(); return x.length > n ? x.slice(0, n - 1).replace(/\s+\S*$/, '') + '\u2026' : x; }
  function reading(a) {
    var backup = a.engine === 'makcorps', f = a.found || {}, home = gl.toUpperCase(), pos = String(a.pointOfSale || a.searchedMarket || '').toUpperCase(), at = Date.parse(a.checkedAt || '');
    var L = sitesDedup((a.sources || []).concat(a.more || [])).filter(function (s) { return s && !s.country && price(s) > 0; }).sort(byShown).map(function (s) {
      return { s: s.source, room: short(s.rooms && s.rooms[0], s.freeCancellation === true ? 44 : 62), free: s.freeCancellation === true, p: price(s), tax: s.allIn == null || a.feesUnverified ? 'no' : s.allInEstimated ? 'about' : 'in',
        own: !!(a.own && !backup && a.own.source === s.source) };
    });
    if (!L.length) return null;
    return { cur: a.currency || S.cur, all: L[0].tax !== 'no', p: L[0].p, s: L[0].s, L: L, name: String((backup ? a.mcName : f.name) || ''), address: String(f.address || ''), at: at > 0 ? at : Date.now(), backup: backup, abroad: pos && pos !== home ? pos : '' };
  }

  // ---- words ----
  var LANG = /^en(-|$)/i.test(navigator.language || 'en-US') ? (navigator.language || 'en-US') : 'en-GB';
  fmt = function (n, cur) { try { return new Intl.NumberFormat(LANG, { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n); } catch (x) { return cur + ' ' + Math.round(n); } };   // an English sheet writes its money the English way, whatever the browser speaks
  var n2 = function (n, one) { return n + ' ' + one + (n === 1 ? '' : 's'); };
  function day(s) { return new Intl.DateTimeFormat(LANG, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(parseYmd(s)); }
  function clock(t, zone) { return new Intl.DateTimeFormat(LANG, zone ? { hour: 'numeric', minute: '2-digit', timeZoneName: 'long' } : { hour: 'numeric', minute: '2-digit' }).format(new Date(t)); }
  function dayAt(t) { return new Intl.DateTimeFormat(LANG, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(t)); }
  function utc(t) { return new Date(t).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'; }
  // "Tuesday, December 29, 2026, 1:12 AM Pacific Standard Time (2026-12-29 09:12 UTC)"; two minutes when the hotels were read at different ones.
  function when(P) {
    var A = P.map(function (r) { return r.a.at; }), a = Math.min.apply(null, A), b = Math.max.apply(null, A);
    if (utc(a) === utc(b)) return dayAt(a) + ', ' + clock(a, true) + ' (' + utc(a) + ')';
    return (dayAt(a) === dayAt(b) ? dayAt(a) + ', ' + clock(a) + ' to ' : dayAt(a) + ', ' + clock(a) + ' to ' + dayAt(b) + ', ') + clock(b, true) + ' (' + (utc(a).slice(0, 10) === utc(b).slice(0, 10) ? utc(a).replace(' UTC', '') + ' to ' + utc(b).slice(11) : utc(a) + ' to ' + utc(b)) + ')';
  }
  function curName(c) { try { var n = new Intl.DisplayNames(['en'], { type: 'currency' }).of(c); return n && n !== c ? n + ' (' + c + ')' : c; } catch (x) { return c; } }
  function place(c) { try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(c) || c; } catch (x) { return c; } }
  function the(c) { return /^(?:United |Netherlands|Philippines|Bahamas|Maldives|Dominican|Czech Republic)/.test(c) ? 'the ' + c : c; }
  var TAX = { 'in': 'included', about: 'included, estimated', no: 'may be missing' };
  var site = function (x) { return x.own ? 'the hotel\u2019s own site' : x.s; };
  var room = function (x) { return (x.room || 'names no room') + (x.free ? ', free cancellation' : ''); };
  var night = function (r, x) { return fmt(x.p, r.a.cur); };
  var stay = function (r, x) { return fmt(Math.round(x.p * T.n), r.a.cur); };
  var called = function (r) { return r.a && r.a.name || r.h; };
  var priced1 = function (r) { return r.s === 'ok'; };
  var failed = function (r) { return r.s === 'none' && /^We could not get prices/.test(r.msg); };
  // Lowest first. A price without taxes stands behind those with them, whatever it says; another currency is never ranked against the first.
  function ranked(P) { return P.slice().sort(function (x, y) { return (x.a.cur !== P[0].a.cur) - (y.a.cur !== P[0].a.cur) || !x.a.all - !y.a.all || x.a.p - y.a.p; }); }
  function alike(x, y) { return x.a.cur === y.a.cur && x.a.all === y.a.all; }

  // ---- the booked one: chosen on the page, printed on the sheet, sent nowhere ----
  function booked() { var m = /^(\d)\|(\d+|x)$/.exec($('ps-booked').value); if (!m || !T) return null; var r = T.rows[+m[1]]; return r && priced1(r) ? { r: r, x: m[2] === 'x' ? null : r.a.L[+m[2]] } : null; }
  // Pressed again (one hotel more, another night), the mark comes back when the same hotel, site, stay and price are there; else the page says that it is gone.
  var mark = null, lost = '';
  function keep() { var b = booked(); if (b) mark = { h: b.r.h, i: T.i, o: T.o, n: S.adults, s: b.x ? b.x.s : 'x', p: b.x ? Math.round(b.x.p) : 0, says: called(b.r) + (b.x ? ', on ' + site(b.x) : '') }; }
  function remark() {
    var m = mark, low = function (s) { return s.toLowerCase(); }; lost = ''; if (!m) return;
    var H = T.rows.map(function (r) { return low(r.h); }), k = T.rows.map(function (r) { return priced1(r) ? low(r.h) : ''; }).indexOf(low(m.h)), L = k < 0 ? [] : T.rows[k].a.L, x = L.map(function (y) { return y.s + '|' + Math.round(y.p); }).indexOf(m.s + '|' + m.p);
    if (T.i === m.i && T.o === m.o && S.adults === m.n && k >= 0 && (m.s === 'x' || x >= 0)) $('ps-booked').value = k + '|' + (m.s === 'x' ? 'x' : x);
    else lost = 'You had marked ' + m.says + ' as booked. ' + (H.indexOf(low(m.h)) < 0 ? 'That hotel is not on this sheet any more.' : k < 0 ? 'No price came back for that hotel this time.' : 'The stay or its price is not the same any more, so mark your booking again below.');
    mark = null;
  }
  function choices(P) {
    $('ps-booked').innerHTML = '<option value="">Not marked</option>' + P.map(function (r) {
      var k = T.rows.indexOf(r);
      return '<optgroup label="' + esc(called(r)) + '">' + r.a.L.map(function (x, n) { return '<option value="' + k + '|' + n + '">' + esc(x.s + ', ' + night(r, x) + ' a night') + '</option>'; }).join('') + '<option value="' + k + '|x">This hotel, at a rate that is not listed</option></optgroup>';
    }).join('');
  }
  function bookedText() {
    var b = booked();
    return !b ? '' : 'Marked by the traveler as booked: ' + called(b.r) + (b.x ? ', on ' + site(b.x) + ', ' + night(b.r, b.x) + ' a night, ' + stay(b.r, b.x) + ' for the stay.' : ', at a rate that is not in this list.');
  }

  // ---- the sheet ----
  // The sites of one hotel that fit: the lowest ones, and the booked one wherever it stands. rest: what is left out, said in one line.
  function fits(r, P) {
    var b = booked(), most = SHOWN[P.length], L = r.a.L.filter(function (x, n) { return n < most || (b && b.x === x); }), out = r.a.L.filter(function (x) { return L.indexOf(x) < 0; });
    var by = out.map(function (x) { return x.p; }), lo = Math.min.apply(null, by), hi = Math.max.apply(null, by);
    return { L: L, rest: !out.length ? '' : n2(out.length, 'more site') + (out.length === 1 ? ' lists ' : ' list ') + fmt(lo, r.a.cur) + (Math.round(lo) === Math.round(hi) ? '' : ' to ' + fmt(hi, r.a.cur)) + ' a night.' };
  }
  function facts(P) {
    var F = [['Stay', day(T.i) + ' to ' + day(T.o) + ', ' + n2(T.n, 'night')], ['For', 'One room, ' + n2(S.adults, 'adult')], ['Prices read', when(P)], ['Currency', P.map(function (r) { return r.a.cur; }).filter(function (c, k, C) { return C.indexOf(c) === k; }).map(curName).join(' and ') + ', rounded to whole amounts']];
    var A = gl === 'us' ? [] : P.filter(function (r) { return r.a.abroad; }), C = A.map(function (r) { return r.a.abroad; }).filter(function (c, k, L) { return L.indexOf(c) === k; });
    if (A.length) F.push(['Market', C.map(function (c) { var H = A.filter(function (r) { return r.a.abroad === c; }); return (H.length === P.length ? 'Prices' : H.map(called).join(' and ') + ': prices') + ' as listed for travelers in ' + the(place(c)); }).join('. ')]);
    return F;
  }
  function gone() {
    return T.rows.filter(function (r) { return r.s === 'none' && !r.twin; }).map(function (r) { return r.h + ': ' + (failed(r) || /^Not checked/.test(r.msg) ? 'the price check did not finish, so it is not compared here.' : /another country/.test(r.msg) ? 'the booking sites list it only for travelers in another country, so it is not compared here.' : /could not (?:find|match)/.test(r.msg) ? 'not found under this name, so it is not compared here.' : 'no booking site listed a price for these nights when we asked. That does not mean it was full.'); });
  }
  var SOURCE = 'Listed prices at the time above, from the booking sites that Google Hotels lists. ', BACKUP = 'Some of these prices come from MakCorps, a backup price service, not from Google Hotels. ';
  var IS = 'Not an offer and not a receipt: prices change, and the booking site shows the final total. The room can differ from site to site.', MADE = 'Made with underbook.co, a free hotel price checker.';
  function source(P) { var b = P.filter(function (r) { return r.a.backup; }).length; return (b === P.length ? 'Listed prices at the time above. ' : SOURCE) + (b ? BACKUP : ''); }
  function sheet() {
    var P = T.rows.filter(priced1), b = booked(), many = P.length > 1, nights = T.n === 1 ? 'The night' : 'The ' + T.n + ' nights', tag = '<b class="ps-tag">booked</b>';
    var h = '<h2 class="ps-title">Hotel price comparison</h2><dl class="ps-facts">' + facts(P).map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>';
    if (many) h += '<table class="ps-t ps-sum"><caption>The lowest listed price at each hotel</caption><thead><tr><th scope="col">Hotel</th><th scope="col">Site</th><th scope="col">A night</th><th scope="col">' + nights + '</th></tr></thead><tbody>' +
      ranked(P).map(function (r) { var x = r.a.L[0]; return '<tr' + (b && b.r === r ? ' class="ps-on"' : '') + '><th scope="row">' + esc(called(r)) + (b && b.r === r ? ' ' + tag.replace('booked', 'booked hotel') : '') + '</th><td>' + esc(x.own ? 'Its own site' : x.s) + (x.tax === 'no' ? '<small>taxes may be missing</small>' : '') + '</td><td>' + night(r, x) + '</td><td>' + stay(r, x) + '</td></tr>'; }).join('') + '</tbody></table>';
    h += P.map(function (r) {
      var g = fits(r, P);
      return '<table class="ps-t ps-all"><caption>' + esc(called(r)) + '<small>' + esc((r.a.address ? r.a.address + '. ' : '') + n2(r.a.L.length, 'site') + ' with a price' + (many ? ', read at ' + clock(r.a.at) : '') + '.') + '</small></caption>' +
        '<thead><tr><th scope="col">Site</th><th scope="col" class="ps-w">Room</th><th scope="col">Taxes and fees</th><th scope="col">A night</th><th scope="col">' + nights + '</th></tr></thead><tbody>' +
        g.L.map(function (x) { var on = b && b.x === x; return '<tr' + (on ? ' class="ps-on"' : '') + '><th scope="row">' + esc(x.own ? 'The hotel\u2019s own site' : x.s) + (on ? ' ' + tag : '') + '<small class="ps-n">' + esc(room(x)) + '</small></th><td class="ps-w">' + esc(room(x)) + '</td><td>' + TAX[x.tax] + '</td><td>' + night(r, x) + '</td><td>' + stay(r, x) + '</td></tr>'; }).join('') +
        '</tbody></table>' + (g.rest ? '<p class="ps-rest">' + esc(g.rest) + '</p>' : '');
    }).join('');
    h += gone().map(function (x) { return '<p class="ps-rest">' + esc(x) + '</p>'; }).join('');
    if (b) h += '<p class="ps-mark">' + esc(bookedText()) + '</p>';
    $('ps-sheet').innerHTML = h + '<p class="ps-is">' + esc(source(P) + IS) + ' ' + MADE + '</p>';
  }
  function asText() {
    var P = T.rows.filter(priced1), out = ['Hotel price comparison', ''].concat(facts(P).map(function (x) { return x[0] + ': ' + x[1]; }));
    if (P.length > 1) out = out.concat(['', 'The lowest listed price at each hotel'], ranked(P).map(function (r, k) { var x = r.a.L[0]; return (k + 1) + '. ' + called(r) + ': ' + night(r, x) + ' a night, ' + stay(r, x) + ' for the stay, on ' + site(x) + (x.tax === 'no' ? ' (taxes may be missing)' : ''); }));
    P.forEach(function (r) {
      var g = fits(r, P);
      out = out.concat(['', called(r) + (r.a.address ? ', ' + r.a.address : '')], g.L.map(function (x) { return '- ' + (x.own ? 'The hotel\u2019s own site' : x.s) + ': ' + night(r, x) + ' a night, ' + stay(r, x) + ' for the stay; taxes and fees ' + TAX[x.tax] + '; ' + (x.room ? 'room: ' : '') + room(x); }), g.rest ? [g.rest] : []);
    });
    var G = gone(), b = bookedText();
    return out.concat(G.length ? [''].concat(G) : [], b ? ['', b] : [], ['', source(P) + IS, MADE]).join('\n');
  }

  // ---- a run ----
  function put(line, sub) { $('ps-line').textContent = line; $('ps-sub').innerHTML = sub || ''; }
  function say(text) { var el = $('ps-said'); el.textContent = ''; setTimeout(function () { el.textContent = text; }, 120); }
  function progress() { var done = T.rows.filter(function (r) { return r.s === 'ok' || r.s === 'none'; }).length; $('ps-go').textContent = 'Checking ' + Math.min(done + 1, T.rows.length) + ' of ' + T.rows.length + '\u2026'; }
  function answer() {
    var P = T.rows.filter(priced1), one = P[0];
    if (P.length === 1) return n2(one.a.L.length, 'site') + (one.a.L.length === 1 ? ' lists' : ' list') + ' a price for these nights. The lowest is ' + night(one, one.a.L[0]) + ' a night, on ' + site(one.a.L[0]) + '.';
    var R = ranked(P); return 'Your sheet compares ' + P.length + ' hotels. The lowest listed price is ' + night(R[0], R[0].a.L[0]) + ' a night, at ' + called(R[0]) + '.';
  }
  function names(r) { return r.sugg.map(function (s) { return '<button type="button" class="ps-name" data-at="' + r.at0 + '" data-name="' + esc(s) + '">' + esc(s) + '</button>'; }).join(''); }
  var offer = answerOffer('proof', ['ps-print']);   // the extension's offer under the sheet, never on paper and not in the copied text (scripts/answer_offer_app.js)
  function show() {
    var P = T.rows.filter(priced1), B = T.rows.filter(function (r) { return !priced1(r); });
    document.documentElement.classList.toggle('ps-ready', P.length > 0);
    $('ps-tools').hidden = $('ps-sheet').hidden = !P.length; offer(P.length > 0);
    var notes = B.map(function (r) { return '<p>' + (T.rows.length > 1 ? '<b>' + esc(r.h) + '.</b> ' : '') + esc(r.msg || 'Not checked.') + '</p>' + names(r); }).join('') +
      (capped ? '<p>You have reached today\u2019s limit of checks from this connection. Tomorrow it starts again.</p>' : '') +
      (P.length === 1 && T.rows.length === 1 ? '<p>Travel rules mostly ask for other hotels nearby, not for one hotel alone. Add two or three above and press again.</p>' : '') +
      P.filter(function (r) { return r.a.name && !readLink.same(r.h, r.a.name, r.a.address); }).map(function (r) { return '<p>For \u201c' + esc(r.h) + '\u201d Google Hotels has \u201c' + esc(r.a.name) + '\u201d. Is that your hotel?</p>'; }).join('') +
      (gl === 'us' || !P.some(function (r) { return r.a.abroad; }) ? '' : '<p>' + (P.every(function (r) { return r.a.abroad; }) ? 'These prices are' : 'Some of these prices are') + ' listed for travelers in another country, named on the sheet. Yours may differ.</p>');
    if (!P.length) { put(capped ? 'The check did not finish.' : paused || T.rows.every(failed) ? 'We could not get prices just now. Try again in a few minutes.' : 'No price came back, so there is nothing to print yet.', notes); say($('ps-line').textContent); return; }
    choices(P); remark(); sheet(); put(answer(), (T.held ? '<p>' + esc(T.held) + '</p>' : '') + notes + (lost ? '<p>' + esc(lost) + '</p>' : '')); say($('ps-line').textContent);
  }
  function view() {   // the answer comes into sight once, when it is there
    var lid = document.querySelector('nav'), top = $('ps-out').getBoundingClientRect().top - (lid ? lid.getBoundingClientRect().bottom : 0) - 12;
    if (top < 0 || top > innerHeight * 0.45) window.scrollBy(0, top);
  }
  async function run(mine) {
    running = true; capped = paused = false; $('ps-go').disabled = true; old.hidden = true;
    document.documentElement.classList.remove('ps-ready');
    $('ps-out').hidden = false; $('ps-tools').hidden = $('ps-sheet').hidden = true; $('ps-booked').innerHTML = ''; offer(false);
    put('Asking the booking sites. Each hotel takes about 5 to 15 seconds.'); progress(); view(); say($('ps-line').textContent);
    var Q = T.rows.filter(function (r) { return !(priced1(r) && Date.now() - r.a.at < FRESH); });
    Q.forEach(function (r) { r.s = 'wait'; r.a = null; });
    var next = async function () { while (Q.length && !capped && !paused) { await check(Q.shift()); progress(); } };
    await Promise.all([next(), next()]);
    T.rows.forEach(function (r) { if (r.s !== 'ok' && r.s !== 'none') { r.s = 'none'; r.msg = 'Not checked.'; } });
    // Two names, one hotel: it stands on the sheet once.
    T.rows.filter(priced1).forEach(function (r, k, P) { var t = r.a.name && P.slice(0, k).filter(function (x) { return priced1(x) && x.a.name === r.a.name && x.a.address === r.a.address; })[0]; if (t) { r.s = 'none'; r.twin = true; r.msg = 'On Google Hotels this is the same hotel as ' + t.h + ', so the sheet shows it once.'; } });
    running = false; $('ps-go').disabled = false; $('ps-go').textContent = GO;
    show(); stale();
    var P = T.rows.filter(priced1), first = T.rows[0];
    if (mine && !P.length) count('try_none:proof');
    if (mine && priced1(first) && P.some(function (r) { return r !== first && alike(r, first) && Math.round(r.a.p) < Math.round(first.a.p); })) count('try_less:proof');   // another hotel on the sheet lists less than the first one
  }

  // ---- the form ----
  var old = document.createElement('p'); old.id = 'ps-old'; old.className = 'ps-bad'; old.style.marginBottom = '12px'; old.hidden = true; $('ps-out').insertBefore(old, $('ps-out').firstChild);
  function hotels() { var H = [], seen = {}; FIELDS.forEach(function (x, k) { var h = x.value.replace(/\s+/g, ' ').trim().slice(0, 120), low = h.toLowerCase(); if (h && !seen[low]) { seen[low] = 1; H.push([h, k]); } }); return H; }
  function formKey() { return JSON.stringify([hotels().map(function (h) { return h[0]; }), $('ps-in').value, $('ps-out-day').value, +$('ps-adults').value]); }
  function stale() { var was = !!T && !running && T.f !== formKey(); old.hidden = !was; old.textContent = was ? 'You changed the form. What stands below is for the stay you asked before: press \u201c' + GO + '\u201d for the new one.' : ''; }
  // What the links hold and this page does not compare is said under the form, follows the form, and stands again beside the sheet.
  var base = '';   // what was said when a link came in
  function behind() { return FIELDS.map(function (x, k) { var r = held[k], v = x.value.replace(/\s+/g, ' ').trim(); if (!r || (v ? r.hotel && !readLink.same(r.hotel, v) : r.hotel)) return null; r.as = v; return r; }).filter(Boolean); }
  function apart() { var L = behind(); return readLink.apart(L, { adults: Number($('ps-adults').value) || 1, in: $('ps-in').value, out: $('ps-out-day').value, page: 'This page compares', day: dayFmt, name: L.some(function (r) { return r.hotel && r.as && r.hotel !== r.as; }) || hotels().length > 1 }); }
  function note() { if (!behind().length) base = base && /^This page compares four/.test(base) ? base : ''; took((base + apart()).trim()); }
  ['input', 'change'].forEach(function (t) { form.addEventListener(t, function () { setTimeout(function () { stale(); note(); }, 0); }); });
  function wrong(el, text) { FIELDS.concat([$('ps-in'), $('ps-out-day')]).forEach(function (x) { if (x === el) x.setAttribute('aria-invalid', 'true'); else x.removeAttribute('aria-invalid'); }); $('ps-msg').textContent = text; if (el) el.focus(); }
  function took(text) { $('ps-took').textContent = text; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (running) return;
    var i = $('ps-in').value, o = $('ps-out-day').value, now = ymd(new Date()), H = hotels();
    if (!H.length) return wrong(FIELDS[0], 'Type the hotel first, with its town.');
    if (!/^20\d\d-\d\d-\d\d$/.test(i)) return wrong($('ps-in'), 'Pick your check-in.');
    if (i < now) return wrong($('ps-in'), 'This check-in is over. Booking sites list no prices for past nights, so this sheet cannot be made afterwards.');
    if (!/^20\d\d-\d\d-\d\d$/.test(o) || o <= i) return wrong($('ps-out-day'), 'Pick a check-out after your check-in.');
    if (between(i, o) > 30) return wrong($('ps-out-day'), 'Booking sites list stays of up to 30 nights here. Pick an earlier check-out.');
    var mine = human(e), had = T && T.i === i && T.o === o && S.adults === +$('ps-adults').value ? T.rows : [];
    var known = function (h) { return had.filter(function (r) { return priced1(r) && r.h === h && Date.now() - r.a.at < FRESH; }).length; };
    var need = H.filter(function (h) { return !known(h[0]); }).length, left = MOST - spent();
    if (need > left) return wrong(null, 'This page makes ' + MOST + ' checks in ten minutes, and ' + (left > 0 ? 'only ' + left + (left === 1 ? ' is' : ' are') + ' left: this sheet needs ' + need + '.' : 'they are used up.') + ' Wait a few minutes and press again.' + (ready() ? ' Your last sheet stays below.' : ''));
    wrong(null, ''); base = ''; note();
    if (mine) count('try_run:proof');
    keep();
    S.adults = Number($('ps-adults').value) || 1;
    T = { i: i, o: o, n: between(i, o), f: formKey(), held: apart().trim(), rows: H.map(function (h) { var was = had.filter(function (r) { return priced1(r) && r.h === h[0]; })[0]; if (was) was.at0 = h[1]; return was || { h: h[0], i: i, o: o, s: '', a: null, msg: '', sugg: [], none: null, at: 0, at0: h[1] }; }) };
    run(mine);
  });
  // A link of a hotel's page, pasted where a name goes: the name is read out of its letters, here in the browser. The link is not opened, sent or kept.
  var held = [], chosen = false;   // the link behind each field; whether somebody has said for how many
  var by = -1, DEF = $('ps-adults').value, fromLink = '';   // the field whose link set the adults, and what it set
  $('ps-adults').addEventListener('change', function () { chosen = true; by = -1; base = base.replace(/ It does not say for how many[^.]*\./, ''); });
  function link(x, t) {
    var r = readLink(t), k = FIELDS.indexOf(x), now = ymd(new Date()), got = [r], left = 0;
    if (r.why === 'none') return false;
    x.value = r.hotel || ''; held[k] = r;
    // A text with several links: each hotel takes the next empty field.
    r.more.forEach(function (q) { var e = FIELDS.filter(function (y) { return y !== x && !y.value.trim(); })[0]; if (!e) { left++; return; } e.value = q.hotel; held[FIELDS.indexOf(e)] = q; got.push(q); });
    var first = got.filter(function (q) { return q.in >= now; })[0], who = got.filter(function (q) { return q.adults; })[0], stay = first && !$('ps-in').value && !$('ps-out-day').value;
    if (stay) { $('ps-in').value = first.in; $('ps-out-day').min = addDays(first.in, 1); $('ps-out-day').value = first.out; }
    var half = !stay && !$('ps-in').value && r.start >= now;
    if (half) { $('ps-in').value = r.start; $('ps-out-day').min = addDays(r.start, 1); }
    // The first link says for how many, unless the visitor did. A new link in the same field takes that back.
    var back = '', mineK = by === k || by < 0 || !FIELDS[by].value.trim();
    if (!chosen && who && mineK) { $('ps-adults').value = fromLink = String(Math.min(who.adults, 6)); by = FIELDS.indexOf(FIELDS.filter(function (y, n) { return held[n] === who; })[0]); }
    else if (!chosen && !who && by === k && $('ps-adults').value === fromLink) { if (fromLink !== DEF) back = ' It does not say for how many, so this is for ' + n2(+DEF, 'adult') + '.'; $('ps-adults').value = DEF; by = -1; }
    var all = got.map(function (q) { return q.hotel; }), nights = stay ? dayFmt(first.in) + ' to ' + dayFmt(first.out) : '';
    base = (!r.hotel ? 'This link does not name the hotel. Type its name.' + (nights ? ' Its nights are filled in: ' + nights + '.' : '')
      : all.length > 1 ? 'From your links: ' + all.slice(0, -1).join('; ') + ' and ' + all[all.length - 1] + (nights ? ', ' + nights : '') + '. Are these the hotels?'
      : 'From your link: ' + r.hotel + (nights ? ', ' + nights : '') + '. Is that the hotel?')
      + (r.in && r.in < now && !stay ? ' Its nights are over, so pick yours.' : half ? ' It has a check-in, ' + dayFmt(r.start) + ', but no check-out: pick it.' : '') + readLink.also(r)
      + (left ? ' ' + n2(left, 'more hotel') + ' did not fit: this page takes four.' : '') + back;
    note(); stale();
    return true;
  }
  FIELDS.forEach(function (x) {
    x.addEventListener('paste', function (e) { var t = e.clipboardData ? e.clipboardData.getData('text') : ''; if (readLink.has(t) && link(x, t)) e.preventDefault(); });
    // The field has room for a whole link (some keyboards put one in without a paste); a name is still cut at 120 letters. A link typed letter by letter is read when the field is left.
    x.addEventListener('input', function (e) {
      if (!x.value.trim()) held[FIELDS.indexOf(x)] = null;   // an emptied field has no link behind it
      if (readLink.begun(x.value)) { if (readLink.has(x.value) && (!/^(insertText|insertComp|delete|history)/.test(e.inputType || '') || (e.data || '').length > 12)) link(x, x.value); }
      else if (x.value.length > 120) x.value = x.value.slice(0, 120);
    });
    x.addEventListener('change', function () { if (readLink.has(x.value)) link(x, x.value); if (x.value.length > 120) x.value = x.value.slice(0, 120); });
  });
  $('ps-in').addEventListener('change', function () { var i = this.value; if (!/^20\d\d-/.test(i)) return; $('ps-out-day').min = addDays(i, 1); if ($('ps-out-day').value && $('ps-out-day').value <= i) $('ps-out-day').value = addDays(i, 1); });
  $('ps-booked').addEventListener('change', sheet);
  $('ps-sub').addEventListener('click', function (e) { var b = e.target.closest('[data-name]'); if (!b || running) return; FIELDS[+b.getAttribute('data-at')].value = b.getAttribute('data-name'); if (form.requestSubmit) form.requestSubmit(); else $('ps-go').click(); });

  // ---- out of the page: paper, a PDF, or text ----
  var title = document.title;
  var ready = function () { return document.documentElement.classList.contains('ps-ready'); };
  window.addEventListener('beforeprint', function () { if (!ready()) return; title = document.title; document.title = 'Hotel price comparison ' + utc(T.rows.filter(priced1)[0].a.at).slice(0, 10); count('try_go:proof'); });   // the name a PDF gets
  window.addEventListener('afterprint', function () { if (ready()) document.title = title; });
  $('ps-print').addEventListener('click', function (e) { if (human(e)) count('try_go:proof'); window.print(); });
  $('ps-copy').addEventListener('click', async function (e) {
    if (human(e)) count('try_go:proof');
    var t = asText(), ok = false, b = $('ps-hand');
    try { await navigator.clipboard.writeText(t); ok = true; } catch (x) { ok = false; }
    if (!ok) { b.hidden = false; b.value = t; b.focus(); b.select(); try { ok = document.execCommand('copy'); } catch (x) { ok = false; } if (ok) b.hidden = true; }
    $('ps-copied').textContent = ok ? 'Copied.' : 'Copy it from the box below.';
  });

  // ---- open: the address fills the form (?hotel=A&hotel=B&in=2027-05-14&out=2027-05-16&adults=1), it starts nothing ----
  (function () {
    var q = new URLSearchParams(location.search), get = function (k) { return (q.get(k) || '').trim(); }, now = ymd(new Date()), good = /^20\d\d-\d\d-\d\d$/, i = get('in'), o = get('out');
    var H = q.getAll('hotel').concat(q.getAll('hotel2'), q.getAll('hotel3'), q.getAll('hotel4')).map(function (x) { return x.replace(/\s+/g, ' ').trim().slice(0, 120); }).filter(Boolean);
    H.slice(0, HOTELS).forEach(function (h, k) { FIELDS[k].value = h; });
    if (H.length > HOTELS) took(base = 'This page compares four hotels at a time. Not filled in: ' + H.slice(HOTELS).join('; ') + '.');
    $('ps-in').min = now; $('ps-out-day').min = addDays(now, 1);
    if (good.test(i) && good.test(o) && i >= now && o > i) { $('ps-in').value = i; $('ps-out-day').value = o; $('ps-out-day').min = addDays(i, 1); }
    if (/^[1-6]$/.test(get('adults'))) { $('ps-adults').value = get('adults'); chosen = true; }
    count('try_view:proof');
  })();
})();
