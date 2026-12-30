// trip-list-de.js: trip-list.js with the reader for German lists (scripts/trip_list_de/). WRITTEN BY scripts/trip_list_page.py from landing/public/hotel-price-checker.html
// (the lifted part), scripts/paste_link_read.js (word for word) and scripts/trip_list_app.js: edit those, never this file.
(function () {
  var form = document.getElementById('tl-form');
  if (!form || window.UBTripList) return;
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
    readLink.inner = { START: START, LINK: LINK, BARE: BARE, whole: whole, unwrap: unwrap, plainly: plainly };
    return readLink;
  })();
  // ---- this page's own side (scripts/trip_list_app.js) ----
  var MAX = 30, FRESH = 30 * 60 * 1000, KEY = 'ub_list', KEEP = 180 * 864e5;
  // The words: English as written here, or their translation from /i18n/list.<language>.json (i18n.js, data-page="list": French and Spanish). Every sentence is one whole T('...', { values }), so that a
  // language can order its words, and a sentence for one stands apart from the one for more. scripts/i18n_check.mjs fails on a sentence without its translation. reading() and check() are lifted by other
  // pages as well, so theirs stand here in plain English and get their T() in scripts/trip_list_page.py (SAID).
  var T = L10N ? L10N.t : function (s, v) { return String(s).replace(/\{([A-Za-z_]+)\}/g, function (m, k) { return v && k in v ? String(v[k]) : m; }); };
  var onDate = function (s) { return L10N ? L10N.date(parseYmd(s), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : dayFmt(s); };
  // A page of ours in the visitor's language, where there is one ("@links" of the dictionary); else the English one.
  var pageOf = function (path) { return L10N && L10N.link(path) || path; };
  // The line about the hotel's own site: the checker's for English, and whole sentences for a translation.
  function ownSite(a, name, shown, cur) {
    if (!L10N) return ownLine(a, name, shown, cur);
    if (!a || a.own === undefined || a.engine === 'makcorps') return '';
    var o = a.own;
    if (o === null) return T('Google\'s list has no price from the hotel\'s own site for these dates. Ask the hotel too: it may have one.');
    if (o.source === name) return T('{site} is the hotel\'s own site.', { site: esc(name) });
    var d = shown == null ? null : Math.round(o.allIn) - Math.round(shown), m = o.memberPrice ? o.memberPrice.allIn : null, v = { price: fmt(o.allIn, cur), site: esc(name), more: d == null ? '' : fmt(Math.abs(d), cur) };
    return (a.feesUnverified || o.allInEstimated ? T('The hotel\'s own site: about <strong>{price}</strong> a night.', v) : T('The hotel\'s own site: <strong>{price}</strong> a night all in.', v)) +
      (d == null ? '' : ' ' + (d > 0 ? T('That is {more} more than {site}.', v) : d < 0 ? T('That is {more} less than {site}.', v) : T('That is the same as {site}.', v))) +
      (m != null && Math.round(m) < Math.round(o.allIn) ? ' ' + T('Members who sign in there: {price}.', { price: fmt(m, cur) }) : '');
  }
  var isAuto = false, byMail = false, watchSet = '';
  try { isAuto = navigator.webdriver === true || CRAWLER_UA.test(navigator.userAgent || ''); } catch (x) { isAuto = false; }
  // A person's own press: a trusted event within five seconds of a tap, click or key (the checker's rule).
  var lastInput = 0;
  ['pointerdown', 'touchstart', 'keydown', 'click'].forEach(function (t) {
    document.addEventListener(t, function (e) { if (e.isTrusted) lastInput = Date.now(); }, { capture: true, passive: true });
  });
  var human = function (e) { return !isAuto && !(e && e.isTrusted === false) && Date.now() - lastInput <= 5000; };
  // Daily totals by name only, each once per page load.
  var sent = {};
  function count(name) {
    if (isAuto || sent[name]) return;
    sent[name] = 1;
    var body = JSON.stringify({ ev: name });
    try { if (navigator.sendBeacon && navigator.sendBeacon(API + '/event', body)) return; } catch (x) { /* fall through */ }
    try { fetch(API + '/event', { method: 'POST', body: body, keepalive: true }).catch(function () {}); } catch (x) { /* ignore */ }
  }

  // ---- reading a line: hotel, town, check-in, check-out, in the ways people write dates ----
  // Rules (2026-12-22, after a helper tried to break the first version): dates this page cannot read leave the line open, it never
  // puts dates there that the visitor did not give; day or month first is one decision for the whole text; dates in a heading, or
  // on a line of their own ("Check-in: May 3"), go to the hotels beside them; a table is read by its header row.
  var MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  var MON = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?(?![a-z])';
  var MONX = MON.replace('(jan', '(?:jan');  // the same words, no group of its own
  var NTH = '(?:st|nd|rd|th)?', DAY = '(\\d{1,2})' + NTH + '(?!\\d)', GAP = '(?:\\s+|[-\\/.]\\s*)', OF = '(?:of\\s+)?';
  // The year after a day and its month: 2027, or 26 to 29 when that number is no day, no count of nights and no time.
  var YEAR = '(?:(?:,?\\s+|[-\\/.])[\'\\u2019]?(20\\d\\d|2[6-9])(?!\\d|\\s*(?:nights?\\b|nts?\\b|:\\d|(?:st|nd|rd|th)\\b|' + MONX + ')))?';
  var WEEK = '(?:\\b(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:day)?\\.?,?\\s+)?';
  var TO = '\\s*(?:-|\\u2013|\\u2014|~|\\u301c|\\uff5e|\\u2192|\\b(?:to|until|till|through|thru)\\b)\\s*', NOTDAY = '(?!\\s*(?:nights?\\b|nts?\\b|' + MONX + '|[\\/.:]\\d))';
  var MARK = '\u0001';
  // Dots put the day first wherever people write them (Germany, Poland, Turkey, the Nordics, Israel), whatever the rest of the text does.
  var DTO = '\\s*(?:-|\\u2013|\\u2014|~|\\u2192|\\b(?:to|until|till|through|bis|tot|t\\/m|do|al?|au|til)\\b)\\s*', DM = '(\\d{1,2})\\.\\s?(\\d{1,2})', DY = '\\.\\s?(20\\d\\d|\\d\\d)(?!\\d|\\.\\d)';
  // Each: the pattern, its [year or '', month, day] once or twice, and whether it is written in numbers only.
  var DATES = [
    // July 4-7, 2027 | 4-7 July 2027: two days of one month
    [WEEK + '\\b' + MON + '\\s+' + DAY + TO + DAY + NOTDAY + YEAR, function (m) { return [[m[4], m[1], m[2]], [m[4], m[1], m[3]]]; }],
    [WEEK + '\\b' + DAY + TO + WEEK + DAY + '\\s+' + OF + MON + YEAR, function (m) { return [[m[4], m[3], m[1]], [m[4], m[3], m[2]]]; }],
    ['(20\\d\\d)([-\\/.])(\\d{1,2})\\2(\\d{1,2})(?!\\d)', function (m) { return [[m[1], m[3], m[4]]]; }, true],
    // 30.12. - 2.1.2027 | 5.-8.1.2027 | 5.1. - 8.1. | 5. 1. 2027
    [DM + '\\.?' + DTO + DM + DY, function (m) { return [['', m[2], m[1]], [full(m[5]), m[4], m[3]]]; }, true],
    ['(\\d{1,2})(?:\\.' + DTO + '|[-\\u2013])' + DM + DY, function (m) { return +m[1] < +m[2] ? [[full(m[4]), m[3], m[1]], [full(m[4]), m[3], m[2]]] : null; }, true],
    [DM + '\\.' + DTO + DM + '\\.(?!\\s?\\d)', function (m) { return [['', m[2], m[1]], ['', m[4], m[3]]]; }, 2],
    // 26-29/8: a day over 12 says which is the month
    ['(\\d{1,2})[-\\u2013](\\d{1,2})\\/(\\d{1,2})(?![\\d\\/])', function (m) { return +m[1] < +m[2] && +m[2] > 12 ? [['', m[3], m[1]], ['', m[3], m[2]]] : null; }, 2],
    ['(\\d{1,2})\\.\\s(\\d{1,2})\\.\\s(20\\d\\d)(?!\\d)', function (m) { return [[m[3], m[2], m[1]]]; }, true],
    // 14-16/07/2027 | 14 to 16/07/2027 | 14 to 16/07: the first day without its month, so the day stands first in the second one too
    ['(\\d{1,2})(?:[-\\u2013]|\\s*[\\u2192~]\\s*|\\s+(?:to|until|till|through|thru)\\s+)(\\d{1,2})([-\\/.])(\\d{1,2})\\3(20\\d\\d(?!\\d)|\\d\\d(?!\\d|\\3\\d))', function (m) { return +m[1] < +m[2] ? [[full(m[5]), m[4], m[1]], [full(m[5]), m[4], m[2]]] : null; }, true],
    ['(?:^|[,(:;]\\s*|\\bfrom\\s+)(\\d{1,2})\\s+[-\\u2013]\\s+(\\d{1,2})([-\\/.])(\\d{1,2})\\3(20\\d\\d(?!\\d)|\\d\\d(?!\\d|\\3\\d))', function (m) { return +m[1] < +m[2] ? [[full(m[5]), m[4], m[1]], [full(m[5]), m[4], m[2]]] : null; }, true],
    ['(\\d{1,2})\\s+(?:to|until|till|through|thru)\\s+(\\d{1,2})\\/(\\d{1,2})(?![\\d\\/])', function (m) { return +m[1] < +m[2] ? [['', m[3], m[1]], ['', m[3], m[2]]] : null; }, 2],
    ['(\\d{1,2})([-\\/.])(\\d{1,2})\\2(20\\d\\d(?!\\d)|\\d\\d(?!\\d|\\2\\d))', function (m) { return [inOrder(m[4], m[1], m[3], m[2] === '.')]; }, true],
    // July 4, 2027 (never the "Mar 3" of "Casa del Mar 3-6 May") | 4 July 2027, 4-Jul-27
    [WEEK + '\\b' + MON + GAP + DAY + '(?!' + TO + '\\d{1,2}' + NTH + '\\s+' + OF + MONX + ')' + YEAR, function (m) { return [[m[3], m[1], m[2]]]; }],
    [WEEK + '\\b' + DAY + GAP + OF + MON + YEAR, function (m) { return [[m[3], m[2], m[1]]]; }]
  ].map(function (d) { return [new RegExp(d[0], 'gi'), d[1], d[2]]; });
  // 7/4 to 7/7: only as a pair, so the "24/7" in a name stays a name. Joined by a "to" first, then side by side.
  var PAIRS = [TO, '[\\s,;()]*(?:\\b(?:check[\\s-]?out|and|depart(?:ure|ing)?)\\b[\\s:]*)?'].map(function (j) { return new RegExp('(\\d{1,2})\\/(\\d{1,2})' + j + '(\\d{1,2})\\/(\\d{1,2})(?![\\d\\/])', 'gi'); });
  // Something that looks like a date, in any language: such a line is never given other dates.
  var HALF = new RegExp('\\d(?:[-\\u2013\\u2192]|\\s*\\b(?:to|until|till|through|thru|au|al|bis|tot)\\b\\s*)' + MARK + '|' + MARK + '(?:[-\\u2013\\u2192]|\\s*\\b(?:to|until|till|through|thru|au|al|bis|tot)\\b\\s*)\\d', 'i');
  var DATEISH = new RegExp('\\b20[2-9]\\d\\b|\\b\\d{1,2}(?:st|nd|rd|th|\\.)?[\\s\\/-]*' + MONX + '|\\b' + MONX + '[\\s\\/-]*\\d{1,2}(?!\\d)|(?:^|[^\\d.,\\/])\\d{1,2}[.\\/]\\d{1,2}(?:[.\\/](?!\\d)|(?=\\s*(?:-|\\u2013|~|to\\b)\\s*\\d))|\\d{1,2}\\s*[\\u6708\\uc6d4]|' +
    '\\b\\d{1,2}\\.?\\s+(?:de\\s+)?(?:janv|f\\u00e9vr|mars|avril|mai|juin|juil|ao\\u00fbt|d\\u00e9c|januar|febr|m\\u00e4rz|juni|juli|okt|dez|enero|marzo|abril|mayo|junio|julio|agosto|dic|gen|maggio|giugno|luglio|sett|ott|fev|mar\\u00e7o|maio|junho|julho|set|out)', 'i');

  // Day or month first. DF is the order now tried, miss counts the dates that cannot be read in it (13/5 as month 13).
  var DF = false, miss = 0;
  function full(y) { return y && y.length === 2 ? '20' + y : y || ''; }
  function inOrder(y, a, b, dots) {
    var day = dots || DF;
    if (day ? +b > 12 : +a > 12) { if (!dots) miss++; day = !day; }
    return day ? [full(y), b, a] : [full(y), a, b];
  }
  function asDay(y, m, d) {
    m = MONTHS[String(m).slice(0, 3).toLowerCase()] || +m; d = +d; y = +y < 100 ? 2000 + +y : +y;
    if (!(m >= 1 && m <= 12 && d >= 1 && d <= 31)) return '';
    var t = new Date(y, m - 1, d);
    return t.getMonth() === m - 1 && t.getDate() === d ? ymd(t) : '';
  }
  function addDays(s, n) { var d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); }
  function between(a, b) { return Math.round((parseYmd(b) - parseYmd(a)) / 864e5); }
  // [year or '', month, day] twice -> two dates. A year said once counts for both; none said means the next time that day comes.
  function settle(found) {
    var a = found[0], b = found[1], now = ymd(today), y = today.getFullYear();
    var ya = a[0] || (b && b[0]) || '', yb = (b && b[0]) || a[0] || '', out = ['', ''];
    out[0] = asDay(ya || y, a[1], a[2]);
    if (!ya && out[0] && out[0] < now) out[0] = asDay(y + 1, a[1], a[2]);
    if (!b) return out;
    out[1] = asDay(yb || (out[0] || String(y)).slice(0, 4), b[1], b[2]);
    if (out[0] && out[1] && out[1] <= out[0]) {
      if (!b[0]) out[1] = asDay(+out[1].slice(0, 4) + 1, b[1], b[2]);          // Dec 30, 2026 to Jan 2
      else if (!a[0]) out[0] = asDay(+out[0].slice(0, 4) - 1, a[1], a[2]);      // Dec 30 to Jan 2, 2027
    }
    return out;
  }
  // The first date in the text. Numbers count only as a day that exists, this year or one of the next three, and never in the
  // middle of a longer number (a phone, "8.9/10").
  function nextDate(t) {
    var best = null, y0 = today.getFullYear();
    DATES.forEach(function (d) {
      var re = d[0], m; re.lastIndex = 0;
      while ((m = re.exec(t)) && !(best && m.index >= best.at)) {
        var kept = miss, days = d[1](m), y = days && +(days[0][0] || (days[1] || days[0])[0] || (d[2] === 2 ? y0 : 0));
        if (days && (!d[2] || (!/\d$|\d[.\/]$/.test(t.slice(0, m.index)) && y >= y0 - 1 && y <= y0 + 3 && days.every(function (x) { return asDay(x[0] || y, x[1], x[2]); })))) { best = { at: m.index, end: m.index + m[0].length, days: days }; return; }
        miss = kept; re.lastIndex = m.index + 1;
      }
    });
    return best;
  }

  var HOTELISH = /\b(?:hotels?|h\u00f4tel|hostels?|inns?|motels?|resorts?|lodges?|suites?|villas?|b&b|bed and breakfast|guest\s?house|ryokan|riad|pousada|pension|palace|palazzo|ch[a\u00e2]teau|manor|cottages?|apartments?|aparthotel|marriott|hilton|hyatt|sheraton|westin|novotel|ibis|mercure|sofitel|radisson|hampton|courtyard|fairmont|ritz|four seasons|intercontinental|ramada|wyndham|moxy|aloft|citizenm|travelodge)\b/i;
  // Hotels whose names do not say so and read like a place: "Arlo SoHo", "The Nolita", "Tribeca Grand" (2026-12-29: with their nights over another line they were taken for the town, and dropped out without a word).
  var HOUSES = /\bextended stay\b|\bworldmark\b|^the\s(?!(?:hague|hamptons|cotswolds|maldives|bahamas|netherlands|philippines|gambia|azores|algarve|highlands|dolomites|catskills|berkshires|poconos|adirondacks|ozarks|rockies|burren|woodlands|villages|bronx|isles?|big|gold|outer|jersey|florida|lake|peak|finger|great|grand canyon|canadian|scottish|french|amalfi|black|cape|north|south|east|west|coast|city|beach|mountains?|islands?|first|second|third|next|last|same|rest)\b)[a-z]|\b(?:arlo|hoxton|kimpton|thompson|andaz|loews|omni|yotel\w*|citizenm|generator|selina|25hours|motel one|mama shelter|room mate|rosewood|waldorf|shangri-?la|mandarin oriental|four points|hard rock|st\.? regis|home2|tru by|soho house|pod (?:\d+|times|brooklyn))\b|^(?:ace|wynn|encore|virgin hotels?)\b|\S\s(?:grand|house)$/i;
  var WORDS = /[^\s\d,.;:$()-]{2}/;
  // "Stop 2:", "Day 1-3 -", "Hotel:" in front of a name.
  var LABEL = /^\W*(?:(?:stop|days?|nights?|leg|part|option)\s*#?\s*\d{1,2}(?:\s*[-\u2013]\s*\d{1,2})?\s*(?:[:.,)\u2013\u2014-]\s*|$)|(?:option|choice)\s+[a-f]\s*[:.)\u2013\u2014-]\s*|(?:hotel|stay|lodging|accommodation|property|hotel name|name|where|staying at|overnight)\s*:\s*)/i;
  var PLACE = /^[A-Z\u00c0-\u00dd]\S*(?:\s+(?:[A-Z\u00c0-\u00dd]\S*|de|da|do|del|la|le|di))*$/;   // Lisbon, New York: not "rooftop bar"
  var AFTER = /^(?:booked|paid|confirmed|reserved|done|free|breakfast|from|about|approx|incl|with|no\b|~|[$\u20ac\u00a3]|\d)/i;
  var EDGE = '(?:[\\s,;|:()\\[\\]\\u2013\\u2014>\\u2192*-]|\\b(?:check[\\s-]?in|check[\\s-]?out|arriv(?:e|al|ing)|depart(?:ure|ing)?|from|to|until|till|through|for|on|and|of|at|in|when|trip|travel|dates?|stay(?:ing)?|vom|von|bis|dal|du|tot|til)\\b)*';
  function tidy(x) {
    x = x.replace(/\s*,(?:\s*,)*\s*/g, ', ').replace(/\s+/g, ' ').replace(/^[\s,;:|"'\u201c\u201d\u2013\u2014>\u2192-]+|[\s,;:|"\u201c\u201d\u2013\u2014-]+$/g, '');
    return (x.match(/\(/g) || []).length > (x.match(/\)/g) || []).length ? x + ')' : x;
  }
  function plainName(x) {  // no time of day, no price, no party size, no label
    x = x.replace(/\s*\(?\b(?:(?:from|after|before|by|until|till|at)\s+)?(?:\d{1,2}(?::\d\d)?\s*(?:am|pm|a\.m\.|p\.m\.)(?![a-z])|\d{1,2}:\d\d(?!\d)|noon\b)(?:\s*(?:-|\u2013|to)\s*(?:\d{1,2}(?::\d\d)?\s*(?:am|pm)?|noon)(?![a-z\d]))?\)?/gi, ' ').replace(/\s*\([^)]*[$\u20ac\u00a3\u00a5]\s?\d[^)]*\)/g, '').replace(/[\s,;:\u2013\u2014-]*(?:~|about|approx\.?|from|for)?\s*[$\u20ac\u00a3\u00a5]\s?\d[\d,.]*(?:\s*(?:\/|per|a)\s*night)?.*$/i, '').replace(/[\s,;(]+\d{1,2}\s*(?:adults?|guests?|people|rooms?)\b.*$/i, '');
    x = x.replace(FACE, '');   // "\u2705 Rosewood Baha Mar"
    if (/^\s*\S*[A-Z\u00c0-\u00dd]/.test(x)) x = x.replace(/(\S)\s*\([a-z][a-z ,'\u2019-]*\)\s*$/, '$1');   // "(too expensive)", a remark; "(Lisbon)" is a town
    for (var k = 0; k < 2; k++) x = x.replace(LABEL, '');
    return tidy(x.split(',').filter(function (y) { return !aside(y); }).join(','));
  }
  // Who travels, how many rooms, a limit, a thank you: beside the dates they are no hotel ("January 15 to 17, 2 adults" under a list, December 28).
  var MANYX = '(?:\\d{1,2}|an?|one|two|three|four|five|six|seven|eight|nine|ten|our|the)', WHO = '(?:adults?|guests?|people|persons?|ppl|pax|travell?ers?|friends|couples?|kids?|child(?:ren)?|infants?|bab(?:y|ies)|toddlers?|teen(?:ager)?s?|rooms?|nights?|nts?|beds?|(?:queen|king|double|twin|single)s?(?:\\s+(?:size\\s+)?(?:beds?|rooms?))?)';
  var ASIDE = new RegExp('^(?:(?:for|we are|we.re|there are|just|only|party of|family of|group of|a total of)\\s+)*(?:' + MANYX + '\\s+)?(?:' + WHO + ')(?:\\s+(?:total|each|per room|sharing|\\(?ages?\\b.*|aged\\b.*))?$|^(?:(?:for|we are|we.re|just|only|a)\\s+)*(?:party|family|group) of ' + MANYX + '$|^for ' + MANYX + '$|^(?:for\\s+)?(?:just\\s+|only\\s+)?(?:me|myself|us|both of us|the two of us|(?:my|our|the) family|(?:my (?:wife|husband|partner) and )?(?:me|i))$|^(?:for\\s+)?(?:all|both|each|the same|same (?:dates|nights) for (?:all|both|each))(?: of (?:them|these))?$|^(?:under|below|max(?:imum)?|up to|less than|no more than|budget)$|^(?:many )?(?:thanks|thank you|thx|ty|cheers|please|pls)(?: (?:so much|a lot|in advance))?$|^(?:dates )?(?:are |is )?(?:a (?:bit|little) )?flexible$|^(?:usd|eur|gbp|cad|aud)$', 'i');
  function aside(y) {
    y = y.replace(/[().!?]+/g, ' ').replace(/\s+/g, ' ').trim();
    return !!y && y.split(/\s*(?:&|\+|\/|\band\b|\bwith\b)\s*/i).filter(Boolean).every(function (z) { return ASIDE.test(z); });
  }
  // The hotel (and town) in what is left of the line once its dates are out; each place a date was cut from is a MARK.
  function nameOf(t, bold) {
    var turned = new RegExp(MARK + '[\\s)\\]]*:\\s*\\S').test(t), dash = !turned && new RegExp(MARK + '[\\s)\\]]*[-\\u2013\\u2014]\\s+[^\\s' + MARK + ']').test(t);   // "Lisbon (May 3-6): Hotel Mundial", "split 5-8 june - hotel x"
    var L = t.replace(new RegExp(EDGE + MARK + EDGE, 'gi'), MARK).split(MARK).map(plainName).filter(function (x) { return WORDS.test(x); });
    if (!L.length) return '';
    var name = L[0], m;
    if (dash && L.length === 2 && !AFTER.test(L[1]) && !HOTELISH.test(L[0]) && L[0].split(' ').length < 4 && L[1].split(' ').length < 7) return L[1] + (has(L[1], L[0]) ? '' : ', ' + L[0]);
    if (turned && L.length > 1 && !AFTER.test(L[1]) && !(HOTELISH.test(L[0]) && !HOTELISH.test(L[1]))) return L[1] + (has(L[1], L[0]) ? '' : ', ' + L[0]);
    if (bold) {
      var b = plainName(bold.replace(new RegExp(EDGE + MARK + EDGE, 'gi'), ' ')), at = WORDS.test(b) ? name.toLowerCase().indexOf(b.toLowerCase()) : -1;
      if (at === 0) {
        var rest = name.slice(b.length), town = /^(?:\s*,\s*[^,.;:(\u2013\u2014-]{2,40}|\s*\([^)]{2,40}\))+/.exec(rest), more = tidy(rest);
        if (!HOTELISH.test(b) && HOTELISH.test(more) && more.length < 70) return more + ', ' + b;                              // **Lisbon** - Hotel Mundial
        return town ? tidy(b + town[0]) : PLACE.test(more) && more.length < 30 && placed(more) ? b + ', ' + more : b;         // what follows is a description
      }
    }
    m = /^([^:,|]{2,30}):\s+(\S.*)$/.exec(name);                                                                                // Lisbon: Hotel Mundial
    if (m && aside(m[1]) && WORDS.test(m[2])) name = m[2];   // "Family of 4: Hotel Carlton, Lyon"
    else if (m && !HOTELISH.test(m[1]) && WORDS.test(m[2])) name = m[2] + (has(m[2], m[1]) ? '' : ', ' + m[1]);
    return name;
  }
  function has(a, b) { return a.toLowerCase().indexOf(b.toLowerCase()) >= 0; }

  // One line as it stands: its name, its dates, and what kind of line it is.
  var JOINED = /^[\s,]*(?:to|until|till|through|thru|and|[-\u2013\u2014])\s*(?:the\s+)?(?:(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*\.?,?\s*)?$/i;
  function readOne(raw) {
    var s = String(raw || '').slice(0, 400), bold = /\*\*([^*]{2,}?)(:?)\*\*(\s*:)?/.exec(s);
    var r = { raw: s.trim(), h: '', i: '', o: '', found: [], n: 0, odd: false, hash: /^\s*#{1,6}\s/.test(s), bullet: /^\s*(?:[-*+\u2022\u25aa\u2013]|\d{1,2}[.)])\s+/.test(s), colon: /:\s*(?:\*\*|__)?\s*$/.test(s) };
    var cut = function (x) {
      var k = 0, d, nights = '';
      // "free cancellation until April 30": a date, but none of the stay's
      var cx = /\b(?:free\s+|fully\s+)?(?:cancel\w*|refundable)\b[^.;|]{0,25}?\b(?:until|till|by|before|up to)\b\s*(?:\d{1,2}:\d\d\s*(?:am|pm)?\s*(?:on\s+)?)?/i.exec(x), cd = cx && nextDate(x.slice(cx.index + cx[0].length));
      if (cd && cd.at < 3) x = x.slice(0, cx.index) + x.slice(cx.index + cx[0].length + cd.end);
      // "The wedding is on Saturday 4 September 2027. Stay from Friday 3 September to Sunday 5 September 2027": a day by itself, then two that belong together. The two are the stay.
      var d1 = nextDate(x), y1 = d1 && d1.days.length === 1 ? x.slice(d1.end) : '', d2 = y1 && nextDate(y1), z1 = d2 ? y1.slice(d2.end) : '', d3 = z1 && d2.days.length === 1 && nextDate(z1);
      if (d2 && !JOINED.test(y1.slice(0, d2.at)) && (d2.days.length === 2 || (d3 && d3.days.length === 1 && JOINED.test(z1.slice(0, d3.at))))) {
        r.found = (d2.days.length === 2 ? d2.days : d2.days.concat(d3.days)).map(function (q) { q = q.slice(); if (!q[0] && !d3) q[0] = d1.days[0][0]; return q; });
        if (d3 && !r.found[1][0]) r.found.forEach(function (q) { q[0] = q[0] || d1.days[0][0]; });
        x = x.slice(0, d1.at) + ' ' + y1.slice(0, d2.at) + MARK + (d3 ? z1.slice(d3.end) : z1);
      }
      while (r.found.length < 2 && k++ < 4 && (d = nextDate(x))) {
        r.found = r.found.concat(d.days.slice(0, 2 - r.found.length));
        x = x.slice(0, d.at) + MARK + x.slice(d.end);
      }
      var m;
      if (r.found.length === 1) {   // 6/30-7/4/2027 | 6/30/2027-7/4
        if ((m = new RegExp('(\\d{1,2})\\/(\\d{1,2})' + TO + MARK).exec(x))) r.found.unshift(inOrder('', m[1], m[2]));
        else if ((m = new RegExp(MARK + TO + '(\\d{1,2})\\/(\\d{1,2})(?![\\d\\/])').exec(x))) r.found.push(inOrder('', m[1], m[2]));
        if (m) x = x.slice(0, m.index) + MARK + x.slice(m.index + m[0].length);
      }
      for (k = 0; !r.found.length && k < PAIRS.length; k++) {
        PAIRS[k].lastIndex = 0;
        while (!r.found.length && (m = PAIRS[k].exec(x))) {
          if (/\d$|\d[.\/]$/.test(x.slice(0, m.index)) || [m[1], m[2], m[3], m[4]].some(function (v) { return +v < 1 || +v > 31; }) || (+m[1] > 12 && +m[2] > 12) || (+m[3] > 12 && +m[4] > 12)) { PAIRS[k].lastIndex = m.index + 1; continue; }
          r.found = [inOrder('', m[1], m[2]), inOrder('', m[3], m[4])];
          x = x.slice(0, m.index) + MARK + x.slice(m.index + m[0].length);
        }
      }
      if (r.found.length && (nights = /[\s(,]*\b(\d{1,2})[\s-]*(?:nights?|nts?)\b\)?/i.exec(x))) { r.n = +nights[1]; x = x.slice(0, nights.index) + MARK + x.slice(nights.index + nights[0].length); }
      return x;
    };
    var plain = s.replace(/\*\*|__|`/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s*(?:\t|\|)\s*/g, ' , ').replace(/^[\s,]+/, '').replace(/^#{1,6}\s+/, '').replace(/^\s*(?:[-*+\u2022\u25aa\u2013]|\d{1,2}[.)])\s+/, '').slice(0, 300);
    r.lab = /^\W*(?:check[\s-]?in|arriv|(?:in|from|start|begin)(?:\s+(?:date|day))?\s*:)/i.test(plain) ? 'in' : /^\W*(?:check[\s-]?out|depart|(?:out|to|until|end|leave|leaving)(?:\s+(?:date|day))?\s*:)/i.test(plain) ? 'out' : '';
    var t = cut(plain), day = r.found.length ? settle(r.found) : ['', ''];
    r.i = day[0]; r.o = day[1] || (day[0] && r.n ? addDays(day[0], r.n) : '');
    if (!(r.o > r.i)) r.o = '';
    if (r.found.length === 1 && r.i && !r.o && HALF.test(t)) r.i = '';   // "30 to 2/07/2027": one day of a pair was read and the other was not, so neither is filled in
    r.odd = !(r.i && r.o) && (r.found.length > 0 || DATEISH.test(t));
    var b = bold && !bold[2] && !bold[3] ? bold[1] : '';
    if (b) { var keep = [r.found, r.n, miss]; r.found = []; b = cut(b); r.found = keep[0]; r.n = keep[1]; miss = keep[2]; }
    r.h = nameOf(t, b).slice(0, 120); r.both = !r.hash && new RegExp(MARK + '[\\s)\\]]*[-:\\u2013\\u2014]\\s*[^\\s\\d' + MARK + ']').test(t);   // a place and a hotel around the dates
    r.lead = r.both && !new RegExp('[A-Za-z\\u00c0-\\u024f]{3}').test(t.slice(0, t.search(new RegExp(MARK))).replace(/\b(?:from|dates?|nights?|between|check-?in)\b/gi, ''));   // nothing stands before them: "June 5-8, 2027 - Seville"
    if (/^(?:or|and|maybe|also)\s/i.test(r.h) && HOTELISH.test(r.h)) r.h = r.h.replace(/^\w+\s+/, '');
    if (r.lab && r.found.length === 1 && !HOTELISH.test(r.h)) r.h = '';   // Check-in: May 3, 2027 (from 3 PM)
    if (stripped && r.h) r.h = undescribed(r.h);
    return r;
  }

  // Several stays written in one line: "Hotel A, Rome May 3-6, Hotel B, Pisa May 6-9". Cut where one stay's dates end (or, when the
  // dates come first, where the next one's begin); left whole when a piece would have no name.
  function split(line) {
    var x = line, at = [], G = [], d, k = 0, j;
    while (k++ < 80 && (d = nextDate(x))) { at.push({ s: d.at, e: d.end, n: d.days.length }); x = x.slice(0, d.at) + new Array(d.end - d.at + 1).join(MARK) + x.slice(d.end); }
    for (j = 0; j < at.length; j++) {
      var a = at[j], b = at[j + 1], m;
      if (a.n === 2) G.push(a);
      else if (b && b.n === 1 && new RegExp('^' + EDGE + '$', 'i').test(line.slice(a.e, b.s))) { G.push({ s: a.s, e: b.e }); j++; }
      else if ((m = /^[\s(,]*(?:for\s+)?\d{1,2}[\s-]*(?:nights?|nts?)\b\)?/i.exec(line.slice(a.e)))) G.push({ s: a.s, e: a.e + m[0].length });
    }
    if (G.length < 2) return [line];
    var before = WORDS.test(plainName(line.slice(0, G[0].s))), from = 0;
    var L = G.map(function (g, n) { var s = before ? line.slice(from, g.e) : line.slice(n ? g.s : 0, G[n + 1] ? G[n + 1].s : line.length); from = g.e; return s; });
    return L.every(function (s) { return !!readOne(s).h; }) ? L : [line];
  }

  // Several hotels in one line, for the same nights or none: "Hilton Midtown vs Hyatt Grand Central, May 3-6", "Hotel A, Rome, Hotel B, Pisa and Hotel C",
  // and the question somebody asked an assistant. Two need a word between them that says so; one name with a comma stays one.
  function several(line) {
    if (/\*\*|\t|\|/.test(line)) return null;
    var x = line, d, k = 0, days = 0, all = readOne(line), names = [], odd = 0, town = '', last = null;
    x = x.replace(/\s*\([^)]*\)/g, function (y) { return nextDate(y) ? y : ''; }).replace(/(?:[\u2190-\u2bff\ufe0f\u200d\u20e3]|[\ud83c-\ud83e][\udc00-\udfff])+/g, '');
    while (k++ < 4 && (d = nextDate(x))) { days += d.days.length; x = x.slice(0, d.at) + ' , ' + x.slice(d.end); }
    if (days === 2) x = x.replace(/( , )\s*(?:(?:to|until|till|through|thru)\b|[-\u2013\u2014~\u2192])\s*(?= , )/i, '$1');   // "Prague, 14 May to 16 May: Hotel A, ...": the "to" between the days is no hotel
    x = x.replace(/\s+(?:for|from|on|between)\s*(?=,|$)/gi, '');
    if (days > 2 || (all.found.length && !(all.i && all.o))) return null;
    var P = x.split(/\s*(?:[,;:()?]|\bvs?\b\.?|\bversus\b|\s\/\s|\bor\b|\band\b(?!\s+(?:suites|spa|casino|resort|residences?|towers?|conference|breakfast))|\.\s+(?=(?:which|what|where|who|how|can|could|please|i|we)\b))\s*/i);
    // "looking at the hoxton, mama shelter and hotel x in paris", "the ludlow / arlo soho / pod 51": here every part is a name, also one in small letters.
    var ASKS = /^\W*(?:hey|hi|hello)?[,\s]*(?:please\s+)?(?:comparing:?|(?:can|could|would) you (?:please )?(?:check|compare|price|look up)|(?:(?:i(?:'|\u2019)?m|i am|we(?:'|\u2019)?re|we are)\s+)?(?:looking at|choosing between|deciding between|considering|torn between|down to|thinking of)|compare|check|between)\s+/i;
    var slash = /\S\s+\/\s+\S.*\S\s+\/\s+\S/.test(x), every = slash || (ASKS.test(x) && P.filter(function (p) { return HOTELISH.test(p); }).length > 0 && P.length > 2);
    var vs = /\bvs?\b\.?|\bversus\b/i, of = P.filter(function (p) { return WORDS.test(p); }), towns = of.filter(function (p) { return HOTELISH.test(p); }).length >= of.length / 2;
    // "Ritz Carlton Lake Tahoe, Hyatt Regency Lake Tahoe, Edgewood Tahoe": three or more that end in the same word, and most say hotel.
    var ends = of.map(function (p) { p = tidy(p).toLowerCase().split(' '); return p.length > 1 ? p[p.length - 1] : ''; });
    if (!every && towns && of.length > 2 && ends[0].length > 3 && ends.every(function (w) { return w === ends[0]; })) { every = true; towns = false; }
    // "Soho Grand, Tribeca Grand, The Bowery Hotel": three or more whole names, the last one a hotel's, where a town would stand.
    var house = function (p) { return HOTELISH.test(p) || HOUSES.test(p); };
    if (!every && of.length > 2 && of.filter(house).length > 1 && house(tidy(of[of.length - 1])) && of.every(function (p) { p = tidy(p); return p.indexOf(' ') > 0 && titled(p) && isName(p, true) && !townOnly(p); })) { every = true; towns = false; }
    // "is it Canaves Oia vs Grace Hotel vs Andronis?": what stands on both sides of the vs, nothing else of the line.
    if (new RegExp('\\S\\s+(?:' + vs.source + ')\\s+\\S', 'i').test(x)) { every = true; towns = false; P = x.split(/[,;:()?!]|\.\s/).filter(function (p) { return vs.test(p); })[0].split(new RegExp('\\s+(?:' + vs.source + ')\\s+', 'i')); }
    var intro = /^\s*([^,:;]{2,30}?)[\s(]*,[\s,]*(?:(?:to|until|till|through|-|\u2013)[\s,]*)?\)?\s*:\s*(.+)$|^\s*([^,:;]{2,30}):\s*(.+)$/.exec(x), lead1 = intro && tidy(intro[1] || intro[3]).replace(/^.*\b(?:for|in)\s+(?=[A-Z\u00c0-\u00dd])/, '');
    if (!every && intro && !HOTELISH.test(lead1) && (CITY.test(lead1) || PLACE.test(lead1)) && P.length > 3) { every = true; towns = false; town = lead1; P = P.filter(function (p) { p = tidy(p); return !new RegExp('(?:^|\\s)' + lead1.replace(/[^\w\s\u00c0-\u024f]/g, '.') + '$').test(p) || (p !== lead1 && HOTELISH.test(p.replace(/\b(?:hotels|hostels|resorts)\b/gi, ''))); }); }   // "Hotel Paris Prague" stays
    else if (every && intro && P.length > 2 && CITY.test(lead1) && has(P[0], lead1) && !HOTELISH.test(P[0].replace(/\b(?:hotels|hostels|resorts)\b/gi, ''))) P = P.slice(1);
    P.forEach(function (p) {
      p = tidy(p.trim().replace(ASKS, '').replace(/^(?:I|[a-z']+)(?:\s+[a-z']+)*\s+(?=[A-Z\u00c0-\u00dd])/, '').replace(/[.!\s]+$/, ''));
      var m = /^(.*\S)\s+(?:in|for)\s+([A-Z\u00c0-\u00dd].{2,30})$/.exec(p) || (every && /^(.*\S)\s+in\s+([a-z\u00e0-\u00ff ]{3,20})$/.exec(p)); if (m) { p = m[1]; town = m[2]; }
      if (!WORDS.test(p)) return;
      if (every && p.split(/\s+/).length < 7 && !hard(p) && !/\b(?:hotels|which|these|is|are|my|our|we|i|there|it|you)\b/i.test(p) && !(towns && last && !last.t && !slash && PLACE.test(p) && !HOTELISH.test(p) && !/^the\s/i.test(p))) { last = { h: p }; names.push(last); return; }
      if (p.split(/\s+/).length > 1 && ((house(p) && !/\b(?:hotels|hostels|resorts|motels|these|this|which|site|sites)\b/i.test(p) && !hard(p)) || (/^The [A-Z]/.test(p) && isName(p, true)))) { last = { h: p }; names.push(last); }
      else if (last && !last.t && PLACE.test(p) && !hard(p)) last.t = p; else odd++;
    });
    // Two whole names with "and" between them, or with a comma when they also share their town: "Hyatt Place Nashville Downtown, Holiday Inn Nashville Vanderbilt".
    var pair = names.length === 2 && (function () {
      var A = names[0].h, B = names[1].h, low = x.toLowerCase(), k = low.indexOf(A.toLowerCase()), m = low.indexOf(B.toLowerCase(), k + A.length), wa = A.toLowerCase().split(/\s+/), wb = B.toLowerCase().split(/\s+/);
      if (k < 0 || m < 0 || wa.length < 2 || wb.length < 2 || /^hilton head\b/i.test(B)) return false;
      var same = wa.filter(function (w) { return w.length > 3 && wb.indexOf(w) >= 0 && !HOTELISH.test(w); }), both = HOTELISH.test(A) && HOTELISH.test(B);
      return /\band\b/.test(low.slice(k + A.length, m)) ? both || (wa[wa.length - 1] === wb[wb.length - 1] && same.length > 0) : both && wa.length > 2 && wb.length > 2 && same.length > 0;
    })();
    if (names.length < 2 || (!pair && !slash && !vs.test(x) && !names.some(function (n) { return house(n.h); })) || (!pair && names.length === 2 && !/\bvs?\b|\bversus\b|\bor\b|;/i.test(x) && !names[0].t) || (odd && !pair && names.length < 3 && !vs.test(x) && !/\bcompar|\bbetween\b/i.test(x))) return null;
    return names.map(function (n) { var t = n.t || town; return { raw: n.h, h: n.h + (t && !has(n.h, t) ? ', ' + t : ''), i: all.i, o: all.o, odd: false, found: all.found, some: true }; });
  }

  // A header row names the columns: | Stop | City | Dates | Hotel |. Every row under it with as many cells is read by them.
  // Its words in English, then in German, French, Spanish, Italian, Portuguese, Dutch, Polish and Turkish.
  var COLW = {
    h: 'hotels?|property|accommodations?|lodging|stay|name|where to stay|unterkunft|h\u00f4tels?|h\u00e9bergement|alojamiento|alloggio|hospedagem|alojamento|otel|nazwa',
    t: 'town|city|location|destination|place|stadt|ort|ville|lieu|ciudad|lugar|citt\u00e0|luogo|cidade|stad|plaats|miasto|miejsce|\u015fehir',
    i: 'check[\\s-]?in|arriv\\w*|from|start|anreise|arriv\u00e9e|llegada|entrada|chegada|aankomst|przyjazd|giri\u015f',
    o: 'check[\\s-]?out|depart\\w*|to|until|end|abreise|d\u00e9part|salida|partenza|sa\u00edda|partida|vertrek|wyjazd|\u00e7\u0131k\u0131\u015f',
    d: 'dates?|datum|daten|fechas?|datas?|daty|tarih(?:ler)?', n: 'nights?|n\u00e4chte|nuits|noches|notti|noites|nachten|noce|gece' };
  var COLS = { h: new RegExp('^(?:' + COLW.h + ')(?: name)?$', 'i'), t: new RegExp('^(?:' + COLW.t + ')(?:\\s*\\/\\s*\\w+)?$', 'i'), i: new RegExp('^(?:' + COLW.i + ')(?: date)?$', 'i'),
    o: new RegExp('^(?:' + COLW.o + ')(?: date)?$', 'i'), d: new RegExp('^(?:stay )?(?:' + COLW.d + ')$', 'i'), n: new RegExp('^(?:#\\s*|no\\.? of |number of )?(?:' + COLW.n + ')$', 'i') };
  var HEADWORD = new RegExp('^(?:' + [COLW.h, COLW.t, COLW.i, COLW.o, COLW.d, COLW.n].join('|') + '|country|area|land|pays|pa[i\u00ed]s|paese|price|preis|prix|precio|prezzo|pre\u00e7o|prijs|cena|fiyat|rate|cost|total|rooms?|notes?|status|stop|day|link|guests?|adults?|people|persons?|pax|travell?ers?|child(?:ren)?|kids|#|no\\.?)(?: (?:name|date|type|per night))?$', 'i');
  function cells(line) {
    var s = line.replace(/\*\*|__|`/g, '').trim(), by = /\t/.test(line) ? '\t' : /\|/.test(s) ? '|' : ',';
    if (by === '|') s = s.replace(/^\||\|$/g, '');
    if (by === '\t') s = line.replace(/\*\*|__|`/g, '');
    return { by: by, c: s.split(by).map(function (x) { return x.trim().replace(/^"|"$/g, ''); }) };
  }
  function columns(line) {
    var c = cells(line), at = { by: c.by, len: c.c.length }, k = 0, all = c.c.every(function (x) { return !x || HEADWORD.test(x.replace(/\s*:$/, '')); });
    // "Hotel | Area | Approx. price per night | Best for": in a real table one cell that says Hotel is enough, the others are only short and no figures.
    var loose = !all && c.by !== ',' && c.c.length > 1 && c.c.every(function (x) { return !/[\d$\u20ac\u00a3]/.test(x) && x.split(/\s+/).length < 7; }) && c.c.some(function (x) { return COLS.h.test(x); });
    if (!all && !loose) return null;
    c.c.forEach(function (x, j) { for (var f in COLS) if (at[f] === undefined && COLS[f].test(x)) { at[f] = j; k++; break; } });
    return at.h !== undefined && (k > 1 || loose || (c.by !== ',' && c.c.length > 2)) ? at : { by: c.by, len: 0 };   // a header without a hotel column is only left out
  }

  // Towns people name most, for lines that hold nothing else ("London", "tokyo options"): there a capital letter alone proves nothing.
  var CITY = new RegExp('^(?:amsterdam|antalya|antwerp|athens|atlanta|auckland|austin|bali|bangkok|barcelona|bath|beijing|berlin|bilbao|bologna|bordeaux|boston|bruges|brussels|budapest|buenos aires|cairo|calgary|cancun|canc\u00fan|cape town|cartagena|charleston|charlotte|chiang mai|chicago|cologne|copenhagen|dc|cusco|dallas|delhi|denver|doha|dresden|dubai|dublin|dubrovnik|edinburgh|florence|fort lauderdale|frankfurt|geneva|glasgow|granada|hamburg|hanoi|havana|helsinki|ho chi minh city|hong kong|honolulu|houston|hvar|istanbul|jakarta|jerusalem|kauai|key west|krakow|krak\u00f3w|kuala lumpur|kyoto|las vegas|vegas|lima|lisbon|liverpool|london|los angeles|lyon|madrid|malaga|m\u00e1laga|manchester|manila|maui|marrakech|marrakesh|marseille|melbourne|mexico city|miami|miami beach|milan|montevideo|montreal|montr\u00e9al|mumbai|munich|mykonos|naples|nashville|new orleans|new york|new york city|nyc|nice|orlando|osaka|oslo|palermo|palm springs|paris|philadelphia|phoenix|phuket|pisa|porto|portland|prague|quebec city|reykjavik|rio de janeiro|rome|salt lake city|salzburg|san antonio|san diego|san francisco|santiago|santorini|savannah|seattle|sedona|seoul|seville|shanghai|siena|singapore|sorrento|split|stockholm|sydney|taipei|tampa|tel aviv|tokyo|toronto|tulum|turin|valencia|vancouver|venice|verona|vienna|warsaw|washington|washington,? dc|york|zurich|z\u00fcrich)$', 'i');
  var LAND = '(?:[A-Z]{2}|argentina|australia|austria|belgium|brazil|canada|chile|china|colombia|croatia|czech republic|czechia|denmark|egypt|england|finland|france|germany|greece|hungary|iceland|india|indonesia|ireland|israel|italy|japan|malaysia|mexico|morocco|netherlands|the netherlands|new zealand|norway|peru|philippines|poland|portugal|scotland|singapore|south africa|south korea|spain|sweden|switzerland|taiwan|thailand|turkey|t\u00fcrkiye|uae|united arab emirates|uk|united kingdom|usa|united states|vietnam|wales)';
  // The town a line holds and nothing else, with or without its country: "Sydney, Australia", "Buenos Aires:", "tokyo options". '' when it says more.
  function townOnly(x) {
    x = tidy(x.replace(/\*\*|__|^#+\s*/g, '').replace(/[\s:!]+$/, '')).replace(/^(?:hotels?|stays?|options?) (?:in|for) |^(?:hotels|hoteles|h[o\u00f4]tels|stays|options) /i, '').replace(/\s+(?:options?|hotels?|list|shortlist|ideas|trip|stays?|weekend|(?:in )?(?:january|february|march|april|may|june|july|august|september|october|november|december|spring|summer|fall|autumn|winter)(?: 20\d\d)?)$/i, '');
    if (x === 'nice') return '';   // "nice! what about this one?"
    var m = new RegExp('^(.{2,30}?)(?:,\\s*|\\s*\\()' + LAND.replace('[A-Z]{2}', '[a-z]{2}') + '\\)?$', 'i').exec(x);
    return CITY.test(x) ? x : m && CITY.test(m[1]) ? m[1] : '';
  }
  // "Grand Wailea - pool!", "Wailea Beach Resort (kids liked it)", "Fairmont Kea Lani, all suites": the name without the visitor's own note.
  function noNote(x) {
    x = x.replace(/^(?:also|and|or|maybe|(?:what|how) about)\s+(?=[A-Z\u00c0-\u00dd])/i, '').replace(/([^\s?!])[?!]+\s+[a-z].*$/, '$1').replace(/(\S)\s+(?:if|because|since|but|though)\s+[a-z].*$/, '$1');
    var m = /^([A-Z\u00c0-\u00dd\d].*?)(?:\s[-\u2013\u2014]+\s|\s*\(|(,)\s+)([a-z][^,]*)$/.exec(x);
    return m && WORDS.test(m[1]) && !CITY.test(m[3].replace(/\W+$/, '')) && (!m[2] || /[!?]$|\b(?:all|only|pool|kids|views?|nice|expensive|cheap|near|close|with|our|my|favou?rite|suites|breakfast|too|very|super|so|maybe|great|free|rooftop|spa|walk\w*|min\w*)\b/.test(m[3])) ? tidy(m[1]) : x.replace(/\s*[!?]+$/, '');
  }
  // "Hyatt Place Nashville Downtown \u2013 Modern, near Broadway", the way an assistant lists hotels: the name without what is said about it. A part
  // of town stays ("Hampton Inn - Historic District"), a name in small letters stays as it is, and so does a name that comes in a link.
  var PRAISE = /^(?:modern|stylish|historic|luxur\w+|boutique|central|centrally|newer|new|newest|classic|elegant|charming|cou?zy|trendy|hip|quiet|upscale|upmarket|affordable|budget|great|good|best|excellent|ideal|perfect|walkable|walking|rooftop|free|pools?|spa|beachfront|oceanfront|waterfront|clean|comfortable|spacious|family|romantic|solid|top|nice|popular|reliable|convenient\w*|close|closest|near|nearby|steps|located|right|just|cheap\w*|expensive|pricey|splurge|value|simple|basic|cool|artsy|fun|lively|contemporary|design|funky|sleek|chic|renovated|recently|highly|very|super|with|has|includes?|offers?|features?|adults|all|easy|short|about|around|from|mid-?range|high-end|full|large|small|big|iconic|grand|famous|known|well)$/i;
  var SAIDOF = /\b(?:locations?|pools?|views?|value|vibes?|style|stars?|luxury|breakfast|parking|rooms?|bar|staff|service|property|choice|pick|option|families|couples|price[sd]?)\b/i, stripped = false;
  function placed(y) {
    var w = y.trim().split(/\s+/);
    return PLACE.test(y.trim().replace(/^\d+(?:st|nd|rd|th)\b/, 'N')) && !SAIDOF.test(y) && !(w.length === 1 && PRAISE.test(w[0])) && !/[\u2605\u2606*]/.test(y);
  }
  function undescribed(h) {
    var m = /^(.*?[^\s:;(])(\s+[-\u2013\u2014]+\s+|:\s+|;\s+|\s+\()(\S.*)$/.exec(h), head = m ? m[1] : h, cut = head.split(/\s*,\s+/), k;
    if (!/^\W*(?:[a-z]+[A-Z]|[A-Z\u00c0-\u00dd\d])/.test(head) || !(HOTELISH.test(head) || isName(head, true))) return h;
    for (k = 1; k < cut.length; k++) if (/^[a-z]/.test(cut[k]) && PRAISE.test(cut[k].split(/\s+/)[0]) && !CITY.test(cut[k])) return tidy(cut.slice(0, k).join(', '));
    if (!m || HOTELISH.test(m[3]) || CITY.test(head)) return h;
    var kept = [];
    m[3].replace(/\)\s*$/, '').split(/\s*[,;]\s*/).every(function (y) { if (!placed(y)) return false; kept.push(y); return true; });
    return kept.length ? tidy(head + m[2] + kept.join(', ')) : tidy(head);
  }
  // What is no hotel among the lines without dates: sentences, "Address: ...", "2 adults", "Free cancellation".
  var PROSE = /^\W*(?:sure\b(?=[!,.])|of course\b|certainly\b|absolutely\b|your (?:\w+ )?(?:stays|trips|bookings|reservations|hotels|list)\b|(?:love|cheers|thanks|xo+|sincerely|(?:kind |best |warm )?(?:regards|wishes)|best)(?=\s*(?:,|$))|here(?:'s|\u2019s| is| are)|these are|this is (?:your|the|a)|let me know|would you|please|enjoy|thank|all prices|i(?:'ve|\u2019ve| have| can| would| recommend)|we(?:'ve|\u2019ve| have)|note that|(?:from|to|subject|date|sent|cc)\s*:\s*|dear\b|hi\b|hey\b|hello\b|don(?:'|\u2019)?t\b|remember\b|your (?:booking|reservation|trip|stay|itinerary))\b/i;
  var NOTES = /^\W*(?:(?:nothing|max(?:imum)?|under|below|budget|less than|no more than)\b[^,]*\d|(?:booking|reservation|confirmation|itinerary|ref(?:erence)?|address|phone|tel|e-?mail|price|total|cost|rate|rooms?|guests?|adults?|child(?:ren)?|nights?|meals?|cancellation|notes?|pin|status|website|link|rating|why|pros?|cons?|distance|parking|includes?)\s*(?:number|no\.?|code|type|name|date|policy)?\s*(?::|#|\d)|breakfast|free (?:cancell?ation|wi-?fi|parking|breakfast)|non-?refundable|fully refundable|total\b|\d+\s*(?:adults?|guests?|rooms?|nights?|people)\b|[$\u20ac\u00a3]|\+?\d[\d\s().-]{6,}$)/i;
  var STREET = /\b(?:street|st\.|road|rd\.?|avenue|ave\.?|blvd|boulevard|lane|drive|rua|pra\u00e7a|avenida|calle|via|rue|platz|plaza)\b.*\d|\d.*\b(?:street|road|avenue|ave|blvd|boulevard|lane|drive|stra(?:ss|\u00df)e)\b|\b\d{4,5}(?:-\d{3,4})?\b/i;
  var ROOM = /^\W*(?:\d+\s*x\s*)?(?:standard|superior|deluxe|double|twin|single|king|queen|family|junior|classic|economy|comfort|executive|studio)\b.*\b(?:rooms?|suite|beds?|studio)\b/i;
  // What people write to each other about a hotel: "this one has the pool", "too pricey for me", "closer to the museum".
  var TALK = /^\W*(?:(?:or|and|but)\s+)?(?:(?:this|that|these|those)\s+(?:one|ones|two|flat|place|apartment|is|has|looks?)\b|stay(?:ing)?\s+(?:with|at)\s+(?:my|our|friends?|family|mom|dad)\b)/i, TALK2 = /^\W*(?:(?:[Oo]r|[Aa]nd|[Bb]ut)\s+)?(?:(?:[Nn]ice|[Cc]ool|[Ww]ow|[Gg]reat|[Ll]ove|[Tt]oo|[Ss]o|[Vv]ery|[Rr]eally|[Ll]ooks?|[Cc]loser?|[Cc]heaper|[Nn]icer|[Bb]etter|[Mm]aybe|[Nn]ah|[Oo]k(?:ay)?|[Hh]mm+|[Oo]o+h|[Ff]ound|[Aa]greed)\W*\s[a-z]|(?:nice|cool|wow|great|ok(?:ay)?|hmm+|nah)\W*$)/;   // the words around them in small letters: "Love Lane" is a name
  function chat(x) { return (TALK.test(x) || TALK2.test(x) || TALK3.test(x)) && !HOTELISH.test(x); }
  var TALK3 = /\s(?:is|are|was|looks?|seems?|sounds?|feels?)\s+(?:a|an|too|so|very|really|pretty|quite|way|more|less|nice|great|good|better|cheap\w*|expensive|far|close|full|sold)\b/i;   // "the Watergate is a bit much no?"
  var EATING = /^(?:breakfast|brunch|lunch|dinner|drinks|coffee)\s+(?:at|with|in|on|near)\s|^[^\s,]+(?:\s[^\s,]+)?\s+to\s+[A-Z][^\s,]*(?:\s[^\s,]+)?$/;   // "dinner at Le Diplomate", "Acela to DC" on a day
  // "Tue Mar 9: fly home"; a heading over sights and restaurants.
  var GOING = /^(?:fly|flight|drive|train|bus|ferry|return|head|travel|transfer|leave|arrive|depart)\w*(?=\s+(?:home|back|to|from|out|in|at)\b|$)|^home$/i;
  var MEAL = /^\W*(?:(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:day)?\W+)?(?:breakfast|brunch|lunch|dinner|drinks|coffee|bar|restaurant|flights?|trains?|museum|show|tour|do|see|eat)\s*:/i, FLIGHT = /\b[A-Z]{3}\s?(?:-|\u2013|\u2192|>|to)\s?[A-Z]{3}\b/;
  var OFF = /^\W*(?:things to (?:do|see)|what to (?:do|see|eat|pack)|(?:sights?(?:eeing)?|attractions?|activities|restaurants?|where to eat|places to eat|food|bars|caf[e\u00e9]s?|museums?|shopping|packing(?: list)?|to-?do(?: list)?|flights?|tickets|shows)(?: ideas| list)?)\W*$/i;
  // "Hoteles Buenos Aires y Mendoza", "Hotels Rome and Florence": the title of a list.
  var TITLE1 = /^\W*(?:hotels|hoteles|h[o\u00f4]tels)\s+(?!.*(?:hotel|h[o\u00f4]tel)(?![a-z]))[^\d]*$|^\W*(?:mi |mon |notre |nuestro |my |our )?(?:viaje|voyage|road[ -]?trip|trip|itin[e\u00e9]raire|itinerario|itinerary|ruta|circuit|escapad[ae]|week-?end|vacances|vacaciones|vacation)\s+(?:a|al|por|en|au|aux|\u00e0|dans|to|in|around|through|across)\s(?!.*(?:hotel|h[o\u00f4]tel)(?![a-z]))[^\d(]*(?:\([^()]*\)\W*)?$/i;
  function noHotel(r) { var x = noNote(r.raw.replace(/^[\s*#>-]+/, '')); return PROSE.test(x) || TITLE1.test(x) || /^\W*(?:guests?|people|persons|adults?|child(?:ren)?|kids?|travell?ers?|pax|occupancy|rooms?)\W*:\W*\d/i.test(x) || /^\W*(?:we are|we.re|there are|there will be)\s+(?:\d+|two|three|four|five|six)(?:\s+(?:of us|people|friends|adults))?\W*$/i.test(x) || MEAL.test(x) || chat(x) || chat(r.h || '') || /^\s*\(.*\)\s*$/.test(r.raw) || (/^\W*(?:yes|yep|yeah|nope?|lol|haha|sounds good|add it|good idea)\b/i.test(x) && !HOTELISH.test(x)) || (/[.!?]\W*$/.test(x) && x.split(/\s+/).length > 5) || (/[!?]\s*$/.test(r.raw) && !HOTELISH.test(x) && !HOUSES.test(x) && x.length + 3 > r.raw.length) || (NOTES.test(x) && !/^\W*rooms? mate\b/i.test(x)) || ROOM.test(x) || (!HOTELISH.test(x) && STREET.test(x)); }

  // ---- an assistant's answer, pasted whole (2026-12-28) ----
  // The page asks people from ChatGPT to paste their list, and eight such answers (three of them real) gave not one usable list: headings,
  // prices, "Great for couples" and the booking sites became hotels, and "**Hotel Mundial** - Central, near Rossio." was left out for its full
  // stop. So an answer is first cut down to its hotels: the bold, numbered or labelled names, the hotel column of a table, the names on its map.
  var CAPS = '[A-Z\\u00c0-\\u00dd][\\w\\u00c0-\\u024f\'\\u2019-]*', PLACES = '(' + CAPS + '(?: (?:(?:de|da|do|del|la|le|di|of) )?' + CAPS + '){0,2})';
  var IN = new RegExp('\\b(?:hotels?|stay(?:ing|s)?|nights?|trip|options?|places|visit|days?|weekend|week|break|holiday|vacation|picks?|travel(?:ing|ling)?)\\b[^.:;\\n]{0,30}?\\b(?:in|to|around)\\s+(?:central |downtown )?' + PLACES, 'g');
  var OFX = new RegExp('(?:^|[\\s(])' + PLACES + ' hotels?(?![\\w\'-])', 'g'), FORX = new RegExp('^\\W*(?:For|In) ' + PLACES + '\\s*[,:]');
  // "options for your Nashville trip": the town stands before the word.
  var TRIPX = new RegExp('\\b(?:your|our|my|the|this|a|an|for)\\s+(?:upcoming |next )?' + PLACES + ' (?:trip|stay|visit|getaway|weekend|vacation|holiday|honeymoon|itinerary)\\b', 'g'), TIMEOF = /^(?:christmas|xmas|new year|easter|thanksgiving|valentine|memorial|labou?r|independence|presidents|spring|summer|autumn|fall|winter|super bowl)/i;
  var NOPLACE = new RegExp('^(?:' + MONX + '\\b|(?:mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun)(?:day|sday|nesday|rsday|urday)?\\b|the\\b|best|top|budget|mid|luxury|better|boutique|cheap|three|four|five|two|your|these|google|chrome|firefox|safari|compar\\w*|checks?\\b|tracks?\\b|offers?\\b|includes?\\b|adds?\\b|enter\\b|finds?\\b|shows?\\b|gets?\\b|try\\b|free\\b|embed\\w*|searches\\b|monitors?\\b|an?\\b|some\\b|most\\b|many\\b|other\\b|if\\b|when\\b|for\\b|is\\b|are\\b|use\\b|good\\b|great\\b|independent\\b|small\\b|specific\\b|usd|eur|gbp|ces\\b|q[1-4]\\b)', 'i');
  var SITES = /\b(?:[a-z]+\.(?:com|co|net|org|io|ai)\b|google|expedia|agoda|kayak|trivago|tripadvisor|hotels ?combined|priceline|momondo|skyscanner|hopper(?!\s+hotel\s+[^\s,.:;]*[a-z])|airbnb|vrbo|orbitz|travelocity|hotwire|underbook|chatgpt)\b/i;   // Hopper Hotel St. Antonius is a hotel
  // Words of headings, notes and sentences, never of a hotel's name.
  var HARD = /\b(?:recommend\w*|suggest\w*|options?|prices?|pricing|pric(?:e|i)er|comparisons?|compar(?:e|ed|ing)|tips?|itinerary|summary|verdict|conclusion|overview|websites?|tools?|cancellation|included|availab\w*|neighbou?rhoods?|picks?|choices?|why|how|what|when|which|should|would|you|your|checklist|reviews?|ratings?|parking|breakfast|amenities|costs?|estimated|total|cheape\w*|walkable|rates?|minutes?|chart|caveat|snapshot|category|budgets|fees?|tax(?:es)?)\b/i;
  // A word of a remark inside a hotel's own name ("The Publishing House Bed and Breakfast", "The Neighborhood Hotel") speaks against neither.
  var NAMED = /\bbed(?: and |\s?&\s?|-and-|\s?n['\u2019]?\s)breakfast\b|\bneighbou?rhood (?=hotel|inn)/gi;
  function hard(x) { return HARD.test(x.replace(NAMED, 'Hotel ')); }
  var FIRST = /^(?:best|top|my|our|final|quick|overall|bottom|other|another|more|most|important|key|great|good|ideal|perfect|excellent|for|if|in|on|from|near|next|right|luxury|mid(?:-?\s?range)?|budget|affordable|upscale|high-end|splurge|boutique|family|romantic|value|central|downtown|old|free|tip|notes?|pros?|cons?|location|style|vibe|service|rooms?|food|dinner|lunch|morning|afternoon|evening|night|arriv\w*|depart\w*|explore|visit|walk|take|enjoy|see|book|use|look|avoid|consider|ask|search|set|try|start|all|each|both|day|step|stop|do|eat|where|who|are|is|check|get|go|keep|here|this|that|these|it|expand|reset|show|source|log)\b/i;
  var SMALL = /^(?:[dl]['\u2019][A-Z\u00c0-\u00dd].*|of|the|by|at|de|la|do|da|di|del|des|du|au|aux|el|los|las|dos|das|le|les|and|&|in|on|e|y|et|und|am|an|der|den|im|zum|zur|a|to|\/|\||[-\u2013\u2014+])$/i;
  var FACE = /^(?:(?:[\u2190-\u2bff\u3030\u303d\ufe0f\u200d\u20e3]|[\ud83c-\ud83e][\udc00-\udfff])\s*)+/;
  function titled(x) { return x.split(/\s+/).every(function (w) { return SMALL.test(w) || /^[("'\u201c]?[A-Z\u00c0-\u00dd\d]/.test(w) || /^[a-z]+[A-Z]/.test(w); }); }
  // Can this be a hotel's name? sure: it stands where names stand (bold, numbered, in the hotel column), so it need not say Hotel.
  function isName(x, sure) {
    var n = x.split(/\s+/).length, own = /\b(?:best western|budget (?:inn|suites|host)|value (?:place|inn)|good hotel|my (?:place|brighton)|family (?:hotel|inn)|night hotel|room mate|only you)\b/i.test(x);
    if (!WORDS.test(x) || n > 11 || /\?|!\s*$|:\s|\.\s*$|[\u2605$\u20ac\u00a3]|\s\/\s|^\d[.,]\d\b/.test(x) || SITES.test(x)) return false;
    if (/^(?:get|try|view|check|compare|open|visit|search|see|book|find|add|use|go|read|show)\s/i.test(x) || /^hotel (?:\d|[a-f])$/i.test(x) || /\b(?:hotels|hostels|resorts|motels|inns|places to stay)\s+(?:in|for|near|at|around|by)\b/i.test(x)) return false;
    if (/^[\w-]+(?:\s[\w-]+)?\s(?:hotels|resorts|hostels|motels|inns)$/i.test(x) && (FIRST.test(x) || /\s(?:hotels|resorts|hostels|motels|inns)$/.test(x) || /^(?:better|strip|nearby|popular|three|four|five|airport|city|beach)\b/i.test(x))) return false;
    if (nextDate(x)) return false;
    if (own) return true;
    if (hard(x)) return false;
    if (HOTELISH.test(x) && titled(x) && (n > 1 || sure)) return true;
    return !!sure && !FIRST.test(x) && (titled(x) || x.split(/\s+/).filter(function (w) { return /^[A-Z\u00c0-\u00dd\d]/.test(w); }).length >= n * 0.6);
  }
  function placeIn(s) {
    var L = [], m; s = s.replace(/\*\*|__/g, '');
    [IN, OFX, TRIPX].forEach(function (re) { re.lastIndex = 0; while ((m = re.exec(s))) if (!TIMEOF.test(m[1])) L.push(m[1]); });
    if ((m = FORX.exec(s))) L.push(m[1]);
    return L.map(function (x) { return x.replace(new RegExp('\\s+' + MONX + '\\b.*$', 'i'), ''); }).filter(function (x) { return x && !NOPLACE.test(x) && !/^[A-Z]{3,}$/.test(x) && !HOTELISH.test(x) && !hard(x); });
  }
  // "For the Christmas market in Colmar, December 10 to 12, 2027, here are three places:": the town right before the days of a line that opens a list, or ''. In French and Spanish lists; the English reading stays as it was (2026-12-29).
  var INTOWN = new RegExp('(?:\\s(?:in|\\u00e0|a|en|(?:pr\\u00e8s|centre|autour|c\\u0153ur|cerca|centro|alrededor) (?:de|du))\\s+|,\\s+)([A-Z\\u00c0-\\u00dd][^\\s,.:()\\d]*(?:[ -](?:(?:de|del|la|le|les|sur|en)[ -])*[A-Z\\u00c0-\\u00dd][^\\s,.:()\\d]*){0,2}),?\\s+\\(?(?:from\\s+|between\\s+)?(?:(?:on\\s+)?(?:' + '[Mm]on|[Tt]ue|[Ww]ed|[Tt]hu|[Ff]ri|[Ss]at|[Ss]un' + ')\\w*,?\\s+)?(?:\\d|(?:' + MONX.replace(/(^|\(\?:|\|)([a-z])/g, function (m, a, c) { return a + '[' + c.toUpperCase() + c + ']'; }) + ')\\.?\\s+\\d)', '');
  // "..., from 23 to 25 April 2027, Biarritz:" and "voici quelques pistes pour La Rochelle, ...:"
  var TOWN3 = '([A-Z\\u00c0-\\u00dd][^\\s,.:()\\d]*(?:[ -](?:(?:de|del|la|le|les|sur|en)[ -])*[A-Z\\u00c0-\\u00dd][^\\s,.:()\\d]*){0,2})', TOWNEND = new RegExp('(?:20\\d\\d|nights?|people|adults?)\\)?,?\\s+(?:(?:\\u00e0|a|en|in|(?:dans le |en el )?(?:pr\\u00e8s|centre|autour|c\\u0153ur|cerca|centro|alrededor) (?:de|du))\\s+)?' + TOWN3 + '\\s*:\\s*$');
  var TOWNFOR = new RegExp('(?:id\\u00e9es|pistes|suggestions|propositions|options|adresses|s\\u00e9lection|ideas|sugerencias|propuestas|opciones|recomendaciones|direcciones|selecci\\u00f3n)\\s+(?:pour|para|\\u00e0|en|a)\\s+' + TOWN3 + '(?=\\s*[,:(]|\\s+(?:from|check-in)\\s)');
  function townBefore(s) {
    s = s.replace(/\*\*|__/g, ''); var m = HOTELISH === HOTEL1 && /:\s*$/.test(s) && (INTOWN.exec(s) || TOWNEND.exec(s) || TOWNFOR.exec(s)), t = m ? m[1] : '';
    return t && !NOPLACE.test(t) && !HOTELISH.test(t) && !HOUSES.test(t) && !hard(t) && !new RegExp('^(?:' + MONX + '|mon|tue|wed|thu|fri|sat|sun)', 'i').test(t) ? t : '';
  }
  var OCCASION = /\S\s.*\b(?:wedding|birthday|anniversary|conference|marathon|reunion|honeymoon|graduation|festival|room block|[1-9]\d(?:st|nd|rd|th)$)|\S\s.*\broom block\b|\b(?:wedding|birthday|anniversary|conference|marathon|reunion|honeymoon|graduation|festival)\b.*\s\S/i;   // "Wedding of Jana", "Boston Marathon"; "Marathon" alone is a town in Florida
  // A heading that is only a place ("## Porto", "Stop 2: Porto, Portugal"), or ''.
  function placeOf(x) {
    x = x.replace(FACE, '').replace(/\*\*|__|^#+\s*|:\s*$/g, '').replace(/^(?:(?:stop|part|leg|days?|nights?)\s*[\d\s\u2013-]*|\d{1,2}[.)])\s*[:.)\u2013-]?\s*/i, '').trim();
    var first = x.split(/,| \(/)[0].trim();
    return PLACE.test(first.replace(/^(\w+) of (?=[A-Z])/, '$1 de ')) && first.split(/\s+/).length < 5 && !FIRST.test(first) && !hard(first) && !NOPLACE.test(first) && !OCCASION.test(first) && !/^[A-Z]{4,}$/.test(first) && !HOTELISH.test(first) && !HOUSES.test(first) && !SITES.test(first) && (first === x || PLACE.test(x.replace(/[,()]/g, '').replace(' of ', ' de '))) ? first : '';
  }
  var MANY1 = /^\W*(?:hotels|hostels|resorts|places to stay|options|stays|picks)\s+(?:in|for|near|at|around)\s/i;
  var STAYS = /^(?:where to stay|(?:recommended |suggested |my )?(?:hotels?|stay)(?: (?:pick|option|name))?|overnight|accommodations?|lodging|base)\s*(?::|\u2013|\u2014| - )\s*(\S.*)$|^(?:stay(?:ing)?|overnight|check in) at:?\s+(\S.*)$/i;
  function clean(x) { return x.replace(/(^|[\s(])\*(?![\s*])([^*\n]{2,80}?)\*(?=[\s,.;:)!?]|$)/gm, '$1$2').replace(/\s*\(\[[^\]]*\]\([^)]*\)\)/g, '').replace(/\s*\(?\[[^\]]+\]\[\d+\]\)?/g, '').replace(/\u3010[^\u3011]*\u3011|\ue200[^\ue201]*\ue201/g, '').replace(/!?\[([^\]]+)\]\([^)]*\)/g, '$1'); }
  var NUM = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], NUMS = new RegExp('\\b(?:' + NUM.join('|') + ')(?=[\\s-]nights?\\b)', 'i');
  function digits(x) { return x.replace(new RegExp(NUMS.source, 'gi'), function (w) { return NUM.indexOf(w.toLowerCase()) + 1; }); }
  // A line that says something about the hotel above it.
  var ABOUT = /^(?:location|address|area|neighbou?rhood|price|rate|cost|pros?|cons?|why(?: [\w ]{1,20})?|ratings?|best for|highlights?|good for|vibe|style|distance|from (?:[$\u20ac\u00a3]|about)|perks?|downsides?|amenities|the good|the bad|what (?:to|you) \w+)\b[^.]{0,24}?(?::|[$\u20ac\u00a3]\d)/i;
  function about(l) { return !!l && (ABOUT.test(l.plain) || /^(?:pros|cons)$/i.test(l.plain) || (/(?:^|\s)(?:from|around|about|~)\s*[$\u20ac\u00a3]\s?\d/i.test(l.plain) && l.plain.split(/\s+/).length < 12)); }
  function talkish(x) { return PROSE.test(x) || /\?\s*$/.test(x) || (/[.!]\s*$/.test(x) && !/:\s|\s[\u2013\u2014-]\s/.test(x) && x.split(/\s+/).length > 5) || x.split(/\s+/).length > 22; }
  // null: no answer, the text is read line by line. Else the lines that are left of it, the dates and the town it gives for all of them.
  function answer(text) {
    // Cells and numbers that a copied web page puts on lines of their own.
    text = clean(text.replace(/\n[ \u00a0]*\n[ \u00a0]*\t[ \u00a0]*\n[ \u00a0]*\n/g, '\t')).replace(/(^|\n)([ \t]*(?:\d{1,2}[.)]|[-*\u2022]))[ \u00a0]*\n\s*(?=\S)/g, '$1$2 ');
    var L = text.split('\n').map(function (raw) {
      var m = /^(\s*)(#{1,6}\s+)?((\d{1,2}[.)])(?=\D)|[-*+](?=\s)|[\u2022\u25aa])?\s*(.*?)\s*$/.exec(raw.replace(/^(\s*)\*\*(\d{1,2}[.)])\s*/, '$1$2 **')), body = m[5].replace(FACE, '').replace(/^\*\*\s*((?:[\u2190-\u2bff\ufe0f\u200d\u20e3]|[\ud83c-\ud83e][\udc00-\udfff])\s*)+/, '**'), b = /^(\*\*|__)(.+?)\1/.exec(body);
      return { raw: raw, hash: !!m[2], num: !!m[4], mark: !!m[3], body: body, plain: body.replace(/\*\*|__|`/g, '').trim(), bold: b && !/:\s*$/.test(b[2]) && !/^\s*:/.test(body.slice(b[0].length)) ? b[2].trim() : '', rest: b ? body.slice(b[0].length) : '', cell: /\t|\S\s*\|\s*\S/.test(raw) };
    }).filter(function (l) { return l.plain && !/^(?:https?:\/\/|\[\d+\]:|```)|^[\s|:+=_*-]+$/.test(l.plain); });
    var brothers = false, part = false, lab0 = null, in1 = null, owns = [], K = [], pairs = [], towns = [], on = null, talk = 0, marks = 0, bolds = /\*\*[^*]+\*\*/.test(text);
    // "hotels in Rome, 5 to 8 May:" ... "hotels in Naples, 8 to 11 May:": two headings or more, each with days of its own, stand each over their own hotels.
    var tops = L.map(function (l) {
      if (l.cell || !(l.hash || (l.bold && !l.rest.trim()) || /:\s*$/.test(l.plain) || (!l.mark && MANY1.test(l.plain))) || HOTELISH.test(l.plain.replace(/\b(?:hotels|hostels|resorts|places to stay)\b/gi, '')) || HOUSES.test(l.plain)) return null;
      var r = readOne(l.raw); return r.i && r.o ? { i: r.i, o: r.o, t: OCCASION.test(r.h) ? '' : placeOf(r.h.replace(/^(?:for|in)\s+/i, '')) || townOnly(r.h) || placeIn(l.plain)[0] || placeIn(tidy(r.h) + ':')[0] || (r.h.match(CITYIN) || [''])[0] } : null;
    }), many = tops.filter(Boolean).filter(function (t, k, A) { return !A.slice(0, k).some(function (x) { return x.i === t.i && x.o === t.o; }); }).length > 1;
    var after = function (l) { var m = /^\s*(?:,\s*|\()([^,.;:()\u2013\u2014]{2,40})\)?/.exec(l.rest), x = m ? m[1].trim() : ''; return x && PLACE.test(x) && !hard(x) && !FIRST.test(x) ? ', ' + x : ''; };
    L.forEach(function (l, k) {
      var r, s = STAYS.exec(l.plain), next = L[k + 1], x, m; if (s && !s[1]) s[1] = s[2];
      var inline = function (t) { (t.match(/\*\*[^*]+\*\*/g) || []).forEach(function (y) { y = y.slice(2, -2); if (!/:\s*$/.test(y) && isName(plainName(y), true) && !(placeOf(y) && new RegExp('\\b(?:in|to|around|visiting)\\s+\\*\\*' + y.replace(/[^\w\u00c0-\u024f]/g, '.') + '\\*\\*').test(t))) K.push({ h: plainName(y), how: 'inline', line: k }); }); };
      var hit = function (h, how) { K.push({ h: h, how: how, line: k }); l.hit = true; if (how !== 'cap') marks++; };
      if (l.cell) {
        if (!on || !(L[k - 1] || {}).cell) { on = columns(l.raw); if (on) { if (on.len) { K.push({ row: l.raw, how: 'head', line: k }); marks++; } return; } on = { len: 0 }; }
        if (on.len && cells(l.raw).c.length === on.len) { x = plainName(cells(l.raw).c[on.h] || '').replace(/\s*!+$/, ''); if (isName(x, true)) K.push({ row: l.raw, h: x, how: 'row', line: k }); }
        return;
      }
      on = null;
      if (s && (m = /^\W*(?:[\w-]+ ){0,4}(?:at:?|in|:)?\s*\*\*([^*]+)\*\*/i.exec(l.body)) && !/:\s*$/.test(m[1]) && isName(plainName(m[1]), true) && !readOne(s[1]).found.length) { hit(plainName(m[1]), 'stay'); return; }
      if (s && isName(plainName(s[1].split(/\s+(?:\/|or|vs\.?)\s+/)[0].split(/\s[\u2013\u2014-]\s|\.\s|\s\(/)[0]), true) && !readOne(s[1]).found.length) {
        s[1].split(/\s+(?:\/|or|vs\.?)\s+/).forEach(function (y) { y = plainName(y.split(/\s[\u2013\u2014-]\s|\.\s|\s\(/)[0]); if (isName(y, true)) hit(y, 'stay'); }); return;
      }
      r = readOne(l.raw);
      if (r.found.length === 1 && !r.o && NUMS.test(l.plain)) r = readOne(digits(l.plain));
      if (r.lab && r.found.length === 1 && !r.h && !K.length) { if (r.lab === 'in') lab0 = r.found[0]; else if (lab0) { x = settle([lab0, r.found[0]]); if (x[0] && x[1] > x[0]) pairs.push(x); lab0 = null; } return; }
      if (K.length && r.lab && r.found.length === 1 && !r.h) { if (r.lab === 'in') { in1 = r.found[0]; owns.push({ line: k, p: ['', ''] }); } else if (in1) { x = settle([in1, r.found[0]]); if (x[0] && x[1] > x[0]) owns[owns.length - 1] = { line: k, p: x }; in1 = null; } else owns.push({ line: k, p: ['', ''] }); }
      else if (K.length && r.i && r.o && (r.lab || !r.h || /^\W*(?:(?:stay|travel|booking)\s+)?(?:dates?|nights|stay)\W*:/i.test(l.plain)) && !HOTELISH.test(r.h)) owns.push({ line: k, p: [r.i, r.o] });
      if (many && tops[k]) { K.push({ head: tops[k].t, none: !tops[k].t, i: r.i, o: r.o, how: 'place', line: k }); marks++; return; }
      if (r.i && r.o) {   // dates: a hotel's own, a heading's, or said in a sentence for the whole answer
        var nm = r.h.replace(FACE, ''), place = /^[^:]{2,30}:\s+\S/.test(l.plain) && /,/.test(nm) && l.plain.indexOf(nm.split(', ').pop() + ':') === 0 ? '' : placeOf(nm);   // "Wanaka: Edgewater (12 Mar - 14 Mar)" is a stay
        if (l.bold && isName(plainName(l.bold.replace(/\(.*$/, '')), true) && !place && !hard(l.bold)) { K.push({ raw: l.body, how: 'dated', line: k }); marks++; return; }
        if (place && (l.hash || l.bold || /:\s*$/.test(l.plain) || nm.split(/\s+/).length < 5)) { K.push({ head: place, i: r.i, o: r.o, how: 'place', line: k }); marks++; return; }
        if (isName(nm, l.mark && !/[.:]\s*$/.test(l.plain))) { K.push({ raw: l.body, how: 'dated', line: k }); return; }
        // "**Porto (3rd-6th October):** Stay at **Torel Avantgarde**, where ..."
        var B = (l.body.match(/\*\*[^*]+\*\*/g) || []).map(function (y) { return y.slice(2, -2); }), at = B.length > 1 && readOne(B[0]).found.length > 0 && placeOf(readOne(B[0]).h || ''), of = B.slice(1).map(plainName).filter(function (y) { return isName(y, true); });
        if (at && of.length) { K.push({ head: at, i: r.i, o: r.o, how: 'place', line: k }); of.slice(0, 1).concat(of.slice(1).filter(function (y) { return HOTELISH.test(y); })).forEach(function (y) { hit(y, 'bold'); }); return; }
        split(digits(l.plain)).forEach(function (y) { y = readOne(y); if (y.i && y.o && between(y.i, y.o) <= 30) { x = [y.i, y.o]; x.line = k; pairs.push(x); } }); if (/[.!?:]\s*$/.test(l.plain) || l.plain.split(/\s+/).length > 8) talk++; towns = towns.concat(placeIn(l.plain));
        if (!(l.body.match(/\*\*[^*]+\*\*/g) || []).length) return;
      } else {
        if (next && /^(?:\u2605\s*)?\d\.\d\b.*\b(?:hotels?|resorts?|inns?|hostels?|motels?|lodges?|apartments?|guest\s?houses?)\b/i.test(next.plain) && isName(plainName(l.plain), true)) { hit(plainName(l.plain), 'card'); return; }
        // "**Recoleta**" over numbered hotels, when a sentence has named the city: a part of town, neither a hotel nor the town to look in.
        x = l.bold && !l.rest.trim() && !l.mark && next && next.mark && !HOTELISH.test(l.bold) ? placeOf(l.plain) : '';
        if (x && (part || !CITY.test(x)) && towns.some(function (y) { return CITY.test(y); })) { part = l.quarter = true; return; }
        if (x) { K.push({ head: x, how: 'place', line: k }); return; }
        if (l.bold && !r.found.length && !(l.hash && placeOf(l.plain) && !HOTELISH.test(l.bold)) && isName(plainName(l.bold), true)) {
          x = plainName(l.bold); m = /^\s*(?:[\u2013\u2014:-]\s*)(.+)$/.exec(l.rest), more = m ? tidy(m[1]) : '';
          if (!HOTELISH.test(x) && HOTELISH.test(more) && isName(more)) hit(more + ', ' + x, 'bold');            // **Lisbon** - Hotel Mundial
          else hit(x + (after(l) || (PLACE.test(more) && more.length < 30 && text.split(more).length > 2 ? ', ' + more : '')), 'bold');
          inline(l.rest); return;
        }
        // The name, perhaps its part of town, then "Pros" or "Location: ..." or "from $240".
        x = L[k + 2] && /^pros:?$/i.test(L[k + 2].plain) && !about(next) && !about(l);
        if ((x || (about(next) && !about(l) && !l.part)) && isName(plainName(l.plain), true)) { hit(plainName(l.plain), 'card'); if (x) next.part = true; return; }
        x = placeOf(l.plain);
        if (x && (l.hash || (l.bold && !l.rest.trim()))) { K.push({ head: x, how: 'place', line: k }); return; }
        x = plainName(l.plain.split(/\s[\u2013\u2014-]\s/)[0]); m = /^(.+?\s[\u2013\u2014-]\s)(\S+\s\S+\s\S.*)$/.exec(l.plain);
        if (m && HOTELISH.test(m[0]) && titled(m[2]) && isName(plainName(l.plain))) x = plainName(l.plain);   // InterContinental Porto - Palacio Das Cardosas by IHG
        if (l.num && !bolds && isName(plainName(l.plain), true)) { hit(plainName(l.plain), 'num'); return; }
        l.x = x; l.dash = /\S\s[\u2013\u2014-]\s+\S/.test(l.plain); l.blurb = !l.mark && !l.hash && l.plain === x && !!next && /\S\s+\S+\s+\S.*[.!]$/.test(next.plain) && !titled(next.plain);
        if (l.dash && /\s[\u2013\u2014-]\s+(?:\w+ ){0,2}(?:places|hotels|options|stays|picks|ideas)\b/i.test(l.plain) && placeOf(x)) { towns.push(x, x); l.x = ''; return; }
        if (!l.hash && isName(x)) { l.cap = true; hit(x, l.dash ? 'item' : 'cap'); return; }
        if (l.hash && HOTELISH.test(x) && isName(x)) { hit(x, 'bold'); return; }
      }
      if (/[.!?:]\s*$/.test(l.plain) || l.plain.split(/\s+/).length > 7) talk++;
      towns = towns.concat(placeIn(l.plain));
      inline(l.body);
    });
    // Beside "Hotel Zetta - SoMa" stands "The Marker - close to theaters", beside "Hotel Bennett" and its sentence "Zero George" and its own.
    var like = function (f) { return L.filter(function (l) { return l.cap && f(l); }).length; }, items = like(function (l) { return l.dash; }), blurbs = like(function (l) { return l.blurb; }) || K.filter(function (c) { return c.how === 'card'; }).length > 1;
    if (!bolds && (items > 1 || blurbs)) L.forEach(function (l, k) {
      if (l.x && !l.hit && !l.cap && ((items > 1 && l.dash) || (blurbs && l.blurb)) && isName(l.x, true)) { l.hit = true; K.push({ h: l.x, how: 'item', line: k }); }
    });
    if (!K.some(function (c) { return c.h; })) {   // "Riad Yasmine is the one with the pool. ..." "El Fenn is more of a scene ..."
      var P = L.map(function (l, k) { var m = new RegExp('^((?:' + CAPS + '|de|da|do|del|la|le|di|of|the|&|and)(?: (?:' + CAPS + '|de|da|do|del|la|le|di|of|the|&|and|\\d+)){0,6}) (?:is|sits|has|offers|pairs|feels|stands|was|gives|makes)\\b').exec(l.plain); return m && isName(m[1], true) && (HOTELISH.test(m[1]) || m[1].indexOf(' ') > 0) ? { h: m[1], how: 'item', line: k } : null; }).filter(Boolean);
      if (P.length > 1 && P.some(function (c) { return HOTELISH.test(c.h); })) { K = K.concat(P); marks += P.length; }
    }
    // Lines of one list are of one kind: when nearly all of a list's lines begin with a name and one says it is a hotel, all are hotels.
    var kinds = {}, lead0 = function (l) { return plainName(tidy(l.bold || l.plain.split(/\s[\u2013\u2014-]\s|:\s|\s\(/)[0])); };
    L.forEach(function (l, k) { if (!l.mark) return; var q = (l.hash ? 'h' : l.num ? 'n' : 'b') + /^\s*/.exec(l.raw)[0].length; (kinds[q] = kinds[q] || []).push({ l: l, k: k, h: lead0(l) }); });
    Object.keys(kinds).forEach(function (q) {
      var G = kinds[q], ok = G.filter(function (g) { return isName(g.h, true); }), new1 = [];
      if (ok.length < 2 || ok.length < G.length * 0.8 || !ok.some(function (g) { return HOTELISH.test(g.h); }) || ok.some(function (g) { return CITY.test(g.h); })) return;
      if (q.charAt(0) === 'h') K = K.filter(function (c) { return c.how !== 'place' || c.i || !G.some(function (g) { return g.k === c.line; }); });   // "### 1. Casa Oaxaca" is no town
      if (q.charAt(0) === 'b' && L.some(function (l) { return l.hit && l.num; })) return;
      G.forEach(function (g) { if (!K.some(function (c) { return c.line === g.k && c.how !== 'inline'; }) && !g.l.cell && (ok.indexOf(g) >= 0 || (g.h.split(' ').length < 7 && !noHotel({ raw: g.h }))) && !readOne(g.l.raw).found.length) new1.push({ h: g.h, how: 'under', line: g.k }); });
      if (new1.length) { K = K.concat(new1); marks += 2; brothers = true; }
    });
    // The same for plain lines, three or more in a row between the sentences of a mail: "Le Sirenuse / Hotel Poseidon / La Fenice".
    var run = [], mail = !marks && !bolds && L.some(function (l) { return talkish(l.plain) && l.plain.split(/\s+/).length > 7; }), block = function () {
      if (mail && run.length > 2 && run.filter(function (g) { return g.h.indexOf(' ') < 0; }).length <= run.length / 2 && run.some(function (g) { return HOTELISH.test(g.h); }) && !run.some(function (g) { return CITY.test(g.h); })) run.forEach(function (g) {
        if (!K.some(function (c) { return c.line === g.k; })) { K.push({ h: g.h, how: 'under', line: g.k }); brothers = true; }
      });
      run = [];
    };
    L.forEach(function (l, k) {
      var h = plainName(noNote(l.plain)), c = K.filter(function (x) { return x.line === k; })[0];
      if (!l.mark && !l.hash && !l.cell && !l.bold && !readOne(l.raw).found.length && !talkish(l.plain) && h.split(' ').length < 8 && isName(h, true) && titled(h) && !noHotel({ raw: l.plain }) && !(c && c.how !== 'cap')) run.push({ h: h, k: k }); else block();
    });
    block();
    // Under a town ("**Edinburgh (June 14-16)**", "Kyoto", "Buenos Aires:", "1. Cape Town") nearly every line is a hotel: then the few that do not say so are too.
    var under = [], at0 = null, sole = [], all0 = 0, good = 0;
    L.forEach(function (l, k) {
      if (l.quarter) return;
      var c = K.filter(function (x) { return x.line === k; })[0], n = L[k + 1], t = !c && !l.cell && !readOne(l.raw).found.length ? placeOf(l.plain) : '';
      if (c && c.how === 'place') { at0 = c; sole.push([]); return; }
      if (sole.length) K.forEach(function (x) { if (x.line === k && x.h) sole[sole.length - 1].push(x); });
      if (t && n && !(l.bold && l.rest.trim()) && l.plain.split(/\s+/).length < 6 && (townOnly(l.plain) || (/:\s*(?:\*\*)?$/.test(l.body) && n.mark) || (l.num && n.mark && !n.num) || L.filter(function (x, j) { return j > k && j < k + 5 && has(x.plain, t); }).length > 1)) { at0 = { head: t, how: 'place', line: k }; under.push(at0); return; }
      if (!at0 || l.cell || (talkish(l.plain) && !l.mark && !l.bold)) return;
      var h = plainName(tidy(l.bold || l.plain.split(/\s[\u2013\u2014-]\s|:\s|\s\(/)[0]));
      all0++;
      if (isName(h, true) && h.split(' ').length < 8) { good++; if (!c || c.how === 'inline') { n = readOne(l.raw); under.push(n.i && n.o ? { raw: l.body, how: 'dated', line: k } : { h: h, how: 'under', line: k }); } }
    });
    // "**Nov 9-12: Puerto Natales** Book **The Singular Patagonia**, ...": the one bold name under a town with dates.
    if (sole.length > 1) sole.forEach(function (B) { if (B.length && B.every(function (x) { return x.how === 'inline'; })) { B[0].how = 'bold'; marks++; } });
    if (good > 1 && good >= all0 * 0.7 && (/\bhotels?\b|\bstay/i.test(text) || L.some(function (l) { return HOTELISH.test(l.plain); }))) { K = K.concat(under); if (under.length) marks++; } else under = [];
    K.sort(function (p, q) { return p.line - q.line; });
    // "Hotel: A / Check-in: ... / Check-out: ... / Hotel: B / Check-in: ...": each has its own. Days under the last one only are for all of them; under some of them, the others stay open.
    owns = owns.filter(function (w) { w.of = K.filter(function (c) { return c.line < w.line; }).pop(); return w.of && w.of.h && w.of.how !== 'row' && !K.some(function (c) { return c.line === w.line; }); });
    var all1 = K.filter(function (c) { return c.h && c.how !== 'inline'; });
    if (owns.length && owns.every(function (w, k) { return !owns.slice(0, k).some(function (v) { return v.of === w.of; }); })) {
      if (owns.length === 1 && owns[0].of !== all1[all1.length - 1] && !HOTELISH.test(owns[0].of.h) && !HOUSES.test(owns[0].of.h)) owns = [];   // "Portree / Dates: ... / - Hotel A / - Hotel B": for all of them
      else if (owns.length === 1 && owns[0].of === all1[all1.length - 1]) { if (owns[0].p[0] && !pairs.length && !K.some(function (c) { return c.i || c.how === 'dated'; })) pairs.push(owns[0].p); }
      else { owns.forEach(function (w) { w.of.p = w.p; }); pairs = pairs.filter(function (x) { return !owns.some(function (w) { return w.line === x.line; }); }); if (pairs.some(function (x) { return owns.some(function (w) { return w.p[0] !== x[0] || w.p[1] !== x[1]; }); })) pairs = []; }
    }
    // "Travel dates: 14 May 2027 to 16 May 2027, Rome" under the hotels, the only days of the text: they are for all of them, and so is the town.
    var last1 = K[K.length - 1], rest1 = K.slice(0, -1);
    if (last1 && last1.how === 'place' && last1.i && !pairs.length && rest1.some(function (c) { return c.h; }) && !rest1.some(function (c) { return c.how === 'place' || c.how === 'dated'; }) && daysFor(readOne(L[last1.line].raw)) && !L.slice(last1.line + 1).some(function (l) { return HOTELISH.test(l.plain); })) { K = rest1; pairs.push([last1.i, last1.o]); if (!towns.length) towns.push(last1.head); }
    // "Broken, Braga, May 10, 2 nights" with no hotel under it is a stay of its own, not a town.
    K = K.map(function (c, k) { var l = L[c.line], n = K[k + 1]; return c.how === 'place' && c.i && !(n && n.how !== 'place') && !l.hash && !l.bold && !/:\s*$/.test(l.plain) && /,/.test(readOne(l.raw).h) && !townOnly(readOne(l.raw).h) ? { raw: l.body, how: 'dated', line: c.line } : c; });
    // "El Tovar (Mar 5 to 7) / Hampton Inn, Mar 19 to 21": the line under it has nights of its own, not a part of these, so this one is a stay too.
    K = K.map(function (c, k) { var l = L[c.line], n = K[k + 1], d = c.how === 'place' && c.i && n && n.how === 'dated' && !l.hash && !l.bold && !CITY.test(c.head) && readOne(n.raw); return d && d.i && d.o && !(d.i >= c.i && d.o <= c.o && d.i + d.o !== c.i + c.o) ? { raw: l.body, how: 'dated', line: c.line } : c; });
    var hood = /\b(?:areas?|neighbou?rhoods?|districts?)\b/i.test(text) && !K.some(function (c) { return c.how === 'head' || c.how === 'stay' || HOTELISH.test(c.h || c.raw || ''); });   // the best areas to stay in are no hotels
    if (hood) K = K.filter(function (c) { return !c.h; });
    var named = K.filter(function (c) { return c.h || c.how === 'dated'; }), firm = named.filter(function (c) { return !/^(?:inline|cap|item)$/.test(c.how); });
    var others = L.length - K.length;
    var maybe = L.some(function (l) { return HOTELISH.test(l.plain.replace(/\b(?:hotels|hostels|resorts)\b/gi, '')) && l.plain.split(/\s+/).length < 9 && !hard(l.plain) && !/[.!?:]\s*$/.test(l.plain); });
    if (!named.length) return hood || (talk > 3 && talk > L.length * 0.3 && !(maybe && L.length < 10)) ? { K: [], base: null, town: '', left: L.map(function (l) { return l.plain; }) } : null;   // talk, and no hotel in it
    // Lines with a name and both its dates that this reading would drop: it is somebody's own list, and those are read line by line.
    if (L.filter(function (l, k) { var x; return !K.some(function (c) { return c.line === k; }) && !talkish(l.plain) && (x = readOne(l.raw)).h && x.i && x.o && (l.cell || /,/.test(x.h) || isName(x.h, true)) && !CHAT.test(x.h) && !townOnly(x.h) && !/\b(?:trip|nights?|hotels|weekend|vacation|holiday)\b/i.test(x.h) && !(x.hash || x.colon); }).length >= (L.length < 10 ? 1 : L.length * 0.25)) return null;
    if (!(under.length > 1 || brothers || (firm.length && marks && (others > 0 || K.some(function (c) { return c.how === 'head' || c.how === 'stay'; }))) || (named.length > 1 && talk > 0 && named.every(function (c) { return c.how === 'inline'; })) || (talk > 1 && others > named.length && (named.length > 1 || talk > 3)) || (talk > 0 && K.filter(function (c) { return c.how === 'item'; }).length > 1))) return null;
    if (named.some(function (c) { return c.how !== 'inline'; })) K = K.filter(function (c) { return c.how !== 'inline' || (HOTELISH.test(c.h) && c.h.split(' ').length > 1); });
    var count = {}, town = ''; towns.forEach(function (x) { count[x] = (count[x] || 0) + 1; if (!town || count[x] > count[town]) town = x; });
    var one = pairs.length && pairs.every(function (x) { return x[0] === pairs[0][0] && x[1] === pairs[0][1]; }) && pairs[0][0] >= ymd(today) ? pairs[0] : null;
    if (!town && one) L.some(function (l) { return (town = townBefore(l.plain)); });
    return { K: K, base: one, town: town, left: L.filter(function (l, k) { return !K.some(function (c) { return c.line === k; }); }).map(function (l) { return l.plain; }) };
  }
  // The same hotel said twice in one answer (in its table and again below): the fuller name stays, in the first one's place.
  var CHAIN = /^(?:by|a|an|the|and|of|hotels?|resorts?|casino|spa|suites|marriott|hilton|hyatt|ihg|wyndham|accor|member|collection|curio|autograph|tapestry|tribute|portfolio|unbound|luxury|worldwide|las|vegas)$/;
  function twice(rows, town) {
    var words = function (x) { return x.toLowerCase().replace(/[^a-z0-9\u00c0-\u024f]+/g, ' ').trim().split(' '); }, T = words(town || ''), out = [];
    rows.forEach(function (r) {
      var a = words(r.own), old = out.filter(function (x) {
        var b = words(x.own), big = a.length > b.length ? a : b, lit = big === a ? b : a, lead = function (w) { return w.filter(function (y) { return !/^(?:the|hotel)$/.test(y); })[0]; };
        if (lead(a) !== lead(b) || (!r.pass && (x.i !== r.i || x.o !== r.o))) return false;
        if ((big === a ? x : r).pass && lit.every(function (w) { return big.indexOf(w) >= 0; })) return true;
        return lit.every(function (w) { return big.indexOf(w) >= 0 || T.indexOf(w) >= 0; }) && big.every(function (w) { return lit.indexOf(w) >= 0 || CHAIN.test(w) || T.indexOf(w) >= 0; });
      })[0];
      if (!old) out.push(r); else if (r.own.length > old.own.length && !(r.pass && !old.pass && r.i !== old.i)) { old.h = r.h; old.own = r.own; }
    });
    return out;
  }
  function fromAnswer(A, i, o, chosen) {
    var cur = A.base, town = '', bare = false, cols = null, rows = [], any = !!A.base, asked = false;
    A.K.forEach(function (c) {
      if (c.how === 'head') { cols = columns(c.row); return; }
      if (c.how === 'place') { town = c.head; bare = !!c.none; cur = c.i ? [c.i, c.o] : A.base; any = any || !!c.i; return; }
      var h = c.h, d = cur, r, t = town || (bare ? '' : A.town);
      if (c.p) { d = c.p; any = true; }
      if (c.how === 'dated') { r = readOne(c.raw); h = r.h.replace(FACE, ''); d = [r.i, r.o]; any = true; }
      if (c.how === 'row') {
        var x = cells(c.row).c, g = function (k) { return cols[k] === undefined ? '' : x[cols[k]] || ''; };
        r = readOne('x, ' + [g('d') || [g('i'), g('o')].filter(Boolean).join(' to '), /^\d{1,2}$/.test(g('n')) ? g('n') + ' nights' : g('n')].join(' , '));
        if (r.i && r.o) { d = [r.i, r.o]; any = true; }
        if (PLACE.test(tidy(g('t'))) && !FIRST.test(g('t'))) t = tidy(g('t'));
      }
      asked = asked || !d;
      rows.push({ h: (h + (t && !has(h.replace(/[.,]/g, ''), t.replace(/[.,]/g, '')) ? ', ' + t : '')).slice(0, 120), i: d ? d[0] : '', o: d ? d[1] : '', odd: !!d && !d[0], own: h, pass: c.how === 'cap' || c.how === 'inline' });
    });
    if (chosen || !any) rows.forEach(function (r) { if (!r.i && !r.odd) { r.i = i; r.o = o; r.box = true; } });
    return { rows: twice(rows, A.town), left: A.left, answer: true, base: A.base, any: any };
  }

  var CHAT = /^(?:ok|hey|checking|looking|compar\w*|we|i|for|from|all|both|dates?|trip|stay(?:ing|s)?|arriving|it|they|travel\w*|when|same|our|my)\b/i;
  // "Here are:", "Suggested hotels:", "Our shortlist:": such a line opens the list the days above it are for. "Other options:", "Next time:" does not.
  var OPENER = /^\W*(?:(?:here (?:are|is)|here['\u2019]s|these are)\b[^\d:]{0,40}|(?:(?:our|my|the|some|a few|two|three|four|five|six|\d|top|good|nice|great|possible|suggested|recommended|proposed|selected|nearby|available|partner)\s+){0,3}(?:hotels?|stays?|options?|places(?: to stay)?|accommodations?|lodging|picks?|choices|candidates|short\s?list|list|suggestions|recommendations|ideas|favou?rites)(?:\s+(?:nearby|near\s[^\d:]{2,40}|to (?:compare|check|consider)|we like|i like|so far|for (?:us|you|guests)|for the (?:nights?|weekend|wedding|trip|stay|event|party)|under consideration))?)\s*:\s*(?:\*\*|__)?\s*$/i;
  // A line with days that names no hotel: { t: its town or '' }. "Dates: 14 to 16 May 2027, Bad Homburg", "Wedding of Jana, 14 to 16 May 2027".
  // What stands beside days and is no hotel: "Your stay: ...", "12-14 Feb right?", "... works for me".
  var FILLER = /^\W*(?:(?:your|our|my|the|this|that|so|and|ok(?:ay)?|yes|booking|reservation|confirmed|total|period|(?:room )?block|group)|(?:right|correct|ok(?:ay)?|please|thanks|maybe|i think|if possible|or so|is (?:good|best|fine|perfect)|works?(?: (?:best|well|great))?(?: for (?:me|us|everyone|all))?|(?:is|are) (?:our|the|my) (?:dates?|days|nights|weekend|plan)))\W*$/i;
  function daysFor(r) {
    var h = tidy(r.h.replace(/^(?:hotels?|stays?|options?)\s+(?:in|for|near|at)\s+/i, '')), t = townOnly(h), say = /^\W*(?:(?:travel|trip|stay|event|wedding|our|the|my)\s+)?(?:dates?|when|nights?|stay|period)(?:\s+of (?:the )?(?:stay|travel|trip))?\W*:/i.test(r.raw);
    if (HOTELISH.test(h) || HOUSES.test(h)) return null;
    return t ? { t: t } : say && placeOf(h) ? { t: placeOf(h) } : say || EVENT.test(h) ? { t: '' } : null;
  }
  function opensList(r) { return !r.found.length && !r.odd && OPENER.test(r.raw.replace(/^[\s#>*_]+/, '')) && !/\b(?:other|more|another|else|next|later|also|instead|alternativ\w*|back-?up)\b/i.test(r.raw); }
  function assemble(lines, i, o, chosen) {
    var said = lines.filter(function (x) { return x.trim(); }), A = said.length === 1 && several(said[0].slice(0, 2000)) ? null : answer(lines.join('\n'));
    if (A) return fromAnswer(A, i, o, chosen);
    var recs = [], cols = null, rows = [], left = [], trip = [], legTown = function (x) { return townOnly(x) || (placeOf(x) && lines.some(function (l) { return has(l, x) && HOTELISH.test(l) && !readOne(l).found.length; }) ? placeOf(x) : ''); };
    lines.forEach(function (line) {
      if (!line.trim() || /^\s*(?:https?:\/\/|```)/.test(line) || /^[\s|:+=_*-]+$/.test(line)) return;
      var head = columns(line);
      if (head) { cols = head.len ? head : null; return; }
      var c = cols && cells(line);
      if (c && c.by === cols.by && c.c.length === cols.len) {
        var g = function (k) { return cols[k] === undefined ? '' : c.c[cols[k]] || ''; }, h = g('h');
        if (!WORDS.test(h) || /^(?:tb[acd]|n\/a|none)$/i.test(h)) return;
        var r = readOne('x, ' + [g('d') || [g('i'), g('o')].filter(Boolean).join(' to '), /^\d{1,2}$/.test(g('n')) ? g('n') + ' nights' : g('n')].join(' , ')), x = readOne(h);
        var d = x.i ? x : r, town = tidy(g('t'));
        recs.push({ raw: line.trim(), h: (x.h || tidy(h)) + (town && !has(h, town) ? ', ' + town : ''), i: d.i, o: d.o, odd: d.odd, found: d.found, table: true });
        return;
      }
      var more = several(line.slice(0, 2000)); if (more) { recs = recs.concat(more); return; }
      var S = split(line.slice(0, 6000)).map(readOne), G = S.map(function (r) { return r.i && r.o && !HOTELISH.test(r.h) && !HOUSES.test(r.h) ? legTown(tidy(r.h.replace(/^\W+/, '').replace(/\b(?:we|i|are|will|be|is|then|first|next|and|finally|last|later|start(?:ing)?|in|to|at|from|on|after|that|for|stay(?:ing)?|go(?:ing)?|fly(?:ing)?)\b/gi, ' ').replace(/\s+/g, ' ').trim())) : ''; });
      if (S.length > 1 && G.every(Boolean)) trip.push({ at: recs.length, n: S.length, raw: line.trim(), legs: S.map(function (r, k) { return { t: G[k], i: r.i, o: r.o }; }) });
      recs = recs.concat(S);
    });
    // Several towns with their days in one sentence, and hotels without days under it: each hotel takes the days of the town it names; one that names none stays open.
    var legs = []; if (trip.length === 1 && !recs.some(function (r, k) { return (k < trip[0].at || k >= trip[0].at + trip[0].n) && (r.found.length || r.odd); }) && recs.some(function (r, k) { return (k < trip[0].at || k >= trip[0].at + trip[0].n) && (HOTELISH.test(r.h) || HOUSES.test(r.h)); })) { legs = trip[0].legs; recs.splice(trip[0].at, trip[0].n); left.push(trip[0].raw); }
    recs.forEach(function (r) {   // "May 6 2027 through May 9 2027 (Derby is over by then)", "(both for Rose Bowl, Dec 30 2027 to Jan 2 2028)": days with a note, no hotel
      if (r.table || !r.i || !r.o || !r.h || HOTELISH.test(r.h) || HOUSES.test(r.h)) return;
      var bare = r.raw.replace(/\s*\([^()]*\)\W*$/, ''), q = bare !== r.raw && bare.trim() ? readOne(bare) : null;
      if ((q && !q.h && q.i === r.i && q.o === r.o) || /^\W*(?:both|all (?:of them|three|four|five)?)\s+(?:for|from|are)\b/i.test(r.raw)) r.h = '';
    });
    recs.forEach(function (r) { if (!r.table && /^\W*(?:(?:we|i)(?:'ll|\u2019ll| will| would)? )?(?:need|want|require|itinerary)\W*$/i.test(r.h)) r.h = ''; });   // "need 2 rooms"
    var any = recs.some(function (r) { return r.found.length || r.odd; }), cur = null, town = '', open = [], half = null;
    var put = function (r, i2, o2) { var x = { h: r.h.slice(0, 120), i: i2 || '', o: o2 || '', odd: r.odd }; rows.push(x); return x; };
    // A dated line that is a place over a list of hotels, not a hotel: marked as a heading, or over a list while it is no list line.
    var heads = function (k) {
      var r = recs[k], n = recs[k + 1], j = k + 1, opened = false;
      // Between the days and their hotels: a line that opens the list, or who travels ("Guests: 2 adults").
      while (r.i && r.o && !r.table && !HOTELISH.test(r.h.replace(/\bhotels\b/gi, '')) && !HOUSES.test(r.h) && n && !n.found.length && !n.odd && (opensList(n) || (!n.h && (r.colon || r.hash || MANY.test(r.h) || townOnly(r.h) || EVENT.test(r.h) || (dated.length === 1 && !rows.length && placeOf(r.h) && recs.slice(k + 1).filter(function (x) { return HOTELISH.test(x.h || ''); }).length > 1))))) { opened = opened || opensList(n); n = recs[++j]; }
      if (opened && n && n.h && !n.found.length && !noHotel(n)) return true;
      if (n && n.table && !r.table && !r.both && !HOTELISH.test(r.h) && !recs.slice(k + 1).some(function (x) { return x.found.length; })) return true;
      if (r.table || r.some || !n || n.table || n.found.length || !n.h || noHotel(n)) return false;
      if (r.both && !(r.lead && !HOTELISH.test(r.h) && !HOUSES.test(r.h) && r.h.split(' ').length < 5 && ((n.bullet && !r.bullet) || (HOTELISH.test(n.h) && (dated.length > 1 || recs.slice(k + 1).filter(function (x) { return x.h; }).length > 1))))) return false;
      if (/^(?:hotels?|stays?|options?|where to stay|(?:a |our |my )?(?:long )?(?:weekend|week-end|trip|getaway|vacation))\s+(?:in|for|near|at)\b/i.test(r.h)) return true;
      if (r.colon && !r.bullet && /\b(?:hotels|hostels|resorts|places to stay|options|stays|picks)\s+(?:in|for|near|at|around)\b/i.test(r.h)) return true;   // "Here are 2 hotels in Lyon from February 3 to 5, 2027:"
      if (r.colon && !r.bullet && (/(?:^|[^a-z])(?:h[o\u00f4]tels|hoteles)(?![a-z])/i.test(r.h) || (HOTELISH === HOTEL1 && (SEVERAL.test(r.raw) || /\btrip (?:\S+ ){0,4}in\s/.test(r.raw)) && !ONEHOTEL.test(r.raw)))) return true;   // "Les h\u00f4tels pour le s\u00e9minaire, 1 nuit le 14/10 :"
      if (townOnly(r.h) && !recs.slice(k + 1, k + 3).some(function (x) { return x.found.length; })) return true;
      if (dated.length === 1 && !r.bullet && !rows.length && !HOTELISH.test(r.h.replace(/\b(?:need|want|book|find|for|get)\s+(?:a|an|one|two|some|our) (?:hotels?|rooms?)\b/gi, '')) && !HOUSES.test(r.h) && (EVENT.test(r.h) || OCCASION.test(r.h)) && recs.slice(k + 1).some(function (x) { return HOTELISH.test(x.h || ''); })) return true;   // "Mum's 70th, 24-26 September 2027", "Work trip: San Diego, Aug 2 to 5"
      return !HOTELISH.test(r.h) && !HOUSES.test(r.h) && (r.hash || r.colon || (n.bullet && !r.bullet) || HOTELISH.test(n.h) || !!n.some);
    };
    // "Sintra, Mar 5 to 7 / Tivoli Palacio / Cascais, Mar 7 to 9 / Hotel Baia": nights, then a name without, all the way down. When one of them is a town over its hotel, all are.
    var dated = recs.map(function (r, k) { return r.found.length ? k : -1; }).filter(function (k) { return k >= 0; }), steps = dated.length > 1 && dated[0] === 0 && dated.every(function (k) {
      var r = recs[k], n = recs[k + 1]; return r.i && r.o && !r.table && !r.some && PLACE.test(r.h) && !HOTELISH.test(r.h) && !HOUSES.test(r.h) && n && n.h && !n.found.length && !n.odd && !noHotel(n);
    }) && dated.some(heads), off = false;
    // "Hotel Mundial / Lisbon / 14 to 16 May 2027 / Hotel Infante Sagres / Porto / 16 to 18 May 2027": the hotel comes first, so the town and the days under it are its own.
    var N0 = recs.filter(function (r) { return r.h || r.found.length; }), hot = function (r) { return !!r && !r.found.length && (HOTELISH.test(r.h) || HOUSES.test(r.h)); }, day0 = function (r) { return !!r && !r.h && !!r.i && !!r.o; },
      dates0 = N0.filter(day0).length, tail = dates0 > 0 && hot(N0[0]) && !townOnly(N0[0].h) && !/,/.test(N0[0].h) && (day0(N0[N0.length - 1]) || (!!N0[1] && !!townOnly(N0[1].h) && day0(N0[2])));
    var MANY = /\b(?:hotels|hostels|resorts|places to stay)\s+(?:in|for|near|at|around)\b/i;
    recs.forEach(function (r, k) {
      if (r.found.length && !r.table && FILLER.test(r.h)) r.h = '';
      if (r.found.length && (!r.h || (r.i && r.o && !r.table && CHAT.test(r.h) && !HOTELISH.test(r.h)))) {   // dates on a line of their own, or in a few words beside the list ("for our anniversary, Oct 9-11")
        var got = r.i && r.o ? [r.i, r.o] : null;
        if (!got && r.found.length === 1) {
          if (half && r.lab !== 'in') { got = settle([half, r.found[0]]); half = null; } else half = r.lab === 'out' ? null : r.found[0];
        }
        if (!got || !got[0] || !(got[1] > got[0])) return;
        var all = recs.slice(k + 1).filter(function (x) { return x.h; });
        if (open.length === 1 && rows.length === 1 && k < 3 && !HOTELISH.test(rows[0].h) && !HOUSES.test(rows[0].h) && (PLACE.test(rows[0].h) || EVENT.test(rows[0].h)) && all.length > 1 && !recs.slice(k + 1).some(function (x) { return x.found.length; }) && all.some(function (x) { return HOTELISH.test(x.h); })) { town = rows.pop().h; if (EVENT.test(town) || OCCASION.test(town)) town = placeIn(town)[0] || ''; open = []; cur = got; return; }
        if (open.length) { open.forEach(function (x) { x.i = got[0]; x.o = got[1]; x.odd = false; }); open = []; cur = null; } else { cur = got; town = townBefore(r.raw) || (r.colon && FORX.test(r.raw.replace(/[*_#]/g, '')) && placeIn(r.raw)[0]) || ''; }
        return;
      }
      if (!r.h) { if (r.raw && WORDS.test(r.raw)) left.push(r.raw); return; }
      if (r.odd && !r.found.length && /^\W*(?:du|vom|von|dal|del|van|od|fra)\s+\d/i.test(r.raw)) { left.push(r.raw); return; }   // "du 5 au 7 mars": dates we cannot read, no hotel
      if (r.odd && !r.found.length && TITLE1.test(r.h.replace(/\s*\d.*$/, ''))) { left.push(r.raw); return; }
      if (r.found.length && !HOTELISH.test(r.h) && (GOING.test(r.h) || FLIGHT.test(r.h) || (!(r.i && r.o) && EATING.test(r.h)))) { left.push(r.raw); return; }
      if (r.found.length || r.odd) {
        half = null; open = []; off = false;
        if (r.i && r.o && (steps || heads(k))) { cur = [r.i, r.o]; town = townOnly(r.h) || r.h.replace(/^(?:hotels?|stays?|options?|where to stay|(?:a |our |my )?(?:long )?(?:weekend|week-end|trip|getaway|vacation))\s+(?:in|for|near|at)\s+/i, '').replace(/\s+(?:options?|hotels?|list|shortlist|ideas|trip|stays?|weekend|holiday|honeymoon)$/i, ''); if ((!PLACE.test(town) && !CITY.test(town)) || OCCASION.test(town) || (EVENT.test(town) && !CITY.test(town)) || (EVENT.test(r.h) && /,/.test(town))) town = placeIn(r.raw)[0] || townBefore(r.raw) || r.h.split(',').concat(r.raw.split('|')).map(function (x) { return townOnly(x.trim()); }).filter(Boolean)[0] || ''; return; }
        // "Travel dates: 14 to 16 May 2027, Rome", "Rome, 14 to 16 May 2027" under the hotels, the only days of the text: they are for all of them.
        var for1 = r.i && r.o && !r.table && !r.some && dated.length === 1 && rows.length && rows.every(function (x) { return !x.i || x.box; }) && !recs.slice(k + 1).some(function (x) { return x.h && !noHotel(x); }) ? daysFor(r) || (placeOf(r.h) && !r.bullet && rows.length > 1 && recs.slice(0, k).every(function (x) { return !x.h || x.bullet || noHotel(x); }) ? { t: placeOf(r.h) } : null) : null;
        if (for1 && !rows.some(function (x) { var t = townOf(x.h); return for1.t && t && t !== for1.t.toLowerCase() && (townOnly(t) || /,/.test(x.h)) && !has(x.h, for1.t); })) {
          rows.forEach(function (x) { x.i = r.i; x.o = r.o; x.odd = x.box = false; if (for1.t && !/,/.test(x.h) && !has(x.h, for1.t)) x.h += ', ' + for1.t; }); open = []; return;
        }
        cur = null; town = '';
        put(r, r.i, r.o); return;
      }
      // "Things to do", and the sights under it.
      if (!r.table && OFF.test(r.raw)) { off = true; left.push(r.raw); return; }
      if (off && (HOTELISH.test(r.h) || HOUSES.test(r.h) || r.hash || r.colon)) off = false;
      if (off) { left.push(r.raw); return; }
      // A town by itself: over a list it is the town of what follows, under a hotel (then its country or its dates follow) that hotel's own.
      var where = !r.table && !r.some && !r.odd && /^\W*(?:where|city|town|destination|ville|ciudad|destino|lieu|lugar)\W*:\W*([^:\d]{2,40}?)\W*$/i.exec(r.raw); if (where && (HOTELISH.test(where[1]) || HOUSES.test(where[1]))) where = null;   // "City: Galveston" is no hotel
      var at = !r.table && !r.some && (townOnly(r.h) || (where && where[1])), low = at ? '' : /^\W*(?:(?:they|these|those)(?:'|\u2019)?(?: a)?re\s+)?(?:all|both)\s+(?:\w+\s+)?in\s+(\S.{1,30}?)[.!\s]*$/i.exec(r.raw), prev = rows[rows.length - 1], next = recs[k + 1];
      var land = !at && prev && next && next.lab && !HOTELISH.test(r.h) && new RegExp('^[^,]{2,30},\\s*' + LAND.replace('[A-Z]{2}', '[a-z]{2}') + '$', 'i').test(r.h) ? r.h.split(',')[0] : '';
      if (at || low || land) {
        left.push(r.raw);
        if (tail && at && prev && open.length && next && !next.h && next.i && next.o) { (dates0 === 1 ? open : [prev]).forEach(function (x) { if (!has(x.h, at) && !/,/.test(x.h)) x.h += ', ' + at; }); return; }
        if (low) rows.forEach(function (x) { if (!has(x.h, low[1])) x.h += ', ' + low[1]; });
        else if (prev && (land || !next || next.lab || /,/.test(r.h))) { if (!has(prev.h, at || land)) prev.h += ', ' + (at || land); }
        else { town = at; if (!half && any && rows.length) { cur = null; open = []; } }
        return;
      }
      if (!r.table && !r.some) r.h = noNote(r.h);
      if (r.hash || (r.colon && any) || noHotel(r) || MANY.test(r.h)) {
        left.push(r.raw);
        // "## Porto" ends the dates of "## Lisbon (May 3-6)"; "Where to stay" does not.
        if ((r.hash || r.colon) && !(cur && opensList(r)) && !/^\W*(?:where to stay|hotels?|stays?|options?|accommodations?|lodging|recommend\w*|top picks?|budget|mid-?range|luxury)\b/i.test(r.raw)) { cur = null; town = placeOf(r.raw); open = []; }
        if (MANY.test(r.h)) town = placeIn(r.raw)[0] || town;
        return;
      }
      if (town && !has(r.h, town)) r.h += ', ' + town;
      if (legs.length) { var g0 = legs.filter(function (g) { return has(r.raw, g.t) || has(r.h, g.t); }); if (g0.length !== 1) r.odd = true; put(r, g0.length === 1 ? g0[0].i : '', g0.length === 1 ? g0[0].o : ''); return; }
      var x = cur ? put(r, cur[0], cur[1]) : put(r, chosen || !any ? i : '', chosen || !any ? o : '');
      if (!cur && x.i) x.box = true;
      if (!cur && !x.i) open.push(x);
    });
    return { rows: rows, left: left, any: any };
  }
  // ---- links of booking sites among the lines (2026-12-29) ----
  // Who compares hotels has their pages open and pastes the addresses. scripts/paste_link_read.js reads the hotel, the nights and the people out of a link's letters; here each link gets its place in the
  // text. Beside a name, or on the line over or under it, it belongs to that hotel: one row, the typed name, and the link's nights where the text gives none. By itself it is a line of its own. A link an
  // assistant put behind words ([Hotel X](https://...)), a footnote and a list of sources stay as they are. A text without links never comes here.
  var LK = /[\ue000-\ue0ff]/, LKS = /[\ue000-\ue0ff]/g, ASIS = new RegExp('(' + ['^\\W*(?:sources?|references?|citations?|footnotes?|further reading|learn more|read more)\\W*$[\\s\\S]*', '!?\\[(?:[^\\[\\]]|\\[[^\\]]*\\])*\\]\\([^()\\s]*(?:\\([^()]*\\)[^()\\s]*)*(?:\\s+"[^"]*")?\\)',
    '^[ \\t]*(?:\\[\\^?[\\w-]+\\]|[\\u00b9\\u00b2\\u00b3\\u2070-\\u2079]+)[: \\t].*$', '^\\W*\\(?(?:sources?|references?)\\W*:.*$', '\\((?:sources?|see|via)\\b[^()\\n]*\\)'].join('|') + ')', 'gim');
  // What follows a link that ends with & or = and is no rest of it: a word without a value, "2. Hilton ...", "2 adults", "19-21 Feb", a day, "25hours".
  var NEXT = /&(?=\s+[^\s=]+(?:\s|$))|[^=\s](?=\s+(?:\d{1,2}[.)](?:\s|$)|\d{1,2}(?:\s*[-\u2013]\s*\d{1,2})?[ \t]+[A-Za-z]|20\d\d-\d\d-\d\d(?:[\s,]|$)|[-*\u2022]\s))|=(?=\s+(?:\d{1,3}(?:hours|c|st|nd|rd|th)\b|check-?(?:in|out)\b))/i;
  // A piece of a link that a mail program tore off and that found no way back: no hotel and no dates.
  var BIT = /(^|\s)(?=[^\s\ue000-\ue0ff]{9,}(?:\s|$))(?:[^\s\ue000-\ue0ff]*(?:[?&;][\w.-]+=|%[0-9a-f]{2}|:\/\/)[^\s\ue000-\ue0ff]*|(?=[\w.\/-]*\d)(?=[\w.\/-]*[a-z])[\w.\/-]{32,})/gi;
  function cutLinks(text) {
    // "...Hotel-Informat" and "ion" under it: a line as wide as mail programs make them, that ends in a link, and one short piece without a blank below it.
    var torn = function (p) {
      return p.replace(/(^|\n)([^\n]*?(?:https?:\/\/|www\.)[^\s]+)\n([\w%=&?.;:,+~\/-]{1,60})(?=\s*(?:\n|$))/gi, function (all, a, l, x) {
        var w = l.length, word = /^[A-Za-z]+$/.test(x);
        if (w < 66 || w > 132 || x.length >= w || readLink.begun(x) || /&$/.test(l) || /^\d+(?:hours|c)$|^\d+[.)]$|^20\d\d-\d\d-\d\d$|^(?!Information$)[A-Z][a-z]+(?:[-,.][A-Z][a-z]+)*[,.]?$/.test(x) || HOTELISH.test(x)) return all;
        if (word && x !== x.toUpperCase() && (w < 70 || (w > 80 && w < 98))) return all;
        if (word) bits++;
        return a + l + x;
      });
    };
    if (!readLink.begun(text)) return null;
    var I = readLink.inner, L = [], bits = 0, t = text.replace(/[\u200b-\u200f\u2060\ufeff\u0001\ue000-\ue0ff]/g, '').replace(/\r\n?/g, '\n').replace(/\[(?:https?:\/\/|www\.)[^\]\s]+\]\((https?:\/\/[^)\s]+)\)/g, '$1');
    var cut = function (p) {
      return p.replace(I.START, '$1$2\u0001').replace(/(%(?:25)*[0-9a-f]{2})\u0001/gi, '$1').split('\u0001').map(function (x, n) {
        if (!n || L.length > 99) return x;
        var stop = NEXT.exec(x), rest = stop ? x.slice(stop.index + 1) : ''; x = I.whole(stop ? x.slice(0, stop.index + 1) : x);
        var m = (/^https?:/i.test(x) ? I.LINK : I.BARE).exec(x), u = m && (m[1] || m[0]).replace(/[)\].,;:|*!'\u2019\u2022\u00b7]+$/, ''), r;
        if (!m) return x + rest;
        r = readLink(u); r.url = u; if (!sig(r.hotel).length) { if (r.hotel) r.why = 'noname'; r.hotel = ''; }   // "Hotel" alone is no name
        L.push(r); return String.fromCharCode(0xe000 + L.length - 1) + ' ' + x.slice(m.index + m[0].length - ((m[1] || m[0]).length - u.length)) + rest;
      }).join('');
    };
    t = t.split(ASIS).map(function (p, k) { return k % 2 || !readLink.begun(p) ? p : (p.indexOf('\t') < 0 ? cut(I.unwrap(torn(p))) : p.split('\t').map(cut).join('\t')).replace(BIT, function (b, a) { bits++; return a; }); }).join('');
    return L.length ? { t: t, L: L, bits: bits } : null;
  }
  // The words that tell hotels apart. KIN: one chain's houses in one town ("Hilton Nashville Downtown", "Hilton Garden Inn Nashville Downtown") are two hotels.
  var KIN = /^(?:garden|place|express|courtyard|residence|fairfield|springhill|towneplace|home2|embassy|doubletree|hampton|regency|centric|crowne|homewood|candlewood|staybridge|aloft|element|moxy|microtel|tru|canopy|jw|grand|plaza|extended|studio)$/;
  var PART = /^(?:downtown|airport|cent(?:er|re)|city|north|south|east|west|beach|midtown|uptown|near|old|town|strip|central|inn|suites?|resort|spa)$/, CITYIN = new RegExp(CITY.source.replace('^', '\\b').replace(/\$$/, '\\b'), 'gi');
  function sig(s) { return readLink.inner.plainly(s || '').replace(/['\u2019]/g, '').split(/[^a-z0-9\u0370-\uffff]+/).filter(function (w) { return w && !/^(?:the|hotels?|and|by|at|of|an?|in|on|de|la|le|el)$/.test(w); }); }
  function lacks(A, y) { var B = sig(y), run = B.join(''); return A.filter(function (w) { return B.indexOf(w) < 0 && !(w.length > 3 && run.indexOf(w) >= 0); }); }
  // Stricter than readLink.same: two names on two lines are one hotel only when one of them says nothing the other does not.
  function oneHotel(x, y) {
    var A = sig(x.split(',')[0]), a = lacks(A, y), b = lacks(sig(y.split(',')[0]), x);
    if ((a.length && b.length) || a.length === A.length || !sig(x.split(',')[0].replace(CITYIN, ' ')).some(function (w) { return !PART.test(w) && a.indexOf(w) < 0; })) return false;
    if (!a.length && A.length < 3 && !A.some(function (w) { return w.indexOf(sig(y)[0]) === 0 || (w.length > 4 && sig(y)[0].indexOf(w) === 0); })) return false;   // "Memphis" over The Peabody Memphis is the town
    return sig(x).length < 2 || !a.concat(b).some(function (w) { return KIN.test(w); });
  }
  function twins(x, y) { return !lacks(sig(x.split(',')[0]), y).length && !lacks(sig(y.split(',')[0]), x).length; }
  // Words beside a link that are its label and no hotel.
  var NOTNAME = /^(?:(?:my|our|the|your|first|second|third|next|last|other|another|also|and|or|maybe|book|here|is|this|that)\s+)*(?:links?|url|web\s?(?:site|page)?|page|listing|booking|reservation|book|here|see|this|that|one|it|hotels?|option|choice|pick|favou?rites?|compare|comparing|cheap\w*|pric\w+|info|details|photos?|map)\b\W*(?:\d{1,2}|[a-d]|one|two|three|link|page|here|it|this|these)?\W*$/i;
  var SHARED = /^\W*(?:check (?:this|it|out)|look(?:ing)? at|take a look|have a look|i(?:'|\u2019)?(?:ve)? (?:just )?(?:found|saw|booked)|found|here(?:'s|\u2019s| is| are)|see this|what (?:do you|about)|how about)\b/i;
  var SITEW = '(?:booking(?:\\.com)?|expedia(?:\\.com)?|hotels\\.com|agoda(?:\\.com)?|trip\\.com|priceline(?:\\.com)?|kayak(?:\\.com)?|trivago|tripadvisor|google(?: (?:maps|hotels))?|(?:hilton|marriott|hyatt|ihg|wyndhamhotels|bestwestern|choicehotels)\\.com|airbnb|vrbo|momondo|orbitz|travelocity|hopper)(?:\\s+(?:link|page|listing|website))?';
  var BEFORE = new RegExp('(?:^|[\\s,(\\u2013\\u2014|-]+)(?:(?:on|at|via|from|through|see|with|link)\\s+)*' + SITEW + '[!.)]*\\s*[:\\u2013\\u2014-]*\\s*(?=' + LK.source + ')', 'i'), BEHIND = new RegExp('(' + LK.source + ')\\s*[(\\u2013\\u2014-]*\\s*(?:on|at|via|from)\\s+' + SITEW + '\\)?', 'i'), SITE1 = new RegExp('^(\\W*)' + SITEW + '\\s*[:\\u2013\\u2014-]\\s+', 'i');
  function nameish(h, y) {
    if (h && y && twins(h, y)) return true;
    if (!h || NOTNAME.test(h) || talkish(h) || townOnly(h) || noHotel({ raw: h })) return false;
    return isName(h, true) || (h === h.toLowerCase() && h.split(/\s+/).length < 9 && !hard(h) && (HOTELISH.test(h) || (!!y && !lacks(sig(h), y).length)));
  }
  function nm(t) { return noNote(readOne(t.replace(/\s*:\s*$/, '')).h); }
  // "Hilton: https://...", a chain's name only: the link knows more, and nothing typed is lost.
  function fuller(h, y) { return !!y && !/[a-z]{3}\d+$/i.test(y) && !lacks(sig(h), y).length && sig(h).filter(function (w) { return !PART.test(w) && !KIN.test(w); }).length < 3 && sig(y).length > sig(h).length; }
  function mark(k) { return 'Hotel Xq' + 'abcdefghij'.charAt(Math.floor(k / 10)) + 'abcdefghij'.charAt(k % 10) + 'z'; }   // stands for a link's hotel while the lines are read
  // A line without its links, and without the words that only belong to them ("on Booking.com:", "()", a dash at the end).
  function restOf(line) {
    if (/\t|\S\s*\|\s*\S|^\s*\|/.test(line)) return line.replace(LKS, '');
    while (BEFORE.test(line)) line = line.replace(BEFORE, ' ');
    line = line.replace(BEHIND, '$1').replace(SITE1, '$1').replace(LKS, ' ').replace(/\(\s*\)|\[\s*\]|<\s*>|"\s*"/g, ' ').replace(/(\S)\s+/g, '$1 ').replace(/(?:\s*(?:[:,;|(\[<>=\u2013\u2014&-]|\b(?:and|or|vs\.?|versus|then|also|plus)))+\s*$/i, '')
      .replace(/^(\s*(?:[-*\u2022]|\d{1,2}[.)])\s+)?\s*(?:[:,;|)\]>\u2013\u2014&-]\s*|(?:and|or|vs\.?|versus|then|also|plus)\b\s*)*/i, '$1').replace(/^\s*\(([^()]+)\)\s*$/, '$1');
    return NOTNAME.test(line) ? '' : line;   // "Link:", "Option 2 -"
  }
  var HOUSE = /^the\s|(?:hotel|house|haus|hof)\b|\b(?:casa|maison|hacienda|finca|quinta|domaine|agriturismo|masseria|locanda|albergo|posada|dar|arms|residences?|place|plaza|cent(?:er|re)|club|collection|astoria|tower|castle|farm|retreat|lofts?|hall|abbey|court|boutique|hi)\b/i;
  // The lines with their links put in place. B: the hotels the text names without its links; a link of one of them only brings its nights, so the text reads as it would alone. K: what each link belongs to, by its mark or by the typed name. mute: the links that name no hotel. left: words beside a link that are none.
  function place(lines, L, B) {
    var K = [], mute = [], left = [], asis = [], T = [], cols = null, extra = L.length;
    var iso = function (q) { return q.i ? ', ' + q.i + (q.o ? ', ' + q.o : '') : ''; }, night2 = function (r) { return r.in + r.out; };
    var push = function (x) { T.push(x); return x; };
    // k's hotel is the one named h in line x.
    var join = function (x, h, k) {
      var y = L[k].hotel, head = h.split(',')[0], at = x.t.indexOf(head);
      if (fuller(h, y) && at >= 0 && !x.k) { x.t = x.t.slice(0, at) + mark(k) + x.t.slice(at + head.length); K.push({ k: k, h: y, mark: true }); x.k = [k]; x.y = y; return; }
      K.push(x.y ? { k: k, h: x.y, mark: true, of: x.k[0] } : { k: k, h: h }); (x.k = x.k || []).push(k);
    };
    // A hotel the text names by itself: its row, unless a link gave it other nights already (then this one is a second stay there).
    var known = function (y, k) { return B.rows.filter(function (b) { return oneHotel(b.h, y) && !fuller(b.h, y) && nameish(b.h.split(',')[0], y) && !((b.k || []).some(function (j) { return !b.i && L[j].in && L[k].in && night2(L[j]) !== night2(L[k]); })); })[0]; };
    var one = function (line) {
      var k = LK.exec(line)[0].charCodeAt(0) - 0xe000, r = L[k], y = r.hotel, ch = String.fromCharCode(0xe000 + k), q, h, x, C, at, N, p, rest = restOf(line), sev, b = y && known(y, k);
      if (b) { (b.k = b.k || []).push(k); K.push({ k: k, h: b.h }); push({ t: rest, own: true, gone: !WORDS.test(rest) }); return; }
      if (/\t|\S\s*\|\s*\S|^\s*\|/.test(line)) {   // a table's row: the name may stand in another cell
        p = /\t/.test(line) ? '\t' : '|'; C = line.split(p); at = C.map(function (c) { return c.indexOf(ch) >= 0; }).indexOf(true);
        N = C.map(function (c) { return plainName(c.replace(ch, ' ').replace(/\*\*|__/g, '')); }); x = -1;
        N.forEach(function (n, j) { if (x < 0 && y && nameish(n, y) && readLink.same(n, y, '')) x = j; });
        N.forEach(function (n, j) { if (x < 0 && (cols && cols.h !== undefined ? j - (/^\s*\|/.test(line) && p === '|' ? 1 : 0) === cols.h && WORDS.test(n) : HOTELISH.test(n) && nameish(n))) x = j; });
        if (x >= 0 || y) { C[at] = C[at].replace(ch, x >= 0 ? '' : mark(k)); K.push(x >= 0 ? { k: k, h: N[x] } : { k: k, h: y, mark: true }); push({ t: C.join(p) }); } else mute.push(r);
        return;
      }
      q = readOne(rest); h = q.h && WORDS.test(q.h) ? noNote(q.h) : '';
      if (h && !y && MEAL.test(rest)) { left.push(rest.trim()); push({ t: '' }); mute.push(r); return; }
      // "Check out The Langham Chicago on Hotels.com": the name behind what a share button says.
      if (h && !q.found.length && !nameish(h) && SHARED.test(h) && nameish(x = noNote(h.replace(SHARED, '').replace(/^[\s:,!-]+/, ''))) && /^[A-Z\u00c0-\u00dd]\S*\s/.test(x)) rest = h = x;
      if (LABEL.test(rest + ' ') && !WORDS.test(rest.replace(LABEL, ''))) h = '';
      var alone = function () { push({ t: mark(k) + iso(q), only: k, free: !q.found.length && !q.odd }); K.push({ k: k, h: y, mark: true, odd: q.odd }); };
      if (y) {
        if (!h) return alone();
        if (townOnly(h)) { push({ t: line.replace(ch, ' ' + mark(k) + ' ') }); K.push({ k: k, h: y, mark: true }); return; }
        sev = several(rest); x = sev && sev.filter(function (s) { return readLink.same(s.h, y, ''); })[0];
        if (x) { push({ t: rest }); K.push({ k: k, h: x.h }); return; }
        if (!sev && nameish(h, y) && readLink.same(h, y, '')) return join(push({ t: rest, own: true }), h, k);
        if (sev || ((HOTELISH.test(h) || HOUSES.test(h)) && nameish(h))) { push({ t: rest, text: true }); return alone(); }
        if (!NOTNAME.test(h)) left.push(rest.trim());
        return alone();
      }
      if (nameish(h) && (HOTELISH.test(h) || h.indexOf(' ') > 0)) return join(push({ t: rest, own: true }), h, k);
      if (h && (x = readLink(rest + ' ' + r.url).hotel) && !/[$\u20ac\u00a3]|^\d+[.)]\s/.test(x)) { push({ t: mark(k) + iso(q) }); K.push({ k: k, h: x, mark: true, odd: q.odd }); return; }
      if (h && !NOTNAME.test(h) && r.site.indexOf('.') > 0 && !/^(?:Booking|Hotels|Trip|Super|Vio)\.com$/.test(r.site)) { push({ t: line.replace(ch, r.url) }); asis.push(r); return; }   // a source beside a sentence, of no site we know: as it stands
      if (h && !NOTNAME.test(h)) left.push(rest.trim());
      push({ t: '', only: k, mute: true });
    };
    lines.forEach(function (line) {
      if (!LK.test(line)) { var c = columns(line); if (c) cols = c.len ? c : null; push({ t: line, text: true, gap: !line.trim() }); return; }
      var S = line.split(/([\ue000-\ue0ff])/), n = (S.length - 1) / 2, j;
      if (n < 2 || /\t|^\s*\|/.test(line)) { one(S.slice(0, 3).join('')); for (j = 1; j < n; j++) one(S[j * 2 + 1]); return; }
      // Several links in one line: the words before each are its own, or, when the line begins with a link, the words behind it. Dates said once count for all of them.
      var say1 = function (s) { return WORDS.test(s.replace(/\b(?:and|or|vs?\.?|versus|then|also|plus|to)\b/gi, ' ').replace(LABEL, ' ')); }, Q = S.map(function (s, k) { return k % 2 ? null : readOne(s); });
      var D = Q.filter(function (q) { return q && q.i && q.o; }), ahead = say1(S[0]) && !(Q[0].i && !Q[0].h), all = D.length === 1 ? D[0] : null;
      for (j = 0; j < n; j++) { var w = ahead ? j * 2 : j * 2 + 2, s = S[w].replace(/^\s*[,;]\s*/, ' '); one((ahead ? s + S[j * 2 + 1] : S[j * 2 + 1] + ' ' + s) + (all && Q[w] !== all ? iso(all) : '')); }
      if (ahead && Q[n * 2].h && !(all === Q[n * 2])) { if (nameish(nm(S[n * 2]))) push({ t: S[n * 2], text: true }); else left.push(S[n * 2].trim()); }
    });
    // "Our options for the trip" over links: said about them, no hotel.
    if (T.some(function (x) { return x.only !== undefined; })) T.forEach(function (x) {
      var q = x.text && !x.gap && readOne(x.t), h = q && !q.found.length && !q.odd && !q.hash && noNote(q.h);
      if (h && !nameish(h) && !townOnly(h) && (hard(h) || CHAT.test(h) || /\bhotels\b/i.test(h)) && !/^[^:]{2,30}:\s+\S/.test(x.t) && B.rows.some(function (b) { return has(b.h, h); })) { left.push(x.t.trim()); x.t = ''; x.text = false; x.gap = true; }
    });
    // "Generator, Barcelona, Mar 5 to 7" over a link: a hotel with its nights, not the town the links are in. So is whatever stands over a link that is for other nights.
    var other = function (j, q) { while (T[++j] && (T[j].gap || T[j].only !== undefined)) { var l = !T[j].gap && L[T[j].only]; if (l && l.in && night2(l) !== q.i + q.o) return !q.hash && !q.colon; } return false; };
    T.forEach(function (x, j) {
      var q = x.text && !x.k && !/\t|\|/.test(x.t) && readOne(x.t), h = q && q.i && q.o && !HOTELISH.test(q.h) ? noNote(q.h) : '', c = h.split(','), at = x.t.indexOf(h);
      if (!h || at < 0 || townOnly(h) || CITY.test(tidy(c[0]).toLowerCase()) || !nameish(tidy(c[0])) || !(HOUSE.test(h) || HOUSES.test(h) || other(j, q) || (c.length === 2 && CITY.test(tidy(c[1]).toLowerCase())))) return;
      K.push({ k: extra, h: h, mark: true }); x.t = x.t.slice(0, at) + mark(extra) + x.t.slice(at + h.length); x.y = h; x.k = [extra++];
    });
    // A link by itself: the name may stand on the line over it or under it, the way share buttons write.
    var near = function (j, d) { for (j += d; T[j] && (T[j].gap || (d < 0 && (T[j].gone || (T[j].text && STREET.test(T[j].t) && !HOTELISH.test(T[j].t))))); j += d); return T[j] && T[j].text ? T[j] : null; };
    var part = function (j) { var a = j, z = j; while (T[a - 1] && !T[a - 1].gap) a--; while (T[z + 1] && !T[z + 1].gap) z++; return T.slice(a, z + 1); };
    var even = function (P) { return P.filter(function (x) { return x.only !== undefined; }).length === P.filter(function (x) { return x.text && !x.gap && nameish(nm(x.t)); }).length; };
    var stay2 = function (e, r) { var q = r.in && readOne(e.t); return !!q && !!q.i && !!q.o && q.i + q.o !== night2(r); };   // the typed line has its nights and the link has others: a second stay, not one that drops out
    var pairs = even(T), said = T.map(function (x, j) { return x.mute && even(part(j)); });
    T.forEach(function (x, j) {
      if (x.only === undefined || (!x.free && !x.mute)) return;
      var r = L[x.only], y = r.hotel, prev = near(j, -1), next = near(j, 1), hit = null, h;
      if (y) {
        [prev, next].concat(T).some(function (e) { if (e && e.text && !e.gap && oneHotel(h = e.y || nm(e.t), y) && nameish(h, y) && !(e.k && e.k.some(function (k) { return L[k] && L[k].in && r.in && night2(L[k]) !== night2(r); })) && !stay2(e, r)) hit = e; return !!hit; });
        if (hit) { K = K.filter(function (c) { return c.k !== x.only; }); join(hit, h, x.only); x.t = ''; x.gone = true; }
        else if (prev && !prev.k && !HOTELISH.test(prev.t) && !readOne(prev.t).found.length && (h = sig(nm(prev.t))).length && h.length < 3 && !lacks(h, y).length && !twins(nm(prev.t), y)) { prev.t = ''; prev.gone = true; prev.text = false; }   // the town
        else if (prev && !prev.k && SHARED.test(prev.t) && !nameish(nm(prev.t))) { left.push(prev.t.trim()); prev.t = ''; prev.gone = true; prev.text = false; }
        return;
      }
      if (pairs || said[j]) [prev, next].some(function (e) { if (e && !e.k && nameish(h = nm(e.t)) && (HOTELISH.test(h) || h.indexOf(' ') > 0)) hit = e; return !!hit; });
      if (hit) join(hit, h, x.only);
      else if (prev && !prev.k && !nameish(nm(prev.t)) && !readOne(prev.t).found.length && !STREET.test(prev.t) && (h = readLink(prev.t + ' ' + r.url).hotel)) { prev.t = mark(x.only); prev.k = [x.only]; K.push({ k: x.only, h: h, mark: true }); }
      else { mute.push(r); if (prev && !prev.k && SHARED.test(prev.t) && !nameish(nm(prev.t))) { prev.t = ''; prev.text = false; } }
      x.gone = true;
    });
    // A link between the rows of a table would cut it in two: it goes under the text.
    var grid = function (x) { return x && /\t|\S\s*\|\s*\S/.test(x.t); }, end = T.filter(function (x, j) { return x.only !== undefined && !x.gone && grid(T[j - 1]); });
    if (end.length) T = T.filter(function (x) { return end.indexOf(x) < 0; }).concat([{ t: '' }], end);
    return { lines: T.filter(function (x) { return !x.gone; }).map(function (x) { return x.t; }), K: K, mute: mute, left: left, asis: asis };
  }
  // The rows with their links: the names back in, the links' nights where the text gives none, a hotel that two links name once.
  function settleLinks(x, P, L) {
    var now = ymd(today), town = function (h, s) { s = /^\s*,\s*([^,]+)/.exec(s); s = s ? tidy(s[1]) : ''; return s && PLACE.test(s) && !SAIDOF.test(s) && !NOTNAME.test(s) && !has(h, s) ? ', ' + s : ''; }, rows = x.rows, out = [];
    rows.forEach(function (r) { r.text = !!(r.i || r.o || r.odd); r.links = []; });
    P.K.forEach(function (c) {
      var m = mark(c.of === undefined ? c.k : c.of), l = L[c.k], head = c.h.split(',')[0], r = c.mark ? rows.filter(function (e) { return e.h.indexOf(m) >= 0 || e.mark === m; })[0] : rows.filter(function (e) { return !e.links.length && has(e.h, head); })[0] || rows.filter(function (e) { return has(e.h, head); })[0];
      if (!r) { r = { h: c.h, i: '', o: '', odd: false, text: false, links: [], mark: c.mark ? m : '' }; rows.push(r); }
      else if (c.mark && r.h.indexOf(m) >= 0) { r.h = (c.h + town(c.h, r.h.slice(r.h.indexOf(m) + m.length))).slice(0, 120); r.mark = m; }
      if (c.mark) r.link = true;
      if (c.odd && !r.i) { r.odd = r.text = true; }
      if (!l) return;
      r.links.push(l);
      if (r.text || (r.i && r.o)) return;
      if (l.in >= now) { r.i = l.in; r.o = l.out; r.by = 'link'; } else if (l.in) r.over = true; else if (l.start >= now && !r.i) { r.i = l.start; r.half = true; }
    });
    rows.forEach(function (r) {
      if (r.by) r.half = r.over = false;
      var old = out.filter(function (e) { return (r.link || e.link) && twins(e.h, r.h) && (!r.i || !e.i || (e.i === r.i && e.o === r.o)); })[0];
      if (!old) { out.push(r); return; }
      if (old.link && !r.link) { old.h = r.h; old.link = false; }
      if (!old.i) { old.i = r.i; old.o = r.o; old.by = r.by; old.text = r.text; old.odd = r.odd; old.half = r.half; }
      old.links = old.links.concat(r.links);
    });
    // "Fri: dinner https://...": a line around an address of no booking site is no hotel.
    out = out.filter(function (r) { var l = P.asis.filter(function (l) { return has(r.h, l.url); })[0]; if (l) { P.mute.push(l); P.left.push(r.h.replace(l.url, ' ').trim()); } return !l; });
    x.rows = out; x.links = { mute: P.mute, bits: P.bits };
    x.left = (x.left || []).filter(function (s) { return !/Hotel Xq[a-j]{2}z/.test(s); }).concat(P.left);
  }
  // Everything a link could not give, or holds and this page does not check, each thing in one sentence. o: { adults, day: a date in words }.
  function linkSaid(rows, o, part) {   // part 'gone': only the links that became no row; 'rest': only the others
    var I = rows.links, out = [], G = {}, of = function (R) { return { n: R.length, hotel: R[0].h.split(',')[0] }; };
    if (!I) return '';
    var KNOWN = /^(?:Booking\.com|Hotels\.com|Trip\.com|Super\.com|Vio\.com|[^.]+)$/, CHAINS = /^(?:IHG|Choice Hotels|Hilton|Marriott|Hyatt|Wyndham|Best Western)$/;
    if (part !== 'rest' && !(rows.answer && rows.length)) I.mute.forEach(function (r) { var w = r.why === 'home' || r.why === 'short' ? r.why : r.cut ? 'cut' : r.why === 'list' && !CHAINS.test(r.site) ? 'list' : 'noname'; (G[w] = G[w] || []).push(r); });
    var kinds = ['short', 'cut', 'list', 'noname'].filter(function (w) { return G[w]; });   // more than one kind: one sentence for all of them
    if (kinds.length > 1) G = { noname: [].concat.apply([], kinds.map(function (w) { return G[w]; })), home: G.home };
    ['noname', 'short', 'cut', 'list', 'home'].forEach(function (w) {
      var R = G[w], S1, one, who; if (!R) return;
      one = R.length === 1; S1 = R.map(function (r) { return r.site || T('a site we do not know'); }).filter(function (s, k, A) { return A.indexOf(s) === k; });
      var v = { site: S1[0], sites: S1.slice(0, 3).join(', '), n: R.length };
      who = one ? (KNOWN.test(S1[0]) ? T('The {site} link', v) : T('The link to {site}', v)) : S1.length === 1 && KNOWN.test(S1[0]) ? T('The {n} {site} links', v) : S1.length > 3 ? T('{n} links ({sites} and more)', v) : T('{n} links ({sites})', v);
      v = { links: who };
      out.push(w === 'noname' ? (one ? T('{links} names no hotel: type the hotel\u2019s name.', v) : T('{links} name no hotel: type the hotels\u2019 names.', v))
        : w === 'short' ? (one ? T('{links} is a short one and names no hotel: open it and copy the long address, or type the hotel\u2019s name.', v) : T('{links} are short ones and name no hotel: open them and copy the long address, or type the hotels\u2019 names.', v))
        : w === 'cut' ? (one ? T('{links} is cut off and names no hotel: copy the whole link again, or type the hotel\u2019s name.', v) : T('{links} are cut off and name no hotel: copy the whole link again, or type the hotels\u2019 names.', v))
        : w === 'list' ? (one ? T('{links} opens a list of hotels: open the hotel you mean and copy that link, or type its name.', v) : T('{links} open lists of hotels: open the hotel you mean and copy that link, or type its name.', v))
        : one ? T('{links} is for a holiday home. This page checks hotels.', v) : T('{links} are for holiday homes. This page checks hotels.', v));
    });
    if (part === 'gone') return out.join(' ');
    var twice1 = rows.filter(function (r) { return r.links && r.links.length > 1; });
    if (I.bits) out.push(T('A piece of a broken link is left over: if a hotel is missing, copy its link again, whole.'));
    if (twice1.length) out.push(twice1.length > 1 ? T('{n} hotels have more than one link here: each stands in the list once.', { n: twice1.length }) : T('{n} links are for {hotel}, so it stands here once.', { n: twice1[0].links.length, hotel: twice1[0].h.split(',')[0] }));
    var R = rows.filter(function (r) { return r.links && r.links.length; }), cut = R.filter(function (r) { return r.links.some(function (l) { return l.cut; }); });
    var over = R.filter(function (r) { return r.over && !r.text; }), half = R.filter(function (r) { return r.half; }), none = rows.some(function (r) { return r.text || r.by === 'link'; }) ? R.filter(function (r) { return !r.text && !r.by && !r.over && !r.half; }) : [];
    var takes = function (M) { return M.every(function (r) { return r.i && r.o; }); };   // these hotels have the dates beside the box
    if (over.length) out.push(over.length > 1 ? (takes(over) ? T('The nights in {n} links are over, so those hotels take the dates beside the box.', of(over)) : T('The nights in {n} links are over: add the dates.', of(over)))
      : takes(over) ? T('The nights in the link for {hotel} are over, so it takes the dates beside the box.', of(over)) : T('The nights in the link for {hotel} are over: add the dates.', of(over)));
    if (none.length) out.push(none.length > 1 ? (takes(none) ? T('{n} links have no nights, so those hotels take the dates beside the box.', of(none)) : T('{n} links have no nights: add the dates.', of(none)))
      : takes(none) ? T('The link for {hotel} has no nights, so it takes the dates beside the box.', of(none)) : T('The link for {hotel} has no nights: add the dates.', of(none)));
    if (half.length) out.push(half.length > 1 ? T('{n} links have a check-in but no check-out: add it.', of(half)) : T('The link for {hotel} has a check-in, {date}, but no check-out: add it.', { hotel: of(half).hotel, date: o.day(half[0].i) }));
    if (cut.length) out.push(cut.length > 1 ? T('{n} links look cut off, so check the nights and the people.', of(cut)) : T('The link for {hotel} looks cut off, so check the nights and the people.', of(cut)));
    out.push((typeof L10N === 'undefined' || !L10N ? readLink.apart(R.map(behindRow), { adults: o.adults, page: 'This page checks' }) : apart(R.map(behindRow), o.adults)).trim());
    return out.filter(Boolean).join(' ');
  }
  // What readLink.apart (paste_link_read.js, shared with /paste-a-booking-com-link) says in English, for a translated page: how many people and rooms a link is for, and what this page checks.
  function apart(L, adults) {
    var who = function (r) {
      var a = r.people === 1 ? T('1 adult') : r.people ? T('{n} adults', { n: r.people }) : '', c = r.kids === 1 ? T('1 child') : r.kids ? T('{n} children', { n: r.kids }) : '';
      return [r.rooms > 1 ? T('{n} rooms', { n: r.rooms }) : '', a, c].filter(Boolean).join(', ');
    };
    var G = {}, R = L.filter(function (r) { return r.rooms > 1 || r.kids > 0 || (r.people > 0 && r.people !== adults); });
    if (!R.length) return '';
    R.forEach(function (r) { var k = who(r); (G[k] = G[k] || []).push(r); });
    return Object.keys(G).map(function (k) { return G[k].length === 1 ? T('The link for {hotel} is for {people}.', { hotel: G[k][0].hotel, people: k }) : T('{n} of your links are for {people}.', { n: G[k].length, people: k }); }).join(' ') + ' ' +
      (R.some(function (r) { return r.kids > 0; }) ? (adults === 1 ? T('This page checks one room for 1 adult, without the children.') : T('This page checks one room for {n} adults, without the children.', { n: adults })) : adults === 1 ? T('This page checks one room for 1 adult.') : T('This page checks one room for {n} adults.', { n: adults }));
  }
  function behindRow(r) { var l = r.links.filter(function (l) { return l.rooms > 1 || l.kids; })[0] || r.links.filter(function (l) { return l.people; })[0] || r.links[0]; return { hotel: r.h.split(',')[0], people: l.people, rooms: l.rooms, kids: l.kids }; }
  // The adults most of the links are for (a room's, as the check takes them); a tie goes to the first.
  function linkAdults(rows) {
    var n = {}, best = 0;
    rows.forEach(function (r) { var l = (r.links || []).filter(function (l) { return l.adults; })[0]; if (l) n[l.adults] = (n[l.adults] || 0) + 1; });
    rows.forEach(function (r) { (r.links || []).forEach(function (l) { if (l.adults && n[l.adults] > (n[best] || 0)) best = l.adults; }); });
    return best;
  }

  // ---- French and Spanish lists (2026-12-29) ----
  // The reader knows how English lists are written. A French or Spanish text is first told in those words, only where it says when, how long, for whom and how much, and what a line is about ("du 14 au
  // 16 mai 2027" -> "14 to 16 May 2027", "3 nuits" -> "3 nights", "Quartier :" -> "Neighborhood:"). A hotel's name is never told, and what the page quotes goes back to the visitor's own words (own()).
  // A text without a word of these languages stays as it is, letter for letter. One more language: one more entry here.
  var LETTER = 'A-Za-z0-9\\u00c0-\\u024f', TB = '(^|[^' + LETTER + '])', TE = '(?![' + LETTER + '])', EN12 = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var TONGUES = {
    fr: {
      sure: '(?:\\d{1,2}|une|deux|trois|quatre|cinq|six|sept)\\s*nuit(?:\\u00e9e)?s?|\\d{1,2}(?:er)?\\s*(?:janv(?:ier)?|f[e\\u00e9]v(?:rier)?|mars|avr(?:il)?|mai|juin|juil(?:let)?|ao[u\\u00fb]t|septembre|octobre|novembre|d[e\\u00e9]cembre|d\\u00e9c)|du \\d{1,2} (?:\\S+ (?:20\\d\\d )?)?au \\d{1,2}|(?:par|la) nuit|petit[- ]d[e\\u00e9]j\\w*|voici|bonjour|h\\u00f4tels|h[o\\u00f4]tels? \\u00e0|arriv\\u00e9e|d\\u00e9part|\\d (?:adultes|personnes|chambres?)|quartier ?:|\\u00e0 partir de|environ \\d+|s\\u00e9jour|id\\u00e9al pour|bien s\\u00fbr',
      months: ['janv(?:ier)?|jan', 'f[e\\u00e9]v(?:r(?:ier)?)?', 'mars', 'avr(?:il)?', 'mai', 'juin', 'juil(?:let)?', 'ao[u\\u00fb]t', 'sept(?:embre)?', 'oct(?:obre)?', 'nov(?:embre)?', 'd[e\\u00e9]c(?:embre)?'],
      week: 'lun(?:di)?|mar(?:di)?|mer(?:credi)?|jeu(?:di)?|ven(?:dredi)?|sam(?:edi)?|dim(?:anche)?', nth: '(?:\\s?er|e)?', of: '',
      to: 'au|jusqu[\'\\u2019]au|et le|\\u00e0', from: 'du|\\u00e0 partir du|[\\u00e0a] compter du|d\\u00e8s le|entre le|depuis le', on: 'le', until: 'jusqu[\'\\u2019]au|avant le', incoming: 'arriv[e\\u00e9]e?s?|check-in', out: 'd[e\\u00e9]part|check-out',
      count: ['une?', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'], night: 'nuit(?:\\u00e9e)?s?', per: 'par nuit(?:\\u00e9e)?|la nuit(?:\\u00e9e)?|/\\s?nuit(?:\\u00e9e)?', and: 'et', with1: 'avec', for1: 'pour', or: 'ou',
      who: [['adultes?', 'adult', 'adults'], ['personnes?|pers\\.?|voyageurs?', 'person', 'people'], ['enfants?', 'child', 'children'], ['b[e\\u00e9]b[e\\u00e9]s?', 'baby', 'babies'], ['chambres?(?:\\s+(?:doubles?|twins?|simples?|familiales?))?', 'room', 'rooms'], ['lits?(?:\\s+doubles?)?', 'bed', 'beds']],
      about: '\\u00e0 partir de|d\\u00e8s|environ|env\\.|autour de|aux alentours de|dans les|compter', upto: 'moins de|max(?:imum)?\\.?|jusqu[\'\\u2019]\\u00e0',
      remarks: [['(?:budget|prix|tarif) max(?:imum|i|\\.)?|budget(?: (?:par nuit|total))?', 'budget'], ['petit[- ]d[e\\u00e9]j(?:euner)?s?\\.?\\s+(?:compris|inclus|offerts?)', 'breakfast included'], ['petit[- ]d[e\\u00e9]j(?:euner)?s?', 'breakfast'], ['annulation gratuite', 'free cancellation'], ['(?:non remboursable)', 'non-refundable'], ['taxes? (?:comprises?|incluses?)|toutes taxes comprises|ttc', 'taxes included']],
      praise: 'tr[e\u00e8]s \\S+|\u00e9l\u00e9gante?|modernes?|charmante?|charme|central|bien situ\u00e9e?|situ\u00e9e?|id\u00e9ale?(?:ment)?|parfaite?|proche|pr\u00e8s|luxueu(?:x|se)|luxe|design|confortable|chic|calme|cosy|historique|embl\u00e9matique|excellente?|bonne?|bon rapport|joli[es]?|belle|beau|superbe|magnifique|une?|\u00e0 (?:\\d+ [^,;|()]*|deux pas|c\u00f4t\u00e9|proximit\u00e9)|au (?:c\u0153ur|coeur|centre|pied)|en plein|dans|vue|avec|face|juste|non loin|\\d \u00e9toiles|trop|abordable|piscine|emplacement|quartier|adresse|\u00e9tablissement|ambiance|grande?|petite?',
      labels: [['prix(?: (?:moyens?|indicatifs?|approximatifs?|estim\\u00e9s?))?(?: ?/ ?nuit| par nuit| \\(.{2,20}\\))?|tarifs?(?: ?/ ?nuit| par nuit)?|co\\u00fbt', 'Price'], ['quartiers?|secteur|zone', 'Neighborhood'], ['emplacement|localisation|situation|o\\u00f9', 'Location'], ['adresse', 'Address'],
        ['id\\u00e9al pour|parfait pour|recommand\\u00e9 pour|pour qui', 'Best for'], ['(?:les )?(?:avantages?|points? forts?|atouts?|plus)', 'Pros'], ['(?:les )?(?:inconv\\u00e9nients?|points? faibles?|moins)|\\u00e0 (?:savoir|noter)|b\\u00e9mol', 'Cons'], ['notes?|avis|\\u00e9valuation', 'Rating'], ['ambiance', 'Vibe'],
        ['\\u00e9quipements?|services?|prestations?', 'Amenities'], ['pourquoi[^:|\\t]{0,30}', 'Why'], ['site(?: web| officiel| internet)?|lien', 'Website'], ['t\\u00e9l(?:\\u00e9phone|\\.)?', 'Phone'], ['r\\u00e9servation|n\\u00b0 de r\\u00e9servation', 'Booking'], ['remarques?|commentaires?', 'Notes'],
        ['(?:nom (?:de l[\'\\u2019]|d[\'\\u2019])?|nom du )?h[o\\u00f4]tel|nom|h\\u00e9bergement|logement|\\u00e9tablissement', 'Hotel'], ['ville|destination|lieu', 'Town'], ['dates?(?: d[ue] (?:s\\u00e9jour|voyage))?|s\\u00e9jour', 'Dates'], ['arriv\\u00e9e|du|d\\u00e9but|date d[\'\\u2019]arriv\\u00e9e', 'Check-in'], ['d\\u00e9part|au|fin|date de d\\u00e9part', 'Check-out'], ['nuits?|nombre de nuits', 'Nights'], ['chambre|type de chambre', 'Room'], ['annulation', 'Cancellation'], ['cat\\u00e9gorie|\\u00e9toiles?', 'Category'], ['voyageurs|personnes|adultes', 'Guests'], ['enfants?', 'Children']],
      step: [['\\u00e9tape', 'Stop'], ['jours?', 'Day'], ['nuits?', 'Night'], ['option', 'Option']],
      opens: [['voici|voil\\u00e0|ci-dessous', 'Here are'], ['bien s\\u00fbr|bien entendu|certainement|absolument|avec plaisir|d\'accord|parfait', 'Sure,'], ['bonjour|bonsoir|salut|coucou|ch[e\\u00e8]re?s?', 'Hello'], ['merci(?: (?:beaucoup|bien|d[\'\\u2019]avance|encore|\\u00e0 (?:vous|toi)|par avance))*', 'Thanks'], ['cordialement|bien \\u00e0 (?:vous|toi)|bises|bisous|amicalement|\\u00e0 bient\\u00f4t|bonne (?:journ\\u00e9e|soir\\u00e9e)', 'Best regards,'],
        ['n[\'\\u2019]h\\u00e9sitez pas|dites-moi|dis-moi|faites-moi savoir', 'Let me know'], ['souhaitez-vous|voulez-vous|veux-tu|souhaites-tu|aimeriez-vous|si vous (?:le )?(?:voulez|souhaitez|pr\\u00e9f\\u00e9rez)|si tu veux', 'Would you'], ['tous les prix|les prix', 'All prices'], ['remarque|attention|notez que|\\u00e0 noter que', 'Note that'],
        ['nous h\\u00e9sitons|on h\\u00e9site|j[\'\\u2019]h\\u00e9site', 'we are deciding'], ['nous cherchons|on cherche|je cherche', 'we are looking for'], ['nous (?:partons|allons|serons|sommes)|on (?:part|va|sera)|je (?:pars|vais|serai)', 'we are going'], ['je (?:peux|vous|te|recommande)', 'I can'], ['comparer|comparez|compare(?:-moi)?|(?:peux-tu|pouvez-vous) comparer', 'compare']],
      ask: '(?:(?:tu peux|peux-tu|tu pourrais|pourrais-tu|vous pouvez|pouvez-vous|pourriez-vous) (?:me )?|merci de (?:me )?)?compare[rz]?(?:-moi)? (?:ces|les|mes|nos|cette|la)(?: (?:\\d+|deux|trois|quatre|cinq))? (?:h[o\\u00f4]tels|liste)', there: '(?:nous|on|j[\'\\u2019]) ?y (?:serons|sera|serai|sommes|allons|va|vais)|nous (?:arrivons|serons l\\u00e0)|dates ?:',
      going: '(?:nous|on|je|j[\'\\u2019])\\s?(?:serons|sommes|partons|allons|part|va|sera|pars|vais|serai|voyageons|visitons|(?:voulons|voudrions|veux|voudrais|aimerions|aimerais|souhaitons|souhaite) (?:r\\u00e9server|aller|partir|dormir|s\\u00e9journer|loger))', at: '\\u00e0', award: 'meilleure?s?|(?:id\\u00e9al\\S* )?pour|coup de c(?:\\u0153|oe)ur|notre|mon|le plus|la plus|choix|option|budget|luxe', mine: '(?:ma|notre|mes|nos|une|la|votre) (?:petite )?(?:s\\u00e9lection|liste|shortlist|short-list)(?: d[\'\\u2019]h[o\\u00f4]tels)? (?:pour|\\u00e0|de)', trip: '(?:notre |mon |un |petit )?(?:s\\u00e9jour|voyage|week-end|weekend|escapade|vacances|\\S+ jours)', hour: '(?:\\u00e0 partir de|d\\u00e8s|avant|apr\\u00e8s|jusqu[\'\\u2019]\\u00e0|entre|\\u00e0|de)', prose: 'et|avec|dans|de la|du|des|sur|une?|qui|au|aux|pour',
      lands: 'italie|espagne|france|portugal|gr\\u00e8ce|allemagne|autriche|suisse|belgique|maroc|japon|croatie|\\u00e9tats|royaume|angleterre|irlande|\\u00e9cosse|toscane|andalousie|provence|bretagne|normandie|corse|sicile|sardaigne|alsace|europe|cr\\u00e8te|tha\\u00eflande|vietnam|inde|mexique|p\\u00e9rou|canada|islande|norv\\u00e8ge', seek: '(?:(?:nous|on|je) )?(?:re)?cherch(?:e|ons)\\s+(?:(?:un|des|une|quelques|le|les)\\s+)?(?:(?:bon|bel|petit|bons|beaux)\\s+)?h[o\\u00f4]tels?', torn: '(?:j[\'\\u2019]|nous |on )h\\u00e9sit\\S+ entre|que pensez-vous de|(?:voici )?(?:mes|nos|ma|notre) (?:s\\u00e9lection|choix|options|liste)|mes favoris', when: '(?:c[\'\u2019]est|ce (?:sera|serait)|\u00e7a serait)(?: pour)?(?: (?:les?|la nuit|le week-end))?',
      nouns: 'h[o\\u00f4]tels|s\\u00e9jour|voyage|week-end|vacances|adresses|options|nuits|id\\u00e9es|suggestions|propositions|choix|h\\u00e9bergements', into: '\\u00e0|a|en|au|aux|dans', hotels: 'h[o\\u00f4]tels'
    },
    es: {
      sure: '(?:\\d{1,2}|una|dos|tres|cuatro|cinco|seis|siete)\\s*noches?|\\d{1,2}\\s*(?:de\\s+)?(?:enero|ene|febrero|marzo|abril|abr|mayo|junio|julio|agosto|ago|sep?tiembre|octubre|noviembre|diciembre|dic)|del \\d{1,2} (?:de \\S+ (?:del? 20\\d\\d )?)?al \\d{1,2}|(?:por|la) noche|desayuno|aqu\\u00ed (?:tienes|tiene|est\\u00e1n)|hola|hoteles|llegada ?:?|salida ?:|\\d (?:adultos|personas|habitaci\\S+)|(?:barrio|zona|precio) ?:|a partir de|alrededor de|ideal para|por supuesto',
      months: ['enero|ene', 'febrero|feb', 'marzo|mar', 'abril|abr', 'mayo|may', 'junio|jun', 'julio|jul', 'agosto|ago', 'sep?tiembre|sept?', 'octubre|oct', 'noviembre|nov', 'diciembre|dic'],
      week: 'lun(?:es)?|mar(?:tes)?|mi[e\\u00e9](?:rcoles)?|jue(?:ves)?|vie(?:rnes)?|s[a\\u00e1]b(?:ado)?|dom(?:ingo)?', nth: '(?:\\.?[\\u00ba\\u00b0]|ro|er)?', of: '(?:de\\s+)?',
      to: 'al|hasta el|y el|a|hasta', from: 'del|desde el|a partir del|entre el|de', on: 'el|d\\u00eda', until: 'hasta el|antes del', incoming: 'llegada|entrada|ingreso|inicio|check-in|llegamos|llego', out: 'salida|egreso|partida|regreso|check-out|salimos|salgo',
      count: ['una?', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'], night: 'noches?', per: 'por noche|la noche|/\\s?noche', and: 'y', with1: 'con', for1: 'para', or: 'o',
      who: [['adultos?', 'adult', 'adults'], ['personas?|pers\\.?|hu\\u00e9spedes|viajeros?', 'person', 'people'], ['ni[n\\u00f1][oa]s?|menores', 'child', 'children'], ['beb[e\\u00e9]s?', 'baby', 'babies'], ['hab(?:itaci(?:\\u00f3|o)n(?:es)?|\\.|s\\.?)?(?:\\s+(?:dobles?|individual(?:es)?|triples?|familiar(?:es)?))?', 'room', 'rooms'], ['camas?(?:\\s+dobles?)?', 'bed', 'beds']],
      about: 'a partir de|desde|unos|cerca de|alrededor de|aprox(?:imadamente)?\\.?|en torno a|sobre', upto: 'menos de|m[a\\u00e1]x(?:imo)?\\.?|hasta',
      remarks: [['(?:presupuesto|precio|gasto) m[a\\u00e1]ximo|tarifa m[a\\u00e1]xima|presupuesto(?: por noche| total| aproximado)?', 'budget'], ['desayuno incluido|con desayuno', 'breakfast included'], ['desayuno', 'breakfast'], ['cancelaci[o\\u00f3]n (?:gratuita|gratis)', 'free cancellation'], ['no reembolsable', 'non-refundable'], ['impuestos incluidos|iva incluido', 'taxes included']],
      praise: 'muy \\S+|elegante|modern[oa]|con encanto|encantador[a]?|c\u00e9ntric[oa]|bien (?:situado|ubicado)|situado|ubicado|ideal|perfect[oa]|cerca|lujos[oa]|lujo|dise\u00f1o|c\u00f3mod[oa]|chic|tranquil[oa]|acogedor[a]?|hist\u00f3ric[oa]|emblem\u00e1tic[oa]|excelente|buen[oa]?|bonit[oa]|precios[oa]|un[a]?|a (?:\\d+ [^,;|()]*|un paso|pocos)|en (?:pleno|el|la|plena)|junto|frente|al lado|vistas?|con|\\d estrellas|demasiado|asequible|piscina|ubicaci\u00f3n|zona|barrio|ambiente|gran|grande|peque\u00f1[oa]|cl\u00e1sic[oa]|estilo',
      labels: [['precios?(?: (?:medios?|orientativos?|aproximados?|aprox\\.?|estimados?))?(?: ?/ ?noche| por noche| \\(.{2,20}\\))?|tarifas?(?: ?/ ?noche| por noche)?|coste|costo', 'Price'], ['zona|barrio|\\u00e1rea', 'Neighborhood'], ['ubicaci\\u00f3n|localizaci\\u00f3n|situaci\\u00f3n|d\\u00f3nde', 'Location'], ['direcci\\u00f3n', 'Address'],
        ['ideal para|perfecto para|recomendado para|para qui\\u00e9n', 'Best for'], ['(?:las |los |lo )?(?:ventajas?|puntos? fuertes?|pros|mejor|destacado)|a favor|destaca(?: por)?', 'Pros'], ['(?:las |los |lo )?(?:desventajas?|inconvenientes?|puntos? d\\u00e9biles?|contras?|peor)|en contra|a tener en cuenta', 'Cons'], ['valoraci\\u00f3n|puntuaci\\u00f3n|nota|opiniones', 'Rating'], ['ambiente', 'Vibe'],
        ['servicios?|instalaciones', 'Amenities'], ['por qu\\u00e9[^:|\\t]{0,30}', 'Why'], ['(?:sitio |p\\u00e1gina )?web(?: oficial)?|enlace', 'Website'], ['tel(?:\\u00e9fono|\\.)?', 'Phone'], ['reserva|n\\u00ba de reserva', 'Booking'], ['notas|observaciones|comentarios?', 'Notes'],
        ['(?:nombre (?:del? )?)?hotel|nombre|alojamiento|hospedaje|establecimiento', 'Hotel'], ['ciudad|destino|lugar', 'Town'], ['fechas?(?: de(?: la|l)? (?:estancia|viaje))?|estancia', 'Dates'], ['llegada|entrada|ingreso|desde|del|inicio|(?:fecha|d\\u00eda) de (?:llegada|entrada|ingreso|inicio)', 'Check-in'], ['salida|egreso|partida|regreso|hasta|al|fin|(?:fecha|d\\u00eda) de (?:salida|egreso|partida|regreso)', 'Check-out'], ['noches?|n\\u00famero de noches', 'Nights'], ['habitaci\\u00f3n|tipo de habitaci\\u00f3n', 'Room'], ['cancelaci\\u00f3n', 'Cancellation'], ['categor\\u00eda|estrellas?', 'Category'], ['personas|hu\\u00e9spedes|viajeros|adultos', 'Guests'], ['ni\\u00f1[oa]s|menores', 'Children']],
      step: [['etapa|parada', 'Stop'], ['d\\u00edas?', 'Day'], ['noches?', 'Night'], ['opci\\u00f3n', 'Option']],
      opens: [['aqu\\u00ed (?:tienes|tiene|ten\\u00e9s|est\\u00e1n|van|te dejo)|estos son|te (?:dejo|paso)|a continuaci\\u00f3n', 'Here are'], ['claro(?: que s\\u00ed)?|por supuesto|desde luego|con gusto|perfecto|vale', 'Sure,'], ['hola|buenos d\\u00edas|buenas(?: tardes| noches)?|estimad[oa]s?|querid[oa]s?', 'Hello'], ['(?:muchas |mil )?gracias(?: (?:de antemano|por adelantado|por todo|por tu ayuda|a todos))?', 'Thanks'], ['(?:un )?(?:cordial )?saludos?|un abrazo|besos|atentamente', 'Best regards,'],
        ['dime|d\\u00edme|av\\u00edsame|h\\u00e1zmelo saber', 'Let me know'], ['quieres|quiere|te gustar\\u00eda|le gustar\\u00eda|prefieres|si (?:quieres|lo deseas|prefieres)', 'Would you'], ['todos los precios|los precios', 'All prices'], ['opciones', 'Options'], ['ten en cuenta|tenga en cuenta|recuerda|nota que', 'Note that'],
        ['(?:estamos )?dudando|dudamos|dudo|estamos entre', 'we are deciding'], ['(?:estamos )?buscando|buscamos|busco', 'we are looking for'], ['vamos|viajamos|estaremos|somos|voy|viajo', 'we are going'], ['puedo|te recomiendo|he (?:encontrado|buscado)', 'I can'], ['comparar?|comp\\u00e1rame|(?:puedes|podr\\u00edas) comparar(?:me)?', 'compare']],
      ask: '(?:(?:puedes|podr\\u00edas|me puedes|puede|podr\\u00eda) )?comp[a\\u00e1]ra(?:r|me|rme)? (?:estos|los|mis|nuestros|esta|la)(?: (?:\\d+|dos|tres|cuatro|cinco))? (?:hoteles|lista)', there: '(?:nos|me)? ?(?:estaremos|estar\\u00e9|iremos|vamos|alojaremos|quedamos|llegamos)(?: all\\u00ed)?|fechas ?:',
      going: '(?:nosotros |nos )?(?:seremos|somos|estaremos|iremos|vamos|viajamos|viajo|voy|quedamos|visitamos|(?:queremos|quiero|quisi\\u00e9ramos|quisiera|nos gustar\\u00eda|me gustar\\u00eda) (?:reservar|ir|viajar|dormir|alojarnos|alojarme|quedarnos))', at: 'en|a', award: 'mejor(?:es)?|(?:ideal )?para|favorito|nuestro|mi|el m\\u00e1s|la m\\u00e1s|opci\\u00f3n|elecci\\u00f3n|presupuesto|lujo', mine: '(?:mi|nuestra|mis|una|la|tu) (?:peque\\u00f1a )?(?:selecci\\u00f3n|lista)(?: de hoteles)? (?:para|en|de)', trip: '(?:nuestr[oa] |mi |un[a]? )?(?:estancia|viaje|fin de semana|escapada|vacaciones|\\S+ d\\u00edas)', hour: '(?:a partir de|desde|antes de|despu\\u00e9s de|hasta|entre|a)', prose: 'y|con|en|de la|del|una?|que|al|para|el|sobre',
      lands: 'italia|espa\\u00f1a|francia|portugal|grecia|alemania|austria|suiza|b\\u00e9lgica|marruecos|jap\\u00f3n|croacia|estados|reino|inglaterra|irlanda|escocia|toscana|andaluc\\u00eda|galicia|asturias|catalu\\u00f1a|cantabria|sicilia|cerde\\u00f1a|provenza|europa|creta|tailandia|vietnam|india|m\\u00e9xico|per\\u00fa|colombia|argentina|chile|canad\\u00e1|islandia|noruega', seek: '(?:estamos |estoy )?busc(?:o|amos|ando)\\s+(?:(?:un|unos|el|los|alg\\u00fan)\\s+)?(?:buen(?:os)?\\s+)?hotel(?:es)?', torn: '(?:estamos |estoy )?dud(?:o|amos|ando) entre|estamos entre|qu\\u00e9 (?:opinas|te parecen?)(?: de)?|(?:estas son )?(?:mis|nuestras) opciones|mis favoritos', when: '(?:es|ser\u00edan?|ser[a\u00e1]n?)(?: para)?(?: (?:el|los|la noche|el fin de semana))?',
      nouns: 'hoteles|estancia|viaje|fin de semana|vacaciones|alojamientos|opciones|noches|escapada|ideas|sugerencias|recomendaciones|propuestas|hospedajes', into: 'en|a', hotels: 'hoteles'
    },
    de: {
      months: ['jan(?:uar)?|j\u00e4n(?:ner)?|january', 'feb(?:r(?:uar)?)?|feber|february', 'm\u00e4rz|maerz|mrz|m\u00e4r|march', 'apr(?:il)?', 'mai|may', 'jun[io]?|june', 'jul[iy]?', 'aug(?:ust)?', 'sept?(?:ember)?', 'okt(?:ober)?|october', 'nov(?:ember)?', 'dez(?:ember)?|december'],
      week: '(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag|mo|di|mi|do|fr|sa|so)(?:\\.?,?\\s+(?:den|dem|der|d\\.))?', nth: '\\.?', of: '',
      to: 'bis(?:\\s+(?:zum|einschlie\u00dflich))?|auf(?:\\s+den)?', from: 'vom|von|ab(?:\\s+dem)?', on: 'am|den|der', until: 'bis(?:\\s+zum)?|vor dem', incoming: 'anreise(?:tag|datum)?|ankunft|check-in', out: 'abreise(?:tag|datum)?|abfahrt|check-out',
      count: ['eine?[rn]?', 'zwei', 'drei', 'vier', 'f\u00fcnf', 'sechs', 'sieben', 'acht', 'neun', 'zehn'], night: 'n\u00e4chten?|nacht|\u00fcbernachtung(?:en)?|\u00fcn', per: '(?:pro|je) (?:nacht(?: und zimmer)?|zimmer(?: ?/ ?| und )nacht)|die nacht|/\\s?nacht|p\\. ?n\\.', and: 'und', with1: 'mit', for1: 'f\u00fcr', or: 'oder',
      who: [['erwachsenen?r?|erw\\.', 'adult', 'adults'], ['personen?|pers\\.?|g\u00e4ste|reisende|leute', 'person', 'people'], ['kind(?:ern?)?', 'child', 'children'], ['babys?', 'baby', 'babies'], ['(?:doppel|einzel|zweibett|dreibett|familien)?zimmern?|dz|ez', 'room', 'rooms'], ['(?:doppel|einzel)?bett(?:en)?', 'bed', 'beds']],
      about: 'ab|ca\\.?|circa|etwa|rund|ungef\u00e4hr|um(?: die)?|zirka', upto: 'unter|max(?:imal)?\\.?|bis(?: zu)?|h\u00f6chstens',
      remarks: [['(?:max(?:imal(?:es|er)?)?\\.? )?(?:budget|preis(?:limit|obergrenze))(?: (?:pro nacht|max(?:imal)?\\.?|insgesamt|liegt bei))?|preis max(?:imal)?\\.?', 'budget'], ['(?:fr\u00fchst\u00fcck(?:sbuffet)? (?:inklusive|inkl\\.?|inbegriffen|enthalten|dabei)|(?:inklusive|inkl\\.?|mit) fr\u00fchst\u00fcck(?:sbuffet)?)', 'breakfast included'], ['fr\u00fchst\u00fcck(?:sbuffet)?', 'breakfast'], ['(?:kostenlose?|kostenfreie?|gratis)[ -]?storn(?:ierung|o)|(?:kostenlos|kostenfrei|gratis) stornierbar', 'free cancellation'], ['nicht (?:erstattbar|stornierbar)', 'non-refundable'], ['(?:inklusive|inkl\\.?) (?:aller )?(?:steuern|mwst)(?: und geb\u00fchren)?', 'taxes included']],
      caps: true, praise: '(?:sehr|etwas|relativ|super|ganz|besonders|absolut|extrem|wirklich|eher|recht) \\S+|(?:elegant|modern|zentral|zentrumsnah|ruhig|gem\u00fctlich|charmant|sch\u00f6n|schick|stilvoll|luxuri\u00f6s|historisch|klassisch|perfekt|ideal|toll|klein|gro\u00df|gro\u00dfz\u00fcgig|g\u00fcnstig|preiswert|preisg\u00fcnstig|einfach|beliebt|bekannt|romantisch|traditionell|traditionsreich|trendig|stylish|stylisch|freundlich|famili\u00e4r|familienfreundlich|sauber|komfortabel|hochwertig|exzellent|ausgezeichnet|hervorragend|gut|best|solide?|direkt|nah|lebhaft|hell|neu|renoviert|renommiert|urban|cool|hip|jung|kreativ|k\u00fcnstlerisch|legend\u00e4r|ber\u00fchmt|edel|exklusiv|erstklassig|entspannt|angesagt|authentisch|barrierefrei|teuer|bezahlbar|unkompliziert|zeitlos|gepflegt|liebevoll|ikonisch|au\u00dfergew\u00f6hnlich)(?:e[srnm]?|er[esn]*|ste[srn]?)?|n\u00e4he|top|super|nur|fu\u00dfl\u00e4ufig|am|an|im|in|mit|ohne|nicht|neben|nahe|gegen\u00fcber|unweit|mitten|zu fu\u00df|wenige|\\d+ (?:min\\S*|gehmin\\S*|m|km|meter|schritte|sterne)|\\d-sterne\\S*|pool|spa|wellness\\S*|blick|ausblick|aussicht|lage|zentrumslage|zentrale\\S*|dach\\S*|design\\S*|boutique\\S*|luxus\\S*|altbau\\S*|altstadt\\S*|innenstadt\\S*|bar|sauna|fr\u00fchst\u00fcck\\S*|kostenlos\\S*|eine?[srnm]?|unser[e]?|mein[e]?|favorit\\S*|preis-leistung\\S*|preis|liegt|hat|bietet|wirkt|ist|f\u00fcr|bei|beim|zum|zur|nach|von|vor|rund|perfekt\\S*|geheimtipp\\S*|klassiker|tipp|viertel|stadtteil|gehobene\\S*|sterne\\S*|zu (?:teuer|weit|klein|laut)',
      labels: [['preis(?:spanne|e|kategorie|niveau|klasse)?(?: (?:ca\\.|ab|\\(.{2,20}\\)))?(?: ?/ ?nacht| pro nacht)?|kosten(?: pro nacht)?|(?:ca\\.|circa|ungef\u00e4hrer)[- ]?preis(?: ?/ ?nacht| pro nacht)?', 'Price'], ['(?:stadt)?viertel|stadtteil|bezirk|gegend|kiez', 'Neighborhood'], ['lage|standort|wo', 'Location'], ['adresse|anschrift', 'Address'],
        ['(?:ideal|geeignet|gut|perfekt|am besten|empfehlenswert) f\u00fcr|f\u00fcr wen', 'Best for'], ['(?:die )?(?:vorteile?|pluspunkte?|st\u00e4rken|highlights?|besonderheit(?:en)?|plus)|pro|warum gut', 'Pros'], ['(?:die )?(?:nachteile?|minuspunkte?|schw\u00e4chen|minus)|[ck]ontra|zu beachten|beachten', 'Cons'], ['bewertung(?:en)?|note', 'Rating'], ['stil|ambiente|atmosph\u00e4re|flair|charakter', 'Vibe'],
        ['ausstattung|services?|leistungen|extras', 'Amenities'], ['warum[^:|\\t]{0,30}|grund', 'Why'], ['web(?:site|seite)|link|homepage|internet', 'Website'], ['tel(?:efon|\\.)?', 'Phone'], ['buchung(?:snummer|scode|s-?nr\\.?)?|reservierung(?:snummer)?', 'Booking'], ['hinweise?|anmerkung(?:en)?|notiz(?:en)?|bemerkung(?:en)?|kommentar', 'Notes'],
        ['hotel(?:name)?|name(?: des hotels)?|unterkunft|haus|hotel/unterkunft|quartier|schlafen|\u00fcbernachten|\u00fcbernachtung', 'Hotel'], ['stadt|ort|reiseziel|ziel', 'Town'], ['datum|daten|reisedaten|reisezeit(?:raum)?|zeitraum|aufenthalt|termin', 'Dates'], ['anreise(?:datum|tag)?|ankunft|von|ab', 'Check-in'], ['abreise(?:datum|tag)?|abfahrt|bis', 'Check-out'], ['n\u00e4chte|anzahl (?:der )?n\u00e4chte|\u00fcbernachtungen|aufenthaltsdauer|dauer', 'Nights'], ['zimmer(?:typ|kategorie|art)?', 'Room'], ['storn(?:ierung|o)(?:sbedingungen)?', 'Cancellation'], ['kategorie|sterne|hotelkategorie', 'Category'], ['(?:anzahl (?:der )?)?(?:personen|g\u00e4ste|erwachsenen?|reisende)|personenzahl', 'Guests'], ['kinder', 'Children']],
      step: [['station|etappe|stopp?|halt', 'Stop'], ['tage?', 'Day'], ['n\u00e4chte?|nacht', 'Night'], ['option|variante|vorschlag', 'Option']],
      opens: [['(?:hier|unten|anbei|nachfolgend|im folgenden) (?:sind|ist|kommen|kommt|finde(?:st|n|t)(?: du| sie| ihr)?|habe ich|haben wir|eine?)|das sind|folgende[rn]?|anbei', 'Here are'], ['klar|sehr gerne?|gerne?|nat\u00fcrlich|selbstverst\u00e4ndlich|sicher|perfekt|na klar', 'Sure,'], ['hallo|hey|moin|servus|guten (?:tag|morgen|abend)|gr\u00fc\u00df (?:gott|dich|euch)|liebe[rs]?|sehr geehrte[rs]?', 'Hello'], ['(?:vielen |herzlichen |besten |lieben )?dank(?:e)?(?: (?:im voraus|schon mal|sch\u00f6n|sehr|euch|dir|ihnen))*', 'Thanks'], ['(?:viele|liebe|beste|herzliche|sch\u00f6ne|sonnige|mit freundlichen) gr\u00fc\u00dfen?|mfg|lg|vg|gru\u00df|bis (?:bald|dann|sp\u00e4ter)|euer|eure|dein|deine', 'Best regards,'],
        ['sag(?:en sie|t)?(?: mir)? (?:einfach|bescheid|mir|gerne?)|gib(?:t)?(?: mir)? bescheid|geben sie|lass(?:en sie)?(?: es)? mich|melde dich|meldet euch', 'Let me know'], ['m\u00f6chten sie|m\u00f6chtest du|m\u00f6chtet ihr|soll ich|sollen wir|willst du|wollen sie|wollt ihr|wenn (?:du|sie|ihr)|falls (?:du|sie|ihr)|brauchst du|ben\u00f6tigen sie', 'Would you'], ['alle preise|die preise|preise', 'All prices'], ['bitte beachte(?:n sie|t)?|beachte(?:n sie)?|achtung|mein tipp|tipp|bitte', 'Note that'],
        ['(?:wir|ich) (?:schwanken?|\u00fcberlegen?)|wir k\u00f6nnen uns nicht entscheiden|(?:wir )?\u00fcberlegen', 'we are deciding'], ['(?:wir|ich) suchen?|suche(?:n)?', 'we are looking for'], ['wir (?:fahren|reisen|fliegen|sind|wollen|m\u00f6chten|werden|brauchen)|ich (?:fahre|reise|fliege|bin|will|m\u00f6chte|brauche)', 'we are going'], ['ich (?:kann|habe|empfehle|w\u00fcrde)', 'I can'], ['(?:bitte )?vergleiche?(?: (?:mir|bitte|mal))*|(?:kannst du|k\u00f6nntest du|k\u00f6nnen sie|k\u00f6nnten sie|k\u00f6nnt ihr)(?: (?:mir|uns|bitte|mal))*', 'compare']],
      ask: '(?:bitte )?(?:vergleiche?(?:n sie)?|pr\u00fcfe?(?:n sie)?|checke?)(?: (?:mir|bitte|mal))* (?:diese|die|meine|unsere|folgende)(?: (?:\\d+|zwei|drei|vier|f\u00fcnf))? (?:hotels|liste)|(?:was kosten|wie teuer sind) (?:diese|die)(?: (?:\\d+|zwei|drei|vier|f\u00fcnf))? hotels', there: '(?:wir|ich) (?:sind|bin|kommen|komme|reisen|reise|bleiben|bleibe)(?: (?:dort|da|an))?|(?:reise)?daten ?:|zeitraum ?:',
      going: '(?:wir|ich)\\s(?:sind|bin|fahren|fahre|fliegen|fliege|reisen|reise|werden|m\u00f6chten|m\u00f6chte|wollen|will|planen|plane|besuchen|besuche|\u00fcbernachten|\u00fcbernachte|bleiben|bleibe|brauchen|brauche)', at: 'in', award: '(?:der |das |die )?(?:beste[rsn]?|g\u00fcnstigste[rsn]?|sch\u00f6nste[rsn]?|zentralste[rsn]?|luxuri\u00f6seste[rsn]?)|(?:mein|unser)[e]? (?:favorit|tipp|empfehlung)|favorit|empfehlung|f\u00fcr (?:familien|paare|romantiker|sparf\u00fcchse)|option|budget|luxus|preis-leistung\\S*|geheimtipp|mittelklasse|top-?\\S*', mine: '(?:meine|unsere|eine|die|deine|ihre) (?:kleine )?(?:auswahl|(?:hotel)?liste|shortlist|favoriten(?:liste)?|vorauswahl)(?: (?:an|von|mit) hotels)? (?:f\u00fcr|in)', trip: '(?:(?:unser|mein|ein|das|euer|dein|ihr)[en]? )?(?:aufenthalt|reise|wochenende|st\u00e4dtereise|st\u00e4dtetrip|kurztrip|urlaub|kurzurlaub|trip|kurzreise)', hour: '(?:ab|bis|vor|nach|um|zwischen)', prose: 'und|mit|in|im|von|der|die|das|des|dem|den|auf|ein|eine|einer|f\u00fcr|am|an|zum|zur|nur|ist|direkt|nahe',
      lands: 'italien|spanien|frankreich|portugal|griechenland|deutschland|\u00f6sterreich|(?:der |die )?schweiz|belgien|marokko|japan|kroatien|(?:den |die )?usa|england|irland|schottland|(?:der )?toskana|andalusien|(?:der )?provence|bayern|sachsen|(?:der )?ostsee|(?:der )?nordsee|s\u00fcdtirol|tirol|sizilien|sardinien|europa|kreta|mallorca|thailand|vietnam|indien|mexiko|peru|kanada|island|norwegen|schweden|d\u00e4nemark', seek: '(?:(?:wir|ich) )?suchen?(?: nach)?\\s+(?:(?:ein|einem|das|die|ein paar|einige)\\s+)?(?:(?:gutes?|sch\u00f6nes?|nettes?|zentrales?)\\s+)?hotels?', torn: '(?:(?:wir|ich) )?(?:schwanken?|\u00fcberlegen?) (?:noch )?zwischen|was (?:h\u00e4ltst du|haltet ihr|halten sie) von|(?:hier (?:sind )?)?(?:unsere|meine) (?:auswahl|optionen|favoriten|liste)', when: '(?:es (?:ist|w\u00e4re|geht)|das (?:ist|w\u00e4re))(?: (?:f\u00fcr|um))?(?: (?:das wochenende|die nacht))?',
      nouns: 'hotels|aufenthalt|reise|wochenende|urlaub|optionen|unterk\u00fcnfte|vorschl\u00e4ge|empfehlungen|ideen|st\u00e4dtetrip|kurztrip|adressen|auswahl|n\u00e4chte', into: 'in|nach|auf|an der', hotels: 'hotels'
    }
  };
  // Money as it stands behind the figure: 120 €, 1 200 €, 95,50 euros.
  var SUM = '(\\d{1,3}(?:[ .\\u00a0\\u202f]\\d{3})+|\\d+)(?:,\\d{1,2})?', COINS = [['\\u20ac|euros?|eur', '\u20ac'], ['\\$|usd|d\\u00f3lares|dollars', '$'], ['\\u00a3|livres|libras|gbp', '\u00a3']];
  var STREETS = /(?:^|[\s,(])(?:rue|avenue|av\.?|ave\.?|avda\.?|avenida|bd\.?|boulevard|bulevar|place|plaza|quai|square|m[\u00e9e]tro|station|estaci[\u00f3o]n|calle|c\/|paseo|carrera|colonia|parque|parc|puente|pont|barrio|h[\u00f4o]tel|hostal|residencia|r[\u00e9e]sidence|apart\S*)\s+(?:du|de|del|de la|le|el)?\s*$|(?:stra\u00dfe|strasse|str\.|platz|allee|ufer)\s+(?:des|der|vom)\s*$/i;
  var TOLD = [], ONES = [], ownWords = {}, asWritten = '';   // the last text, and what its words were before they were told
  // Houses that call themselves something else there, and towns under their French and Spanish names: known only while such a text is read.
  var HOTEL0 = HOTELISH, HOTEL1 = new RegExp(HOTELISH.source + '|(?:^|[^' + LETTER + '])(?:h[o\u00f4]tels?|auberges?|g[i\u00ee]tes?|maisons? d[\'\u2019]h[o\u00f4]tes|chambres? d[\'\u2019]h[o\u00f4]tes|appartements?|appart[\'\u2019]?h[o\u00f4]tel|r[e\u00e9]sidences?|relais|ch[a\u00e2]teau|hostal(?:es)?|parador(?:es)?|posada|hacienda|finca|cortijo|casa(?! blanca)|palacio|palacete|manoir|domaine|albergue|hosper[i\u00ed]a|residencia|apartamentos?|aparthotel|pensi[o\u00f3]n|pullman|campanile|kyriad|best western|barcel[o\u00f3]|meli[a\u00e1]|iberostar|riu|eurostars|nh collection|nh|petit palace|room mate|vincci|catalonia|b&b h[o\u00f4]tel|okko|citadines|adagio)(?![' + LETTER + '])', 'i');
  var CITY0 = CITY, CITY1 = new RegExp('^(?:' + 'londres|lisbonne|lisboa|barcelone|s\u00e9ville|sevilla|roma|florence|florencia|venise|venecia|mil\u00e1n|naples|n\u00e1poles|vienne|viena|m\u00fanich|bruxelles|bruselas|brujas|anvers|amberes|gen\u00e8ve|ginebra|z\u00farich|copenhague|stockholm|estocolmo|ath\u00e8nes|atenas|praga|varsovie|varsovia|cracovie|cracovia|berl\u00edn|hambourg|hamburgo|francfort|istanbul|estambul|le caire|el cairo|nueva york|\u00e9dimbourg|edimburgo|dubl\u00edn|oporto|grenade|m\u00e1laga|valence|saint-s\u00e9bastien|san sebasti\u00e1n|c\u00f3rdoba|cordoue|toledo|zaragoza|niza|marsella|burdeos|toulouse|strasbourg|estrasburgo|lille|nantes|montpellier|biarritz|annecy|par\u00eds|tokio|kioto|singapour|singapur|qu\u00e9bec|ciudad de m\u00e9xico|bogot\u00e1|medell\u00edn|oaxaca|playa del carmen|punta cana|la habana|amsterdam|\u00e1msterdam|marrakech|marraquech|palma|palma de mallorca|ibiza|tenerife' + '|' + CITY.source.slice(4), 'i');
  function tongueOf(text) {
    var here = typeof L10N !== 'undefined' && L10N ? L10N.lang : '';
    return Object.keys(TONGUES).filter(function (l) { return l === here || (!TELLS[l] && new RegExp(TB + '(?:' + TONGUES[l].sure + ')' + TE, 'i').test(text)); });   // German lists are read on the German page only: every other page reads as it did
  }
  var HINT0 = /(?:^|[^\d.,/])\d{1,2}\/\d{1,2}\/(?:20)?\d\d(?!\d)|(?:^|[^\d.,])\d{1,2}\.\s?\d{1,2}\.(?!\d{3})|(?:^|[^a-z])KW\s?\d|(?:^|[\s,(])(?:mo|di|mi|do|fr|sa|so)\.?\s?(?:-|\u2013|bis)\s?(?:mo|di|mi|do|fr|sa|so)(?![a-z\u00e4\u00f6\u00fc\u00df])|(?:januar|j\u00e4nner|februar|m\u00e4rz|april|mai|juni|juli|august|september|oktober|november|dezember)\s+20\d\d|(?:^|[^a-z\u00e4\u00f6\u00fc\u00df])(?:pfingst|oster(?!i)|weihnacht|silvester|himmelfahrt|christi himmelfahrt|fronleichnam)|\d\s+(?:n\u00e4chte|\u00fcbernachtungen)|(?:eine|zwei|drei|vier|f\u00fcnf|sechs|sieben)\s+(?:n\u00e4chte|nacht|woche)|(?:\u00fcber.?s|n\u00e4chstes|kommendes|dieses|verl\u00e4ngertes)\s+wochenende/i;
  var HOTELF = HOTEL1, CITYF = CITY1, HOTELD = new RegExp(HOTEL1.source + '|(?:^|[^' + LETTER + '])(?:[a-z\u00e4\u00f6\u00fc\u00df]{3,}hotel|gasthof|gasthaus|hostellerie|albergo|locanda|pousada|g\u00e4stehaus|landhaus|jugendherberge|pension|schloss|\\S+(?:er|en|es) hof|steigenberger|maritim|dorint|leonardo|lindner|achat|m\u00f6venpick|premier inn|kempinski|meininger|falkensteiner|arcotel|adina|vienna house)(?![' + LETTER + '])', 'i'),
    CITYD = new RegExp('^(?:santa cruz de tenerife|ho-chi-minh-stadt|santiago de chile|palma de mallorca|playa del carmen|sharm el-sheikh|aix-en-provence|rio de janeiro|luang prabang|new york city|san francisco|ponta delgada|johannesburg|stellenbosch|kuala lumpur|christchurch|santa monica|mexiko-stadt|mexico-stadt|panama-stadt|buenos aires|kappadokien|lake tekapo|new orleans|los angeles|guadalajara|montpellier|marrakesch|casablanca|daressalam|swakopmund|chiang mai|phnom penh|yogyakarta|wellington|queenstown|washington|valpara\u00edso|montevideo|las palmas|saint-malo|manchester|reykjav\u00edk|essaouira|mauritius|abu dhabi|jerusalem|taschkent|samarkand|neu-delhi|kathmandu|koh samui|siem reap|vientiane|hiroshima|melbourne|nashville|las vegas|san diego|vancouver|cartagena|bariloche|s\u00e3o paulo|sao paulo|barcelona|salamanca|saragossa|marseille|edinburgh|inverness|liverpool|cambridge|killarney|amsterdam|stockholm|trondheim|stavanger|rovaniemi|pressburg|podgorica|santorini|kapstadt|sansibar|windhoek|tel aviv|istanbul|ko samui|singapur|seminyak|denpasar|hongkong|shanghai|kanazawa|brisbane|adelaide|auckland|new york|key west|honolulu|montreal|varadero|san jos\u00e9|medell\u00edn|valencia|alicante|toulouse|bordeaux|biarritz|chamonix|brighton|budapest|debrecen|sarajevo|novi sad|valletta|limassol|nairobi|jerewan|colombo|bangkok|da nang|jakarta|sapporo|fukuoka|rotorua|te anau|chicago|orlando|houston|seattle|toronto|calgary|havanna|mendoza|ushuaia|antibes|avignon|ajaccio|glasgow|bristol|cardiff|belfast|haarlem|uppsala|\u00e5lesund|tampere|laibach|\u0161ibenik|plowdiw|vicenza|ravenna|ferrara|brescia|ravello|praiano|salerno|pompeji|nikosia|larnaka|durban|agadir|tanger|djerba|maskat|muscat|g\u00f6reme|ankara|tiflis|mumbai|jaipur|phuket|saigon|hoi an|penang|canggu|lombok|manila|taipeh|peking|hakone|sydney|cairns|hobart|wanaka|boston|dallas|denver|qu\u00e9bec|oaxaca|canc\u00fan|cancun|m\u00e9rida|bogot\u00e1|la paz|madrid|malaga|toledo|cannes|nantes|rennes|annecy|bastia|monaco|london|oxford|dublin|galway|troms\u00f8|kaunas|mostar|tirana|skopje|bra\u0219ov|modena|mantua|ischia|sliema|paphos|rabat|tunis|kairo|luxor|dubai|amman|akaba|haifa|izmir|delhi|kochi|kandy|krabi|hanoi|macau|xi.an|seoul|busan|tokio|kyoto|osaka|nikko|miami|banff|tulum|cusco|quito|braga|paris|arles|reims|dijon|lille|calvi|turku|tartu|kotor|budva|ohrid|varna|sibiu|udine|capri|doha|baku|agra|mal\u00e9|ubud|cebu|lima|lyon|bod\u00f8|p\u00e9cs|fira|f\u00e8s|st\\. leonhard in passeier|neustadt an der weinstra\u00dfe|st\\. martin in passeier|santa margherita ligure|st\\. anton am arlberg|st\\. johann im pongau|st\\. johann in tirol|neustadt in holstein|clausthal-zellerfeld|bayerisch eisenstein|conil de la frontera|ramsau am dachstein|st\\. goarshausen|born auf dem dar\u00df|annaberg-buchholz|sankt andreasberg|torri del benaco|polignano a mare|neuharlingersiel|burg auf fehmarn|st\\. christina|sand in taufers|gardone riviera|traben-trarbach|neusiedl am see|kaltern am see|assmannshausen|friedrichstadt|friedrichskoog|oberwiesenthal|bad lauterberg|zell am ziller|st\\. wolfgang|stein am rhein|port de s\u00f3ller|agios nikolaos|sils-baselgia|st\\. blasien|sasbachwalden|montepulciano|san gimignano|carolinensiel|schmallenberg|bad berleburg|bad windsheim|kochel am see|balderschwang|lauterbrunnen|crans-montana|san sebasti\u00e1n|san sebastian|st\\. m\u00e4rgen|st\\. ulrich|cinque terre|graal-m\u00fcritz|wenningstedt|manderscheid|sommerhausen|bayrischzell|oberammergau|bad oberdorf|heiligenblut|st\\. gilgen|traunkirchen|schaffhausen|can picafort|terschelling|schreiberhau|saarbruecken|st\\. peter|badenweiler|wolkenstein|alberobello|boltenhagen|pottenstein|fischbachau|oberstaufen|obermieming|fieberbrunn|dorfgastein|hinterglemm|loipersdorf|lenzerheide|ibiza-stadt|valldemossa|ueberlingen|duesseldorf|sils maria|schluchsee|gengenbach|dorf tirol|partschins|schlanders|montalcino|st\\. goar|bernkastel|deidesheim|gl\u00fcckstadt|bensersiel|wangerooge|spiekeroog|k\u00f6nigstein|hahnenklee|gerolstein|echternach|miltenberg|ochsenfurt|burghausen|traunstein|bad endorf|nesselwang|immenstadt|ravensburg|hopfgarten|rattenberg|achenkirch|altenmarkt|zauchensee|mittersill|neukirchen|podersdorf|kandersteg|einsiedeln|silvaplana|kaltenbach|valkenburg|hirschberg|krummh\u00fcbel|goettingen|osnabrueck|sch\u00f6nwald|oberkirch|b\u00fchlertal|peschiera|desenzano|la spezia|portofino|bacharach|oberwesel|annweiler|dierhagen|greetsiel|hiddensee|ratzeburg|hohnstein|merseburg|ilsenburg|b\u00fcckeburg|attendorn|ahrweiler|bodenmais|r\u00f6hrnbach|viechtach|straubing|alt\u00f6tting|lenggries|sonthofen|scheidegg|biberwier|schr\u00f6cken|kirchberg|hintertux|maria alm|grundlsee|altaussee|mariazell|semmering|d\u00fcrnstein|millstatt|andermatt|adelboden|meiringen|appenzell|rorschach|leukerbad|neuenburg|cala d.or|zakynthos|kefalonia|karpathos|santander|tarragona|tuebingen|nuernberg|wuerzburg|lueneburg|todtmoos|schonach|m\u00fcllheim|breisach|innichen|bellagio|menaggio|verbania|cannobio|san remo|volterra|agrigent|cagliari|eltville|haffkrug|freiberg|naumburg|freyburg|stolberg|mayscho\u00df|nideggen|wertheim|kulmbach|grafenau|k\u00f6tzting|sachrang|pfronten|gaschurn|kufstein|scheffau|pertisau|neustift|leutasch|filzmoos|radstadt|unterach|attersee|m\u00f6rbisch|leibnitz|seeboden|klosters|lausanne|pollen\u00e7a|santany\u00ed|santanyi|rethymno|marbella|ericeira|bornholm|vlieland|deventer|zakopane|makarska|portoro\u017e|portoroz|muenchen|goerlitz|staufen|kaltern|naturns|schenna|corvara|toblach|torbole|varenna|levanto|rapallo|alassio|cortona|perugia|orvieto|syrakus|alghero|boppard|wustrow|t\u00f6nning|dangast|baltrum|wittd\u00fcn|fehmarn|malente|sebnitz|seiffen|altenau|detmold|warburg|bitburg|vianden|volkach|iphofen|pegnitz|kronach|zwiesel|freyung|grainau|wallgau|mieming|lermoos|ehrwald|landeck|nauders|schruns|alpbach|maurach|fulpmes|gro\u00dfarl|leogang|mondsee|ossiach|livigno|vitznau|samnaun|verbier|paguera|peguera|lefkada|thassos|elounda|nafplio|granada|coimbra|cascais|bl\u00e5vand|esbjerg|ameland|zutphen|ostende|de haan|opatija|kor\u010dula|maribor|luebeck|zuerich|fuessen|tramin|algund|sexten|glurns|stresa|arezzo|assisi|ostuni|matera|cefal\u00f9|bingen|h\u00f6rnum|usedom|rathen|torgau|hameln|h\u00f6xter|brilon|inzell|aschau|kochel|murnau|reutte|pfunds|dam\u00fcls|mellau|ellmau|gerlos|matrei|bormio|m\u00fcrren|brienz|weggis|zernez|s\u00f3ller|soller|tarifa|bilbao|girona|sitges|tavira|sagres|nazar\u00e9|sintra|skagen|odense|egmond|knokke|olm\u00fctz|bohinj|eppan|lecco|lecce|olbia|wieck|rerik|amrum|r\u00fcgen|eutin|m\u00f6lln|pirna|ettal|bezau|f\u00fcgen|lienz|spiez|flims|scuol|vevey|naxos|paros|milos|korfu|parga|ronda|c\u00e1diz|cadiz|jerez|nerja|conil|\u00e9vora|texel|znaim|pore\u010d|porec|piran|koeln|sils|sal\u00f2|salo|poel|f\u00f6hr|olpe|kr\u00fcn|isny|s\u00f6ll|kals|melk|lenk|laax|zuoz|sion|dei\u00e0|deia|ribe|pula|hvar|bled|ptuj|krk|rab|playa de las am\u00e9ricas|bad kleinkirchheim|halle an der saale|essen-r\u00fcttenscheid|bad tatzmannsdorf|prien am chiemsee|puerto de la cruz|puerto del carmen|bad staffelstein|titisee-neustadt|playa del ingl\u00e9s|bad zwischenahn|bad mergentheim|bad lippspringe|bad radkersburg|bad waltersdorf|bad w\u00f6rishofen|bad hofgastein|bad oeynhausen|bad sassendorf|riva del garda|egmond aan zee|bad kissingen|bad griesbach|bad salzuflen|bad krozingen|bad s\u00e4ckingen|bad wildungen|bad hindelang|bad herrenalb|reit im winkl|rottach-egern|aschaffenburg|list auf sylt|heiligenhafen|\u010desk\u00fd krumlov|bad birnbach|bad d\u00fcrkheim|bad hersfeld|bad neuenahr|bad bertrich|bad bevensen|hinterzarten|wyk auf f\u00f6hr|k\u00fchlungsborn|heiligendamm|cala ratjada|karlovy vary|scheveningen|bad aibling|bad f\u00fcssing|bad nauheim|bad wiessee|bad pyrmont|bad wildbad|bad doberan|cala millor|bad saarow|bad steben|bad aussee|st\. anton|schladming|obertauern|p\u00f6rtschach|pontresina|mittenwald|ruhpolding|schliersee|scharbeutz|ahrenshoop|wittenberg|oberhausen|winterberg|kastelruth|marsa alam|maspalomas|swinem\u00fcnde|bad ischl|bad ragaz|bad urach|obergurgl|engelberg|schwangau|tegernsee|braunlage|norddeich|helgoland|schleswig|r\u00fcdesheim|willingen|bardolino|malcesine|heraklion|albufeira|corralejo|marienbad|zandvoort|reykjavik|oberlech|saalbach|salzburg|saas-fee|garmisch|feldberg|radebeul|schierke|sassnitz|mannheim|monschau|sirmione|taormina|positano|santorin|hurghada|karlsbad|mulhouse|bad orb|bad ems|serfaus|flachau|wagrain|gmunden|oberhof|gr\u00f6mitz|bibione|lignano|bologna|sorrent|mykonos|antalya|funchal|alcudia|kolberg|misdroy|budweis|domburg|renesse|wengen|gstaad|norden|kampen|g\u00f6hren|bansin|prerow|dessau|lazise|limone|jesolo|caorle|verona|amalfi|rhodos|chania|alanya|bodrum|jandia|pilsen|krumau|zoppot|gda\u0144sk|gurgl|arosa|thale|celle|emden|waren|garda|belek|lagos|porto|lech|z\u00fcrs|fiss|suhl|side|faro|kehl|oslo|kos|m\u00fcnchen|k\u00f6ln|wien|rom|venedig|mailand|florenz|neapel|genua|triest|lissabon|prag|warschau|krakau|danzig|breslau|kopenhagen|br\u00fcssel|br\u00fcgge|antwerpen|gent|nizza|stra\u00dfburg|genf|basel|bern|luzern|athen|n\u00fcrnberg|leipzig|stuttgart|d\u00fcsseldorf|hannover|bremen|heidelberg|freiburg|regensburg|potsdam|weimar|erfurt|rostock|warnem\u00fcnde|l\u00fcbeck|kiel|konstanz|lindau|garmisch-partenkirchen|innsbruck|graz|linz|meran|bozen|bamberg|w\u00fcrzburg|trier|bonn|dortmund|m\u00fcnster|aachen|mainz|karlsruhe|augsburg|passau|wiesbaden|g\u00f6rlitz|goslar|tallinn|riga|vilnius|ljubljana|rovinj|colmar|catania|g\u00f6ttingen|kassel|braunschweig|wolfsburg|magdeburg|chemnitz|zwickau|saarbr\u00fccken|kaiserslautern|koblenz|osnabr\u00fcck|oldenburg|bremerhaven|flensburg|schwerin|wismar|stralsund|greifswald|binz|sellin|zingst|heringsdorf|ahlbeck|zinnowitz|sylt|westerland|norderney|juist|borkum|langeoog|cuxhaven|b\u00fcsum|sankt peter-ording|st\\. peter-ording|timmendorfer strand|travem\u00fcnde|eckernf\u00f6rde|husum|l\u00fcneburg|hildesheim|wernigerode|quedlinburg|bad harzburg|eisenach|jena|gera|mei\u00dfen|bautzen|bad schandau|cottbus|ingolstadt|erlangen|f\u00fcrth|bayreuth|coburg|landshut|rosenheim|berchtesgaden|f\u00fcssen|oberstdorf|kempten|memmingen|friedrichshafen|meersburg|\u00fcberlingen|bregenz|dornbirn|l\u00f6rrach|baden-baden|offenburg|rottweil|t\u00fcbingen|reutlingen|ulm|heilbronn|pforzheim|ludwigsburg|esslingen|speyer|worms|darmstadt|marburg|fulda|gie\u00dfen|limburg|cochem|bernkastel-kues|bad homburg|bad kreuznach|bad reichenhall|bad t\u00f6lz|rothenburg ob der tauber|dinkelsb\u00fchl|n\u00f6rdlingen|bielefeld|paderborn|siegen|hagen|bochum|duisburg|krefeld|m\u00f6nchengladbach|wuppertal|leverkusen|neuss|titisee|baiersbronn|freudenstadt|triberg|rust|villach|klagenfurt|velden|kitzb\u00fchel|seefeld|s\u00f6lden|ischgl|mayrhofen|zell am see|kaprun|bad gastein|hallstatt|st\\. p\u00f6lten|krems|eisenstadt|feldkirch|chur|davos|st\\. moritz|zermatt|interlaken|grindelwald|lugano|locarno|ascona|st\\. gallen|winterthur|thun|montreux|brixen|bruneck|sterzing|riva|como|bergamo|turin|parma|padua|pisa|siena|lucca|rimini|bari|palermo|antwerpen|gent|l\u00fcttich|luxemburg|rotterdam|den haag|maastricht|utrecht|stra\u00dfburg|sevilla|c\u00f3rdoba|m\u00e1laga|palma|thessaloniki|kattowitz|posen|stettin|br\u00fcnn|bratislava|zagreb|dubrovnik|split|zadar|belgrad|sofia|bukarest|helsinki|g\u00f6teborg|malm\u00f6|aarhus|bergen|' + CITY1.source.slice(4), 'i');
  var LOST0 = [], DAYS0 = [], OFF0 = [], STORY0 = false, SAID0 = [], LINE0 = {}, TEXT0 = '', TOLD0 = [];
  var DAYE = '(\\d{1,2}) (' + EN12.join('|') + ')(?: (20\\d\\d))?', DAYE0 = DAYE.replace(/\((?!\?)/g, '(?:');
  function tellDays(put, X, Y) {
    var WK = '(?:(?:' + X.week + ')\\.?,?\\s+)', MONTH = X.months.map(function (m) { return '(?:' + m + ')'; }).join('|'), NOT = '(^|[^\\d.,/:' + LETTER + '-])', NOT2 = '(^|[^\\d.,/:' + LETTER + '-]|\\d\\.?\\s?-)', TOX = '(?:\\s*[-\\u2013\\u2014\\u2192~]\\s*|\\s+(?:' + X.to + ')\\s+)', FROM = '(?:(?:' + X.from + '|' + X.on + ')\\s+)?';
    var year = function (y) { return !y ? '' : ' ' + (y.length === 2 ? '20' + y : y); }, real = function (d, m) { return +d > 0 && +d < 32 && +m > 0 && +m < 13; };
    Y.days(put, { NOT: NOT, NOT2: NOT2, TO: TOX, real: real, year: year, EN: EN12 });
    put(NOT2 + '(\\d{1,2})' + X.nth + '\\s*' + X.of + '(' + MONTH + ')(?:\\.(?=\\s*(?:20\\d\\d|[-\\u2013,;:)]|$))|' + TE + ')(?:,?\\s*' + X.of + '(20\\d\\d)(?!\\d)|\\s+[\'\\u2019]?(2[6-9])(?=\\s*(?:$|[,;:)]|[-\\u2013]\\s)))?', function (m, a, d, mon, y, y2, at, all) {
      if (!a && !/\S/.test(all.slice(0, at)) && !y && !y2 && /^\s+[^\s\d,;:)(-]/.test(all.slice(at + m.length)) && !new RegExp('^' + TOX).test(all.slice(at + m.length))) return m;
      if (!y && !y2 && /(?:stra\u00dfe|strasse|str\.|platz|allee|ufer)\s+(?:des|der|vom)\s*$/i.test(all.slice(0, at + a.length))) return m;
      var k = 0; while (k < 12 && !new RegExp('^(?:' + X.months[k] + ')$', 'i').test(mon)) k++;
      return +d < 1 || +d > 31 || k > 11 ? m : a + d + ' ' + EN12[k] + year(y || y2);
    });
    put('(?:' + X.week + ')\\.?,?\\s+(?:' + X.on + ')?\\s*(?=' + DAYE0 + ')', function (m, at, all) { return new RegExp('[' + LETTER + ']').test(all.charAt(at - 1)) ? m : ''; });
    var RUN = '(\\d{1,2})' + X.nth + '(?:,\\s*(\\d{1,2})' + X.nth + ')?(?:,\\s*(\\d{1,2})' + X.nth + ')?,?\\s*(?:' + X.and + '|/|&|\\+)\\s*(?:' + X.on + ')?\\s*' + DAYE;
    put('(^|[^' + LETTER + '])((?:' + X.night + ')\\s+(?:(?:' + X.from + '|' + X.on + ')\\s+)?)?' + RUN, function (m, a, nights, w, x, y, z, mon, yy) {
      var L = [w, x, y, z].filter(Boolean).map(Number); if (!L.every(function (d, k) { return !k || d === L[k - 1] + 1; })) return m;
      return a + (nights ? w + ' ' + mon + year(yy) + ', ' + L.length + ' nights' : w + ' to ' + z + ' ' + mon + year(yy));
    });
    put(NOT + FROM + '(?:' + WK + ')?(\\d{1,2})' + X.nth + TOX + '(?:(?:' + X.on + ')\\s+)?(?:' + WK + ')?(?=' + DAYE0 + ')', function (m, a, d) { return a + d + ' to '; });
    put(NOT + FROM + '(' + DAYE0 + '),?' + TOX + '(?:(?:' + X.on + ')\\s+)?(?=' + DAYE0 + ')', function (m, a, d) { return a + d + ' to '; });
  }
  var TELLS = {
    de: {
      days: function (put, D) {
        put('(^|[^a-z\u00e4\u00f6\u00fc\u00df])((?:(?:ein|zwei|drei|vier|f\u00fcnf|sechs|sieben|acht|neun)und)?(?:zwanzig|drei\u00dfig|dreissig)sten|(?:drei|vier|f\u00fcnf|sech|sieb|acht|neun)?zehnten|ersten|zweiten|dritten|vierten|f\u00fcnften|sechsten|siebten|siebenten|achten|neunten|elften|zw\u00f6lften)(?=\\s+(?:(?:bis|auf|und)\\s[^.!?\\n]{3,24}\\s|(?:januar|februar|m\u00e4rz|april|mai|juni|juli|august|september|oktober|november|dezember|j\u00e4nner|feber)))', function (m, a, w) {
          var o = ['', 'ersten', 'zweiten', 'dritten', 'vierten', 'f\u00fcnften', 'sechsten', 'siebten', 'achten', 'neunten', 'zehnten', 'elften', 'zw\u00f6lften', 'dreizehnten', 'vierzehnten', 'f\u00fcnfzehnten', 'sechzehnten', 'siebzehnten', 'achtzehnten', 'neunzehnten'], e = ['', 'ein', 'zwei', 'drei', 'vier', 'f\u00fcnf', 'sechs', 'sieben', 'acht', 'neun'], x = w.toLowerCase().replace('dreissig', 'drei\u00dfig').replace('siebenten', 'siebten'), n = o.indexOf(x), z = /^(?:(\S+?)und)?(zwanzig|drei\u00dfig)sten$/.exec(x);
          if (z) n = (z[2] === 'zwanzig' ? 20 : 30) + (z[1] ? e.indexOf(z[1]) : 0); return n > 0 && n < 32 ? a + n + '.' : m;
        });
        put('(^|[^\\d.,/:])(\\d{1,2})\\.(\\d{1,2})\\.?\\s+auf\\s+(?:den\\s+)?(\\d{1,2})\\.(\\d{1,2})(?!\\d)\\.?', function (m, a, d, n, e, o) { return D.real(d, n) && D.real(e, o) ? a + d + ' ' + D.EN[n - 1] + ' to ' + e + ' ' + D.EN[o - 1] : m; });
        put(D.NOT2 + '(\\d{1,2})\\.\\s?(\\d{1,2})\\.\\s?(20\\d\\d|2[6-9])(?![\\d.]*\\d)', function (m, a, d, n, y) { return D.real(d, n) ? a + d + ' ' + D.EN[n - 1] + D.year(y) : m; });
        put('(^|[^\\d.,/:])(\\d{1,2})\\.\\s?(\\d{1,2})\\.(?!\\s?\\d(?!\\d?\\s*(?:pers|erw|nacht|n\u00e4chte|\u00fcbern|kind|zimmer|leute|g\u00e4ste|dz|ez|hotels)))', function (m, a, d, n) { return D.real(d, n) ? a + d + ' ' + D.EN[n - 1] : m; });
        put('(^|[^\\d.,/:])(\\d{1,2})\\.(\\d{1,2})\\.?' + D.TO + '(\\d{1,2})\\.(\\d{1,2})\\.?(?![\\d.]*\\d)', function (m, a, d, n, e, o) { return D.real(d, n) && D.real(e, o) ? a + d + ' ' + D.EN[n - 1] + ' to ' + e + ' ' + D.EN[o - 1] : m; });
        put('(^|[^\\d.,/:])(\\d{1,2})\\.(\\d{1,2})(?=' + D.TO + '(?:' + DAYE0 + '|\\d{1,2}\\.\\d{1,2}(?!\\d)))', function (m, a, d, n) { return D.real(d, n) ? a + d + ' ' + D.EN[n - 1] : m; });
        put(D.NOT + '(\\d{1,2})\\.\\s?/\\s?(?=\\d{1,2}\\.)', function (m, a, d) { return a + d + '. bis '; });
      },
      first: function (put) {
        put('(bis zu|max\\.?|maximal|h\u00f6chstens)\\s+(?:\\d{1,2}|zwei|drei|vier|f\u00fcnf|sechs|sieben|acht)\\s+(?=(?:personen|erwachsenen?|g\u00e4sten?|leuten?)' + TE + ')', function (m, a) { return a + ' einigen '; });
        put(TB + '(?:wurde\\s+)?(?:verschoben|verlegt)\\s+(?:vom|von)\\s+[^,;()\\n]{4,45}?\\s+auf\\s+(?:(?:den|die|das|vom)\\s+)?(?=\\d)', function (m, a) { return a; });
        put('^(\\W*)(nacht|tag|woche|teil|etappe|station|stopp?|hotel|option|nr\\.?|zimmer|buchung|reservierung|reise|ziel|reiseziel|ort|abschnitt|unterkunft|aufenthalt)\\s+(\\d{1,2})\\s*[-\\u2013\\u2014]\\s*(?=(?:(?:mo|di|mi|do|fr|sa|so)\\S*\\s+)?\\d{1,2}\\.)', function (m, a, w, n) { return a + (/^n[a]/i.test(w) ? 'Night ' : 'Stop ') + n + ': '; });
        put('(^|[^\\d.,])(?:(?:ab|bis|von|vor|nach|um|gegen)\\s+)?(\\d{1,2})(?:[:.](\\d\\d))?(?:\\s*(?:-|\\u2013|bis)\\s*\\d{1,2}(?:[:.]\\d\\d)?)?\\s?uhr' + TE, function (m, a, h, n) { return a + 'from ' + h + ':' + (n || '00'); });
        put(TB + 'f\u00fcr\\s+(\\d|zwei|drei|vier|f\u00fcnf|sechs)(?=\\s*(?:$|[,;!?)]|\\.\\s*$))', function (m, a, n) { return a + 'f\u00fcr ' + n + ' Personen'; });
        put(TB + 'zu\\s+(zweit|dritt|viert|f\u00fcnft|sechst)' + TE, function (m, a, w) { return a + 'for ' + (['zweit', 'dritt', 'viert', 'f\u00fcnft', 'sechst'].indexOf(w.toLowerCase()) + 2) + ' people'; });
        put(TB + '(?:f\u00fcr\\s+)?(?:euch|uns|wir|ihr)\\s+(?:beiden?(?!\\s+(?:hotels?|h\u00e4user|unterk\u00fcnfte|optionen|n\u00e4chte|tage|st\u00e4dte|orte)(?![a-z\u00e4\u00f6\u00fc\u00df]))|zwei(?=\\s*(?:$|[,.!?;:)])|\\s+(?:sind|fahren|fliegen|reisen|wollen|m\u00f6chten|w\u00fcrden|brauchen|suchen|bleiben|nach|in|im|f\u00fcr|vom|von|am|ab|mit|und|haben|planen)\\s))' + TE, function (m, a) { return a + 'for 2 people'; });
        put('^(\\W*)(\\d{1,2})\\.\\s*(tag|station|etappe|stopp?|nacht)' + TE, function (m, a, n, w) { return a + (/^t/i.test(w) ? 'Day ' : /^n/i.test(w) ? 'Night ' : 'Stop ') + n; });
        put(TB + '(?:(?:zu|in|im|f\u00fcr|an|am|vom)\\s+)?(?:(?:den|dem|der|die|das|zum|zur)\\s+)?(?:(?:genau )?(?:gleiche[rnms]?|selbe[rnms]?|derselbe[n]?|dieselbe[n]?|dasselbe|identische[rnms]?|gleiches)|(?:im|zum|am|vom) (?:gleichen|selben))\\s+(?:reise)?(?:daten?|datum|zeitraum|zeit|tage?n?|n\u00e4chten?|nacht|termine?n?|woche(?:nende)?|aufenthalt)(?:\\s+wie\\s+(?:oben|zuvor|vorher|beim ersten|hotel \\S+))?' + TE, function (m, a) { return a + 'same dates'; });
        put('([,;:|(]\\s*|\\s[-\\u2013\\u2014]\\s+|\\s)(?:dito|ebenso|ebenfalls|gleichfalls|s\\.\\s?o\\.|wie oben|siehe oben)(?=\\s*(?:[,;.!|)]|$))', function (m, a) { return a + 'same dates'; });
      },
      came: function (put, D) {
        put(TB + '(?:(?:f\u00fcr )?(?:die|eine) )?nacht\\s+(?:vom|am|des|zum|von)\\s+(?:(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|mo|di|mi|do|fr|sa|so)\\.?,?\\s+(?:(?:den|dem|der)\\s+)?)?(' + DAYE0 + ')(?!\\s*(?:,? to|auf|bis|zum))', function (m, a, d) { return a + d + ', 1 night'; });
        var IN = '(?:(?:wir|ich)\\s+)?(?:kommen?|reisen?|landen?|ankommen|anreise(?:tag|datum)?|ankunft|check-?in|(?:flug )?hin(?:flug|fahrt|reise)?)', OUT = '(?:flug zur\u00fcck|r\u00fcckflug|fahren?|reisen?|fliegen?|abreisen?|abreise(?:tag|datum)?|abfahrt|r\u00fcckreise|r\u00fcckfahrt|heimreise|check-?out|zur\u00fcck|geht es|bleiben?|checken)';
        put('(^|[^' + LETTER + '])' + IN + '\\s*:?\\s*(?:(?:am|den|ist|ist am)\\s+)*(' + DAYE0 + '|\\d{1,2}\\.)[^\\d\\n.]{0,40}?' + OUT + '\\s*:?\\s*(?:(?:am|den|ist|ist am|bis|zum|wir|ich)\\s+)*(?=' + DAYE0 + '|\\d{1,2}\\.)(' + DAYE0 + '|\\d{1,2}\\.)(?:\\s*(?:wieder |zur\u00fcck|weiter|ab|nach hause|heim)+' + TE + ')?', function (m, a, x, y) {
          var p = / (\S+)/.exec(x), q = / (\S+)/.exec(y); x = x.replace('.', ''); y = y.replace('.', ''); if (!p && !q) return m;
          if (!q) y = y + ' ' + (+y > parseInt(x, 10) ? p[1] : EN12[(EN12.indexOf(p[1]) + 1) % 12]); return a + x + ' to ' + y;
        });
      },
      whole: function (L, R, X) {
        var LIST = /^\s*(?:[-*+\u2022]\s+|\d{1,2}[.)]\s|\|)/, LINK = /https?:\/\/|www\./, RANGE = '(?:\\d{1,2}(?: (?:' + EN12.join('|') + '))?(?: 20\\d\\d)?,? to )\\d{1,2} (?:' + EN12.join('|') + ')(?: 20\\d\\d)?', ANY = new RegExp(RANGE + '|' + DAYE0, 'g');
        var OVER = '(?:[a-z\u00e4\u00f6\u00fc\u00df]*hotels|hostels|(?:hotel)?(?:unterk\u00fcnfte|auswahl|vorschl\u00e4ge|vorschl\u00e4gen|optionen|empfehlungen|favoriten|liste|shortlist|ideen|tipps|adressen)|aufenthalt|reise|(?!(?:an|ab|r\u00fcck|heim|weiter|ein|aus|hin)reise)[a-z\u00e4\u00f6\u00fc\u00df]*[^p\\s\\d.,:]reise|reise(?:plan|route|\u00fcbersicht|details)|zeitplan|programm|(?:buchungs|reservierungs|reise)best\u00e4tigung|(?:hotel|preis)?vergleich|(?:buchungs|reservierungs|preis|hotel|reise)?\u00fcbersicht|(?:buchungs|reservierungs)details|(?:rund|motorrad|rad|wein)?tour|route|(?:[a-z\u00e4\u00f6\u00fc\u00df]+-)?wochenende|wochen?|(?:kurz|sommer|winter|ski|strand|familien|oster|pfingst|herbst|weihnachts)?urlaub|ferien|(?:road|st\u00e4dte|kurz|wochenend|m\u00e4dels)?[ -]?trip|silvester|weihnachten|ostern|pfingsten|weihnachtsmarkt|kongress|hochzeit|konferenz|messe|turnier|tagung|geburtstag|klassenfahrt|junggesell\\S+|konzert|festival|marathon|seminar)', OVERX = new RegExp(TB + OVER + TE, 'i');
        var NOTOWN = new RegExp('^(?:' + X.lands + '|(?:gehweite|laufweite|fu\u00dfn\u00e4he|sichtweite|reichweite|strandn\u00e4he|gehdistanz|der|die|das|den|dem|frage|n\u00e4he|innenstadt|altstadt|stadt|zentrum|umgebung|zentraler|guter|ruhiger|k\u00fcrze|ordnung|' + OVER + '|zwei|drei|vier|f\u00fcnf|euch|dich|sie|uns|ihre?n?|deine?n?|eure?n?|unsere?n?|meine?n?|eine?n?|jeden?|alle|saison|verf\u00fcgbarkeit|anfrage|wunsch|budget|hause|bedarf|lage|geschmack|paare|familien|' + EN12.join('|') + '))' + TE, 'i');
        var townIn = function (t) {
          var found = '', maybe = ''; var weak9 = false; t.replace(new RegExp('(?:^|[\\s(])([Ii]n|[Ff]\u00fcr|[Nn]ach|[Uu]m|[Aa]uf|[Bb]ei|[Aa]n der|[Aa]m)\\s+([A-Z\u00c4\u00d6\u00dc][^\\s,:()\\d]*(?:[ -][^\\s,:()\\d]+){0,2})', 'g'), function (m, p, w) {
            w = w.replace(/[.;!?]+$/, ''); for (var W = w.split(' '), got9 = false; W.length && !got9 && (!found || (weak9 && /^in$/i.test(p))); W.pop()) { var c = CITY1.exec(W.join(' ')); if (c && c[0].length === W.join(' ').length) { found = c[0]; got9 = true; weak9 = /^auf$/i.test(p); } }
            if (!maybe && /^(?:in|nach|auf)$/i.test(p) && !NOTOWN.test(w) && !/(?:^|\s)(?:je|ganz|sehr|frei|etwa) nach\s*$/i.test(t.slice(0, t.indexOf(w))) && (!/^auf$/i.test(p) || new RegExp(TB + 'auf ' + w.split(' ')[0] + '\\W*$').test(t))) maybe = /^(?:Bad|Sankt|St\.|San|Santa|Den|New|Los|Las|Palma) /.test(w) ? w.split(' ').slice(0, 2).join(' ') : w.split(' ')[0]; return m;
          });
          if (!found) t.split(',').forEach(function (w) { w = w.replace(/\*\*/g, '').trim(); var c = CITY1.exec(w); if (!found && c && c[0].length === w.length) found = w; });
          if (!found) for (var W1 = t.replace(/[*_#,:()]/g, ' ').replace(/([A-Za-z\u00c0-\u024f]{4,})[.!?;]+(?=\s|$)/g, '$1').split(/\s+/), p1 = 0; p1 < W1.length && !found; p1++) for (var n1 = 3; n1 && !found; n1--) { var z1 = W1.slice(p1, p1 + n1).join(' '), c1 = CITY1.exec(z1); if (/^[A-Z\u00c4\u00d6\u00dc]/.test(z1) && c1 && c1[0].length === z1.length) found = z1; }
          if (!found) t.replace(/(?:^|\s)(?:in|f\u00fcr|nach)\s+(?=([a-z\u00e4\u00f6\u00fc\u00df][^\s,:()\d]{3,}(?: [^\s,:()\d]+){0,2}))/g, function (m, w) { for (var W = w.split(' '); W.length && !found; W.pop()) { var z = W.join(' '), c = CITY1.exec(z); if (c && c[0].length === z.length && !/^(?:essen|halle|nice|bath|split|reading)$/.test(z)) found = z; } return m; });
          return found || (OVERX.test(t) || /(?:^|\s)(?:suchen?|gesucht|ein hotel)(?:\s|$)/i.test(t) ? maybe : '');
        };
        for (k = 0; k < L.length; k++) if ((m = new RegExp('^\\W*(?:Stop|Day|Night|etappe|station|stopp|halt|tag|tage|nacht|teil|abschnitt|woche|reiseziel|ort)s?\\s*(?:\\d{1,2}(?:\\s*[-\u2013]\\s*\\d{1,2})?)\\s*[:.\u2013\u2014-]*\\s*([A-Z\u00c4\u00d6\u00dc][^\\d(),:]{2,30}?)\\s*[,(:\u2013-]+\\s*(' + RANGE + ')\\)?\\W*$', 'i').exec(L[k])) && !HOTEL1.test(m[1]) && !HOUSES.test(m[1])) L[k] = m[1].trim() + ', ' + m[2] + ':';
        var one = function (d) { var P = new RegExp('^(\\d{1,2}) ([A-Z][a-z]+)( 20\\d\\d)?,? to (\\d{1,2}) ([A-Z][a-z]+)( 20\\d\\d)?$').exec(d); return P && P[2] === P[5] && (!P[3] || !P[6] || P[3] === P[6]) ? P[1] + ' to ' + P[4] + ' ' + P[5] + (P[6] || P[3] || '') : d; };
        var bare = function (t) { return t.replace(/(^|\s)(?:[Ee]ine?[nms]?|[Kk]ein|[Ww]elches|[Dd]as|[Dd]ieses|[Jj]edes)\s+(?:[a-z\u00e4\u00f6\u00fc\u00df]+\s+){0,2}(?:[Hh]otel|[Hh]ostel|[Uu]nterkunft|[Bb]leibe|[Pp]ension)(?=\s*(?:$|[a-z\u00e4\u00f6\u00fc\u00df,.:;(]))/g, '$1gesucht ').replace(new RegExp(OVER, 'gi'), ' '); }, names = function (t) { return HOTEL1.test(bare(t)) || HOUSES.test(bare(t)); }, town = '', k, m, q0;
        var num = function (w) { return +w || ['', 'eine', 'zwei', 'drei', 'vier', 'f\u00fcnf', 'sechs', 'sieben'].indexOf(String(w).toLowerCase()); };
        var later = function (d, n) { var p = /(\d{1,2}) ([A-Z][a-z]+)(?: (20\d\d))?/.exec(d), y = +(p[3] || 2027), e = new Date(Date.UTC(y, EN12.indexOf(p[2]), +p[1] + n)), m2 = EN12[e.getUTCMonth()]; return p[1] + (m2 === p[2] ? '' : ' ' + p[2] + (p[3] && e.getUTCFullYear() !== y ? ' ' + y : '')) + ' to ' + e.getUTCDate() + ' ' + m2 + (p[3] ? ' ' + e.getUTCFullYear() : ''); };
        var CAP = "(?:St\\.|Dr\\.|[A-Z\u00c0-\u00de\u010c\u0158\u0160\u017d\u0141\u015a\u015e\u0130\u0110][A-Za-z\u00c0-\u024f0-9\\u2019'&-]*|&|\\d{1,2}(?=\\s[A-Z]))", LINKW = '(?:de la|de las|de los|am|an der|im|in der|zum|zur|zu|de|del|della|di|du|des|la|le|der|die|das|den|und)', HOUSEW = '(?:(?:[A-Z\u00c4\u00d6\u00dc][a-z\u00e4\u00f6\u00fc\u00df]*)?(?:[Hh]otel|[Hh]aus|[Hh]of|[Gg]asthof|[Hh]ostel|[Mm]otel|[Pp]ension|[Rr]esort|[Hh]erberge|[Hh]\u00fctte)|Villa|Schloss|Schlosshotel|Chalet|Parador|Albergo|Casa|Palazzo|Residenz|Residence|Relais|Chesa|Finca|Burg|Motel One|Premier Inn)';
        var HOUSE9 = "(?:(?:(?:Romantik|Grand|Park|Boutique|Design|Familien|Wellness|Sport|Berg|Kur|Strand|Natur|Best Western|Golden Tulip|NH|A&O|B&B|Ibis|arte|25hours)\\s+)*" + HOUSEW + '(?:\\s+' + LINKW + '(?=\\s+[A-Z\u00c4\u00d6\u00dc]))?(?:\\s+' + CAP + ')+)', ANYNAME = '(?:' + HOUSE9 + '|' + CAP + '(?:\\s+(?:' + LINKW + '\\s+)?' + CAP + ')*)', NOUN = /^(?:(?:Wochenende|Sommer|Winter|Herbst|Fr\u00fchling|Fr\u00fchjahr|Urlaub|Auge|Kopf|Herz|Blick|Budget|Schwester|Bruder|Mutter|Frau|Mann|Familie|Kinder|Freunde|Bus|Bahn|Radweg|Ziel|Region|Gegend|Umgebung|Innenstadt|Pfingsten|Ostern|Weihnachten|Reise|Nacht|N\u00e4chte|Zimmer|Stadt|Plan|Fr\u00fchst\u00fcck|Woche|Monat|Schluss|Abschluss|Anschluss|Ende|Anfang|Auto|Zug|Flieger|S\u00fcden|Norden|Osten|Westen|Hinweg|R\u00fcckweg|N\u00e4he|Gehweite|Laufweite|Fu\u00dfn\u00e4he|Sichtweite|Reichweite|Strandn\u00e4he|Gehdistanz|Laufn\u00e4he|Mitte|Zentrum|Altstadt|See|Meer|Berge|Januar|Februar|M\u00e4rz|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember|January|February|March|May|June|July|October|December|Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag)(?![a-z\u00e4\u00f6\u00fc\u00df])|\S*(?:sommer|winter|herbst|fr\u00fchling|ung|heit|keit|schaft|preis|kosten|blick|zimmer|bereich|zeit|platz|nacht|reise|urlaub|tour|fahrt|weg)$|(?:Hotels?|Haus|Unterkunft|Pension|Gasthof|Hof|Villa|Schloss|Burg|Casa)$)/;
        var TOWNW = "((?:St\\.\\s|Sankt\\s|Bad\\s|San\\s|Santa\\s)?[A-Z\u00c0-\u00de\u010c\u0158\u0160\u017d\u0141\u015a\u015e\u0130\u0110][A-Za-z\u00c0-\u024f-]+(?:\\s+(?:am|an der|auf dem|auf|im|in|ob der|bei)\\s+[A-Z\u00c4\u00d6\u00dc][A-Za-z\u00c0-\u024f-]+|(?:\\s+[A-Z\u00c4\u00d6\u00dc][a-z\u00e0-\u024f-]+)?))";
        var HOUSE1 = new RegExp('(?:^|\\s)(?:im|ins|in der|in unserem|das|f\u00fcr das|vom|beim)\\s+(' + ANYNAME + ')(?:\\s*,\\s*|\\s+in\\s+)' + TOWNW);
        var townOf = function (t) { t = String(t || '').trim(); var c = CITY1.exec(t); return !!c && c[0].length === t.length || /^[A-Z\u00c0-\u00de][A-Za-z\u00c0-\u024f-]+ (?:am|an der|ob der|im|in der|auf dem|vor der|bei|unter der|in) [A-Z\u00c0-\u00de][A-Za-z\u00c0-\u024f-]+$/.test(t) && !names(t) && !!CITY1.exec(t.split(' ')[0]); }, item9 = function (z) { return LIST.test(z) || /^\s*[\u2013\u2014\u2022\u00b7\u25aa\u2705\u2b1c\u2610\u2611\u2714*-]\S?\s/.test(z) || /^\s*[a-h]\)\s/.test(z); }, d0;
        var ABOUT0 = /^\W*(?:lage|preis\S*|kosten|vorteile?|nachteile?|pro|contra|kontra|plus|minus|ideal|geeignet|passt|ausstattung|highlights?|besonder\S*|bewertung|fr\u00fchst\u00fcck|parken|viertel|stadtteil|entfernung|wellness|pool|hinweis\S*|warum\S*|charakter|stil|programm|anreise|abreise|zeitraum|datum|termin|g\u00e4ste|personen|zimmer|adresse|ort|stadt|f\u00fcr|tag|tage|nacht|n\u00e4chte|budget|luxus|mittelklasse|g\u00fcnstig\S*|restaurants?|transfer|flug|auto|zug|tipps?)(?![a-z\u00e4\u00f6\u00fc\u00df])/i, SUM0 = /^\W*(?:(?:mein|unser|kurz)\S*\s+)?(?:zusammenfass\S*|fazit|tipps?|empfehlung|favorit|vergleich|wichtig|\u00fcbrigens|insgesamt)(?![a-z\u00e4\u00f6\u00fc\u00df])/i;
        var sure0 = [];
        var NN = '(\\d{1,2}|eine|zwei|drei|vier|f\u00fcnf|sechs|sieben)\\s+(?:n\u00e4chte|nacht|\u00fcbernachtung(?:en)?|nights?)';
        for (k = 0; k < L.length; k++) {
          if (LINK.test(L[k])) continue;
          if (L[k].match(ANY)) L[k] = L[k].replace(/[\s,(]+(?:Mo|Di|Mi|Do|Fr|Sa|So)\.?\s?[-\u2013]\s?(?:Mo|Di|Mi|Do|Fr|Sa|So)\.?\)?(?=\s*(?:,|$|\d{1,2}(?: [A-Z][a-z]+)? to \d))/g, '');
          L[k] = L[k].replace(/^(\s*\d{1,2})[-\u2013:]\s+(?=[A-Z\u00c0-\u00de])/, '$1. ').replace(/(\d)\ufe0f?\u20e3\s*/g, '$1. ').replace(/^\s*[\u2605\u2606\u2b50\ufe0f\s]+$/, '');
          if (/^\W*(?:option|variante|vorschlag|hotel|nr\.?|platz|alternative|unterkunft)\s*(?:[A-H]|\d{1,2})\W*$/i.test(L[k])) L[k] = '';
          L[k] = L[k].replace(new RegExp('(?:Ankunft|Anreise|Check-?in|Ankommen|Einchecken)\\s*:?\\s+(?:(?:w\u00e4re|ist|am|dann|schon|ab)\\s+)*(' + DAYE0 + ')\\s*[,;/]?\\s*(?:und\\s+)?(?:Abfahrt|Abreise|Check-?out|R\u00fcckreise|Heimreise|Auschecken)\\s*:?\\s+(?:(?:w\u00e4re|ist|dann|am|bis)\\s+)*(' + DAYE0 + ')', 'i'), '$1 to $2');
          var AB = '(?:ab|beginnend am|startend am|ab dem|vom)';
          L[k] = L[k].replace(new RegExp('(?:von\\s+|vom\\s+)?(' + DAYE0 + ')\\s*,?\\s+auf\\s+(?:den\\s+)?(' + DAYE0 + ')'), '$1 to $2').replace(new RegExp('(?:[Aa]nreise|[Aa]nkunft|[Cc]heck-[Ii]n)[^.!?\\d:|]{0,24}?(' + DAYE0 + ')[^.!?\\d:|]{0,14}?(?:[Aa]breise|[Aa]bfahrt|[Cc]heck-[Oo]ut)[^.!?\\d:|]{0,24}?(' + DAYE0 + ')'), '$1 to $2').replace(new RegExp('(' + DAYE0 + ')\\s*\\((?:Anreise|Ankunft|Check-in)\\)\\s*(?:bis|\\u2013|-|to|und|,|/)\\s*(?:zum\\s+)?(' + DAYE0 + ')\\s*\\((?:Abreise|Abfahrt|Check-out)\\)'), '$1 to $2').replace(new RegExp('(' + DAYE0 + ')\\s+an(?:reisen|kommen|gereist)?\\s*,?\\s*(?:und|\\u2013|-)?\\s*(?:am\\s+)?(' + DAYE0 + ')\\s+(?:wieder\\s+)?(?:ab(?:reisen|fahren|fliegen)?|heim(?:fahren|reisen|fliegen)?|zur\u00fcck(?:fahren|reisen|fliegen)?)(?![a-z\u00e4\u00f6\u00fc\u00df])'), '$1 to $2');
          if (!new RegExp(RANGE).test(L[k])) L[k] = L[k].replace(new RegExp('(^|[^\\w\u00e4\u00f6\u00fc\u00df])' + NN + '\\s*,?\\s*' + AB + '\\s+(?:dem\\s+)?(' + DAYE0 + ')', 'i'), function (m0, a, n, d) { return a + later(d, num(n)); });
          if (!new RegExp(RANGE).test(L[k])) L[k] = L[k].replace(new RegExp('((?:^|\\s)(?:[Aa]m|[Aa]b|[Vv]om|[Ss]ind\\s+ab)\\s+(?:dem\\s+)?)(' + DAYE0 + ')([^.!?\\d:|]{0,45}?(?:bleiben|bleibe|bleibt|verbringen|\u00fcbernachten|schlafen)\\s+(?:wir\\s+|ich\\s+|dort\\s+|dann\\s+|da\\s+|f\u00fcr\\s+|erst\\s+|zuerst\\s+|zun\u00e4chst\\s+|erstmal\\s+)*)' + NN, 'gi'), function (m0, a, d, mid, n) { return ' ' + later(d, num(n)) + mid.replace(/\s+$/, ''); });
          L[k] = L[k].replace(/\s*(?:,|\(|\s[-\u2013\u2014]|\/|\s)\s*(?:ca\.?\s*|ab\s*|etwa\s*|rund\s*)?\d[\d.' ]*\s*(?:NOK|SEK|DKK|CZK|PLN|HUF|ISK|TRY|JPY|THB|ZAR|MAD|AED|CAD|AUD|NZD|SGD|HKD|K\u010d|Ft|z\u0142)(?![A-Za-z])(?:\s*(?:pro|\/|je|p\.)\s*(?:Nacht|N|Person|Zimmer)\.?)?\s*\??\)?/g, ' ').replace(/\s*\((?:auch|ebenfalls|wieder)\s+(?:in\s+)?([A-Z\u00c0-\u00de][^()\d]{2,30})\)/, ', $1').replace(/\s+(?:im Auge|im Blick|im Sinn|im Kopf|auf dem Schirm|zur Auswahl|zur Wahl|in der engeren Wahl|in der engeren Auswahl|ins Auge gefasst|auf der Liste|im Hinterkopf)(?=\W|$)/g, ' ').replace(/\s+$/, '');
          if (/^\W*(?:gute (?:fahrt|reise)|sch\u00f6ne[nrs]? (?:urlaub|reise|fahrt|ferien|zeit)|viel (?:spa\u00df|freude|vergn\u00fcgen)|guten flug|alle (?:jahres|datums)\S*)(?![a-z\u00e4\u00f6\u00fc\u00df])/i.test(L[k]) && !names(L[k]) && !L[k].match(ANY)) { L[k] = ''; continue; }
          m = LINK.test(L[k]) || LIST.test(L[k]) ? null : new RegExp('^\\W*(?:(?:[Dd]ann|[Dd]anach|[Aa]nschlie\u00dfend)\\s+)?(?:(?:[Ww]eiter|[Ww]eiterfahrt|[Ww]eiterreise|[Ff]ahrt|[Dd]ann|[Dd]anach)\\s+)?(?:nach|in)\\s+' + TOWNW + '\\s*,?\\s+(?:' + NN + '\\s*,?\\s*)?\\(?(' + RANGE + ')\\)?\\s*,\\s*(?:(?:im|in der|ins|das|die)\\s+)?([A-Z\u00c0-\u00de0-9][^,.;:|]{2,50}?)\\s*[.!]?\\s*$').exec(L[k].replace(/[*_]+/g, '')); if (m && names(m[4]) && !townOf(m[4])) { sure0.push(m[4]); L[k] = '- ' + m[4] + ', ' + m[1] + ', ' + one(m[3]); continue; }
          m = new RegExp('(?:\u00dcbernachtung|\u00fcbernachten|Ankunft|[Ww]eiter|Weiterfahrt|Weiterreise|Fahrt|Etappe|Check-in|Anreise|Start|Zug|Flug|[Rr]unter|[Rr]auf)\\s+(?:in|nach|bis)\\s+' + TOWNW + '\\s*,?\\s+(?:(?:\u00dcbernachtung|\u00fcbernachten|Nacht|dort|schlafen)\\s+)?(?:(?:im|in der|ins|beim|in den|das|die)\\s+)?([A-Z\u00c0-\u00de][^()|:]{2,60}?)\\s*(?:\\(([^)]*)\\))?\\s*\\.?\\s*$').exec(L[k].replace(/[*_]+/g, ''));
          if (m && (q0 = /^(.*?)\s+(?:im|in|in der)\s+(\S*(?:[Hh]otel|[Hh]aus|[Hh]of|[Pp]ension|[Hh]ostel|[Gg]asthof))$/.exec(m[1]))) { m[1] = q0[1]; m[2] = q0[2] + ' ' + m[2]; }
          if (m && (names(m[2]) || /[*_]/.test(L[k])) && !LINK.test(L[k]) && (q0 = L[k].replace(/[*_]+/g, '').slice(0, m.index).match(ANY)) && q0.length === 1 && !townOf(m[2])) { var n8 = new RegExp(NN, 'i').exec(m[3] || ''), d8 = / to /.test(q0[0]) ? one(q0[0]) : n8 ? later(q0[0], num(n8[1])) : ''; if (d8) { sure0.push(m[2].trim()); L[k] = '- ' + m[2].trim() + (new RegExp(TB + m[1] + TE, 'i').test(m[2]) ? '' : ', ' + m[1]) + ', ' + d8; continue; } }
          if (new RegExp('^\\W*(?:am\\s+)?' + DAYE0 + '\\W+(?:geht es\\s+|fahren wir\\s+|dann\\s+)?(?:mit dem\\s+)?(?:r\u00fcckflug|nachtzug|heimflug|heimfahrt|heimreise|r\u00fcckreise|r\u00fcckfahrt|abflug|zur\u00fcck|nach hause|flug|zug)(?![a-z\u00e4\u00f6\u00fc\u00df])', 'i').test(L[k]) && !names(L[k])) { L[k] = ''; continue; }
          if (!/[A-Z\u00c4\u00d6\u00dc]/.test(L[k].replace(ANY, ''))) L[k] = L[k].replace(new RegExp('\\s+(?:nach|in|durch|f\u00fcr)\\s+(?:' + X.lands + ')(?=[\\s,.;]|$)', 'i'), ' ');
          if (/^\W*(?:mietwagen|leihwagen|mietauto|transfer|fl\u00fcge|zugtickets|bahntickets|wohnmobil)(?![a-z\u00e4\u00f6\u00fc\u00df])/i.test(L[k]) && !names(L[k]) && !LIST.test(L[k])) { L[k] = ''; continue; }
          if (/^\W*(?:r\u00fcckflug|hinflug|abflug|flug|zugfahrt|r\u00fcckfahrt|hinfahrt|heimreise|r\u00fcckreise|heimflug|heimfahrt|weiterflug)(?![a-z\u00e4\u00f6\u00fc\u00df])/i.test(L[k]) && !/hotel|pension|hostel/i.test(L[k]) && !/ to /.test((L[k].match(ANY) || []).join())) { L[k] = ''; continue; }
          if (!L[k].match(ANY) && (m = /^(\W*)(?:wir\s+)?(?:(?:schlafen|\u00fcbernachten|wohnen|n\u00e4chtigen|einchecken|geschlafen wird|gebucht)(?:\s+wir)?\s+(?:im|in der|in|bei|beim|ist|ist das)|(?:hotel|unterkunfts)?name\s*:)\s+(?=[A-Z\u00c0-\u00de0-9])(\S[^:|]{2,60}?)\W*$/i.exec(L[k])) && m[2].split(/\s+/).length < 8) { L[k] = '- ' + m[2]; }
          L[k] = L[k].replace(/(\S)\s*(?:\[\d{1,2}\])+/g, '$1').replace(/([A-Za-z\u00c0-\u024f0-9*)&])\s*(?:[\u2605\u2606\u2729\u272d\u2b50]\ufe0f?)+(?:\s*S(?=\W|$))?/g, '$1').replace(/^(\s*)(?:[-*+]\s+)?(?:\[[ xX\u2713\u2714]?\]|[\u2610\u2611\u2612])\s*/, '$1- ')
            .replace(/^(\W*)(Tage?|Days?|N\u00e4chte|Nacht|Nights?)\s*(\d{1,2})\s*(?:&|\+|und|\/)\s*(\d{1,2})(?!\d)/i, '$1$2 $3-$4').replace(new RegExp('^(\\W*(?:Tage?|Days?|Stop|Stopp|Etappe|Station|Nights?|Nacht|N\u00e4chte)\\s*\\d{1,2}(?:\\s*[-\\u2013]\\s*\\d{1,2})?)\\s*\\((' + RANGE + ')(?:,[^)]*)?\\)\\s*:?\\s*([A-Z\u00c0-\u00de][^\\d:(]{2,40}?)\\s*(\\**)\\s*$'), '$1: $3 ($2)$4');
        }
        (function () {
          var R1 = new RegExp(RANGE, 'g'), years = (L.join(' ').match(/20\d\d/g) || []).filter(function (y, n, all) { return all.indexOf(y) === n; }), off = function (m) { (m.match(R1) || m.match(ANY) || []).forEach(function (d) { OFF0.push(d); }); return ' '; }, any = false;
          var GONE = /(?:^|[^a-z\u00e4\u00f6\u00fc\u00df])(?:urspr\u00fcnglich|eigentlich wollten|vom tisch|geplatzt|abgesagt|f\u00e4llt (?:aus|flach|weg)|entf\u00e4llt|klappt nicht|geht nicht|passt nicht|nicht erreichbar|nicht im b\u00fcro|nicht da|abwesend|verreist|(?:letztes|voriges|vergangenes) (?:jahr|mal)|(?:sind|bin) (?:wir |ich )?(?:(?:da|dort|erst|noch|zuerst) )?bei (?:oma|opa|mama|papa|den|meine[nrm]|unsere[nrm]|freunden|verwandten|familie)|(?:zu|bei) (?:freunden|verwandten|oma|opa)|ferien sind|gestrichen|hinf\u00e4llig|ge\u00f6ffnet|\u00f6ffnungszeiten|storniert|stornierung|anzahlung|r\u00fcckmeldung|antwort bis|ersatztermin|ausweichtermin|ausgebucht|geschlossen|betriebsferien)(?![a-z\u00e4\u00f6\u00fc\u00df])/i;
          var EVENT0 = /(?:^|[^A-Za-z\u00c0-\u024f])(?:[A-Z\u00c4\u00d6\u00dc][a-z\u00e4\u00f6\u00fc\u00df-]*(?:tagung|klausur|hochzeit|trauung|feier|geburtstag|jubil\u00e4um|messe|konferenz|kongress|seminar|workshop|schulung|training|konzert|festival|turnier|wettkampf|marathon|lauf|rennen|vorstellung|veranstaltung|treffen|fest|sitzung|pr\u00fcfung|lehrgang|kurs|party|auff\u00fchrung)|Tagung|Klausur|Hochzeit|Trauung|Feier|Geburtstag|Jubil\u00e4um|Messe|Konferenz|Kongress|Seminar|Workshop|Schulung|Training|Konzert|Festival|Festspiele|Turnier|Wettkampf|Marathon|Lauf|Rennen|Vorstellung|Veranstaltung|Event|Treffen|Sitzung|Pr\u00fcfung|Lehrgang|Kurs|Party|Taufe|Kommunion|Konfirmation|Einschulung|Derby|Spiel|Auftritt)(?:s|es|en)?(?![a-z\u00e4\u00f6\u00fc\u00df])|\d{2}\. (?:am|an)?|(?:^|\s)hab\S*\s[^.!?]*\s(?:[Uu]rlaub|[Ff]rei|[Ff]erien)(?![a-z\u00e4\u00f6\u00fc\u00df])/;
          var STAY0 = /anreise|ankunft|abreise|check-?in|anreisen|\u00fcbernacht|zimmer|schlaf|bleiben|unterk|unterbring|n\u00e4chte|nacht(?![a-z\u00e4\u00f6\u00fc\u00df])|(?:^|[^a-z\u00e4\u00f6\u00fc\u00df])(?:hotels?|wohnen|buchen|gebucht)(?![a-z\u00e4\u00f6\u00fc\u00df])/i;
          var ends = function (d) { var q = new RegExp('^(?:(\\d{1,2})(?: (' + EN12.join('|') + '))?(?: 20\\d\\d)?,? to )?(\\d{1,2}) (' + EN12.join('|') + ')').exec(d); if (!q) return null; var b = (EN12.indexOf(q[4]) + 1) * 31 + +q[3], a = q[1] ? (q[2] ? (EN12.indexOf(q[2]) + 1) * 31 : +q[1] > +q[3] ? EN12.indexOf(q[4]) * 31 : (EN12.indexOf(q[4]) + 1) * 31) + +q[1] : b; return { a: a, b: b, one: !q[1] }; };
          for (k = 0; k < L.length; k++) {
            if (LINK.test(L[k]) || /[|\t]/.test(L[k])) continue; var was = L[k];
            L[k] = L[k].replace(new RegExp('(^|[\\s,(]+)nicht\\s+(?:(?:vom|von|am)\\s+)?' + RANGE + '\\s*,?\\s*sondern\\s+(?:(?:vom|von|am)\\s+)?', 'g'), function (m) { off(m); return ', '; }).replace(new RegExp('\\s*,?\\s*\\(?\\s*(?:an)?statt\\s+(?:(?:wie geplant|wie gedacht|vom|von|am|den)\\s+)*' + RANGE + '\\)?', 'gi'), off).replace(/ {2}(?:jetzt|nun|neu)\s+/, ' ');
            if (L[k] !== was) L[k] = L[k].replace(/^\W*(?:(?:kleine|kurze) )?(?:plan)?\u00e4nderung\S*\s*:\s*/i, '').replace(new RegExp('^\\s*(?:im|in der|in den)\\s+([A-Z\u00c0-\u00de][^,.:;]{2,40}?)\\s+in\\s+([A-Z\u00c0-\u00de][^,.:;]{2,30}?)\\s+(?:sind|bleiben|wohnen|schlafen|\u00fcbernachten) wir\\s+(?:(?:vom|von|am)\\s+)?(' + RANGE + ')\\W*$', 'i'), '$1, $2, $3');
            if (L[k] !== was) any = true;
          }
          for (k = 0; k < L.length; k++) if (!LINK.test(L[k])) L[k] = L[k].replace(new RegExp('(\\d{1,2}(?: (?:' + EN12.join('|') + '))?(?: 20\\d\\d)?,? to (\\d{1,2} (?:' + EN12.join('|') + '))(?: 20\\d\\d)?[^.!?\\d]{0,60}?(?:danach|dann|anschlie\u00dfend)\\s+)bis (?:zum )?(\\d{1,2} (?:' + EN12.join('|') + '))', 'i'), function (m, a, e, d) { any = true; return a + e + ' to ' + d; });
          for (k = 0; k < L.length; k++) { if (LINK.test(L[k]) || /[|\t]/.test(L[k]) || names(L[k])) continue; L[k] = L[k].replace(/(^|\s)(?:an)?statt\s+(?:in\s+|nach\s+)?[A-Z\u00c0-\u00de][A-Za-z\u00c0-\u024f-]+\s*,?\s+(?:jetzt|nun|doch|lieber)\s+(?:in\s+|nach\s+)?(?=[A-Z\u00c0-\u00de])/i, '$1'); if (L.some(function (z, n) { return / to \d/.test(z) && (n !== k || (z.match(ANY) || []).length > 1); })) L[k] = L[k].replace(new RegExp('(^|[.!?]\\s+)(?:Hinflug|R\u00fcckflug|Flug|Abflug|Landung|Zug|Bahn|Mietwagen)(?![a-z\u00e4\u00f6\u00fc\u00df])(?!-)[^.!?]*\\s(?:nach|ab|von|in|bis)\\s+[A-Z\u00c0-\u00de][^.!?]*[.!?]?', ''), function (m, a) { off(m); return a; }); }
          for (k = 0; k < L.length; k++) { var x7 = !LINK.test(L[k]) && !/[|\t]/.test(L[k]) && EVENT0.test(L[k]) && !names(L[k]) && /(?:bleiben?|bleibe)\s[^.!?\d]{0,20}bis (?:zum )?(\d{1,2} [A-Z][a-z]+)/.exec(L[k]), y7 = x7 && /(?:anreise|ankunft)\s*:?\s*(?:am\s+)?(\d{1,2} [A-Z][a-z]+)/i.exec(L[k]); if (y7) { off(L[k]); var w7 = townIn(L[k]); any = true; L[k] = (w7 ? 'hotels in ' + w7 + ', ' : '') + y7[1] + ' to ' + x7[1] + (years.length === 1 ? ' ' + years[0] : '') + ':'; } }
          var P1 = []; L.forEach(function (z, n) {
            if (LINK.test(z) || /[|\t]/.test(z)) return; var q = z.split(/([.!?]+\s+(?=[A-Z\u00c4\u00d6\u00dc\d])|\s*\(|\)\s*|,\s*(?=(?:jetzt|nun|stattdessen|dieses (?:jahr|mal)|diesmal|heuer|aber|doch|daf\u00fcr|danach|dann|anschlie\u00dfend|davor|vorher|wir fahren|restaurant|pool|neuer (?:termin|zeitraum))(?:\s|:)))/i);
            q.forEach(function (t, j) { if (j % 2 || !t) return; var d = t.match(ANY); if (d) P1.push({ n: n, q: q, j: j, t: t, d: d, gone: GONE.test(t) && !names(t), ev: EVENT0.test(t) && !STAY0.test(t) && !names(t) }); });
          });
          var rest = P1.filter(function (p) { return !p.gone && !p.ev; }), stays = []; rest.forEach(function (p) { p.d.forEach(function (d) { if (/ to /.test(d) && stays.indexOf(one(d).replace(/ 20\d\d/g, '')) < 0) stays.push(one(d).replace(/ 20\d\d/g, '')); }); });
          var E = stays.length === 1 ? ends(stays[0]) : null, evs = P1.filter(function (p) { return p.ev && !p.gone; }).map(function (p) { return p.d; });
          P1.forEach(function (p) {
            var cut = p.gone ? rest.length + evs.length > 0 && P1.some(function (x) { return x !== p && !x.gone && x.d.some(function (d) { return / to /.test(d); }); }) : p.ev && !!E && p.d.every(function (d) { var e = ends(d); return !!e && (e.one ? e.a >= E.a && e.a <= E.b : Math.max(e.a, E.a) < Math.min(e.b, E.b)); }) && p.d.some(function (d) { return one(d).replace(/ 20\d\d/g, '') !== stays[0]; });
            if (!cut) return; any = true; p.d.forEach(function (d) { OFF0.push(d); });
            var w = townIn(p.t); p.q[p.j] = w && !/^\s*[-*+\u2022]/.test(p.t) ? p.t.replace(new RegExp('\\s*(?:(?:vom|von|am|den|ab|zum)\\s+)*(?:' + ANY.source + ')', 'g'), ' ') : ''; if (!/\S/.test(p.q[p.j]) && p.j + 1 < p.q.length) p.q[p.j + 1] = p.q[p.j + 1].replace(/^[.!?,]+|\)/g, ''); if (!/\S/.test(p.q[p.j]) && p.j > 0) p.q[p.j - 1] = p.q[p.j - 1].replace(/\(|,/g, ''); L[p.n] = p.q.join('').replace(/\s+$/, '');
          });
          if (any && years.length === 1 && !/20\d\d/.test(L.join(' '))) for (k = 0; k < L.length; k++) if (!LINK.test(L[k])) L[k] = L[k].replace(R1, function (d) { return d + ' ' + years[0]; });
        })();
        for (k = 0; k < L.length - 1; k++) if (/\t|\||;.*;/.test(L[k])) {
          var cut9 = function (z) { return z.replace(/\*\*/g, '').replace(/^\s*\||\|\s*$/g, '').split(/\t|\||;/).map(function (c) { return c.trim(); }); }, H9 = cut9(L[k]), at9 = function (r) { for (var n = 0; n < H9.length; n++) if (r.test(H9[n])) return n; return -1; };
          var ch = at9(/^(?:hotel|unterkunft|name|haus|hotelname)$/i), ct = at9(/^(?:ort|stadt|ziel|reiseziel|wo)$/i), ci = at9(/^(?:anreise|ankunft|von|ab|check-?in)$/i), co = at9(/^(?:abreise|bis|check-?out)$/i), cd = at9(/^(?:zeitraum|datum|daten|termin|reisezeit|wann|aufenthalt)$/i); if (ch < 0 || ct < 0) continue;
          for (var e9 = k + 1, rows9 = []; e9 < L.length && (/\t|\||;.*;/.test(L[e9]) || !/\S/.test(L[e9])); e9++) if (/[A-Za-z]/.test(L[e9])) rows9.push(e9);
          var day2 = function (c) { return ci >= 0 && co >= 0 && c[ci] && c[co] ? c[ci] + ' to ' + c[co] : cd >= 0 ? c[cd] || '' : ''; };
          if (!rows9.length || !rows9.some(function (n) { return /^[A-Z\u00c0-\u00de]\S*(?:\s\S+)*\s[a-z\u00e4\u00f6\u00fc]+\s/.test(cut9(L[n])[ct] || ''); }) || rows9.some(function (n) { var c = cut9(L[n]); return c.length !== H9.length || !c[ch] || (day2(c) && !new RegExp('^' + RANGE + '$').test(one(day2(c)).replace(/^(\d{1,2} [A-Z][a-z]+) 20\d\d to/, '$1 to'))); })) { k = e9 - 1; continue; }
          rows9.forEach(function (n) { var c = cut9(L[n]), d = day2(c); L[n] = '- ' + c[ch] + (c[ct] ? ', ' + c[ct] : '') + (d ? ', ' + one(d) : ''); }); L[k] = ''; k = e9 - 1;
        }
        if (L.filter(function (z) { return /^\W*(?:unterkunft|hotel|\u00fcbernachtung)\s*:\s*\S/i.test(z); }).length > 1) for (k = 0; k < L.length; k++) if (/^\s*[-*+\u2022]\s/.test(L[k]) && !names(L[k]) && !L[k].match(ANY) && !LINK.test(L[k]) && !/:\s*(?:\*\*)?\s*$/.test(L[k]) && !/^\W*(?:unterkunft|hotel|\u00fcbernachtung|ort|stadt)/i.test(L[k])) L[k] = '';
        var sure1 = sure0, same9 = {}; L.forEach(function (z) { var q = /^\s*(?:[-*+\u2022]\s+)?(?:\*\*)?([A-Za-z\u00c0-\u024f][^:\d|]{2,40}):\s+\S/.exec(z); if (q && !LINK.test(z)) (same9[q[1]] = same9[q[1]] || []).push(z); });
        Object.keys(same9).forEach(function (w) { if (same9[w].length > 1 && same9[w].filter(function (z) { return names(z.replace(/^[^:]*:/, '')); }).length * 2 > same9[w].length && !townOf(w)) for (k = 0; k < L.length; k++) if (same9[w].indexOf(L[k]) >= 0) { L[k] = L[k].replace(/^(\s*(?:[-*+\u2022]\s+)?)[^:]*:\s+/, '$1'); if (/^(?:\u00fcbernachtung|unterkunft|unterbringung|hotel|haus|quartier|bleibe|schlafen|wohnen)$/i.test(w)) { L[k] = '- ' + L[k].replace(/^\s*(?:[-*+\u2022]\s+)?/, '').replace(/[*_]+/g, ''); sure1.push(L[k].slice(2).split(/\s+[-\u2013\u2014]\s+|\s*[,(]/)[0].trim()); } } });
        for (k = 0; k < L.length; k++) if (item9(L[k]) && !names(L[k]) && !L[k].match(ANY) && /\s(?:buchen|sagen|packen|kaufen|kl\u00e4ren|besorgen|pr\u00fcfen|reservieren|holen|checken|fragen|abgeben|bestellen|schreiben|organisieren|mitnehmen|gie\u00dfen|bezahlen|\u00fcberweisen|informieren|anrufen|abholen|verl\u00e4ngern|beantragen|ausdrucken)\W*$/.test(L[k])) L[k] = '';
        var SITE = /^\W*(?:(?:hervorragend|au\u00dfergew\u00f6hnlich|fabelhaft|sehr gut|gut|wunderbar|ansprechend|ausgezeichnet|exzellent|bewertet mit|bewertung|g\u00e4stebewertung)\W*\d[\d.,]*(?:\W.*)?$|[\d.,]+\s*(?:\/\s*(?:10|5))?\W+(?:hervorragend|au\u00dfergew\u00f6hnlich|fabelhaft|sehr gut|gut|wunderbar|ansprechend|ausgezeichnet|exzellent)(?:\W.*)?$|\d[\d.]*\s+(?:g\u00e4ste)?bewertungen\W*$|verf\u00fcgbarkeit (?:anzeigen|pr\u00fcfen|ansehen)|(?:auf )?(?:der )?karte (?:an)?zeigen|zur karte|zum angebot|angebot ansehen|jetzt (?:buchen|reservieren)|zimmer (?:ausw\u00e4hlen|ansehen|w\u00e4hlen)|mehr (?:anzeigen|infos?|erfahren)|(?:kostenlose|kostenfreie|gratis) stornierung|keine vorauszahlung|nur noch \d|\d{1,2}\s+(?:n\u00e4chte|nacht|nights?)\s*[:,]\s*(?:ab\s+)?(?:\u20ac|EUR|CHF)|(?:meine|deine|ihre) (?:gespeicherten|gemerkten|favorisierten)|gespeicherte (?:unterk\u00fcnfte|hotels)|merkliste|teilen\W*$|entfernen\W*$|\d[\d.,]*\s*(?:km|m)\s+(?:vom|bis|zum|entfernt)|(?:inkl\S*|zzgl\S*|einschlie\u00dflich)\s+(?:steuern|geb\u00fchren|mwst))/i;
        if (L.filter(function (z) { return SITE.test(z) && !names(z.replace(/unterk\u00fcnfte|hotels/gi, '')); }).length > 1) for (k = 0; k < L.length; k++) if (SITE.test(L[k]) && !(L[k].match(ANY) || []).some(function (d) { return / to /.test(d); })) L[k] = ''; else if ((m = /^\W*([A-Z\u00c0-\u00de][^\d\u00b7|,]{2,30}?)\s*[\u00b7|,]\s*(?:\d[\d.,]*\s*k?m\s.*|[A-Z\u00c0-\u00de][^\d\u00b7|]{2,30}|zentrum\S*|altstadt\S*)$/i.exec(L[k])) && townOf(m[1]) && !names(L[k])) L[k] = m[1]; else if ((m = /^\W*[A-Z\u00c0-\u00de][^\d\u00b7|,]{2,30},\s*([A-Z\u00c0-\u00de][^\d\u00b7|,]{2,30}?)\s*\u00b7/.exec(L[k])) && townOf(m[1]) && !L[k].match(ANY)) L[k] = m[1];
        for (k = 0; k < L.length; k++) if (!names(L[k]) && /[\u00b7|,]\s*\d[\d.,]*\s*k?m\s+(?:vom|zum|bis zum|entfernt vom)\s+(?:stadt)?zentrum\W*$/i.test(L[k])) L[k] = '';
        var intro9 = townIn((L.filter(function (z) { return /\S/.test(z); })[0] || '')), NAMELINE = /^\s*(?:#+\s*)?[^\w\u00c0-\u024f*|]*(?:(?:\d{1,2}[.)]|[-*+\u2022])\s+)?[^\w\u00c0-\u024f*|]*(?:\*\*[^*]{3,60}\*\*|(?:Hotel|Hostel|Pension|Gasthof)\s[^:|]{2,50})\W*$/;
        for (k = 0; k < L.length; k++) if ((m = /^\W*(ort|stadt|lage|standort|adresse|anschrift)\s*(?:\*\*)?\s*:\s*(?:\*\*)?\s*([^|]{2,80}?)[\s*]*$/i.exec(L[k])) && !L[k].match(ANY)) {
          for (q0 = k - 1; q0 >= 0 && q0 > k - 6 && /\S/.test(L[q0]) && !NAMELINE.test(L[q0]) && !/^- \S/.test(L[q0]); q0--); if (q0 < 0 || !(NAMELINE.test(L[q0]) || /^- \S/.test(L[q0]))) continue;
          var t11 = /^(?:ort|stadt)$/i.test(m[1]) ? m[2].split(/\s*[,(\u2013]|\s-\s/)[0].trim() : intro9 ? '' : townIn(m[2]) || ((/(?:^|\s)\d{4,5}\s+([A-Z\u00c0-\u00de][A-Za-z\u00c0-\u024f -]+)/.exec(m[2]) || [])[1] || '').trim(); L[k] = '';
          if (t11 && !new RegExp(TB + t11.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + TE, 'i').test(L[q0])) L[q0] = L[q0].replace(/([A-Za-z\u00c0-\u024f0-9)&.!'\u2019])([^A-Za-z\u00c0-\u024f0-9]*)$/, function (m0, a, b) { return a + ', ' + t11 + b; });
        }
        var pairs = []; for (k = 1; k < L.length; k++) if (townOf(L[k].replace(/^\W+|\W+$/g, '')) && (/\S/.test(L[k - 1]) || (k > 1 && /\S/.test(L[k - 2]) && (L[k - 1] = L[k - 2], L[k - 2] = '', true))) && !L[k - 1].match(ANY) && !/[:|\t]\s*$|^\s*#/.test(L[k - 1]) && L[k - 1].split(/\s+/).length < 9 && !townOf(L[k - 1].replace(/^\W+|\W+$/g, '')) && !new RegExp('^\\W*(?:' + X.incoming + '|' + X.out + ')', 'i').test(L[k - 1])) pairs.push(k);
        if (pairs.length > 1) pairs.forEach(function (n) { var w = L[n].replace(/^\W+|\W+$/g, ''); if (!new RegExp(TB + w + TE, 'i').test(L[n - 1])) L[n - 1] = L[n - 1].replace(/\*\*\s*$/, '').replace(/^(\s*(?:[-*+]\s+)?)\*\*/, '$1').replace(/[\s,]+$/, '') + ', ' + w; if (!item9(L[n - 1])) L[n - 1] = '- ' + L[n - 1].replace(/^\s+/, ''); sure1.push(L[n - 1].slice(2).split(', ')[0]); L[n] = ''; });
        for (k = 0; k < L.length; k++) if ((names(L[k]) || L[k].match(ANY)) && !LINK.test(L[k]) && !/[?|]/.test(L[k]) && L[k].split(/\s+/).length < 16) L[k] = L[k].replace(/^(\s*(?:[-*+\u2022]\s+)?)(?:(?:oder|und|bzw\.?|alternativ|als alternative|als option|alternative|sonst|dann|danach|evtl\.?|eventuell|vielleicht|zur not|ersatzweise|notfalls|auch|au\u00dferdem|plus|und dann|und danach|anschlie\u00dfend|zuerst|erst|zum schluss|zuletzt)\s*:?\s+)+(?=(?:(?:das|die|der|den|im|ins|in der)\s+)?[A-Z\u00c0-\u00de0-9])/i, '$1').replace(new RegExp('([,;(]\\s*|\\s)(?:auch|ebenfalls|wieder|genauso|ebenso)\\s+(?=' + RANGE + ')', 'i'), '$1');
        var CLASS9 = /^(\s*(?:[-*+\u2022]\s+|\d{1,2}[.)]\s+)?)(?:[^\w\u00c0-\u024f\s*]+\s*)?(?:\*\*)?(?:(?:sehr\s+)?(?:g\u00fcnstig\S*|preiswert\S*|mittelklasse\S*|mittleres\s\S+|mittel|gehoben\S*|luxus\S*|luxuri\u00f6s\S*|budget\S*|einfach\S*|komfort\S*|oberklasse|premium|boutique|design|romantisch\S*|familienfreundlich\S*|familien|zentral\S*|ruhig\S*|modern\S*|klassisch\S*|charmant\S*|historisch\S*|stylisch\S*|sparf\u00fcchse|besonder\S*|preis-leistung\S*|f\u00fcr\s(?:familien|paare|sparf\u00fcchse|gesch\u00e4ftsreisende|budgetbewusste|romantiker|genie\u00dfer|wellness\S*|jeden\s\S+)))(?:\s*\([^)]*\))?\s*(?:\*\*)?:(?:\*\*)?\s+(?:\*\*)?(?=[A-Z\u00c0-\u00de0-9])/i, cls9 = L.map(function (z) { var q = LINK.test(z) || z.match(ANY) ? null : CLASS9.exec(z), n = q ? z.slice(q[0].length).replace(/\*\*/g, '').split(/\s+[-\u2013\u2014]\s+|\s*[,(:]\s*|\.\s*$/)[0].trim() : ''; return n && n.split(/\s+/).length < 8 && !/\s(?:mit|sind|ist|und|f\u00fcr|gibt)\s/.test(n) && !townOf(n) ? { p: q[0], n: n } : null; });
        if (cls9.filter(Boolean).length > 1 && cls9.some(function (q) { return q && names(q.n); })) cls9.forEach(function (q, n) { if (q) { L[n] = '- ' + L[n].slice(q.p.length).replace(/\*\*/g, ''); sure1.push(q.n); } });
        (function () {
          var In = function (z) { var q = /^(\s*)(?:[-*+\u2022]|\d{1,2}[.)])\s+/.exec(z); return q ? q[1].length : -1; }, par = []; L.forEach(function (z, n) { var d = In(z); if (d < 0 || names(z) || z.match(ANY)) return; for (var y = n + 1; y < L.length && !/\S/.test(L[y]); y++); if (y < L.length && In(L[y]) > d + 1 && !/^\s*(?:[-*+\u2022]|\d{1,2}[.)])\s+(?:\*\*)?[A-Za-z\u00c0-\u024f]+(?:\*\*)?:/.test(L[y]) && (names(L[y]) || /^\s*(?:[-*+\u2022]|\d{1,2}[.)])\s+\*\*/.test(L[y]))) par.push(n); });
          if (par.length < 2 || !L.some(function (z, n) { return In(z) > 1 && names(z) && par.indexOf(n) < 0; }) || par.filter(function (n) { return townOf(L[n].replace(/^\s*(?:[-*+\u2022]|\d{1,2}[.)])\s+|\*\*|\s*[(:\u2013].*$/g, '').trim()); }).length * 2 > par.length || !L.slice(0, par[0]).some(function (z) { return townIn(z); })) return;
          par.forEach(function (n) { L[n] = ''; }); L.forEach(function (z, n) { if (In(z) > 1) L[n] = z.replace(/^\s+/, ''); });
        })();
        (function () {
          var D9 = L.map(function (z) { var q = LIST.test(z) || z.match(ANY) || names(z) ? null : /^\s*(?:\ud83d\udccd\s*)?([A-Z\u00c0-\u00de][^,|:\d]{2,30}),\s*([A-Z\u00c0-\u00de][^,|:\d]{2,30}?)\s*$/.exec(z); return q && townOf(q[2]) ? q[2] : ''; }), same = D9.filter(function (t, n) { return t && D9.indexOf(t) !== n; });
          if (same.length && D9.filter(Boolean).every(function (t) { return t === same[0]; }) && L.some(function (z, n) { return !D9[n] && !names(z) && townIn(z) === same[0]; })) D9.forEach(function (t, n) { if (t) L[n] = ''; });
          for (var n = 1; n < L.length; n++) { var q = new RegExp('^\\W*(?:' + NN + '\\s*,?\\s*)?(?:vom\\s+)?\\(?(' + RANGE + ')\\)?\\s*:\\s*(?:\\*\\*)?([A-Z\u00c0-\u00de0-9][^|:]{2,60}?)(?:\\*\\*)?\\s*$', 'i').exec(L[n]); if (!q) continue; for (var y = n - 1; y > 0 && !/\S/.test(L[y]); y--); var h = /^\W*(?:(?:tag|day|etappe|stop|station|nacht)\S*\s*[\d\s\u2013-]+\W+)?([A-Z\u00c0-\u00de][^|:\d]{2,30}?)\W*$/i.exec(L[y]); if (h && !names(h[1]) && !L[y].match(ANY) && q[3].indexOf(',') < 0 && /^\W*(?:tag|day|etappe|stop|station|nacht)\S*\s*\d/i.test(L[y])) { L[n] = '- ' + q[3] + ', ' + h[1] + ', ' + one(q[2]); sure1.push(q[3]); L[y] = ''; } }
        })();
        (function () {
          var out = [], bad = false; L.forEach(function (z, n) { if (!z.match(ANY)) return; var x = z.replace(/\*\*/g, ''), t = new RegExp('^\\W*' + TOWNW + '\\s*:\\s+(\\S.*)$').exec(x), d, r, nn; if (!t || names(t[1]) || LINK.test(z) || !(d = t[2].match(ANY)) || d.length !== 1) { bad = true; return; } r = t[2]; nn = new RegExp(NN, 'i').exec(r); var s = / to /.test(d[0]) ? one(d[0]) : nn ? later(d[0], num(nn[1])) : ''; if (!s) { bad = true; return; }
            r = r.replace(d[0], ' ').replace(new RegExp(NN, 'ig'), ' ').replace(/\([^()]*\)/g, ' ').replace(/[()]/g, ' ').replace(/(?:^|\s)(?:danach|dann|ankunft|anreise|anschlie\u00dfend|zuerst|weiter|noch|am|ab|vom|von|bis|f\u00fcr|und|wir|\u00fcbernachten|schlafen|wohnen|\u00fcbernachtung|unterkunft|hotel:|haus:)(?=\s|,|$)/gi, ' ').replace(/^[\s,;.\u2013-]+|[\s,;.\u2013-]+$/g, '').replace(/^(?:im|in der|in das|ins|in den|beim|in)\s+(?=[A-Z\u00c0-\u00de0-9])/, '').trim();
            if (!/^[A-Z\u00c0-\u00de0-9]/.test(r) || r.split(/\s+/).length > 7 || /[,:;|]|\s(?:mit|und|oder)\s/.test(r)) { bad = true; return; } out.push({ n: n, h: r, t: t[1], d: s }); });
          if (bad || out.length < 2 || !out.some(function (y) { return names(y.h); })) return; out.forEach(function (y) { L[y.n] = '- ' + y.h + (new RegExp(TB + y.t + TE, 'i').test(y.h) ? '' : ', ' + y.t) + ', ' + y.d; sure1.push(y.h); });
        })();
        if (L.filter(function (z) { return /^\s*[\u2013\u2014]\s+[A-Z\u00c0-\u00de0-9]/.test(z); }).length > 1 && L.some(function (z) { return /^\s*[\u2013\u2014]\s/.test(z) && names(z); })) for (k = 0; k < L.length; k++) L[k] = L[k].replace(/^(\s*)[\u2013\u2014]\s+(?=[A-Z\u00c0-\u00de0-9])/, '$1- ');
        var ARR = /^(\W*)([^|:\u2192>]{3,60}?)\s*(?:\u2192|->|=>|\u279c|\u27a1\ufe0f?)\s*([A-Z\u00c0-\u00de][^|:,\d]{2,40}?)\s*$/, arr = L.map(function (z) { var q = LINK.test(z) ? null : ARR.exec(z); return q && !townOf(q[2]) && !names(q[3]) ? q : null; }), arr9 = arr.filter(Boolean);
        if (arr9.length > 1 && arr9.some(function (q) { return townOf(q[3]); }) && arr9.some(function (q) { return names(q[2]); })) arr.forEach(function (q, n) { if (q) { L[n] = '- ' + q[2].replace(/\*\*/g, '') + ', ' + q[3]; sure1.push(q[2].replace(/\*\*/g, '').trim()); } });
        for (k = 0; k < L.length; k++) { if (LINK.test(L[k])) continue; if (item9(L[k]) && !names(L[k]) && !L[k].match(ANY) && /^\W*(?:etwa|rund|ca\.?|circa|ungef\u00e4hr|ab(?:\s+(?:ca\.?|etwa|rund))?|nur)\s+(?:\u20ac\s*)?\d/i.test(L[k])) L[k] = ''; else L[k] = L[k].replace(/\s\*{3,5}s?(?=\s|$)/gi, ''); }
        for (k = L.length - 1; k >= 0; k--) if (/\s\+\s+[A-Z\u00c0-\u00de]/.test(L[k]) && !LINK.test(L[k]) && !/\|/.test(L[k])) { var plus9 = L[k].split(/\s+\+\s+(?=[A-Z\u00c0-\u00de])/); if (plus9.length > 1 && plus9.every(names) && !plus9.slice(0, -1).join(' ').match(ANY)) { var rp = R[k]; L.splice.apply(L, [k, 1].concat(plus9)); R.splice.apply(R, [k, 1].concat(plus9.map(function () { return rp; }))); } }
        for (k = 0; k < L.length - 1 && !/\S/.test(L[k]); k++); if (/:\s*$/.test(L[k]) && !names(L[k]) && !item9(L[k]) && !/[#*|]/.test(L[k]) && !L[k].match(ANY) && !/^\W*(?:hotels in|Dates)/.test(L[k]) && L.slice(k + 1).filter(names).length && !L.some(function (z, n) { return n !== k && !names(z) && townIn(z); }) && (m = /(?:^|\s)in\s+([A-Z\u00c0-\u00de][^:,\d]{2,40}?)(?:\s+(?:an|aus|ab|vor|mit|so|jetzt|gerade|gern))?\s*:\s*$/.exec(L[k])) && townOf(m[1])) L[k] = 'hotels in ' + m[1] + ':';
        var hg9 = L.filter(function (z) { return /^\s*#{2,5}\s+[^\d:|]{3,40}$/.test(z); }), first9 = ''; L.some(function (z) { if (/\S/.test(z)) first9 = townIn(z.replace(/\*\*/g, '')); return /\S/.test(z); });
        if (first9 && hg9.length && L.filter(function (z) { return z.match(ANY); }).length < 2 && L.some(function (z) { return names(z) && !/^\s*#/.test(z) && /^\s*(?:[-*+\u2022]\s|\d{1,2}[.)]\s|\*\*)/.test(z); })) { var free9 = hg9.filter(function (z) { return !names(z) && !/kurz|fazit|zusammen|\u00fcberblick|vergleich|tipp|empfehlung|hinweis|gut zu wissen|n\u00e4chste|frage/i.test(z) && !townOf(z.replace(/^[\s#*]+|[\s*]+$/g, '')); }), kind9 = free9.filter(function (z) { return /^\W*(?:zentral|preiswert|g\u00fcnstig|luxus|gehoben|mittel|budget|romantisch|ruhig|modern|klassisch|traditionell|stylisch|design|boutique|familien|f\u00fcr|besonder|charmant|einfach|komfort|beste|gute|nah|direkt|unser|meine|top)/i.test(z.replace(/#/g, '')); }); if (kind9.length * 2 >= free9.length) for (k = 0; k < L.length; k++) if (free9.indexOf(L[k]) >= 0) L[k] = ''; }
        for (k = 0; k < L.length; k++) if ((m = new RegExp('(?:^|[\\s,(])(?:(?:Nacht|N\u00e4chte)\\s*:|N\u00e4chte(?=\\s+\\d[^|:]{4,20}(?:,|und|&|\\+)\\s*\\d))\\s*(' + DAYE0 + '(?:\\s*(?:,|und|&|\\+)\\s*' + DAYE0 + ')*)(?!\\s*(?:20\\d\\d\\s*)?to\\s)(?:\\s*\\((?:Abreise|Check-?out)[^()]*\\))?', 'i').exec(L[k])) && !LINK.test(L[k])) { var nd9 = m[1].match(new RegExp(DAYE0, 'g')); if (nd9 && nd9.length) L[k] = L[k].replace(m[0], ', ' + later(nd9[0], nd9.length)).replace(/,\s*,/g, ','); }
        var pairs9 = [], IN9 = new RegExp('^\\W*(?:anreise|ankunft|check-?in|von|ab)\\s*:?\\s*(' + DAYE0 + ')\\W*$', 'i'), OUT9 = new RegExp('^\\W*(?:abreise|abfahrt|check-?out|bis)\\s*:?\\s*(' + DAYE0 + ')\\W*$', 'i');
        for (k = 0; k < L.length - 1; k++) if (IN9.test(L[k]) && OUT9.test(L[k + 1])) pairs9.push(k);
        if (pairs9.length && pairs9.every(function (k) { var o = k > 1 && /^\W*(?:ort|stadt)\s*:\s*([A-Z\u00c0-\u00de][^\d:|]{2,40}?)\s*$/i.exec(L[k - 1]); if (o && /^\s*\d{1,2}[.)]\s+\S/.test(L[k - 2]) && !/,/.test(L[k - 2])) return true; return k > 0 && /^\s*\d{1,2}[.)]\s+\S/.test(L[k - 1]) && !L[k - 1].match(ANY); })) pairs9.forEach(function (k) { var o = /^\W*(?:ort|stadt)\s*:\s*([A-Z\u00c0-\u00de][^\d:|]{2,40}?)\s*$/i.exec(L[k - 1]); if (o) { L[k - 2] = L[k - 2].replace(/\s+$/, '') + ', ' + o[1]; L[k - 1] = L[k - 2]; L[k - 2] = ''; } var a = IN9.exec(L[k])[1], b = OUT9.exec(L[k + 1])[1]; if (/20\d\d/.test(a) && /20\d\d/.test(b) && /20\d\d/.exec(a)[0] === /20\d\d/.exec(b)[0]) a = a.replace(/\s*20\d\d/, ''); L[k - 1] = L[k - 1].replace(/\s+$/, '') + ', ' + a + ' to ' + b; L[k] = ''; L[k + 1] = ''; });
        var ORT9 = /^\W*(?:ort|stadt|reiseziel|ziel|wohin)\s*:\s*([A-Z\u00c0-\u00de][^\d:|(]{2,30}?)\s*$/i, ZEIT9 = new RegExp('^\\W*(?:zeitraum|termin|wann|reisezeit|datum|dates|zeit|aufenthalt)\\s*:\\s*[^\\d]{0,14}(' + RANGE + ')\\W*$', 'i'), tops9 = [];
        for (k = 0; k < L.length; k++) { L[k] = /^\W*(?:ort|stadt|reiseziel|ziel|wohin)\s*:/i.test(L[k]) ? L[k].replace(/\s+(?:an der|am|im|bei|a\. d\.)\s+[A-Z\u00c0-\u00de][a-z\u00e4\u00f6\u00fc\u00df]+\s*$/, '') : L[k]; }
        for (k = 0; k < L.length - 1; k++) { var o9 = ORT9.exec(L[k]) || ORT9.exec(L[k + 1]), z9 = ZEIT9.exec(L[k]) || ZEIT9.exec(L[k + 1]); if (o9 && z9 && !names(o9[1])) { tops9.push({ k: k, t: o9[1], r: z9[1] }); k++; } }
        if (tops9.length > 1 && !L.slice(0, tops9[0].k).some(names)) tops9.forEach(function (q, n) { var to9 = n + 1 < tops9.length ? tops9[n + 1].k : L.length; L[q.k] = 'hotels in ' + q.t + ', ' + one(q.r) + ':'; L[q.k + 1] = ''; for (var j = q.k + 2; j < to9; j++) { var h9 = /^\W*(?:(?:option|variante|hotel|unterkunft|vorschlag|alternative)\s*(?:[A-Z]|\d{1,2})?\s*:|[-*\u2022]|\d{1,2}[.)])\s*([A-Z\u00c0-\u00de0-9].*)$/i.exec(L[j]); if (h9 && !h9[1].match(ANY)) L[j] = '- ' + h9[1]; } });
        for (k = 0; k < L.length - 1; k++) if (/^\s*[\u2605\u2606\u2b50\ufe0f\s]{2,}$/.test(L[k + 1]) && /^\s*[A-Z\u00c0-\u00de0-9]/.test(L[k]) && !L[k].match(ANY) && L[k].split(/\s+/).length < 8) { L[k] = '- ' + L[k].trim(); L[k + 1] = ''; }
        for (k = 0; k < L.length; k++) if (/^\W*(?:pro|contra|kontra|vorteile?|nachteile?|plus|minus)\s*(?:\*\*)?\s*:\s*(?:\*\*)?\s*$/i.test(L[k])) { L[k] = ''; for (var j = k + 1; j < L.length && (!/\S/.test(L[j]) || (/^\s*[-*+\u2022\u2705\u274c]\s/.test(L[j]) && !/\*\*[^*]+\*\*/.test(L[j]))); j++) L[j] = ''; }
        for (k = 0; k < L.length; k++) if (!LINK.test(L[k])) L[k] = L[k].replace(new RegExp('^(\\s*(?:[-*\\u2022]\\s+)?)\\*\\*(\\d{1,2}[.)]\\s+)?([^*]{2,60})\\*\\*\\s+in\\s+([A-Z\u00c0-\u00de][^\\d,:|]{2,30}?)\\s*[,:\\u2013\\u2014-]+\\s*(?:vom\\s+)?(' + RANGE + ')\\W*$'), function (m0, a, n, h, t, r) { return a + (n || '') + h.trim() + ', ' + t + ', ' + one(r); });
        for (k = 0; k < L.length; k++) L[k] = L[k].replace(/,\s+((?:Autograph|Tribute|Luxury|Curio|Tapestry|Trademark|Ascend|Vignette|MGallery|Unbound)\s*(?:Collection|Portfolio)?)(?![A-Za-z])/g, ' $1');
        for (k = 0; k < L.length - 1; k++) { var t8 = new RegExp('^\\W*(?:termin|zeitraum|wann|dates)\\s*:?\\s*(' + RANGE + ')\\s+in\\s+([A-Z\u00c0-\u00de][^\\d,:|]{2,30}?)\\W*$', 'i').exec(L[k]), u8 = t8 && new RegExp('^\\W*(?:Dates:\\s*)?(' + RANGE + ')\\W*$').exec(L[k + 1]); if (u8 && one(u8[1]).replace(/\s*20\d\d/g, '') === one(t8[1]).replace(/\s*20\d\d/g, '')) { L[k + 1] = ''; } }
        for (k = 0; k < L.length; k++) if (names(L[k]) && !LINK.test(L[k])) L[k] = L[k].replace(/^(\s*(?:[-*\u2022]\s+)?)(?:und\s+)?f\u00fcr\s+[^,:(\d]{3,40}?\s(?:das|die|der|den|im|in der)\s+(?=(?:Hotel|Villa|Pension|Gasthof|Gasthaus|Landhaus|Schloss|Hostel|Haus)\s+[A-Z\u00c0-\u00de])/i, '$1');
        for (k = 0; k < L.length; k++) { if (names(L[k]) || LINK.test(L[k])) continue; if (/^\W*(?:mail|e-mail|nachricht|gesendet|datum|erhalten|stand)\s*(?:vom|am|:)\s/i.test(L[k]) && !(L[k].match(ANY) || []).some(function (d) { return / to /.test(d); })) L[k] = ''; else if ((m = new RegExp('^\\W*(?:betreff|betr\\.?|thema|subject)\\s*:[^|]*?(' + RANGE + ')\\W*$', 'i').exec(L[k]))) L[k] = 'Dates: ' + one(m[1]); else if (/^\W*(?:meine|unsere|mein|unser|deine|eure)\s+[^:|\d]{3,40}:\s*$/i.test(L[k]) && !townIn(L[k]) && !/[*#]/.test(L[k]) && /^\s*(?:[-*+\u2022]|\d{1,2}[.)])\s/.test(L[k + 1] || '')) L[k] = ''; }
        for (k = 0; k < L.length; k++) if (!LINK.test(L[k])) L[k] = L[k].replace(/\s*\(in\s+([A-Z\u00c0-\u00de][A-Za-z\u00c0-\u024f-]{2,}(?:\s[A-Z\u00c0-\u00de][A-Za-z\u00c0-\u024f-]+)?)\)/g, function (m0, t) { return NOTOWN.test(t) || NOUN.test(t) ? m0 : ', ' + t; }).replace(/^(\W*)ca\.?\s+(?=\d{1,2}\s*(?:leute|personen|erwachsene|people))/i, '$1');
        for (k = 0; k < L.length; k++) L[k] = L[k].replace(/^(\W*(?:etappe|station|stopp?|halt|ziel|teil)\s*\d{1,2})\s+[-\u2013\u2014]\s+(?=[A-Z\u00c0-\u00de])/i, '$1: ').replace(/^(\W*(?:etappe|station|stopp?|halt|ziel|teil)\s*\d{1,2}:\s[^()|]{2,40}?)\s*\([^()\d]{2,30}\)(?=\W*$)/i, '$1');
        var FOR9 = /^(\W*\*\*\s*)(?:f\u00fcr|ideal f\u00fcr|perfekt f\u00fcr|top f\u00fcr|gut f\u00fcr)\s[^:*]{3,40}:\s+([A-Z\u00c0-\u00de0-9][^*:]{2,50}?)\s*\*\*/i; if (L.filter(function (z) { return FOR9.test(z); }).length > 1) for (k = 0; k < L.length; k++) L[k] = L[k].replace(FOR9, '$1$2**');
        for (k = 0; k < L.length; k++) if (names(L[k])) L[k] = L[k].replace(/\s+(?:\u00fcbers|am|f\u00fcrs|f\u00fcr ein|f\u00fcr das|\u00fcber das)\s+(?:lange[sn]?\s+)?wochenende(?=\s|,|:|$)/i, '');
        for (k = 0; k < L.length; k++) if (names(L[k]) && !LINK.test(L[k])) L[k] = L[k].replace(/,\s*(?:das|die|der)\s+(?:soll|sollen|ist|hat|w\u00e4re|sieht|wirkt|klingt|liegt)\s[^,|\d]*$/, '');
        var DASH9 = /^\s*([A-Z\u00c0-\u00de0-9][^|:,\u2013\u2014*]{2,45}?)\s+[\u2013\u2014-]\s+([^|\d]{4,})$/, dash9 = L.filter(function (z) { var q = !LINK.test(z) && !z.match(ANY) && DASH9.exec(z); return q && !townOf(q[1]) && !townOf(q[2].trim()) && !names(q[2]); });
        if (dash9.length > 2 && !L.some(function (z) { return item9(z); }) && dash9.filter(function (z) { return names(DASH9.exec(z)[1]); }).length * 2 >= dash9.length) for (k = 0; k < L.length; k++) if (dash9.indexOf(L[k]) >= 0) L[k] = '- ' + L[k].trim();
        for (k = 0; k < L.length; k++) if (item9(L[k]) && (m = new RegExp('^(\\s*\\S+\\s+)[Ii]n\\s+' + TOWNW + '\\s+(?:das|die|der|den|im|in der)\\s+([A-Z\u00c0-\u00de0-9][^,.;:|\\d]{2,50}?)(,?\\s+' + RANGE + '.*)?$').exec(L[k])) && townOf(m[2])) { sure0.push(m[3]); L[k] = m[1] + m[3] + ', ' + m[2] + (m[4] ? ', ' + m[4].replace(/^[,\s]+/, '') : ''); }
        for (k = 0; k < L.length; k++) if ((m = new RegExp('^(\\s*#{1,5}\\s[^|]{2,40}?)\\s*\\|\\s*(' + RANGE + ')\\s*$').exec(L[k])) && !names(m[1])) L[k] = m[1] + ' (' + one(m[2]) + ')';
        var REM = /^(\s*)(?:[-*+\u2022]|\d{1,2}[.)])\s+(?:\*\*)?([A-Z\u00c0-\u00de0-9][^|:\u2013\u2014]{1,60}?)(?:\*\*)?(?:\s*\(([A-Z\u00c0-\u00de][^()\d:]{2,30})\))?(?:\*\*)?\s*(?:\s[-\u2013\u2014]\s+|:\s+(?=\S))(?:\*\*)?(\S.*)$/, rem = L.map(function (z) { var q = LINK.test(z) || /\|/.test(z) ? null : REM.exec(z); return q && !q[2].match(ANY) && q[2].indexOf('*') < 0 && !/(?:^|[^\d.])\d{1,2}[./]\d{1,2}(?!\d)/.test(q[4]) && !/^\W*(?:hotel|unterkunft|haus|pension|\u00fcbernachtung|schlafen|wohnen|quartier)\W*$/i.test(q[2]) && !ABOUT0.test(q[2]) && !SUM0.test(q[2]) && q[2].split(/\s+/).length < 8 ? q : null; }), rem9 = rem.filter(Boolean); if (rem9.some(function (q) { return townOf(q[2]); }) && rem9.filter(function (q) { return names(q[2]); }).length < 2) rem = rem9 = [];
        var townTop = ''; L.slice(0, Math.max(0, rem.indexOf(rem9[0]))).forEach(function (z) { townTop = townTop || townIn(z); });
        if (rem9.length > 1 && (rem9.filter(function (q) { return names(q[2]); }).length * 2 >= rem9.length || (rem9.some(function (q) { return names(q[2]); }) && (rem9.every(function (q) { return /^\s*(?:[-*+\u2022]|\d{1,2}[.)])\s+\*\*/.test(q[0]); }) || (rem9.length > 2 && L.every(function (z, n) { return !LIST.test(z) || rem[n]; }))))) && rem9.every(function (q) { return q[1].length === rem9[0][1].length; }) && !rem9.some(function (q) { return names(q[4].split(/[,;(]/)[0]) && /(?:^|\s)(?:Hotel|Hostel|Pension)\s+[A-Z\u00c0-\u00de]/.test(q[4].split(/[,;(]/)[0]); })) rem.forEach(function (q, n) {
          if (!q) return; var d = q[4].match(ANY) || [], c = q[4].split(/\s*[,;(\u2013]\s*|\s-\s/), t = q[3] && !/^(?:mein|unser|der|die|das|ein|nur|mit|ohne|f\u00fcr|top|favorit|tipp)(?:\s|$)/i.test(q[3]) && (townOf(q[3]) || (!SUM0.test(q[3]) && !ABOUT0.test(q[3]) && /^[A-Z\u00c0-\u00de][a-z\u00e0-\u024f-]+$/.test(q[3]) && !/(?:viertel|stadt|zentrum|seite|innenstadt|haus|hotel)$/i.test(q[3]) && !L.some(function (z) { return /^\s*hotels in /.test(z); }) && rem9.filter(function (y) { return y[3]; }).length * 2 > rem9.length && (!townTop || /^(?:santorin|santorini|mykonos|naxos|paros|kreta|rhodos|korfu|zakynthos|kos|mallorca|ibiza|menorca|teneriffa|gran canaria|lanzarote|fuerteventura|la palma|madeira|sizilien|sardinien|korsika|capri|ischia|elba|sylt|r\u00fcgen|usedom|f\u00f6hr|amrum|fehmarn|bali|phuket|koh samui|sansibar|mauritius|malta|zypern|azoren|s\u00fcdtirol|toskana|gardasee|bodensee|allg\u00e4u|algarve|provence|normandie|bretagne|cornwall)$/i.test(townTop)))) ? q[3] : townOf(c[0]) ? c[0] : c.length > 1 && townOf(c[c.length - 1].replace(/[).]+$/, '')) && /^das /.test(q[4]) ? '-' : ''; if (t === '-' || d.length > 1 || (d.length && !/ to /.test(d[0]))) return;
          sure1.push(q[2].split(', ')[0].trim()); L[n] = '- ' + q[2].trim() + (t && !new RegExp(TB + t + TE, 'i').test(q[2]) ? ', ' + t : '') + (d.length ? ', ' + one(d[0]) : '');
        });
        for (k = 0; k < L.length; k++) if ((m = /^\s*(?:#+\s*)?(?:[^\w\u00c0-\u024f*]*\s)?\*\*([^*]{3,40}?):?\*\*:?\s*$/.exec(L[k])) && !m[1].match(ANY) && !names(m[1]) && /^\W*(?:gehoben\S*|mittelklasse|mittleres?\s\S+|g\u00fcnstig\S*|preiswert\S*|luxus\S*|luxuri\u00f6s\S*|budget\S*|einfach\S*|komfort\S*|oberklasse|premium|preis-leistung\S*|f\u00fcr\s.*|mittel|sparf\u00fcchse|romantisch\S*|familien\S*|zentral\S*|ruhig\S*)\W*$/i.test(m[1])) L[k] = '';
        for (k = 0; k < L.length; k++) if (/^\W*(?:\*\*)?(?:termin|seminar|tagung|messe|hochzeit|trauung|feier|veranstaltung|kurs|konferenz|kongress|event|turnier|konzert|festival|workshop|training)\S*(?:\*\*)?\s*:/i.test(L[k]) && L[k].match(ANY) && L.some(function (z, n) { return n !== k && z.match(ANY) && /\u00fcbernacht|unterk|hotel|anreise|zimmer/i.test(z); })) L[k] = (q0 = /(?:(?:^|\s)in|(?:tagungsort|veranstaltungsort|ort|wo)\s*:)\s+([A-Z\u00c0-\u00de][A-Za-z\u00c0-\u024f -]{2,30}?)\W*$/i.exec(L[k])) && townOf(q0[1]) && !L.some(function (z, n) { return n !== k && !names(z) && townIn(z); }) ? 'hotels in ' + q0[1] + ':' : '';
        for (k = L.length - 1; k > 0 && !/\S/.test(L[k]); k--); if (/^\W*(?:bussi|bussl|busserl|k\u00fcsschen|kuss|gru\u00df|gr\u00fc\u00dfe|gruss|gr\u00fcsse|liebe gr\u00fc\u00dfe|liebe gr\u00fcsse|viele gr\u00fc\u00dfe|beste gr\u00fc\u00dfe|lg|vg|mfg|ciao|servus|bis dann|bis bald|tsch\u00fcss|baba|eure?|deine?)(?![a-z\u00e4\u00f6\u00fc\u00df])[^|:\d]{0,30}$/i.test(L[k]) && !names(L[k])) L[k] = '';
        for (k = 0; k < L.length; k++) { if ((m = new RegExp('^\\W*(?:(?:die\\s+)?(?:liegen\\s+|sind\\s+)?(?:[Aa]lle|[Bb]eide|[Aa]lles)(?:\\s+(?:drei|zwei|vier|f\u00fcnf|hotels|h\u00e4user))*(?:\\s+(?:liegen|sind))?)\\s+(?:direkt\\s+|mitten\\s+)?in\\s+' + TOWNW + '\\s*(?:[.!]\\s*|$)').exec(L[k])) && townOf(m[1]) && L.some(function (z, n) { return n !== k && z.indexOf(m[1]) >= 0; })) L[k] = L[k].slice(m[0].length); if (LIST.test(L[k]) && L[k].split(/\s+/).length < 8) L[k] = L[k].replace(/([A-Za-z\u00c0-\u024f]{2,})\.\s*$/, '$1'); }
        for (k = 1; k < L.length - 1; k++) if (/^\s*[A-Z\u00c0-\u00de][^:\d|]{3,60}:\s*$/.test(L[k]) && !names(L[k]) && !townIn(L[k]) && L[k].split(/\s+/).length < 9) { for (q0 = k - 1; q0 > 0 && !/\S/.test(L[q0]); q0--); for (i = k + 1; i < L.length - 1 && !/\S/.test(L[i]); i++); if (LIST.test(L[q0]) && LIST.test(L[i]) && names(L[i]) && (names(L[q0]) || sure1.some(function (w) { return L[q0].indexOf(w) >= 0; }))) L[k] = ''; }
        for (k = 0; k < L.length && !/\S/.test(L[k]); k++); if (k < L.length - 1 && !names(L[k]) && !LIST.test(L[k]) && !/[|\t]/.test(L[k]) && !townIn(L[k]) && /^\W*(?:mein|unser)?e?\s*(?:notizen|merkzettel|routenplan|reiseplan|reiseroute|reiseverlauf|fahrplan|route|rundreise|liste|hotelliste|shortlist|\u00fcbersicht|(?:\S+-)?plan|planung|urlaubsplanung|reiseplanung|\S*(?:tour|reise|trip|route|plan))(?![a-z\u00e4\u00f6\u00fc\u00df])/i.test(L[k]) && L[k].split(/\s+/).length < 9) { m = L[k].match(ANY); if (!m) { if (L.filter(function (z) { return names(z); }).length > 1) L[k] = ''; } else if (m.length === 1 && / to /.test(m[0]) && !L.some(function (z, n) { return n !== k && z.match(ANY); })) L[k] = 'Dates: ' + one(m[0]); else if (m.length === 1 && !/ to /.test(m[0]) && L.filter(function (z) { return (z.match(ANY) || []).some(function (d) { return / to /.test(d); }); }).length > 1) L[k] = ''; }
        for (k = 0; k < L.length && !/\S/.test(L[k]); k++); if (k < L.length - 1 && !names(L[k]) && (m = new RegExp('^\\W*([A-Z\u00c0-\u00de][A-Za-z\u00c0-\u024f .-]{2,30}?)\\s+(?:im\\s+)?(?:Januar|J\u00e4nner|Februar|M\u00e4rz|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember|Fr\u00fchling|Sommer|Herbst|Winter|20\\d\\d|' + EN12.join('|') + ')(?:\\s+20\\d\\d)?\\s*[:!]?\\s*$').exec(L[k])) && townOf(m[1])) L[k] = 'hotels in ' + m[1] + ':';
        for (k = 0; k < L.length; k++) if (/^\W*(?:tagungsort|veranstaltungsort|seminarort|treffpunkt|ort der \S+|location der \S+|veranstalter|referent\S*|kursleitung|leitung|thema|beginn|ende)\s*:/i.test(L[k]) && !L[k].match(ANY)) L[k] = ''; else if ((m = /^\W*(?:\u00fcbernachtung\S*|unterkunft\S*|unterk\u00fcnfte|hotel\S*|unsere hotel\S*|zimmer\S*)\s+in\s+([A-Z\u00c0-\u00de][A-Za-z\u00c0-\u024f -]{2,30}?)\s*(?:\([^()\d]*\))?\s*:\s*$/i.exec(L[k])) && townOf(m[1]) && !L[k].match(ANY)) L[k] = 'hotels in ' + m[1] + ':';
        for (k = 1; k < L.length; k++) if ((m = new RegExp('^\\W*(?:[Dd]ie\\s+)?(?:[Aa]lle|[Bb]eide|[Aa]lles)(?:\\s+(?:drei|zwei|vier|f\u00fcnf|sechs|hotels|Hotels|h\u00e4user|H\u00e4user|unterk\u00fcnfte|Unterk\u00fcnfte))*(?:\\s+(?:befinden sich|liegen|sind|stehen))?\\s+(?:direkt\\s+|mitten\\s+|zentral\\s+)?in\\s+' + TOWNW + '\\s*(?:[.!]\\s*|$)').exec(L[k])) && townOf(m[1]) && !L.some(function (z, n) { return n !== k && !names(z) && !LIST.test(z) && townIn(z); })) {
          var rg9 = L.filter(function (z) { return z.match(ANY); }), f9 = L.map(function (z, n) { return n < k && (names(z) || LIST.test(z)) && !(/:\s*$/.test(z)) ? n : -1; }).filter(function (n) { return n >= 0; })[0];
          if (rg9.length === 1 && rg9[0].match(ANY).length === 1 && / to /.test(rg9[0].match(ANY)[0]) && L.indexOf(rg9[0]) < f9 && !names(rg9[0].replace(/(?:hotels?|h\u00e4user|pension(?:en)?)(?=[\s,:.]|$)/gi, ''))) { L[L.indexOf(rg9[0])] = 'hotels in ' + m[1] + ', ' + one(rg9[0].match(ANY)[0]) + ':'; L[k] = L[k].slice(m[0].length); } else if (!rg9.length && f9 > 0) { L[f9 - 1] = 'hotels in ' + m[1] + ':'; L[k] = L[k].slice(m[0].length); }
        }
        (function () {
          var B9 = new RegExp('^\\W*(?:(?:Nacht|N\u00e4chte|\u00dcbernachtung|Zeitraum|Aufenthalt|Termin|Datum|Reisezeit|Dates|Anreise)\\s*:?\\s*)?(?:vom\\s+|von\\s+)?(' + RANGE + ')\\W*(?:\\(?\\s*(?:\\d|eine|zwei|drei|vier|f\u00fcnf)\\s+(?:N\u00e4chte|Nacht)\\W*)?$'), A9 = /^\W*(?:(?:Etappe|Stopp?|Station|Halt|Tag|Nacht|Quartier|Hotel)\s*\d+\s*[:.)\u2013-]\s*)?([A-Z\u00c0-\u00de0-9][^:|]{2,70}?)\s*$/, two = [], c = 0; L.forEach(function (z) { if (z.match(ANY)) c++; });
          for (var n = 1; n < L.length; n++) { var b = B9.exec(L[n]); if (!b) continue; for (var y = n - 1; y > 0 && !/\S/.test(L[y]); y--); var a = A9.exec(L[y].replace(/\*\*/g, '')); if (!a || L[y].match(ANY) || LINK.test(L[y])) return; var i = /^(.{3,50}?)\s*(?:,|\s(?:in|bei)|\s[-\u2013])\s+([A-Z\u00c0-\u00de][A-Za-z\u00c0-\u024f .-]{2,30})$/.exec(a[1]); if (!i || townOf(i[1])) return; two.push({ a: y, b: n, h: i[1], t: i[2], d: one(b[1]) }); }
          if (two.length < 2 || two.length !== c || !two.some(function (x) { return names(x.h); })) return;
          two.forEach(function (x, n) { L[x.a] = '- ' + x.h + ', ' + x.t + ', ' + x.d; L[x.b] = ''; sure1.push(x.h); for (var y = x.b + 1; y < (n + 1 < two.length ? two[n + 1].a : L.length); y++) if (!names(L[y]) || /[.!?]\s*$/.test(L[y])) L[y] = ''; });
        })();
        for (k = 0; k < L.length - 1; k++) if (/:\s*$/.test(L[k]) && !LIST.test(L[k]) && !L[k].match(ANY) && !/^\W*hotels in/.test(L[k]) && !L.some(function (z) { return /^\s*hotels in /.test(z); }) && (m = new RegExp('(?:[Hh]otels?|[Hh]\u00e4usern?|[Uu]nterk\u00fcnften?|[Aa]dressen|[Oo]ptionen|[Vv]orschl\u00e4gen?|[Ee]mpfehlungen|[Aa]uswahl|[Ll]odges|[Rr]esorts|[Tt]ipps|[Mm]\u00f6glichkeiten)\\s+(?:in|f\u00fcr)\\s+' + TOWNW + '(?=\\s*[,:(]|\\s+[a-z\u00e4\u00f6\u00fc\u00df])').exec(L[k].replace(/\*\*/g, ''))) && !NOUN.test(m[1]) && !NOTOWN.test(m[1])) { for (i = k + 1; i < L.length - 1 && !/\S/.test(L[i]); i++); if (LIST.test(L[i])) L[k] = 'hotels in ' + m[1] + ':'; }
        for (k = 0; k < L.length - 1; k++) if (/^\W*(?:\u00fcbernachtung\S*|unterk\S*|hotel(?:s|vorschl\S*|empfehl\S*|liste|kontingent\S*)?|zimmer(?:kontingent\S*)?|unsere hotel\S*)(?![a-z\u00e4\u00f6\u00fc\u00df])[^|]*:\s*$/i.test(L[k]) && (m = L[k].match(ANY)) && m.length === 1 && / to /.test(m[0])) { for (i = k + 1; i < L.length - 1 && !/\S/.test(L[i]); i++); if (!/^\s*(?:[-*+\u2022\u2013\u2014]|\d{1,2}[.)])\s/.test(L[i])) continue; q0 = (/(?:^|\s)in\s+([A-Z\u00c0-\u00de][A-Za-z\u00c0-\u024f -]{2,30}?)\s*[(,:]/.exec(L[k]) || [])[1] || ''; if (!townOf(q0)) q0 = townIn(L[k]); for (i = 0; i < k; i++) if (!q0 && (q0 = townIn(L[i]) || '')) break; if (!q0) for (i = 0; i < k && !q0; i++) { var w5 = L[i].replace(/[.,:;]+\s*$/, '').split(/\s+/).pop(); if (w5 && townOf(w5)) q0 = w5; } for (i = 0; i < k; i++) L[i] = ''; L[k] = (q0 ? 'hotels in ' + q0 + ', ' : 'Dates: ') + one(m[0]) + (q0 ? ':' : ''); break; }
        for (k = 0; k < L.length; k++) if (!LINK.test(L[k]) && !LIST.test(L[k]) && !/[|\t]/.test(L[k]) && (m = /^([^:]{5,110}):\s+((?:(?:das|die|der|den|dem)\s+)?[A-Z\u00c0-\u00de0-9].{8,160})$/.exec(L[k].replace(/\*\*/g, ''))) && !names(m[1]) && names(m[2]) && !m[2].match(ANY) && (m[1].match(ANY) || []).length < 2 && (q0 = townIn(m[1])) && L.filter(names).length === 1 && !L.some(function (z, n) { return n !== k && z.match(ANY); }) && !/^\W*\d/.test(m[1]) && !/[.!?]\s[\s\S]*(?:hotel|hostel|pension|gasthof)/i.test(m[2])) {
          var w8 = /(\d{1,2}|zwei|drei|vier|f\u00fcnf)\s+(?:erwachsene|personen|leute|people)(?![a-z\u00e4\u00f6\u00fc\u00df])/i.exec(m[1]), l8 = m[2].split(/\s*(?:[\ud83c-\ud83e][\udc00-\udfff]|[\u2600-\u27bf]|[.!?](?:\s|$))/)[0].split(/\s*,\s*(?:und\s+|oder\s+|sowie\s+)?|\s+(?:und|oder|sowie)\s+/).map(function (z) { return z.replace(/^(?:dem|der|den|das|die|vom|im|am|zum)\s+(?=[A-Z\u00c0-\u00de0-9])/, '').trim(); }).filter(Boolean);
          if (l8.length > 1 && l8.every(function (z) { return /^[A-Z\u00c0-\u00de0-9]/.test(z) && z.split(/\s+/).length < 7 && !townOf(z) && !/\d\s?(?:\u20ac|euro|eur)/i.test(z); })) { var d5 = m[1].match(ANY); L[k] = 'hotels in ' + q0 + (d5 ? ', ' + one(d5[0]) : '') + (w8 ? ', ' + num(w8[1].toLowerCase()) + ' people' : '') + ':\n' + l8.map(function (z) { sure1.push(z); return '- ' + z; }).join('\n'); }
        }
        var BED = /^\s*(?:\d{1,2}[.)]\s*)?(?:\ud83c\udfe8|\ud83c\udfe9|\ud83d\udecf\ufe0f?|\ud83d\udecc|\ud83c\udfe1|\ud83c\udfe0|\ud83c\udff0|\ud83c\udfdb\ufe0f?)\s*(?:\*\*)?([A-Z\u00c0-\u00de0-9][^|:\u2013\u2014*]{1,60}?)(?:\*\*)?\s*$/, beds = L.map(function (z) { var q = BED.exec(z); return q && !q[1].match(ANY) && !ABOUT0.test(q[1]) && !SUM0.test(q[1]) && !townOf(q[1]) && !/^(?:hotels?|unterk\u00fcnfte|unterkunft)\W*$/i.test(q[1]) ? q[1].trim() : ''; });
        if (beds.filter(Boolean).length > 1 && beds.some(function (z) { return z && names(z); }) && L.filter(function (z) { return z.match(ANY); }).length < 2) beds.forEach(function (z, n) { if (z) { L[n] = '- ' + z; sure1.push(z.split(', ')[0]); for (var y = n + 1; y < L.length && !beds[y]; y++) if (/^\s*(?:[\ud83c-\ud83e][\udc00-\udfff]|[\u2600-\u27bf\u2b50])/.test(L[y]) && !L[y].match(ANY) && !names(L[y].replace(/zimmer|haus/gi, ''))) L[y] = ''; else if (/^\s*[A-Z\u00c0-\u00de][^:|]{10,140}[.!]\s*$/.test(L[y]) && !L[y].match(ANY) && !names(L[y])) L[y] = ''; } });
        var LEAD = /^\s*\*\*([^*|:]{3,60})\*\*\s+(?:\([^)]*\)\s+)?(?:ist|sind|war|w\u00e4re|liegt|bietet|eignet|passt|punktet|\u00fcberzeugt|hat|gilt|steht|kostet|lohnt|gef\u00e4llt|besticht|verbindet|setzt|kommt|gl\u00e4nzt|befindet|macht|wirkt|empfiehlt|bekommst?|richtet|hei\u00dft|geh\u00f6rt|z\u00e4hlt|sitzt|bleibt|verf\u00fcgt|wird|kannst?|solltest)(?![a-z\u00e4\u00f6\u00fc\u00df])/, lead = L.map(function (z) { var q = LEAD.exec(z); return q && !q[1].match(ANY) && !townOf(q[1]) && !ABOUT0.test(q[1]) && !SUM0.test(q[1]) ? q[1].trim() : ''; });
        if (lead.filter(Boolean).length > 1 && lead.some(function (z) { return z && names(z); }) && !L.some(function (z, n) { return lead[n] && z.match(ANY); })) { lead.forEach(function (z, n) { if (z) { L[n] = '- ' + z; sure1.push(z.split(', ')[0]); } }); for (k = lead.lastIndexOf(lead.filter(Boolean).pop()) + 1; k < L.length; k++) if (/^\s*[A-Z\u00c0-\u00de].*[.?!]\s*$/.test(L[k]) && !L[k].match(ANY) && !LIST.test(L[k]) && L[k].split(/\s+/).length > 5) L[k] = ''; }
        for (k = 0; k < L.length && !/\S/.test(L[k]); k++); if (k < L.length - 2 && !/^\s*#|^\W*hotels\s|\d/i.test(L[k]) && !names(L[k]) && !LIST.test(L[k]) && !/[|\t]/.test(L[k]) && !L[k].match(ANY) && L[k].split(/\s+/).length > 3 && (m = /(?:^|\s)(?:wegen|f\u00fcr|in|nach)\s+([A-Za-z\u00c0-\u024f -]{3,30}?)[^A-Za-z\u00c0-\u024f]*$/.exec(L[k])) && townOf(m[1]) && L.slice(k + 1).filter(names).length > 1) L[k] = 'hotels in ' + m[1] + ':';
        for (k = 0; k < L.length; k++) if ((m = /^\W*([A-Z\u00c0-\u00de][^:\d]{2,30}):\s*\d[\d.]*\s+(?:unterk\u00fcnfte|hotels|treffer|ergebnisse|h\u00e4user)/i.exec(L[k])) && !L[k].match(ANY)) L[k] = 'hotels in ' + m[1] + ':';
        for (k = 1; k < L.length; k++) if (L[k].split(/\s+/).length < 8 && /^\s*(?:und|oder|sowie)\s+(?:(?:das|die|der|den)\s+)?[A-Z\u00c0-\u00de0-9]/.test(L[k]) && !/[?:]/.test(L[k])) L[k] = L[k].replace(/^\s*(?:und|oder|sowie)\s+(?:(?:das|die|der|den)\s+(?=[A-Z\u00c0-\u00de0-9]\S*\s\S))?/, '');
        var TAIL = /^(\s*(?:[-*+\u2022]\s+|\d{1,2}[.)]\s+)?(?:\*\*)?[^|:]{3,50}?(?:\*\*)?)\s+[-\u2013\u2014]\s+([A-Z\u00c0-\u00de][^\s\d,|:]*(?:\s[A-Z\u00c0-\u00dea-z][^\s\d,|:]*){0,3})\s*$/, tails = L.map(function (z) { var q = !z.match(ANY) && !LINK.test(z) && TAIL.exec(z); return q && !townOf(q[1].replace(/^\W+|\W+$/g, '')) ? q : null; }), tail9 = tails.filter(Boolean);
        if (tail9.length > 1 && tail9.filter(function (q) { return townOf(q[2]); }).length * 2 >= tail9.length) tails.forEach(function (q, n) { if (q) L[n] = q[1].replace(/\*\*/g, '') + ', ' + q[2]; });
        var INTOWN = /^(\s*(?:[-*+\u2022]\s+|\d{1,2}[.)]\s+)(?:\*\*)?[^|:,(]{3,50}?(?:\*\*)?)\s+in\s+([A-Z\u00c0-\u00de][^\s\d,|:(]*(?:\s(?:am|an der|auf dem|auf|im|im|[A-Z\u00c0-\u00de][^\s\d,|:(]*)(?:\s[A-Z\u00c0-\u00de][^\s\d,|:(]*)?)?)(?=\s*(?:$|[,(:]|\s[-\u2013\u2014]\s))/, ins9 = L.map(function (z) { return INTOWN.exec(z); }), inn9 = ins9.filter(Boolean);
        if (inn9.length > 1 && inn9.some(function (q) { return townOf(q[2]); })) ins9.forEach(function (q, n) { if (q && !NOTOWN.test(q[2]) && !NOUN.test(q[2])) L[n] = q[1].replace(/\*\*/g, '') + ', ' + q[2] + L[n].slice(q[0].length); });
        var STOPP = new RegExp('^\\W*(?:\\d{1,2}[.)]\\s*)?(?:(?:Stopp?|Station|Etappe|Halt|Ziel|Ort|Day|Tag)\\s*(?:\\d{1,2})?\\s*[:.\\u2013-]?\\s*)?([A-Z\u00c0-\u00de][^\\d:,|]{1,30}?)\\s*[:,\\u2013-]+\\s*(?:(?:Ankunft|Anreise|ab|am|ab dem|Check-in)\\s*:?\\s*)*(' + DAYE0 + ')\\s*[,;(]*\\s*(?:f\u00fcr\\s+)?(\\d{1,2}|eine|zwei|drei|vier|f\u00fcnf|sechs|sieben)\\s+(?:n\u00e4chte|nacht|nights?|\u00fcbernachtung(?:en)?)\\)?\\s*[,:\\u2013-]*\\s*(?:im|in der|in dem|ins|in den|in|bei|beim)?\\s*(\\S[^|\\d]{2,60}?)\\W*$', 'i');
        for (k = 0; k < L.length; k++) if ((m = STOPP.exec(L[k])) && !names(m[1]) && !new RegExp(RANGE).test(L[k])) L[k] = m[4] + (new RegExp(TB + m[1] + TE, 'i').test(m[4]) ? '' : ', ' + m[1]) + ', ' + later(m[2], num(m[3]));
        var TRN = new RegExp('^\\W*([A-Z\u00c0-\u00de][^\\d:,|(]{1,30}?)\\s*[,(-]?\\s*(' + RANGE + ')\\)?\\s*[:,\\u2013\\u2014-]+\\s*(?:(?:wir\\s+(?:nehmen|schlafen|wohnen|\u00fcbernachten|bleiben|haben)|schlafen|\u00fcbernachten|wohnen|gebucht|geplant)\\s+(?:wir\\s+)?)?(?:(?:im|in der|das|die|den|ins)\\s+(?=[A-Z\u00c0-\u00de]))?(\\S[^|:\\d]{2,60}?)[\\s.]*$'), trn = L.map(function (z) { var q = LINK.test(z) ? null : TRN.exec(z); return q && !names(q[1]) && !NOTOWN.test(q[1]) && !townOf(q[3]) && q[3].split(/\s*,\s*|\s+(?:und|oder|&)\s+(?=(?:Hotel|Hostel|Pension)\s)/).filter(names).length < 2 ? q : null; }), trn9 = trn.filter(Boolean);
        if (trn9.length > 1 && trn9.filter(function (q) { return townOf(q[1]); }).length * 2 >= trn9.length) trn.forEach(function (q, n) { if (q) L[n] = q[3] + (new RegExp(TB + q[1].trim() + TE, 'i').test(q[3]) ? '' : ', ' + q[1].trim()) + ', ' + one(q[2]); });
        for (k = 0; k < L.length; k++) if (!L[k].match(ANY) && !item9(L[k]) && !/\t|\|/.test(L[k])) { var tw9 = []; L[k].replace(/\*\*/g, '').replace(new RegExp('(?:^|\\s)(?:in|nach)\\s+([A-Z\u00c0-\u00de][A-Za-z\u00c0-\u024f-]+(?:\\s[A-Z\u00c0-\u00de][A-Za-z\u00c0-\u024f-]+)?)\\s*,?\\s*(?:im|ins|in der|in die|in das|das|die|beim)\\s+(' + ANYNAME + ')', 'g'), function (m0, t, h) { if (!NOUN.test(t) && !NOUN.test(h) && !NOTOWN.test(t) && !townOf(h)) tw9.push(h.trim() + ', ' + t); return m0; }); if (tw9.length > 1 && !L.some(function (z, n) { return n !== k && (names(z) || z.match(ANY)); })) L[k] = tw9.map(function (z) { return '- ' + z; }).join('\n'); }
        for (k = 0; k < L.length && !/\S/.test(L[k]); k++); if (k < L.length - 1 && !names(L[k]) && !L[k].match(ANY) && !/[:|\t]\s*\S/.test(L[k]) && !townIn(L[k]) && /^\W*(?:to-?do\S*|to do|\S*(?:planung|urlaub|reise|trip|tour|ausflug|fahrt|route|wochenende|woche|liste|ideen|kurztrip|roadtrip))(?![a-z\u00e4\u00f6\u00fc\u00df])/i.test(L[k]) && L[k].split(/\s+/).length < 8 && !/\d\s*(?:erw|person|people|g\u00e4ste|kind)/i.test(L[k])) L[k] = '';
        if (k < L.length - 1 && !intro9 && !names(L[k]) && !LIST.test(L[k]) && (m = /^(?:[^A-Za-z\u00c0-\u024f]*)(?:F\u00fcr|In|Rund um)\s+(?:\*\*)?([A-Z\u00c0-\u00de][A-Za-z\u00c0-\u024f-]+(?:\s[A-Z\u00c0-\u00de][A-Za-z\u00c0-\u024f-]+)?)(?:\*\*)?(?:\s+(?:w\u00fcrde|habe|hab|gibt|sind|hier|kann|empfehle|passen|bieten|lohnen|eignen|kommen|m\u00f6chte|schlage)\s|\s*,\s|\s*:)/.exec(L[k])) && !NOTOWN.test(m[1]) && !NOUN.test(m[1]) && !/(?:reise|urlaub|trip|aufenthalt|tage|tour|budget|familien|paare|preis|geld|wahl)$/i.test(m[1]) && (d0 = L[k].match(ANY) || []).length < 2) L[k] = 'hotels in ' + m[1] + (d0.length ? ', ' + one(d0[0]) : '') + ':';
        if (intro9 && L.filter(function (z) { return /^\s*#+\s/.test(z); }).length > 1) for (q0 = k + 1; q0 < L.length; q0++) if (/^\s*#+\s/.test(L[q0]) && !L[q0].match(ANY) && !names(L[q0]) && !/\d/.test(L[q0])) { for (var u9 = q0 + 1; u9 < L.length && !/\S/.test(L[u9]); u9++); var part = L[q0].replace(/^[^A-Za-z\u00c0-\u024f]+|[^A-Za-z\u00c0-\u024f]+$/g, ''); if (u9 < L.length && LIST.test(L[u9]) && /^\s*(?:[-*+\u2022]|\d{1,2}[.)])\s+\*\*/.test(L[u9]) && (names(L[u9]) || !townOf(part))) L[q0] = ''; }
        STORY0 = false; (function () {
          if (L.filter(function (z) { return /^\s*\*\*[^*]{3,60}\*\*/.test(z); }).length > 1) return;
          if (L.some(function (z) { return LINK.test(z) || LIST.test(z) || item9(z) || /^\s*[#|]|\t|\s\|\s|^\s*(?:[\ud83c-\ud83e][\udc00-\udfff]|[\u2600-\u27bf])/.test(z); })) return;
          for (k = 0; k < L.length; k++) L[k] = L[k].replace(new RegExp('((?:' + EN12.join('|') + ')(?: 20\\d\\d)?)\\.(?=\\s+[a-z\u00e4\u00f6\u00fc\u00df])', 'g'), '$1');
          var dated = L.filter(function (z) { return z.match(ANY); }), txt = L.map(function (z) { return z.replace(/\*\*/g, ''); }).join(' \u00b6 '); if (!dated.length || dated.some(function (z) { return z.split(/\s+/).length < 9 || (dated.length > 1 && !/(?:^|\s)(?:wir|ich|ihr|euch|dann|danach|anschlie\u00dfend|zuerst|zun\u00e4chst|erst|noch|schluss|abschluss|geht|gehen|fahren|fahre|reisen|bleiben|bleibe|\u00fcbernachten|\u00fcbernachte|schlafen|schlafe|wohnen|sind|m\u00f6chten|wollen|weiter|starten|landen|im|ins|in der)(?=\s|[,.])/i.test(z)); }) || !/(?:^|\s)(?:wir|ich|ihr|euch|dann|danach|anschlie\u00dfend|zuerst|geht|fahren|fahre|bleiben|bleibe|\u00fcbernachten|schlafen|w\u00fcrdet)\s/i.test(txt)) return;
          var re = new RegExp('(' + RANGE + ')|(?:(bis)\\s+(?:zum\\s+|einschlie\u00dflich\\s+|zu\\s+|\\S+tag,?\\s+(?:den\\s+|dem\\s+)?)?)?(' + DAYE0 + ')|(?:^|[^\\w\u00e4\u00f6\u00fc\u00df])(\\d{1,2}|eine|zwei|drei|vier|f\u00fcnf|sechs|sieben)\\s+(?:weitere\\s+)?(?:n\u00e4chte|nacht|\u00fcbernachtung(?:en)?|nights?)(?![a-z\u00e4\u00f6\u00fc\u00df])', 'gi'), q, E = '', from = null, loose = null, S = [], bad = false;
          var key = function (d, y) { var p = /(\d{1,2}) ([A-Z][a-z]+)(?: (20\d\d))?/.exec(d); return (EN12.indexOf(p[2]) + 1) * 100 + +p[1]; }, open = function (d) { return one(d); }, add = function (d, at, end) { d = d.replace(/^(\d{1,2}) to (\d{1,2}) ([A-Z][a-z]+)/, '$1 $3 to $2 $3'); var p = d.split(' to '); S.push({ d: one(d), at: at, end: end, i: key(p[0]), o: key(p[1]) }); E = p[1]; }, prev = null;
          while ((q = re.exec(txt)) && !bad) {
            var end = q.index + q[0].length;
            if (q[1] && S.length && !from && (function (z) { var p = z.replace(/^(\d{1,2}) to (\d{1,2}) ([A-Z][a-z]+)/, '$1 $3 to $2 $3').split(' to '); return key(p[0]) === S[S.length - 1].i && key(p[1]) === S[S.length - 1].o; })(q[1])) { S[S.length - 1].end = end; prev = 'r'; continue; }
            if (q[3] && !q[2] && !from && E && key(E) === key(q[3]) && (/(?:abreise|abfahrt|abflug|heim|heimreise|r\u00fcckreise|zur\u00fcck|r\u00fcckflug|check-?out)[^.!?\d]{0,20}$/i.test(txt.slice(0, q.index)) || /^(?: 20\d\d)?[^.!?\d]{0,20}?\s(?:heim|zur\u00fcck|nach hause|abreis|wieder ab)/i.test(txt.slice(end)))) { S[S.length - 1].end = end; prev = 'd'; continue; }
            if (q[1]) { if (from) { if (key(later(from.d, 1).split(' to ')[1]) === key(one(q[1]).split(' to ')[0] + (/ [A-Z]/.test(one(q[1]).split(' to ')[0]) ? '' : ' ' + /[A-Z][a-z]+/.exec(q[1].split(' to ')[1])[0]))) add(later(from.d, 1), from.at, from.end); else bad = true; from = null; } add(q[1], q.index, end); prev = 'r'; }
            else if (q[3]) { if (q[2]) { if (!from && E && key(E) === key(q[3])) { prev = 'd'; continue; } if (from) add(from.d + ' to ' + q[3], from.at, end); else if (E) add(E + ' to ' + q[3], q.index, end); else bad = true; from = null; } else if (from) { if (/(?:abreise|abfahrt|heim|zur\u00fcck|weiter|checkout|check-out)[^.]{0,40}$/i.test(txt.slice(from.end, q.index)) || /^(?: 20\d\d)?[^.!?]{0,20}?\s(?:heim|zur\u00fcck|nach hause|abreisen|ab(?=\W))/i.test(txt.slice(end))) { add(from.d + ' to ' + q[3], from.at, end); from = null; } else bad = true; } else if (loose) { add(later(q[3], loose), q.index, end); loose = null; } else if (!E || key(q[3]) !== key(E)) from = { d: q[3], at: q.index, end: end }; else from = { d: q[3], at: q.index, end: end }; prev = 'd'; }
            else { var n = num(q[4]); if (new RegExp('^\\s*[(,]?\\s*(?:vom\\s+|von\\s+)?' + RANGE).test(txt.slice(end))) continue; if (from) { var mid9 = txt.slice(from.end, q.index); if (/(?:^|[\s,])(?:dann|danach|anschlie(?:\u00df|ss)end|hinterher|zum schluss|zum abschluss|zuletzt)(?=\s|$)/i.test(mid9) && /\s(?:im|in der|ins|in den|beim)\s+[A-Z\u00c0-\u00de0-9]/.test(mid9)) { if (!/\s(?:einmal|f\u00fcr eine nacht)\s/i.test(mid9)) { bad = true; continue; } var cut9 = mid9.search(/(?:^|[\s,])(?:dann|danach|anschlie(?:\u00df|ss)end|hinterher|zum schluss|zum abschluss|zuletzt)(?=\s|$)/i); add(later(from.d, 1), from.at, from.end + cut9); add(later(E, n), q.index, end); from = null; } else { add(later(from.d, n), from.at, end); from = null; } } else if (prev === 'r' && S.length && q.index - S[S.length - 1].end < 14) ; else if (E) add(later(E, n), q.index, end); else loose = n; prev = 'c'; }
          }
          if (S.length + (from ? 1 : 0) > 1) STORY0 = true; if (bad || from || loose || S.length < 2 || S.some(function (s, n) { return s.o === s.i || (n && s.i < S[n - 1].o && !(S[n - 1].o > 1200 && s.i < 200)); })) return;
          var C = [], rn = new RegExp('(^|[\\s(])(?:(im|ins|in der|in die|in das|beim|das|die|den|dem|vom|zum|unser|Im|Ins|In der|Das|Die)\\s+(' + ANYNAME + '(?:\\s\\d{3,4}(?=\\W)(?! to))?)|(' + HOUSE9 + '|(?:' + CAP + '\\s+){1,3}(?:Hof|Hotel|Inn|Resort|Lodge|Palace|House)(?![a-z\u00e4\u00f6\u00fc\u00df])))', 'g');
          while ((q = rn.exec(txt))) {
            var h = (q[3] || q[4]).replace(/\s+(?:und|&)$/, '').replace(new RegExp('^' + DAYE0 + '\\s+(?:im|in der|ins|in das|in die|in dem|beim)\\s+'), '').replace(new RegExp('\\s+' + DAYE0 + '.*$'), '').trim(), at = q.index + q[0].length; if ((t = /^\s(?:and|&|und)\s(?:Spa|Suites|Resort|Apartments)(?![A-Za-z\u00e4\u00f6\u00fc])/.exec(txt.slice(at)))) { h += t[0]; at += t[0].length; } if (NOUN.test(h) || townOf(h) || new RegExp('^(?:\\d{1,2} )?(?:' + EN12.join('|') + ')').test(h)) continue;
            var t = new RegExp('^\\s*,?\\s*(?:(?:direkt|mitten|auch|ebenfalls)\\s+)?(?:in|nach|bei)\\s+' + TOWNW).exec(txt.slice(at)) || (function (z) { return z && !NOUN.test(z[1]) && (townOf(z[1]) || /^\s*[.,)]/.test(txt.slice(at + z[0].length))) && !names(z[1]) ? z : null; })(new RegExp('^\\s*[,(]\\s*' + TOWNW).exec(txt.slice(at))), s0 = Math.max(txt.lastIndexOf('. ', q.index), txt.lastIndexOf('\u00b6', q.index)), s1 = txt.slice(at).search(/[.!?](?:\s|$)|\u00b6/); s1 = s1 < 0 ? txt.length : at + s1;
            var sc = (names(h) ? 3 : 0) + (/^(?:im|ins|in|beim)/i.test(q[2] || '') ? 1 : 0) + (t && !NOUN.test(t[1]) && !NOTOWN.test(t[1]) ? 2 : 0) + (/^\s+(?:schlafen|\u00fcbernachten|wohnen|unterkommen|absteigen|bleiben|einchecken)/.test(txt.slice(at)) ? 2 : 0) + (/^(?:das|die|den|dem)$/i.test(q[2] || '') && /\s/.test(h) ? 1 : 0) + (/^[^.!?,]{0,20}\s(?:ausgesucht|rausgesucht|gebucht|reserviert|gew\u00e4hlt|gefunden|genommen)/.test(txt.slice(at)) ? 1 : 0) + (S.some(function (s) { return s.end > s0 && s.at < s1; }) ? 1 : 0);
            if (!C.some(function (c) { return c.h === h; })) C.push({ h: h, at: q.index, end: at, sc: sc, t: t && !NOUN.test(t[1]) && !NOTOWN.test(t[1]) ? t[1] : '' });
          }
          C.forEach(function (c) { if (c.t && !townOf(c.t) && townOf(c.t.split(' ')[0])) c.t = c.t.split(' ')[0]; });
          var groups = function (min) { var P = C.filter(function (c) { return c.sc > min; }), g = -1; P.forEach(function (c, n) { if (!n || !/^\s*,?\s*(?:oder|und|bzw\.?|sowie|\/|,)?\s*(?:auch\s+|vielleicht\s+)?$/.test(txt.slice(P[n - 1].end, c.at + 1))) g++; c.g = g; }); P.n = g + 1; return P; };
          var P = groups(1); if (P.n > S.length) P = groups(2); if (P.n > S.length) P = groups(3); if (P.n !== S.length) return;
          var sent = function (at) { return Math.max(txt.slice(0, at).search(/[.!?\u00b6]\s[^.!?\u00b6]*$/), 0); };
          if (P.some(function (c) { var mine = S.filter(function (s) { return sent(s.at + 1) === sent(c.at + 1); }); return mine.length && mine.indexOf(S[c.g]) < 0; })) return;
          P.forEach(function (c, n) { if (c.t) return; if (n && P[n - 1].g === c.g && P[n - 1].t) { c.t = P[n - 1].t; return; } var pre = txt.slice(n ? P[n - 1].end : 0, c.at), all = pre.match(new RegExp('(?:[Ii]n|[Nn]ach|[Ff]\u00fcr|[Nn]och|[Nn]\u00e4chte|[Nn]acht|[Ss]chluss|[Dd]ann|[Dd]anach)\\s+' + TOWNW, 'g')) || []; all = all.map(function (z) { return z.replace(/^\S+\s+/, ''); }).filter(function (z) { return !NOUN.test(z) && !NOTOWN.test(z) && !/(?:hotel|hostel|pension|haus|hof|resort)(?![a-z\u00e4\u00f6\u00fc\u00df])/i.test(z); }); if (all.length) c.t = all[all.length - 1]; else if ((q = new RegExp('(?:^|[.!?\u00b6])\\s*(?:Dann|Danach|Zuletzt|Anschlie\u00dfend|Zuerst|Erst)?\\s*' + TOWNW + '\\s*[,:(]').exec(pre)) && !NOUN.test(q[1]) && !NOTOWN.test(q[1])) c.t = q[1]; });
          var its = P.map(function (c) { return c.t; }).filter(function (t, n, all) { return t && all.indexOf(t) === n; }); if (its.length === 1) P.forEach(function (c, n) { if (!c.t && n && P[n - 1].t && !/\s[A-Z\u00c0-\u00de][a-z\u00e0-\u024f]{3,}/.test(txt.slice(P[n - 1].end, c.at).replace(ANY, ' ').replace(/[.!?\u00b6]\s*\S+/g, ' '))) c.t = P[n - 1].t; });
          var who = txt.match(/(?:\d{1,2}|zwei|drei|vier|f\u00fcnf)\s*(?:people|erwachsene[rn]?|personen|kind(?:er)?)(?![a-z\u00e4\u00f6\u00fc\u00df])/gi) || []; for (k = 0; k < L.length; k++) L[k] = '';
          L[0] = [who.join(', ')].concat(P.map(function (c, n) { return c.h + (c.t && !new RegExp(TB + c.t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + TE, 'i').test(c.h) ? ', ' + c.t : '') + ', ' + S[c.g].d; })).filter(Boolean).join('\n'); STORY0 = 'done';
        })();
        if (/\n/.test(L[0] || '')) { var L3 = L[0].split('\n'); L.length = 0; var r3 = R[0]; R.length = 0; L3.forEach(function (z) { L.push(z); R.push(z); }); }
        var CHROME = /^\W*(?:meine (?:reisen|buchungen|unterk\u00fcnfte)|bevorstehend|(?:ihre|deine|eure|unsere) (?:(?:erste|zweite|dritte|vierte|n\u00e4chste|weitere) )?(?:buchung(?:en)?|reservierung(?:en)?|anfrage|reise|best\u00e4tigung|bestellung)(?:\W|$)|best\u00e4tigt(?:\W|$)|buchung(?:en)? (?:ansehen|anzeigen|verwalten|\u00e4ndern|stornieren|best\u00e4tigt)|details|karte anzeigen|unterkunft kontaktieren|(?:von|an|betreff|wg|aw|fwd|re|cc|gesendet|absender|empf\u00e4nger)\s*:|(?:kostenlos|kostenfrei|gratis) (?:stornierbar|stornierung|storno)|storno|nicht erstattungsf\u00e4hig|(?:buchungs|best\u00e4tigungs|reservierungs|auftrags|kunden|rechnungs)(?:nummer|nr|code)|pin(?:-?code)?\W|zahlung|zahlbar|bezahlt|fertig)/i,
          LIMIT = /(?:vorgemerkt|stornier|storno|frist|sp\u00e4testens|g\u00fcltig|r\u00fcckmeldung|zahlbar|f\u00e4llig|option(?:en)? (?:l\u00e4uft|laufen|sind|gilt)|buchbar bis|bescheid)/i, FAV = /^\W*(?:(?:mein|unser)e?\s+)?(?:(?:pers\u00f6nliche[rs]?|absolute[rs]?|klare[rs]?|heimliche[rs]?)\s+)?(?:favorit|tipp|empfehlung|fazit|top-?tipp|geheimtipp|gewinner|preis-?tipp)\S*\W*[:\u2013-]/i;
        var word1 = function (t) { return (t.match(/[A-Z\u00c4\u00d6\u00dc][\w\u00e4\u00f6\u00fc\u00df\u2019'-]{3,}/g) || []).filter(function (w) { return !/hotel|hostel|pension|gasthof|favorit|tipp|empfehlung|fazit|mein|unser/i.test(w); }); };
        for (k = 0; k < L.length; k++) {
          if (!/\S/.test(L[k]) || LINK.test(L[k]) || /\|/.test(L[k])) continue;
          L[k] = L[k].replace(/^\s*(?:>\s*)+/, '').replace(/(^|[\s:(])\*([^*\s][^*]*)\*(?=[\s,.:)]|$)/g, '$1$2'); var said1 = /(?:Hotel|Hostel|Pension|Gasthof)\s+(?:\S+\s+)?[A-Z\u00c4\u00d6\u00dc]/.test(L[k]) || HOUSE1.test(L[k]);
          if (CHROME.test(L[k]) && !said1) { var t8 = townIn(L[k]); L[k] = t8 && !L[k].match(ANY) ? 'hotels in ' + t8 + ':' : ''; continue; }
          if (LIMIT.test(L[k]) && !said1 && !(L[k].match(ANY) || []).some(function (d) { return / to /.test(d); }) && !/^\W*(?:Dates|hotels in)/.test(L[k])) { L[k] = ''; continue; }
          if (FAV.test(L[k]) && names(L[k])) { var w1 = word1(L[k]), rest1 = L.filter(function (z, n) { return n !== k; }).join('\n'); if (w1.length && w1.some(function (w) { return rest1.indexOf(w) >= 0; })) { L[k] = ''; continue; } }
          if (names(L[k])) L[k] = L[k].replace(/^(\W*)(?:option|variante|vorschlag|alternative|wahl|plan|hotel|nr\.?|angebot)\s+(?:[a-h]|\d{1,2})\s*[:.)\u2013-]\s+(?=\S)/i, '$1').replace(/^(\W*)(?:falls|wenn|sonst|notfalls|alternativ|zur not|ersatzweise|ansonsten|reserve|backup|au\u00dferdem)(?:\s[^:\d|]{1,30})?:\s+(?=\S)/i, '$1').replace(/\s+[-\u2013\u2014]\s+(?:zimmer|[a-z\u00e4\u00f6\u00fc\u00df]*zimmer|suite|juniorsuite|studio|apartment|dz|ez)(?![a-z\u00e4\u00f6\u00fc\u00df]).*$/i, '');
          if ((m = /^\W*(?:ort|stadt|reiseziel|ziel|wo|wohin|destination|region)\s*:\s*(?:\*\*)?\s*([^,;(|]+)/i.exec(L[k])) && !L[k].match(ANY) && (q0 = CITY1.exec(m[1].trim())) && q0[0].length === m[1].trim().length) { L[k] = 'hotels in ' + m[1].trim() + ':'; continue; }
          if ((m = new RegExp('^(\\W*)(?:(' + RANGE + ')\\W*\\s)?([A-Z\u00c4\u00d6\u00dc][^\\d,:]{2,30}?)\\s*(?:\\u2192|->|=>|\\u279c|\\u27a1\\ufe0f?|\\u25b6\\ufe0f?|\\u00bb)\\s*([^,:|]{3,60}?)\\s*$').exec(L[k])) && (q0 = CITY1.exec(m[3])) && q0[0].length === m[3].length) { L[k] = m[1] + m[4] + (new RegExp(TB + m[3] + TE, 'i').test(m[4]) ? '' : ', ' + m[3]) + (m[2] ? ', ' + m[2] : ''); continue; }
          if (!names(L[k]) && (m = new RegExp('(?:(?:anreise|ankunft|check-?in|start|beginn|ab|von|vom|am)\\s*:?\\s+)*(' + DAYE0 + ')(?:\\s*[,;(\\u2013-]?\\s*(?:(?:f\u00fcr|insgesamt|dann|und)\\s+)?)(\\d{1,2}|eine|zwei|drei|vier|f\u00fcnf|sechs|sieben)\\s+(?:n\u00e4chte|nacht|\u00fcbernachtung(?:en)?|nights?)(?![a-z\u00e4\u00f6\u00fc\u00df])\\)?', 'i').exec(L[k])) && L[k].match(ANY).length === 1 && !/ to /.test(L[k].match(ANY)[0])) L[k] = L[k].replace(m[0], later(m[1], num(m[2])));
        }
        if (!L.some(function (z) { return /^\s*\|?\s*:?-{2,}:?\s*\|/.test(z); })) for (k = 0; k < L.length; k++) if (/\s\|\s/.test(L[k]) && !/^\s*\||\|\s*$/.test(L[k]) && !LINK.test(L[k]) && L[k].split('|').length < 4 && /^\W*(?:Day|Tag|Tage|Stop|Etappe|Station)\s*\d/i.test(L[k])) L[k] = L[k].replace(/\s*\|\s*/g, ': ').replace(/^(\W*\S+\s*\d[^:]*): /, '$1: ');
        var semi = L.filter(function (z) { return /^[^;,]+;[^;,]+(?:;|$)/.test(z) && !/^\s*$/.test(z); }); if (semi.length > 1 && (names(semi[0].split(';')[0]) || semi[0].match(ANY) || /20\d\d-\d\d-\d\d/.test(semi[0])) && !/^\W*(?:hotel(?:name)?|name|unterkunft|ort|stadt)\W*;/i.test(semi[0])) for (k = 0; k < L.length; k++) if (semi.indexOf(L[k]) >= 0) L[k] = L[k].replace(/\s*;\s*/g, ', ').replace(/,\s*$/, '');
        var SUM9 = /^\W*(?:(?:mein|unser|kurz|klein|kleine[rs]?|kurze[rs]?|meine|unsere|ehrliche[rs]?|pers\u00f6nliche[rs]?)\s+)*(?:zusammenfass\S*|kurz gesagt|kurz(?:\u00fcbersicht|fassung|vergleich)|schnell(?:vergleich|\u00fcbersicht|entscheidung|check)|(?:alles )?auf einen blick|fazit|(?:top-?|geheim-?|spar-?|buchungs-?|extra-?|zusatz-?|profi-?)?tipps?|empfehlung(?:en)?|favorit(?:en)?|einsch\u00e4tzung|entscheidungshilfe|(?:direkter |kleiner |schneller )?vergleich|preisvergleich|gut zu wissen|(?:wichtige[rs]? |allgemeine[rs]? )?hinweise?|n\u00e4chste schritte|wichtig|was passt|welche[srn]? (?:hotel |haus |unterkunft )?passt|wann welches|so w\u00fcrde ich)(?![a-z\u00e4\u00f6\u00fc\u00df])/i;
        for (var c9 = 0, first9 = -1, k = 0; k < L.length; k++) { if (LIST.test(L[k]) || /^\s*#{2,}\s|^\W*\*\*[^*]{3,60}\*\*/.test(L[k])) { if (first9 < 0 || c9 < 2) first9 = k; if (!SUM9.test(L[k])) { c9++; continue; } } if (c9 > 1 && SUM9.test(L[k]) && !L.slice(k).some(function (z) { return z.match(ANY); })) { var above9 = L.slice(0, k).join('\n').toLowerCase(); for (q0 = k; q0 < L.length; q0++) if (!names(L[q0]) || (L[q0].match(/[A-Z\u00c4\u00d6\u00dc][\w\u00e4\u00f6\u00fc\u00df\u2019'-]{3,}/g) || []).some(function (w) { return !/hotel|hostel|pension|gasthof|g\u00fcnstig|luxus|preis|lage|fr\u00fchst\u00fcck|zentral/i.test(w) && above9.indexOf(w.toLowerCase()) >= 0; })) L[q0] = ''; break; } }
        var HEAD = /^\s*(#{1,5})\s+(?:\*\*)?[^A-Za-z\u00c0-\u024f0-9*]*(?:(\d{1,2})[.):]\s*)?(?:\*\*)?[^A-Za-z\u00c0-\u024f0-9]*(\S.*?)\s*(?:\*\*)?\s*#*\s*$/, NOHEAD = /^(?:(?:hotels|unterk\u00fcnfte|die hotels|top|meine|unsere|deine|eure|ihre)(?![a-z\u00e4\u00f6\u00fc\u00df])|tag \d|\S*(?:viertel|altstadt|innenstadt|zentrum|kategorie|preisklasse|segment|\u00fcbersicht|budget)(?![a-z\u00e4\u00f6\u00fc\u00df])|(?:g\u00fcnstig|luxus|luxuri\u00f6s|mittelklasse|gehoben|preiswert|f\u00fcr|in der|im|in|an der|am|nahe|rund um|restaurants?|sehensw\S*|anreise|route|ablauf|programm|parken|essen|wetter|budget)(?![a-z\u00e4\u00f6\u00fc\u00df]))/i;
        if (L.filter(function (z) { return /^\s*#{1,5}\s+(?:\*\*)?(?:option|variante|vorschlag|empfehlung|hotel|platz)\s+(?:[A-H]|\d{1,2})\s*[:.)\u2013-]\s+\S/i.test(z); }).length) for (k = 0; k < L.length; k++) L[k] = L[k].replace(/^(\s*#{1,5}\s+(?:\*\*)?)(?:option|variante|vorschlag|empfehlung|hotel|platz)\s+(?:[A-H]|(\d{1,2}))\s*[:.)\u2013-]\s+(?=\S)/i, function (m0, h, n) { return h + (n ? n + '. ' : ''); });
        for (var lv = 1; lv < 6; lv++) {
          var hs9 = []; L.forEach(function (z, n) { var h = HEAD.exec(z); if (h && h[1].length === lv && !SUM9.test(z)) hs9.push({ k: n, nr: !!h[2], h: h[3].replace(/\*\*/g, '') }); });
          var good9 = hs9.filter(function (h) { var w = h.h.split(/\s+[-\u2013\u2014]\s+|\s*[(:]/)[0]; return !NOHEAD.test(h.h) && !townOf(w) && !h.h.match(ANY) && !/[?!]$/.test(h.h) && w.split(/\s+/).length < 8 && !(townIn(w) && !names(w) && !/^(?:Das|Der|The|La|Le)\s+[A-Z\u00c0-\u00de]/.test(w) && !(h.nr && hs9.some(function (x) { return x.nr && names(x.h); }))); });
          if (good9.length < 2 || hs9.some(function (h) { return h.h.match(ANY); }) || !(good9.some(function (h) { return names(h.h); }) || good9.every(function (h) { return h.nr; }))) continue;
          var to9 = function (n) { for (var j = n + 1; j < L.length && !/^\s*#/.test(L[j]); j++); return j; };
          if (good9.some(function (h) { return L.slice(h.k + 1, to9(h.k)).some(function (z) { return /^\s*(?:[-*+\u2022]|\d{1,2}[.)]|\|)?\s*(?:\*\*)?(?:Hotel|Hostel|Pension|Motel|Gasthof)\s+[A-Z\u00c4\u00d6\u00dc0-9]/.test(z) || /^\s*(?:[-*+\u2022]\s+)?(?:\*\*)?(?:hotel|unterkunft|\u00fcbernachtung)(?:\*\*)?\s*:/i.test(z); }); })) continue;
          var above1 = townIn(L.slice(0, good9[0].k).join(' '));
          good9.forEach(function (h) {
            var P = h.h.split(/\s+[-\u2013\u2014]\s+|\s*:\s+/), nm = P[0].trim(), tw = P[1] && townOf(P[1]) ? P[1].trim() : '';
            for (var j = h.k + 1, end = to9(h.k); j < end; j++) { if (!/\S/.test(L[j]) || L[j].match(ANY) || /\d\s*(?:erwachsene|personen|g\u00e4ste|kinder|people)/i.test(L[j]) || LINK.test(L[j])) continue; if (!tw && !above1 && /^\W*(?:ort|stadt|adresse|lage|standort)\W/i.test(L[j])) tw = townIn(L[j]); L[j] = ''; }
            sure1.push(nm); L[h.k] = '- ' + nm + (tw && !new RegExp(TB + tw + TE, 'i').test(nm) ? ', ' + tw : '');
          });
        }
        var BONLY = /^\s*(?:#+\s*)?\*\*\s*([^*]{3,50}?)\s*:?\s*\*\*\s*:?\s*$/, only9 = L.map(function (z) { return BONLY.exec(z); });
        if (!only9.some(function (q) { return q && names(q[1]); })) only9.forEach(function (q, n) { if (q && !q[1].match(ANY) && /^\W*(?:in der|im|in|an der|am|auf der|rund um|nahe|bei|direkt|mitten)\s/i.test(q[1]) && !townOf(q[1].replace(/^\W*\S+\s+/, '')) && !townOf(q[1].replace(/^\W*\S+\s+\S+\s+/, ''))) L[n] = ''; });
        var BOLD = /^[^\w\u00e4\u00f6\u00fc\u00c4\u00d6\u00dc\u00df*]*(?:\d{1,2}[.)]\s*)?\*\*\s*(?:\d{1,2}[.)]\s*)?([^*:?|]{3,60}?)\s*\*\*(?:[^A-Za-z\u00c0-\u024f]*|\s*\(?\d\s?-?\s?(?:sterne|\*)\S*\)?\s*|\s*[-\u2013\u2014:|(,]*\s*(?:(?:ca\.?|ab|rund|etwa|um die|circa|zirka|preis:?)\s+)*\d[\d.,\s\u2013-]*\s?(?:\u20ac|EUR|CHF|Euro|Franken)(?:\s*(?:\/|pro|die|je)\s*(?:Nacht|N\.?|DZ|Zimmer))?\W*)$/i, thick = [];
        for (k = 0; k < L.length; k++) if ((m = BOLD.exec(L[k])) && !m[1].match(ANY) && /[A-Z\u00c4\u00d6\u00dc]/.test(m[1]) && (HOTEL1.test(m[1]) || !(townIn(m[1]) && /\s(?:in|nach|f\u00fcr|am|auf)\s/.test(m[1]))) && !new RegExp('^(?:' + OVER + ')(?:\\s|$)', 'i').test(m[1])) thick.push(k);
        if (thick.length > 1 && (thick.some(function (n) { return names(L[n]); }) || (/(?:hotel|h\u00e4user|unterk[u\u00fc]nft|adressen|optionen|vorschl\u00e4ge|empfehl|riads|g\u00e4steh)/i.test(L.slice(0, thick[0]).join(' ')) && thick.every(function (n) { var w = BOLD.exec(L[n])[1]; return !ABOUT0.test(w) && !SUM0.test(w) && !NOHEAD.test(w) && !townOf(w) && !/^(?:im|in|am|an|auf|bei|f\u00fcr)\s/i.test(w) && !/\d/.test(w); }) && !L.some(function (z) { return LIST.test(z) && names(z); })))) thick.forEach(function (n, at) {
          L[n] = '- ' + BOLD.exec(L[n])[1]; sure1.push(L[n].slice(2).split(', ')[0]);
          for (var j = n + 1; j < (at + 1 < thick.length ? thick[at + 1] : L.length); j++) if (/^\s*#/.test(L[j]) || L[j].match(ANY) || (at + 1 === thick.length && !/\S/.test(L[j]))) break; else if (!/(?:Hotel|Hostel|Pension)\s+[A-Z\u00c4\u00d6\u00dc]/.test(L[j]) && !/\d\s+(?:erwachsene|personen|g\u00e4ste)/i.test(L[j])) L[j] = '';
        });
        var top9 = false; for (k = 0; k < L.length; k++) if (/^\s*#+\s/.test(L[k])) { if (townIn(L[k]) && !/(?:altstadt|innenstadt|zentrum|bahnhof)/i.test(L[k])) top9 = true; else if (top9 && !L[k].match(ANY) && !names(L[k]) && (NOHEAD.test(L[k].replace(/^[^A-Za-z\u00c0-\u024f]+/, '')) || SUM9.test(L[k]))) L[k] = ''; }
        for (k = 0; k < L.length && !/\S/.test(L[k]); k++); if (k < L.length - 1 && !names(L[k]) && !LIST.test(L[k]) && !L[k].match(ANY) && !/[|\t;]|:\s*\S/.test(L[k]) && /\d/.test(L[k]) && !HINT0.test(L[k].replace(/20\d\d/, '')) && !/\d\s+(?:erwachsene|personen|g\u00e4ste|kinder)/i.test(L[k])) { var t9 = townIn(L[k]); L[k] = t9 ? 'hotels in ' + t9 + ':' : ''; }
        var WHOM = /\s+\((?:[A-Z\u00c4\u00d6\u00dc][a-z\u00e4\u00f6\u00fc\u00df]{2,11})\)\s*$/, whom = L.filter(function (z) { return WHOM.test(z) && LIST.test(z.replace(/^\s*[a-h]\)/, '-')) && !CITY1.test(WHOM.exec(z)[0].replace(/[\s()]/g, '')); });
        if (whom.length > 1) for (k = 0; k < L.length; k++) if (whom.indexOf(L[k]) >= 0) L[k] = L[k].replace(WHOM, '');
        var ins = [], outs = []; for (k = 0; k < L.length; k++) if ((m = L[k].match(ANY)) && m.length === 1 && !/ to /.test(m[0]) && !names(L[k])) { if (new RegExp('^\\W*(?:' + X.incoming + ')\\W', 'i').test(L[k])) ins.push(k); else if (new RegExp('^\\W*(?:' + X.out + ')\\W', 'i').test(L[k])) outs.push(k); }
        if (ins.length === 1 && outs.length === 1 && outs[0] === ins[0] + 1 && !names(L.slice(0, ins[0]).join('\n')) && !L.slice(outs[0] + 1).some(function (z) { return z.match(ANY); }) && names(L.slice(outs[0] + 1).join('\n'))) {
          var two1 = one(L[ins[0]].match(ANY)[0] + ' to ' + L[outs[0]].match(ANY)[0]); L[outs[0]] = ''; for (q0 = ins[0] - 1; q0 >= 0 && !/\S/.test(L[q0]); q0--);
          if (q0 >= 0 && /^hotels in [^\d:]*:\s*$/.test(L[q0])) { L[q0] = L[q0].replace(/:\s*$/, ', ' + two1 + ':'); L[ins[0]] = ''; } else L[ins[0]] = 'Dates: ' + two1;
        }
        for (k = 0; k < L.length; k++) if (/^\W*[a-z\u00e4\u00f6\u00fc\u00df][^\d|:]{3,60}:\s*$/.test(L[k]) && !/^\W*hotels/.test(L[k]) && !names(L[k]) && !townIn(L[k]) && !LIST.test(L[k])) L[k] = '';
        for (k = 0; k < L.length - 1; k++) if ((q0 = CITY1.exec(L[k].trim())) && q0[0].length === L[k].trim().length && (m = L[k + 1].match(ANY)) && m.length === 1 && / to /.test(m[0]) && !/[A-Za-z\u00c0-\u024f]{3}/.test(L[k + 1].replace(m[0], ''))) { L[k] = L[k].trim() + ', ' + m[0] + ':'; L[k + 1] = ''; }
        var LEG = /^\W*(?:\d{1,2}[.)]\s*)?([A-Z\u00c4\u00d6\u00dc][^\d:|]{1,30}?)\s*[-\u2013\u2014:,(]\s*(\d{1,2}|eine|zwei|drei|vier|f\u00fcnf|sechs|sieben)\s+(?:n\u00e4chte|nacht|\u00fcbernachtung(?:en)?|nights?)\)?\s*[-\u2013\u2014:,]\s*(\S[^|\d]{2,60}?)\s*$/i, legs = [], first1 = [];
        for (k = 0; k < L.length; k++) { if ((m = LEG.exec(L[k])) && !L[k].match(ANY) && (q0 = CITY1.exec(m[1])) && q0[0].length === m[1].length) legs.push({ k: k, t: m[1], n: num(m[2]), h: m[3] }); else if ((m = L[k].match(ANY))) m.forEach(function (d) { first1.push({ k: k, d: d }); }); }
        if (legs.length > 1) {
          var day1 = first1.length === 1 && !/ to /.test(first1[0].d) && first1[0].k < legs[0].k && !names(L[first1[0].k]) ? first1[0].d : '';
          legs.forEach(function (g) { var span = day1 ? later(day1, g.n) : ''; L[g.k] = (span ? '' : '- ') + g.h + (new RegExp(TB + g.t + TE, 'i').test(g.h) ? '' : ', ' + g.t) + (span ? ', ' + span : ''); if (day1) day1 = span.replace(/^.* to /, ''); });
          if (first1.length === 1 && day1) L[first1[0].k] = '';
        }
        var SMALL0 = /^[^A-Z\u00c4\u00d6\u00dc]{12}/, ABOUT = /^\W*(?:programm|tagesprogramm|sehenswert|sehensw\u00fcrdigkeiten|unternehmungen|to-?dos?|strecke|fahrzeit|fahrtzeit|fahrt|abendessen|mittagessen|abends|tags\u00fcber|vormittags|nachmittags|was ihr macht|erlebnisse?|warum\s[^:]{2,30}|lage|preis(?:spanne|niveau|klasse)?|kosten|vorteile?|nachteile?|pro|contra|kontra|plus|minus|ideal f\u00fcr|geeignet f\u00fcr|passt f\u00fcr|ausstattung|highlights?|besonderheit(?:en)?|besonders|bewertung|fr\u00fchst\u00fcck|parken|parkplatz|viertel|entfernung|wellness|pool|extras?|hinweis|warum|charakter|stil|atmosph\u00e4re|ambiente|kategorie|verpflegung|(?:m\u00f6glicher |m\u00f6gliche )?(?:ausflug|ausfl\u00fcge|aktivit\u00e4t(?:en)?)|essen|anfahrt|anreisetipp|transfer|restaurant|k\u00fcche|aussicht|service|sterne|zimmerpreis)\s*(?:\*\*)?\s*:/i;
        var whole9 = L.join('\n').match(ANY) || [], ranges9 = whole9.filter(function (d) { return / to /.test(d); }).length;
        for (k = 0; k < L.length; k++) {
          if (!/\S/.test(L[k]) || LINK.test(L[k]) || /\|/.test(L[k])) continue; var day9 = L[k].match(ANY), who9 = /\d\s*(?:erwachsene|personen|g\u00e4ste|kinder|people)/i.test(L[k]);
          if (ABOUT.test(L[k]) && !day9 && !who9) { L[k] = ''; continue; }
          if (!day9 && /^\W*(?:(?:CHF|EUR|USD|\u20ac|ab|ca\.?|rund|etwa)\s*)*\d[\d.,\u2019']*(?:\s*(?:CHF|EUR|USD|\u20ac|,[\u2013-]))*(?:\s*(?:\/|pro|p\.?|je)\s*\S+(?:\s+und\s+\S+)?)?\W*$/i.test(L[k]) && /CHF|EUR|USD|\u20ac/i.test(L[k])) { L[k] = ''; continue; }
          if (!day9 && !who9 && ranges9 && /^\W*(?:\d{1,2}\s*(?:n\u00e4chte|nacht|\u00fcbernachtung(?:en)?|zimmer|doppelzimmer|einzelzimmer|dz|ez)\W*)+$/i.test(L[k])) { L[k] = ''; continue; }
          if (!day9 && !names(L[k]) && /\?/.test(L[k]) && /^\W*(?:welche[srn]?|was|wie|wo|wann|geht|gehts|habt|hat|k\u00f6nn\S*|kann\S*|wollen|wollt|soll\S*|find\S*|gef\u00e4llt|meinst|meint|passt|ist|sind|oder|sag\S*|magst|m\u00f6chte\S*|brauch\S*)(?![A-Za-z\u00c0-\u024f])/i.test(L[k])) { L[k] = ''; continue; }
          if (/^\W*(?:mit\s+)?(?:(?:viele[nr]?|liebe[nr]?|beste[nr]?|herzliche[nr]?|sch\u00f6ne[nr]?|sonnige[nr]?|freundliche[nr]?)\s+)+gr(?:\u00fc|ue)(?:\u00df|ss)en?(?![A-Za-z\u00c0-\u024f])/i.test(L[k]) && !names(L[k])) { L[k] = ''; for (q0 = k + 1; q0 < L.length && q0 < k + 4; q0++) if (/\S/.test(L[q0])) { if (names(L[q0]) || L[q0].match(ANY) || L[q0].split(/\s+/).length > 5 || LIST.test(L[q0])) break; L[q0] = ''; } }
        }
        for (k = 0; k < L.length; k++) if (!L[k].match(ANY)) {
          if ((m = new RegExp('^\\W*(?:als\\s+)?(?:\\S+\\s+)?(?:option|alternative|variante|m\u00f6glichkeit|tipp|geheimtipp|wahl|vorschlag)\\s*:\\s*(?:das|die|der|den)\\s+(' + ANYNAME + ')', 'i').exec(L[k])) && !NOUN.test(m[1]) && /^[A-Z\u00c4\u00d6\u00dc0-9]/.test(m[1])) L[k] = '- ' + m[1];
          else if (/\s(?:vs\.?|gegen|oder)\s/.test(L[k]) && !/[?:]/.test(L[k]) && L[k].replace(/\*\*/g, '').split(/\s+(?:vs\.?|gegen|oder)\s+/).every(function (w) { w = w.trim(); return names(w) && w.split(' ').length < 6 && L.some(function (z, n) { return n !== k && z.indexOf(w) >= 0; }); })) L[k] = '';
        }
        var last9 = -1, n9 = 0; L.forEach(function (z, n) { if (item9(z)) { last9 = n; n9++; } });
        if (n9 > 1 && !L.some(function (z, n) { return n > last9 && names(z); })) for (k = last9 + 1; k < L.length; k++) if (!L[k].match(ANY) && !/\d\s*(?:erwachsene|personen|g\u00e4ste|kinder|people|n\u00e4chte|nacht)/i.test(L[k]) && !LINK.test(L[k]) && !townIn(L[k])) L[k] = '';
        for (k = 0; k < L.length; k++) if (/\S/.test(L[k]) && !LINK.test(L[k])) {
          var was9 = L[k], lab9 = false; L[k] = L[k].replace(/^(\W*)(?:\u00fcbernachtung|unterkunft|unterbringung|hotel|haus|quartier|bleibe)\s*(?:\*\*)?\s*:\s*(?:\*\*)?\s*(?=[A-Z\u00c4\u00d6\u00dc0-9])/i, function () { lab9 = true; return '- '; }); if (lab9) sure1.push(L[k].replace(/^\W+/, '').split(/\s+[-\u2013\u2014]\s+|\s*[,(]/)[0].replace(/[*_]+/g, '').trim());
          if (was9 !== L[k] || names(L[k])) L[k] = L[k].replace(/\s*\/\s*(?:EZ|DZ|Einzelzimmer|Doppelzimmer|Zimmer)(?![A-Za-z\u00e4\u00f6\u00fc]).*$/, '').replace(/\s\*{1,5}(?=\s*(?:\||,|$))/, '').replace(/\s*\((?:mit|inkl\.?|ohne|nur|mitten|direkt|zentral|ruhig|sehr|etwas|nahe|nah|neben|gegen\u00fcber|famili\u00e4r|schicker|schick|modern|einfach|teuer|g\u00fcnstig|sch\u00f6n|toll|super|geheimtipp|unser|mein|zimmer)(?![A-Za-z\u00c0-\u024f])[^()]*\)/i, function (m0) { return m0.match(ANY) ? m0 : ''; });
        }
        var isTown = townOf, BUL = '(\\s*(?:[-*+\\u2022\\u2013\\u2014\\u00b7\\u25aa]\\s+|\\d{1,2}[.)]\\s+|[a-h]\\)\\s+)?(?:\\*\\*)?)', PAREN = /\s*\(([A-Z\u00c4\u00d6\u00dc][^\s,()\d]*(?:[ -][^\s,()\d]+){0,3})\)/;
        var parens = L.filter(function (z) { return PAREN.test(z) && isTown(PAREN.exec(z)[1]); }).length;
        for (k = 0; k < L.length; k++) {
          if (!/\S/.test(L[k]) || LINK.test(L[k]) || /\||\t/.test(L[k]) || /^\W*(?:hotels in|Dates:)/.test(L[k])) continue;
          if ((m = new RegExp('^' + BUL + '([A-Z\u00c4\u00d6\u00dc][^:\\d]{1,30}?)(?:\\*\\*)?\\s*:\\s*(?:\\*\\*)?\\s*(\\S.*)$').exec(L[k])) && isTown(m[2]) && !new RegExp('^\\W*(?:vom |am |ab )?(?:' + RANGE + '|' + DAYE0 + ')').test(m[3]) && !/^\W*(?:hotels?|unterk\u00fcnfte)\s*$/i.test(m[3])) {
            var d3 = m[3].match(ANY) || [], h3 = m[3].split(/\s+[-\u2013\u2014]\s+|\s*[,(;]\s*/)[0].replace(/\*\*/g, '').trim(); if (d3.length < 2 && h3.length > 2 && /^[A-Z\u00c4\u00d6\u00dc0-9a]/.test(h3) && !h3.match(ANY) && h3.split(' ').length < 8 && !/[,;]\s*(?:und\s+)?(?:Hotel|Hostel|Pension)\s/.test(m[3])) L[k] = m[1].replace(/\*\*/g, '') + h3 + ', ' + m[2] + (d3.length ? ', ' + d3[0] : '');
            continue;
          }
          if (names(L[k]) && (m = PAREN.exec(L[k])) && (isTown(m[1]) || (parens && !WHOM.test(m[0]) || parens && item9(L[k])))) L[k] = L[k].replace(m[0], ', ' + m[1]).replace(/^([^,]*)\*\*, /, '$1, ').replace(/(,[^,]*?)\*\*/, '$1');
          if (item9(L[k]) && names(L[k]) && (m = /^(.*?[A-Z\u00c4\u00d6\u00dc]\S*)\s+in\s+([A-Z\u00c4\u00d6\u00dc][^,(:\u2013-]*?)(?=\s*(?:$|[,(:]|\s[-\u2013\u2014]\s|\s(?:vom|am|ab)\s|\s\d))/.exec(L[k])) && isTown(m[2])) L[k] = m[1] + ', ' + m[2] + L[k].slice(m[0].length);
        }
        var DASH = new RegExp('^(\\W*(?:(?:Stop|Day|Night)\\s*\\d+\\s*[:.]?\\s*|\\d{1,2}[.)]\\s*(?:Stop|Station|Etappe)?\\s*:?\\s*)?)([A-Z\u00c4\u00d6\u00dc][^\\d:,|]{1,28}?)\\s+[-\\u2013\\u2014]\\s+([^,|\\d]{3,50}?)\\s*[-\\u2013\\u2014,:]\\s*(?:\\S+\\s+)?(' + RANGE + ')\\W*$'), dash = L.map(function (z) { return DASH.exec(z); }), sure9 = dash.filter(function (q) { return q && isTown(q[2]); }).length;
        if (sure9 && dash.filter(Boolean).length > 1 && !dash.some(function (q) { return q && names(q[2]); })) dash.forEach(function (q, n) { if (q) L[n] = q[3] + (new RegExp(TB + q[2] + TE, 'i').test(q[3]) ? '' : ', ' + q[2]) + ', ' + q[4]; });
        for (k = 1; k < L.length; k++) if (!names(L[k].replace(/^[^,]*,/, '')) && (m = new RegExp('^\\W*(?:[^,\\n]{3,40},\\s*)?(?:[A-Z]{1,3}-)?\\d{4,5}\\s+' + TOWNW).exec(L[k])) && !L[k].match(ANY)) { for (q0 = k - 1; q0 > k - 3 && q0 > 0 && !/\S/.test(L[q0]); q0--); if (/\S/.test(L[q0]) && !L[q0].match(ANY) && !/:/.test(L[q0]) && L[q0].split(/\s+/).length < 8 && !/,/.test(L[q0])) { if (!new RegExp(TB + m[1] + TE, 'i').test(L[q0])) L[q0] = L[q0].replace(/\s*$/, '') + ', ' + m[1]; L[k] = ''; } }
        var KIND = function (z) {
          var t = z.replace(/\*\*|#+\s*/g, '').replace(/^[^A-Za-z\u00c0-\u024f0-9]+|[^A-Za-z\u00c0-\u024f0-9)&!.*]+$/g, '').replace(/,\s*(?:\d{1,2}\.\s*Bezirk|Stadtteil\s.*|Innenstadt|Altstadt|Zentrum)$/i, '').replace(/^(?:(?:Stop|Day|Night|Tag|Tage|Etappe|Station)\s*\d{1,2}(?:\s*(?:[-\u2013]|to|bis)\s*\d{1,2})?\s*[:.\u2013-]?\s*|\d{1,2}[.)]\s+)/i, '').trim(), d = t.match(ANY) || [];
          if (!t || LINK.test(z) || /\t/.test(z)) return null; if (d.length > 1) return { x: 1 };
          if (!d.length && /^\W*(?:\ud83c\udfe8|\ud83d\udecf|\ud83c\udfe9|\ud83d\udecc|\ud83d\udecc)/.test(z) && /^[A-Z\u00c0-\u00de0-9]/.test(t)) return { n: t.split(/\s+[-\u2013\u2014]\s+|\s*[(]/)[0].trim(), sure: true }; if (!d.length && /^\W*\ud83d\udccd/.test(z) && /^[A-Z\u00c0-\u00de]/.test(t)) return { t: t.split(/\s*[\u00b7,(|]|\s[-\u2013]\s/)[0].trim() };
          var rest = d.length ? t.replace(d[0], '\u0001').replace(/(?:(?:reise)?(?:zeitraum|daten?|datum|termin)|(?:ihr |euer |dein )?aufenthalt|dates|wann|n\u00e4chte|zeit)\s*:?\s*(?=\u0001)/i, '').replace(/\s*\(?\d{1,2}\s+(?:n\u00e4chte|nacht|\u00fcbernachtung(?:en)?)\)?/i, '').replace(/[\s|\u00b7,:()\u2013-]*\u0001[\s|\u00b7,:()\u2013-]*/, '').trim() : t;
          if (d.length && !/ to /.test(d[0])) return { x: 1 };
          if (d.length && !rest) return { r: d[0] }; if (d.length && isTown(rest)) return { r: d[0], t: rest }; if (d.length) return { x: names(rest) ? 2 : 1 };
          if (isTown(rest)) return { t: rest }; if ((m = /^\W*(?:Etappe|Station|Stopp?|Halt|Ziel)\s*\d{1,2}\s*:\s*([A-Z\u00c0-\u00de][^\d:,|()]{2,30}?)\W*$/.exec(z)) && !names(m[1])) return { t: m[1] };
          var n = rest.split(/\s+[-\u2013\u2014]\s+|\s*[,(]/)[0].trim(), t2 = /^[^,]*,\s*([^,]+)$/.exec(rest); if (t2 && (isTown(t2[1]) || (names(n) && /^[A-Z\u00c4\u00d6\u00dc][^\s\d]*(?:\s[A-Z\u00c4\u00d6\u00dca-z][^\s\d]*){0,2}$/.test(t2[1].trim()) && !NOUN.test(t2[1].trim())))) n += ', ' + t2[1].trim(); return names(n) || /^- /.test(z) ? { n: n, sure: true } : /^[A-Z\u00c4\u00d6\u00dc0-9]/.test(n) && n.split(/\s+/).length < 6 && !/[.!?:]$/.test(rest) ? { n: n } : { w: 1 };
        };
        var kinds = L.map(KIND); kinds.forEach(function (q, n) { if (!q || q.x !== 1 || !(m = new RegExp('^\\W*(' + RANGE + ')\\s*[:,\\u2013\\u2014-]\\s*([A-Z\u00c0-\u00de][^\\d:,|]{2,30}?)\\s*(?:\\([^)]*\\))?\\W*$').exec(L[n].replace(/\*\*/g, '')))) return; for (var j = n + 1; j < L.length && !kinds[j]; j++); if (j < L.length && kinds[j].n) kinds[n] = { r: m[1], t: m[2] }; });
        var rs = kinds.filter(function (q) { return q && q.r; }).length;
        if (rs > 1 && !kinds.some(function (q) { return q && q.x === 2; }) && kinds.some(function (q) { return q && q.sure; })) {
          if (kinds.filter(function (q) { return q && q.sure; }).length >= rs) kinds.forEach(function (q, n) { if (q && q.n && !q.sure) kinds[n] = { w: 1 }; });
          var groups = [], g9 = null, open9 = function () { g9 = { k: [], n: '', t: '', r: '' }; groups.push(g9); }, firstIs = ''; open9();
          kinds.forEach(function (q, n) {
            if (!q || q.w || q.x) return; if (!firstIs && (q.r || q.sure)) firstIs = q.r ? 'r' : 'n';
            var full = g9.n && g9.r; if (full && !(q.t && !q.r && !g9.t && firstIs === 'n' && false) && !(q.n && !q.sure)) open9();
            if (q.n && !q.sure && (g9.n || (firstIs === 'r' && !g9.r) || (firstIs !== 'r' && !g9.r && kinds.slice(n + 1).filter(Boolean)[0] && !kinds.slice(n + 1).filter(Boolean)[0].r))) return;
            if ((q.r && g9.r) || (q.n && g9.n) || (q.t && g9.t)) { if (q.t && g9.t && !g9.n && !g9.r) { g9.t = q.t; g9.k.push(n); return; } open9(); }
            if (q.r) g9.r = q.r; if (q.n) g9.n = q.n; if (q.t) g9.t = q.t; g9.k.push(n);
          });
          groups = groups.filter(function (g) { return g.k.length; }); while (groups.length && !groups[groups.length - 1].n && !groups[groups.length - 1].r) groups.pop();
          if (groups.length > 1 && groups.every(function (g) { return g.n && g.r; })) { for (k = groups[0].k[0]; k < L.length; k++) if (groups.some(function (g) { return g.k.indexOf(k) >= 0; }) || (!L[k].match(ANY) && !/\d\s*(?:erwachsene|personen|g\u00e4ste|kinder|people)/i.test(L[k]))) L[k] = ''; groups.forEach(function (g) { L[g.k[0]] = g.n + (g.t && !new RegExp(TB + g.t + TE, 'i').test(g.n) ? ', ' + g.t : '') + ', ' + one(g.r); }); }
        }
        var ht = -1, hd = -1, many9 = 0; for (k = 0; k < L.length && !names(L[k]); k++) { if (/^hotels in [^\d:]*:\s*$/.test(L[k])) { ht = k; } else if ((q0 = KIND(L[k])) && q0.r && !q0.t) { hd = k; many9++; } }
        if (ht >= 0 && hd >= 0 && many9 === 1 && ranges9 === 1) { L[ht] = L[ht].replace(/:\s*$/, ', ' + one(L[hd].match(ANY)[0]) + ':'); L[hd] = ''; }
        for (k = 0; k < L.length - 1; k++) if (/:\s*$/.test(L[k]) && !names(L[k]) && !LIST.test(L[k]) && !/^\W*(?:hotels in|Dates)/.test(L[k]) && L[k].split(/\s+/).length > 6 && (m = L[k].match(ANY)) && m.length === 1 && / to /.test(m[0]) && SMALL0.test(L[k]) && (q0 = townIn(L[k]))) L[k] = 'hotels in ' + q0 + ', ' + one(m[0]) + (/(\d{1,2})\s+(?:erwachsene|personen|leute)(?![a-z\u00e4\u00f6\u00fc\u00df])(?!.*kind)/i.test(L[k]) ? ', ' + /(\d{1,2})\s+(?:erwachsene|personen|leute)/i.exec(L[k])[1] + ' people' : '') + ':';
        if ((m = /(?:^|\s)(?:jeweils|je|immer|\u00fcberall)\s+(?:nur\s+)?(\d|eine|zwei|drei|vier)\s+(?:n\u00e4chte|nacht)/i.exec(L.join('\n')))) { var each9 = num(m[1]), did9 = 0; for (k = 0; k < L.length; k++) { var e9 = L[k].match(ANY); if (e9 && e9.length === 1 && !/ to /.test(e9[0]) && names(L[k])) { L[k] = L[k].replace(e9[0], later(e9[0], each9)); did9++; } } if (did9) for (k = 0; k < L.length; k++) if (/(?:jeweils|je|immer|\u00fcberall)\s+(?:nur\s+)?(?:\d|eine|zwei|drei|vier)\s+(?:n\u00e4chte|nacht)/i.test(L[k]) && !names(L[k])) L[k] = ''; }
        for (k = 0; k < L.length; k++) if (names(L[k]) && (m = new RegExp('(?:(?:am|ab|ab dem)\\s+)?(' + DAYE0 + ')\\s*[,(]?\\s*(?:f\u00fcr\\s+)?(\\d|eine|zwei|drei|vier|f\u00fcnf|sechs|sieben)\\s+(?:n\u00e4chte|nacht|\u00fcbernachtung(?:en)?)(?![a-z\u00e4\u00f6\u00fc\u00df])\\)?', 'i').exec(L[k])) && L[k].match(ANY).length === 1 && !/ to /.test(L[k].match(ANY)[0])) L[k] = L[k].replace(m[0], later(m[1], num(m[2])));
        for (k = 0; k < L.length; k++) {
          var x8 = L[k].replace(/\*\*/g, ''); if (LINK.test(x8) || /\t|\|/.test(x8) || LIST.test(x8) || x8.length < 60) continue;
          x8 = x8.replace(new RegExp('(\\d|eine|zwei|drei|vier|f\u00fcnf|sechs|sieben)\\s+(?:n\u00e4chte|nacht)\\s+((?:im|in|ins)\\s[^.!?\\d]{3,70}?)\\s*[,(]?\\s*(?:ab|vom|ab dem|am)\\s+(?:dem\\s+)?(' + DAYE0 + ')(?!\\s*,? to)\\)?', 'gi'), function (m0, n, mid, d) { return mid + ' ' + later(d, num(n)); });
          var sp8 = [], re8 = new RegExp(RANGE, 'g'), q8; while ((q8 = re8.exec(x8))) sp8.push({ at: q8.index, end: q8.index + q8[0].length, d: q8[0] });
          if (sp8.length < 2 || !/(?:^|\s)(?:dann|danach|anschlie\u00dfend|zuerst|erst|zun\u00e4chst|schluss|abschluss|weiter|im|ins|sind|fahren|\u00fcbernachte\S*|verbring\S*)\s/i.test(x8)) continue;
          var used8 = 0, out8 = [], gone8 = [];
          sp8.forEach(function (s, n) {
            var pre = x8.slice(used8, s.at), post = x8.slice(s.end, n + 1 < sp8.length ? sp8[n + 1].at : x8.length), name = '', town8 = '', q = new RegExp('^[\\s,:)]*(?:(?:im|ins|in der|in die|in das|beim|bei|in)\\s+|[-\\u2013:]\\s*|\\s)(?:den |dem |das )?(' + ANYNAME + ')').exec(post), bare8 = new RegExp('^[\\s,:)]*(' + HOUSE9 + ')').exec(post);
            var tidy8 = function (w) { return w.replace(/\s+(?:und|&)$/, '').replace(/[.,;]+$/, '').trim(); }, fit = function (w) { w = tidy8(w); return w && !NOUN.test(w) && !isTown(w) ? w : ''; };
            if (q && fit(q[1])) { name = fit(q[1]); used8 = s.end + q.index + q[0].length; } else if (bare8 && fit(bare8[1])) { name = fit(bare8[1]); used8 = s.end + bare8[0].length; }
            var tq = name ? new RegExp('^\\s*(?:in|,)\\s+' + TOWNW).exec(x8.slice(used8)) : null; if (tq && !NOUN.test(tq[1])) town8 = tq[1];
            var later8 = !name && !new RegExp('(?:^|[\\s(])(?:[Ii]m|[Ii]ns|[Dd]as|[Ii]n der|[Bb]eim)\\s+' + ANYNAME + '|(?:^|[\\s(])' + HOUSE9).test(pre) && new RegExp('^[^.!?]{0,90}?\\s(?:im|ins|in der|beim|das)\\s+(' + HOUSE9 + ')').exec(post);
            if (later8 && fit(later8[1])) { name = fit(later8[1]); used8 = s.end + later8[0].length; tq = later8[0].match(new RegExp('(?:in|nach)\\s+' + TOWNW)); if (tq && !NOUN.test(tq[1])) town8 = tq[1]; }
            if (!name) {
              var all8 = [], rn = new RegExp('(?:(^|[\\s(])(?:im|ins|das|die|den|in der|beim)\\s+(' + ANYNAME + ')|(^|[\\s(])(' + HOUSE9 + '))', 'gi'), z8; rn = new RegExp(rn.source.replace('(?:im|ins|das|die|den|in der|beim)', '(?:[Ii]m|[Ii]ns|[Dd]as|[Dd]ie|[Dd]en|[Ii]n der|[Bb]eim)'), 'g');
              while ((z8 = rn.exec(pre))) { var w8 = fit(z8[2] || z8[4]); if (w8) all8.push({ h: w8, end: z8.index + z8[0].length, at: z8.index }); }
              if (all8.length) { var l8 = all8[all8.length - 1]; name = l8.h; tq = new RegExp('^\\s*(?:in|,)\\s+' + TOWNW).exec(pre.slice(l8.end)); if (tq && !NOUN.test(tq[1])) town8 = tq[1]; else { tq = pre.slice(0, l8.at).match(new RegExp('(?:in|nach|f\u00fcr)\\s+' + TOWNW, 'g')); if (tq) town8 = tq[tq.length - 1].replace(/^(?:in|nach|f\u00fcr)\s+/, ''); } used8 = Math.max(used8, s.end); }
            } else if (!town8) { tq = pre.match(new RegExp('(?:[Ii]n|[Nn]ach|[Ff]\u00fcr|[Ss]chluss|[Aa]bschluss|[Dd]ann|[Dd]anach)\\s+(?:noch\\s+)?' + TOWNW, 'g')); if (tq) { town8 = tq[tq.length - 1].replace(/^\S+\s+(?:noch\s+)?/, ''); if (NOUN.test(town8) || (!isTown(town8) && !/^(?:in|nach)\s/i.test(tq[tq.length - 1]))) town8 = ''; } }
            if (name) out8.push(name + (town8 && !new RegExp(TB + town8.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + TE, 'i').test(name) ? ', ' + town8 : '') + ', ' + one(s.d)); else gone8.push((pre + s.d).trim());
          });
          if (out8.length) { L[k] = out8.join('\n'); LOST0 = LOST0.concat(gone8); }
        }
        for (k = 0; k < L.length; k++) if (!item9(L[k]) && !/\||\t/.test(L[k]) && !L[k].match(ANY) && L[k].split(/\s+/).length > 6 && (m = HOUSE1.exec(L[k])) && !NOUN.test(m[1]) && /\s/.test(m[1]) && !NOUN.test(m[2]) && L.slice(k + 1, k + 7).some(function (z) { return z.match(ANY); }) && !L.slice(k + 1).some(function (z) { return item9(z) && names(z); })) {
          L[k] = m[1] + ', ' + m[2].replace(/\.$/, ''); for (q0 = k + 1; q0 < L.length && !HOUSE1.test(L[q0]); q0++) if (!L[q0].match(ANY)) L[q0] = ''; else if (KIND(L[q0]) && KIND(L[q0]).r) L[q0] = one(L[q0].match(ANY)[0]);
        }
        var CHAT0 = /(?:^|\s)(?:meint|meinst|kannst|k\u00f6nnt|k\u00f6nnte|hab|habe|haben|find|finde|welches|welche|nehmen|schau|schaun|schauen|kl\u00e4ren|wei\u00df|glaub|glaube|mal|bitte|danke|preise|preis|vergleichen|checken|suchen?|sucht|wollen|will|datum|termin|wann|wer|was|wie)(?=\s|$|[?.,!])/, SMALL = function (t) { return /[a-z\u00e4\u00f6\u00fc\u00df]{3}/.test(t) && (!/[A-Z\u00c4\u00d6\u00dc]/.test(t.replace(ANY, '')) || (/^\W*[a-z\u00e4\u00f6\u00fc\u00df]/.test(t) && t.split(/\s+/).length > 12 && (t.replace(ANY, '').match(/(?:^|\s)[A-Z\u00c4\u00d6\u00dc]\S+/g) || []).length < 3)); };
        for (k = 0; k < L.length; k++) {
          var x6 = L[k]; if (!SMALL(x6) || LINK.test(x6) || LIST.test(x6) || /\t|\|/.test(x6)) continue;
          var d6 = x6.match(ANY) || [], t6 = '', y6 = d6.length === 1 ? x6.replace(d6[0], ' ; ') : x6; if (d6.length > 1) continue;
          y6 = y6.replace(/(?:^|[\s,(])(?:mo|di|mi|do|fr|sa|so)\s?(?:-|\u2013|bis)\s?(?:mo|di|mi|do|fr|sa|so)(?=[\s,;)]|$)/g, ' ; ').replace(/\([^)]*\)/g, ' ').replace(/!+/g, ' ');
          var p6 = y6.split(/\.{2,}|[.?;:](?=\s|$)|\n/), who6 = (x6.match(/(?:for )?\d{1,2}\s*(?:people|pers\S*|erwachsene|leute)/) || [])[0] || '', out6 = [], sure6 = true;
          p6.forEach(function (z) {
            var c = CITY1.exec(z.trim()); if (c && c[0].length === z.trim().length) { t6 = z.trim(); return; }
            if (!t6 && (c = townIn(z)) && !/\s(?:oder|od|o|u|und|bzw|sonst)\s/.test(z)) t6 = c;
            var many = z.split(/\s*,\s*|\s+(?:oder|od|o|u|und|bzw|vs|sonst)\.?\s+(?:(?:sonst|auch|noch|evtl|vielleicht|dann)\s+)?/), got = [];
            many.forEach(function (w) {
              w = w.trim().replace(/\s+(?:w\u00e4r|w\u00e4re|ist|sind|klingt|sieht|gef\u00e4llt|kostet|hat|passt|geht|was|wie|welches|kannst|k\u00f6nnt|for \d)(?![a-z\u00e4\u00f6\u00fc\u00df]).*$/, '').replace(/^.*(?:^|\s)(?:meint|finde?|nehmen|h\u00e4tte|w\u00e4r|w\u00e4re|zwischen|gern|gerne|vielleicht|evtl)\s+/, '').replace(/^(?:der|die|das|den|dem|im|ins|ein|auch|noch|sonst|entweder)\s+(?=\S+)/, '').trim();
              var i6 = /^(.{3,40}?)\s+(?:in|bei)\s+([a-z\u00e4\u00f6\u00fc\u00df][^,]{2,28})$/.exec(w), t = i6 ? i6[2] : ''; if (i6) w = i6[1]; if ((c = CITY1.exec(w.replace(/^(?:in|nach|f\u00fcr)\s+/, ''))) && c[0].length === w.replace(/^(?:in|nach|f\u00fcr)\s+/, '').length) { if (/^(?:in|nach|f\u00fcr)\s/.test(w)) t6 = t6 || c[0]; return; } if (!w) return;
              if (/^(?:beide[sr]?|alle[s]?|jeweils|zusammen|insgesamt)$/.test(w)) return; if (CHAT0.test(w) || w.split(/\s+/).length > 5 || !/[a-z\u00e4\u00f6\u00fc\u00df]{3}/.test(w) || /^\d|\d\s*(?:\u20ac|eur|pers|people)|^(?:for|wg|wegen)\s/.test(w)) return; got.push({ h: w, t: t });
            });
            if (got.length > 1 || (got.length && (names(got[0].h) || got[0].t))) out6 = out6.concat(got); else if (got.length && names(z)) sure6 = false;
          });
          if (!out6.length && t6 && d6.length && !/[a-z\u00e4\u00f6\u00fc\u00df]{3}/.test(y6.toLowerCase().replace(t6.toLowerCase(), '').replace(/\d+\s*(?:people|pers\S*|erwachsene|leute)|(?:^|\s)(?:for|ab|in|vom|von|nach)(?=\s)/g, ' '))) { L[k] = 'hotels in ' + t6 + ', ' + one(d6[0]) + (who6 ? ', ' + /\d+/.exec(who6)[0] + ' people' : '') + ':'; continue; }
          if (!out6.length || !sure6 || (out6.length < 2 && !names(out6[0].h) && !out6[0].t)) continue;
          var towns6 = out6.map(function (y) { return y.t; }).filter(Boolean); if (towns6.length === 1 && out6.length > 1) { if (d6.length) t6 = towns6[0]; out6.forEach(function (y) { y.t = d6.length ? '' : towns6[0]; }); }
          L[k] = (d6.length || t6 || who6 ? (t6 ? 'hotels in ' + t6 + (d6.length || who6 ? ', ' : '') : d6.length || who6 ? 'Dates: ' : '') + d6.map(one).concat(who6 ? [who6.replace(/^for /, '')] : []).join(', ') + (t6 ? ':' : '') + '\n' : '') + out6.map(function (y) { return y.h + (y.t ? ', ' + y.t : ''); }).join('\n');
        }
        for (k = 0; k < L.length; k++) if ((m = /^hotels in ([^,:\d]+), .*\d.*:$/.exec(L[k].split('\n')[0]))) for (q0 = k + 1; q0 < L.length; q0++) if (L[q0].split('\n')[0] === 'hotels in ' + m[1] + ':') L[q0] = L[q0].split('\n').slice(1).join('\n');
        if (L.some(function (z) { return /\n/.test(z); })) { var L1 = [], R1 = []; L.forEach(function (z, n) { var q9 = z.split('\n'); q9.forEach(function (q) { L1.push(q); R1.push(q9.length > 1 ? q : R[n]); }); }); L.length = 0; L1.forEach(function (z) { L.push(z); }); R.length = 0; R1.forEach(function (z) { R.push(z); }); }
        var COUNT = new RegExp('(?:^|[^\\w\u00e4\u00f6\u00fc\u00df.,])(\\d{1,2}|eine|zwei|drei|vier|f\u00fcnf|sechs|sieben)\\s+(?:n\u00e4chten?|nacht|\u00fcbernachtung(?:en)?|nights?)(?![a-z\u00e4\u00f6\u00fc\u00df])', 'gi'), SPAN = new RegExp('(\\d{1,2})(?: (' + EN12.join('|') + '))?(?: 20\\d\\d)?,? to (\\d{1,2}) (' + EN12.join('|') + ')( 20\\d\\d)?', 'g');
        var spans = function (t) { return t.match(SPAN) || []; }, counts = function (t) { return (t.match(COUNT) || []).map(function (z) { return z.replace(/^[^\w\u00e4\u00f6\u00fc\u00df]/, ''); }); };
        var agree = function (kd, kn) {
          var sp = new RegExp(SPAN.source).exec(L[kd]), w = counts(L[kn])[0], n = /\d+/.test(w) ? +/\d+/.exec(w)[0] : ['', 'eine', 'zwei', 'drei', 'vier', 'f\u00fcnf', 'sechs', 'sieben'].indexOf(w.toLowerCase().split(/\s/)[0]);
          var m2 = EN12.indexOf(sp[4]), m1 = sp[2] ? EN12.indexOf(sp[2]) : m2, y = +(sp[5] || 2027), out = Date.UTC(y, m2, +sp[3]), len = Math.round((out - Date.UTC(m1 > m2 ? y - 1 : y, m1, +sp[1])) / 864e5);
          if (n === len || n < 1) return;
          if (n === len + 1 && /\d\.?\s*(?:[a-z\u00e4\u00f6\u00fc]+\.?\s*)?(?:und|&|\+|\/)\s*(?:(?:mo|di|mi|do|fr|sa|so)\S*\s+)?\d/i.test(R[kd])) { var d = new Date(out + 864e5); L[kd] = L[kd].replace(sp[0], sp[1] + (sp[2] || d.getUTCMonth() !== m2 ? ' ' + EN12[m1] : '') + ' to ' + d.getUTCDate() + ' ' + EN12[d.getUTCMonth()] + (sp[5] ? ' ' + d.getUTCFullYear() : '')); return; }
          L[kd] = L[kd].replace(sp[0], sp[1] + ' ' + EN12[m1] + (sp[5] || '')); L[kn] = L[kn].replace(w, ' ');
        };
        var kD = [], kN = [];
        for (k = 0; k < L.length; k++) { m = spans(L[k]).length; q0 = counts(L[k]).length; for (var k9 = 0; k9 < m; k9++) kD.push(k); for (k9 = 0; k9 < q0; k9++) kN.push(k); if (m === 1 && q0 === 1) agree(k, k); }
        if (kD.length === 1 && kN.length === 1 && kD[0] !== kN[0]) agree(kD[0], kN[0]);
        for (k = 0; k < L.length; k++) if (/\d|zwei|drei|vier/i.test(L[k]) && !names(L[k]) && !L[k].match(ANY) && !LINK.test(L[k]) && !/[|\t]/.test(L[k]) && (/(?:^|[^a-z\u00e4\u00f6\u00fc\u00df])(?:bis zu|max\S*|mind\S*|h\u00f6chstens|ab|je|pro)\s+(?:\d{1,2}|zwei|drei|vier|f\u00fcnf|sechs)\s+(?:personen|erwachsene[nr]?|g\u00e4ste[n]?|leute|people)(?![a-z\u00e4\u00f6\u00fc\u00df])/i.test(L[k]) || /(?:zimmer|suite|apartment|studio|dz|ez)\S*\s+(?:bis|fasst|fassen|hat platz f\u00fcr|haben platz f\u00fcr|bietet platz f\u00fcr|f\u00fcr bis zu)\s/i.test(L[k]) || (/\?\s*$/.test(L[k]) && /^\W*(?:reist|seid|fahrt|kommt|wie viele?|brauchst du|braucht ihr)\s/i.test(L[k])) || /^\W*(?:letztes|voriges|vergangenes)\s(?:jahr|mal)\swaren\s[^.!?]*[.!]?\s*$/i.test(L[k]))) L[k] = '';
        for (k = 0; k < L.length; k++) if (/^\W*(?:wer|mit dabei|dabei|reisende|teilnehmer(?:innen)?|mitreisende|es (?:fahren|kommen) mit)\s*:\s*[A-Z\u00c4\u00d6\u00dca-z\u00e4\u00f6\u00fc\u00df]/i.test(L[k]) && !names(L[k]) && !L[k].match(ANY) && !/[|\t]/.test(L[k])) L[k] = '';
        for (k = 0; k < L.length; k++) if (!names(L[k]) && !LIST.test(L[k]) && !L[k].match(ANY) && !/[|\t]/.test(L[k]) && (m = L[k].match(/(?:^|[^\w\u00e4\u00f6\u00fc\u00df])(?:\d{1,2}|zwei|drei|vier)\s+(?:erwachsene|personen|kinder|doppelzimmer|einzelzimmer|zimmer)(?![a-z\u00e4\u00f6\u00fc\u00df])/gi)) && L[k].replace(/\d{1,2}\s+\S+/g, '').replace(/[^A-Za-z\u00e4\u00f6\u00fc\u00df]/g, '').length > 4 && !townIn(L[k])) L[k] = m.map(function (z) { return z.replace(/^[^\w\u00e4\u00f6\u00fc\u00df]/, ''); }).join(', ');
        var DAY1 = '(?:' + DAYE0 + ')(?!\\s*,? to )', NOSTAY = [
          '(?:[(,;]\\s*|\\s+[-\u2013]\\s+|^\\W*)(?:preis\\S*\\s+)?(?:stand|abgerufen|erstellt|gepr\u00fcft|aktualisiert|gebucht|reserviert|bestellt|angefragt|buchungsdatum|buchungstag|bestelldatum|rechnungsdatum)\\s*:?\\s*(?:(?:am|vom|den)\\s+)?' + DAY1 + '(?:\\s*,?\\s*\\d{1,2}[:.]\\d\\d(?: uhr)?)?\\)?',
          '(?:[(,;]\\s*|\\s+[-\u2013]\\s+|^\\W*)(?:[^,;()\\n\\d]{0,30}\\s)?(?:\\S*storn\\S*|zahlbar|\\S*zahlung|option|reserviert|\\S*kontingent|g\u00fcltig|buchbar|angebot|\\S*frist|anmeld\\S*|abruf\\S*|r\u00fcckmeldung|buchen|bescheid)(?:\\s[^,;()\\n\\d]{0,24})?\\s*:?\\s*(?:bis|vor)(?:\\s+(?:zum|dem|sp\u00e4testens))?\\s+' + DAY1 + '\\)?',
          '(?:[(,;]\\s*|\\s+[-\u2013]\\s+|^\\W*)(?:bis|vor)(?:\\s+(?:zum|dem|sp\u00e4testens))?\\s+' + DAY1 + '\\s+(?:noch\\s+)?(?:kostenlos|kostenfrei|gratis|frei|storn\\S*|buchbar|zahlbar|g\u00fcltig|reserviert)[^,;()\\n]{0,30}\\)?'].map(function (r) { return new RegExp(r, 'gi'); });
        for (k = 0; k < L.length; k++) {
          if (LINK.test(L[k])) continue;
          L[k] = L[k].replace(/^(\W*)KW\s?\d{1,2}\s*[:,\u2013-]\s*/i, '$1'); if (names(L[k])) L[k] = L[k].replace(/[\s,(]+(?:mo|di|mi|do|fr|sa|so)\.?\s?(?:-|\u2013|bis)\s?(?:mo|di|mi|do|fr|sa|so)\.?\)?(?=\W*$)/i, '');
          L[k] = L[k].replace(/^([^?]{10,}[^?\s])\s*\?\s+(?=\S)/, function (m0, w) { return !names(w) && names(L[k].slice(m0.length)) && (w.match(ANY) || townIn(w)) ? w + ': ' : m0; }).replace(new RegExp(',\\s*(?:' + X.lands + ')(?=\\s*(?:[.,;:)(]|$))', 'gi'), '');
          L[k] = L[k].replace(/^[^?\d]{5,110}\?\s+(?=\S)/, function (m0) { return names(m0) || !/\d/.test(L[k].slice(m0.length)) ? m0 : ''; });
          NOSTAY.forEach(function (r) { L[k] = L[k].replace(r, function (m0, at, all) { return names(m0) ? m0 : /^\W*$/.test(all.slice(0, at)) && /^\s*[,:]/.test(all.slice(at + m0.length)) ? '' : ''; }); });
          if (!/[A-Za-z0-9\u00c0-\u024f]/.test(L[k])) L[k] = L[k].replace(/^\W*$/, '');
          m = new RegExp('^(.*?\\S)[\\s,(]+(?:entweder\\s+)?(?:(?:vom|am)\\s+)?(' + RANGE + ')\\s*,?\\s*(?:oder|bzw\\.?|alternativ)\\s+(?:(?:vom|am)\\s+)?(' + RANGE + ')\\W*$', 'i').exec(L[k]); if (m && names(m[1]) && !m[1].match(ANY)) { var y9 = / 20\d\d$/.exec(m[3]); L[k] = m[1] + ', ' + m[2] + (y9 && !/20\d\d/.test(m[2]) ? y9[0] : '') + '\n' + m[1] + ', ' + m[3]; continue; }
          if (names(L[k])) L[k] = L[k].replace(/^\s*(?:[\ud83c-\ud83e][\udc00-\udfff]|[\u2190-\u2bff\ufe0f\u200d])+\s*/, '').replace(/^\W*(?:mein(?:e)?|unser(?:e)?)\s+(?:tipp|favorit|empfehlung|wahl)\s*:\s*/i, '')
            .replace(/([.!;])\s+(?:alternativ|oder|sonst|au\u00dferdem|zus\u00e4tzlich|ansonsten|zweite wahl|plan b|auch (?:gut|sch\u00f6n|m\u00f6glich))\s*[:,]?\s+(?=(?:das |dem )?Hotel\s)/gi, '\n').replace(/(^|\s)(?:das|dem|den|im|ins|des)\s+(?=(?:Hotel|Hostel|Motel)\s+[A-Z\u00c4\u00d6\u00dc0-9])/g, '$1').replace(/([.!])\s+[^.!?\d]{4,60}\?\s*$/, function (m0, z) { return names(m0) ? m0 : z; });
          L[k] = L[k].replace(/\s*\(([A-Z\u00c4\u00d6\u00dc][^\s,()\d]*(?:[ -][^\s,()\d]+){0,2}),[^()]*\)/g, function (m0, w) { var c = CITY1.exec(w); return c && c[0].length === w.length && !m0.match(ANY) ? ', ' + w : m0; });
          if (names(L[k])) L[k] = L[k].replace(/^[^A-Za-z0-9\u00c0-\u024f]*((?:[a-z\u00e4\u00f6\u00fc\u00df]|(?:F\u00fcr|Zum|Zur|Am|Im|Mit|Ohne|Beste[srn]?|G\u00fcnstigste[srn]?|Sch\u00f6nste[srn]?|Unser[e]?|Mein[e]?|Alternative|Tipp|Favorit|Preis-Leistung\S*|Top-Tipp|Geheimtipp)(?![A-Za-z\u00c0-\u024f]))[^:\d|*]{0,45}):\s*(?:\*\*)?\s*(?=(?:(?:das|dem) )?(?:[A-Z\u00c4\u00d6\u00dc]\S+ )?(?:Hotel|H\u00f4tel|Hostel|Hostal|Motel)\s)/, function (m0, w) { return names(w) || CITY1.test(w) || new RegExp('^(?:' + X.incoming + '|' + X.out + ')', 'i').test(w) ? m0 : ''; });
          if ((L[k].match(/\*\*/g) || []).length % 2) L[k] = L[k].replace(/\*\*/g, '');
          L[k] = L[k].replace(/\s*\(([A-Z\u00c4\u00d6\u00dc][^\s,()\d]*(?:[ -][^\s,()\d]+){0,2})\)/g, function (m0, w) { var c = CITY1.exec(w); return c && c[0].length === w.length ? ', ' + w : m0; }).replace(/^\W*alternativen? (?:zu|zum|f\u00fcr)\s[^\d]*[?:]\s*$/i, 'Hotels:').replace(/^(\W*)(?:(?:reise)?(?:daten?|datum|termin|zeitraum|zeit)|wann)\s*[:=]?\s+(?=\d{1,2} )/i, '$1Dates: ')
            .replace(new RegExp('^\\W*(?:(?:f\u00fcr|in)\\s+)?(?:jeweils|alle(?:\\s+(?:zwei|drei|vier|f\u00fcnf|\\d))?(?:\\s+hotels)?(?:\\s+jeweils)?|beide(?:\\s+hotels)?|\u00fcberall)\\W*\\s(?=' + RANGE + '\\W*$)', 'i'), 'all ')
            .replace(new RegExp('^\\W*(?:jeweils|alles?|alle(?:\\s+(?:zwei|drei|vier|f\u00fcnf|\\d))?(?:\\s+hotels)?(?:\\s+jeweils)?|beide(?:\\s+hotels)?)\\W*\\s(?=' + RANGE + '\\W+(?:\\d{1,2}|zwei|eine?|drei|vier)\\s+(?:erwachsene|personen|person|g\u00e4ste|people|adults|zimmer|doppelzimmer))', 'i'), 'Dates: ');
          if ((m = L[k].match(ANY)) && m.length === 1 && !/ to /.test(m[0])) L[k] = L[k].replace(/(^|[\s(,])(eine|1|zwei|2)\s+wochen?(?=[\s,.):]|$)/i, function (m0, a, n) { return a + (/^(?:zwei|2)$/i.test(n) ? '14' : '7') + ' N\u00e4chte Urlaub'; });
        }
        for (k = 0; k < L.length; k++) if (/^\W*(?:(?:vielen|besten|lieben|herzlichen|tausend|schon mal|schonmal)\s+)*(?:dank\S*|(?:viele|liebe|beste|herzliche|sch\u00f6ne|sonnige|freundliche)\s+gr\u00fc\u00dfe?|mit (?:freundlichen|besten|lieben) gr\u00fc\u00dfen|gru\u00df|gr\u00fc\u00dfe|lg|vg|mfg|ciao|tsch\u00fcss|bis (?:bald|dann|sp\u00e4ter))(?![A-Za-z0-9\u00c0-\u024f])[^\d]*$/i.test(L[k]) && !names(L[k]) && L[k].length < 90) {
          L[k] = ''; for (q0 = k + 1; q0 < L.length && !/\S/.test(L[q0]); q0++); if (q0 < L.length && !names(L[q0]) && !/[\d:|]/.test(L[q0]) && L[q0].trim().split(/\s+/).length < 5 && !L.slice(q0 + 1).join('').trim()) L[q0] = '';
        }
        for (k = 0; k < L.length - 1; k++) if (/[a-z\u00e4\u00f6\u00fc\u00df]:\s*$/.test(L[k]) && !LIST.test(L[k]) && names(L[k]) && L[k].split(/\s+/).length > 8 && names(L.slice(k + 1).join('\n').trim().split('\n')[0]) && (m = L[k].split(/,\s+/).filter(function (z) { return !names(z); }).join(', ')) && m.match(ANY)) L[k] = m;
        var AT = /(?:^|[\s,:(])((?:(?!(?:Das|Dem|Den|Im|Ein|Vom|Zum|F\u00fcr|Und|Oder|Welches|Unser|Mein) )[A-Z\u00c4\u00d6\u00dc][a-z\u00e4\u00f6\u00fc\u00df]+ )?(?:[A-Z\u00c4\u00d6\u00dc]?[a-z\u00e4\u00f6\u00fc\u00df]*[Hh]otel|H\u00f4tel|Hostel|Motel|Pension|Gasthof|Gasthaus)\s+[A-Z\u00c4\u00d6\u00dc0-9])/g, ASKS = /^\W*(?:(?:hallo|hi|hey|bitte|super|danke|ok|okay|also|guten \S+|moin)\W+(?:\S+\W+)?)?(?:vergleich\S*|kannst|k\u00f6nntest|k\u00f6nnen|k\u00f6nnt|ich|wir|was|wie|welche[srn]?|such\S*|gibt|find\S*|zeig\S*|schau\S*|pr\u00fcf\S*|check\S*|hat|habt|haben|ist|sind|lohnt|bitte|brauch\S*|preise?|es|mich|uns|meine?|unsere?|zur|zu|gerne|\u00fcberleg\S*|schwank\S*)(?![A-Za-z0-9\u00c0-\u024f-])/i;
        var PROSE0 = /^\W*(?:guten \S+|sehr geehrte\S*|hallo|hi|hey|das hotel|k\u00f6nn\S*|w\u00fcrd\S*|m\u00f6cht\S*|woll\S*|h\u00e4tt\S*|hab\S*|f\u00fcr)(?![A-Za-z0-9\u00c0-\u024f])|(?:^|\s)(?:vergleichen|gef\u00e4llt|gefallen|w\u00e4re[n]?|klingt|kostet|\u00fcberlege\S*|schwanke\S*|entscheiden|empfehlen|empfehle|nehmen|gefunden|rausgesucht)(?![A-Za-z0-9\u00c0-\u024f])/i, VERB0 = /\s+(?:gef\u00e4llt|gefallen|w\u00e4re[n]?|ist|sind|klingt|klingen|sieht|sehen|hat|haben|liegt|liegen|kostet|kosten|war|finde|finden|w\u00fcrde|steht|stehen|scheint|kommt|kommen|passt|geht|bietet)(?:\s.*)?$/;
        for (k = 0; k < L.length; k++) {
          if (LINK.test(L[k]) || LIST.test(L[k]) || /\t|\|/.test(L[k])) continue;
          var x0 = L[k].replace(/\*\*/g, ''), at0 = [], d0 = x0.match(ANY) || []; x0.replace(AT, function (m0, w, i) { at0.push(i + m0.length - w.length); return m0; });
          if (at0.length > 1 && d0.length === at0.length) {
            var own2 = at0.map(function (i, n) { return x0.slice(i, at0[n + 1] || x0.length).replace(/[\s,;]*(?:(?:und|oder|sowie)\s+)?(?:(?:das|dem|den|im)\s+)?$/i, ''); });
            if (own2.every(function (z) { return (z.match(ANY) || []).length === 1; }) && !new RegExp(DAYE0).test(x0.slice(0, at0[0]))) { L[k] = own2.join('\n'); continue; }
          }
          var lead = at0.length ? x0.slice(0, at0[0]) : ''; if (!at0.length || d0.length > 1 || !(ASKS.test(x0) || PROSE0.test(x0)) || !/\S/.test(lead) || (at0.length < 2 && !d0.length)) continue;
          var from0 = /(?:,|\s(?:und|oder|sowie))\s*$/.test(lead) && /:\s+(?=[A-Z\u00c4\u00d6\u00dc][^:]*$)/.exec(lead); if (from0) { at0[0] = from0.index + from0[0].length; lead = x0.slice(0, at0[0]); }
          var tail0 = x0.slice(at0[0]).replace(new RegExp('[\\s,(]*(?:(?:vom|von|am|ab|f\u00fcr den|f\u00fcr|den|zwischen)\\s+)?(?:' + RANGE + '|' + DAYE0 + ')\\)?'), ' . '), say0 = tail0.split(/\s*[.!?]\s+|\s*[.!?:]\s*$/), P0 = [], T0 = '', ok0 = true, more0 = '';
          say0.forEach(function (z) {
            z = z.replace(/(?:\s+(?:nicht|gerade|mal|bitte|noch|zu|gerne))*\s+(?:entscheiden|vergleichen|checken|pr\u00fcfen|anschauen|ansehen|buchen|nehmen|suchen|finden|nachschauen|gegen\u00fcberstellen|gefunden|rausgesucht|ausgesucht|im blick|im auge|zur (?:wahl|auswahl)|in (?:der|die) (?:engeren? )?(?:wahl|auswahl))\s*$/i, '');
            if (!/\S/.test(z)) return; if (!names(z)) { more0 += ' ' + z; return; }
            z.replace(/\s+(?:f\u00fcr|mit|bei)\s+(?:\d|zwei|drei|vier|je)[^,]*$/i, function (m0) { more0 += ' ' + m0; return ''; }).replace(/\s+(?:f\u00fcr|mit|bei)\s+(?:\d|zwei|drei|vier|je)[^,]*$/i, '').split(/\s*[,;]\s*|\s+(?:und|oder|sowie|vs\.?|gegen)\s+/).forEach(function (w) {
              w = w.replace(/^(?:plan [a-d]|alternativ|als alternative|erstens|zweitens|drittens|entweder|eventuell|vielleicht|vor allem)\s*:?\s+/i, '').replace(/^(?:das|dem|den|im|mit|dann|noch|auch)\s+/i, '').replace(/^[^,]{2,40}?\s(?:das|dem|den|im)\s+(?=Hotel\s)/, '').trim(); if (!w) return; w = names(w.replace(VERB0, '')) ? w.replace(VERB0, '') : w; var c = CITY1.exec(w), i2 = /^(.*\S)\s+in\s+([A-Z\u00c4\u00d6\u00dc]\S*(?: [A-Z\u00c4\u00d6\u00dc]\S*)?)$/.exec(w);
              if (c && c[0].length === w.length && P0.length) { P0[P0.length - 1].t = w; return; }
              if (i2 && !NOTOWN.test(i2[2])) { P0.push({ h: i2[1], t: i2[2] }); return; }
              if (names(w) || ((at0.length > 1 || from0) && /^[A-Z\u00c4\u00d6\u00dc]\S*\s+\S/.test(w) && w.split(' ').length < 6)) P0.push({ h: w, t: '' }); else ok0 = false;
            });
          });
          if (!ok0 || !P0.length || P0.some(function (y) { return y.h.split(' ').length > 7; })) continue;
          var last0 = P0[P0.length - 1]; if (last0.t && P0.slice(0, -1).every(function (y) { return !y.t; })) { T0 = last0.t; P0.forEach(function (y) { y.t = T0; }); }
          if (!T0) { T0 = townIn(more0) || townIn(lead); P0.forEach(function (y) { y.t = y.t || T0; }); }
          var who0 = ((lead + ' ' + more0).match(new RegExp('(?:\\d{1,2}|' + X.count.slice(1).join('|') + ')\\s*(?:' + X.night + '|' + X.who.map(function (w) { return w[0]; }).join('|') + '|people)' + TE, 'gi')) || []);
          L[k] = (d0.length || who0.length ? (d0.length ? 'Dates: ' : '') + d0.map(function (d) { return one(d); }).concat(who0).join(', ') + '\n' : '') + P0.map(function (y) { return y.h + (y.t && !new RegExp(TB + y.t + TE, 'i').test(y.h) ? ', ' + y.t : ''); }).join('\n'); town = town || T0;
        }
        for (k = 0; k < L.length; k++) if (!LINK.test(L[k]) && !LIST.test(L[k]) && !/[|\t]/.test(L[k]) && (m = new RegExp('(?:[Hh]otels?|[Hh]\u00e4usern?|[Uu]nterk\u00fcnften?|[Aa]dressen|[Oo]ptionen|[Ll]odges|[Rr]iads|[Rr]esorts|[Pp]ensionen|[Hh]ostels|(?:^|\\s)(?:f\u00fcr|wegen))\\s+(?:in\\s+)?' + TOWNW + '(?:\\s+[a-z\u00e4\u00f6\u00fc\u00df]{3,14}){0,3}(?:\\s*[,(]\\s*' + RANGE + '\\)?)?\\s*[:\\u2013-]\\s*((?:(?:dem|der|den|das|die|vom|im|am)\\s+)?[A-Z\u00c0-\u00de0-9][^.!?:\\d]{5,140})(?:[.!?]|$)').exec(L[k].replace(/\*\*/g, ''))) && townOf(m[1]) && (L[k].match(ANY) || []).length < 2 && !L.some(function (z, n) { return n !== k && (names(z) || LIST.test(z)); })) {
          var list9 = m[2].split(/\s*(?:[\ud83c-\ud83e][\udc00-\udfff]|[\u2600-\u27bf]|\s(?:was meinst|was denkst|kannst|k\u00f6nntest|welches))/)[0].split(/\s*,\s*(?:und\s+|oder\s+|sowie\s+)?|\s+(?:und|oder|sowie|&(?=\s+(?:dem|der|das|die)\s))\s+/).map(function (z) { return z.replace(/^(?:dem|der|den|das|die|vom|im|am|zum)\s+(?=[A-Z\u00c0-\u00de0-9])/, '').trim(); }).filter(Boolean);
          if (list9.length > 1 && list9.every(function (z) { return /^[A-Z\u00c0-\u00de0-9]/.test(z) && z.split(/\s+/).length < 7 && !NOUN.test(z) && !townOf(z); })) { var d9 = L[k].match(ANY); L[k] = ''; L[k] = 'hotels in ' + m[1] + (d9 ? ', ' + one(d9[0]) : '') + ':\n' + list9.map(function (z) { sure1.push(z); return '- ' + z; }).join('\n'); }
        }
        var PLACE9 = /(?:bar|restaurant|caf\u00e9|terrasse|pool|spa|park|museum|br\u00fccke|platz|stra\u00dfe|viertel|strand|kirche|dom|markt|bahnhof|club|lounge|k\u00fcche|garten|halle|turm|burg|palast|altstadt|lage|insel|region|metro|bahn)$/i;
        var CALLED = /(?:^|[\s(])((?:(?:Romantik|Grand|Park|Boutique|Design|Familien|Wellness|Sport|Berg|Kur|Strand|Natur|Best Western|Golden Tulip)\s)*(?:(?!(?:und|oder|sowie|das|dem|den|der|die|im|am|vom|ein|noch|auch|dann|mit|bei|f\u00fcr|ist|gegen|sonst|zum|war|ins|dir|mir|euch|uns|sich|besonders|unbedingt|eher|lieber|etwa|klar|direkt|allem|beispiel|sch\u00f6ne|beim|hotel|vom|w\u00e4re|ganz|ihr|wir|ihnen|es|er|sie|man|nur|so|ab|an|auf|aus|vor|nach|\u00fcber|unter)\s)[a-z0-9]{2,12}\s|[A-Z\u00c4\u00d6\u00dc][a-z\u00e4\u00f6\u00fc\u00df]+(?:es|er|e|el|le)\s)?(?:(?:[A-Z\u00c4\u00d6\u00dc][a-z\u00e4\u00f6\u00fc\u00df]+)?[Hh]otel|Hostel|Motel|Pension|Gasthof|Gasthaus)(?:\s+(?:am|an der|im|in der|zum|zur|zu den|der|die|das|den|de|del|di|du|des|la|le)(?=\s+[A-Z\u00c4\u00d6\u00dc]))?(?:\s+(?!(?:Danach|Dann|Dort|Es|Das|Die|Der|Wenn|Moderner|Sehr|Und|Oder)\s)[A-Z\u00c4\u00d6\u00dc0-9][\w\u00c0-\u024f\u2019'&-]*(?:\.(?=\s[A-Z\u00c4\u00d6\u00dc]))?)+|(?:Motel One|Premier Inn|Ibis|Mercure|Novotel|Steigenberger|Maritim|Dorint|Leonardo|Lindner|Kempinski|Hilton|Marriott|Radisson|Meininger)(?:\s+[A-Z\u00c4\u00d6\u00dc][\w\u00c0-\u024f\u2019'&-]*)+|(?:(?!(?:Das|Die|Der|Den|Im|Am|Ein|Eine|Kein|Kein|Wenn|F\u00fcr|Mein|Unser|Dieses|Jedes|Und|Oder|Beim|Vom|Zum|Ihr|Euer|Welches)\s)[A-Z\u00c4\u00d6\u00dc][\w\u00c0-\u024f\u2019'&-]+\s){1,3}(?:Hotel|Hostel|Inn|Palace|Lodge|Resort|Suites|[A-Z\u00c4\u00d6\u00dc][a-z\u00e4\u00f6\u00fc\u00df]+hotel)(?![\w\u00c0-\u024f-])(?!\s+[A-Z\u00c4\u00d6\u00dc]))/g;
        for (k = 0; k < L.length; k++) {
          var x7 = L[k].replace(/\*\*/g, ''); if (LINK.test(x7) || LIST.test(x7) || (/:\s([^!?]*,[^!?]*)/.test(x7) && names(/:\s([^!?]*,[^!?]*)/.exec(x7)[1].split(/[a-z\u00e4\u00f6\u00fc\u00df]{3}\.\s/)[0])) || /\t|\|/.test(x7) || x7.length < 110 || (x7.match(/[a-z\u00e4\u00f6\u00fc\u00df)][.!?]\s+[A-Z\u00c4\u00d6\u00dc]/g) || []).length < 1) continue;
          var part7 = x7.split(/([.!?])\s+(?=[A-Z\u00c4\u00d6\u00dc])/).filter(function (z) { return z.length > 1; }), found7 = [], lost7 = [], d7 = x7.match(ANY) || [], here = '', legs7 = 0;
          part7.forEach(function (z) {
            var t = townIn(z), d = (z.match(ANY) || [])[0] || '', hs = [], stay = new RegExp('(?:\\d|eine|zwei|drei|vier|f\u00fcnf)\\s+(?:n\u00e4chte|nacht)', 'i').test(z); if (t && !here) here = t; if (stay || d) legs7++;
            z.replace(CALLED, function (m0, h) { hs.push(h.trim()); return m0; });
            z.replace(new RegExp('(?:[Ss]chau(?:t|en Sie)?\\s+(?:dir|euch|sich)\\s+(?:auch\\s+|mal\\s+|unbedingt\\s+)?|[Ee]mpfehle ich (?:dir |euch |Ihnen )?|[Nn]immst? du |[Nn]imm )(?:das|die|den)\\s+(' + ANYNAME + ')', 'g'), function (m0, h) { if (!NOUN.test(h) && !isTown(h) && !hs.some(function (x) { return x.indexOf(h) >= 0 || h.indexOf(x) >= 0; })) hs.push(h.trim()); return m0; });
            z.replace(new RegExp('(?:^|\\s)(?:das|die|den|der|dem|im)\\s+(' + ANYNAME + ')\\s+(?:ans Herz|(?:dir |euch |Ihnen )?empfehlen|eine (?:sehr |besonders )?(?:gute|sch\u00f6ne|tolle|solide|feine|hervorragende|prima)|ein (?:sehr |besonders )?(?:guter|sch\u00f6ner|toller|hei\u00dfer)|die (?:beste|richtige|erste|bessere)|genau richtig|gut aufgehoben|einen Blick wert|einen Besuch wert)', 'g'), function (m0, h) { if (!NOUN.test(h) && !isTown(h) && !hs.some(function (x) { return x.indexOf(h) >= 0 || h.indexOf(x) >= 0; })) hs.push(h.trim()); return m0; });
            z.replace(new RegExp('(?:^|\\s)(?:Das|Die|Der|das|die|der)\\s+(' + ANYNAME + ')\\s+(?:liegt|ist|bietet|punktet|\u00fcberzeugt|gilt|eignet|befindet|besticht|hat)(?=\\s)', 'g'), function (m0, h) { if (!NOUN.test(h) && !isTown(h) && !PLACE9.test(h) && (h.split(/\s+/).length > 1 || names(h)) && !hs.some(function (x) { return x.indexOf(h) >= 0 || h.indexOf(x) >= 0; })) hs.push(h.trim()); return m0; });
            hs.sort(function (a, b) { return z.indexOf(a) - z.indexOf(b); });
            hs.forEach(function (h) { found7.push({ h: h, t: t, d: d }); }); if (!hs.length && stay && !d) lost7.push(z);
          });
          if (!found7.length || (found7.length < 2 && !lost7.length && d7.length !== 1)) continue;
          var one7 = d7.length === 1 && !lost7.length && legs7 < 2;
          L[k] = found7.map(function (y) { var t = y.t || (one7 || found7.length > 1 ? here : ''), d = one7 ? d7[0] : y.d; return y.h + (t && !new RegExp(TB + t + TE, 'i').test(y.h) ? ', ' + t : '') + (d ? ', ' + one(d) : ''); }).join('\n');
          LOST0 = LOST0.concat(lost7.map(function (z) { return z.trim(); }));
        }
        var open1 = null, before1 = -1; for (k = 0; k < L.length; k++) {
          if (!/\S/.test(L[k])) continue; m = L[k].match(ANY);
          var in2 = new RegExp('^\\W*(?:' + X.incoming + ')\\W+(?:(?:im|in|am|beim)\\s+)?(?=\\S)', 'i').exec(L[k]), out2 = new RegExp('^\\W*(?:' + X.out + ')\\W+(?:(?:im|aus|vom|beim)\\s+)?(?=\\S)', 'i').exec(L[k]);
          if (in2 && !m && names(L[k]) && before1 >= 0) open1 = { k: k, h: L[k].slice(in2[0].length).replace(/\W+$/, ''), d: L[before1].match(ANY)[0], at: before1 };
          else if (out2 && !m && open1 && before1 > open1.k && L[k].toLowerCase().indexOf(open1.h.split(',')[0].toLowerCase()) >= 0) { L[open1.k] = open1.h + ', ' + open1.d + ' to ' + L[before1].match(ANY)[0]; L[open1.at] = L[k] = ''; if (before1 !== open1.at) L[before1] = ''; open1 = null; before1 = -1; }
          else if (m && m.length === 1 && !/ to /.test(m[0]) && !names(L[k]) && L[k].trim().length < 45) before1 = k;
        }
        for (k = 0; k < L.length; k++) {
          if (LINK.test(L[k]) || /\t|\|/.test(L[k]) || !(m = L[k].match(ANY)) || m.length !== 1 || !names(L[k]) || !/\s[-\u2013\u2014]\s/.test(L[k])) continue;
          var seg = L[k].replace(m[0], '\u0001').replace(/\*\*/g, '').split(/\s*[,;:|]\s*|\s+[-\u2013\u2014]\s+/).map(function (z) { return z.replace(/^[\s(\u2022*-]+|[\s)]+$/g, ''); }), hs = seg.filter(names), h0 = seg.indexOf(hs[0]);
          if (hs.length !== 1 || /\u0001/.test(hs[0])) continue;
          var t0 = seg.slice(0, h0).filter(function (z) { return /^[A-Z\u00c4\u00d6\u00dc][^\d\u0001]{2,30}$/.test(z) && !new RegExp('^(?:' + X.week + ')$', 'i').test(z) && z.split(' ').length < 4 && !OVERX.test(z); }).pop();
          if (t0) L[k] = hs[0] + ', ' + t0 + ', ' + m[0];
        }
        var ROW9 = new RegExp('^\\W*[^,:.!?]{3,60},\\s*[^,:\\d.!?]{2,40},\\s*(?:vom\\s+)?' + RANGE + '(?:\\s*,\\s*[^,.!?]{2,50}){0,3}\\s*$');
        for (k = 0; k < L.length; k++) if (!item9(L[k]) && !LINK.test(L[k]) && !ROW9.test(L[k]) && !/[\t|\n;]|^\W*(?:hotels in|Dates)/.test(L[k]) && L[k].split(/\s+/).length > 8 && (L[k].match(ANY) || []).length < 2 && !L.some(function (z, n) { return n !== k && (names(z) || item9(z)); })) {
          var in9 = [], ok9 = true, x9 = L[k].replace(/\*\*/g, '').replace(ANY, ' ');
          x9.split(/(?:[!?]|[^\s.]{3,}\.)\s+|:\s+/).length && x9.replace(/([^\s.]{3,}|\d)[.!?]+(?=\s|$)|:\s+/g, '$1\n').split('\n').forEach(function (z) {
            if (!names(z) && !/(?:^|\s)(?:Hof|Haus|Inn|Palace|Lodge)(?:\W|$)/.test(z)) return; var some9 = /(?:^|\s)(?:zur (?:auswahl|wahl)|in (?:der )?(?:engeren )?(?:wahl|auswahl)|in frage)\s+(?:stehen|st\u00fcnden|sind|kommen|k\u00e4men)\s/i.test(z) || /:\s*$/.test(x9.slice(0, x9.indexOf(z))) || new RegExp('(?:^|\\s)(?:Hotel|Hostel|Pension|Gasthof)\\s').test(z);
            z.split(/\s*,\s*|\s+(?:und|oder|sowie|bzw\.)\s+/).forEach(function (w) {
              var q = new RegExp('^(?:.*?[a-z\u00e4\u00f6\u00fc\u00df]\\s+)??(?:(?:[Dd]as|[Dd]ie|[Dd]en|[Dd]em|[Dd]er|[Ii]m|[Zz]um|[Zz]ur|[Ii]ns|[Bb]eim)\\s+)?(' + ANYNAME + '(?:\\s\\d{1,4})?)(?:\\s+in\\s+' + TOWNW + ')?(?:\\s+[a-z\u00e4\u00f6\u00fc\u00df][^A-Z\u00c0-\u00de]*)?$').exec(w.trim()), t = /^(?:auch|ebenfalls|beide|alle)?\s*in\s+(\S.*)$/.exec(w.trim());
              if (t && in9.length && !NOUN.test(t[1])) { in9[in9.length - 1].t = in9[in9.length - 1].t || t[1]; return; } if (!q || NOUN.test(q[1]) || townOf(q[1])) { if (in9.length && /[A-Z\u00c0-\u00de]/.test(w) && !/\d\s*(?:people|pers|erw)/i.test(w)) ok9 = false; return; }
              if (names(q[1]) || /\s(?:Hof|Haus|Inn|Palace|Lodge)$/.test(q[1]) || (some9 && (/\s/.test(q[1]) || /(?:auswahl|wahl|frage)\s+(?:stehen|st\u00fcnden|sind|kommen|k\u00e4men)/i.test(z))) || (/\s(?:das|die|den|zum|im)\s+\S+\s/.test(' ' + w + ' ') && /\s/.test(q[1]))) { some9 = true; in9.push({ h: q[1].trim(), t: q[2] && !NOUN.test(q[2]) && !NOTOWN.test(q[2]) ? q[2] : '' }); }
            });
          });
          if (in9.length < 2 || !ok9) continue; var d10 = L[k].match(ANY), t10 = in9.every(function (y) { return !y.t; }) ? townIn(L[k]) : '';
          L[k] = [d10 || t10 ? (t10 ? 'hotels in ' + t10 + (d10 ? ', ' : '') : 'Dates: ') + (d10 ? one(d10[0]) : '') + (t10 ? ':' : '') : ''].concat(in9.map(function (y) { return '- ' + y.h + (y.t ? ', ' + y.t : ''); })).filter(Boolean).join('\n');
        }
        if (L.some(function (z) { return /\n/.test(z); })) { var L2 = [], R2 = []; L.forEach(function (z, n) { z.split('\n').forEach(function (q) { L2.push(q); R2.push(R[n]); }); }); L.length = 0; R.length = 0; L2.forEach(function (z, n) { L.push(z); R.push(R2[n]); }); }
        for (k = 0; k < L.length; k++) if (names(L[k]) && !L[k].match(ANY)) {
          for (var i1 = -1, o1 = -1, q = k + 1; q < L.length && q < k + 9 && !names(L[q]); q++) { if ((m = L[q].match(ANY)) && m.length === 1 && !/ to /.test(m[0])) { if (new RegExp('^\\W*(?:' + X.incoming + '|von)' + TE, 'i').test(L[q])) i1 = i1 < 0 ? q : -9; if (new RegExp('^\\W*(?:' + X.out + '|bis)' + TE, 'i').test(L[q])) o1 = o1 < 0 ? q : -9; } }
          if (i1 > 0 && o1 > 0) {
            for (q = k + 1; q < Math.min(i1, o1); q++) if (/^\s*(?:\d{4,5}\s+)?[A-Z\u00c4\u00d6\u00dc][^\d:,|*]{2,30}$/.test(L[q])) { if (!new RegExp(TB + L[q].replace(/\d/g, '').trim() + TE, 'i').test(L[k])) L[k] = L[k].replace(/[\s,:]*$/, '') + ', ' + L[q].replace(/\d/g, '').trim(); L[q] = ''; break; } L[k] = L[k].replace(/[\s,:]*$/, '') + ', ' + L[i1].match(ANY)[0] + ' to ' + L[o1].match(ANY)[0]; L[i1] = L[o1] = ''; }
        }
        var m0, own8 = ''; for (k = 0, m = false; k < L.length; k++) {
          if (!/\S/.test(L[k])) continue;
          var sig9 = (/^\s*[-*+\u2022\u2013]\s/.exec(L[k]) || [''])[0], point = /^\s*(?:[-*+\u2022\u2013]|\u2705|\u2714\ufe0f?|\u2b50\ufe0f?)\s+(?!\*\*)/.test(L[k]) && (!/^\s*-/.test(L[k]) || /^\W*[-*+\u2022\u2013\u2014]/.test(R[k]) || !/^\w|^[\u00c0-\u00de]/.test(R[k].trim())), was0 = /^\s*[-*+\u2022\u2013]\s/.test(R[k]);
          if (point && sure1.some(function (w) { return w && L[k].indexOf(w) >= 0; })) { m = true; own8 = was0 ? sig9 : ''; continue; }
          if (point && !names(L[k]) && /^\s*#/.test(R[k]) && (m0 = /,\s*([A-Z\u00c0-\u00de][^,\d]{2,30})\s*$/.exec(L[k])) && townOf(m0[1])) { m = true; continue; }
          if (point && names(L[k])) own8 = was0 ? sig9 : ''; if (!point) own8 = '';
          if (point && sig9 && sig9 === own8 && /^\W*[A-Z\u00c0-\u00de]/.test(L[k]) && L[k].split(/\s+/).length < 6 && !/\s(?:mit|f\u00fcr|ohne|zum|zur|in|am|an|inklusive|inkl)\s|fr\u00fchst\u00fcck|w-?lan|pool|spa(?:\W|$)|wellness|park|sauna|zentral|ruhig|blick|balkon|terrasse|k\u00fcche|(?:^|\W)bar(?:\W|$)|restaurant|lift|aufzug|klima|lage|preis|bewertung|n\u00e4he|minuten|haustier|garten|strand|design|service|storno/i.test(L[k])) continue;
          if (!point) { m = names(L[k]) || /^\s*(?:\d{1,2}[.)]\s+|#+\s+)?\*\*[^*]+\*\*\W*$/.test(L[k]); if (/^\s*[-*+\u2022]\s+\*\*/.test(L[k])) m = true; continue; }
          if (m && !/(?:^|\s)(?:Hotel|Hostel|Motel|Pension|Gasthof|H\u00f4tel)\s+[A-Z\u00c4\u00d6\u00dc0-9]/.test(L[k]) && !/\d/.test(L[k]) && !/^\W*[^:]{2,30}:/.test(L[k])) L[k] = '   - breakfast included';
        }
        for (k = 0; k < L.length; k++) if (!names(L[k]) && !LIST.test(L[k]) && (m = L[k].match(new RegExp(RANGE, 'g'))) && m.length > 1) {
          var legs = [], year2 = (/20\d\d/.exec(L[k]) || [''])[0]; L[k].split(new RegExp('(' + RANGE + ')')).forEach(function (z, n, all) { if (n % 2 && townIn(all[n - 1])) legs.push({ t: townIn(all[n - 1]), d: z + (year2 && !/20\d\d/.test(z) ? ' ' + year2 : '') }); });
          if (legs.length !== m.length) continue; var hit = 0;
          for (var q2 = k + 1; q2 < L.length; q2++) if (names(L[q2]) && !L[q2].match(ANY)) legs.forEach(function (g) { if (new RegExp(TB + g.t + TE, 'i').test(L[q2]) && !L[q2].match(ANY)) { L[q2] = L[q2].replace(/\s*$/, '') + ', ' + g.d; hit++; } });
          if (hit) L[k] = '';
        }
        for (k = 0; k < L.length; k++) {
          var x = L[k]; if (!/\S/.test(x) || LIST.test(x) || LINK.test(x) || /\t|\|/.test(x)) continue;
          var c = /:(?=\s|\*|$)/.exec(x), a = c ? x.slice(0, c.index) : x, b = c ? x.slice(c.index + 1).replace(/^\s*(?:\*\*|__)?\s*/, '') : '', plain = a.replace(/^[^A-Za-z0-9\u00c0-\u024f]+/, '');
          if (names(a) || /\?\s*\S/.test(a)) continue;
          var days = a.match(ANY) || [], sums = (a.match(new RegExp('(?:\\d{1,2}|' + X.count.slice(1).join('|') + ')\\s*(?:' + X.night + '|' + X.who.map(function (w) { return w[0]; }).join('|') + '|people)' + TE, 'gi')) || []), t = townIn(a);
          var over = OVERX.test(a) || (c && (!b || names(b)) && /^(?:f\u00fcr|in|nach|wir|ich|hier|das|diese|folgende|m\u00f6gliche|unsere|meine|zur|zum|am|vom|ab|von|\d)/i.test(plain) && !/^(?:von|ab|bis)\W*$/i.test(plain)) || (/^(?:wir|ich)\s/i.test(plain) && days.length);
          var stays = days.filter(function (d) { return / to /.test(d); }), year1 = (/20\d\d/.exec(days.join(' ')) || [''])[0]; if (stays.length === 1 && days.length > 1) days = [stays[0] + (year1 && !/20\d\d/.test(stays[0]) ? ' ' + year1 : '')]; else if (stays.length > 1) days = [];
          var left9 = t && days.length === 1 && (/ to /.test(days[0]) || /N\u00e4chte/i.test(sums.join())) ? sums.concat(a.match(ANY) || [], [t]).reduce(function (z, w) { return z.replace(w, ' '); }, a) : 'x';
          over = over || (left9 !== 'x' && !/[A-Za-z0-9\u00c0-\u024f]{3}/.test(left9.replace(/(?:^|\s)(?:mo|di|mi|do|fr|sa|so|f\u00fcr|vom|von|bis|am|und|in|mit|nur|je)(?=\W|$)/gi, ' '))) || (left9 !== 'x' && new RegExp('(?:^|\\s)(?:in|um|nach|f\u00fcr|bei|auf)\\s+' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + TE, 'i').test(a) && !/^[A-Z\u00c4\u00d6\u00dc]\S+ [A-Z\u00c4\u00d6\u00dc]\S+,/.test(plain));
          over = over || (c && (!b || names(b) || /^[A-Z\u00c4\u00d6\u00dc]\S*(?:\s+\S+){1,5}\s*$/.test(b)) && days.length === 1 && t) || stays.length > 1;
          if (!over || days.length > 2) continue;
          if (days.length === 1 && / to /.test(days[0])) { var P9 = new RegExp('^(\\d{1,2})(?: ([A-Z][a-z]+))?(?: (20\\d\\d))?,? to (\\d{1,2}) ([A-Z][a-z]+)(?: (20\\d\\d))?$').exec(days[0]), m1 = P9 && EN12.indexOf(P9[2] || P9[5]), m2 = P9 && EN12.indexOf(P9[5]); if (P9) { var nn = Math.round((Date.UTC(2027 + (m2 < m1 ? 1 : 0), m2, +P9[4]) - Date.UTC(2027, m1, +P9[1])) / 864e5); sums = sums.filter(function (z) { return !(new RegExp('(?:' + X.night + ')$', 'i').test(z) && (+(/\d+/.exec(z) || [0])[0] || 1 + X.count.map(function (c) { return new RegExp('^(?:' + c + ')\\s', 'i').test(z); }).indexOf(true)) === nn); }); } }
          days = days.map(one); var B = b.replace(/\W+$/, '').split(/\s*[,;]\s*|\s+(?:und|oder|sowie|vs\.?|gegen|\/|&(?=\s+(?:Hotel|H\u00f4tel)\s))\s+/).filter(Boolean); b = !b ? '' : B.length > 1 && B.every(function (p) { return names(p) || (B.filter(names).length > 1 && /\S\s+\S/.test(p) && !/^(?:Bad|Sankt|St\.|San|Santa) |[a-z\u00e4\u00f6\u00fc\u00df]$|^[a-z\u00e4\u00f6\u00fc\u00df]/.test(p.replace(/[a-z\u00e4\u00f6\u00fc\u00df]+$/, function (w) { return w.toUpperCase(); })) && !(CITY1.exec(p) || [''])[0].length); }) ? '\n' + B.join('\n') : ' ' + b;
          if (t && days.length === 1 && b && b.charAt(0) === ' ' && (names(b) || /^\s*[A-Z\u00c4\u00d6\u00dc]\S*(?:\s+\S+){1,5}\s*$/.test(b))) { town = town || t; L[k] = b.trim().replace(/[\s.:]+$/, '') + (new RegExp(TB + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + TE, 'i').test(b) ? '' : ', ' + t) + ', ' + days[0] + (sums.length ? ', ' + sums.join(', ') : ''); }
          else if (t && (c || days.length || OVERX.test(a))) { town = town || t; L[k] = 'hotels in ' + [t].concat(days, sums).join(', ') + ':' + b; }
          else if (!t && !days.length && !sums.length && !b && OVERX.test(a)) { for (q0 = k - 1; q0 >= 0 && !/\S/.test(L[q0]); q0--); L[k] = q0 >= 0 && /^hotels in /.test(L[q0]) ? '' : 'Hotels:'; }
          else if (!t && !b && days.length === 1 && (/ to /.test(days[0]) || /\d\s*N\u00e4chte/.test(sums.join())) && !new RegExp('^\\W*(?:' + X.labels.map(function (l) { return l[0]; }).join('|') + ')\\W', 'i').test(x)) L[k] = ['Dates: ' + days[0]].concat(sums).join(', ');
        }
        for (k = 0; k < L.length && !item9(L[k]) && !names(L[k]) && !/^\s*[|#]|^\W*(?:hotels in|Dates)/.test(L[k]); k++) if (!town && (m = L[k].match(new RegExp(RANGE, 'g'))) && m.length === 1 && (q0 = townIn(L[k])) && L.slice(k + 1).join('\n').match(ANY) === null && L.slice(k + 1).some(item9)) { town = q0; L[k] = 'hotels in ' + [q0, one(m[0])].concat(L[k].match(/\d{1,2}\s*(?:erwachsene|personen|g\u00e4ste|people)/gi) || []).join(', ') + ':'; }
        for (var top1 = [], t1 = '', d1 = '', w1 = [], k1 = 0; k1 < L.length; k1++) {
          if (!/\S/.test(L[k1])) continue; var y1 = L[k1].replace(/\*\*/g, '').trim();
          if (!t1 && (m = /^hotels in ([^,:\d]+):$/.exec(y1))) t1 = m[1]; else if (!t1 && (m = /^\W*(?:stadt|ort|reiseziel|ziel|wohin)\s*:\s*([A-Z\u00c4\u00d6\u00dc][^\d,:]{1,30})$/i.exec(y1))) t1 = m[1].trim();
          else if (!d1 && (m = new RegExp('^\\W*Dates:\\s*(' + RANGE + ')(.*)$').exec(y1)) && !names(m[2])) { d1 = one(m[1]); if (/\d/.test(m[2])) w1.push(m[2].replace(/^[\s,(]+|[\s)]+$/g, '')); }
          else if ((m = /^\W*(?:(?:anzahl )?(?:personen|g\u00e4ste|reisende|erwachsene)(?:zahl)?|personenzahl|wer)\s*:\s*(\d{1,2})(?:\s+(?:erwachsene|personen|g\u00e4ste))?\W*$/i.exec(y1))) w1.push(m[1] + ' people'); else if (/^\W*(?:(?:\d{1,2}|eine?|zwei|drei|vier)\s+(?:personen|person|erwachsene[rn]?|g\u00e4ste|people|kind(?:er)?|zimmer|n\u00e4chte?|doppelzimmer|einzelzimmer|dz|ez)(?:\W+(?:und\s+|mit\s+)?|$))+$/i.test(y1)) w1.push(y1.replace(/^\W+|\W+$/g, '')); else if (/^Hotels:$/.test(y1)) ; else break;
          top1.push(k1);
        }
        if (top1.length > 1 && d1 && k1 < L.length) { top1.forEach(function (z) { L[z] = ''; }); L[top1[0]] = (t1 ? 'hotels in ' + t1 + ', ' : 'Dates: ') + [d1].concat(w1).join(', ') + (t1 ? ':' : ''); town = town || t1; }
        for (k = 0; k < L.length && !/\S/.test(L[k]); k++);
        if (k < L.length && !names(L[k]) && !LIST.test(L[k]) && !L[k].match(ANY) && !/[:|\t]\s*\S/.test(L[k]) && /^[^\d]{3,60}(?:januar|februar|m\u00e4rz|april|mai|juni|juli|august|september|oktober|november|dezember|january|february|march|may|june|july|october|december|sommer|herbst|winter|fr\u00fchling|fr\u00fchjahr)?\s*(?:20\d\d)?\W*$/i.test(L[k]) && /20\d\d\W*$/.test(L[k])) { var t7 = townIn(L[k]); L[k] = t7 ? 'hotels in ' + t7 + ':' : 'Hotels:'; }
        for (q0 = k + 1; q0 < L.length && !/\S/.test(L[q0]); q0++); if (q0 < L.length && /^(?:hotels in|Dates:|Hotels:)/.test(L[q0]) && !names(L[k]) && !/[\d:|\t]/.test(L[k]) && !LIST.test(L[k])) L[k] = '';
        for (k = 0; k < L.length; k++) if (!town && (m = new RegExp('^\\W*(?:dates|(?:reise)?(?:daten|zeitraum|zeit))\\W+(' + RANGE + ')\\s*(?:,|in|\\|)\\s*([A-Z\u00c4\u00d6\u00dc][^\\d,]{2,30}?)\\W*$', 'i').exec(L[k])) && CITY1.test(m[2])) { town = m[2]; var r = R[k]; L.splice(k, 1); R.splice(k, 1); L.unshift('hotels in ' + m[2] + ', ' + m[1] + ':'); R.unshift(r); }
        for (k = 0; k < L.length; k++) if (LIST.test(L[k]) && !LINK.test(L[k]) && !/\|/.test(L[k])) L[k] = L[k].replace(/\s+[-\u2013\u2014]\s+(?:(?:ca\.?|ab|rund|etwa|um|circa|preis:?)\s+)*(?:\u20ac|EUR|CHF)?\s*\d[\d.,\s\u2013-]*\s*(?:\u20ac|EUR|CHF|Euro|Franken)?(?:\s*(?:\/|pro|die|je|p\.?)\s*(?:Nacht|N\.?|DZ|Zimmer|P\.?|Person)\.?)*\s*$/i, function (m0) { return /\u20ac|EUR|CHF|Euro|Franken/i.test(m0) ? '' : m0; });
        for (k = 0; k < L.length; k++) {
          if (LINK.test(L[k]) || /\|/.test(L[k])) continue;
          if ((m = new RegExp('^\\s*(?:und|dann|sowie)?\\s*(?:in|In)\\s+' + TOWNW + '\\s+(?:das|die|der|den|im|in der)\\s+([A-Z\u00c0-\u00de0-9][^,.;:|\\d]{2,50}?)\\s*$').exec(L[k])) && townOf(m[1]) && (names(m[2]) || sure1.indexOf(m[2]) >= 0)) L[k] = m[2] + ', ' + m[1];
          if ((m = new RegExp('^(\\s*(?:[-*+\\u2022]\\s+)?)([^,:]{3,60}),\\s*(?:alternativ|oder|bzw\\.?|wahlweise|sonst)\\s*:?\\s+((?:Hotel|Hostel|Pension|Gasthof|Motel)\\s[^,:]{3,60}),\\s*([A-Z\u00c0-\u00de][^,:\\d]{2,30}),\\s*(' + RANGE + ')\\s*$').exec(L[k])) && townOf(m[4])) L[k] = m[1] + m[2] + ', ' + m[4] + ', ' + m[5] + '\n' + m[1] + m[3] + ', ' + m[4] + ', ' + m[5];
          if (!names(L[k]) && !LIST.test(L[k]) && /\s(?:fliegen|fahren|reisen|geht es|gehts|fliege|fahre)\s[^.!?]*\s(?:heim|zur\u00fcck|nach hause)\W*$/i.test(L[k]) && !(L[k].match(ANY) || []).some(function (d) { return / to /.test(d); }) && L.filter(function (z, n) { return n !== k && names(z) && (z.match(ANY) || []).some(function (d) { return / to /.test(d); }); }).length > 1) L[k] = '';
        }
        for (k = L.length - 1; k >= 0; k--) if (/\n/.test(L[k]) && !/^(?:hotels in|Dates)/.test(L[k])) { var sp9 = L[k].split('\n'), rk = R[k]; L.splice.apply(L, [k, 1].concat(sp9)); R.splice.apply(R, [k, 1].concat(sp9.map(function () { return rk; }))); }
        for (k = 0; k < L.length - 1 && !/\S/.test(L[k]); k++); if (/^\s*#\s/.test(R[k] || '') && /^hotels in [^,:\d]+:/.test(L[k]) && L.filter(function (z) { return z.match(ANY); }).length < 2) { var h2 = L.filter(function (z) { return /^\s*##\s+[^\d:|]{3,30}$/.test(z) && townOf(z.replace(/^\s*##\s+/, '').trim()); }); var h3 = L.filter(function (z) { return /^\s*##\s+[^\d:|,]{3,30}$/.test(z) && !names(z); }), top3 = /^hotels in ([^,:]+)/.exec(L[k] || ''), t3 = top3 && top3[1].trim(); if (t3 && h2.length && h2.length < h3.length) for (k = 0; k < L.length; k++) if (h3.indexOf(L[k]) >= 0) L[k] = ''; }
        for (k = 0; k < L.length - 1 && !/\S/.test(L[k]); k++); if (!town && !names(L[k]) && !LIST.test(L[k]) && !L[k].match(ANY) && !/^\W*(?:hotels in|Dates|\|)/.test(L[k]) && !L.some(function (z) { return /^hotels in /.test(z); }) && (m = /\s(?:in|nach|f\u00fcr)\s+\*\*([A-Z\u00c0-\u00de][A-Za-z\u00c0-\u024f.'-]+(?:\s(?:am|an der|ob der|im|bei|de|di|del|[A-Z\u00c0-\u00de][A-Za-z\u00c0-\u024f'-]+)){0,3})\*\*/.exec(L[k])) && !NOUN.test(m[1]) && !NOTOWN.test(m[1]) && L[k].split('**').length === 3) L[k] = 'hotels in ' + m[1] + ':';
        for (k = 0; k < L.length; k++) if ((m = new RegExp('^\\W*(?:reisezeitraum|reisedaten|zeitraum|datum|daten|termin|reisezeit|aufenthalt)\\s*:\\W*(' + RANGE + ')\\W*(?:\\d{1,2}\\s*(?:n\u00e4chte|nacht|nights?|\u00fcbernachtungen)\\W*)?$', 'i').exec(L[k])) && L.filter(function (z) { return z.match(ANY); }).length === 1) L[k] = 'Dates: ' + m[1];
        for (k = 0; k < L.length - 1 && !/\S/.test(L[k]); k++); for (q0 = k + 1; q0 < L.length && !/\S/.test(L[q0]); q0++); if (q0 < L.length - 1 && !names(L[k]) && !LIST.test(L[k]) && !LINK.test(L[k]) && !L[k].match(ANY) && /liste|urlaub|reise|trip|wochenende|planung|hotels|favoriten|ferien|optionen|auswahl|\u00fcbersicht|vergleich|merkzettel|woche|tour/i.test(L[k]) && !/^\W*(?:hotels in|Dates|\|)/.test(L[k]) && (m = new RegExp('^\\W*(' + RANGE + ')[.,]?(\\s*[\u00b7|,].*)?\\W*$').exec(L[q0])) && !names(L[q0]) && L.filter(function (z) { return z.match(ANY); }).length === 1 && L.slice(q0 + 1).filter(names).length) {
          var t8 = /([A-Z\u00c0-\u00de][A-Za-z\u00c0-\u024f-]+)\W*$/.exec(L[k]), w8 = (m[2] || '').match(/\d{1,2}\s*(?:erwachsene|personen|people|adults)/i); L[k] = t8 && townOf(t8[1]) ? 'hotels in ' + t8[1] + ', ' + one(m[1]) + (w8 ? ', ' + parseInt(w8[0], 10) + ' people' : '') + ':' : 'Dates: ' + one(m[1]) + (w8 ? ', ' + parseInt(w8[0], 10) + ' people' : ''); L[q0] = '';
        }
        for (k = L.length - 1; k > 0 && !/\S/.test(L[k]); k--); if (k > 0 && !names(L[k]) && !item9(L[k]) && !LINK.test(L[k]) && !/\|/.test(L[k]) && L.filter(function (z) { return z.match(ANY); }).length === 1 && L.slice(0, k).some(names) && !L.slice(0, k).some(function (z) { return /^\W*(?:hotels in|Dates)/.test(z); }) && (m = new RegExp('^\\W*(?:hotels in\\s+)?([A-Z\u00c0-\u00de][^,:\\d|]{2,30}?)\\s*[,:]?\\s+(' + RANGE + ')(.*)$').exec(L[k])) && townOf(m[1])) {
          var w7 = /(\d{1,2})\s*(?:people|personen|erwachsene|adults)/i.exec(m[3]), up7 = 'hotels in ' + m[1] + ', ' + one(m[2]) + (w7 ? ', ' + w7[1] + ' people' : '') + ':'; L[k] = ''; L.unshift(up7); R.unshift(up7);
        }
        for (k = L.length - 1; k >= 0; k--) if (!LINK.test(L[k]) && !/\|/.test(L[k]) && (m = new RegExp('^\\s*([A-Z\u00c0-\u00de].*?\\s(?:und|oder)\\s+[A-Z\u00c0-\u00de].*?)\\s*(?:\\([^()]*\\))?,\\s*([A-Z\u00c0-\u00de][^,\\d]{2,30}),\\s*(' + RANGE + ')\\s*$').exec(L[k])) && townOf(m[2]) && !m[1].match(ANY)) {
          var row7 = m[1].split(/\s*,\s*|\s+(?:und|oder)\s+/); if (row7.length > 2 && row7.every(function (z) { return /^[A-Z\u00c0-\u00de0-9]/.test(z) && z.split(/\s+/).length < 6 && !townOf(z); }) && row7.filter(function (z) { return names(z) || /^(?:Das|Der|Die|The|Le|La)\s/.test(z); }).length > 1) { var rs = R[k], add7 = row7.map(function (z) { return '- ' + z + ', ' + m[2] + ', ' + m[3]; }); L.splice.apply(L, [k, 1].concat(add7)); R.splice.apply(R, [k, 1].concat(add7.map(function () { return rs; }))); }
        }
        (function () {
          var town1 = '', stay1 = '', who1 = [], out1 = [], keep1 = [], said1 = [], parts1 = [], alone1 = false, bare1 = false, fine = true, CLEAN = new RegExp('^\\s*(?:(?:[-*+\\u2022]|\\d{1,2}[.)])\\s+)?([A-Z\u00c0-\u00dea-z\u00df0-9][^:|\\t()\\u2013\\u2014*/?;]{1,80}?)(?:, (' + RANGE + '))?\\s*$');
          L.forEach(function (z, n) {
            if (!/\S/.test(z)) return; var h = /^\s*(hotels in ([^,:\d]+)|Dates|Hotels)(?:[,:]\s*(.*?))?:?\s*$/.exec(z);
            if (h) { if (out1.length || (h[2] && town1) || LINK.test(z)) { fine = false; return; } if (h[2]) town1 = h[2].trim(); var d = (h[3] || '').match(new RegExp(RANGE, 'g')) || [], rest = (h[3] || '').replace(new RegExp(RANGE), ''); if (d.length > 1 || (d.length && stay1)) fine = false; if (d.length) stay1 = d[0]; rest.split(/\s*,\s*/).forEach(function (w) { w = w.replace(/^[\s:(]+|[\s:)]+$/g, ''); if (!w) return; if (/^(?:\d{1,2}|zwei|drei|vier|eine?)\s+\S+$/.test(w)) who1.push(w); else fine = false; }); keep1.push(n); return; }
            if (/^\W*(?:(?:guests|people|personen|g\u00e4ste|reisende):?\W+)?(?:\d{1,2}|zwei|drei|vier|eine?)(?:\s+(?:people|personen|person|erwachsene[rn]?|adults?|g\u00e4ste))?\W*$/i.test(z) && !/^\W*\d{1,2}\W*$/.test(z)) { who1.push((/\d{1,2}|zwei|drei|vier|eine?/i.exec(z)[0]) + (/adult|erwachs/i.test(z) ? ' adults' : ' people')); keep1.push(n); return; }
            if (!out1.length && !names(z) && !LIST.test(z) && (h = new RegExp('^[^|]*,\\s*([A-Z\u00c0-\u00de][^,|:\\d]{2,30}),\\s*(' + RANGE + ')\\s*:?\\s*$').exec(z)) && townOf(h[1]) && !town1 && !stay1) { town1 = h[1]; stay1 = h[2]; keep1.push(n); alone1 = true; return; }
            if (town1 && (stay1 || !z.match(ANY)) && (h = /^\s*(?:#{1,5}\s+([^|*\d]{3,50}?)|\*\*([^|*\d]{3,50}?)\*\*)\s*:?\s*$/.exec(z)) && !names(z)) { parts1.push({ n: n, t: (h[1] || h[2]).trim() }); return; }
            if (LIST.test(z) && (h = /^(.*\S)\s+[-\u2013\u2014]\s+([A-Z\u00c0-\u00de][^,|:\d]{2,30}?)\s*$/.exec(z)) && townOf(h[2]) && !townOf(h[1])) z = h[1] + ', ' + h[2];
            if (names(z)) z = z.replace(/\s*(?:,|\s[-\u2013\u2014])?\s*(?:ab|ca\.?|rund|etwa|from)?\s*(?:\u20ac\s?\d[\d.,]*|\d[\d.,]*\s?(?:\u20ac|euro|eur|chf|usd|\$|\u00a3))(?:\s*(?:pro nacht|per night|\/ ?nacht|die nacht|p\.? ?n\.?))?\s*$/i, '');
            z = z.replace(/^(\s*(?:[-*+]\s+)?)(?:besonders|vor allem|auch|unbedingt|eher|lieber|vielleicht|noch)\s+(?=[A-Z\u00c0-\u00de])/, '$1').replace(/\s*\((?:modern|\d(?:\s*(?:\*|sterne|stars?))?)\)\s*$|\s+-\s+modern\s*$/i, ''); if (/^\s*-?\s*breakfast included\s*$/.test(z)) { keep1.push(n); return; }
            var m1 = LINK.test(z) ? null : CLEAN.exec(z); if (!m1 || (m1[1].match(ANY) && m1[1].match(ANY).length) || m1[1].split(/\s+/).length > 9 || /\s[-]\s|^(?:und|oder|mit|f\u00fcr|wir|ich)\s|(?:^|\s)(?:sind|ist|wir|ich|nicht|bitte|danke|euch|uns)(?=\s|$)/i.test(m1[1]) || /[.!]$/.test(m1[1]) || (!names(z) && !LIST.test(z) && !m1[2] && !/^\s*[A-Z\u00c0-\u00de]\S*(?:\s\S+){0,4}$/.test(m1[1]))) { if (!z.match(ANY) && !LINK.test(z) && !LIST.test(z) && !/[|\t]|^\s*#/.test(z) && z.split(/\s+/).length > 5 && /[.!?]\s*$/.test(z) && (!names(z) || out1.some(function (y) { return z.indexOf(y.h) >= 0; })) && !/(?:in|nach)\s+[A-Z\u00c0-\u00de]\S+[^.]*\d|n\u00e4chte|nacht(?![a-z\u00e4\u00f6\u00fc\u00df])/i.test(z)) { said1.push(n); return; } fine = false; return; }
            out1.push({ n: n, h: m1[1].trim(), d: m1[2] || '' });
          });
          if (parts1.length && parts1.filter(function (y) { return townOf(y.t); }).length * 2 > parts1.length) return;
          if (alone1 && (out1.length < 2 || out1.some(function (y) { return y.d; }))) return;
          if (!fine || !out1.length || (out1.length < 2 && !names(out1[0].h)) || !out1.some(function (y) { return names(y.h); }) || who1.some(function (w) { return /kind|zimmer|n\u00e4chte|nacht|night/i.test(w); }) || !(out1.every(function (y) { return y.d || stay1; }) || (bare1 = !stay1 && !out1.some(function (y) { return y.d; }) && !/\d\s*[.\/-]\s*\d|n\u00e4chte|nacht(?![a-z\u00e4\u00f6\u00fc\u00df])|woche|tage/i.test(TEXT0) && !new RegExp(TB + '(?:' + EN12.join('|') + ')' + TE).test(L.join(' ')) && !LOST0.length)) || out1.some(function (y) { return (townOf(y.h) && sure1.indexOf(y.h) < 0) || y.h.split(', ').length > 3 || y.h.split(', ').filter(names).length > 1; })) return;
          keep1.concat(parts1.map(function (y) { return y.n; })).concat(out1.map(function (y) { return y.n; })).forEach(function (n) { L[n] = ''; }); var first1 = out1[0].n; said1.forEach(function (n) { if (!/zimmer|personen|erwachsene|people|adult|room|kind|zu (?:zweit|dritt|viert)/i.test(L[n])) L[n] = ''; }); if (who1.length) L[keep1[0]] = who1.join(', ').replace(/^(\d+) (?:personen|person|g\u00e4ste)$/i, '$1 people');
          out1.forEach(function (y, n) { var c = y.h.split(', '), t = c.length > 1 && !HOTEL1.test(c[c.length - 1]) ? c.pop() : town1; if (t === town1 && t && new RegExp(TB + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + TE, 'i').test(c.join(', '))) t = ''; L[y.n] = (n ? '' : bare1 ? '| Hotel |\n|---|\n' : '| Hotel | Dates |\n|---|---|\n') + '| ' + c.join(', ') + (t ? ', ' + t : '') + (bare1 ? '' : ' | ' + one(y.d || stay1)) + ' |'; });
          for (var g = first1 + 1; g < out1[out1.length - 1].n; g++) if (!/\S/.test(L[g])) L[g] = null;
          var A1 = [], B1 = []; L.forEach(function (z, n) { if (z === null) return; z.split('\n').forEach(function (q) { A1.push(q); B1.push(R[n]); }); }); L.length = 0; R.length = 0; A1.forEach(function (z, n) { L.push(z); R.push(B1[n]); });
        })();
        for (k = 0; k < L.length; k++) if ((m = /^hotels in ([^,:\d]+), .*\d.*:\s*$/.exec(L[k]))) for (q0 = k + 1; q0 < L.length; q0++) if (L[q0].trim() === 'hotels in ' + m[1] + ':') L[q0] = '';
        if (town) for (k = 0; k < L.length; k++) if (/\|\s*(?:\*\*)?(?:Lage|Standort|Gegend)(?:\*\*)?\s*(?:\||$)/.test(L[k])) L[k] = L[k].replace(/(\|\s*(?:\*\*)?)(?:Lage|Standort|Gegend)(?=(?:\*\*)?\s*(?:\||$))/, '$1Stadtteil');
        for (k = 0; k < L.length; k++) if (!town) town = (/^hotels in ([^,:]+)/.exec(L[k]) || [])[1] || '';
        for (k = 0; k < L.length; k++) {
          if (LINK.test(L[k])) continue;
          if (!names(L[k]) || /^\W*(?:[a-z\u00e4\u00f6\u00fc\u00df]+-?hotels)\W*$/i.test(L[k])) L[k] = L[k].replace(/^([\s#*_\W]*)(?:(luxus|gehoben|oberklasse|premium|high-end|5[ -]sterne|exklusiv)|(mittelklasse|mittleres|komfort|boutique|design|preis-leistung|4[ -]sterne|zentral|romantisch|familien|stylisch|modern|klassisch|f\u00fcr familien|f\u00fcr paare|mit pool)|(g\u00fcnstig|budget|preiswert|preisbewusst|sparsam|einfach|3[ -]sterne))[a-z\u00e4\u00f6\u00fc\u00df-]*(?:\s+(?:hotels?|unterk\u00fcnfte|optionen|auswahl|kategorie|segment|klasse|gelegen|preissegment|und \S+))?(?:\s*\([^()]*\))?([\s*_:]*)$/i, function (m0, p, l1, l2, l3, z) { return p + (l1 ? 'Luxury' : l2 ? 'Mid-range' : 'Budget') + z; });
          if (!LIST.test(L[k]) && !/^\W*\*\*/.test(L[k]) && /\s(?:in|nach|f\u00fcr)\s+\*\*[A-Z\u00c0-\u00de][^*\d]{2,30}\*\*\s/.test(L[k]) && !names(L[k])) continue;
          if (!LIST.test(L[k]) && !/^\W*\*\*/.test(L[k])) { if (town && !/^(?:hotels in|Dates)/.test(L[k])) L[k] = L[k].replace(/^([A-Z\u00c4\u00d6\u00dc][^().:!?|]{3,60}?)\s+\(([^()\d]{3,})\)\s*$/, function (m0, h, w) { if (CITY1.test(w)) return m0; SAID0.push(['modern', w]); return h + ' (modern)'; }); continue; }
          L[k] = L[k].replace(/^(.*?\S)(\s*\(|(?:\*\*|__):?\s+(?:[-\u2013\u2014:]\s+)?|\s+[-\u2013\u2014]\s+)([^()\d]{4,}?)(\)|$)/, function (m0, h, g, w, z) {
            var name = h.replace(/^\s*(?:[-*+\u2022]|\d{1,2}[.)])\s+/, ''), last = w.split(',').pop().trim(); if (/[:|]/.test(name) || (!names(name) && !/\*\*/.test(name)) || (/\(/.test(g) !== (z === ')')) || CITY1.test(w.trim()) || CITY1.test(last) || names(w.split(/[,.;]/)[0].replace(/(?:^|\s)[A-Z\u00c4\u00d6\u00dca-z\u00e4\u00f6\u00fc\u00df][a-z\u00e4\u00f6\u00fc\u00df-]{2,}hotel(?=\s*(?:$|[a-z\u00e4\u00f6\u00fc\u00df]))/g, ' ')) || (!town && !/,|(?:\S+\s+){4}\S/.test(w))) return m0;
            SAID0.push(['modern', w]); return h + (z ? ' (modern)' : (/\*\*/.test(g) && !/\*\*$/.test(h) ? '**' : '') + ' - modern');
          });
        }
        for (k = 0, m = ''; k < L.length; k++) {
          var h9 = /^hotels in ([^,:]+)/.exec(L[k]); if (h9) { m = h9[1]; continue; } if (!m || !names(L[k]) || LINK.test(L[k]) || /\||\t/.test(L[k])) continue;
          var o9 = new RegExp('^(\\s*(?:[-*+\\u2022]\\s+|\\d{1,2}[.)]\\s+)?(?:\\*\\*)?)([^,:()*]{4,60}?)((?:\\*\\*)?)[\\s,:(\\u2013-]+(?:hier (?:erst|nur|schon) )?(?:(?:vom|von|ab)\\s+)?(' + RANGE + ')(.*)$').exec(L[k]);
          if (!o9 && !L[k].match(ANY) && !/[,(:\u2013]|\s-\s/.test(L[k]) && !CITY1.test(L[k].replace(/\W+$/, '').split(' ').pop()) && L.some(function (z) { return names(z) && ANY.test(z) | (ANY.lastIndex = 0); })) L[k] = L[k].replace(/\s*$/, '') + ', ' + m;
          if (o9 && names(o9[2]) && !CITY1.test(o9[2].split(' ').pop())) L[k] = o9[1] + o9[2] + o9[3] + ', ' + m + ', ' + o9[4] + o9[5].replace(/^\)/, '');
        }
        if (L.filter(function (z) { return /^hotels in [^:]*\d[^:]*:\s*$/.test(z); }).length > 1) for (k = 0; k < L.length; k++) if (/^hotels in [^:]*\d[^:]*:\s*$/.test(L[k])) L[k] = L[k].slice(10);
        for (k = 1, m = false; k < L.length; k++) { if (!/\S/.test(L[k])) { m = false; continue; } if (m && !LIST.test(L[k]) && /^[A-Z\u00c4\u00d6\u00dc][^:|\d]{12,}\.\s*$/.test(L[k]) && /\s[a-z\u00e4\u00f6\u00fc\u00df]{3,}/.test(L[k]) && !names(L[k])) L[k] = ''; else m = names(L[k]); if (k === 1 && names(L[0]) && !m && /^[A-Z\u00c4\u00d6\u00dc][^:|\d]{12,}\.\s*$/.test(L[1]) && /\s[a-z\u00e4\u00f6\u00fc\u00df]{3,}/.test(L[1]) && !names(L[1])) L[1] = ''; }
        var ITEM = /^(\s*(?:[-*\u2022\u2013\u2014+]|\d{1,2}[.)])\s+)(?:\*\*)?([A-Z\u00c4\u00d6\u00dc][^:|\d*]{4,50}?)(?:\*\*)?\s*:\s*(?:\*\*)?\s+?([^:|]+)$/, beside = L.some(function (z) { var q = ITEM.exec(z); return q && names(q[2]) && !names(q[3]); });
        for (k = 0; k < L.length; k++) if ((m = ITEM.exec(L[k])) && names(m[2]) && (q0 = CITY1.exec(m[3].trim())) && q0[0].length === m[3].trim().length) L[k] = m[1] + m[2] + ', ' + m[3];
        for (k = 0; k < L.length; k++) if ((m = ITEM.exec(L[k]) || (/\b(?:St|Dr|Skt)\.\s/.test(L[k]) && /^(\s*(?:[-*\u2022\u2013\u2014+]|\d{1,2}[.)])\s+)(?:\*\*)?([A-Z\u00c4\u00d6\u00dc][^:|\d*,(]{4,50}?)(?:\*\*)?\s+[-\u2013\u2014]\s+([^:|]+)$/.exec(L[k]))) && (beside || names(m[2])) && /\S\s+\S/.test(m[2]) && !names(m[3]) && !HINT0.test(m[3]) && !CITY1.test(m[3]) && !m[2].match(ANY) && !m[3].match(ANY) && !NOHOTEL8.test(m[2]) && !new RegExp('^(?:' + X.incoming + '|' + X.out + ')', 'i').test(m[2])) L[k] = m[1] + m[2];
        for (k = 0; k < L.length; k++) {
          m = new RegExp('^\\W*(?:[^?\\d:]{3,70}\\?\\s+)?([^\\d:?|]{8,}?),?\\s+(?:(?:vom|von|am|ab)\\s+)?(' + RANGE + '.*)$').exec(L[k]); if (!m || LIST.test(L[k]) || m[1] !== m[1].toLowerCase()) continue;
          var parts = m[1].split(/\s*,\s*|\s+(?:und|oder)\s+/).filter(Boolean);
          if (parts.length > 1 && parts.every(function (p) { return HOTEL1.test(p) || HOUSES.test(p); })) L[k] = parts.map(function (p) { return p + ', ' + m[2]; }).join('\n');
        }
      },
      hi: '(?:hallo|hey|hi|moin(?: moin)?|servus|guten (?:morgen|tag|abend)|gr\u00fc\u00df (?:gott|dich|euch)|liebe[rs]?|sehr geehrte[rs]?)(?:(?:,? (?:zusammen|ihr(?: (?:lieben|beiden|zwei))?|lieben|beiden|alle|leute|m\u00e4dels|jungs|familie|damen und herren|team|und|[A-Z\u00c4\u00d6\u00dc][a-z\u00e4\u00f6\u00fc\u00df]+)){1,5})?',
      yes: '(?:(?:sehr |aber |ja,? )?(?:gerne?|klar|nat\u00fcrlich)(?: doch)?|na klar|alles klar|selbstverst\u00e4ndlich|perfekt|super|prima|wunderbar|toll|klasse|spitze|gro\u00dfartig|(?:das ist |was f\u00fcr )?(?:eine? )?(?:tolle|gute|sch\u00f6ne|super|sehr gute|sehr sch\u00f6ne|ausgezeichnete|spannende) (?:idee|wahl|frage|auswahl|reise|ziel|stadt)|verstanden|kein problem|mach(?:e)? ich(?: gerne?)?|erledigt|fertig|notiert|ok(?:ay)?|ja|sicher|vielen dank(?: f\u00fcr [^!.\\d]{2,50})?|danke(?: (?:dir|ihnen|sch\u00f6n|sehr|f\u00fcr [^!.\\d]{2,50}))?|(?:das |da )?(?:helfe|mache) ich (?:dir |ihnen |euch )?(?:sehr )?gerne?|ich helfe (?:dir|ihnen|euch)? ?(?:sehr )?gerne?|freut mich|los geht.s|auf geht.s|sch\u00f6nes ziel|gute reise)'
    }
  };
  var NOHOTEL8 = /^(?:to|und|oder|mit|f\u00fcr|bis|von|alle[sn]?|beide|(?:eine?|zwei|drei|vier|f\u00fcnf|sechs|\d+)\s+(?:personen?|erwachsene[rn]?|kind(?:er)?|g\u00e4ste|n\u00e4chte?|(?:doppel|einzel|zweibett|familien)?zimmer|\u00fcbernachtung(?:en)?|dz|ez)|(?:reise)?(?:zeitraum|datum|daten|termin|ziel|plan)|\S*(?:preis|betrag|summe|kosten|zahlung|nummer|steuer|verpflegung|adresse|best\u00e4tigung)\S*|telefon|e-mail|website|g\u00e4ste|personen(?:an)?zahl|personen|reisende|teilnehmer(?:(?:an)?zahl|innen)?|gruppengr\u00f6\u00dfe|belegung|pax|(?:\d{1,2}|zwei|drei|vier|f\u00fcnf|sechs)\s+(?:leute|teilnehmer|m\u00e4dels|jungs|freunde|freundinnen|kollegen|kolleginnen|paare|m\u00e4nner|frauen|damen|herren|[a-z\u00e4\u00f6\u00fc\u00df]*(?:l\u00e4ufer|spieler|fahrer|wanderer|sch\u00fcler|sportler|musiker|s\u00e4nger|radler|biker|golfer|pilger)(?:innen)?)|\d{1,2}\s*(?:-|\u2013|bis|oder)(?:\s*\d{1,2}(?:\s+(?:personen|leute|erwachsene|g\u00e4ste))?)?|reisegruppe|gruppe|personen insgesamt\W*\d*|(?:wir )?sind|anreise|abreise|ankunft|abfahrt|preis\S*|hinweis\S*|stand|guests|dates|zimmer|doppelzimmer|einzelzimmer|fr\u00fchst\u00fcck|parkplatz|(?:buchungs|reservierungs)\S+|wellness|stadtzentrum|zentrum|altstadt|innenstadt|(?:(?:zusammen|gemeinsam|unterwegs)\s+)?mit\s+(?!.*(?:otel|gasthof|gasthaus|pension|resort|villa|apart|schloss|burg)).+)$/i;
  function beforeDe(text) {
    SAID0 = []; LOST0 = []; DAYS0 = []; OFF0 = []; STORY0 = false; LINE0 = {}; TEXT0 = text;
    var A = TOLD0 = tongueOf(text).filter(function (l) { return TELLS[l]; }); HOTEL1 = A.length ? HOTELD : HOTELF; CITY1 = A.length ? CITYD : CITYF; if (!A.length) return text;
    var RAWS = text.split('\n'), LINES = RAWS.map(function (raw) {
      return raw.replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/[\u201e\u201c\u201d\u00ab\u00bb]/g, '').split(/(\S*(?:https?:\/\/|www\.)\S+)/).map(function (part, k) {
        if (k % 2) return part;
        if (A.indexOf('de') >= 0) part = part.replace(/(20\d\d)-(0\d|1[0-2])-([0-3]\d)\s*(?:bis(?:\s+zum)?|[,;\t]|\|(?=\s*20)|[-\u2013\u2014\u2192/]|->|to)\s*(20\d\d)-(0\d|1[0-2])-([0-3]\d)(?!\d)/g, function (m, y, a, d, y2, b, e) { var x = +d + ' ' + EN12[a - 1] + (y === y2 ? '' : ' ' + y) + ' to ' + +e + ' ' + EN12[b - 1] + ' ' + y2; SAID0.push([x, m]); return x; });
        A.forEach(function (l) {
          var X = TONGUES[l], Y = TELLS[l], put = function (re, f, flags) {
            part = part.replace(new RegExp(re, flags || 'gi'), function (m) { var y = f.apply(null, arguments); if (y !== m && y.trim() !== m.trim()) SAID0.push([y.trim().replace(/^\W+/, ''), m.trim().replace(/^[\s,;:(]+/, '')]); return y; });
          };
          if (!k) {
            var G = new RegExp('^(?:[\\s\\u2190-\\u2bff\\ufe0f\\u200d]|[\\ud83c-\\ud83e][\\udc00-\\udfff]|\\*\\*(?=\\s*\\S))*(?:' + Y.hi + '|' + Y.yes + ')(?:\\s*,?\\s*(?:' + Y.hi + '|' + Y.yes + ')){0,2}\\s*(?:\\*\\*)?(?:[!.\\u2026]+(?:\\*\\*)?|[,:\\u2013-](?=\\s)|$)(?:\\s|[\\u2190-\\u2bff\\ufe0f\\u200d]|[\\ud83c-\\ud83e][\\udc00-\\udfff])*', 'i');
            for (var n = 0, m; n < 3 && (m = G.exec(part)) && m[0].trim() && !HOTEL1.test(m[0]); n++) part = part.slice(m[0].length);
          }
          Y.first(put); tellDays(put, X, Y); Y.came(put);
        });
        return part;
      }).join('');
    });
    var KEEP = DAYS0 = LINES.slice(); try { A.forEach(function (l) { TELLS[l].whole(LINES, RAWS, TONGUES[l]); }); } catch (e) { if (typeof window === 'undefined') throw e; LINES = KEEP; }
    LINES.forEach(function (x, k) { if (x !== RAWS[k]) LINE0[plain1(x)] = RAWS[k].trim(); });
    return LINES.join('\n');
  }
  // Words for more than one hotel, and a hotel by its name.
  var SEVERAL = /(?:^|[^a-z\u00e0-\u00ff])(?:h[o\u00f4]tels|hoteles|adresses|options|favoris|s[e\u00e9]lection|suggestions|id[e\u00e9]es|pistes|propositions|choix|h[e\u00e9]bergements|direcciones|opciones|favoritos|selecci[o\u00f3]n|ideas|sugerencias|recomendaciones|propuestas|alojamientos|hospedajes)(?![a-z\u00e0-\u00ff])/i, ONEHOTEL = /(?:^|[^A-Za-z\u00c0-\u00ff])[Hh][o\u00f4]tel\s+(?:(?:de|du|des|la|le|les|l['\u2019]|del|el|los|las)\s*)*[A-Z\u00c0-\u00dd0-9]/;
  function tellLine(line, X) {
    var put = function (re, f, flags) {
      line = line.replace(new RegExp(re, flags || 'gi'), function (m) {
        var y = f.apply(null, arguments); if (y !== m && y.trim() !== m.trim()) TOLD.push([y.trim(), m.trim()]); return y;
      });
    };
    var MONTH = X.months.map(function (m) { return '(?:' + m + ')'; }).join('|'), MONTH1 = EN12.join('|'), WK = '(?:(?:' + X.week + ')\\.?,?\\s+)', num = function (w) { if (/^\d+$/.test(w)) return +w; for (var k = 0; k < X.count.length; k++) if (new RegExp('^(?:' + X.count[k] + ')$', 'i').test(w)) return k + 1; return 0; }, NUMW = '(\\d{1,2}|' + X.count.join('|') + ')';
    // The no-break spaces and the space French puts before its colon.
    line = line.replace(/[\u00a0\u202f]/g, ' ').replace(/(\S) :(?=\s|\*|$)/g, '$1:').replace(/\u00ab\s*|\s*\u00bb/g, '').replace(/^(\s*)(?:[a-h]\)\s+|\d{1,2}\s?[-\u2013\u00b0\u00ba]\s+)(?=[A-Z\u00c0-\u00dd*])/, '$1- ').replace(/^(\s*(?:[-*+\u2022]\s+)?)[\u274c\u2716\u2717]\ufe0f?\s*/, '$1- ').replace(/^(\s*)- - /, '$1- ');
    line = line.replace(new RegExp('^(\\s*)\\ud83d\\udccd\\s*(?=[^\\n]*(?:\\d\\s*(?:de\\s+)?(?:' + MONTH + ')(?:\\s+(?:del?\\s+)?20\\d\\d)?|\\d/20\\d\\d)\\W*$)', 'i'), '$1').replace(/^(\s*)\ud83d\udccd\s*/, '$1Town: ').replace(/^(\s*)(?:\ud83d\udcc5|\ud83d\udcc6|\ud83d\uddd3\ufe0f?)\s*/, '$1Dates: ').replace(/^(\s*)(?:\ud83d\udcb6|\ud83d\udcb0|\ud83d\udcb5)\s*/, '$1Price: ');   // the pin, the calendar and the money
    // "Salut, tu peux regarder les prix ? hotel mercure annecy sud et ibis annecy centre, du 12 au 14 mars 2027": the question goes.
    if (DAYSAID.test(line)) put('^\\W*[^?\\d:]{3,70}\\?\\s+(?=h[o\\u00f4]tel\\s+\\S)', function (m) { return HOTEL1.test(m) ? m : ''; }, 'i');
    // Two hotels in small letters with one stay behind them: each on its own line, with the stay.
    if (DAYSAID.test(line)) put('^(\\W*)(h[o\\u00f4]tel\\s[^,.:;()\\d]{4,50}?)\\s+(?:' + X.and + ')\\s+([^,.:;()\\d]{4,50})(,\\s*[^:]*\\d[^:]*)$', function (m, a, x, y, rest) { return x === x.toLowerCase() && y === y.toLowerCase() && (HOTEL1.test(y) || HOUSES.test(y) || /^(?:ibis|novotel|mercure|casa|mama|motel|riad|campanile|kyriad|nh|ac|b&b)\s/.test(y)) ? a + x + rest + '\n' + y + rest : m; }, 'i');
    // "Marie propose H\u00f4tel A", "yo prefiero Hotel B", "les 2 et 3 juin \u00e0 l'H\u00f4tel C": the name begins at the hotel.
    put('(^|[,.;]\\s*|\\s(?:et|y)\\s+)(?:[A-Z\\u00c0-\\u00dd]?[a-z\\u00e0-\\u00ff\\u2019\']+\\s+){0,3}(?:propose|sugg\\u00e8re|pr\\u00e9f\\u00e8re|pr\\u00e9f\\u00e9rerais|plut\\u00f4t|propone|sugiere|prefiere|prefiero|preferimos|recomienda|recommande)\\s+(?:(?:le|el|l[\'\\u2019])\\s*)?(?=(?:\\*\\*)?[Hh][o\\u00f4]tel\\s)', function (m, a) { return a; }, 'g');
    put('^(\\W*)(?:les|los)\\s+(?=\\d{1,2}\\s)', function (m, a) { return a; }, 'i');
    put('(20\\d\\d),?\\s+(?:\\u00e0\\s+l[\'\\u2019]|au\\s+|en\\s+el\\s+|en\\s+la\\s+)(?=(?:h[o\\u00f4]tel|parador|hostal|casa|relais|ch\\u00e2teau)' + TE + ')', function (m, a) { return a + ', '; }, 'i');
    // A sentence over the list ("On h\u00e9site entre trois h\u00f4tels pour 4 du 23 au 25 avril :"): its people are said as people, and the asking goes.
    if (/:\s*(?:\*\*|__)?\s*$/.test(line) && !/^\s*[-*+\u2022|]\s/.test(line) && SEVERAL.test(line) && !ONEHOTEL.test(line)) {
      put('^(\\W*)(?:(?:on|nous|je|j[\'\\u2019])\\s?)?(?:h[\\u00e9e]sit\\S+ entre|compar(?:e|ons)|(?:estoy |estamos )?(?:dud(?:o|amos|ando)|comparando|comparo|comparamos)(?: entre)?|estamos entre)\\s+(?=\\S)', function (m, a) { return a; }, 'i');
      put('\\s(?:pour|para|\\u00e0|(?:on|nous) (?:est|sera|sommes|serons)|somos|seremos)\\s+' + NUMW + '(?=\\s*(?:$|[,.;:)(])|\\s+(?:du|des|le|la|\\u00e0|en|dans|pr[\\u00e8e]s|pour|arriv\\S*|d[\\u00e9e]part|del|el|cerca|para|por|entrada|llegada|check-in)\\s)', function (m, n) { n = num(n); return n > 1 ? ' for ' + n + ' people' : m; });
    }
    // A label in front ("**Quartier:** Le Marais", "- Prix: ..."), or a cell of a table's first row.
    var label = function (x) { for (var k = 0; k < X.labels.length; k++) if (new RegExp('^(?:' + X.labels[k][0] + ')$', 'i').test(x)) return X.labels[k][1]; return ''; };
    if (/\t|\S\s*\|\s*\S/.test(line)) {
      var C = line.split(/(\t|\|)/), W = C.filter(function (c) { return /[^\s|:-]/.test(c); });
      if (W.length > 1 && W.every(function (c) { return !/\d/.test(c); }) && W.filter(function (c) { return label(c.replace(/\*\*|__/g, '').trim()); }).length > W.length / 2) { line = C.map(function (c) { var w = label(c.replace(/\*\*|__/g, '').trim()); return w ? c.replace(/\S(?:.*\S)?/, w) : c; }).join(''); return line; }
    }
    put('^(\\s*(?:[-*+\\u2022]\\s+|\\d{1,2}[.)]\\s+)?(?:[^\\s' + LETTER + '*_#|]{1,3}\\s*)?(?:\\*\\*|__)?\\s*)([^:*_|\\t]{2,40}?)(\\s*(?:\\*\\*|__)?:)', function (m, a, w, z) { var y = label(w.trim()); return y ? a + y + z : m; }, 'i');
    put('^(\\W*)Hotel(?:\\*\\*)?\\s*:\\s*(?:\\*\\*)?\\s*(?=[A-Z\\u00c0-\\u00dd0-9])', function (m, a) { return a; }, '');
    X.step.forEach(function (s) { put('^(\\W*)(?:' + s[0] + ')\\s*(\\d{1,2})(?:\\s*(?:-|\\u2013|' + X.to + ')\\s*(\\d{1,2}))?' + TE + '(?=\\s*(?:[:.,)(\\u2013\\u2014-]|\\*\\*|$))', function (m, a, x, y) { return a + s[1] + (y ? 's ' + x + '-' + y : ' ' + x); }, 'i'); });
    // "Bonjour, je cherche un hôtel à Séville, 3 nuits ... J'hésite entre :" stands over the hotels: a heading with its town and its nights.
    put('^\\W*(?:[^,.:!\\d]{2,20}[,.!]\\s*)?(?:' + X.seek + ')\\s+(?:' + X.into + ')\\s+(?=\\S)', function (m, at, all) { return /^[A-Z\u00c0-\u00dd]/.test(all.slice(at + m.length)) ? 'hotels in ' : m; }, 'i');
    put('^(\\W*)(?:[^\\s' + LETTER + ']*(?:voici|voil\\u00e0|aqu\\u00ed (?:tienes|est\\u00e1)|esta es)\\s+)?(?:' + X.mine + ')\\s+(?=\\S)', function (m, a, at, all) { return /^[A-Z\u00c0-\u00dd]/.test(all.slice(at + m.length)) ? a + 'hotels in ' : m; }, 'i');
    // "C'est pour le 8-10 octobre.", "Week-end à Bordeaux" on a line of its own, "On hésite entre ces deux-là pour Lille :".
    put('^(\\W*)(?:' + X.when + ')\\s+(?=(?:(?:' + X.from + ')\\s+)?' + WK + '?\\d{1,2}(?!\\d))', function (m, a) { return a + 'Dates: '; }, 'i');
    if (!HOTEL1.test(line)) put('^(\\W*)(?:s\\u00e9jour|voyage|vacances|escapade|estancia|viaje|vacaciones|escapada)\\s+(?=(?:' + X.from + ')\\s+' + WK + '?\\d{1,2}(?!\\d)[^:]*20\\d\\d\\W*$)', function (m, a) { return a + 'Dates: '; }, 'i');
    if (/^\W*Dates: /.test(line)) put('[,.;]\\s*[^,.;\\d?]{3,60}\\?\\s*$', function () { return ''; }, '');
    put('^(\\W*)(?:' + X.trip + ')\\s+(?:' + X.into + ')\\s+([^\\s,:()\\d]+(?:[ -][^\\s,:()\\d]+){0,2})\\W*$', function (m, a, t) { return CITY.test(t) ? a + 'hotels in ' + t + ':' : m; }, 'i');
    put('^.*?(?:' + X.torn + ')' + TE + '[^:\\d]{0,40}?\\s(?:' + X.into + '|' + X.for1 + ')\\s+([^\\s,:()\\d]+(?:[ -][^\\s,:()\\d]+){0,2})\\s*:\\s*$', function (m, t) { return CITY.test(t) ? 'hotels in ' + t + ':' : m; }, 'i');
    if (/\d|:\s*$/.test(line)) put('^(\\W*)(?:' + X.trip + ')\\s+(?:' + X.into + ')\\s+(?=\\S)', function (m, a, at, all) { var t = all.slice(at + m.length); return /^[A-Z\u00c0-\u00dd]/.test(t) && !new RegExp('^(?:' + X.lands + ')' + TE, 'i').test(t) ? a + 'hotels in ' : m; }, 'i');
    put('^(\\W*)(?:' + X.hotels + ')(?:\\s+[^\\s(]+){0,3}\\s*\\(([^\\s,()\\d]+(?:[ -][^\\s,()\\d]+){0,2}),\\s*(?=[^()]*\\d)([^()]*)\\)', function (m, a, t, d) { return CITY.test(t) ? a + 'hotels in ' + t + ', ' + d : m; }, 'i');
    put('^(\\W*)(?:(?:les|los|nos|mes|nuestros|mis)\\s+)?(?:\\d+|deux|trois|quatre|cinq|dos|tres|cuatro|cinco)?\\s*(?:' + X.hotels + ')\\s+(?:que|qui)\\s[^:.]{3,50}?\\s(?:' + X.into + ')\\s+([^\\s,:()\\d]+(?:[ -][^\\s,:()\\d]+){0,2})\\s*:', function (m, a, t) { return CITY.test(t) ? a + 'hotels in ' + t + ':' : m; }, 'i');
    // Hotels in the plural and a town: a heading or a question, never a hotel ("Quel est le prix de ces hôtels à Prague du 6 au 9 décembre ?", "Hoteles para comparar en Londres, ...:"). Its days and its people stay.
    if (!/^\W*hotels in /.test(line) && new RegExp('(?:^\\W*[Hh]|\\sh)' + X.hotels.slice(1) + TE).test(line) && !/[:?!]\s*[A-Z\u00c0-\u00dd0-9]/.test(line)) put('^(\\W*)([^\\n]*?)[Hh]' + X.hotels.slice(1) + TE + '([^\\n]*?)\\s(' + X.into + '|' + X.for1 + ')\\s+([A-Z\\u00c0-\\u00dd][^\\s,.:;?!()\\d]*(?:[ -](?:de |del |la )?[A-Z\\u00c0-\\u00dd][^\\s,.:;?!()\\d]*){0,2})([^\\n]*)$', function (m, a, pre, mid, p, t, rest) {
      var sure = CITY.test(t) && (CITY.exec(t) || [''])[0].length >= t.split(' ')[0].length;
      if (!/^[A-Z\u00c0-\u00dd]/.test(t) || (!sure && (new RegExp('^(?:' + X.for1 + ')$', 'i').test(p) || new RegExp('^(?:' + X.lands + '|no\u00ebl|navidad|p\u00e2ques)' + TE, 'i').test(t) || !/^\s*(?:[,:(?]|$)/.test(rest)))) return m;
      // "H\u00f4tels du 23 au 25 avril 2027 \u00e0 Biarritz :", "Du 23 au 25 avril 2027, voici trois h\u00f4tels \u00e0 Biarritz :": the days and the people in front of the town go behind it.
      var says = new RegExp('\\d(?:er|ro|\\u00ba)?\\s+(?:de\\s+)?(?:' + MONTH + ')|\\d[/.]\\d|(?:' + X.for1 + ')\\s+\\d|\\d+\\s+(?:' + X.night + '|adult|people|person|voyageur|viajero|h[u\\u00f3]e?spe|ni\\u00f1o|enfant)', 'i');
      var kept = [pre.slice(0, pre.lastIndexOf(',') + 1).replace(/,\s*$/, ''), mid.trim().replace(/^[,(]\s*|[,)]$/g, '')].filter(function (x) { return says.test(x); }).join(', ');
      return 'hotels in ' + t + (kept ? ', ' + kept : '') + (/\d/.test(rest) ? (kept && /^\s*[^\s,(]/.test(rest) ? ',' : '') + rest.replace(/\s*[?!.:]*\s*$/, '') : '') + ':';
    }, 'g');
    // "Road trip en Bretagne, juillet 2027": the title of a trip, with a month and no day.
    if (!HOTEL1.test(line)) put('^\\W*(?:road[ -]?trip|circuit|tour|ruta|itin\\S+|' + X.trip + ')\\s[^:\\d]{3,50}(?:' + MONTH + ')\\s+(?:de[l]?\\s+)?20\\d\\d\\W*$', function () { return 'Here are:'; }, 'i');
    // "10-13 avril 2027 Vienne : Hotel Sacher, Hotel Imperial": the town goes before its days, as in the lines the reader knows.
    put('^(\\W*)(\\d{1,2}[^:\\n]{3,40}?20\\d\\d)[\\s,\\u2013-]+([A-Z\\u00c0-\\u00dd][^\\s,:()\\d]*(?:[ -][^\\s,:()\\d]+){0,2})\\s*:\\s*(?=\\S)', function (m, a, d, t) { return CITY.test(t) ? a + t + ' ' + d + ': ' : m; }, 'g');
    // Two hotels behind their town and days: each on its own line (with three or more the reader parts them itself).
    put('^(\\W*[^:,\\d]{3,30}\\s[^:\\n]*\\d[^:\\n]*:)\\s*([^,:\\n]{4,60}),\\s*([^,:\\n]{4,60})$', function (m, a, x, y) { return HOTEL1.test(x) && HOTEL1.test(y) && !HOTEL1.test(a) ? a + '\n' + x + '\n' + y : m; }, 'g');
    if (/^\W*hotels in [^:]+:/.test(line)) { put('([:,]\\s*|\\s(?:' + X.and + ')\\s+)(?:l[\'\\u2019]|le |la |les |el |los )(?=[A-Z\\u00c0-\\u00dd])', function (m, a) { return a; }, 'g'); put('\\s(?:' + X.and + ')\\s+(?=[A-Z\\u00c0-\\u00dd][^.:]*\\.)', function () { return ' and '; }, ''); }
    // "Nous serons 4 (2 adultes, 2 enfants) à Londres du 25 au 29 octobre.": where, when and who, for the hotels under it.
    if (new RegExp('^\\W*(?:[^,.!\\d]{2,20}[,.!]\\s*)?(?:' + X.going + ')' + TE, 'i').test(line) && /\d/.test(line) && !HOTEL1.test(line.replace(new RegExp(X.hotels, 'gi'), '')) && !/\?/.test(line)) put('^.*?\\s(?:' + X.into + ')\\s+([^\\s,.:()\\d]+(?:[ -](?!du |del |de |le |el )[^\\s,.:()\\d]+){0,2})(?=[\\s,.:(])', function (m, t) {
      if (!CITY.test(t)) return m;
      var who = m.match(/\d{1,2}\s+[a-z\u00e0-\u00ff]{5,}/gi) || [], some = new RegExp('(?:' + X.going + ')\\s+(?:\\u00e0\\s+|a\\s+)?' + NUMW + '(?=\\s+(?:' + X.into + ')\\s|\\s*[,(])', 'i').exec(m), k = some && num(some[some.length - 1]);
      if (k > 1 && !who.length) who = [k + ' people']; return 'hotels in ' + t + (who.length ? ', ' + who.join(', ') + ',' : '');
    }, 'i');
    if (/^hotels in /.test(line)) put('[.!]\\s+(?:[^.:\\d]{3,40}(?:' + X.hotels + ')|[^.:\\d]{3,40}(?:liste|lista|options?|opciones))\\s*:\\s*$', function () { return ':'; }, 'i');
    put('\\.\\s+(?:' + X.there + ')\\s+(?=\\S)', function () { return '\n'; }, 'i');
    put('^(\\W*(?:Days? [\\d-]+\\s*)?[^:]*:\\s*)[^:]*?\\s([A-Z\\u00c0-\\u00dd][^\\s,]*(?: [A-Z\\u00c0-\\u00dd][^\\s,]*)*),\\s*(?:nuit(?:\\u00e9e)?|noche|dodo|h\\u00f4tel|hotel) (?:au|\\u00e0 l[\'\\u2019]|\\u00e0|en el|en|chez)\\s*(?=[A-Z\\u00c0-\\u00dd])', function (m, a, t) { return CITY.test(t) ? a + '1 night, ' + t + ', ' : a + '1 night, '; }, '');
    // "Meilleur emplacement : Hôtel Brighton": the hotel's name begins behind the praise.
    put('^(\\W*)(?:' + X.award + ')' + TE + '[^:*|\\t]{0,45}:\\s*(?=(?:\\*\\*)?\\s*\\S)', function (m, a, at, all) { var h = all.slice(at + m.length).replace(/^[*\s]+/, '').split(/\*\*|[,(\u2013\u2014]/)[0]; return /^[A-Z\u00c0-\u00dd]/.test(h) && HOTEL1.test(h) ? a : m; }, 'i');
    // A whole sentence about a hotel ("Palace de la rive gauche, spa et brasserie.") is no hotel.
    if (/^\s*[A-Z\u00c0-\u00dd][^:*|\t\d]{25,}\.\s*$/.test(line) && line.trim().split(/\s+/).length > 5 && !/h[o\u00f4]tel/i.test(line) && new RegExp('\\s(?:' + X.prose + ')\\s+[a-z\\u00e0-\\u00ff]').test(line)) { put('^\\s*(?=\\S)', function () { return 'It has '; }, ''); return line; }
    put(TB + '(?:' + X.hour + ')\\s+(?:las\\s+)?(\\d{1,2})\\s?(?:h|:)\\s?(\\d\\d)?(?:\\s?h(?:s|oras)?\\.?)?' + TE, function (m, a, h, n) { return a + 'from ' + h + ':' + (n || '00'); });
    put(TB + '(?:nuit(?:\\u00e9e)?s?|noches?)\\s+(?=(?:du|del)\\s+\\d{1,2}(?:\\s+\\S+){0,3}?\\s+(?:au|al)\\s)', function (m, a) { return a; });
    put('(h[o\\u00f4]tel\\s+)V(?=\\s+\\S)', function (m, a) { return a + 'Vee'; });
    put(TB + 'V([\\u00e0-\\u00ff])([' + LETTER + ']*)', function (m, a, c, z) { return a + 'V' + c.normalize('NFD').charAt(0) + z; }, 'g');   // "Vérone": the reader takes a V before an accent for "versus"
    put('[.,;!]\\s+(?:' + X.torn + ')\\s*:\\s*$', function () { return ':'; }, 'i');
    put(TB + 'ibis(?=\\s)', function (m, a) { return a + 'Ibis'; }, 'g');   // written small by the chain itself
    put('[\\s,]+(?:svp|stp|s[\'\\u2019]il (?:vous|te) pla[i\\u00ee]t|por favor|porfa)\\s*[.!?]*$', function () { return ''; }, 'i');
    put('([.!?])\\s*(?:(?:un grand |mille |muchas |mil )?(?:merci|gracias))' + TE + '[^,;:\\d]{0,40}$', function (m, a) { return a; }, 'i');
    put(TB + '(?:' + X.ask + ')' + TE + '(\\s*[?:.!])?', function (m, a, z) { return a + 'can you compare these hotels' + (z ? z.trim() : ''); });
    if (!HOTEL1.test(line.replace(new RegExp(X.hotels, 'gi'), ''))) put('^\\W*(?:(?:petit|rapide|mon|notre|ma|mi|nuestro|nuestra) )?(?:comparatif|comparaison|r\\u00e9capitulatif|r\\u00e9cap|r\\u00e9sum\\u00e9|itin\\u00e9raire|s\\u00e9lection|liste|comparativa|comparaci\\u00f3n|resumen|itinerario|selecci\\u00f3n|lista)' + TE + '[^\\d:]{0,50}:?\\s*(?:\\*\\*)?$', function () { return 'Here are:'; }, 'i');
    put('(^\\W*|[,.;:(]\\s*(?:(?:et|y) )?)(?:(?:nous|on) (?:sommes|est|serons|sera|part)|somos|seremos|vamos|iremos|viajamos|estaremos) (?:(?:\\u00e0|a|unas?|un groupe de|un grupo de) )?' + NUMW + '(?:\\s+(?:personnes?|personas?|voyageurs|viajeros|amis|amies|amigos|amigas))?(?=\\s*(?:$|[,.;:!)])|\\s+(?:et|y|en|pour|para|qui|que)\\s)', function (m, a, n) { n = num(n); return n ? a + 'we are ' + n + ' people' : m; }, 'i');
    put(TB + '(?:(?:une|la|notre|una|nuestra) )?(?:petite )?(?:famille|familia) (?:de|d[\'\\u2019]) ?' + NUMW + '(?:\\s+(?:personnes?|personas?))?' + TE, function (m, a, n) { n = num(n); return n ? a + 'family of ' + n : m; });
    put('^(\\W*)(?:(?:les|los|nos|mes|nuestros|mis|notre liste d[\'\\u2019]) ?)?(?:' + X.hotels + ')(?=\\W*$)', function (m, a) { return a + 'Hotels'; }, 'i');   // "Hoteles:" on a line of its own
    // "Tu peux regarder l'Hôtel A et l'Hôtel B", "¿Puedes mirar Hotel A": the name begins behind the asking.
    put('^(\\W*(?:(?:hola|bonjour|salut|oye|coucou|bonsoir)\\W+)?)(?:peux-tu|tu peux|pouvez-vous|vous pouvez|pourrais-tu|tu pourrais|pourriez-vous|(?:me )?(?:puedes|podr\\u00edas|puede|podr\\u00eda))\\s+(?:me\\s+)?(?:regarder|v\\u00e9rifier|checker|comparer|chercher|trouver|voir|mirar|comparar(?:me)?|ver|revisar|buscar(?:me)?|consultar|checar)\\s*:?\\s*(?:(?:les prix|le prix|el precio|los precios)\\s+(?:de |du |del |pour )?)?(?:l[\'\\u2019]|le |la |el )?(?=\\S)', function (m, a, at, all) { return /^(?:[A-Z\u00c0-\u00dd]|h[o\u00f4]tel )/.test(all.slice(at + m.length)) && HOTEL1.test(all.slice(at + m.length)) ? (/[a-z]/i.test(a) ? '' : a) : m; }, 'i');
    X.opens.forEach(function (o) { put('^([^' + LETTER + ']*)(?:' + o[0] + ')' + TE + ',?', function (m, a) { return a.replace(/[\u00a1\u00bf]/g, '') + o[1]; }, 'i'); });
    line = line.replace(/[\u00a1\u00bf]/g, '');
    X.remarks.forEach(function (r) { put(TB + '(?:' + r[0] + ')' + TE, function (m, a) { return a + r[1]; }); });
    // "Hôtel X - élégant, près de la gare", "Hotel Y (tranquilo)": what is said about a hotel, as English says it.
    put('(\\S\\s[-\\u2013\\u2014]\\s+|\\*\\*\\s*:?\\s*|\\S:\\s+|\\s\\()(' + X.praise + ')' + TE, function (m, a, w, at, all) {
      var up = /^[A-Z\u00c0-\u00dd]/.test(w), rest = all.slice(at + m.length).split(/[,.;(|*]/)[0];
      var kind = X.caps && /^\S*hotels?$/i.test(w) && !/:\s+$/.test(a) && /^\s*(?:$|[a-z\u00df-\u00ff(])/.test(rest);   // German writes its nouns large: "Boutiquehotel im Tiergarten" is a remark
      if ((HOTEL1.test(w + rest) && !kind) || (up && !X.caps && (/:\s+$/.test(a) || /^\s+(?:\S+\s+)?[A-Z\u00c0-\u00dd]/.test(rest)))) return m;   // "Hôtel : Grand Hôtel de Bordeaux": a name, no praise
      var y = /^\s*(?:$|[;.])/.test(all.slice(at + m.length)) ? 'breakfast included' : up ? 'Modern' : 'modern'; TOLD.push([y, w]); return a.replace(/:\s+$/, ' - ') + y;
    });
    // Days: "lundi 14 mai 2027", "14 de mayo de 2027", "1er juin". Never the street of the 8 May, nor a hotel named after a day.
    put(TB + '(' + WK + ')?(\\d{1,2})' + X.nth + '(\\s*|[-/])' + X.of + '(' + MONTH + ')(?:\\.|' + TE + ')(?:(?:,?\\s+(?:del?\\s+)?|[-/])(20\\d\\d)(?!\\d))?', function (m, a, w, d, gap, mon, y, at, all) {
      var k = 0; while (k < 12 && !new RegExp('^(?:' + X.months[k] + ')$', 'i').test(mon)) k++;
      if (+d < 1 || +d > 31 || k > 11 || /\d[.,]?$/.test(all.slice(0, at + a.length))) return m;
      if (!w && !y && STREETS.test(all.slice(0, at + a.length)) && !new RegExp('^\\s*(?:-|\\u2013|(?:' + X.to + ')' + TE + ')').test(all.slice(at + m.length))) return m;
      return a + d + ' ' + EN12[k] + (y ? ' ' + y : '');
    });
    put('^(\\W*)Night \\d{1,2}(?:\\*\\*)?\\s*[-\\u2013\\u2014:,(]\\s*(?:(?:' + X.on + ')\\s+)?(?:' + WK + ')?(\\d{1,2} (?:' + EN12.join('|') + ')(?: 20\\d\\d)?)\\)?(?:\\*\\*)?\\s*[-\\u2013\\u2014:,]\\s*', function (m, a, d) { return a + d + ', 1 night, '; }, 'i');
    // "du 14/5 au 16/5", "le 14/5, 2 nuits": the day first, and no year.
    var dm = function (d, m) { return +d > 0 && +d < 32 && +m > 0 && +m < 13 ? +d + ' ' + EN12[m - 1] : ''; };
    put('(^|[^\\d.,/' + LETTER + '])(\\d{1,2})/(\\d{1,2})(\\s*(?:-|\\u2013|\\u2192)\\s*|\\s+(?:' + X.to + ')\\s+)(?:' + WK + ')?(\\d{1,2})/(\\d{1,2})(?![\\d/])', function (m, a, d, n, t, e, o) { return dm(d, n) && dm(e, o) ? a + dm(d, n) + ' to ' + dm(e, o) : m; });
    put(TB + '((?:' + X.from + '|' + X.on + ')\\s+(?:' + WK + ')?)(\\d{1,2})/(\\d{1,2})(?![\\d/])', function (m, a, w, d, n) { return dm(d, n) ? a + w + dm(d, n) : m; });
    // "nuit du 5 juin": one night. "21 et 22 janvier": two days in a row, one night between them; "2 nuits (12 et 13 août)": the nights themselves.
    put(TB + '(?:nuit(?:\\u00e9e)?|noche)\\s+(?:du|del)\\s+(?:' + WK + ')?(\\d{1,2} (?:' + EN12.join('|') + ')(?: 20\\d\\d)?)(?!\\s*(?:' + X.to + '|-|\\u2013)' + TE + ')', function (m, a, d) { return a + d + ', 1 night'; });
    put(TB + '(?:(?:les|las)\\s+)?(?:nuits|nuit\\u00e9es|noches)\\s+(?:du|des|del|de los d\\u00edas|de)\\s+(?:' + WK + ')?(\\d{1,2})(?:\\s+(?:' + EN12.join('|') + '))?\\s+(?:' + X.and + ')\\s+(?:(?:du|del|au|al)\\s+)?(?:' + WK + ')?(\\d{1,2})(\\s+(?:' + EN12.join('|') + ')(?: 20\\d\\d)?)', function (m, a, x, y, mon) { return +y === +x + 1 ? a + x + mon + ', 2 nights' : m; });   // "noches del 12 y 13 de junio": both are nights
    put('(^|[^\\d.,/' + LETTER + '])(\\d{1,2})' + X.nth + '\\s+(?:' + X.and + ')\\s+(\\d{1,2})(?=' + X.nth + '\\s+(?:' + EN12.join('|') + '))', function (m, a, x, y, at, all) { return +y !== +x + 1 ? m : new RegExp(TB + '(?:2|' + X.count[1] + ')\\s+(?:' + X.night + '|nights)' + TE, 'i').test(all) ? a + x : (ONES.push([+x, +y]), a + x + ' to ' + y); });
    // "du 14 au 16 May": the first day without its month, and the words between two days.
    var DAY2 = '(?=(?:' + WK + ')?\\d{1,2}' + X.nth + '(?:\\s+(?:' + MONTH1 + ')|[./]\\d))';
    put('(^|[^\\d.,/' + LETTER + '])(' + WK + ')?(\\d{1,2})' + X.nth + '(?:\\s*(?:-|\\u2013|\\u2192)\\s*|\\s+(?:' + X.to + ')\\s+)(?:(?:' + X.on + ')\\s+)?' + DAY2 + '(?:' + WK + ')?', function (m, a, w, d) { return a + d + ' to '; });
    put('((?:' + MONTH1 + ')(?: 20\\d\\d)?|[./]\\d{2,4})\\s*(?:,\\s*)?(?:' + X.to + ')\\s+(?:(?:' + X.on + ')\\s+)?(?:' + WK + ')?(?=\\d{1,2}(?:\\s+(?:' + MONTH1 + ')|[./]\\d))', function (m, a) { return a + ' to '; });
    var AFTER2 = '(?:' + WK + ')?(?=\\d{1,2}(?:\\s+to\\s+(?:' + WK + ')?\\d|\\s+(?:' + MONTH1 + ')|[./]\\d{1,2}(?!\\d*\\s*(?:' + COINS[0][0] + '))))';
    put('(free cancellation[^.;|]{0,15}?)(?:' + X.until + ')\\s+' + AFTER2, function (m, a) { return a + 'until '; });
    put(TB + '(?:' + X.incoming + ')\\s*:?\\s*(?:(?:' + X.on + '|' + X.from + ')\\s+)?' + AFTER2, function (m, a) { return a + 'check-in '; });
    put(TB + '(?:' + X.out + ')\\s*:?\\s*(?:(?:' + X.on + ')\\s+)?' + AFTER2, function (m, a) { return a + 'check-out '; });
    put(TB + '(?:' + X.from + ')\\s+' + AFTER2, function (m, a) { return a + 'from '; });
    put('^(\\W*Dates(?:\\*\\*)?:(?:\\*\\*)?\\s*)from\\s+(?=\\d)', function (m, a) { return a; }, 'i');
    put(TB + '(?:' + X.on + ')\\s+' + AFTER2, function (m, a) { return a; });
    put(TB + WK + '(?=\\d{1,2}(?:\\s+to\\s+\\d|\\s+(?:' + MONTH1 + ')))', function (m, a) { return a; });
    // Nights, people, rooms.
    put(TB + NUMW + '\\s*(?:' + X.night + ')' + TE, function (m, a, n, at) { var name = at > 2 && /^[A-Z]/.test(n); n = num(n); return n && !name ? a + n + (n === 1 ? ' night' : ' nights') : m; });   // "Hôtel des Trois Nuits" is a name
    X.who.forEach(function (w) { put(TB + NUMW + '\\s*(?:' + w[0] + ')' + TE, function (m, a, n) { n = num(n); return n ? a + n + ' ' + (n === 1 ? w[1] : w[2]) : m; }); });
    put(TB + '(?:' + X.for1 + ')\\s+' + NUMW + '(?=\\s*(?:$|[,.;)])|\\s+(?:adult|person|people|child|room|night|bab|bed))', function (m, a, n) { n = num(n); return n ? a + 'for ' + n : m; });
    put('\\s(?:' + X.and + ')\\s+(?=\\d{1,2} (?:adult|person|people|child|room|night|bab|bed))', function () { return ' and '; });
    put('\\s(?:' + X.with1 + ')\\s+(?=\\d{1,2} (?:adult|person|people|child|room|night|bab|bed))', function () { return ' with '; });
    // Prices: "à partir de 120 € par nuit" -> "from €120 per night".
    var PER = '(\\s*(?:' + X.per + ')' + TE + ')?';
    COINS.forEach(function (c) {
      put('(^|[^\\d.,])' + SUM + '\\s?(?:-|\\u2013|' + X.to + ')\\s?' + SUM + '\\s?(?:' + c[0] + ')' + TE + PER, function (m, a, x, y, p) { return a + c[1] + x.replace(/\D/g, '') + '-' + y.replace(/\D/g, '') + (p ? ' per night' : ''); });
      put('(^|[^\\d.,])' + SUM + '\\s?(?:' + c[0] + ')' + TE + PER, function (m, a, x, p) { return a + c[1] + x.replace(/\D/g, '') + (p ? ' per night' : ''); });
    });
    put('([\\u20ac$\\u00a3]\\s?\\d[\\d.,]*)\\s*(?:' + X.per + ')' + TE, function (m, a) { return a + ' per night'; });
    put(TB + '(?:' + X.about + ')\\s+(?=[\\u20ac$\\u00a3~])', function (m, a) { return a + 'from '; });
    put(TB + '(?:' + X.upto + ')\\s+(?=[\\u20ac$\\u00a3])', function (m, a) { return a + 'under '; });
    put(TB + '(?:' + X.per + ')' + TE, function (m, a) { return a + 'per night'; });
    // "Hôtels à Lisbonne", "Viaje a Roma": where the whole text is about. Between two hotels: and, or.
    put(TB + '(' + X.nouns + ')((?:\\s+[^\\s.:;,]+){0,4}?)\\s+(?:' + X.into + ')\\s+(?=\\S)', function (m, a, w, rest, at, all) { return !/^[A-Z\u00c0-\u00dd]/.test(all.slice(at + m.length)) ? m : a + (new RegExp('^(?:' + X.hotels + ')$', 'i').test(w) ? 'hotels' : 'trip') + rest + ' in '; });
    // "On hésite entre l'Hôtel A et l'Hôtel B à Paris": between, the article off, and the town behind the name.
    put('(we are deciding|compare)\\s+entre\\s+', function (m, a) { return a + ' between '; });
    var many = /\s(?:and|or|vs\.?|entre|between|et|y|ou|o)\s|,[^,]*,/.test(line.replace(/\d.*$/, '')) || /^\W*(?:we are|hotels|can you|compare)/.test(line);
    ['(?:[ -][^\\s,.;:()\\d]+)', ''].forEach(function (more) { put('(\\S)\\s+(?:' + X.at + ')\\s+([^\\s,.;:()\\d]+' + more + ')(?=\\s*(?:$|[,.;:?(]|from \\d|for \\d|\\d))', function (m, a, t) { return CITY.test(t) ? a + (many ? ' in ' : ', ') + t : m; }); });
    put('\\s(?:' + X.and + ')\\s+(?=(?:(?:le|el|l[\'\\u2019])\\s*)?(?:h[o\\u00f4]tel|hostal|hostel|parador|riad)' + TE + ')', function () { return ' and '; });
    put('\\s(?:' + X.or + ')\\s+(?=(?:(?:le|el|l[\'\\u2019])\\s*)?(?:h[o\\u00f4]tel|hostal|hostel|parador|riad)' + TE + ')', function () { return ' or '; });
    line = line.replace(new RegExp('^(.*\\S)\\s(?:' + X.or + ')\\s+(?=[A-Z\\u00c0-\\u00dd])'), function (m, a, at) { return HOTEL1.test(a) || HOUSES.test(a) ? (HOTEL1.test(line.slice(m.length)) || HOUSES.test(line.slice(m.length)) ? a + ' or ' : m) : m; });
    put('(between |and |or )(?:l[\'\\u2019]|le |la |el )(?=(?:h[o\\u00f4]tel|hostal|parador|riad)' + TE + ')', function (m, a) { return a; });
    // "Mes 4 hôtels pour Tokyo en avril (3 au 10 avril 2027)": a heading, whatever stands between its town and its days.
    var few = new RegExp('(?:^|[^' + LETTER + '])(?:' + X.hotels + ')' + TE, 'i').test(line) && !/^\W*hotels in |\||\t|\?/i.test(line) && !/h[o\u00f4]tel\s+[A-Z\u00c0-\u00dd]/.test(line), D = few ? nextDate(line) : null, town = '';
    if (D && /^[\s).:,]*(?:\(?\d{1,2} (?:nights?|adults?|people)[\s).:,]*)*$/.test(line.slice(D.end))) {
      line.slice(0, D.at).replace(new RegExp('\\s(?:' + X.into + '|pour|para|de|d[\'\\u2019])\\s*([A-Z\\u00c0-\\u00dd][^\\s,.:()]*(?:[ -][^\\s,.:()]+){0,2})', 'g'), function (m, t) { for (t = t.split(' '); t.length && !town; t.pop()) if (CITY.test(t.join(' '))) town = t.join(' '); return m; });
      // The nights and the people that stood between the town and the days go behind them.
      var more1 = (line.slice(0, D.at).match(/(?:^|[\s,(])\d{1,2} (?:nights?|adults?|people|child(?:ren)?|rooms?)(?![a-z])/gi) || []).map(function (x) { return x.replace(/^[\s,(]+/, ''); });
      if (town) line = 'hotels in ' + town + ', ' + line.slice(D.at).replace(/^\(|\)/g, '');
      if (town && more1.length) line = line.replace(/\s*:?\s*$/, '') + ', ' + more1.join(', ') + ':';
    }
    return line;
  }
  function told(text) {
    var A = tongueOf(text); A = A.concat(TOLD0.filter(function (l) { return A.indexOf(l) < 0; }));
    TOLD = SAID0.slice(); ONES = []; ownWords = {}; Object.keys(LINE0).forEach(function (k) { ownWords[k] = LINE0[k]; }); asWritten = (TOLD0.length ? TEXT0 : text).replace(/[\u00a0\u202f]/g, ' '); HOTELISH = A.length ? HOTEL1 : HOTEL0; CITY = A.length ? CITY1 : CITY0;
    if (!A.length) return comesGoes(text);
    // A sheet saved in France or Spain parts its columns with ";".
    var H = text.split('\n').filter(function (l) { return /;/.test(l) && !/\t|\|/.test(l); })[0], cols = H ? H.split(';').map(function (c) { return c.replace(/^"|"$/g, '').trim(); }) : [];
    if (cols.length > 1 && A.some(function (l) { return cols.filter(function (c) { return TONGUES[l].labels.some(function (b) { return new RegExp('^(?:' + b[0] + ')$', 'i').test(c); }); }).length > cols.length / 2; })) text = text.split('\n').map(function (l) { return l.split(';').length === cols.length ? l.replace(/;/g, '\t') : l; }).join('\n');
    return text.split('\n').map(function (line) {
      // An address stays as it is.
      var x = comesGoes(line).split(/(\S*(?:https?:\/\/|www\.)\S+)/).map(function (p, k) { return k % 2 ? p : A.reduce(function (y, l) { return tellLine(y, TONGUES[l]); }, p); }).join('');
      if (x !== line) ownWords[plain1(x)] = LINE0[plain1(line)] || line.trim();
      return x;
    }).join('\n').replace(/^([^\n:]*\S)((?:\n[ \t]*(?:[-*+\u2022][ \t]*)?(?:\*\*)?(?:Town|Dates|Nights|check-in|check-out)\b[^\n]*){2,})(?=\n|$)/gmi, function (m, name, rest) {
      // A booking's block: the name, then "Ville : ...", "Arrivée : ...", "Départ : ..." on lines of their own. One line of it.
      var DAY = '(\\d{1,2} (?:' + EN12.join('|') + ')(?: 20\\d\\d)?|\\d{1,2}[./]\\d{1,2}[./]\\d{2,4})', at = function (w) { return (new RegExp(w + '[^\\d\\n]*' + DAY).exec(rest) || [])[1]; };
      var W = /Dates(?:\*\*)?:(?:\*\*)?\s*(\d[^\n]*)/.exec(rest), w = W && nextDate(W[1]);
      var town = (/Town(?:\*\*)?:(?:\*\*)?\s*([^\n*]+)/.exec(rest) || [])[1], a = at('check-in'), b = at('check-out');
      if (!town || !((a && b) || (w && w.days.length === 2)) || nextDate(name) || /^\W*(?:Dates|Town|Price|Nights|Guests|Here are|hotels in)\b/i.test(name)) return m;
      var one = name.replace(/\*\*|__/g, '').trim() + (has(name, town.trim()) ? '' : ', ' + town.trim()) + ', ' + (a && b ? a + ' to ' + b : W[1].slice(w.at, w.end));
      ownWords[plain1(one)] = ownWords[plain1(name)] || name.trim(); return one;
    }).replace(/^\W*Dates\b[^\n:]*:\s*(\d[^\n]*)\n\W*Town:\s*([^\n]+)$/mi, function (m, d, t) { return t.trim() + ', ' + d; }).replace(/^\W*Town:\s*([^\n]+)\n\W*Dates\b[^\n:]*:\s*(\d[^\n]*)$/mi, function (m, t, d) { return t.trim() + ', ' + d; }).replace(/^\W*Town:\s*([^\n:]+)(?=\n)/i, function (m, t) { return t.trim() + ':'; })
      // "Week-end à Bordeaux", its dates on the next line and who comes on the one after: one heading.
      .replace(/^(\W*hotels in [^\n:\d]+):?[ \t]*\n+\W*Dates\b[^\n:]*:\s*(\d[^\n]*?):?[ \t]*((?:\n+\W*(?:\d{1,2} (?:people|person|adults?|child(?:ren)?|bab(?:y|ies)|rooms?|nights?)[ \t]*(?:(?:,|and|et|y|[-\u00b7/+])[ \t]*)?)+(?=\n)){0,2})$/mi, function (m, t, d, who) { return t + ', ' + d + (who ? ', ' + who.replace(/\s+/g, ' ').trim() : '') + ':'; });
  }
  function plain1(x) { return x.replace(/\*\*|__|`|\|/g, '').replace(/^[\s#>*+\u2022-]+/, '').replace(/^\d{1,2}[.)]\s+/, '').replace(/\s+/g, ' ').trim(); }
  // What the reader hands back, in the visitor's own words.
  function own(x, name) {
    if (!x || !TOLD.length) return x;
    var whole = !name && ownWords[plain1(x)]; if (whole) return whole;
    x = x.replace(/^[\s.,;:)]+/, ''); if (name) x = x.replace(/^(?:et puis|puis|ensuite|et|y luego|luego|despu\u00e9s|y)\s+(?=[A-Z\u00c0-\u00dd])/, '');
    return x.split(', ').map(function (y) {
      for (var k = TOLD.length - 1; k >= 0 && asWritten.indexOf(y) < 0; k--) if (TOLD[k][0].length > 2 && y.indexOf(TOLD[k][0]) >= 0) y = y.split(TOLD[k][0]).join(TOLD[k][1]);
      return y;
    }).join(', ');
  }

  // Both orders are read; the one that gives stays of 1 to 30 nights, and dates that exist, wins. A tie goes to the visitor's market.
  function bothOrders(read) {
    var first = (typeof L10N !== 'undefined' && !!L10N && !!TONGUES[L10N.lang]) || !/^(?:us|ph|jp|kr|cn|tw)$/.test(gl), best = null;   // a French or Spanish page: the day first, whatever the market
    [first, !first].forEach(function (df) {
      DF = df; miss = 0;
      var x = read(), n = -4 * miss + (x.base ? 1 : 0);
      x.rows.forEach(function (r) { if (r.i && r.o) n += between(r.i, r.o) <= 30 ? 2 : -3; });
      if (!best || n > best.n) best = { n: n, x: x, df: df };
    });
    DF = best.df;
    return best.x;
  }
  // One line, or one stay= of a link: { h: hotel and town, i: check-in, o: check-out }, '' where it says none.
  function readLine(line) {
    var iso = /,20\d\d-\d\d-\d\d,20\d\d-\d\d-\d\d$/.test(line), x = iso ? line : told(beforeDe(String(line || ''))), r = bothOrders(function () { return { rows: [readOne(x)] }; }).rows[0];
    if (!iso) r.h = own(r.h, true);
    return r;
  }
  // A pasted text. i and o are the dates beside the box: for lines without dates when the text has none at all, or when the
  // visitor set them there (chosen). The lines left out as no hotel are in .left.
  var HOUR = /^\W*(?:(?:today|yesterday|(?:mon|tues|wednes|thurs|fri|satur|sun)day)\W+(?:at\s+)?)?\d{1,2}:\d\d\s*(?:[ap]\.?m\.?)?\W*$/i, WHOAT = /^\s*[A-Z\u00c0-\u00dd][^\s\d,]*(?: [A-Z\u00c0-\u00dd][^\s\d,]*){0,2}\s+\[?\d{1,2}:\d\d(?:\s?[AP]M)?\]?\s*$/;
  var WHO2 = /^\s*\[?\d{1,2}:\d\d\s?(?:[AP]M)?\]?\s+[A-Z\u00c0-\u00dd][^\s\d,]*(?: [A-Z\u00c0-\u00dd][^\s\d,]*){0,2}\s*$|^\s*[A-Z\u00c0-\u00dd][^\s\d,]*(?: [A-Z\u00c0-\u00dd][^\s\d,]*){0,2},?\s+\[\d{1,2}[.\/]\d{1,2}[.\/]\d{2,4},?\s+\d{1,2}:\d\d(?::\d\d)?(?:\s?[AP]M)?\]:?\s*$/;
  var SITE2 = new RegExp('^\\s*(?:(?:www\\.)?' + SITEW + '|or|and|vs\\.?|versus)\\s*$', 'i'), FURN = /^\W*(?:(?:begin )?(?:forwarded|original) message|\S+(?: \S+)? (?:sent|shared) an? (?:link|attachment|photo)|you replied to .*|\S+(?: \S+)? replied to you|seen by .*|(?:media|image|video|audio|sticker|gif|document|photo) omitted|attached: .*|(?:this message was|you) deleted(?: this message)?|missed (?:voice|video) call.*|delivered|edited)\W*$/i;
  // The title of a booking page, copied with its address: "The Langham, Chicago (updated prices 2027)", "Bellagio - Las Vegas, NV | Expedia".
  var PAGE1 = /\s*\((?:updated|new) prices[^()\n]*\)/i, PAGE2 = new RegExp('^([^|\\t]*[^|\\s])\\s+[-\\u2013\\u2014|]\\s+(?:Booking\\.com|Expedia(?:\\.[a-z.]+)?|Hotels\\.com|Agoda(?:\\.com)?|Trip\\.com|Tripadvisor|KAYAK|trivago|Priceline|Orbitz|Travelocity|Hotwire|Google (?:hotels|maps|travel))\\s*$', 'i');
  var SIGNS = /^\W*(?:thanks|thank you|many thanks|cheers|best|(?:kind |best |warm )?regards|sincerely|love|xo+)(?: so much| again)?\s*,\s*$/i;
  // "**Dublin** / Dates: 9 to 11 April 2027 / - The Merrion Hotel ..." and "**Galway** / Dates: ..." under it: two towns or more, each with its days on the next line and its hotels below. Written as the headings they are.
  function blocks(lines) {
    var full = lines.map(function (l, k) { return l.trim() ? k : -1; }).filter(function (k) { return k >= 0; }), out = [], N = full.length;
    var town = function (l) {
      var p = l.replace(/\*\*|__/g, '').replace(/^\s*(?:#{1,6}\s+)?/, '').trim(); if (!p || p.length > 40 || /^(?:[-*+\u2022]|\d{1,2}[.)])\s/.test(p) || HOTELISH.test(p) || HOUSES.test(p) || EVENT.test(p) || readOne(l).found.length) return '';
      return townOnly(p) || placeOf(p);
    }, bare = function (l) { var q = l === undefined ? null : readOne(l); return !!q && !q.h && q.found.length > 0; };
    if (N > 3 && !readOne(lines[full[0]]).found.length && (HOTELISH.test(lines[full[0]]) || HOUSES.test(lines[full[0]])) && town(lines[full[1]]) && bare(lines[full[2]])) return lines;   // the hotel comes first: the days are its own
    // Without a blank line between them: when every line of days stands between a name that is no hotel and a hotel without days, and the text does not end in days.
    var D = full.map(function (k, a) { return bare(lines[k]) ? a : -1; }).filter(function (a) { return a >= 0; }), all = D.length > 1 && D[D.length - 1] < N - 1 && D.every(function (a) { var n = a < N - 1 && readOne(lines[full[a + 1]]); return a > 0 && !!town(lines[full[a - 1]]) && n && !n.found.length && HOTELISH.test(n.h); });
    for (var a = 0; a < N - 2; a++) {
      var l0 = lines[full[a]], t = town(l0), big = /^\s*(?:#{1,6}\s|\*\*|__)/.test(l0); if (!t || !(big || !a || all || !lines[full[a] - 1].trim())) continue;   // under a hotel it is that hotel's own town
      var q = readOne(lines[full[a + 1]]), w = readOne(lines[full[a + 2]]), d = null, n = 2;
      if (q.i && q.o && !q.table && (!q.h || (CHAT.test(q.h) && !HOTELISH.test(q.h)))) d = [q.i, q.o]; else if (q.lab === 'in' && w.lab === 'out' && !q.h && !w.h && q.found.length === 1 && w.found.length === 1) { d = settle([q.found[0], w.found[0]]); n = 3; }
      var h = d && d[0] && d[1] > d[0] && full[a + n] !== undefined ? readOne(lines[full[a + n]]) : null;
      if (h && h.h && !h.found.length && !h.lab && !town(lines[full[a + n]]) && !bare(lines[full[a + n + 1]]) && (big || townOnly(t) || HOTELISH.test(h.h))) out.push({ at: full[a], to: full[a + n - 1], s: '### ' + t + ' (' + d[0] + ' to ' + d[1] + ')' });
    }
    if (out.length < 2 || !lines.some(function (l) { return HOTELISH.test(l); })) return lines;
    return lines.map(function (l, k) { var b = out.filter(function (x) { return k >= x.at && k <= x.to; })[0]; return !b ? l : k === b.at ? b.s : ''; });
  }
  function asSent(text) {
    var L = String(text || '').split(/\r?\n/), stamp = /^\W?\[?(?:\d{1,2}[\/.]\d{1,2}[\/.]\d{2,4},?\s+)?\d{1,2}:\d\d(?::\d\d)?\s*(?:[ap]m)?\]?\s*(?:[-\u2013]\s*)?[^:\n]{1,25}:\s+/i, gap = function (x) { return x.trim().split(/ {2,}/).length > 2; };
    if (L.filter(function (x) { return stamp.test(x); }).length > 1) L = L.map(function (x) { return x.replace(stamp, ''); });   // "[10:15] Dev: Ahilya by the Sea"
    // What a chat puts between the messages: the hour, who writes ("Dana / Today 9:41 AM", "Dana Reed  9:41 AM"), "<Media omitted>". And who signs a mail.
    var none = function (x) { return !HOTELISH.test(x) && !HOUSES.test(x); }, who = /^\s*[A-Z\u00c0-\u00dd][^\s\d,]*(?: [A-Z\u00c0-\u00dd][^\s\d,]*){0,2}\s*$/, at = L.filter(function (x) { return HOUR.test(x); }).length, said = function (x) { return (WHOAT.test(x) || WHO2.test(x)) && none(x); }, whos = L.filter(said).length;
    L = L.filter(function (x, k) {
      if (HOUR.test(x) || FURN.test(x) || SITE2.test(x) || (whos > 1 && said(x))) return false;
      return !(who.test(x) && none(x) && ((at > 1 && HOUR.test(L[k + 1] || '')) || (SIGNS.test(L.slice(0, k).filter(function (y) { return y.trim(); }).pop() || '') && !L.slice(k + 1).some(function (y) { return y.trim(); }))));
    });
    var end = L.map(function (x) { return SIGNS.test(x); }).lastIndexOf(true);
    if (end > 0 && L.length - end < 9 && L.slice(0, end).some(function (x) { return !none(x) || LK.test(x); }) && L.slice(end + 1).every(function (x) { return none(x) && !LK.test(x) && !readOne(x).found.length; })) L = L.slice(0, end + 1);
    // "Maya: found these / Luis: what about The Lowline?": who says it, when a name comes back and somebody talks.
    var by = /^\s*([A-Z\u00c0-\u00dd][^\s\d:,]*(?: [A-Z\u00c0-\u00dd][^\s\d:,]*)?):\s+(\S.*)$/, names = {}, talk = 0;
    L.forEach(function (x) { var m = by.exec(x); if (m && none(m[1]) && !CITY.test(m[1]) && !FIRST.test(m[1]) && !hard(m[1]) && !ABOUT.test(x) && !NOTES.test(x)) { names[m[1]] = (names[m[1]] || 0) + 1; if (chat(m[2]) || CHAT.test(m[2]) || PROSE.test(m[2]) || /\?\s*$/.test(m[2])) talk++; } });
    if (talk && Object.keys(names).some(function (n) { return names[n] > 1; })) L = L.map(function (x) { var m = by.exec(x); return m && names[m[1]] ? m[2] : x; });
    L = L.map(function (x) { return x.replace(PAGE1, '').replace(PAGE2, '$1').replace(/^(\s*(?:[-*+\u2022]\s+)?)\[[ xX]?\]\s+/, '$1'); });
    if (/^\s*(?:[-*\u2022]\s*)?\u2705/m.test(text) && /^\s*(?:[-*\u2022]\s*)?\u274c/m.test(text)) L = L.filter(function (x) { return !/^\s*(?:[-*\u2022]\s*)?\u274c/.test(x); });   // the crossed ones are out
    if (L.filter(gap).length > 2) L = L.map(function (x) { return gap(x) ? x.trim().replace(/ {2,}/g, '\t') : x; });
    return L;
  }
  // Lines with nights, and words beside a link, that name something and did not become a row (2026-12-29): the page says their names, so that nobody loses a hotel without a word. Not named: a town or a
  // heading over its hotels, and what is no name at all.
  var EVENT = /\b(?:trip|holidays?|vacation|weekend|getaway|honeymoon|anniversary|birthday|wedding|conference|festival|marathon|dates?|break|itinerary|plans?|tour|cruise|flights?|meeting|stay(?:ing|s)?|visit(?:ing)?|nights?|arriv\w*|depart\w*|leav\w*)\b/i;
  function lostOf(lines, rows, beside) {
    var out = [], over = [], own = function (r) { return r.h.split(',')[0]; };
    var stands = function (h, line) { return rows.some(function (r) { return !lacks(sig(own(r)), line).length || !lacks(sig(h.split(',')[0]), own(r)).length; }) || out.some(function (x) { return twins(x, h); }); };
    var name = function (q) { var h = noNote(q.h.replace(FACE, '')); return h && nameish(h) && titled(h) && h.length < 60 && h.split(/\s+/).length < 8 && !CHAT.test(h) && !EVENT.test(h) && !OCCASION.test(h) && !FILLER.test(h) && !OFF.test(h) && !(GOING.test(h) && !HOTELISH.test(h)) ? h : ''; };
    lines.forEach(function (line) {
      if (columns(line)) return;
      split(line.slice(0, 2000)).forEach(function (s) {
        var q = readOne(s), h = q.i && q.o && !q.hash && !q.colon ? name(q) : '', under;
        if (!h || stands(h, s)) return;
        under = rows.filter(function (r) { return has(r.h.slice(own(r).length), h); });   // it stands behind other hotels as their town
        if (!under.length) out.push(h); else if (!/^\W*(?:stop|days?|nights?|leg|part)\s*#?\s*\d|^\s*\*\*[^*]+\*\*\W*$/i.test(s)) over.push({ h: h, R: under, d: q.i + q.o });
      });
    });
    // One such line over one hotel, or over links, which carry their hotel's whole name: it may be a hotel itself. Over two typed hotels, or town after town, it is the town.
    if (over.length === 1 && (over[0].R.length === 1 || over[0].R.some(function (r) { return r.link || r.i + r.o !== over[0].d; }))) { out.push(over[0].h); over[0].R.forEach(function (r) {
      if (!r.link) return;
      var l = r.links.filter(function (l) { return l.in >= ymd(today); })[0]; r.h = own(r); if (l && r.i + r.o === over[0].d) { r.i = l.in; r.o = l.out; r.by = 'link'; }   // then the link's own nights are the ones we know
    }); }
    // "3. **Mark and Laura Bed and Breakfast - Rooms**" beside two that were read: a list item that calls itself a hotel is named when it is not taken.
    if (rows.length > 1) lines.forEach(function (line) {
      var m = /^\s*(?:#{1,6}\s+)?(?:\d{1,2}[.)]|[-*+\u2022])\s+(?:\*\*|__)(.{4,70}?)(?:\*\*|__)/.exec(line) || /^\s*(?:\d{1,2}[.)]|[-*+\u2022])\s+([^*_:(]{4,60}?)(?:\s+[-\u2013\u2014]\s.*|:\s.*|\s\(.*)?$/.exec(line), h = m ? plainName(m[1]).replace(/\s*:\s*$/, '') : '';
      if (h && /^[A-Z\u00c0-\u00dd]/.test(h) && h.split(/\s+/).length < 9 && HOTELISH.test(h) && titled(h) && !/^hotels?\b[^A-Z]*$|\?|:\s/i.test(h) && !/\b(?:hotels|hostels|resorts|inns)\s+(?:in|for|near|at|around|by)\b/i.test(h) && !/\b(?:fees?|tax(?:es)?|prices?|rates?|tips?|costs?|reviews?|options?|cancellation)\b|\b(?:parking|breakfast|amenities|picks?|choices?)$/i.test(h) && !readOne(h).found.length && !stands(h, h)) out.push(h);
    });
    beside.forEach(function (s) { var h = name(readOne(s)); if (h && (h.indexOf(' ') > 0 || HOTELISH.test(h) || HOUSES.test(h)) && !stands(h, s)) out.push(h); });
    return out;
  }
  function clash(rows, lines) {   // "Sept 4-5, two nights": the page says that the two do not agree
    var out = null;
    lines.forEach(function (line) {
      if (out || line.length > 2000 || /[|\t]/.test(line)) return;
      split(line).forEach(function (s) {
        var q = readOne(s), m = q.found.length === 2 && q.i && q.o && /(?:^|[^\d.,$\u20ac\u00a3-])(\d{1,2})[\s-]*nights?\b/i.exec(digits(s)), n = m ? +m[1] : 0;
        if (n && n < 31 && n !== between(q.i, q.o) && !/\b(?:free|minimum|min\.?|at least|per|every)\b/i.test(s) && rows.some(function (r) { return r.i === q.i && r.o === q.o; })) out = { n: n, i: q.i, o: q.o };
      });
    });
    return out;
  }
  // The net under all of this (2026-12-29): nights that stand in the text and on no hotel. When no hotel has nights and the text knows one stay only, it is for all of them. When some hotels have none, they stay open: never
  // the page's own nights where the text's were lost. When all have some, the page names the nights that nobody got. Not looked at: nights that are over, more than 30, and those of a sale, a cancellation or a booking's day.
  function astray(rows, lines) {
    var P = [], dim = false, now = ymd(today), had = function (p) { return rows.some(function (r) { return r.i === p[0] && r.o === p[1]; }); };
    lines.forEach(function (line) {
      if (columns(line) || line.length > 2000 || /\b(?:cancel\w*|refund\w*|sale|offer|valid|closed|booked (?:on|by)|deadline|renovat\w*)\b/i.test(line)) return;
      split(line).forEach(function (s) { var q = readOne(s); if (/20\d\d/.test(s) && (q.i > now || q.o > now) && (q.found.length > 1 || q.odd) && !(q.i && q.o && between(q.i, q.o) <= 30)) dim = true; if (q.i >= now && q.o && between(q.i, q.o) <= 30 && !P.some(function (p) { return p[0] === q.i && p[1] === q.o; })) P.push([q.i, q.o]); });
    });
    var lost = P.filter(function (p) { return !had(p); }), free = rows.filter(function (r) { return r.box || (!r.i && !r.o && !r.odd); });
    if (dim && !P.length && free.length === rows.length) free.forEach(function (r) { r.box = false; r.i = r.o = ''; r.odd = true; });   // days stand there and could not be read: open, not the page's own
    if (!lost.length || !rows.length) return [];
    if (free.length) { free.forEach(function (r) { r.box = false; if (P.length === 1 && free.length === rows.length) { r.i = P[0][0]; r.o = P[0][1]; } else { r.i = r.o = ''; r.odd = true; } }); return []; }
    var from = rows.map(function (r) { return r.i; }).sort()[0], to = rows.map(function (r) { return r.o; }).sort().pop();
    return rows.some(function (r) { return r.odd; }) ? [] : lost.filter(function (p) { return p[0] !== from || p[1] !== to; });   // "Trip dates: May 14 to 19" over two stays that fill them
  }
  // "Left out: Arlo SoHo. If it is a hotel, add it."
  function leftSaid(rows) {
    var N = rows.lost || [], n = N.length;
    return !n ? '' : n === 1 ? T('Left out: {name}. If it is a hotel, add it.', { name: N[0] }) : n === 2 ? T('Left out: {name} and {name_b}. If one is a hotel, add it.', { name: N[0], name_b: N[1] })
      : T('Left out: {name}, {name_b} and {n} more. If one is a hotel, add it.', { name: N[0], name_b: N[1], n: n - 2 });
  }
  // ---- how an answer begins, "same dates", who travels (2026-12-29) ----
  // "Avec plaisir ! Voici 2 h\u00f4tels \u00e0 Lyon du 3 au 5 f\u00e9vrier 2027 :", "\u00a1Claro! Aqu\u00ed tienes ...", "Sure! Here are 2 hotels in Lyon ...": with a greeting before it, the sentence that holds the town and the
  // nights was read as a hotel, and the hotels under it lost both. A greeting goes before anything is read. Known ones go with "!" or "."; another short cry goes only before a sentence that opens a list.
  var HI = '(?:bonjour|bonsoir|salut|coucou|re-?bonjour|hello|hallo|hi|hiya|hey|hola|buenas(?: (?:tardes|noches))?|buenos d[i\u00ed]as|good (?:morning|afternoon|evening|day)|dear|cher|ch[e\u00e8]re|chers|estimad[oa]s?|querid[oa]s?)(?:(?: [A-Z\\u00c0-\\u00dd][^\\s,!.]*| (?:there|all|again|everyone|everybody|team|guys|friends|folks|both|you two|\u00e0 (?:tous|toutes|vous|toi)|tout le monde|les (?:amis|filles|gars|copains|copines)|a tod[oa]s|chic[oa]s|amig[oa]s|equipo|de nuevo|et|and|y|&)){1,4})?';
  var YES = '(?:avec (?:(?:tr\u00e8s )?grand )?plaisir|bien s[u\u00fb]r(?: que oui)?|bien entendu|\u00e9videmment|parfait|super|g\u00e9nial|excellent|formidable|magnifique|volontiers|absolument|certainement|tout \u00e0 fait|d[\'\\u2019]accord|entendu|compris|c[\'\\u2019]est not\u00e9|not\u00e9|ok(?:ay)?|o\\.?k\\.?|(?:oui|yes|s\u00ed)|tr\u00e8s bien|(?:pas de|aucun) (?:probl\u00e8me|soucis?)|voil\u00e0|' +
    'merci(?: (?:beaucoup|bien|\u00e0 (?:vous|toi)|(?:pour|de) [^!.\\d]{2,50}))?|enchant\u00e9e?|(?:ravie?|heureu(?:x|se)) de [^!.\\d]{2,40}|je (?:vous |t[\'\\u2019])?aide (?:avec plaisir|volontiers)|(?:(?:quel(?:le)? |tr\u00e8s |une? )*(?:bon(?:ne)?|beau|bel(?:le)?|joli[e]?|excellente?|super|superbe|chouette) (?:choix|id\u00e9e|nouvelle|question|programme|projet|plan|destination))|' +
    'claro(?: que s\u00ed)?|por supuesto|perfecto|con (?:mucho )?gusto|desde luego|genial|estupendo|fant\u00e1stico|excelente|fenomenal|vale|de acuerdo|entendido|muy bien|sin problemas?|ciertamente|c\u00f3mo no|encantad[oa](?: de [^!.\\d]{2,40})?|te ayudo encantad[oa]|(?:muchas )?gracias(?: (?:por|a) [^!.\\d]{2,50})?|(?:(?:qu\u00e9 |muy |una? )*(?:buen[a]?|gran|excelente|bonit[oa]|linda?|lindo) (?:elecci\u00f3n|idea|plan|viaje|noticia|pregunta|destino|opci\u00f3n))|' +
    'listo|hecho|anotado|marchando|c[\'\\u2019]est fait|done|all set|noted|sure(?: thing)?|of course|nice|certainly|absolutely|definitely|gladly|perfect|great|awesome|amazing|wonderful|lovely|fantastic|brilliant|cool|got it|understood|no problem|you bet|with pleasure|my pleasure|sounds (?:good|great|lovely|fun|perfect)|(?:i[\'\\u2019]d be |i[\'\\u2019]m |i am |we[\'\\u2019]d be )?(?:happy|glad|delighted) to help(?: [^!.\\d]{2,40})?|thank(?:s| you)(?: (?:so much|again|for [^!.\\d]{2,50}))?|(?:(?:what an? |very |a )*(?:good|great|excellent|nice|lovely|fun|wonderful|fantastic) (?:choice|idea|news|question|plan|trip|pick|destination)))';
  var GREET = new RegExp('^((?:' + HI + '|' + YES + ')(?:\\s*,?\\s*(?:et |and |y )?(?:' + HI + '|' + YES + ')){0,2})\\s*([!.\\u2026]+|$)', 'i'), CRY = /^([^!:\n\d*|\t]{2,70})!+/, SPARK = /^(?:[\s\u00a0\u202f\u00a1\u00bf]|\*\*(?=\s|$)|[\u2190-\u2bff\u3030\u303d\ufe0f\u200d\u20e3]|[\ud83c-\ud83e][\udc00-\udfff])+/;
  var OPENS = /^(?:\*\*)?(?:here(?:['\u2019]s|\s)|below\b|these are\b|i(?:['\u2019]ve| have)? (?:found|picked|selected|chose)\b|voici\b|voil\u00e0\s|ci-dessous|en voici|je (?:vous|te) (?:propose|recommande|sugg\u00e8re)|j['\u2019]ai (?:trouv|s\u00e9lectionn|choisi)|aqu[i\u00ed]\s|estos son|estas son|a continuaci[o\u00f3]n|te (?:dejo|paso|propongo|recomiendo)|he (?:encontrado|seleccionado|elegido))/i;
  function ungreeted(text) {
    if (DAYSAID.test(text) || /20\d\d/.test(text)) text = text.split('\n').map(function (l, k, all) { return HEAD0.test(l) && all.some(function (x, j) { return j !== k && /\S/.test(x) && !/20\d\d/.test(x); }) ? '' : l; }).join('\n').replace(/^\n+/, '');
    // "Arriv\u00e9e : 23/04/2027" and "D\u00e9part : 25/04/2027", each on a line of its own, once in the text: one line.
    if ((text.match(INLINE1) || []).length === 1) text = text.replace(new RegExp(INLINE1.source, 'im'), '$1, $2');
    var top = (/\S[^\n]*/.exec(text) || [''])[0].trim(), cry = /^([^!:\n\d*|\t]{2,50})!+\W*$/.exec(top.replace(SPARK, ''));   // "C'est parti !", "\u00a1Vamos all\u00e1!": a first line that is only a cry, its words after the first written small
    if (cry && (!/\S\s*\n\s*\S/.test(text) || PROSE.test(top) || !/^\S+(?:\s+[a-z\u00e0-\u00ff][^\s]*)+\s*$/.test(cry[1]))) cry = null;
    return text.split('\n').map(function (line) {
      line = line.replace(/^(\s*)(\d)\ufe0f?\u20e3\s*/, '$1$2. ');   // the number in a box
      line = line.replace(/(\S)\s*(?:[\u2192\u279c\u27a1\u21d2]\ufe0f?|[=-]>)\s*(?=(?:\*\*)?(?:[A-Z\u00c0-\u00dd]|h[o\u00f4]tel))/, '$1 - ');   // "Porto, June 2-5 -> Hotel X"
      if (cry && line.trim() === top && !HOTEL1.test(top) && !HOUSES.test(top)) { cry = null; return ''; }
      var x = line, k = 0, m, y, bare = function (z) { return z.replace(SPARK, ''); };
      while (k++ < 5) {
        y = bare(x).replace(/^\*\*([^*]{2,60}[!.])\*\*/, '$1'); m = GREET.exec(y);
        if (m && /^nice/i.test(m[1]) && m[2].charAt(0) !== '!') m = null;   // the town
        if (!m && (m = CRY.exec(y))) { var z = bare(y.slice(m[0].length)); if (HOTEL1.test(m[1]) || HOUSES.test(m[1]) || !(OPENS.test(z) || (/\d/.test(z) && /:\s*(?:\*\*)?\s*$/.test(z)))) m = null; }
        if (!m) break;
        x = bare(y.slice(m[0].length));
        if (!x) return PROSE.test(line) ? line : '';
      }
      x = x === line || k < 2 ? line : x; return x.replace(HICOMMA, '');
    }).join('\n');
  }
  // "H\u00f4tel B, Brest, m\u00eames dates", "Hotel B, Vigo, mismas fechas", "Hotel B, Cork, same dates", "idem": the nights of the line above, written into the line. LAST: the nights of the line above, or 'odd' when they could not be read.
  var SAMEX = /(^|[\s,;:|(])(?:(?:pour|aux|\u00e0|sur|en|for|on|over|at|in|a|con|para)\s+)?(?:(?:les|las|the|los|el|la|le)\s+)?(?:exact(?:ly|ement)?\s+(?:the\s+|les\s+)?)?(?:m[\u00eae]mes?\s+(?:dates?|nuits?|nuit\u00e9es?|jours|s[\u00e9e]jour|p[\u00e9e]riode|semaine|week-?end)|mism[oa]s?\s+(?:fechas?|noches?|d[i\u00ed]as|estancia|semana|fin de semana)|same\s+(?:dates?|nights?|days|stay|week(?:end)?))(?![\w\u00c0-\u024f])(?:\s+(?:as|que|qu['\u2019])\s*[^,;|()\n]{1,40})?(?:\s+(?:too|also|aussi|\u00e9galement|tambi\u00e9n|again))?/i;
  var IDEM = /([,;:|(]\s*|\s[-\u2013\u2014]\s+|\s(?=(?:pareil|igual|idem|[\u00edi]dem|ditto|la m[\u00eae]me chose|lo mismo)[ \t]*[.!]?[ \t]*$))(?:idem|[\u00edi]dem|ditto|same|pareil|igual|lo mismo|(?:la )?m[\u00eae]me chose|\u3003|\u2033)(?:\s+(?:as above|que (?:ci-dessus|arriba|el anterior)|above|dates|fechas))?(?=\s*(?:[,;.!|)]|$))/im;
  var FORALL = /^\W*(?:(?:pour|for|para|en|in|at|\u00e0|dans|chez|de)\s+)?(?:tou(?:s|tes)(?:\s+(?:les|ces)\s+\S+)?|les (?:deux|trois|quatre|cinq|\d|autres)(?:\s+h[o\u00f4]tels)?|partout|tod[oa]s(?:\s+(?:los|las|estos)\s+\S+)?|l[oa]s (?:dos|tres|cuatro|cinco|\d|dem[a\u00e1]s|otr[oa]s)(?:\s+hoteles)?|amb[oa]s|all(?:\s+(?:of\s+)?(?:them|these|hotels|three|four|five|\d))?|both(?:\s+(?:of\s+)?(?:them|these|hotels))?|each|every(?:where|\s+hotel)|the\s+(?:rest|others?))?\W*$/i;
  // "Medell\u00edn, Hotel Dann Carlton, 2 nights" under a stay in Cartagena that ends on April 13: from the 13th, when it is another town (or a next stop) and the next dated line, if there is one, begins where it ends. Else it stays without dates.
  var ONLYN = /[\s,(]*(?:\bfor\s+)?\b(\d{1,2})[\s-]*(?:nights?|nts?)\b\)?/i, NEXTSTOP = /^\W*(?:stop|day|leg|then|next|puis|ensuite|enfin|luego|despu[e\u00e9]s)(?![a-z])/i;
  function townOf(h) { var c = h.split(','), m = h.match(CITYIN); return tidy(c.length > 1 ? c[c.length - 1] : townOnly(h) || placeOf(h) || (m ? m[m.length - 1] : '')).toLowerCase(); }
  function sameNights0(text) {
    var last = null, half = null, odd = [], from = '';
    if (!SAMEX.test(text) && !IDEM.test(text) && !ONLYN.test(text)) return { text: text, odd: odd };
    text = text.split('\n').map(function (line, at0, all) {
      var hit = SAMEX.exec(line) || IDEM.exec(line), r = readOne(line), rest, q, iso = function (p) { return p[0] + ' to ' + p[1]; };
      var keep = function () {
        if (r.lab === 'in' && r.found.length === 1 && !r.o) { half = r.found[0]; last = 'odd'; } else if (r.lab === 'out' && r.found.length === 1 && half) { q = settle([half, r.found[0]]); last = q[0] && q[1] > q[0] ? q : 'odd'; half = null; }
        else if (r.found.length || r.odd) { last = r.i && r.o ? [r.i, r.o] : 'odd'; from = r.h ? townOf(r.h) : from; }
        return line;
      };
      var only = !hit && !r.found.length && !r.odd && Array.isArray(last) && !/\t|\|/.test(line) && ONLYN.exec(line);
      if (only) {
        q = readOne(line.slice(0, only.index) + line.slice(only.index + only[0].length)); var h1 = q.h.split(',')[0], t1 = q.h && townOf(q.h);
        if (!q.h || noHotel(q) || talkish(line) || ABOUT.test(q.raw) || !(HOTELISH.test(h1) || HOUSES.test(h1) || isName(h1, true)) || !((t1 && from && t1 !== from) || NEXTSTOP.test(line))) return line;
        var till = addDays(last[1], +only[1]), then = all.slice(at0 + 1).map(readOne).filter(function (x) { return x.found.length; })[0];
        if (+only[1] < 1 || +only[1] > 30 || (then && then.i !== till)) return line;
        last = [last[1], till]; from = t1 || from; TOLD.push([iso(last), only[0].replace(/^[\s,(]+/, '')]);
        return line.slice(0, only.index) + ' (' + iso(last) + ')' + line.slice(only.index + only[0].length);
      }
      if (!hit) return keep();
      if (r.found.length) {   // "Hotel A, Rome, May 3-6; Hotel B, Pisa, same dates" in one line
        q = readOne(line.slice(0, hit.index)); rest = line.slice(0, hit.index); for (var d; (d = nextDate(rest));) rest = rest.slice(d.end);
        if (!(q.i && q.o && WORDS.test(plainName(rest)))) { keep(); return q.i && q.o && FORALL.test(line.slice(hit.index + hit[0].length)) ? line.slice(0, hit.index) + hit[1] : line; }
        TOLD.push([iso([q.i, q.o]), hit[0].trim()]); return line.slice(0, hit.index) + hit[1] + iso([q.i, q.o]) + line.slice(hit.index + hit[0].length);
      }
      rest = line.slice(0, hit.index) + hit[1] + line.slice(hit.index + hit[0].length); q = readOne(rest);
      if (FORALL.test(rest)) return Array.isArray(last) ? iso(last) : line;   // "Same dates for all"
      if (q.h && (noHotel(q) || talkish(q.raw))) return line;   // a sentence, no hotel
      if (Array.isArray(last)) {
        var cell = /\t|\|/.test(line), two = cell && (IDEM.exec(line.slice(hit.index + hit[0].length)) || SAMEX.exec(line.slice(hit.index + hit[0].length)));
        TOLD.push([iso(last), hit[0].replace(/^[\s,;:|(]+/, '').trim()]);
        if (two) { var at = hit.index + hit[0].length; return line.slice(0, hit.index) + hit[1] + last[0] + line.slice(at, at + two.index) + two[1] + last[1] + line.slice(at + two.index + two[0].length); }   // a table: the check-in's cell and the check-out's
        return q.h ? line.slice(0, hit.index) + hit[1] + iso(last) + line.slice(hit.index + hit[0].length) : iso(last);
      }
      if (last && q.h) odd.push(q.h.split(',')[0]);
      return q.h ? rest : '';
    }).join('\n');
    return { text: text, odd: odd };
  }
  // "On arrive le 11 juin 2027 et on repart le 13", "llegamos el 11 de junio y nos vamos el 13", "we arrive June 11, 2027 and leave on the 13th": a stay told in a sentence.
  var MON12 = ['jan(?:uary|vier)?|janv|enero|ene', 'feb(?:ruary|rero)?|f[e\u00e9]v(?:rier)?', 'mar(?:ch|s|zo)?', 'apr(?:il)?|avr(?:il)?|abr(?:il)?', 'may|mai|mayo', 'june?|juin|junio', 'july?|juil(?:let)?|julio', 'aug(?:ust)?|ao[u\u00fb]t|ago(?:sto)?', 'sep(?:t|tember|tembre|tiembre)?|setiembre', 'oct(?:ober|obre|ubre)?', 'nov(?:ember|embre|iembre)?', 'dec(?:ember)?|d[e\u00e9]c(?:embre)?|dic(?:iembre)?'];
  // A day in the visitor's own words, however the line was told.
  var DAYSAID = new RegExp('(?:^|[^\\d.,/])[0-3]?\\d(?:er|ro|\\u00ba)?\\s+(?:del?\\s+)?(?:' + MON12.join('|') + ')(?![a-z\\u00e0-\\u00ff])|(?:^|[^\\d.,/])[0-3]?\\d[/.-][01]?\\d[/.-]20\\d\\d|(?:^|[^a-z\\u00e0-\\u00ff])(?:' + MON12.join('|') + ')\\.?\\s+[0-3]?\\d(?!\\d)', 'i');
  var INLINE1 = /^[ \t]*((?:check-?in|arrival|arriv\u00e9e|entrada|llegada|ingreso|inicio)\s*:\s*[^\n:]{4,40}?20\d\d)[ \t]*\n+[ \t]*((?:check-?out|departure|d\u00e9part|salida|egreso|fin)\s*:\s*[^\n:]{4,40}?20\d\d)[ \t]*$/gim;
  // "Hey, 4 people", "Coucou, du 23 au 25 avril": a greeting with a comma goes before days, people and lists.
  var HICOMMA = new RegExp('^\\W*' + HI + '\\s*,\\s*(?=(?:\\d|[-*\\u2022]\\s|(?:for|from|pour|para|du|del|desde|the|les|los|voici|voil\\u00e0|estos|aqu\\u00ed|here|h[o\\u00f4]tels?|hotels?|hoteles|we are|we.re|we arrive|nous|on (?:est|sera|arrive|part)|somos|seremos|llegamos|it is|it.s|c.est|es para|guests|viajeros|voyageurs|arriv\\S+|check-in|entrada|llegada|stay\\S*|s\\u00e9jour|estancia|nights|noches|nuits|dates|fechas|there (?:are|will be)|' + MON12.join('|') + ')(?![a-z\\u00e0-\\u00ff])))', 'i');
  // "The hotels:", "H\u00f4tels \u00e0 comparer :", "Estos son los hoteles:" on a line of its own, between the days and the hotels.
  var HEAD0 = /^\W*(?:(?:here are|here.s|these are|voici|voil\u00e0|ce sont|estos son|aqu\u00ed (?:tienes|tiene|est\u00e1n|van))\s+)?(?:(?:the|my|our|these|les|mes|nos|ces|los|mis|nuestros|estos|two|three|four|five|deux|trois|quatre|cinq|dos|tres|cuatro|cinco|\d)\s+){0,2}(?:hotels|h[o\u00f4]tels|hoteles)(?:\s+(?:to (?:compare|check)|\u00e0 (?:comparer|v\u00e9rifier)|(?:a|para|por) (?:comparar|revisar)|we like|are|sont|son))?\s*:\s*(?:\*\*)?\s*$/i;
  var DAY12 = '(?:[^\\d\\n:.!?]{0,14}?\\s)??(?:(?:le|el|on|the|d[i\\u00ed]a)\\s+){0,2}(?:(' + MON12.join('|') + ')\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?|(\\d{1,2})(?:st|nd|rd|th|er|ro|\\u00ba)?(?!\\d|[/.]\\d)(?:\\s+(?:of\\s+|de\\s+)?(' + MON12.join('|') + ')(?![a-z\\u00e0-\\u00ff]))?)(?:,?\\s+(?:del?\\s+)?(20\\d\\d))?';
  var COMES = new RegExp('(^|[^a-z\\u00e0-\\u00ff])(?:(?:we|i|we.ll|i.ll|on|nous|je|j.)\\s*)?(?:(?:will|would|are|am)\\s+)?(?:arriv(?:e|ing|ons|erons|erai|era|es)|get(?:ting)? (?:in|there)|check(?:ing)? in|llegamos|llego|llegaremos|llegar[e\\u00e9]|entramos)' + DAY12 + '[^\\d\\n.!?]{0,24}?[\\s,](?:leav(?:e|ing)|depart(?:ing)?|check(?:ing)? out|fly(?:ing)? (?:home|out|back)|head(?:ing)? (?:home|back)|re?par(?:t|s|tons|tirons|tira|tirai)|rentr(?:e|ons|erons|era|erai)|quitt(?:e|ons|erons)|(?:nos vamos|me voy|nos iremos)|sal(?:imos|go|dremos)|regres(?:amos|o|aremos)|volv(?:emos|eremos)|vuelvo|partimos)' + DAY12, 'gi');
  var HOWMANY = /(?:\d|\b(?:one|two|three|four|five|six|seven|une|deux|trois|quatre|una|dos|tres|cuatro))[\s-]*$/i;
  function comesGoes(text) {
    // "24, 25 et 26 décembre", "24, 25 y 26 de diciembre", "December 24, 25 and 26": from the first to the last.
    var RUN = '(\\d{1,2}),\\s*(\\d{1,2})(?:,\\s*(\\d{1,2}))?,?\\s+(?:et|y|and|&)\\s+(?:le\\s+|el\\s+)?(\\d{1,2})', run = function (m, a, w, x, y, z) { var L = [w, x, y, z].filter(Boolean).map(Number); return L.every(function (d, k) { return !k || d === L[k - 1] + 1; }) ? a + w + ' to ' + z : m; };
    // "nuits du 5, 6 et 7 juin", "nights of June 5, 6 and 7": the nights themselves, so one day more.
    text = text.replace(new RegExp('(^|[^a-z\\u00e0-\\u00ff])(?:(?:the|les|las)\\s+)?(?:nuit(?:\\u00e9e)?s|noches|nights)\\s+(?:du |des |del? |de los d[i\\u00ed]as |of |on )?(?:les |los )?((?:' + MON12.join('|') + ')\\.?\\s+)?' + RUN + '((?:\\s+(?:de\\s+|of\\s+)?(?:' + MON12.join('|') + ')(?![a-z\\u00e0-\\u00ff]))?(?:,?\\s+(?:del?\\s+)?20\\d\\d)?)', 'gi'), function (m, a, mon, w, x, y, z, tail) {
      var L = [w, x, y, z].filter(Boolean).map(Number); if (!(mon || /[a-z]/i.test(tail)) || !L.every(function (d, k) { return !k || d === L[k - 1] + 1; })) return m;
      return a + (mon || '') + w + tail + ', ' + L.length + ' nights';
    });
    // "Nuits : 9 et 10 avril 2027", "noches 9 y 10 de abril": the two nights themselves.
    text = text.replace(new RegExp('(^|[^a-z\\u00e0-\\u00ff])(nuits|noches)(?:\\s*:\\s*|\\s+)(?:les |los )?(\\d{1,2})\\s+(?:et|y)\\s+(?:le |el )?(\\d{1,2})((?:\\s+(?:de\\s+)?(?:' + MON12.join('|') + ')(?![a-z\\u00e0-\\u00ff]))(?:,?\\s+(?:del?\\s+)?20\\d\\d)?)', 'gi'), function (m, a, w, x, y, tail, at, all) { return +y !== +x + 1 || HOWMANY.test(all.slice(0, at) + a) ? m : a + x + tail + ', 2 nights'; });
    text = text.replace(new RegExp('\\b(?:the\\s+)?nights(?:\\s+(?:of|on)|\\s*:)?\\s+(?:the\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s*(?:and|&)\\s*(?:the\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?((?:' + MON12.join('|') + ')(?![a-z]))\\.?(,?\\s*20\\d\\d)?', 'gi'), function (m, x, y, w, z, at, all) { if (+y !== +x + 1 || HOWMANY.test(all.slice(0, at))) return m; var said = x + ' ' + w + (z || '') + ', 2 nights'; TOLD.push([said, m]); return said; });
    text = text.replace(new RegExp('\\b(?:the\\s+)?nights?(?:\\s+(?:of|on)|\\s*:)?\\s+((?:' + MON12.join('|') + ')\\.?)\\s+(\\d{1,2})(?:st|nd|rd|th)?\\s*(?:and|&)\\s*(?:\\1\\s+)?(\\d{1,2})(?:st|nd|rd|th)?(?!\\d)(,?\\s*20\\d\\d)?', 'gi'), function (m, w, x, y, z, at, all) { if (+y !== +x + 1 || HOWMANY.test(all.slice(0, at))) return m; var said = w + ' ' + x + (z || '') + ', 2 nights'; TOLD.push([said, m]); return said; });
    text = text.replace(new RegExp('(^|[^\\d.,/])' + RUN + '(?=(?:\\s+(?:de\\s+|of\\s+)?(?:' + MON12.join('|') + ')(?![a-z\\u00e0-\\u00ff])))', 'gi'), run).replace(new RegExp('((?:^|[^a-z\\u00e0-\\u00ff])(?:' + MON12.join('|') + ')\\.?\\s+)' + RUN + '(?!\\d)', 'gi'), run);
    var mon = function (x) { for (var k = 0; k < 12; k++) if (new RegExp('^(?:' + MON12[k] + ')$', 'i').test(x)) return k; return -1; };
    return text.split('\n').map(roomFor).map(manned).join('\n').replace(COMES, function (m, a, m1, d1, d2, m2, y1, m3, d3, d4, m4, y2) {
      var x = +(d1 || d2), y = +(d3 || d4), p = mon(m1 || m2 || ''), q = mon(m3 || m4 || '');
      if (p < 0 && q < 0) return m; if (p < 0) p = q; if (q < 0) q = y > x ? p : (p + 1) % 12;
      var said = x + ' ' + EN12[p] + (y1 ? ' ' + y1 : '') + ' to ' + y + ' ' + EN12[q] + (y2 ? ' ' + y2 : '');
      TOLD.push([said, m.slice(a.length).trim()]); return a + said;
    });
  }
  // "Hotel Bellevue Chicago for 4 April 23 to 25, 2027", "H\u00f4tel Bellevue Biarritz pour 4 personnes du 23 au 25 avril 2027": the people between a hotel and its days (or behind them) get commas, so they are no part of the name and no day of the month.
  var MONW = '(?:' + MON12.join('|') + ')(?![a-z\\u00e0-\\u00ff])\\.?', DAYNEXT = '(?:from|on|du|le|del|el|au|the|check-?in|arriv\\S*|entrada|llegada|week-?end|fin de semana|\\d{1,2}[/.]\\d|\\d{1,2}\\s*[-\\u2013]\\s*\\d{1,2}\\s|\\d{1,2}\\s+(?:nights?|nuits?|noches?)|' + MONW + '\\s+\\d{1,2}(?!\\d))';
  var COUNT2 = '([1-9]\\d?|two|three|four|five|six|seven|eight|deux|trois|quatre|cinq|sept|huit|dos|tres|cuatro|cinco|seis|siete|ocho)';
  var MANNED = new RegExp('(\\S)(\\s+[-\\u2013\\u2014]\\s+|,?\\s+)(?:(?:for|pour|para)\\s+)?' + COUNT2 + '\\s+(adults?|adultes?|adultos?|guests?|people|persons?|ppl|pax|travell?ers?|personnes?|personas?|pers\\b\\.?|voyageurs?|viajeros?|hu\\u00e9spedes)(?=\\s*$|\\s*[,.;]|\\s+[-\\u2013\\u2014]\\s|\\s+' + DAYNEXT + '|\\s+\\d{1,2}(?:er|ro)?\\s+(?:de\\s+)?' + MONW + ')\\s*(?:[-\\u2013\\u2014]\\s+|,)?', 'gi');
  var MANNED1 = new RegExp('(\\S)(\\s+[-\\u2013\\u2014]\\s+|,?\\s+)(?:for|pour|para)\\s+' + COUNT2 + '(?=\\s*$|\\s*[,;]|\\s+(?:[-\\u2013\\u2014]\\s+)?' + DAYNEXT + ')\\s*(?:[-\\u2013\\u2014]\\s+|,)?', 'gi');
  function figure(w) { return +w || { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, deux: 2, trois: 3, quatre: 4, cinq: 5, sept: 7, huit: 8, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8 }[w.toLowerCase()]; }
  var PEOPLE2 = '(adults?|adultes?|adultos?|guests?|people|persons?|ppl|pax|travell?ers?|personnes?|personas?|pers\\b\\.?|voyageurs?|viajeros?|hu\\u00e9spedes|friends|amis|amies|amigos|amigas|of us)';
  var ONES2 = '(?:friends|buddies|colleagues|guys|girls|copains|copines|coll\\u00e8gues|colegas|compa\\u00f1er[oa]s|convives|grandes personnes)';
  var WHOLINE = new RegExp('^\\W*(?:(?:for|pour|para|\\u00e0|(?:on|nous)\\s+(?:y\\s+)?(?:est|sera|sommes|serons|va|allons|part|partons|voyage|voyageons)(?:\\s+\\u00e0)?|somos|seremos|vamos|iremos|viajamos|there (?:are|will be)|there.ll be|we (?:are|will be)|we.re|we.ll be|it.s)\\s+)?(?:(?:a|un|une)\\s+)?((?:group|party|groupe|grupo)\\s+(?:of|de)\\s+)?' + COUNT2 + '(?:\\s+(' + PEOPLE2.slice(1, -1) + '|' + ONES2.slice(3, -1) + '))?(?:\\s+are going)?\\W*$', 'i');
  // "Nombre de personnes : 4", "Number of guests: 4", "Ocupaci\u00f3n: 4 adultos", the two heads and a number.
  var WHOLABEL = new RegExp('(^\\W*|[,;]\\s*)(?:(?:(?:nombre|nb\\.?|number|no\\.?|n\\u00famero|n\\u00ba|n\\u00b0|n\\u00fam\\.?)\\s+(?:de |d[\'\\u2019]|of )?)?(?:' + PEOPLE2.slice(1, -1) + '|occupation|occupancy|ocupaci\\u00f3n|qui|who|qui\\u00e9n(?:es)?|total)\\s*:|\\ud83d\\udc65\\s*:?)\\s*([1-9]\\d?)(?!\\d|\\s*(?:nights?|nuits?|noches?|child|kid|enfant|ni\\u00f1|room|chambre|hab))(?:\\s+(' + PEOPLE2.slice(1, -1) + '))?(?=\\s*(?:$|[,.;+&]|\\s(?:et|y|and)\\s))', 'gi');
  var FAMILY = /^\W*(?:(?:nous sommes|on est|somos|we are|we.re|pour|para|for)\s+)?(?:une |una |a |la )?(?:famille|familia|family)\s+(?:de|of)\s+([1-9]|[a-z]+)\W*$/i, COUPLES = /^\W*(?:(?:nous sommes|on est|somos|pour|para)\s+)?([2-6]|deux|trois|dos|tres)\s+(?:couples|parejas|matrimonios)\W*$/i;
  var WITHME = new RegExp('^\\W*(?:je (?:voyage|pars|viens)|viajo|voy|(?:i.m |i am )?(?:travell?ing|going))\\s+(?:avec|con|with)\\s+(?:mes |mis |my )?' + COUNT2 + '\\s+' + '(?:amis|amies|amigos|amigas|' + ONES2.slice(3) + '\\W*$', 'i');
  // "une chambre triple", "habitaci\u00f3n cu\u00e1druple", "a quad room": a room for three or four, when the text counts nobody. Said by itself, between commas or behind the days, never as something a hotel has ("triple rooms available").
  var COUNTED = new RegExp('(?:^|[^\\d.,])' + '(?:\\d{1,2}|an?|one|une?|un[oa]|' + 'two|three|four|five|six|deux|trois|quatre|cinq|dos|tres|cuatro|cinco|seis)\\s+(?:adult|guest|people|person|ppl\\b|pax\\b|travell?er|voyageur|viajero|hu\\u00e9sped|friend|ami[es]|amig|child|kid|enfant|ni\\u00f1|b[e\\u00e9]b|bab(?:y|ies)|couple|pareja|of us)|\\b(?:for|pour|para|(?:party|group|family|famille|groupe|familia|grupo) (?:of|de)|somos|we are|we.re|(?:on|nous) (?:est|sera|sommes|serons))\\s+(?:\\d|two|three|four|five|six|deux|trois|quatre|cinq|dos|tres|cuatro|cinco|seis)(?!\\d*\\s*(?:nights?|nuits?|noches?|days|jours|d\\u00edas|weeks?|' + MONX + '))|(?:guests?|people|adults?|travell?ers?|occupancy|adultes|personnes|voyageurs|adultos|personas|viajeros|hu\\u00e9spedes)\\s*:\\s*\\d|\\ud83d\\udc65', 'i');
  var ROOMOF = new RegExp('(^\\W*|[,;.(+]\\s*|\\s[-\\u2013\\u2014]\\s+|20\\d\\d\\s+|\\s(?:in|with|need|want|en|dans|con|avec)\\s+|[a-z\\u00e0-\\u00ff]\\s+(?=[^,;:]*' + DAYNEXT + '))(?:(?:room(?: type)?|chambre|type de chambre|habitaci\\u00f3n|tipo de habitaci\\u00f3n)\\s*:\\s*)?(?:(an?|one|une?|una|[1-6]|two|deux|dos)\\s+)?(?:(triple|quad(?:ruple)?)\\s+rooms?|chambres?\\s+(triples?|quadruples?)|habitaci(?:\\u00f3|o)n(?:es)?\\s+(triples?|cu[a\\u00e1]druples?))(?=\\s*(?:$|[,.;!)]|\\s' + DAYNEXT + '))', 'i');
  var ROOMX = /(?:(\d|an?|one|two|three|une?|una|deux|trois|dos|tres)\s+)?(?:(triple|quad(?:ruple)?)\s+rooms?|(?:rooms?|chambres?)\s+(triples?|quadruples?)|habitaci(?:\u00f3|o)n(?:es)?\s+(triples?|cu[a\u00e1]druples?))(?![a-z])/gi;
  function roomFor(line, k, all) {
    if (!/triple|quad|cu[a\u00e1]dr/i.test(line) || /[|\t]/.test(line) || COUNTED.test(all.join('\n')) || (/^\s*(?:[-*+\u2022]|\d{1,2}[.)])\s/.test(line) && !DAYSAID.test(line) && !/20\d\d/.test(line) && HOTEL1.test(line))) return line;
    var bare = /^\W*(?:room(?: type)?|(?:type de )?chambre|(?:tipo de )?habitaci\u00f3n)\s*:\s*(triple|quad(?:ruple)?|cu[a\u00e1]druple)\W*$/i.exec(line);
    if (bare) { TOLD.push([(/^t/i.test(bare[1]) ? 3 : 4) + ' people', line.trim()]); return (/^t/i.test(bare[1]) ? 3 : 4) + ' people'; }
    return line.replace(ROOMOF, function (m, a, n, w1, w2, w3, at) {
      var many = /^\d$/.test(n || '') ? +n : /^(?:two|deux|dos)$/i.test(n || '') ? 2 : 1, each = /^t/i.test(w1 || w2 || w3) ? 3 : 4, said = many * each + ' people' + (many > 1 ? ', ' + many + ' rooms' : ''), lead = /^[a-z\u00e0-\u00ff]\s+$/.test(a) ? a.trim() + ', ' : /[a-z]/i.test(a) ? ', ' : /20\d\d/.test(a) ? a.trim() + ', ' : a;
      TOLD.push([said, m.slice(a.length).trim()]); return lead + said + (/^\s*(?:$|[,.;!)])/.test(line.slice(at + m.length)) ? '' : ',');
    });
  }
  function manned(line) {
    // "On sera 4 adultes", "There will be 4 people", "For 4 people" on a line of its own; "..., Voyageurs : 4" behind the days.
    var tell = function (said, m) { if (said !== m) TOLD.push([said, m]); return said; }, own;
    if (/^\s*\d+ (?:people|adults)\s*$/.test(line)) return line;
    if ((own = FAMILY.exec(line)) && (/\d/.test(own[1]) || figure(own[1]))) return tell('family of ' + figure(own[1]), line.trim());
    if ((own = COUPLES.exec(line))) return tell(figure(own[1]) + ' couples', line.trim());
    if ((own = WITHME.exec(line))) return tell(figure(own[1]) + 1 + ' people', line.trim());
    if ((own = WHOLINE.exec(line)) && /[a-z\u00e0]/i.test(line.replace(own[2], '')) && !(/^\W*it.s\s+\d+\W*$/i.test(line))) return tell(figure(own[2]) + (/^adult/i.test(own[3] || '') ? ' adults' : ' people'), line.trim());
    if (DAYSAID.test(line)) {
      line = line.replace(/(^|[\s,(])(1|2|3|one|two|three|une|deux|trois|una|dos|tres)\s+(?:weeks?|semaines?|semanas?)(?=\s*(?:$|[,.;)]|\s(?:for|from|pour|para|du|del|\u00e0|a|en|in|desde)\s))/i, function (m, a, n, at) {   // "August 1, 2027, 1 week"
        if (/(?:^|\s)(?:in|dans|en|within|every)\s*$/i.test(line.slice(0, at + a.length))) return m;
        var said = 7 * (/^un/i.test(n) || /^one/i.test(n) ? 1 : figure(n)) + ' nights'; TOLD.push([said, m.slice(a.length).trim()]); return a + said;
      });
      line = line.replace(/(20\d\d),?\s+\u00e0\s+([2-9]|deux|trois|quatre|cinq|six)\s*[.!]?\s*$/i, function (m, y, n) { var said = (/^six/i.test(n) ? 6 : figure(n)) + ' people'; TOLD.push([said, m.slice(4).trim()]); return y + ', ' + said; });   // "du 14 au 17 mai 2027, \u00e0 3."
    }
    if (/20\d\d/.test(line) && !/[|\t]/.test(line) && line.length < 600) line = line.split(/(,\s*)/).map(function (c, k) {   // the same said between commas behind a hotel's days
      if (k < 2 || k % 2 || /^\s*\d+\W*$|[():]/.test(c)) return c;
      var w = WITHME.exec(c); if (w) return tell(figure(w[1]) + 1 + ' people', c.trim());
      w = WHOLINE.exec(c); return w && /[a-z\u00e0]/i.test(c.replace(w[2], '')) && !/^\s*\d+ (?:people|adults)\s*$/.test(c) ? tell(figure(w[2]) + (/^adult/i.test(w[3] || '') ? ' adults' : ' people'), c.trim()) + (/[.!]\s*$/.test(c) ? '.' : '') : c;
    }).join('');
    if (!/[|\t]/.test(line)) line = line.replace(WHOLABEL, function (m, a, n, w) { return a + tell(n + (/^adult/i.test(w || '') || /^\W*[^:]*adult/i.test(m) ? ' adults' : ' people'), m.slice(a.length).trim()); });
    if (line.length > 600 || /[|\t]|:\s*(?:\*\*|__)?\s*$/.test(line) || !(DAYSAID.test(line) || /20\d\d/.test(line))) return line;
    var f = function (m, a, gap, n, noun, at) {
      if (typeof noun === 'number') { at = noun; noun = 'people'; }
      if (/[:(\/]/.test(a) || HOLDS.test(line.slice(0, at + 1) + ' ') || (/,/.test(gap) && (/,\s*$/.test(m) || /^\s*(?:$|[.;,])/.test(line.slice(at + m.length))))) return m;
      n = figure(n);
      var said = n + ' ' + (/^adult/i.test(noun) ? 'adults' : 'people'); TOLD.push([said, m.slice(1).replace(/^[\s,\u2013\u2014-]+|[\s,\u2013\u2014-]+$/g, '')]);
      return a + ', ' + said + ', ';
    };
    var y = line.replace(MANNED, f); return (y === line ? line.replace(MANNED1, f) : y).replace(/,\s*([,.;])/g, '$1').replace(/,\s*$/, '');
  }
  // Who travels, as the text says it (in the reader's words). adults: for ONE room, 0 when it says none, two numbers, more than 6, or children without the number of adults. The rest is said in whoSaid().
  var COUNT1 = '([1-9]\\d?|one|two|three|four|five|six|seven|eight|nine|ten)', CUT1 = '(?:^|[^\\d.,$\\u20ac\\u00a3-])', ENDS1 = '(?=\\s*(?:$|[,.;:!?()|\\u2013\\u2014\\u00b7+&-]|\\d|\\u00e0\\s|(?:and|with|in|from|et|y|dont|con|avec|on|this|next|check-in|en|dans|near|for|pour|para|pr\\u00e8s|cerca|at|(?:jan|feb|mar|apr|may|june?|july?|aug|sep|oct|nov|dec)[a-z]*)\\b))';
  var ADULTS1 = new RegExp(CUT1 + COUNT1 + '\\s+adults?\\b', 'i'), CROWD1 = COUNT1 + '\\s+(?:guests?|people|persons?|ppl|pax|travell?ers?)\\b';
  var ANY1 = new RegExp(CUT1 + CROWD1, 'i'), OWN1 = new RegExp('(?:^|\\W)(?:we are|we.re|there are)\\s+' + COUNT1 + '\\s+(?:friends|adults?|colleagues|of us)\\b|(?:^|\\W)(?:just |only )?us\\s+' + COUNT1 + '(?=\\s*(?:$|[,.;:!)]))|(?:^|\\W)(?:the\\s+)?' + COUNT1 + '\\s+of us\\b|(?:^|[,;:(|\\u2013\\u2014\\u00b7+]\\s*|\\s-\\s+)(?:for\\s+|we are\\s+|we.re\\s+)?' + CROWD1 + ENDS1 + '|\\S\\s+for\\s+' + CROWD1 + ENDS1 + '|(?:^|[,;:(|\\u2013\\u2014\\u00b7]\\s*|\\b(?:hotels?|h\\u00f4tels?|hoteles|week-?end|trip|stay|s\\u00e9jour|estancia|viaje|voyage|escapade|escapada)\\s+)(?:for|pour|para)\\s+' + COUNT1 + '(?=\\s*(?:$|[,.;:!?)|])|\\s+(?:from|in|on|du|le|au|del|el|en|a|\\u00e0)\\s)|\\b20\\d\\d\\)?\\s+for\\s+' + COUNT1 + '(?=\\s*(?:$|[,.;:!?)|]))|\\b(?:party|family|group) of\\s+' + COUNT1 + '\\b|(?:^|\\W)(?:we are|we.re|we.ll be|we will be|there are|there.ll be|there will be|nous sommes|(?:on|nous) (?:est|sera|serons)|somos|seremos)\\s+' + COUNT1 + '(?=\\s*(?:$|[,.;:!?)])|\\s+(?:and|in|on|for|this|going|people)\\s)', 'i');
  // "Krakow for 4 friends", "3 people sharing one room".
  var MATES = '(?:friends|girls|guys|women|men|ladies|golfers|colleagues|co-?workers|sisters|brothers|cousins|students|filles|gar\\u00e7ons|gars|chicas|chicos|amie?s|copines|copains|coll\\u00e8gues|amig[oa]s|compa\\u00f1er[oa]s)';
  var CROWD2 = new RegExp('(?:^|\\s)(?:for|pour|para)\\s+' + COUNT1 + '\\s+(?:old\\s+|close\\s+|good\\s+)?' + MATES + '\\b|(?:^|\\W)(?:we are|we.re|on est|nous sommes|somos)\\s+' + COUNT1 + '\\s+' + MATES + '\\b|(?:^|[,;:(]\\s*)' + COUNT1 + '\\s+' + MATES + '(?=\\s*(?:$|[,.;)]))|^\\W*(?:adults?|guests?|adultes|adultos|people|pax)\\s+([1-9]\\d?)\\W*$|^\\W*(?:(?:we are|we.re|we.ll be|for)\\s+)?' + COUNT1 + '\\s+(?:adults|people|persons|guests|' + MATES + ')\\s+(?:sharing|staying|total|altogether|in total|in (?:one|a|1|the same) room|travell?ing|going|coming)\\b', 'i');
  var UNREAD = new RegExp('(?:^|[^\\d.,$\\u20ac\\u00a3-])' + COUNT1 + '\\s+(?:of us|adults|lads|boys|' + MATES.slice(3) + '\\b', 'i');
  var HOLDS = /(?:sleeps?|up to|max\w*|fits?|capacity|holds?|rooms?|suites?|studios?|apartments?|ideal|perfect|best|great|good|modern|chambres?|familia\S*|jusqu\S*|hasta|habitaci\S*|apartament\S*|appartements?)(?:\s+\S+){0,2}?\s*(?:for\s+)?$/i;
  var KIDS1 = /(?:^|[^\d.,$\u20ac\u00a3-])([1-9]|an?|one|two|three|four|five|six)\s+(?:child(?:ren)?|kids?|bab(?:y|ies)|toddlers?|infants?|teen(?:ager)?s?)\b/i, ROOMS1 = new RegExp('(?:^|[,;:(|\\u2013\\u2014\\u00b7+&]\\s*|\\s-\\s+|\\b(?:and|in|need|want|book|people|adults|guests)\\s+)([2-9]|two|three|four|five|six)\\s+(?:(?:double|twin|single|separate)\\s+)?rooms?' + ENDS1.replace('(?:and|', '(?:for|and|'), 'i');
  function people(text) {
    var num = function (w) { return +w || NUM.indexOf(String(w).toLowerCase()) + 1; }, n = 0, two = false, kids = false, rooms = 0;
    text.split('\n').forEach(function (l) {
      l = l.replace(/\*\*|__/g, '');
      var m = ADULTS1.exec(l), k = m ? num(m[1]) : 0, own;
      if (!m) {
        m = OWN1.exec(l); own = m && !HOLDS.test(l.slice(0, m.index + m[0].search(/[1-9]|\b(?:one|two|three|four|five|six|seven|eight|nine|ten)\b/i)).replace(/\bfor\s+$/i, '')); k = own ? num(m.slice(1).filter(Boolean)[0]) : 0;
        if (!k && !readOne(l).h && (m = ANY1.exec(l)) && !HOLDS.test(l.slice(0, m.index + 1).replace(/\bfor\s*$/i, ''))) k = num(m[1]);
      }
      if (!m && !k && (m = /^\W*(?:(?:number of |no\. of )?(?:guests?|people|persons|adults?|travell?ers?|pax|occupancy)|personnes|personas|adultes|adultos|voyageurs|viajeros|hu[e\u00e9]spedes)\W*:\W*([1-9]\d?)(?!\d|\s*(?:child|kid|room))/i.exec(l))) k = num(m[1]);
      if (!k && (m = CROWD2.exec(l)) && !HOLDS.test(l.slice(0, m.index + 1).replace(/\bfor\s*$/i, ''))) k = num(m.slice(1).filter(Boolean)[0]);
      if (k && n && k !== n) two = true; if (k) n = k;
      if (/\b(?:[2-6]|two|three|dos|deux|tres|trois)\s+(?:couples|parejas|matrimonios)\b/i.test(l)) { n = n || 4; two = true; }
      if (KIDS1.test(l) || /^\W*(?:children|kids|child)\W*:\W*[1-9]/i.test(l)) kids = kids === true || !ADULTS1.test(text) ? true : 1;
      if ((m = ROOMS1.exec(l))) rooms = num(m[1]);
    });
    // A table with a column of its own for them.
    var col = -1; text.split('\n').forEach(function (l) {
      if (!/\t|\|/.test(l)) { col = -1; return; }
      var C = l.replace(/^\s*\|/, '').split(/\t|\|/).map(function (c) { return c.replace(/[*_]/g, '').trim(); }), at = C.map(function (c) { return /^(?:(?:no\.?|number|nb|nombre|n[\u00fau]mero|#) (?:of |de |d['\u2019])?)?(?:adults?|adultes?|adultos?|guests?|people|persons?|personnes?|personas?|travell?ers?|voyageurs?|viajeros?|hu[e\u00e9]spedes|pax)$/i.test(c); }).indexOf(true);
      if (at >= 0) { col = at; return; }
      var k = col >= 0 && /^([1-9]\d?)$/.test(C[col] || '') ? +C[col] : 0; if (k && n && k !== n) two = true; if (k) n = k;
    });
    // A triple or a quad room where nobody is counted and which stayed in the text (roomFor() tells the plain ones): in a line that asks or has the days it says how many; anywhere else, or beside another kind of room, the page says what it checks.
    var beds = false; if (!n && !kids) {
      var B1 = []; text.replace(ROOMX, function (m, a, b, c, d, at) {
        var from = text.lastIndexOf('\n', at) + 1, l = text.slice(from).split('\n')[0], asks = (DAYSAID.test(l) || /20\d\d|\b(?:need|want|looking for|book|cherch\w+|busc\w+|necesit\w+|quer\w+|voul\w+|voudr\w+)\b/i.test(l)) && !(/^\s*(?:[-*+\u2022]|\d{1,2}[.)])\s/.test(l) && !DAYSAID.test(l));
        B1.push({ n: figure(b || c || d ? a || '1' : '1') || 1, each: /^t/i.test(b || c || d) ? 3 : 4, asks: asks }); return m;
      });
      if (B1.length === 1 && B1[0].asks && !/\b(?:double|twin|single|dobles?|individual|simple)\s+rooms?\b|\b(?:rooms?|chambres?|habitaci\S+)\s+(?:doubles?|twin|simples?|individual\w*|dobles?)\b/i.test(text)) { n = B1[0].n * B1[0].each; if (B1[0].n > 1) rooms = B1[0].n; } else beds = B1.length > 0;
    }
    if (!n && !kids && !beds && !rooms && /\b(?:(?:just|only) me|by myself|on my own|travell?ing (?:alone|solo)|solo travell?er|voyage seule?|viajo sol[oa])\b(?!\s*(?:and|&|\+|with|plus|et|y)\b)/i.test(text)) n = 1;
    if (!ADULTS1.test(text) && /\b(?:family of|famille de|familia de)\s+(?:\d|[a-z]+\b)/i.test(text)) kids = kids || 2;   // a family's number holds children nobody counted out
    // "4 lads from the club": people are counted and we did not read them as the number for the room. The page says whom it checks.
    if (!n && !kids && !beds) beds = text.split('\n').some(function (l) { var m = UNREAD.exec(l.replace(/\*\*|__/g, '')); return m && !/^(?:one|1)$/i.test(m[1]) && !HOLDS.test(l.slice(0, m.index + 1).replace(/\bfor\s*$/i, '')); });
    var said = n > 0, one = rooms > 1 && rooms <= n ? Math.ceil(n / rooms) : n;
    if (two || one > 6 || kids === true || kids === 2) one = 0;
    return { adults: one, kids: !!kids && kids !== 2, rooms: rooms, open: (said && !one) || beds };
  }
  // What the text says of the people and this page does not check: more rooms, children, more than 6 adults, another number than the one that stands in the list.
  function whoSaid(P, adults) {
    if (!(P.rooms > 1 || P.kids || P.open || (P.adults && P.adults !== adults))) return '';
    return P.kids ? (adults === 1 ? T('This page checks one room for 1 adult, without the children.') : T('This page checks one room for {n} adults, without the children.', { n: adults })) : adults === 1 ? T('This page checks one room for 1 adult.') : T('This page checks one room for {n} adults.', { n: adults });
  }
  // Hotels without dates among hotels with dates take the two fields of the page, and the page says so.
  // Two days joined by "et" or "y" ("les 2 et 3 juin", "el 2 y 3 de junio") are read as one night; they can also be the two nights themselves. The page says which it took, in the visitor's words.
  function oneNight(rows) {
    if (/(?:^|[^\d.,a-z\u00e0-\u00ff])(?:1|une|una|one)\s+(?:nuit(?:\u00e9e)?|noche|night)(?![a-z])/i.test(asWritten)) return [];   // "21 et 22 janvier (1 nuit)": the text says so itself
    return ONES.filter(function (p) { return rows.some(function (r) { return r.i && r.o && +r.i.slice(8) === p[0] && +r.o.slice(8) === p[1] && between(r.i, r.o) === 1; }); }).map(function (p) {
      var m = new RegExp('(?:^|[^\\d])(' + p[0] + '[^\\d\\s,]{0,2}\\s+(?:et|y)\\s+(?:(?:le|el)\\s+)?' + p[1] + '(?!\\d)[^\\d\\s,.;:)]{0,2}(?:\\s+(?:de\\s+)?(?:' + MON12.join('|') + ')(?![a-z\\u00e0-\\u00ff])\\.?)?(?:,?\\s+(?:del?\\s+)?20\\d\\d)?)', 'i').exec(asWritten); return m ? m[1].trim() : '';
    }).filter(function (x, k, A) { return x && A.indexOf(x) === k; });
  }
  function takers(L) { var N = takers0(L); N.one = L.one || []; N.astray = L.astray || []; N.clash = L.clash || null; return N; }
  function takers0(L) { return L.days || L.some(function (r) { return !r.box && (r.i || r.odd); }) || (L.left || []).some(function (l) { l = readOne(l); return l.found.length > 0 || l.odd; }) ? L.filter(function (r) { return r.box && !(r.links && r.links.length); }).map(function (r) { return r.h.split(',')[0]; }) : []; }
  function tookSaid(N) {
    if (!N) return '';
    var day = function (s) { return typeof L10N !== 'undefined' && L10N && L10N.date ? L10N.date(parseYmd(s), { day: 'numeric', month: 'long', year: 'numeric' }) : EN12[+s.slice(5, 7) - 1] + ' ' + +s.slice(8) + ', ' + s.slice(0, 4); };
    return [tookSaid0(N), N.one && N.one.length ? T('We read {days} as one night. If you stay both nights, set the check-out one day later.', { days: typeof L10N !== 'undefined' && L10N && L10N.quote ? L10N.quote(N.one[0]) : '\u201c' + N.one[0] + '\u201d' }) : '',
      N.astray && N.astray.length ? T('Your text also has {from} to {to}, and no hotel in the list has those nights: look over the dates.', { from: day(N.astray[0][0]), to: day(N.astray[0][1]) }) : '',
      N.clash ? T('Nights in your text: {n}. The dates {from} to {to} do not match that: look them over.', { n: N.clash.n, from: day(N.clash.i), to: day(N.clash.o) }) : ''].filter(Boolean).join(' ');
  }
  function tookSaid0(N) { return !N.length ? '' : N.length === 1 ? T('{hotel} has no dates in your text: it takes the check-in and check-out on this page.', { hotel: N[0] }) : T('{n} hotels have no dates in your text: they take the check-in and check-out on this page.', { n: N.length }); }
  // The words the reader works with never reach the visitor: a word of a name or a quote that does not stand in the text is one of them.
  function foreign(x) { var A = asWritten.toLowerCase(); return x.toLowerCase().split(/[^a-z0-9\u00c0-\u024f]+/).some(function (w) { return w.length > 2 && A.indexOf(w) < 0; }); }
  function quoted(x) {
    x = own(x); if (!TOLD.length || !foreign(x)) return x;
    var y = plain1(x), k = Object.keys(ownWords).filter(function (k) { return y && k.indexOf(y) >= 0; })[0]; return k ? ownWords[k] : '';
  }
  function readList(text, i, o, chosen) {
    var raw1 = String(text || ''), bare1 = ungreeted(beforeDe(raw1)), UNGREETED = bare1 !== raw1;
    stripped = true; text = told(bare1)
      .replace(/^(\W*)for\s+(\d+\s+(?:adults?|people|persons|guests|travell?ers?))(?:(?:\s*,|\s+and|\s*[+&])\s+(\d+\s+(?:child(?:ren)?|kids?)))?\s*,\s*(?=[^\n]*\d[^\n]*:\s*$)/gim, function (m, a, n, k) { return a + n + (k ? ', ' + k : '') + ', '; })
      .replace(/^(\W*)for\s+(?:a|our)\s+(?:party|group)\s+of\s+(\d+)(?=\s+in\s[^\n]*\d[^\n]*:\s*$)/gim, '$1$2 people')   // "For 2 adults, Aug 14 to 21, 2027 in Biarritz:" cost the town
    if (/<\/(?:a|li|td|p|div|span)>/i.test(text)) text = text.replace(/<a\b[^>]*?\bhref="([^"]*)"[^>]*>/gi, ' $1 ').replace(/<(?:br|\/li|\/p|\/tr|\/div)\b[^>]*>/gi, '\n').replace(/<\/?[a-z][^<>\n]*>/gi, ' ');   // a piece of a web page
    var sent1 = [], C = cutLinks(text), x = bothOrders(function () {
      var same = sameNights0(C ? C.t : text), y;
      if (!C) { sent1 = blocks(asSent(same.text)); y = assemble(sent1, i || '', o || '', !!chosen); y.same = same.odd; return y; }
      var S1 = asSent(same.text), B = assemble(S1.map(function (s) { return LK.test(s) ? restOf(s) : s; }), '', '', false), P = place(S1, C.L, B), y = assemble(P.lines, '', '', false); P.bits = C.bits; y.P = P; y.same = same.odd; sent1 = S1.map(function (s) { return LK.test(s) ? restOf(s) : s; }); return y;
    });
    if (C) {
      settleLinks(x, x.P, C.L);
      if (chosen || !x.any) x.rows.forEach(function (r) { if (!r.i && !r.o && !r.odd) { r.i = i || ''; r.o = o || ''; r.box = true; } });
    }
    x.rows.forEach(function (r) { if ((!r.i || r.box) && x.same.some(function (h) { return has(r.h, h); })) { r.i = r.o = ''; r.box = false; r.odd = true; } });   // "same dates" under dates we could not read
    // Links behind words, "[Booking](https://...checkin=2027-03-05...)": when the text says no nights and such a link of the same hotel does, those are the nights, never the ones beside the box.
    if (!x.any && !chosen) text.replace(/\]\((https?:\/\/[^()\s]+)\)/g, function (a, u) {
      var l = readLink(u), r = l.hotel && l.in >= ymd(today) && x.rows.filter(function (r) { return !r.by && oneHotel(r.h, l.hotel); })[0]; if (r) { r.i = l.in; r.o = l.out; r.by = 'link'; }
    });
    // A whole sentence is no hotel's name: checked as one it costs a search and finds nothing (December 28: "We're deciding between the ... and the ...").
    var said = function (h) { return h.split(/\s+/).length > 6 && /^(we|we.re|we.ve|i|i.m|i.ve|can|could|would|should|please|which|what|where|is|are|do|does|hi|hey|hello|looking|comparing|deciding)\s|\b(we.re|we are|i.m|i am|deciding|looking (for|at)|would you|could you|can you|should (i|we))\b/i.test(h); };
    // "les deux h\u00f4tels d'Ajaccio : H\u00f4tel A et H\u00f4tel B": the words in front of the colon are no hotel.
    var said0 = said, OVER1 = /(?:^|\s)(?:les|los|nos|mes|ces|estos|nuestros|mis|\d+|deux|trois|quatre|cinq|dos|tres|cuatro|cinco)\s+(?:\S+\s+)?(?:h[o\u00f4]tels|hoteles)\s+(?:de |d['\u2019]|du |del |des |\u00e0 |a |en |pour |para )/i;
    said = function (h) { return said0(h) || (HOTELISH === HOTEL1 && x.rows.length > 1 && OVER1.test(h)); };
    var rows = x.rows.filter(function (r) { return !said(r.h); });
    rows.left = (x.left || []).concat(x.rows.filter(function (r) { return said(r.h); }).map(function (r) { return r.h; })); rows.answer = !!x.answer;
    rows.lost = lostOf(sent1, rows, C ? x.P.left : []); rows.astray = C || chosen ? [] : astray(rows, sent1); rows.one = oneNight(rows); rows.clash = C ? null : clash(rows, sent1); stripped = false;
    if (C) { rows.links = x.links; rows.plain = C.t.replace(/[\ue000-\ue0ff]/g, ' '); }
    else if (TOLD.length || UNGREETED) rows.plain = text;
    rows.days = !C && (text.split('\n').some(function (l) { return l.length < 2000 && readOne(l).found.length > 0; }) || (HOTELISH === HOTEL1 && DAYSAID.test(asWritten)) || (TOLD0.length > 0 && HINT0.test(asWritten)));   // the text says days somewhere: a hotel that did not get them is named
    rows.forEach(function (r) { r.h = own(r.h, true); if (HOTELISH === HOTEL1) r.h = r.h.replace(/, (?:para|pour) (?:el|la|los|las|le|les|l['\u2019]|un|une?a?|notre|nuestr[oa])\s?[^,]*(?=,|$)/i, ''); });   // "Para la Feria" is no town
    rows.left = rows.left.map(quoted).filter(Boolean); rows.lost = rows.lost.map(quoted).filter(Boolean);
    // A name with a word of the reader's own in it: without the part that holds it, and when nothing is left, it was no hotel.
    for (var z = rows.length - 1; z >= 0; z--) if (/^\d+\s+(?:people|persons?|adults?|guests?|travell?ers?|rooms?|child(?:ren)?|kids?)$/i.test(rows[z].h)) rows.splice(z, 1);   // "..., Hotel C for Oct 8-10? 4 people, 2 rooms"
    if (TOLD.length) for (var k = rows.length - 1; k >= 0; k--) if (!rows[k].link && foreign(rows[k].h)) {
      var name1 = rows[k].h.split(', ').filter(function (y) { return !foreign(y); }).join(', ');
      if (WORDS.test(name1) && !foreign(rows[k].h.split(', ')[0])) rows[k].h = name1; else rows.splice(k, 1);
    }
    if (TOLD0.length) for (var j0 = rows.length - 1; j0 >= 0; j0--) if (!rows[j0].link && NOHOTEL8.test(rows[j0].h.split(', ')[0])) rows.splice(j0, 1);
    var DAY9, UNIT9 = [];
    if (TOLD0.length) (function () {
      DAY9 = new RegExp('(?:(\\d{1,2})(?: (' + EN12.join('|') + '))?(?: 20\\d\\d)?,? to )?(\\d{1,2}) (' + EN12.join('|') + ')', 'g');
      var md = function (d, mon) { return (EN12.indexOf(mon) + 1) * 100 + +d; }, NUM9 = { eine: 1, zwei: 2, drei: 3, vier: 4, 'f\u00fcnf': 5, sechs: 6, sieben: 7 }, apart = function (a, b) { return Math.round((Date.UTC(2027 + (b < a ? 1 : 0), Math.floor(b / 100) - 1, b % 100) - Date.UTC(2027, Math.floor(a / 100) - 1, a % 100)) / 864e5); };
      DAYS0.forEach(function (z) {
        z.replace(/\*\*/g, '').replace(/(^|\s)([A-Z])\.\s(?=[A-Z\u00c4\u00d6\u00dc])/g, '$1$2.\u0002').replace(/(^|[\s(])(St|Dr|ca|Nr|bzw|inkl|Str|z|B|u|a|d|h|evtl|ggf|max|min|Std|Min)\.\s/g, '$1$2.\u0002').split(/([.!?])\s+(?=[A-Z\u00c4\u00d6\u00dc\u201e"])/).forEach(function (t, n, all) {
          if (n % 2 || !/\S/.test(t)) return; t = t.replace(/\u0002/g, ' ').replace(/(\d{1,2})[./](\d{1,2})[./](?:20)?(\d\d)(?!\d)|(\d{1,2})\.(\d{1,2})\.(?!\d)/g, function (m, d, mo, y, d2, m2) { var x = +(mo || m2), e = +(d || d2); return x > 0 && x < 13 && e > 0 && e < 32 ? e + ' ' + EN12[x - 1] : m; })
            .replace(new RegExp('(\\d{1,2})\\.?\\s*(?:bis(?:\\s+zum)?|[-\\u2013]|auf(?:\\s+den)?)\\s*(\\d{1,2})\\.?\\s+(' + EN12.join('|') + ')', 'g'), '$1 to $2 $3').replace(new RegExp('(\\d{1,2} (?:' + EN12.join('|') + '))(?: 20\\d\\d)?\\s*,?\\s*(?:bis(?:\\s+zum)?|[-\\u2013]|auf(?:\\s+den)?)\\s*(\\d{1,2} (?:' + EN12.join('|') + '))', 'g'), '$1 to $2'); var u = { t: t.toLowerCase(), raw: t, full: [], day: [], off: [], n: [], who: [] }, q; DAY9.lastIndex = 0;
          while ((q = DAY9.exec(t))) { var o = md(q[3], q[4]); if (q[1]) u.full.push({ i: q[2] ? md(q[1], q[2]) : +q[1] > +q[3] ? md(q[1], EN12[(EN12.indexOf(q[4]) + 11) % 12]) : md(q[1], q[4]), o: o }); else { u.day.push(o); if (/(?:^|[^a-z\u00e4\u00f6\u00fc\u00df])(?:abreise|abfahrt|abflug|heim|heimreise|r\u00fcckreise|r\u00fcckflug|zur\u00fcck|check-?out|auszug|bis(?: zum)?)[^.!?\d]{0,14}$/i.test(t.slice(0, q.index))) u.off.push(o); } }
          t.replace(/(?:^|[^\w\u00e4\u00f6\u00fc\u00df.])(\d{1,2}|eine|zwei|drei|vier|f\u00fcnf|sechs|sieben)\s+(?:weitere\s+)?(?:n\u00e4chte|nacht|\u00fcbernachtung(?:en)?|nights?)(?![a-z\u00e4\u00f6\u00fc\u00df])/gi, function (m, n) { u.n.push(NUM9[n.toLowerCase()] || +n); return m; }); t.replace(/(?:^|[^\w\u00e4\u00f6\u00fc\u00df.])(\d{1,2})\s*(?:\u00dcN|\u00dc|N)(?![A-Za-z\u00e4\u00f6\u00fc\u00df])/g, function (m, n) { u.n.push(+n); return m; }); t.replace(/(?:^|[^\w\u00e4\u00f6\u00fc\u00df])(\d|eine|zwei)\s+wochen?(?![a-z\u00e4\u00f6\u00fc\u00df])/gi, function (m, n) { u.n.push(7 * (NUM9[n.toLowerCase()] || +n)); return m; }); if (/(?:^|\s)(?:\u00fcbernacht\S*|schlaf\S*|bleib\S*)(?:\s(?:wir|ich))?\s+(?:erst\s+)?einmal\s|\seinmal\s+(?:\u00fcbernacht|schlaf)/i.test(t)) { if (/^[\s\S]*?(?:\d{1,2}|eine|zwei|drei|vier|f\u00fcnf|sechs|sieben)\s+(?:weitere\s+)?(?:n\u00e4chte|nacht)[\s\S]*\seinmal\s/i.test(t)) u.n.push(1); else u.n.unshift(1); } u.any = u.full.length + u.day.length > 0; u.odd9 = u.any && u.full.length + u.day.length > 1 && /(?:^|\s)(?:nur\s+(?:bei|beim|im|in|das|die|der|f\u00fcr)|au\u00dfer|ausser|bis auf|l\u00e4nger|k\u00fcrzer|statt|stattdessen|vorher|urspr\u00fcnglich)(?=\s|[,.:)]|$)|verl\u00e4nger|verk\u00fcrz|verschieb|verschoben|verleg|umgebucht|ge\u00e4ndert|abweich|nur hier|(?:^|\s)hier (?:nur|aber)\s/i.test(t); UNIT9.push(u);
        });
      });
      var every = { full: [], day: [], off: [], n: [] }; UNIT9.forEach(function (u) { every.full = every.full.concat(u.full); every.day = every.day.concat(u.day); every.off = every.off.concat(u.off); every.n = every.n.concat(u.n); }); if (!every.full.length && !every.day.length) return;
      var V = rows.filter(function (r) { return !r.link && r.by !== 'link' && r.i && r.o && !r.odd; }).map(function (r) {
        var w = r.h.split(', ')[0].replace(/^(?:das|die|der|den|dem)\s/i, '').toLowerCase(), v = { r: r, a: +r.i.slice(5, 7) * 100 + +r.i.slice(8), b: +r.o.slice(5, 7) * 100 + +r.o.slice(8), at: [] }; v.len = Math.round((Date.parse(r.o) - Date.parse(r.i)) / 864e5);
        UNIT9.forEach(function (u, k) { if (w && u.t.indexOf(w) >= 0) { v.at.push(k); u.who.push({ v: v, p: u.t.indexOf(w) }); } }); return v;
      });
      rows.forEach(function (r) { var w = r.h.split(', ')[0].toLowerCase(); UNIT9.forEach(function (u) { if (u.t.indexOf(w) >= 0) u.hotel = true; }); });
      var fits = function (v, s) { return s.i === v.a && (s.o === v.b || v.len === 1 + apart(s.i, s.o)); }, join = function (us) { var e = { full: [], day: [], off: [], n: [] }; us.forEach(function (u) { if (u) { e.full = e.full.concat(u.full); e.day = e.day.concat(u.day); e.off = e.off.concat(u.off); e.n = e.n.concat(u.n); } }); return e; },
        ok = function (v, e) { return e.full.some(function (s) { return fits(v, s); }) || (e.day.indexOf(v.a) >= 0 && (e.off.indexOf(v.a) < 0 || e.day.indexOf(v.a) !== e.day.lastIndexOf(v.a)) && (e.day.indexOf(v.b) >= 0 || e.n.indexOf(v.len) >= 0)) || (e.day.indexOf(v.a) >= 0 && e.full.some(function (s) { return s.i === v.b; })) || (e.n.indexOf(v.len) >= 0 && e.full.some(function (s) { return s.o === v.a; })) || (e.day.indexOf(v.b) >= 0 && e.n.indexOf(v.len) >= 0); },
        chain = function (v) { return V.some(function (x) { return x !== v && x.b === v.a; }) || every.full.some(function (s) { return s.o === v.a; }); };
      var uniq = function (l) { return l.filter(function (x, n) { return l.indexOf(x) === n; }); }, F = uniq(every.full.map(function (s) { return s.i + '-' + s.o; })), one9 = F.length === 1 ? every.day.every(function (d) { return d === every.full[0].i || d === every.full[0].o; }) : !F.length && uniq(every.day).length < 3;
      var K = UNIT9.map(function (u, k) { return u.hotel && !u.any ? k : -1; }).filter(function (k) { return k >= 0; }), up = function (k) { for (var n = k - 1; n >= 0 && !UNIT9[n].any; n--); var b = []; for (; n >= 0 && (!b.length || !UNIT9[n].hotel); n--) { b.push(UNIT9[n]); if (UNIT9[n].hotel) break; } return b; }, down = function (k) { for (var n = k + 1; n < UNIT9.length && !UNIT9[n].any; n++); var b = []; for (; n < UNIT9.length && !UNIT9[n].hotel; n++) b.push(UNIT9[n]); return b; },
        gapUp = function (k) { for (var n = k - 1; n >= 0 && !UNIT9[n].hotel; n--) if (UNIT9[n].any) return true; return false; }, gapDown = function (k) { var c = 0; for (var n = k + 1; n < UNIT9.length && !UNIT9[n].hotel; n++) c += UNIT9[n].full.length * 2 + UNIT9[n].day.length + (UNIT9[n].any ? UNIT9[n].n.length : 0); return c > 1; }, below = K.length > 0 && K.every(gapDown), above = K.length > 0 && K.every(gapUp), W = V.filter(function (v) { return v.at.some(function (k) { return !UNIT9[k].any; }); }), all9 = function (side) { return W.every(function (v) { return v.at.some(function (k) { return UNIT9[k].any || ok(v, join(side(k))); }); }); };
      var later8 = function (v, u) {
        var at = u.t.indexOf(v.r.h.split(', ')[0].replace(/^(?:das|die|der|den|dem)\s/i, '').toLowerCase()), last = -1, q, first = -1; if (at < 0) return false; DAY9.lastIndex = 0;
        while ((q = DAY9.exec(u.raw)) && q.index < at) { first = q[1] ? (q[2] ? md(q[1], q[2]) : +q[1] > +q[3] ? md(q[1], EN12[(EN12.indexOf(q[4]) + 11) % 12]) : md(q[1], q[4])) : md(q[3], q[4]); last = q.index + q[0].length; }
        if (last < 0 || first !== v.a) return false; var mid = u.raw.slice(last, at), c = mid.search(/(?:^|[\s,])(?:dann|danach|anschlie(?:\u00df|ss)end|hinterher|zum schluss|zum abschluss|zuletzt)\s/i);
        return c >= 0 && /\s(?:im|in der|ins|in den|beim|in|nach)\s+[A-Z\u00c0-\u00de0-9]/.test(mid.slice(0, c));
      };
      V.forEach(function (v) {
        var own9 = v.at.filter(function (k) { return !UNIT9[k].odd9 && UNIT9[k].full.some(function (s) { return fits(v, s); }); }).length > 0;
        if (UNIT9.some(function (u) { return u.odd9; }) && !own9) { v.r.i = ''; v.r.o = ''; v.r.odd = true; return; }
        if (!own9 && v.at.length && v.at.every(function (k) { var u = UNIT9[k]; return !u.full.length && u.who.length === 1 && u.day.length && !(/(?:nacht|n\u00e4chte)\s*:\s*\d/i.test(u.t) && uniq(u.day).length === v.len && u.day[0] === v.a) && (uniq(u.day).length > 2 || /(?:nacht|n\u00e4chte)\s*:\s*\d/i.test(u.t)); })) { v.r.i = ''; v.r.o = ''; v.r.odd = true; return; }
        var after9 = v.at.length > 0 && v.at.every(function (k) { return later8(v, UNIT9[k]); });
        if (!after9 && one9 && (ok(v, every) || (!every.full.length && every.day.indexOf(v.a) >= 0 && uniq(every.day).length < 2 && !every.n.length && v.len === 1))) return;
        var good = v.at.some(function (k) {
          if (STORY0 === 'done' && !UNIT9[k].full.length && uniq(UNIT9[k].day).length === 1 && UNIT9[k].n.length > 1 && UNIT9[k].n.length === UNIT9[k].who.length) { var gone9 = 0, nth = UNIT9[k].who.slice().sort(function (x, y) { return x.p - y.p; }).map(function (x) { return x.v; }).indexOf(v); UNIT9[k].n.slice(0, nth).forEach(function (n) { gone9 += n; }); return v.len === UNIT9[k].n[nth] && apart(UNIT9[k].day[0], v.a) === gone9; }
          if (later8(v, UNIT9[k])) return false;
          var u = UNIT9[k], next = UNIT9[k + 1], before = UNIT9[k - 1], alone = next && next.any && !next.hotel ? next : null, over = before && before.any && !before.hotel ? before : null;
          if (u.full.length > 1 && !(STORY0 === 'done' && u.full.length === u.who.length)) {
            var mates = u.who.slice().sort(function (x, y) { return x.p - y.p; }); if (mates.length === u.full.length) return fits(v, u.full[mates.map(function (x) { return x.v; }).indexOf(v)]);
            var w = v.r.h.split(', ')[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), G = '(?:\\d{1,2}(?: (?:' + EN12.join('|') + '))?(?: 20\\d\\d)?,? to )\\d{1,2} (?:' + EN12.join('|') + ')', near = new RegExp(w + '[^.!?]{0,30}?(' + G + ')|(' + G + ')(?: 20\\d\\d)?[\\s,:)]*(?:im|ins|in der|in das|beim|das|die|in|-|\u2013)?\\s*' + w, 'i').exec(u.raw); if (!near) return STORY0 === 'done' && u.full.some(function (s) { return fits(v, s); });
            DAY9.lastIndex = 0; var q = DAY9.exec(near[1] || near[2]); return fits(v, { i: q[2] ? md(q[1], q[2]) : +q[1] > +q[3] ? md(q[1], EN12[(EN12.indexOf(q[4]) + 11) % 12]) : md(q[1], q[4]), o: md(q[3], q[4]) });
          }
          if (u.full.length) return u.full.some(function (s) { return fits(v, s); }) || ok(v, { full: [], day: u.day, off: u.off, n: u.n }) || (u.who.length > 1 && ok(v, u));
          if (u.any) { if (ok(v, u)) return true; if (uniq(u.day).length > 1 || u.off.indexOf(v.a) >= 0) return false; if (u.day[0] === v.a && v.len === 1 && V.length > 1 && V.every(function (x) { return x.len === 1; })) return true; var later9 = null; for (var n = k + 1; n < UNIT9.length && !later9; n++) if (UNIT9[n].any) later9 = UNIT9[n]; return u.day.indexOf(v.a) >= 0 && ((alone && ok(v, join([u, alone]))) || (over && ok(v, join([over, u]))) || (later9 && (later9.day[0] === v.b || (later9.full[0] && later9.full[0].i === v.b))) || (u.day.length === 1 && u.n.indexOf(v.len) >= 0)) || (u.day.indexOf(v.b) >= 0 && chain(v)); }
          if (u.n.length) { if (u.n.indexOf(v.len) >= 0 && (chain(v) || (over && ok(v, join([over, u]))) || (alone && ok(v, join([u, alone]))) || ok(v, join(up(k).concat([u]))))) return true; if (ok(v, join(up(k))) && !below) return true; return false; }
          var U = join(up(k)), D = join(down(k)), near9 = [before, next].filter(function (x) { return x && !x.any && x.n.indexOf(v.len) >= 0; }).length > 0 && chain(v);
          if (below && !above) return ok(v, D) || near9; if (above && !below) return ok(v, U) || near9;
          if (above && below) return (ok(v, U) && all9(up)) || (ok(v, D) && all9(down)); return ok(v, U) || (!up(k).length && ok(v, D)) || near9;
        });
        if (good && v.at.length && v.at.every(function (k) { return !UNIT9[k].any; })) good = v.at.some(function (k9) {
          var stay9 = function (u) { return u.full.length === 1 ? u.full[0] : !u.full.length && u.day.length === 2 ? { i: u.day[0], o: u.day[1] } : null; }, hit = function (n) { var s = stay9(UNIT9[n]); return !!s && fits(v, s); }, a9 = k9 - 1, b9 = k9 + 1, day1 = -1, house1 = -1;
          while (a9 >= 0 && !stay9(UNIT9[a9])) a9--; while (b9 < UNIT9.length && !stay9(UNIT9[b9])) b9++;
          UNIT9.forEach(function (u, n) { if (day1 < 0 && stay9(u)) { var s = stay9(u), total = F.length > 2 && UNIT9.slice(n + 1).filter(stay9).every(function (x) { var y = stay9(x); return y.i >= s.i && y.o <= s.o; }); if (!total) day1 = n; } if (house1 < 0 && u.hotel && !u.any && (HOTEL1.test(u.raw) || HOUSES.test(u.raw))) house1 = n; });
          if (F.length > 1 && a9 >= 0 && b9 < UNIT9.length && hit(a9) !== hit(b9) && day1 >= 0 && house1 >= 0) { if (day1 < house1 && !hit(a9)) return false; if (house1 < day1 && !hit(b9)) return false; }
          if (F.length > 1) { var from9 = a9 >= 0 && hit(a9) ? a9 : b9 < UNIT9.length && hit(b9) ? b9 : -1; if (from9 >= 0 && LOST0.concat(rows.lost, rows.left || []).some(function (z) { z = String(z).split(/, | \(|: /)[0].trim().toLowerCase(); return z.length > 5 && !/\d/.test(z) && UNIT9[from9].t.indexOf(z) >= 0; })) return false; }
          return true;
        });
        if (!good) { v.r.i = ''; v.r.o = ''; v.r.odd = true; }
      });
    })();
    if (TOLD0.length) { for (var j1 = rows.length - 1; j1 >= 0; j1--) if (!rows[j1].link && (rows[j1].h.split(/\s+/).length > 4 || (rows[j1].h.split(/\s+/).length > 3 && !HOTEL1.test(rows[j1].h))) && / (?:ist|sind|wir|ich|mir|noch|nicht|gibt|meint|w\u00e4r|w\u00e4re|kannst|k\u00f6nnt|hab|haben|habe|hat|wird|werden|soll|sollen|geht|kl\u00e4ren|bitte|welches|meinst|oder|schau|schaut|sagt|holt|falls|wenn|dass|weil|mal|euch|dir|uns)(?= |$)/.test(' ' + rows[j1].h.toLowerCase())) { rows.lost.push(rows[j1].h.slice(0, 80)); rows.splice(j1, 1); } LOST0.forEach(function (z) { rows.lost.push(z.length > 100 ? z.slice(0, 100).replace(/[\s,]+\S*$/, '') + '\u2026' : z); }); }
    if (TOLD0.length) TEXT0.replace(/\*\*(?:\d{1,2}[.)]\s*)?([A-Z\u00c0-\u00dd][^*\n:?!]{3,50})\*\*/g, function (m, h) { h = h.trim(); if (!(HOTEL1.test(h) || HOUSES.test(h)) || h.split(/\s+/).length > 6 || /\d{2}|^(?:hotels?|unterkunft|unterk\u00fcnfte|die|das|der|beste|mein|f\u00fcr|alle|zimmer|ein|eine)(?:\s|$)/i.test(h)) return m; var all = rows.map(function (r) { return r.h; }).concat(rows.left || [], rows.lost).join(' ').toLowerCase(), W = (h.match(/[A-Z\u00c0-\u00dd][A-Za-z\u00c0-\u024f'\u2019-]{2,}/g) || []).filter(function (w) { return !/^(?:hotels?|villa|haus|pension|hostel|the|grand|boutique|palace|resort|inn)$/i.test(w) && !CITY1.test(w); }); if (W.length && !W.some(function (w) { return all.indexOf(w.toLowerCase()) >= 0; })) rows.lost.push(h); return m; });
    if (TOLD0.length) TEXT0.split('\n').forEach(function (l) {
      if (/https?:\/\/|www\./.test(l) || /^\W*(?:highlights?|programm|ausfl[u\u00fc]ge?|(?:to-?do|sehen|besuchen|entdecken|unternehmen|tags\u00fcber|vormittags?|nachmittags?|abends?)|sehenswert\S*|aktivit\u00e4t\S*|besichtigung\S*|unternehmung\S*|essen|restaurants?)\W*:/i.test(l)) return;
      var all = rows.map(function (r) { return r.h; }).concat(rows.left, rows.lost).join(' ').toLowerCase(), named = 0;
      l = l.replace(/\*\*|[\u201e\u201c\u201d]|\[\d{1,2}\]/g, '').replace(/\t/g, ' | ');
      l.replace(/(?:^|[\s("])((?:Hotel|H\u00f4tel|Hostel|Motel|Pension|Gasthof)\s+(?:(?:am|an|im|in|zum|zur|der|die|das|den|dem|de|del|di|du|des|la|le|da|do|&|und)\s+)*([A-Z\u00c0-\u00dd0-9][^\s,.:;()!?|"]*)(?:\s+(?:St\.\s+)?[A-Z\u00c0-\u00dd0-9][^\s,.:;()!?|"]*)*)/g, function (m, h, w) { named++; if (w.length < 3) w = (h.split(/\s+/)[2] || '').replace(/\W+$/, ''); if (w.length > 2 && all.indexOf(w.toLowerCase()) < 0) rows.lost.push(h); return m; });
      l.replace(/(?:^|[\s("])((?:[A-Z\u00c0-\u00dd][A-Za-z\u00c0-\u024f'\u2019&-]+\s+){1,3}(?:Hotel|Hostel|Inn|Palace|Lodge|Resort|Suites|[A-Z\u00c4\u00d6\u00dc][a-z\u00e4\u00f6\u00fc\u00df]+hotel))(?![A-Za-z\u00c0-\u024f-])/g, function (m, h) { h = h.replace(/^(?:(?:Das|Die|Der|Den|Dem|Im|Ein|Eine|Kein|Dieses|Jedes|Unser|Mein|Ihr|Euer|Welches|Beim|Zum|Vom|Ins|F\u00fcr|Oder|Und|Zimmer|Preis|Ort|Name|Bestes|Erstes|Zweites|Drittes)\s+)+/, ''); if (/^check-?(?:in|out)/i.test(h)) return m; var w = (h.match(/[A-Z\u00c0-\u00dd][A-Za-z\u00c0-\u024f'\u2019-]{2,}/g) || []).filter(function (x) { return !/^(?:hotel|hostel|inn|palace|lodge|resort|suites|grand|park|the|boutique|design|art|city)$/i.test(x) && !CITY1.test(x); }); if (w.length && !w.some(function (x) { return all.indexOf(x.toLowerCase()) >= 0; })) rows.lost.push(h); return m; });
      l.replace(/(?:^|\s)(?:das|die|den|der|dem|im)\s+([A-Z\u00c0-\u00dd][A-Za-z\u00c0-\u024f'\u2019-]+(?:\s+[A-Z\u00c0-\u00dd][A-Za-z\u00c0-\u024f'\u2019-]+)*)\s+(?:ans Herz|(?:dir |euch |Ihnen )?empfehlen|eine (?:sehr |besonders )?(?:gute|sch\u00f6ne|tolle|solide) (?:Wahl|Option|Adresse|Alternative)|ein (?:guter|sch\u00f6ner|toller|hei\u00dfer) Tipp)/g, function (m, h) { if (all.indexOf(h.toLowerCase()) < 0 && !CITY1.test(h)) rows.lost.push(h); return m; });
      l.replace(/(?:^|\s)(?:Das|Die|Der|das|die|der)\s+([A-Z\u00c0-\u00dd][A-Za-z\u00c0-\u024f'\u2019-]+(?:\s+[A-Z\u00c0-\u00dd0-9][A-Za-z\u00c0-\u024f0-9'\u2019-]*)+)\s+(?:liegt|ist|bietet|punktet|\u00fcberzeugt|gilt|eignet|befindet|besticht)(?=\s)/g, function (m, h) { if (all.indexOf(h.toLowerCase()) < 0 && !CITY1.test(h) && !/(?:bar|restaurant|caf\u00e9|terrasse|pool|spa|park|museum|br\u00fccke|platz|stra\u00dfe|viertel|strand|kirche|dom|markt|bahnhof|club|lounge|k\u00fcche|garten|halle|turm|burg|palast|altstadt|lage|insel|region|metro|bahn)$/i.test(h)) rows.lost.push(h); return m; });
      if (named) return;
      l = l.replace(/^\s*(?:[-\u2013\u2014*+\u2022|]\s*|\d{1,2}[.)]\s+|[a-h]\)\s+)*/, ''); var tail = l.replace(/^[^:]*\d[^:]*:\s+|^[A-Za-z\u00c0-\u024f -]{3,24}:\s+/, '');
      (/^[A-Z\u00c0-\u00dd0-9]/.test(tail) && (HOTEL1.test(tail) || HOUSES.test(tail)) ? tail : l).split(/[,;:(|\t]|\s[-\u2013\u2014]\s|\s\d/).slice(0, 1).forEach(function (h) {
        h = h.trim(); if (!/^[A-Z\u00c0-\u00dd0-9]/.test(h) || !(HOTEL1.test(h) || HOUSES.test(h)) || h.split(/\s+/).length > 7 || /^(?:(?:[A-Z\u00c4\u00d6\u00dc][a-z\u00e4\u00f6\u00fc\u00df]*(?:e|er|es)|[A-Z\u00c4\u00d6\u00dc][a-z\u00e4\u00f6\u00fc\u00df-]*(?:-|[a-z\u00e4\u00f6\u00fc\u00df]))\s+)?\S*(?:hotels?|villa|haus|pension|hof|hostel)\s+(?:mit|in|im|am|an|nahe|f\u00fcr|direkt|bei|aus)\s/i.test(h) && !/^(?:Hotel|Haus|Villa|Pension|Hostel)\s+(?:am|an|im|in|zum|zur)\s/.test(h) || /^\S+(?:hotel|haus|pension|hof)\s+(?:\u00fcber|unter|hinter|neben|auf|zwischen|ohne|und|von)\s/.test(h) || /[?!.:]$|\s(?:hotels|sind|ist|haben|vergleichen|suchen|w\u00e4re)(?:\s|$)|^(?:wir|ich|hier|f\u00fcr|unsere?|meine?|die|das|alle|vom|zur|zum)\s/i.test(h)) return;
        var W = (h.match(/[A-Z\u00c0-\u00dd][A-Za-z\u00c0-\u024f'\u2019-]{2,}/g) || []).filter(function (w) { return !/^(?:hotels?|h\u00f4tel|the|grand|das|der|die|motel|hostel|pension|spa|wellness)$/i.test(w) && !CITY1.test(w); });
        if (W.length && !W.some(function (w) { return all.indexOf(w.toLowerCase()) >= 0; })) rows.lost.push(h);
      });
    });
    if (TOLD0.length) (function () {
      var SIGN = /^(\s*)((?:#{1,5}\s+)?(?:[-*+\u2022]\s+)?(?:\*\*)?(?:[^\w\s*|\u00c0-\u024f("'\u201e]+\s*)?(?:(?:\d{1,2}|[a-h])[.):]\s+)?(?:\*\*)?(?:[^\w\s*|\u00c0-\u024f("'\u201e]+\s*)?)(?=[A-Za-z\u00c0-\u024f0-9])(.*)$/, G = {}, low = function (t) { return t.toLowerCase(); }, short = rows.map(function (r) { return low(r.h.split(', ')[0]).replace(/^(?:das|die|der)\s/, ''); });
      var NO = /^(?:(?:ort|stadt|name|unterkunft|unterk\u00fcnfte|apartments? mit|zimmer mit)(?![a-z\u00e4\u00f6\u00fc\u00df])|(?:mein|unser|kurz)\S*\s+)?(?:\S*(?:tipps?|fazit|empfehlung|vergleich|\u00fcbersicht|hinweise?|favorit|lage|preise?|kosten|vorteile?|nachteile?|warum|ideal|perfekt|f\u00fcr|kurz|tag|tage|zeitraum|reisezeitraum|reisedaten|termin|datum|check-?in|check-?out|anreise|abreise|ankunft|abfahrt|r\u00fcckreise|r\u00fcckflug|hinflug|g\u00e4ste|personen|zimmer|fr\u00fchst\u00fcck|ausstattung|highlights?|besonder\S*|bewertung|parken|programm|aktivit\u00e4ten|essen|restaurants?|transfer|zusammenfass\S*|insgesamt|gesamt|summe|budget|route|optional|alternativ|hotels?|apartments?|suiten?|doppelzimmer|familienzimmer|unterk\u00fcnfte|wichtig|gut zu|n\u00e4chste|zentral|modern|ruhig|g\u00fcnstig|luxus|direkt|nur|sehr|ca|ab|von|bis|vom|am|im|in|an|bei|mit|ohne|wenige|kostenlos\S*|inklusive|soll|m\u00f6chtest|wenn|falls|ich|wir|du|ihr|sie|gern\S*|viel|liebe|hallo|hi|hey|danke|dates|etappe|station|stopp|stop|day|night)(?![a-z\u00e4\u00f6\u00fc\u00df]))/i;
      TEXT0.split('\n').forEach(function (z) {
        var s, key, w; if (/https?:\/\/|www\./.test(z)) return;
        if (/^\s*\|/.test(z)) { if (/^\s*\|[\s:|-]+$/.test(z)) return; key = 'table'; w = z.replace(/^\s*\|\s*/, '').split('|')[0]; if (/^\W*\d*\W*$/.test(w)) w = z.replace(/^\s*\|\s*/, '').split('|')[1] || ''; }
        else { s = SIGN.exec(z); if (!s || !s[2]) return; key = s[1].length + s[2].replace(/\d+|\b[a-h](?=[.)])/, 'N').replace(/[^\w\s#*.):+\u2022-]+/g, 'E').replace(/\s+/g, ' '); if (!/[#*N\u2022+-]/.test(key.replace(/^\d+/, ''))) key += s[2]; if (!/[#*N\u2022+E-]/.test(key.replace(/^\d+/, ''))) return; w = s[3]; }
        w = w.replace(/\*\*|[*_`]/g, '').split(/\s+[-\u2013\u2014]\s+|\s*[(|]|:\s|:$|,\s|\s\d/)[0].trim(); (G[key] = G[key] || []).push({ w: w, z: low(z), hit: short.some(function (n) { return n.length > 2 && low(z).indexOf(n) >= 0; }) });
      });
      var all = low(rows.map(function (r) { return r.h; }).concat(rows.lost).join(' ')); Object.keys(G).forEach(function (g) {
        var hits = G[g].filter(function (x) { return x.hit; }).length; if (hits < 1 || hits * 2 < G[g].length) return;
        G[g].forEach(function (x, n) { var W = (x.w.match(/[A-Z\u00c0-\u00dd0-9][A-Za-z\u00c0-\u024f0-9'\u2019-]*/g) || []); if (x.hit || (g === 'table' && !n) || (/\s(?:mit|f\u00fcr|ohne)\s/.test(x.w) && !HOTEL1.test(x.w)) || (NO.test(x.w) && !/^\S*hotel\s+[A-Z\u00c0-\u00dd]/i.test(x.w)) || !W.length || x.w.length < 3 || x.w.split(/\s+/).length > 6 || /[!?]$|(?:\s\S+){4,}\.$/.test(x.w) || new RegExp(DAYE0).test(x.w) || (CITY1.exec(x.w) || [''])[0].length === x.w.length || all.indexOf(low(x.w)) >= 0) return; rows.lost.push(x.w); });
      });
    })();
    if (TOLD0.length && rows.length) DAYS0.forEach(function (z) {
      DAY9 = new RegExp('(\\d{1,2})(?: (' + EN12.join('|') + '))?(?: 20\\d\\d)?,? to (\\d{1,2}) (' + EN12.join('|') + ')', 'g'); var q, low = z.toLowerCase();
      while ((q = DAY9.exec(z))) { var o = (EN12.indexOf(q[4]) + 1) * 100 + +q[3], i = q[2] ? (EN12.indexOf(q[2]) + 1) * 100 + +q[1] : +q[1] > +q[3] ? 0 : (EN12.indexOf(q[4]) + 1) * 100 + +q[1];
        if (rows.some(function (r) { var a = r.i && +r.i.slice(5, 7) * 100 + +r.i.slice(8), b = r.o && +r.o.slice(5, 7) * 100 + +r.o.slice(8); return !r.i || r.odd || (i && i < o && a >= i && b <= o) || (+r.i.slice(5, 7) * 100 + +r.i.slice(8) === i || !i) && +r.o.slice(5, 7) * 100 + +r.o.slice(8) === o || low.indexOf(r.h.split(', ')[0].toLowerCase()) >= 0; })) continue;
        if (i && OFF0.some(function (d) { var x = new RegExp(DAY9.source).exec(d); if (!x) return false; var o1 = (EN12.indexOf(x[4]) + 1) * 100 + +x[3], i1 = x[2] ? (EN12.indexOf(x[2]) + 1) * 100 + +x[1] : +x[1] > +x[3] ? 0 : (EN12.indexOf(x[4]) + 1) * 100 + +x[1]; return o1 === o && i1 === i; })) {
          var r8 = rows.filter(function (r) { return r.i && r.o && !r.odd; })[0], y8 = /20\d\d/.exec(q[0] + z.slice(q.index + q[0].length, q.index + q[0].length + 5)), iso8 = function (n) { return (y8 ? y8[0] : r8 ? r8.i.slice(0, 4) : today.getFullYear()) + '-' + ('0' + Math.floor(n / 100)).slice(-2) + '-' + ('0' + n % 100).slice(-2); };
          if (i < o && iso8(o) >= ymd(today) && !(r8 && r8.i <= iso8(i) && r8.o >= iso8(o)) && !(rows.astray || []).length) rows.astray = [[iso8(i), iso8(o)]]; continue;
        }
        var say = z.replace(/\*\*/g, '').replace(/^\W+/, '').trim(); if (!/^(?:termin|seminar|tagung|messe|hochzeit|trauung|feier|veranstaltung|kurs|konferenz|kongress|event|turnier|konzert|festival|workshop|training)\S*\s*:/i.test(say) && rows.lost.join(' ').indexOf(say.slice(0, 20)) < 0) rows.lost.push(say.length > 100 ? say.slice(0, 100).replace(/[\s,]+\S*$/, '') + '\u2026' : say); }
    });
    if (TOLD0.length) TEXT0.replace(/(?:^|\n)\W*Alternativen?(?:\s(?:f\u00fcr|in|zu|zum)\s[^:\n]{2,30})?:\s*[*_]*([A-Z\u00c0-\u00de][^*_,.:\n(\u2013]{2,40})/g, function (m, h) { h = h.trim(); if (!rows.some(function (r) { return r.h.toLowerCase().indexOf(h.toLowerCase()) >= 0; }) && rows.lost.join(' ').indexOf(h) < 0) rows.lost.push(h); return m; });
    if (TOLD0.length) TEXT0.split(/\n|[.!?]\s+(?=[A-Z\u00c0-\u00dd])/).forEach(function (z) {
      var gone = ''; z.replace(/(?:\d|eine|zwei|drei|vier|f\u00fcnf|sechs|sieben)\s+(?:N\u00e4chte|Nacht|\u00dcbernachtungen)\s+in\s+([A-Z\u00c0-\u00dd][A-Za-z\u00c0-\u024f-]{2,})/g, function (m, t) { if (!rows.some(function (r) { return r.h.toLowerCase().indexOf(t.toLowerCase()) >= 0; })) gone = t; return m; });
      if (gone && rows.lost.join(' ').indexOf(gone) < 0) rows.lost.push(z.trim().length > 100 ? z.trim().slice(0, 100).replace(/[\s,]+\S*$/, '') + '\u2026' : z.trim());
    });
    if (TOLD0.length) rows.lost = rows.lost.filter(function (z) { return !/^(?:zusammenfassung|n\u00e4he|zentrum|innenstadt|altstadt|alle (?:drei|vier|zwei|f\u00fcnf))(?![a-z\u00e4\u00f6\u00fc\u00df])|\s(?:sagen|fragen|melden|buchen|ansehen|anrufen|vergessen|ausflug nach .*)$|^ausflug\s/i.test(z) && !/^(?:(?:ort|stadt|name|hotel|unterkunft|unterk\u00fcnfte|zimmer|preis)\W*$|(?:apartments?|zimmer|suiten?|doppelzimmer|familienzimmer)\s+(?:mit|ab|f\u00fcr|in|und)\s|(?:hostel|g\u00e4stehaus|pension|haus|villa)\s+in\s|\S+e\s+(?:apartments|zimmer|suiten)$|(?:hotel|haus|pension)\s+(?:\d+\s+[A-Z]{3}|im auge|im blick)$|(?:apartments?|suiten?|ferienwohnung(?:en)?|hostels?|zimmer|lodges?)$|\S*(?:designhotel|boutiquehotel|stadthotel|businesshotel|wellnesshotel|strandhotel|luxushotel)$|\S+es\s+\S*(?:hotel|hostel|haus|g\u00e4stehaus|designhotel|boutiquehotel)$)/i.test(z); });
    if (TOLD0.length) for (var j9 = rows.length - 1; j9 >= 0; j9--) { var r9 = rows[j9]; if (r9.odd && r9.i && !r9.o && !r9.link && !HOTEL1.test(r9.h) && !HOUSES.test(r9.h) && rows.some(function (x) { return x !== r9 && x.i && x.o && !x.odd && (HOTEL1.test(x.h) || HOUSES.test(x.h)); })) { rows.splice(j9, 1); if (r9.h.split(/\s+/).length > 1 && !/geburtstag|konzert|mail|feier|hochzeit|jubil\u00e4um|termin/i.test(r9.h)) rows.lost.push(r9.h); } }
    if (TOLD0.length && rows.length && !rows.some(function (r) { return r.odd || ((r.i || r.o) && !(r.i === (i || '') && r.o === (o || ''))); })) {
      var DAYLIKE = /(?:^|[^\d.,\/-])(?:20\d\d-\d\d?-\d\d?|\d{1,2}\.\s?\d{1,2}\.(?:\s?(?:20)?\d\d)?(?!\d)|\d{1,2}\/\d{1,2}\/(?:20)?\d\d|(?:\d{1,2}(?:\.|ter|ten|te|er)?|[a-z\u00e4\u00f6\u00fc\u00df]{2,}ten)\s*(?:-|\u2013|bis|to|und|auf)?\s*(?:(?:zum\s+)?(?:\d{1,2}(?:\.|ter|ten|te|er)?|[a-z\u00e4\u00f6\u00fc\u00df]{2,}ten)\s*)?(?:jan(?:uar)?|j\u00e4nner|feb(?:ruar)?|feber|m\u00e4rz|m\u00e4r|mrz|apr(?:il)?|mai|juni?|juli?|aug(?:ust)?|sept?(?:ember)?|okt(?:ober)?|nov(?:ember)?|dez(?:ember)?|january|february|march|may|june|july|october|december)(?![a-z\u00e4\u00f6\u00fc\u00df]))/i;
      if (TEXT0.split(/\n/).some(function (z) { return DAYLIKE.test(z.replace(/(?:stand|abgerufen|gepr\u00fcft|aktualisiert|gelesen|erstellt)\W+(?:am\s+)?[\d.]+(?:\s*[A-Za-z\u00e4]+)?(?:\s*20\d\d)?/ig, ' ').replace(/https?:\S+/g, ' ')); })) rows.forEach(function (r) { if (!r.link && r.by !== 'link') { r.i = ''; r.o = ''; r.odd = true; } });
    }
    if (TOLD0.length) try { (function () {
      var P = people(rows.plain || TEXT0), add = [], found = [], grown = [], rooms = 0, kids = false, open = false, unsure = false, hint = false, single = 0, names = function (z) { return HOTEL1.test(z) || HOUSES.test(z); }, WORDN = ['', 'ein', 'zwei', 'drei', 'vier', 'f\u00fcnf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zw\u00f6lf'];
      var N = '(\\d{1,2}|ein(?:e[nmrs]?)?|zwei|drei|vier|f\u00fcnf|sechs|sieben|acht|neun|zehn|elf|zw\u00f6lf)', A = '(?:^|[^A-Za-z\u00c0-\u024f0-9.,:/\u20ac$-])', Z = '(?![A-Za-z\u00c0-\u024f])', num = function (w) { w = String(w).toLowerCase(); return +w || (/^ein/.test(w) ? 1 : WORDN.indexOf(w)); };
      var MATE = '(?:m\u00e4dels|m\u00e4dchen|jungs|frauen|m\u00e4nnern?|damen|herren|freunden?|freundinnen|kollegen|kolleginnen|geschwistern?|schwestern|br\u00fcdern?|kumpels?|studenten|studierenden?|azubis|mitarbeitern?|mitarbeiterinnen|wanderern?|bikern?|radlern?|mitspielern?|mitgliedern?|[a-z\u00e4\u00f6\u00fc\u00df]*(?:l\u00e4ufer|spieler|fahrer|sch\u00fcler|golfer|sportler|musiker|s\u00e4nger|pilger|t\u00e4nzer|kegler)(?:n|innen)?)', WHOM = '(?:person(?:en?)?|gast|pers\\.?|erwachsenen?r?|erw\\.?|leuten?|l\u00fc\u00fc?t|leit|g\u00e4sten?|reisenden?|teilnehmern?|teilnehmerinnen|pax|mann|k\u00f6pfe|people|adults?)';
      var REL = '(?:(?:mein|dein|unser)(?:e[nmrs]?)?\\s+)?(?:frau|mann|mutter|mutti|mama|vater|vati|papa|schwester|bruder|oma|opa|freund(?:in)?|(?:schwieger|gro\u00df)?eltern|tante|onkel|kolleg(?:e|en|in)|partner(?:in)?|cousin(?:e)?|schwager|schw\u00e4gerin|du|dich|dir)', SEP = '\\s*(?:,|und|&|\\+|sowie)\\s*(?:und\\s+)?';
      var WISH = /(?:^|[^a-z\u00e4\u00f6\u00fc\u00df])(?:brauch\S*|ben\u00f6tig\S*|such\S*|bitte|buch(?:e|en|t)|reservier\S*|m\u00f6cht\S*|h\u00e4tte\S*|nehmen|wollen|gebraucht|gesucht|f\u00fcr (?:mich|uns|herrn|frau|den kollegen|die kollegin))(?![a-z\u00e4\u00f6\u00fc\u00df])/i, ASK = /\?\s*$/, OFFER = /(?:^|[^a-z\u00e4\u00f6\u00fc\u00df])(?:wie viele?|reist (?:ihr|du)|reisen sie|seid ihr|fahrt ihr|kommt ihr|bist du|brauchst du|braucht ihr|oder mehr|oder allein|oder zu)(?![a-z\u00e4\u00f6\u00fc\u00df])/i;
      var HOLD = /(?:(?:bis(?: zu)?|max\S*|mind\S*|h\u00f6chstens|ab|je|pro|ideal|perfekt|geeignet|platz|optimal|zimmer\S*|suiten?|apartments?|studios?|wohnung(?:en)?|bett(?:en)?|\/)\s*(?:f\u00fcr|bis|zu|ab|mit|\s)*)$/i, ROOMY = /(?:zimmer\S*|dz|suiten?|apartments?|studios?|wohnung(?:en)?)\s+(?:f\u00fcr|mit)\s*$/i;
      TEXT0.replace(/\*\*|__/g, '').replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/([.!?])\s+(?=[A-Z\u00c4\u00d6\u00dc\u201e"])/g, '$1\n').split('\n').forEach(function (z) {
        if (!/\S/.test(z) || /https?:\/\/|www\./.test(z) || (ASK.test(z) && OFFER.test(z)) || /(?:^|\s)waren(?:\s|$)/i.test(z)) return;
        z = z.replace(/^\s*#+\s+/, ''); if (/^[^\w\s\u00c0-\u024f("'\u201e*+>|\u2022-]+\s/.test(z) && new RegExp(N + '\\s*' + WHOM + '|(?:^|\\s)zu\\s+(?:zweit|dritt|viert|f\u00fcnft|sechst|siebt|acht)', 'i').test(z) && !/hotel|zimmer|pension|haus|suite|apartment|[\u20ac$\u00a3:]/i.test(z)) z = z.replace(/^[^\w\s\u00c0-\u024f]+\s+/, '');
        var item = /^\s*(?:[-*+\u2022>|]|\d{1,2}[.)]\s|[^\w\s\u00c0-\u024f("'\u201e]+\s)/.test(z), low = z.toLowerCase(), money = /[\u20ac$\u00a3]|\beur\b|\bchf\b/i.test(z), take = function (n, at) { if (n > 0 && n < 100 && !(n === 1 && money) && found.indexOf(n) < 0) found.push(n); }, m, re, own = /(?:^|[^a-z\u00e4\u00f6\u00fc\u00df])(?:ich|mich|mir)(?![a-z\u00e4\u00f6\u00fc\u00df])/.test(low), none = !item || new RegExp(DAYE0).test(z);
        re = new RegExp(A + 'zu\\s+(zweit|dritt|viert|f\u00fcnft|sechst|siebt|siebent|acht|neunt|zehnt|elft|zw\u00f6lft)' + Z + '(?!\\s+uhr)', 'gi');
        while ((m = re.exec(low))) if (none && !/(?:ideal|perfekt|romantisch\S*|auszeit|zeit|geeignet)\s+(?:f\u00fcr\s+)?(?:\S+\s+){0,2}$/.test(low.slice(0, m.index + 1))) take(m[1] === 'siebent' ? 7 : ['', '', 'zweit', 'dritt', 'viert', 'f\u00fcnft', 'sechst', 'siebt', 'acht', 'neunt', 'zehnt', 'elft', 'zw\u00f6lft'].indexOf(m[1]));
        re = new RegExp('(' + A + ')' + N + '\\s*(?:x\\s+)?(?:weiteren?\\s+|liebe\\s+|gute\\s+|alte\\s+)?(?:(' + WHOM + ')|(' + MATE + '))' + Z + '(\\s*(?:und|&|\\+|plus)\\s+(?:ich|mich|mir)' + Z + ')?', 'g');
        while ((m = re.exec(low))) {
          var before = low.slice(0, m.index + m[1].length), n = num(m[2]), own4 = /(?:^|\s)wir sind\s/.test(before); re.lastIndex = m.index + m[0].length;
          if (HOLD.test(before) && own4) open = true; if (HOLD.test(before) && !(ROOMY.test(before) && (WISH.test(z) || none) && !money)) continue; if (item && !none && /[a-z\u00e4\u00f6\u00fc\u00df]{3,}/.test(before)) continue;
          if (n === 1 && /(?:f\u00fcr|je|pro|nur)\s*$/.test(before) && !WISH.test(z) && !/^\W*(?:nur|f\u00fcr|(?:doppelzimmer|dz|zimmer) (?:nur )?f\u00fcr)\W*$/.test(before)) continue; if (m[4] && n === 1) continue;
          if (m[4] && !m[5] && /(?:^|\s)mit\s+(?:mein\S*\s+|unser\S*\s+)?$/.test(before)) { if (own && !/(?:^|\s)wir(?:\s|$)/.test(low)) take(n + 1); else open = true; } else { take(n + (m[5] ? 1 : 0)); if (/^erw/.test(m[3] || '') && !m[5]) grown.push(n); }
        }
        re = new RegExp('(?:^|[,;|(\\u00b7\\u2022]|\\s[-\\u2013]\\s)\\W*(?:(?:anzahl|zahl)\\s+(?:der\\s+)?)?(?:personen|g\u00e4ste|reisende[nr]?|erwachsene[nr]?|teilnehmer(?:innen)?|teilnehmende[nr]?|mitreisende[nr]?|personen insgesamt|personen(?:an)?zahl|g\u00e4ste(?:an)?zahl|teilnehmer(?:an)?zahl|gruppengr\u00f6\u00dfe|gruppe|belegung|pax|wer)\\s*[:=]\\s*(?:ca\\.?\\s*)?' + N + '(?![\\d]|[.,]\\d|\\s*(?:zimmer|dz|ez|kind))' + Z, 'g'); while ((m = re.exec(low))) { take(num(m[1])); if (/erwachsene/.test(m[0])) grown.push(num(m[1])); }
        m = /(?:^|[,;|(\u00b7]\s*)(\d{1,2})\s?p(?=\s*(?:$|[,;|)\u00b7]))/.exec(low); if (m) take(+m[1]);
        m = new RegExp(A + '(?:(?:[wm]ir|mia)\\s+(?:sind|sin|san|w\u00e4ren|werden|reisen|kommen|fahren)|sind\\s+[wm]ir|(?:gebucht wird|buchen|buche|bitte|zimmer|hotels?|preise?|tisch)\\s+f\u00fcr)\\s+(?:(?:insgesamt|nur|ja|dann|also|eigentlich|voraussichtlich|etwa|ca\\.|rund|genau|zusammen|wohl)\\s+)*' + N + '(?=\\s*(?:$|[.,;!?)]|und\\s))(?![.,]\\d)', '').exec(low); if (m && num(m[1]) > 1) take(num(m[1]));
        m = new RegExp('(?:^|[^a-z\u00e4\u00f6\u00fc\u00df])(?:wir|uns|euch|ihr)\\s+' + N + '(?=\\s*(?:$|[.,;!?)]|(?:und|wieder|alle|aus|fahren|reisen|wollen|m\u00f6chten|kommen|sind|brauchen|suchen|w\u00fcrden|haben|h\u00e4tten|bleiben|in|nach|vom|am)(?![a-z\u00e4\u00f6\u00fc\u00df])))(?![.,]\\d)').exec(low); if (m && num(m[1]) > 1) take(num(m[1]));
        m = /^\W*(?:wer|mit dabei|dabei|reisende|teilnehmer(?:innen)?|mitreisende|es (?:fahren|kommen) mit)\s*:\s*([^\d:]+?)\W*$/.exec(low); if (m && !new RegExp(WHOM + Z).test(m[1])) { var W9 = m[1].split(/\s*(?:,|&|\+|(?:^|\s)und(?=\s))\s*/).filter(function (w) { return /\S/.test(w); }); if (W9.length > 1 && W9.every(function (w) { return w.split(/\s+/).length < 4; })) take(W9.length); else if (W9.length === 1 && /^(?:nur )?ich(?: allein)?$/.test(W9[0].trim())) take(1); }
        m = /(?:^|[^\d])(\d{1,2})er[- ]?(?:gruppe|team|runde|mannschaft|truppe|clique|wg)/.exec(low) || /(?:^|[^a-z\u00e4\u00f6\u00fc\u00df])(zwei|drei|vier|f\u00fcnf|sechs|sieben|acht|neun|zehn)er[- ]?(?:gruppe|team|runde|clique|truppe)/.exec(low) || new RegExp('(?:gruppe|team|truppe|runde)\\s+(?:von|mit|aus|\u00e0)\\s+(?:etwa\\s+|ca\\.?\\s+)?' + N + Z).exec(low); if (m) take(num(m[1]));
        m = /(?:^|[^a-z\u00e4\u00f6\u00fc\u00df\d])(\d{1,2}|drei|vier|f\u00fcnf|sechs|sieben|acht)[- ]?k\u00f6pfige/.exec(low); if (m) kids = true;
        if ((m = new RegExp(A + '(\\d|zwei|drei|vier|f\u00fcnf)\\s+(?:ehe|liebes)?(?:paare|paaren|p\u00e4rchen)' + Z).exec(low)) && none) { take(2 * num(m[1])); rooms = Math.max(rooms, num(m[1])); }
        m = new RegExp('(?:^|[^a-z\u00e4\u00f6\u00fc\u00df])((?:' + REL + SEP + ')+)(?:ich|mich|mir)' + Z).exec(low); if (m) { var c = 1; m[1].split(new RegExp(SEP)).forEach(function (r) { if (/\S/.test(r)) c += /eltern/.test(r) ? 2 : 1; }); take(c); }
        var y9 = z.replace(/^\W*(?:sehr geehrte\S*|liebe[rs]?|hallo|hall\u00f6chen|hi|hey|moin|servus|guten (?:tag|morgen|abend)|gr\u00fcezi|gr\u00fc\u00df gott)(?![a-z\u00e4\u00f6\u00fc\u00df])[^,!]*[,!]\s*/i, ''), K = y9.split(new RegExp('(?:\\s*[,&+]\\s*|\\s+(?:und|plus|sowie)\\s+)+')), at0 = -1; K.forEach(function (t, j) { if (at0 < 0 && (/^\W*(?:ich|mich|mir)(?![a-z\u00e4\u00f6\u00fc\u00df])/i.test(t) && (j > 0 || /^\W*ich\W*$/i.test(t)) || (j < K.length - 1 && /(?:^|\s)(?:ich|mich|mir)$/i.test(t)))) at0 = j; });
        if (at0 >= 0 && K.length > 1 && K.length < 12 && !/(?:^|\s)nur (?:ich|mich|mir)/.test(low) && /(?:^|[\s,])(?:und|plus|sowie|[&+])\s*(?:ich|mich|mir)(?![a-z\u00e4\u00f6\u00fc\u00df])|(?:^|[^a-z\u00e4\u00f6\u00fc\u00df])(?:ich|mich|mir)\s*(?:\+|&|,|und|plus|sowie)(?=\s)(?:[^.!?]*(?:und|plus|sowie|[&+])\s)?/i.test(y9)) (function () {
          var ONE1 = '(?:(?:mein|dein|sein|ihr|unser|der|die|das)(?:e[nmrs]?)?\\s+)?(?:(beiden?|' + N.slice(1) + '\\s+)?(?:' + REL.slice(REL.indexOf('(?:frau') + 3, -1) + '|' + MATE + '|(kindern?|kind|sohn|tochter|baby|s\u00f6hne|t\u00f6chter))', part = function (t, left) {
            var w = t.replace(/\([^)]*\)/g, '').replace(/^[\s"'\u201e:]+|[\s"'\u201e.!:]+$/g, ''), q = new RegExp(left ? '(?:^|\\s)' + ONE1 + '$' : '^' + ONE1 + Z, 'i').exec(w);
            if (q) { if (q[2]) { kids = true; return 0; } var word = q[0].trim().split(/\s+/).pop().toLowerCase(), c = q[1] ? (/^beide/i.test(q[1]) ? 2 : num(q[1].trim())) : 0; return c || (/eltern$/.test(word) ? 2 : /(?:m\u00e4dels|jungs|freunde|freundinnen|kollegen|kolleginnen|geschwister|schwestern|br\u00fcder|kumpels|frauen|m\u00e4nner|damen|herren|mitarbeiter|innen)$/.test(word) ? -99 : 1); }
            q = (left ? /(?:^|[:\s])([A-Z\u00c4\u00d6\u00dc][a-z\u00e4\u00f6\u00fc\u00df]{1,12})$/ : /^([A-Z\u00c4\u00d6\u00dc][a-z\u00e4\u00f6\u00fc\u00df]{1,12})(?=\s|$)/).exec(w); return q && !/^(?:Hallo|Hi|Hey|Moin|Servus|Liebe\S*|Danke|Gr[u\u00fc]\u00df\S*|Gr[u\u00fc]ss\S*|Viele|Guten|Tag|Morgen|Abend|Also|Wir|Ich|Uns|Dann|Hotels?|Vielleicht|Preis\S*|Zimmer|Lage|Wochenende|Urlaub|Reise|Hund|Katze|Auto|Bahn|Zug|Januar|Februar|M\u00e4rz|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember|Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag)$/.test(q[1]) && !CITY1.test(q[1]) ? 1 : null; };
          var c = 1, j, v, any = false; for (j = at0 - 1; j >= 0; j--) { v = part(K[j], true); if (v === null) break; c += v; any = true; if (/\s/.test(K[j].trim()) && !new RegExp('^\\W*' + ONE1 + '\\W*$', 'i').test(K[j].replace(/\([^)]*\)/g, '').trim())) break; }
          for (j = at0 + 1; j < K.length; j++) { v = part(K[j], false); if (v === null) break; c += v; any = true; } if (!any || !/(?:\s(?:und|plus|sowie)\s|[&+])/.test(' ' + (at0 > 0 && j - at0 === 1 ? y9.slice(0, y9.search(/(?:^|[\s,&+])(?:ich|mich|mir)(?![a-z\u00e4\u00f6\u00fc\u00df])/i) + 1) : y9) + ' ')) return; found = found.filter(function (n) { return n !== c - 1; }); if (c < 1) unsure = true; else take(c);
        })();
        if ((m = new RegExp('(?:^|\\s)(?:(ich)\\s+(?:nehme|bringe)|(au\u00dfer mir)\\s+(?:kommen|fahren|reisen)|(es)\\s+(?:kommen|fahren|reisen))\\s+(?:noch\\s+)?' + N + '\\s+(?:[a-z\u00e4\u00f6\u00fc\u00df]+\\s+)?mit' + Z).exec(low)) && !/kind|sohn|s\u00f6hne|tochter|t\u00f6chter/.test(low)) { var n8 = num(m[4]) + (m[3] ? 0 : 1); found = found.filter(function (n) { return n !== n8 - 1; }); take(n8); }
        m = new RegExp('(?:^|[^A-Za-z\u00c0-\u024f])(?:[Ww]ir\\s+' + N + '\\s+(?!ausgesucht|rausgesucht|gefunden|notiert)[a-z\u00e4\u00f6\u00fc\u00df]{3,}|[Uu]ns\\s+' + N + '\\s+(?:gef\u00e4llt|gefallen|reicht|ist|w\u00e4re)|[Aa]lle\\s+' + N + '\\s+(?:wollen|m\u00f6chten|fahren|kommen|reisen|freuen|brauchen))' + Z).exec(z); if (m && /[A-Z\u00c4\u00d6\u00dc]/.test(z)) take(num(m[1] || m[2] || m[3]));
        re = new RegExp('(?:^|[,;(]\\s*)\\W*(?:(?:anz\\.?|anzahl)\\s+)?(personen|pers\\.?|g\u00e4ste|erwachsene|erw\\.?|teilnehmer|reisende|kinder)\\s*:?\\s+' + N + '\\s*(?=$|[,;)])', 'g'); while ((m = re.exec(low))) { re.lastIndex = m.index + m[0].length; if (/kinder/.test(m[1])) { if (num(m[2]) > 0) kids = true; } else { take(num(m[2])); if (/^erw/.test(m[1])) grown.push(num(m[2])); } }
        if (!item && !names(z) && ((m = new RegExp('^\\W*(?:bitte\\s+)?f\u00fcr\\s+' + N + '(?:\\s+bitte)?\\W*$').exec(low)) || (m = new RegExp('(?:^|[^a-z\u00e4\u00f6\u00fc\u00df])(?:also|insgesamt|jetzt|nun)\\s+(?:doch\\s+)?(?:nur\\s+)?(?:noch\\s+)?' + N + '\\W*$').exec(low)) || (m = new RegExp('(?:^|\\s)wir werden (?:[a-z\u00e4\u00f6\u00fc\u00df]+\\s+){0,2}' + N + ' sein').exec(low))) && num(m[1]) > 1) take(num(m[1]));
        if ((m = /(?:^|\s)als (duo|trio|quartett|quintett)(?![a-z\u00e4\u00f6\u00fc\u00df])/.exec(low))) take({ duo: 2, trio: 3, quartett: 4, quintett: 5 }[m[1]]);
        if (!item && !money && !names(z) && /^\W*(?:(?:jeweils|immer|bitte|nur|gern\S*)\s+)?(?:ein(?:en)?\s+)?(?:einzelzimmer|einbettzimmer|ez)\W*$/.test(low)) single = single || 1;
        if (none && !money && new RegExp(A + N + '\\s+' + MATE + '\\s+(?:fahren|kommen|reisen)\\s+mit' + Z).test(low)) unsure = true;
        if (/(?:^|\s)(?:unsere |die |mit (?:den|unseren) )(?:zwillinge|enkelkinder|enkel|kinder|kids)[n]?(?![a-z\u00e4\u00f6\u00fc\u00df])/.test(low) && none && !money && !names(z) && !/frei|kostenlos|willkommen|programm/.test(low)) kids = true;
        if (none && !money && (new RegExp(A + N + '\\s*(?:-|\u2013|bis|oder|/)\\s*' + N + '\\s*(?:' + WHOM + '|' + MATE + ')' + Z).test(low) || new RegExp('(?:^|\\s)(?:mindestens|mind\\.|etwa|ungef\u00e4hr|um die)\\s+' + N + '\\s*(?:' + WHOM + '|' + MATE + ')' + Z).test(low) && !/zimmer|suite/.test(low) || /(?:evtl\.?|eventuell|vielleicht|oder|wom\u00f6glich)\s+(?:auch\s+)?zu\s+(?:zweit|dritt|viert|f\u00fcnft|sechst|siebt|acht)/.test(low))) unsure = true;
        if (/(?:zur )?einzelnutzung/.test(low) && !item && !money) take(1); if (/^\W*(?:(?:f\u00fcr )?(?:eine?|1)\s+)?einzelperson\W*$/.test(low)) take(1);
        if (!item && !money && !names(z) && (m = /^\W*(?:ein\s+)?(drei|vier)bettzimmer(?:\s+[a-z\u00e4\u00f6\u00fc\u00df]+){0,3}\W*$/.exec(low))) take(num(m[1]));
        if (/(?:^|[^\d])\d\s?(?:e|erw\.?|erwachsene)\s*[,+&\/]\s*[1-9]\s?(?:k|ki|kd|kids?)(?![a-z\u00e4\u00f6\u00fc\u00df])/.test(low)) { kids = true; if ((m = /(?:^|[^\d])(\d)\s?e(?=\s*[,+&\/])/.exec(low))) { take(+m[1]); grown.push(+m[1]); } }
        if (none && !names(z) && (/^\W*mit (?:unserem |meinem )?(?:baby|kind|kindern|kleinkind)(?![a-z\u00e4\u00f6\u00fc\u00df])/.test(low) || /(?:^|\s)(?:unser|mein)e?\s+(?:tochter|sohn|baby|kleine[rn]?|enkel(?:in)?|kinder)(?:\s*\([^)]*\))?\s+(?:kommt|kommen|reist|reisen|f\u00e4hrt|fahren|ist dabei|sind dabei)(?![a-z\u00e4\u00f6\u00fc\u00df])/.test(low))) kids = true;
        if ((m = /\u{1F465}\s*:?\s*(\d{1,2})\s*$/u.exec(z))) take(+m[1]);
        if (none && !item && !money && !names(z) && (/(?:^|\s)(?:jeder|jede) [^.!?]*einzelzimmer|(?:reicht|gen\u00fcgt) mir(?![a-z\u00e4\u00f6\u00fc\u00df])|^\W*(?:vater|mutter|oma|opa|papa|mama) (?:und|mit|&|\+) (?:sohn|tochter|enkel\S*|kind\S*)|(?:^|\s)wir (?:vom|von der) (?:\S*(?:club|verein|team|chor|stammtisch|verband|b\u00fcro|betrieb|kurs|klasse|abteilung))(?![a-z\u00e4\u00f6\u00fc\u00df])|(?:^|\s)wir und (?:die|der|das|unsere|meine) /.test(low) || (z.match(/[A-Z\u00c4\u00d6\u00dc][a-z\u00e4\u00f6\u00fc\u00df]+ \(\d{1,2}\)/g) || []).length > 1 || (!/(?:^|[^a-z\u00e4\u00f6\u00fc\u00df])(?:wir|uns|unser\S*)(?![a-z\u00e4\u00f6\u00fc\u00df])/i.test(TEXT0) && /(?:^|\s)ich (?:reise|fahre|fliege|komme|\u00fcbernachte)(?![a-z\u00e4\u00f6\u00fc\u00df])|\u00fcbernacht\S* (?:brauche|ben\u00f6tige|suche) ich|ich (?:brauche|suche|ben\u00f6tige) (?:[a-z\u00e4\u00f6\u00fc\u00df]+\s+){0,3}(?:zimmer|hotel|unterkunft|bett|\u00fcbernachtung)/.test(low)))) hint = true;
        if (none && !item && !money && !(/\?\s*$/.test(z) && OFFER.test(z)) && !/(?:ideal|perfekt|geeignet|beliebt|empfehl\S*|empfohlen|bietet|bieten|hat|f\u00fchlen sich|frei bis|kostenlos)(?![a-z\u00e4\u00f6\u00fc\u00df])/.test(low) && (/(?:^|[^a-z\u00e4\u00f6\u00fc\u00df])(?:mehrere (?:leute|personen)|(?:gr\u00f6\u00dfere|kleine|gro\u00dfe|ganze|unsere|eine) (?:gruppe|clique|truppe|familie|mannschaft|belegschaft)|schulklasse|klassenfahrt|vereinsfahrt|vereinsausflug|betriebsausflug|firmenausflug|mannschaftsfahrt|junggesell\S*abschied|jga|kegelclub|kegeltour|familientreffen|klassentreffen|familienurlaub|gro\u00dffamilie|m\u00e4delswochenende|m\u00e4delstrip|m\u00e4nnertour|zusagen|anmeldungen|singles?|familienzimmer|kommen (?:auch|mit|auch mit)|kommt (?:auch|mit|auch mit)|fahren alle|mit (?:meinen|unseren|den|ein paar|einigen) (?:kollegen|kolleginnen|freunden|freundinnen|jungs|m\u00e4dels|eltern|schwiegereltern|geschwistern|leuten|enkeln))(?![a-z\u00e4\u00f6\u00fc\u00df])/.test(low) || /^\W*(?:mit )?dabei(?: sind)?\s/.test(low))) hint = true;
        if ((own || /^\W*(?:allein\S*|solo\S*)\W*$/.test(low) || /^\W*(?:ich\s+)?(?:reise|bin|komme|fahre|\u00fcbernachte)\s+(?:diesmal\s+|ganz\s+|wieder\s+)?allein/.test(low)) && /(?:^|[^a-z\u00e4\u00f6\u00fc\u00df])(?:alleine?|alleinreisende?r?|solo)(?![a-z\u00e4\u00f6\u00fc\u00df])/.test(low) && !/(?:nicht|nie)\s+(?:\S+\s+)?allein|allein(?:e)?\s+(?:schon|der|die|das|wegen|deshalb|daf\u00fcr)(?:\s|$)|ihr allein|du allein/.test(low)) take(1); if (/^\W*(?:f\u00fcr mich|nur ich(?: diesmal| allein| dabei)?|nur f\u00fcr mich|nur mich)\W*$/.test(low) || (/(?:^|[,;(]\s*)nur (?:ich|f\u00fcr mich)(?=\s*(?:$|[,.;!)]))/.test(low))) take(1);
        re = new RegExp('(' + A + ')' + N + '\\s*(?:x\\s*)?(?:separate[nr]?\\s+|getrennte[nr]?\\s+|einzelne[nr]?\\s+|weitere[snr]?\\s+)?(einzelzimmern?|ez|doppelzimmern?|dz|zweibettzimmern?|dreibettzimmern?|vierbettzimmern?|familienzimmern?|zimmern?)' + Z, 'g');
        var asks = WISH.test(z) || /(?:^|\s)wir\s/.test(low) || (!item && !/[a-z\u00e4\u00f6\u00fc\u00df]{4,}/.test(low.replace(new RegExp(DAYE0, 'gi'), ' ').replace(/\d+|(?:einzel|doppel|zweibett|dreibett|vierbett|familien)?zimmern?|personen?|pers\.?|erwachsene[nr]?|kind(?:ern?)?|n\u00e4chte?|nacht|leute|g\u00e4ste|eine?[nmrs]?|zwei|drei|vier|f\u00fcnf|sechs|[a-z\u00e4\u00f6\u00fc]+ar|m\u00e4rz|april|juni|juli|august|\S+ember|oktober/g, ' '))), sum = 0, solo = 0, beds = 0;
        while ((m = re.exec(low))) { re.lastIndex = m.index + m[0].length; if (!asks && !/^(?:ez|dz)$/.test(m[3])) continue; if (/(?:nur|hat|bietet|verf\u00fcgt \u00fcber|wenige|mit)\s*$/.test(low.slice(0, m.index + m[1].length)) && !WISH.test(z) && !/^(?:ez|dz)$/.test(m[3])) continue; var c1 = num(m[2]); sum += c1; if (/^e/.test(m[3])) solo += c1; if (/^(?:drei|vier)/.test(m[3])) beds += c1 * (/^d/.test(m[3]) ? 3 : 4); }
        if (sum > 1) rooms = Math.max(rooms, sum); if (solo && solo === sum) single = Math.max(single, solo); else if (solo) single = -1;
        if (!sum && !item && WISH.test(z) && /(?:^|[^a-z\u00e4\u00f6\u00fc\u00df])(?:einzelzimmer|ez)(?![a-z\u00e4\u00f6\u00fc\u00df])/.test(low)) single = single || 1; else if (!sum && /(?:^|[^a-z\u00e4\u00f6\u00fc\u00df])ez(?![a-z\u00e4\u00f6\u00fc\u00df])/.test(low)) open = true; if (/(?:\||\t)\s*einzelzimmer\s*(?:\||\t|$)/.test(low)) open = true;
        if (beds && beds > 0) take(beds); else if (WISH.test(z) && !item && (m = /(?:^|[^a-z\u00e4\u00f6\u00fc\u00df])(drei|vier)bettzimmer/.exec(low))) take(num(m[1]));
        m = new RegExp('(' + A + ')' + N + '\\s*(?:kleine[nr]?\\s+|gro\u00dfe[nr]?\\s+)?(?:kind(?:er|ern|e)?|kids|kleinkind(?:ern?)?|babys?|teenagern?|teenies?|jugendlichen?|s\u00f6hnen?|t\u00f6chtern?)' + Z).exec(low); if (m && !HOLD.test(low.slice(0, m.index + m[1].length)) && none) kids = true;
        if (/(?:^|[,;|(]\s*)kinder\s*:\s*[1-9]/.test(low) || (/(?:^|[^a-z\u00e4\u00f6\u00fc\u00df])(?:wir|uns|unser\S*|ich|mein\S*)(?![a-z\u00e4\u00f6\u00fc\u00df])/.test(low) && /(?:(?:mit|und)\s+(?:den\s+|unser\S*\s+|mein\S*\s+)?(?:beiden\s+|zwei\s+|drei\s+|kleinen\s+)*(?:kind|kindern|baby|kleinkind|sohn|tochter|s\u00f6hnen|t\u00f6chtern|kids)|(?:nehmen?|kommen)\s+[^.!?]{0,20}(?:kinder|kids|sohn|tochter)\s+mit)(?![a-z\u00e4\u00f6\u00fc\u00df])/.test(low))) kids = true;
      });
      var col = -1; TEXT0.split('\n').forEach(function (z) {
        var csv = /,.*,/.test(z) && !/\t|\||;.*;/.test(z) && (col >= 0 || /^\W*(?:[^,\d]{2,30},){2,}[^,\d]{2,30}$/.test(z) && /hotel|unterkunft/i.test(z)); if (!csv && !/\t|\||;.*;/.test(z)) { col = -1; return; } var C = z.replace(/\*\*/g, '').replace(/^\s*\|/, '').split(csv ? /,(?=(?:[^"]*"[^"]*")*[^"]*$)/ : /\t|\||;/).map(function (c) { return c.trim(); }), at = C.map(function (c) { return /^(?:(?:anzahl|zahl)\s+(?:der\s+)?)?(?:personen|pers\.?|g\u00e4ste|erwachsene|erw\.?|reisende|teilnehmer|pax|leute|personen(?:an)?zahl|belegung)$/i.test(c); }).indexOf(true);
        if (at >= 0) { col = at; return; } var q = col >= 0 && /^(\d{1,2})(?:\s*(?:personen?|pers\.?|erwachsene|erw\.?))?$/i.exec(C[col] || ''); if (q && found.indexOf(+q[1]) < 0) found.push(+q[1]);
      });
      var cr = -1; TEXT0.split('\n').forEach(function (z) { if (!/\t|\||;.*;/.test(z)) { cr = -1; return; } var C = z.replace(/\*\*/g, '').replace(/^\s*\|/, '').split(/\t|\||;/).map(function (c) { return c.trim(); }), at = C.map(function (c) { return /^(?:anzahl\s+)?(?:zimmer|dz)$/i.test(c); }).indexOf(true); if (at >= 0) { cr = at; return; } if (cr >= 0 && /^[1-9]$/.test(C[cr] || '')) rooms = Math.max(rooms, +C[cr]); });
      if (!found.length && single > 0) { found.push(single); rooms = Math.max(rooms, single); } else if (!found.length && single < 0) rooms = Math.max(rooms, 2);
      if (kids && !P.kids) add.push('1 child'); if (rooms > 1 && P.rooms < 2 && rooms < 10) add.push(rooms + ' rooms');
      if (!P.adults && !P.open) { if (found.length === 1 && rooms > 9) add.push(Math.ceil(found[0] / rooms) + ' people', '9 rooms'); else if (found.length) found.forEach(function (n) { add.push(n + (grown.indexOf(n) >= 0 ? ' adults' : ' people')); }); else if (open) add.push('3 lads'); else if (hint && !kids && rooms < 2) add.push('3 lads'); }
      if (add.length) rows.plain = (rows.plain || TEXT0) + '\n' + add.join('\n');
      if (unsure && !people(rows.plain || TEXT0).open) rows.plain = (rows.plain || TEXT0) + '\n3 people\n4 people';
      var Q = add.length ? people(rows.plain) : P, R9 = Math.max(rooms, Q.rooms, 1), n9 = found.length === 1 ? (R9 > 1 && R9 <= found[0] ? Math.ceil(found[0] / R9) : found[0]) : 0;
      if (n9 && Q.adults && !Q.kids && Q.adults !== n9) rows.plain = (rows.plain || TEXT0) + '\n' + found[0] + ' people\n' + (found[0] + 1) + ' people';
    })(); } catch (e) { rows.plain = (rows.plain || TEXT0) + '\n3 lads'; }
    if (TOLD0.length && rows.length) (function () {
      var off = OFF0.map(function (d) { return d.replace(/ 20\d\d/g, ''); }), key = function (r) { return r.i && r.o ? [(+r.i.slice(5, 7)) * 100 + +r.i.slice(8), (+r.o.slice(5, 7)) * 100 + +r.o.slice(8)] : null; }, real = rows.filter(function (r) { return !r.link && r.by !== 'link' && r.i && r.o && !r.odd && (HOTEL1.test(r.h) || HOUSES.test(r.h)); });
      if (!real.length) return; var low = function (t) { return t.toLowerCase(); }, first = function (r) { return low(r.h.split(', ')[0]); };
      DAYS0.forEach(function (z) {
        if (/[|\t]/.test(z) || rows.some(function (r) { return (HOTEL1.test(r.h) || HOUSES.test(r.h)) && low(z).indexOf(first(r)) >= 0; })) return;
        var S = [], q, re = new RegExp('(\\d{1,2})(?: (' + EN12.join('|') + '))?(?: 20\\d\\d)?,? to (\\d{1,2}) (' + EN12.join('|') + ')', 'g');
        while ((q = re.exec(z))) { if (off.indexOf(q[0].replace(/ 20\d\d/g, '')) >= 0) continue; var o = (EN12.indexOf(q[4]) + 1) * 100 + +q[3], i1 = (q[2] ? EN12.indexOf(q[2]) + 1 : +q[1] > +q[3] ? EN12.indexOf(q[4]) || 12 : EN12.indexOf(q[4]) + 1) * 100 + +q[1]; if (!S.some(function (x) { return x[0] === i1 && x[1] === o; })) S.push([i1, o]); }
        if (S.length < 2) return; var used = function (x) { return real.filter(function (r) { var y = key(r); return y[0] === x[0] && y[1] === x[1]; }); }, idle = S.filter(function (x) { return !used(x).length && !S.every(function (y) { return x[0] <= y[0] && x[1] >= y[1]; }); }); if (!idle.length) return;
        S.forEach(function (x) { used(x).forEach(function (r) { if (!DAYS0.some(function (l) { return low(l).indexOf(first(r)) >= 0 && /\d{1,2} (?:January|February|March|April|May|June|July|August|September|October|November|December)/.test(l); })) { r.i = ''; r.o = ''; r.odd = true; } }); });
      });
    })();
    if (TOLD0.length) (function () {
      var bare = TEXT0.replace(/https?:\S+/g, ' ').replace(/(?:stand|abgerufen|gepr\u00fcft|aktualisiert|erstellt|gebucht|seit|von|baujahr|er\u00f6ffnet|renoviert)\W+(?:am\s+|im\s+|vom\s+)?(?:[\d.]*\s*[A-Za-z\u00e4\u00f6\u00fc]*\s*)20\d\d/gi, ' '), Y = (bare.match(/(?:^|[^\d.,-])20[2-9]\d(?![\d.,]\d|\d|\s*(?:\u20ac|eur|chf|uhr))/gi) || []).map(function (y) { return y.replace(/\D/g, ''); }).filter(function (y, n, all) { return all.indexOf(y) === n; });
      if (Y.length !== 1 || +Y[0] < today.getFullYear() || /\d{1,2}\.\s?\d{1,2}\.\s?(?:20)?\d\d(?!\d)|20\d\d-\d\d|\d\/(?:20)?\d\d(?!\d)/.test(TEXT0)) return;
      var nye = new RegExp('(?:silvester|jahreswechsel|dezember|weihnacht\\S*|advent\\S*|winter)\\s+' + Y[0], 'i').test(bare), V = rows.filter(function (r) { return !r.link && r.by !== 'link' && !r.box && r.i && r.o && !r.odd; });
      if (!V.length || V.some(function (r) { return r.i.slice(0, 4) === Y[0]; }) || (!nye && V.some(function (r) { return r.o.slice(0, 4) === Y[0]; }))) return;
      var more = +Y[0] - +V[0].i.slice(0, 4), late = function (d) { return (+d.slice(0, 4) + more) + d.slice(4); }; if (more < 1 || more > 2) return;
      V.forEach(function (r) { if (/-02-29$/.test(r.i + r.o)) { r.i = ''; r.o = ''; r.odd = true; } else { r.i = late(r.i); r.o = late(r.o); } });
    })();
    if (TOLD0.length) rows.forEach(function (r) { if (r.odd && !r.i && !r.o) r.box = false; });
    if (TOLD0.length && !rows.days && /(?:^|[^A-Za-z\u00c0-\u024f])(?:(?:januar|februar|m\u00e4rz|april|mai|juni|juli|august|september|oktober|november|dezember)(?:woche\S*|wochenende\S*|ferien)?|kw\s?\d{1,2}|oster\S*|pfingst\S*|weihnacht\S*|silvester|himmelfahrt|fasching|karneval|(?:(?:n\u00e4chste|kommende|\u00fcbern\u00e4chste|letzte|erste|zweite|dritte|vierte)[nrs]?|1\.|2\.|3\.|4\.) (?:woche|wochenende|monat|jahr)|(?:sommer|herbst|winter|fr\u00fchjahr|fr\u00fchling)(?:ferien|urlaub| 20\d\d)?|20[2-9]\d|\d{1,2}\.\s?\d{1,2}\.)(?![A-Za-z\u00c0-\u024f])/i.test(TEXT0.replace(/https?:\S+/g, ' '))) rows.days = true;
    return rows;
  }

  // ---- the list ----
  // Our own looks (app.js, UB_OURS) are not counted; said here, because the lines above are lifted into other pages (night_prices_page.py), whose scripts say it themselves. app.js is a module and runs after this script, so its own switch came too late for list_view and list_link; and it
  // reads the first utm_source only, which on a short address (/list-for/NAME?utm_source=fleet-check, scripts/list_links.py) is the organiser's.
  try { if (/[?&]utm_source=fleet-check\b/.test(location.search)) sessionStorage.setItem('ub_ours', '1'); if (sessionStorage.getItem('ub_ours') === '1') isAuto = true; } catch (x) { /* storage blocked: a visitor like any other */ }
  // guest: these lines came with a link and nobody has touched them, so they never push out a list the visitor made.
  // card: the list came from the extension's card. The extension earns nothing, so its lists carry no partner link either: every
  // link out says so (via=ext) and the price service keeps it plain. It stays until the list is cleared.
  // team: a team manager's list of a tournament's hotels. Its link says so (team=1), and the page then names the hotel rule.
  var S = { adults: 2, cur: CUR[gl], rows: [], seen: {}, old: null, guest: false, card: false, team: false };
  var met = false;   // this page view began with a filled-in link from somebody else: not the checker's, not the extension's
  var seq = 0, running = false, stopNow = false, capped = false, note = '';
  var gone = '';   // what a pasted text held and the list does not: it stands over the list until the list is changed (2026-12-29)
  function row(h, i, o) { return { id: ++seq, h: h || '', i: i || '', o: o || '', s: '', a: null, was: null, msg: '', sugg: [], edit: !(h && i && o) }; }
  function same(r) { return r.h.toLowerCase().replace(/\s+/g, ' ').trim() + '|' + r.i + '|' + r.o; }
  function keyOf(r) { return same(r) + '|' + S.adults + '|' + S.cur; }
  function ready(r) { return !!(r.h.trim() && r.i && r.o && r.o > r.i && r.i >= ymd(new Date())); }
  function long(r) { return !!(r.i && r.o) && between(r.i, r.o) > 30 && r.sure !== r.i + r.o; }   // no booking site lists more than 30 nights here
  function due(r) { return ready(r) && !(r.s === 'ok' && r.at && Date.now() - r.at < FRESH); }
  function save() {
    try {
      var now = Date.now(), seen = {};
      Object.keys(S.seen).filter(function (k) { return now - (S.seen[k].t || 0) < KEEP; }).sort(function (a, b) { return S.seen[b].t - S.seen[a].t; }).slice(0, 120).forEach(function (k) { seen[k] = S.seen[k]; });
      S.seen = seen;
      localStorage.setItem(KEY, JSON.stringify({ v: 1, adults: S.adults, cur: S.cur, rows: S.rows.filter(function (r) { return r.h && !shownOnly(); }).map(function (r) { return [r.h, r.i, r.o]; }), seen: seen, old: S.old, guest: S.guest ? 1 : 0, card: S.card ? 1 : 0, team: S.team ? 1 : 0 }));
    } catch (x) { /* storage blocked: the list lives as long as the page */ }
  }
  function load() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (x) { d = null; }
    if (!d || d.v !== 1) return;
    var day = /^\d{4}-\d{2}-\d{2}$/;
    if (d.adults >= 1 && d.adults <= 6) S.adults = Math.round(d.adults);
    if (list.indexOf(d.cur) >= 0) S.cur = d.cur;
    if (d.seen && typeof d.seen === 'object') S.seen = d.seen;
    var read = function (L) { return (Array.isArray(L) ? L : []).filter(function (x) { return Array.isArray(x) && typeof x[0] === 'string' && x[0]; }).slice(0, MAX)
      .map(function (x) { return row(x[0].slice(0, 120), day.test(x[1]) ? x[1] : '', day.test(x[2]) ? x[2] : ''); }); };
    S.rows = read(d.rows);
    var old = read(d.old).map(function (r) { return [r.h, r.i, r.o]; });
    S.old = old.length ? old : null; S.guest = d.guest === 1; S.card = d.card === 1; S.team = d.team === 1;
  }

  // ---- one answer, read the way the checker's list shows it ----
  var price = function (s) { return s.allIn != null ? s.allIn : s.nightly; };
  function reading(a) {
    var raw = (a.sources || []).concat(a.more || []);
    var L = sitesDedup(raw).filter(function (s) { return s && !s.country && price(s) != null; }).sort(byShown);
    if (!L.length) return null;
    var low = L[0], pf = a.verdict === 'REAL_LOWER_MATCHED' && a.roomMatch ? a.roomMatch.proof : null, going = '', twin = null;
    // The room whose name matched the going rate's, only when it is priced under that rate all in (the checker's rule). Lowest
    // of all, or the lowest site's own offer at the same price: its own row leads, with its own room and link. Dearer: a line.
    if (pf && pf.source && pf.room && pf.allIn != null && a.consensusAllIn != null && pf.allIn < a.consensusAllIn) {
      var own = L.filter(function (s) { return s.source === pf.source; })[0] || {}, from = pf.goingSource || a.roomMatch.goingSource || '';
      var its = { source: pf.source, nightly: pf.nightly, allIn: pf.allIn, link: pf.link || own.link, freeCancellation: pf.freeCancellation, memberPrice: pf.memberPrice, rooms: [pf.room] };
      if (low.allIn == null || pf.allIn < low.allIn) { low = its; L = [low].concat(L); going = from; }
      else if (pf.source === low.source && pf.allIn === low.allIn) { L = [its].concat(L.slice(1)); low = its; going = from; }
      else if (from) twin = { s: pf.source, p: pf.allIn, room: pf.room, as: from };
    }
    // At the same price the hotel's own site leads (2026-12-22: $252 on Traveluro, $252 at the hotel, and the button opened Traveluro). The same price = the same whole
    // figure, both with taxes. Never over a room proven to be the going rate's own, never over a listing that can be cancelled free when the hotel's does not say so.
    // It holds against every site, Booking.com, the one that can pay us, included: a commission changes no order (/privacy).
    var mine = a.own && a.engine !== 'makcorps' ? L.filter(function (s) { return s.source === a.own.source; })[0] : null, level = function (s) { return s.allIn != null && low.allIn != null && Math.round(s.allIn) === Math.round(low.allIn); };
    if (mine && mine !== low && !going && mine.link && level(mine) && !(low.freeCancellation === true && mine.freeCancellation !== true)) { low = mine; L = [mine].concat(L.filter(function (s) { return s !== mine; })); }
    var direct = !!mine && low.source === mine.source, same = direct ? L.filter(function (s) { return s.source !== low.source && level(s); }).map(function (s) { return esc(s.source); }) : [];
    var fc = low.freeCancellation === true ? null : L.filter(function (s) { return s !== low && s.freeCancellation === true && (s.allIn == null) === (low.allIn == null); })[0];
    var member = function (s) { var m = s.memberPrice; return m ? (s.allIn != null && m.allIn != null ? m.allIn : s.allIn == null ? m.nightly : null) : null; };
    // Sites most travelers know, in the list's own order (price, low to high), never an ad link, never another tax basis.
    var known = L.map(function (s) {
      if (s === low || s.source === low.source || !s.link || !isKnown(s.source) || (s.allIn == null) !== (low.allIn == null)) return null;
      var free = !adLk(s.link) ? s : raw.filter(function (o) { return o && o.link && !o.country && o.source === s.source && o.allIn === s.allIn && o.nightly === s.nightly && !adLk(o.link); })[0];
      return free ? { s: s.source, p: price(s), l: free.link } : null;
    }).filter(Boolean).slice(0, 3);
    var tn = trustNote(a, low.source) || {};
    // The same site at the same price once as an advert and once as Google's own listing: the button opens the listing.
    var plain = adLk(low.link) ? raw.filter(function (o) { return o && o.link && !o.country && o.source === low.source && o.allIn === low.allIn && o.nightly === low.nightly && !adLk(o.link); })[0] : null;
    return { cur: a.currency || S.cur, all: low.allIn != null && !a.feesUnverified, p: price(low), s: low.source, l: (plain || low).link || '', room: (low.rooms && low.rooms[0]) || '', same: going,
      free: low.freeCancellation === true, g: a.consensusAllIn != null ? a.consensusAllIn : a.consensus, gAll: a.consensusAllIn != null, gRoom: !going && low.rooms && low.rooms[0] && a.roomMatch && a.roomMatch.goingRoom && a.roomMatch.goingRoom !== low.rooms[0] ? a.roomMatch.goingRoom : '', known: known, list: L, n: Math.max(a.sourceCount || 0, L.length),
      twin: twin, fc: fc ? { s: fc.source, p: price(fc) } : null, member: member(low), of: member, signIn: tn.signIn === true,
      direct: direct, own: direct ? (same.length > 2 ? T('{site}, {site_b} and {n} more list the same price.', { site: same[0], site_b: same[1], n: same.length - 2 }) : same.length === 2 ? T('{site} and {site_b} list the same price.', { site: same[0], site_b: same[1] }) : same.length ? T('{site} lists the same price.', { site: same[0] }) : '') : ownSite(a, low.source, low.allIn, a.currency || S.cur), ownAt: a.own && a.engine !== 'makcorps' ? a.own.source : '', ownP: a.own && a.engine !== 'makcorps' ? a.own.allIn : null,
      legit: tn.page || '', legitName: tn.name || '', backup: a.engine === 'makcorps', name: a.engine === 'makcorps' ? String(a.mcName || '') : '', pos: String(a.pointOfSale || a.searchedMarket || '').toUpperCase() };
  }
  function go(link, source) {
    if (!link) return '';
    var u = link.indexOf(API + '/go?') === 0 ? link : API + '/go?u=' + encodeURIComponent(link) + '&s=' + encodeURIComponent(source || '');
    return u + '&ch=web&src=list' + (S.card ? '&via=ext' : '') + '&arm=x190';
  }
  // An answer that never comes must not hold the list: 75 seconds, then the line says so and the next one starts.
  async function ask(p) {
    var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 75000), a = null;
    try { var r = await fetch(API + '/compare?' + p.toString(), ctl ? { signal: ctl.signal } : {}); try { a = await r.json(); } catch (x) { a = null; } return { status: r.status, a: a }; } finally { clearTimeout(t); }
  }
  var priced = function (a) { return !!(a && !a.error && !a.none && a.consensus != null); };
  async function check(r) {
    var key = keyOf(r), was = S.seen[key];
    r.s = 'run'; r.msg = ''; r.none = null; r.sugg = []; r.edit = false; draw(r);
    try {
      // A hotel the extension's card has just priced is asked for as the card did: its name, town and market apart. The price
      // service keeps an answer for 30 minutes, so the list fills at once and with the card's own prices.
      var as = r.as && r.as.d === r.h ? r.as : null;
      var p = new URLSearchParams({ hotel: as ? as.h : r.h, checkIn: r.i, checkOut: r.o, adults: String(S.adults), currency: S.cur, gl: (as && as.g) || gl, web: '1', rm: '2', oc: '1', nr: '1', sn: '1', ow: '1', fh: '1', src: 'list', ref: refCat, ls: landNow() });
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
        // The hotel is known, the nights have no price (2026-12-26; never "sold out": four of four such hotels had prices minutes later, 2026-09-14). An empty answer is kept for half an hour: what Google calls it, and its page there, where other nights can be seen. A watch on
        // the list tells the server so, and the first price it finds brings an email. Google's link to the hotel's own site is not shown: for some small hotels it is a stranger's.
        if (got.status < 400 && a && a.reason === 'zero_rates' && !r.sugg.length) r.none = { name: a.found && a.found.name || '', address: a.found && a.found.address || '', far: !!a.opens };
        r.msg = got.status >= 400 || !a ? T('We could not get prices for this one just now.')
          : a.reason === 'other_country' ? T('The booking sites only list prices for travelers in another country here.')
          : r.sugg.length ? T('We could not match that name exactly. Did you mean:')
          : a.reason === 'not_found' ? T('We could not find a hotel by that name on Google Hotels, where our prices come from. Type its name as your booking site shows it, with the town.')
          : /^\d{4}-\d\d-\d\d$/.test(a.opens || '') ? T('Google Hotels, where our prices come from, lists prices up to about 330 days ahead. For this stay they begin around {date}.', { date: onDate(a.opens) })
          : r.none ? (r.none.name ? T('Google Hotels, where our prices come from, lists {hotel} but gives no price for these nights right now. That does not mean it is full: look at its page on Google, or try again in half an hour.', { hotel: r.none.name + (r.none.address ? ' (' + r.none.address + ')' : '') }) : T('Google Hotels, where our prices come from, lists this hotel but gives no price for these nights right now. That does not mean it is full: look at its page on Google, or try again in half an hour.')) + (S.adults > 2 ? ' ' + T('A check with 2 adults can bring prices where one with {n} does not.', { n: S.adults }) : '')
          : T('No booking site lists a price for this hotel and these dates right now.');
      }
    } catch (x) { r.s = 'none'; r.a = null; r.msg = T('We could not get prices for this one just now.'); }
    draw(r);
  }
  async function run(which) {
    if (running) return;
    running = true; stopNow = false; capped = false; note = ''; S.guest = false;
    var queue = which.filter(ready), total = queue.length, done = 0;
    queue.forEach(function (r) { r.s = 'wait'; r.edit = false; });
    drawAll(); say(total === 1 ? T('Checking 1 hotel. Each takes about 5 to 15 seconds.') : T('Checking {n} hotels. Each takes about 5 to 15 seconds.', { n: total }));
    // The button stands below the list: without this the first hotel's name and price end up behind the page's fixed header (2026-12-24, seen by a stranger's walk).
    var first = queue[0] && (gone && queue[0] === S.rows[0] ? $('tl-gone') : total > 1 && !$('tl-side').hidden ? $('tl-side') : $('tl-row-' + queue[0].id)), lid = document.querySelector('nav');
    var above = first ? first.getBoundingClientRect().top - (lid ? lid.getBoundingClientRect().bottom : 0) - 8 : 0;
    if (above < 0) window.scrollBy(0, above);
    var next = async function () {
      while (queue.length && !stopNow && !capped) { await check(queue.shift()); done++; bar(done, total); }
    };
    bar(0, total);
    await Promise.all([next(), next()]);
    S.rows.forEach(function (r) { if (r.s === 'wait') r.s = ''; });
    running = false;
    note = capped ? T('You have reached today\'s limit of 80 checks from this connection. Your list is kept here: open this page again tomorrow and check the rest.') : '';
    if (!note && S.rows.some(function (r) { return r.edit && r.msg; })) note = T('One line or more still needs something: look for the note under it.');
    save(); drawAll();
    var ok = S.rows.filter(function (r) { return r.s === 'ok'; }).length;
    say(capped ? T('Today\u2019s limit of checks is reached. Your list is kept.') : ok === 1 ? T('1 hotel has a price.') : T('{n} hotels have a price.', { n: ok }));
    offerShow(ok);
  }

  // ---- drawing ----
  function say(text) { var el = $('tl-said'); el.textContent = ''; setTimeout(function () { el.textContent = text; }, 120); }
  function bar(done, total) { $('tl-go').textContent = done < total ? T('Checking {k} of {n}\u2026', { k: Math.min(done + 1, total), n: total }) : T('Finishing\u2026'); }
  function span(r) { var n = nightsOf(r.i, r.o), v = { from: esc(onDate(r.i)), to: esc(onDate(r.o)), n: n }; return n === 1 ? T('{from} to {to} \u00b7 1\u00a0night', v) : T('{from} to {to} \u00b7 {n}\u00a0nights', v); }
  function onDay(t) { if (L10N) return L10N.date(new Date(t), { day: 'numeric', month: 'long' }); var dl = /^en(-|$)/i.test(navigator.language || 'en-US') ? (navigator.language || 'en-US') : 'en-GB'; try { return new Intl.DateTimeFormat(dl, { month: 'short', day: 'numeric' }).format(new Date(t)); } catch (x) { return ymd(new Date(t)); } }
  function cc(c) { try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(c) || c; } catch (x) { return c; } }
  function peers(r) { return S.rows.filter(function (x) { return x.s === 'ok' && x.i === r.i && x.o === r.o; }); }
  function legit(a) { var to = a.legit && pageOf('/' + a.legit); return to ? ' <a class="tl-link" href="' + esc(to) + '" target="_blank" rel="noopener">' + (to === '/' + a.legit ? T('Is {site} legit?', { site: esc(a.legitName) }) : T('Our page about {site}', { site: esc(a.legitName) })) + '</a>' : ''; }
  function opener(a, s, p, l, cls, label) {
    return '<a class="' + cls + '" href="' + esc(go(l, s)) + '" target="_blank" rel="noopener sponsored" data-go="1" data-site="' + esc(s) + '" aria-label="' + T('Open {site}, {price} a night', { site: esc(s), price: fmt(p, a.cur) }) + '">' + label + '</a>';
  }
  // What the stay costs, as the checker page says it (X281): the price a night as shown, times the nights, hence "about". None for one night, and none where taxes or fees may be missing.
  function staySum(r) { var n = nightsOf(r.i, r.o); return r.a.all && n > 1 ? T('<strong>About {total}</strong> for {n}\u00a0nights', { total: fmt(Math.round(r.a.p) * n, r.a.cur), n: n }) : ''; }
  function resultHtml(r) {
    var a = r.a, P = peers(r), low = P.length > 1 && P.every(function (x) { return x === r || x.a.p > a.p; }) && P.every(function (x) { return x.a.all === a.all && x.a.cur === a.cur; });
    var v = { price: fmt(a.p, a.cur), site: esc(a.s) };
    var h = '<p class="tl-price">' + (a.direct ? (a.all ? T('<strong>{price}</strong> a night, all in, on {site}, the hotel\'s own site', v) : T('<strong>{price}</strong> a night on {site}, the hotel\'s own site', v))
      : a.all ? T('<strong>{price}</strong> a night, all in, on {site}', v) : T('<strong>{price}</strong> a night on {site}', v)) + (low ? ' <span class="tl-tag">' + T('lowest of the {n} for these dates', { n: P.length }) + '</span>' : '') + '</p>' + (staySum(r) ? '<p class="tl-stay">' + staySum(r) + '</p>' : '');
    var bits = [a.same ? T('Same room name as on {same}: {room}.', { same: esc(a.same), room: esc(a.room) }) : a.room ? T('Room: {room}.', { room: esc(a.room) }) : T('No room named, so check the room before you book.')];
    if (a.free) bits.push(T('Free cancellation listed.'));
    else if (a.fc) bits.push(T('Lowest with free cancellation: {site}, {price}.', { site: esc(a.fc.s), price: fmt(a.fc.p, a.cur) }));
    if (a.twin) bits.push(T('Same room name as on {same}: {room}, {price} on {site}.', { same: esc(a.twin.as), room: esc(a.twin.room), price: fmt(a.twin.p, a.cur), site: esc(a.twin.s) }));
    if (a.member != null && Math.round(a.member) < Math.round(a.p)) bits.push(T('Members who sign in on {site}: {price}.', { site: esc(a.s), price: fmt(a.member, a.cur) }));
    if (a.signIn) bits.push(T('{site} may ask you to sign in to see this price.', v));
    if (a.g != null && (a.gAll === a.all)) bits.push(a.gRoom ? T('Going rate {price}, for another room name: {room}.', { price: fmt(a.g, a.cur), room: esc(a.gRoom) }) : T('Going rate {price}.', { price: fmt(a.g, a.cur) }));
    if (!a.all) bits.push(T('Taxes or fees may be missing.'));
    h += '<p class="tl-sub">' + bits.join(' ') + legit(a) + '</p>' + (a.own ? '<p class="tl-sub tl-own">' + a.own + '</p>' : '');
    if (r.was && r.was.all === a.all && (r.was.c || S.cur) === a.cur) {
      var d = Math.round(a.p) - Math.round(r.was.p), w = { amount: fmt(Math.abs(d), a.cur), date: onDay(r.was.t), price: fmt(r.was.p, a.cur), site: esc(r.was.s) };
      h += '<p class="tl-was' + (d < 0 ? ' tl-down' : '') + '">' + (d === 0 ? T('The same as on {date}.', { date: onDay(r.was.t) }) : d < 0 ? T('{amount} less than on {date} ({price} on {site}).', w) : T('{amount} more than on {date} ({price} on {site}).', w)) + '</p>';
    }
    if (a.backup) h += '<p class="tl-sub tl-warn">' + (a.name ? T('These prices come from MakCorps, a backup price service, not from Google Hotels, for {hotel}. It names no rooms and sends no links: check the hotel and the price on a booking site before you book.', { hotel: esc(a.name) })
      : T('These prices come from MakCorps, a backup price service, not from Google Hotels. It names no rooms and sends no links: check the hotel and the price on a booking site before you book.')) + '</p>';
    if (a.pos && a.pos !== gl.toUpperCase() && gl !== 'us') h += '<p class="tl-sub">' + T('Listed for a visitor in {country}. A site may show you a different price.', { country: esc(cc(a.pos)), in_country: L10N ? esc(L10N.inCountry(a.pos)) : '' }) + '</p>';
    var btns = (a.l ? opener(a, a.s, a.p, a.l, 'tl-open', a.direct ? T('Open the hotel\'s own site, {price}', v) : T('Open {site}, {price}', v)) : '') +
      a.known.map(function (k) { return opener(a, k.s, k.p, k.l, 'tl-known', esc(k.s) + ' ' + fmt(k.p, a.cur)); }).join('');
    if (btns) h += '<div class="tl-btns">' + btns + '</div>';
    if (a.list.length > 1) h += '<details class="tl-all"><summary>' + (a.list.length < a.n ? T('{k} of {n} sites', { k: a.list.length, n: a.n }) : T('All {n} sites', { n: a.list.length })) + '</summary><ul>' + a.list.map(function (s) {
      return '<li><span><strong>' + esc(s.source) + '</strong><small>' + [a.ownAt && s.source === a.ownAt ? T('The hotel\'s own site') : '', s.rooms && s.rooms[0] ? esc(s.rooms[0]) : T('No room named'), s.freeCancellation ? T('free cancellation') : '',
        a.of(s) != null && Math.round(a.of(s)) < Math.round(price(s)) ? T('members who sign in {price}', { price: fmt(a.of(s), a.cur) }) : '', s.allIn == null ? T('before taxes') : ''].filter(Boolean).join(' \u00b7 ') + '</small></span><span>' + fmt(price(s), a.cur) + (s.link ? ' ' + opener(a, s.source, price(s), s.link, 'tl-link', T('Open')) : '') + '</span></li>'; }).join('') + '</ul></details>';
    return h;
  }
  function editHtml(r) {
    var n = 'tl-' + r.id, min = ymd(today);
    return '<div class="tl-edit"><label class="tl-wide">' + T('Hotel and town') + '<input data-f="h" id="' + n + '-h" type="text" maxlength="120" autocomplete="off" placeholder="' + T('e.g. Hotel Mundial, Lisbon') + '" value="' + esc(r.h) + '"></label>' +
      '<label>' + T('Check-in') + '<input data-f="i" id="' + n + '-i" type="date" min="' + min + '" value="' + esc(r.i) + '"></label>' +
      '<label>' + T('Check-out') + '<input data-f="o" id="' + n + '-o" type="date" min="' + (r.i ? addDays(r.i, 1) : min) + '" value="' + esc(r.o) + '"></label>' +
      (S.rows.length > 1 ? '<button type="button" class="tl-x" data-act="del" aria-label="' + T('Remove this line') + '">' + T('Remove') + '</button>' : '') + '</div>';
  }
  // Google's own way of writing two dates and a currency into a link to its hotel page, word for word as in own_check_app.js.
  function ts(a, b, cur) {
    function v(n) { return n > 127 ? [n & 127 | 128].concat(v(n >> 7)) : [n]; }
    function f(k, x) { return Array.isArray(x) ? v(k << 3 | 2).concat(v(x.length), x) : v(k << 3).concat(v(x)); }
    function d(s) { var p = s.split('-'); return f(1, +p[0]).concat(f(2, +p[1]), f(3, +p[2])); }
    var stay = f(2, f(1, d(a)).concat(f(2, d(b)), f(3, nightsOf(a, b)))).concat(f(6, f(2, 0))), one = f(1, f(1, 3)), money = cur.split('').map(function (c) { return c.charCodeAt(0); });
    var all = f(1, 1).concat(f(2, one.concat(one, f(2, 0))), f(3, f(1, f(3, [])).concat(f(2, stay))), f(5, f(1, f(7, money))));
    return btoa(String.fromCharCode.apply(null, all)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function otherNights(r) {
    var n = r.none, q = n.name ? n.name + (n.address ? ', ' + n.address : '') : r.h;
    return 'https://www.google.com/travel/search?q=' + encodeURIComponent(q) + '&ts=' + ts(r.i, r.o, S.cur) + '&hl=' + (L10N ? L10N.lang : 'en') + '&gl=' + gl;
  }
  function cardHtml(r) {
    if (r.edit) return editHtml(r) + (r.msg ? '<p class="tl-bad">' + r.msg + '</p>' : '');
    var h = '<div class="tl-head"><div><p class="tl-name">' + esc(r.h) + '</p><p class="tl-sub">' + (r.i && r.o ? span(r) : T('No dates yet')) + '</p></div>' +
      '<div class="tl-acts"><button type="button" data-act="edit" aria-label="' + T('Change {hotel}', { hotel: esc(r.h) }) + '">' + T('Change') + '</button><button type="button" data-act="del" aria-label="' + T('Remove {hotel}', { hotel: esc(r.h) }) + '">' + T('Remove') + '</button></div></div>';
    if (r.s === 'run') return h + '<p class="tl-wait">' + T('Checking every booking site\u2026') + '</p>';
    if (r.s === 'wait') return h + '<p class="tl-sub">' + T('Waiting its turn.') + '</p>';
    if (r.s === 'ok') return h + resultHtml(r);
    if (r.s === 'none') return h + '<p class="tl-sub">' + esc(r.msg) + '</p><div class="tl-btns">' + r.sugg.map(function (s, i) { return '<button type="button" class="tl-known" data-act="sugg" data-i="' + i + '">' + esc(s) + '</button>'; }).join('') +
      (r.none && !r.none.far ? '<a class="tl-known" href="' + esc(otherNights(r)) + '" target="_blank" rel="noopener nofollow">' + T('See other nights on Google') + '</a>' : '') + '<button type="button" class="tl-known" data-act="again">' + T('Try again') + '</button></div>';
    var last = S.seen[keyOf(r)];
    if (r.i && r.i < ymd(new Date())) return h + '<p class="tl-sub">' + T('This check-in has passed. Press Change for new dates.') + '</p>';
    return h + (last ? '<p class="tl-was">' + T('On {date}: {price} a night on {site}. Check again for today\'s price.', { date: onDay(last.t), price: fmt(last.p, last.c || S.cur), site: esc(last.s) }) + '</p>' : '');
  }
  function draw(r) { var el = $('tl-row-' + r.id), side = $('tl-side-' + r.id); if (el) el.innerHTML = cardHtml(r); if (side) side.innerHTML = sideHtml(r); }
  // ---- every hotel in one look (X291, 2026-12-29) ----
  // Eight hotels were eight cards in the order they were typed, 3,660 pixels on a phone with one in sight: nobody could see which costs what without scrolling and remembering. From the press on, two or
  // more hotels stand over their cards as one row each: what the stay costs, a night, whether a room is named, and the same link the card has (opener(), go(): the price server decides what a link earns).
  // Each keeps its place while prices come in; when the last one is there they are put in order once: by dates, then price, low to high. A price that may lack taxes stands after those that hold them, a hotel without a price last.
  var sideWas = [];
  function sideHtml(r) {
    var a = r.a, h = '<button type="button" class="tl-sname" data-act="see">' + esc(r.h) + '</button>', n = nightsOf(r.i, r.o);
    if (r.s !== 'ok') {
      return h + '<p class="tl-sbits">' + (r.s === 'run' ? T('Checking every booking site\u2026') : r.s === 'wait' ? T('Waiting its turn.') : r.none ? T('No price listed for these nights.')
        : r.sugg.length ? T('Which hotel do you mean? Choose below.') : r.msg.length < 110 ? esc(r.msg) : T('No price: the reason stands with the hotel below.')) + '</p>';
    }
    var v = { price: fmt(a.p, a.cur) }, room = a.room.length > 60 ? a.room.slice(0, 58).trim() + '\u2026' : a.room;
    var bits = [!a.all ? T('taxes or fees may be missing') : n > 1 ? T('{price} a night, all in', v) : T('all in'), room ? esc(room) : T('No room named'), a.free ? T('free cancellation') : '',
      a.signIn ? T('may ask you to sign in') : '', a.backup ? T('from a backup price service, without a link') : ''].filter(Boolean).join(' \u00b7 ');
    return h + '<p class="tl-sprice">' + (staySum(r) || (a.all ? T('<strong>{price}</strong> for 1\u00a0night', v) : T('<strong>{price}</strong> a night', v))) + '</p><p class="tl-sbits">' + (a.l ? '' : esc(a.s) + ' \u00b7 ') + bits + '</p>' +
      (a.l ? opener(a, a.s, a.p, a.l, 'tl-open', a.direct ? T('Open its own site') : T('Open {site}', { site: esc(a.s) })) : '');
  }
  function side() {
    var all = S.rows.filter(function (r) { return !r.edit && ready(r); }), R = all.filter(function (r) { return r.s; }), on = R.length > 1, box = $('tl-side');
    box.hidden = !on; box.classList.toggle('tl-busy', running); if (!on) { box.innerHTML = ''; sideWas = []; return; }
    var kind = function (r) { return r.s !== 'ok' ? 3 : r.a.cur !== S.cur ? 2 : r.a.all ? 0 : 1; }, place = function (r) { var k = running ? sideWas.indexOf(r.id) : -1; return k < 0 ? 999 : k; }, at = function (r) { return S.rows.indexOf(r); };
    R.sort(function (x, y) { return x.i !== y.i ? (x.i < y.i ? -1 : 1) : x.o !== y.o ? (x.o < y.o ? -1 : 1) : (running ? place(x) - place(y) : kind(x) - kind(y) || (x.s === 'ok' ? x.a.p - y.a.p : 0)) || at(x) - at(y); });
    sideWas = R.map(function (r) { return r.id; });
    var G = [], one = sameNights(R), v = { n: R.length };
    R.forEach(function (r) { var g = G[G.length - 1]; if (g && g[0].i === r.i && g[0].o === r.o) g.push(r); else G.push([r]); });
    var far = R.map(function (r) { return r.s === 'ok' && r.a.pos && r.a.pos !== gl.toUpperCase() && gl !== 'us' ? r.a.pos : ''; }).filter(function (c, k, L) { return c && L.indexOf(c) === k; });
    box.innerHTML = '<p class="tl-shead">' + (running ? T('Your {n} hotels', v) : one ? T('Your {n} hotels, lowest price first', v) : G.length < R.length ? T('Your {n} hotels, by date, lowest price first', v) : T('Your {n} hotels, by date', v)) + '</p>' +
      G.map(function (g) { return '<p class="tl-sdate">' + span(g[0]) + '</p><ol>' + g.map(function (r) { return '<li id="tl-side-' + r.id + '" data-id="' + r.id + '">' + sideHtml(r) + '</li>'; }).join('') + '</ol>'; }).join('') +
      '<p class="tl-sfoot">' + (all.length > R.length ? T('Not checked yet: {n}.', { n: all.length - R.length }) + ' ' : '') + far.map(function (c) { return T('Listed for a visitor in {country}. A site may show you a different price.', { country: esc(cc(c)), in_country: L10N ? esc(L10N.inCountry(c)) : '' }) + ' '; }).join('') + T('Below, for each hotel: the room, free cancellation where it is listed, the going rate and every other site.') + '</p>';
  }
  // ---- the extension, offered with the prices (X291, 2026-12-29) ----
  // The price checker's block (hotel-price-checker.html, installCta), its words and its rules: a computer only, never a phone or tablet, in the words of the visitor's browser (app.js turns the button to that
  // browser's store), "Not now" puts it away for this page view and nothing is stored. Under the table of the hotels and over their cards; with one hotel there is no table, so it stands at the end, never before a
  // booking button. Not for a list the extension itself sent here: that visitor has it. Counted once a visit each: list_install_shown, list_install_click (app.js counts the same press as site_install).
  var offer = $('tl-offer');
  var offerBrowser = (function () {
    try {
      var ua = navigator.userAgent || '', br = (navigator.userAgentData && navigator.userAgentData.brands) || [];
      if (br.some(function (x) { return /Microsoft Edge/i.test(x.brand); }) || /\bEdg\//.test(ua)) return 'Edge';
      if (/\bFirefox\//.test(ua) && !/\bSeamonkey\//i.test(ua)) return 'Firefox';
    } catch (x) { /* Chrome */ }
    return 'Chrome';
  })();
  function offerSeat() {
    if (!offer) return;
    var rows = $('tl-rows'), end = $('tl-vote');
    if (!$('tl-side').hidden) { if (offer.nextElementSibling !== rows) rows.parentNode.insertBefore(offer, rows); } else if (offer.previousElementSibling !== end) end.parentNode.insertBefore(offer, end.nextSibling);
  }
  function offerShow(ok) {
    if (!ok || !offer || handheld || S.card) return;
    if (offer.hidden) {
      $('tl-offerlead').innerHTML = L10N ? '<strong class="block text-base text-ink">' + T('Check hotel prices on the hotel page itself.') + '</strong> ' +
        T('The free Underbook extension for {browser} runs this check by itself when you open a hotel with your dates on Booking.com, Expedia, Hotels.com, Agoda or the hotel&#39;s own site.', { browser: offerBrowser })
        : '<strong class="block text-base text-ink">Get this same answer on the hotel page, with no typing.</strong> The free Underbook extension for ' + offerBrowser + ' shows it by itself when you open a hotel with your dates on Booking.com, Expedia, Hotels.com or Agoda. No account needed.';
      offer.hidden = false;
    }
    if (offer.firstElementChild.getClientRects().length) count('list_install_shown');
  }
  if (offer) {
    $('tl-offerhide').addEventListener('click', function () {
      var next = !$('tl-side').hidden && document.querySelector('#tl-rows button, #tl-rows a') || goBtn;
      offer.parentNode.removeChild(offer); offer = null;
      try { next.focus({ preventScroll: true }); } catch (x) { next.focus(); }
    });
    offer.querySelector('.ub-install').addEventListener('click', function (e) { if (human(e)) count('list_install_click'); });
  }
  // The nights added up, only when every priced stay is all in, in one currency, and no two of them share a night.
  function total() {
    var R = S.rows.filter(function (r) { return r.s === 'ok'; }).sort(function (x, y) { return x.i < y.i ? -1 : 1; });
    if (R.length < 2 || !R.every(function (r, k) { return r.a.all && r.a.cur === R[0].a.cur && (!k || r.i >= R[k - 1].o); })) return '';
    var n = 0, low = 0, going = 0, g = true;
    R.forEach(function (r) { var k = nightsOf(r.i, r.o); n += k; low += r.a.p * k; if (r.a.g != null && r.a.gAll) going += r.a.g * k; else g = false; });
    var miss = S.rows.filter(ready).length - R.length;
    return '<p>' + T('<strong>{n} stops, {nights} nights, one room: about {price}</strong> at the lowest listed prices, all in.', { n: R.length, nights: n, price: fmt(low, R[0].a.cur) }) + (g && going > low ? ' ' + T('At the going rates: about {price}.', { price: fmt(going, R[0].a.cur) }) : '') +
      (miss > 0 ? ' ' + (miss === 1 ? T('1 stop has no price yet.') : T('{n} stops have no price yet.', { n: miss })) : '') + '</p>';
  }
  function sums() { $('tl-sum').innerHTML = (S.rows.length >= MAX ? '<p>' + T('A list holds {n} hotels. Take one out to add another.', { n: MAX }) + '</p>' : '') + (running ? '' : total()); $('tl-sum').hidden = !$('tl-sum').innerHTML; }
  function goWords() {
    var D = S.rows.filter(due).length, R = S.rows.filter(ready).length, any = S.rows.some(function (r) { return r.s === 'ok'; });
    if (!running) $('tl-go').textContent = !(D || R) ? T('Check these hotels') : !D ? (R === 1 ? T('Check it again') : T('Check all {n} again', { n: R })) : any && D < R ? T('Check {n} more', { n: D }) : D === 1 ? T('Check this hotel') : T('Check all {n} hotels', { n: D });
  }
  function sameNights(R) { return R.length > 0 && R.every(function (r) { return r.i === R[0].i && r.o === R[0].o; }); }
  // Somebody opened a link with a filled-in list (2026-12-22, X210): a team manager's, a friend's, an assistant's. The page met them with
  // its words for people who search, and its button stood under the last hotel, five screens down on a phone for 16 hotels. They now
  // read one sentence about this list, with the button under it. The visitor's own list, the checker's and the extension's stay as they were.
  var said1 = function (id) { return $(id).getAttribute('data-list'); };
  // (i18n.js translates no text field and no data-list: scripts/i18n_check.mjs knows these words by their places.)
  var words = { text: T(said1('tl-textword')), pin: T(said1('tl-pinword')), hint: T(said1('tl-text')) }, first = { text: $('tl-textword').textContent, pin: $('tl-pinword').textContent, hint: T($('tl-text').placeholder) };
  if (L10N) { $('tl-byhand').setAttribute('aria-label', T($('tl-byhand').getAttribute('aria-label'))); document.querySelector('.tl-code').textContent = words.hint; }   // the example list further down is the same one
  function greet() {
    var R = S.rows.filter(ready), n = R.length, on = met && S.guest && n > 0 && !running;
    $('tl-intro').hidden = met; $('tl-guest').hidden = !on; $('tl-team').hidden = $('tl-boxteam').hidden = !S.team;
    // A team's hotels share their nights, so the box asks for names only, and for the nights beside it.
    $('tl-textword').textContent = S.team ? T('Hotel and town, one on each line') : (fresh ? first : words).text; $('tl-pinword').textContent = S.team ? T('Check-in') : (fresh ? first : words).pin;
    $('tl-text').placeholder = S.team ? 'Aloft Savannah Airport, Pooler\nDrury Plaza Hotel, Pooler' : (fresh ? first : words).hint;
    var v = on && { n: n, from: esc(onDate(R[0].i)), to: esc(onDate(R[0].o)) };
    if (on) $('tl-guestsaid').innerHTML = n === 1 ? T('<strong>One hotel is in this list for {from} to {to}.</strong> One press shows the lowest price listed today for it, and which booking site has it. Free, no account.', v)
      : sameNights(R) ? T('<strong>{n} hotels are in this list, all for {from} to {to}.</strong> One press shows the lowest price listed today for each, and which booking site has it. Free, no account.', v)
      : T('<strong>{n} hotels are in this list.</strong> One press shows the lowest price listed today for each, and which booking site has it. Free, no account.', v);
  }
  // One address for the whole list (X228, 2026-12-24): offered after a run with two or more prices, never to somebody who came by the list's own email.
  function watchable() { return S.rows.filter(function (r) { return ready(r) && !long(r); }); }
  function listKey(R) { return R.map(same).sort().join('\n') + S.adults + S.cur; }
  function unpriced(R) { return R.some(function (r) { return r.s === 'none' && r.none; }); }
  function watchBox() {
    var R = watchable(), on = !byMail && !running && R.length > 1 && S.rows.filter(function (r) { return r.s === 'ok'; }).length > 1;
    if (!running) $('tl-watch').hidden = !on;
    if (!on) return;
    var set = watchSet === listKey(R);
    $('tl-watchrow').hidden = set; if (!set && watchSet) { $('tl-watchsaid').textContent = ''; watchSet = ''; }
    $('tl-watchgo').textContent = R.length === 2 ? T('Watch both hotels') : T('Watch all {n} hotels', { n: R.length });
    $('tl-watchfor').textContent = unpriced(R) ? T('Get one email when any of these gets cheaper, or gets its first price') : T('Get one email when any of these gets cheaper');
    count('list_watch_shown');
  }
  // X267 (2026-12-28): a finished list of two or more hotels for the same nights can become a vote for the group; /group-hotel-poll opens with it filled in.
  function voteLine() {
    var R = S.rows.filter(ready), on = !running && R.length > 1 && sameNights(R) && !long(R[0]) && R.every(function (r) { return r.s === 'ok' || r.s === 'none'; });
    $('tl-vote').hidden = !on;
    if (on) $('tl-votego').href = '/group-hotel-poll?in=' + R[0].i + '&out=' + R[0].o + '&adults=' + S.adults + '&cur=' + S.cur + R.map(function (r) { return '&hotel=' + encodeURIComponent(r.h).replace(/%20/g, '+'); }).join('');
  }
  function overList() { $('tl-gone').textContent = gone; $('tl-gone').hidden = !gone; }
  function drawAll() {
    $('tl-rows').innerHTML = S.rows.map(function (r) { return '<li id="tl-row-' + r.id + '" data-id="' + r.id + '" class="tl-card' + (r.edit ? ' tl-editing' : '') + '">' + cardHtml(r) + '</li>'; }).join('');
    $('tl-adults').value = String(S.adults); $('tl-cur').value = S.cur;
    var full = S.rows.filter(function (r) { return r.h.trim(); }).length, any = S.rows.some(function (r) { return r.s === 'ok'; }), goBtn = $('tl-go');
    goWords();
    goBtn.disabled = running; $('tl-stop').hidden = !running; $('tl-adults').disabled = $('tl-cur').disabled = running;   // one party and one currency for the whole run
    ['tl-same', 'tl-next', 'tl-paste'].forEach(function (id) { $(id).disabled = running || S.rows.length >= MAX; });
    $('tl-note').innerHTML = running ? '' : note; $('tl-note').hidden = running || !note; overList(); sums(); side(); offerSeat(); watchBox(); voteLine();
    $('tl-share').hidden = !full; $('tl-copy').hidden = !any; greet();
    $('tl-old').hidden = !(S.old && S.old.length);
    if (S.old && S.old.length) $('tl-oldn').textContent = S.old.length === 1 ? T('Your earlier list of 1 hotel is kept.') : T('Your earlier list of {n} hotels is kept.', { n: S.old.length });
  }
  function add(h, i, o) {
    if (S.rows.length >= MAX) return null;
    var r = row(h, i, o); S.rows.push(r); return r;
  }
  function focusRow(r) { var el = $('tl-' + r.id + '-h'); if (el) try { el.focus({ preventScroll: false }); } catch (x) { el.focus(); } }
  function byEl(el) { var li = el.closest('[data-id]'); return li ? S.rows.filter(function (r) { return r.id === Number(li.getAttribute('data-id')); })[0] : null; }

  // ---- the list as text and as a link ----
  function listUrl() {
    var u = location.origin + location.pathname + '?';
    return u + S.rows.filter(ready).map(function (r) { return 'stay=' + encodeURIComponent(r.h).replace(/%20/g, '+').replace(/%2C/g, ',') + ',' + r.i + ',' + r.o; }).join('&') + '&adults=' + S.adults + '&cur=' + S.cur + (S.team ? '&team=1' : '');
  }
  function listText() {
    var R = S.rows.filter(function (r) { return r.s === 'ok'; }), cur = S.cur;
    var w = { date: onDay(Math.min.apply(null, R.map(function (r) { return r.at; }))), n: S.adults };
    return (S.adults === 1 ? T('Hotel prices checked with Underbook on {date}, a night for 1 adult, taxes and fees in unless a line says otherwise:', w) : T('Hotel prices checked with Underbook on {date}, a night for {n} adults, taxes and fees in unless a line says otherwise:', w)) + '\n\n' + R.map(function (r, k) {
      var a = r.a, v = { price: fmtNamed(a.p, a.cur), site: a.s }; cur = a.cur;
      return (k + 1) + '. ' + r.h + ', ' + span(r).replace(/&[^;]+;/g, '').replace(/\u00a0/g, ' ') + '\n   ' + [a.direct ? (a.all ? T('{price} on {site}, the hotel\u2019s own site', v) : T('{price} on {site}, the hotel\u2019s own site (taxes or fees may be missing)', v)) : a.all ? T('{price} on {site}', v) : T('{price} on {site} (taxes or fees may be missing)', v),
        a.known.length ? T('Also {prices}', { prices: a.known.map(function (x) { return x.s + ' ' + fmt(x.p, a.cur); }).join(', ') }) : '', a.ownP != null && a.ownAt !== a.s ? T('The hotel\u2019s own site {price}', { price: fmt(a.ownP, a.cur) }) : ''].filter(Boolean).join('. ');
    }).join('\n') + '\n\n' + T('Prices change, and the booking site shows the final total. The same list with that day\u2019s prices: {link}', { link: listUrl() });
  }
  async function copy(text, done) {
    var ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (x) { ok = false; }
    if (!ok) { var b = $('tl-byhand'); b.hidden = false; b.value = text; b.focus(); b.select(); try { ok = document.execCommand('copy'); } catch (x) { ok = false; } if (ok) b.hidden = true; }
    $('tl-copied').textContent = ok ? done : T('Copy it from the box below.');
    return ok;
  }
  // The list handed on: a phone's own share menu, with a note above the link; a computer copies the link.
  var canSend = handheld && !!navigator.share;
  async function send(e) {
    var u = listUrl(), mine = human(e), R = S.rows.filter(ready), n = R.length;
    if (canSend) {
      var on = sameNights(R), v = on ? { n: n, from: onDate(R[0].i), to: onDate(R[0].o) } : { n: n };
      var t = (S.team ? (on ? T('Our team\u2019s hotels for {from} to {to}.', v) : T('Our team\u2019s hotels.')) : n === 1 ? T('1 hotel for {from} to {to}.', v) : on ? T('{n} hotels for {from} to {to}.', v) : T('{n} hotels.', v)) + ' ' + T('Open the list and press once to see that day\u2019s prices.') + (S.team ? ' ' + T('Read the tournament\u2019s hotel rule before you book.') : '');
      try { await navigator.share({ title: T('Hotel prices for our dates'), text: t, url: u }); if (mine) count('list_send'); return; }
      catch (x) { if (x && x.name === 'AbortError') return; /* no share menu here: copy instead */ }
    }
    if (await copy(u, T('Link copied. It opens this list, and one press checks it.')) && mine) count('list_send');
  }

  // ---- presses ----
  // A date field as the visitor leaves it: the year 27 is 2027; one half typed is no date, never the one it had before.
  function settleField(el) {
    var f = el.getAttribute && el.getAttribute('data-f'), r = f && f !== 'h' && byEl(el);
    if (!r) return;
    if (/^00\d\d-/.test(el.value)) { el.value = '20' + el.value.slice(2); el.dispatchEvent(new Event('input', { bubbles: true })); }
    else if (el.validity.badInput || (el.value && el.value < '2000')) { r[f] = ''; r.s = ''; r.a = null; save(); sums(); side(); goWords(); }
  }
  $('tl-rows').addEventListener('focusout', function (e) { settleField(e.target); });
  $('tl-rows').addEventListener('focusin', function (e) { var r = e.target.getAttribute && e.target.getAttribute('data-f') === 'i' && byEl(e.target); if (r) r.len = r.i && r.o ? nightsOf(r.i, r.o) : 0; });
  $('tl-rows').addEventListener('input', function (e) {
    var f = e.target.getAttribute && e.target.getAttribute('data-f'), r = f && byEl(e.target);
    if (!r) return;
    // A date half typed on a keyboard (year 0002, then 0020) is not a date yet.
    if (f !== 'h' && (e.target.validity.badInput || (e.target.value && e.target.value < '2000'))) return;
    var n = r.i && r.o ? nightsOf(r.i, r.o) : 0, priced1 = r.s === 'ok';
    r[f] = e.target.value; r.s = ''; r.msg = ''; r.a = null; r.was = null; S.guest = false; gone = ''; overList();
    if (f === 'o') r.out = true;   // a check-out the visitor chose stays, unless the check-in passes it
    if (f === 'i' && r.i) { var out = $('tl-' + r.id + '-o'); if (!r.o || r.o <= r.i || (n > 0 && !r.out)) { r.o = addDays(r.i, (!r.out && n > 0 && n) || (r.len > 0 && r.len) || 2); out.value = r.o; } out.min = addDays(r.i, 1); }
    save(); sums(); side(); goWords();
    if (priced1) S.rows.forEach(function (x) { if (x !== r && x.s === 'ok') draw(x); });   // "lowest of the 3 for these dates" may be another now
  });
  // The middle mouse button opens a site too, and sends no click (2026-12-29: it was never counted).
  ['tl-rows', 'tl-side'].forEach(function (id) { $(id).addEventListener('auxclick', function (e) { if (e.button === 1 && e.target.closest('[data-go]') && human(e)) count('list_go'); }); });
  $('tl-side').addEventListener('click', function (e) {
    if (e.target.closest('[data-go]')) { if (human(e)) count('list_go'); return; }
    var r = e.target.closest('[data-act="see"]') && byEl(e.target), el = r && $('tl-row-' + r.id), lid = document.querySelector('nav');
    if (el) { window.scrollBy(0, el.getBoundingClientRect().top - (lid ? lid.getBoundingClientRect().bottom : 0) - 8); el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
  });
  $('tl-rows').addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]');
    if (g) { if (human(e)) count('list_go'); return; }
    var b = e.target.closest('[data-act]'), r = b && byEl(b);
    if (!r) return;
    var act = b.getAttribute('data-act');
    if (act === 'edit' && !running) { r.edit = true; r.out = true; drawAll(); focusRow(r); }
    else if (act === 'del' && !running) {
      var at = S.rows.indexOf(r); S.guest = false; gone = '';
      S.rows = S.rows.filter(function (x) { return x !== r; }); if (!S.rows.length) { start(); empty(); } save(); drawAll();
      var next = $('tl-rows').children[Math.min(at, S.rows.length - 1)], f1 = fresh ? $('tl-text') : next && next.querySelector('input, button'); if (f1) f1.focus();
    }
    else if (act === 'again' && !running) run([r]);
    else if (act === 'sugg' && !running) { r.h = String(r.sugg[Number(b.getAttribute('data-i'))] || r.h).slice(0, 120); gone = ''; save(); run([r]); }
  });
  $('tl-same').addEventListener('click', function () { var l = S.rows[S.rows.length - 1] || {}, r = add('', l.i, l.o); if (r) { drawAll(); focusRow(r); } });
  $('tl-next').addEventListener('click', function () { var l = S.rows[S.rows.length - 1] || {}, r = add('', l.o || '', l.o ? addDays(l.o, 2) : ''); if (r) { drawAll(); focusRow(r); } });
  var boxDates = false;   // the dates beside the box were set by the visitor, not filled in by this page
  ['tl-pin', 'tl-pout'].forEach(function (id) { $(id).addEventListener('input', function () { boxDates = true; }); });
  $('tl-paste').addEventListener('click', function () {
    var b = $('tl-box'), l = S.rows[S.rows.length - 1] || {}; b.hidden = !b.hidden; this.setAttribute('aria-expanded', String(!b.hidden));
    if (!b.hidden) { if (!$('tl-pin').value) $('tl-pin').value = l.i || ''; if (!$('tl-pout').value) $('tl-pout').value = l.o || ''; $('tl-text').focus(); }
  });
  // ---- the empty page (X273, 2026-12-28) ----
  // Who came with a list checked it, who came to one empty line left. An empty page now shows a finished answer, and its box is the first
  // step itself: names typed or pasted, one pair of dates, the button. The text is cleaned in the box, where the visitor sees what we read.
  var fresh = false, began = false, kept = null, before = '', text0 = '', chose = false, len0 = 2, adultsWas = 0, ownAdults = false;
  function shownNames() { return $('tl-use').getAttribute('data-hotels').split('|'); }
  function shownOnly() { var N = shownNames(), R = S.rows.filter(function (r) { return r.h.trim(); }); return R.length > 0 && R.every(function (r) { return N.indexOf(r.h) >= 0; }); }
  function face(on) {
    var top = form.querySelector('.tl-top');
    fresh = on; kept = null; adultsWas = 0; before = ''; text0 = ''; chose = false; len0 = 2; boxDates = false;
    document.documentElement.classList.toggle('tl-has', !on);
    form.insertBefore(top, on ? $('tl-show').nextSibling : form.firstChild);
    $('tl-box').classList.remove('tl-new'); $('tl-box').hidden = !on; $('tl-paste').setAttribute('aria-expanded', 'false');
    pairShown(true); $('tl-text').value = ''; $('tl-text').rows = on ? 3 : 5; tall(); tell('');
    $('tl-pin').value = on ? S.rows[0].i : ''; $('tl-pout').value = on ? S.rows[0].o : '';
    $('tl-pin').min = $('tl-pout').min = on ? ymd(today) : '';
  }
  function empty() { if (!S.team && !S.old) face(true); }
  function tell(text, good, back) {
    var m = $('tl-putmsg'); m.className = good ? 'tl-sub' : 'tl-bad'; m.textContent = text;
    if (back) { var b = document.createElement('button'); b.type = 'button'; b.className = 'tl-plain'; b.textContent = T('Put my text back'); b.addEventListener('click', putBack); m.appendChild(document.createTextNode(' ')); m.appendChild(b); }
  }
  function tall() { var t = $('tl-text'); t.style.height = ''; if (fresh && t.value && t.scrollHeight > t.clientHeight) t.style.height = Math.min(t.scrollHeight + 2, 280) + 'px'; }   // what we read stands in sight, up to about ten lines
  function putBack() { if (adultsWas) setParty(adultsWas); adultsWas = 0; $('tl-text').value = before; tall(); pairShown(true); text0 = before; kept = null; before = ''; tell(''); $('tl-text').focus(); }
  var fits = function (r) { return ready(r) && between(r.i, r.o) <= 30; };
  function readBox() {
    var v = $('tl-text').value, i = $('tl-pin').value, o = $('tl-pout').value;
    var L;
    if (kept && kept.text === v) { L = kept.L.map(function (x) { return { h: x.h, i: x.on ? i : x.i, o: x.on ? o : x.o }; }); L.gone = kept.gone || ''; L.took = kept.took; L.who = kept.who; return L; }
    L = readList(v, i, o, false);   // the text's own dates first; a line without any then takes the pair beside the box
    L.forEach(function (x) { if (!x.i && !x.o && !x.odd) { x.i = i; x.o = o; x.box = true; } });
    L.took = takers(L); L.who = people(L.plain || v);
    return L;
  }
  // A line's own dates as people write them, and as this page reads them back: May 3-6, 2027 | May 30 - Jun 2, 2027.
  var MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function nights(i, o) {
    if (L10N) return nightsIn(i, o);
    var a = i.split('-').map(Number), b = o.split('-').map(Number), d = function (x) { return MON3[x[1] - 1] + ' ' + x[2]; };
    return d(a) + (a[0] !== b[0] ? ', ' + a[0] : '') + (a[0] === b[0] && a[1] === b[1] ? '-' + b[2] : ' - ' + d(b)) + ', ' + b[0];
  }
  // The same in the visitor's language: du 3 au 6 mai 2027 | del 30 de mayo al 2 de junio de 2027. The reader reads these words back.
  function nightsIn(i, o) {
    var part = function (s) { var d = parseYmd(s); return { d: L10N.date(d, { day: 'numeric', month: 'long' }).split(/\s/)[0], m: L10N.date(d, { month: 'long' }), y: s.slice(0, 4) }; }, a = part(i), b = part(o), v = { from: a.d, month: a.m, year: a.y, to: b.d, month_b: b.m, year_b: b.y };
    return i.slice(0, 7) === o.slice(0, 7) ? T('{month} {from}-{to}, {year}', v) : a.y === b.y ? T('{month} {from} - {month_b} {to}, {year}', v) : T('{month} {from}, {year} - {month_b} {to}, {year_b}', v);
  }
  // Links in the text: what they could not give, or hold and this page does not check. And their adults, when the text says no number and the visitor chose none.
  var NOHOTEL = T('We found no hotel in that text. One hotel on each line, please.');
  function linkText(L, part) { var x = L.links ? linkSaid(L, { adults: S.adults, day: function (d) { return L10N ? L10N.date(parseYmd(d), { day: 'numeric', month: 'long', year: 'numeric' }) : MON3[+d.slice(5, 7) - 1] + ' ' + +d.slice(8) + ', ' + d.slice(0, 4); } }, part) : ''; return x && ' ' + x; }
  function goneText(L) { return L.gone !== undefined ? L.gone : [leftSaid(L), linkText(L, 'gone').trim()].filter(Boolean).join(' '); }
  function partyOf(L) { var n = (L.who || people(L.plain || '')).adults; if (!n && L.links && !ownAdults) n = linkAdults(L); return n > 6 ? 0 : n; }
  // One sentence for hotels that take the page's dates, one for who travels and is not checked (2026-12-29). The links' own sentence says the second already.
  function alsoSaid(L) { var w = L.who ? whoSaid(L.who, S.adults) || whoSaid({ open: true }, S.adults) : '', x = w && L.links ? linkText(L) : ''; return [tookSaid(L.took), x.indexOf(w.slice(0, -1)) >= 0 ? '' : w].filter(Boolean).join(' '); }
  function noHotels(L) { return linkText(L).trim() || NOHOTEL; }
  // The pair of dates stands there for lines without their own; when every line has its own there is nothing for it to say.
  function pairShown(on) { $('tl-pin').parentNode.parentNode.hidden = !on; }
  function allDated(v) { return v.split('\n').every(function (x) { var r1 = x.trim() && readLine(x); return !r1 || (r1.i && r1.o); }); }
  function setParty(n) { S.adults = n; $('tl-adults').value = String(n); }
  // Writes what was read back into the box, one hotel on a line. True: the box now shows something else than before, so the visitor looks first.
  function clean1(L) {
    var t = $('tl-text'), was = t.value, i = $('tl-pin').value, o = $('tl-pout').value, dated = L.some(function (x) { return x.i !== i || x.o !== o || x.by; });
    var flat = function (x) { return x.split('\n').map(function (y) { return y.trim(); }).filter(Boolean).join('\n'); };
    if (dated && sameNights(L)) { i = L[0].i; o = L[0].o; $('tl-pin').value = i; $('tl-pout').value = o; chose = true; len0 = nightsOf(i, o); }
    var text = L.map(function (x) { return x.h + (x.i === i && x.o === o ? '' : ', ' + nights(x.i, x.o)); }).join('\n');
    pairShown(L.some(function (x) { return x.i === i && x.o === o; }));
    kept = { text: text, L: L.map(function (x) { return { h: x.h, i: x.i, o: x.o, on: x.i === i && x.o === o }; }), gone: goneText(L), took: L.took, who: L.who };
    if (flat(was) === text) { t.value = text0 = text; if (!tookSaid(L.took)) return false; before = ''; tell(tookSaid(L.took) + ' ' + T('Look them over, then press the button.'), true); return true; }
    before = was; t.value = text0 = text; tall();
    var n = partyOf(L), all4 = n && n !== S.adults; if (all4) { adultsWas = S.adults; setParty(n); }
    var more = (L.left || []).length > 0 || (L.answer && L.links && L.links.mute.length > 0), D = L.filter(function (x) { return x.text || x.by; }), own = D.length && D.every(function (x) { return x.by === 'link'; });
    var said = [L.length === 1 ? T('1 hotel found') : T('{n} hotels found', { n: L.length }), !dated || tookSaid(L.took) ? '' : !own ? T('with the dates in your text') : D.length > 1 ? T('with the dates in your links') : T('with the dates in your link'), !all4 ? '' : n === 1 ? T('for 1 adult') : T('for {n} adults', { n: n })].filter(Boolean).join(', ');
    tell(said + '. ' + (alsoSaid(L) && alsoSaid(L) + ' ') + (more && !leftSaid(L) ? T('The rest is left out.') + ' ' : '') + (!dated ? T('Choose your dates, then press the button.') : L.length === 1 ? T('Look it over, then press the button.') : T('Look them over, then press the button.')) + (leftSaid(L) && ' ' + leftSaid(L)) + linkText(L), true, true);
    return true;
  }
  // The button on the empty page. True: the list is made and can be checked.
  function fromBox() {
    ['tl-pin', 'tl-pout'].forEach(settlePair);
    var t = $('tl-text'), i = $('tl-pin').value, o = $('tl-pout').value, stop = function (text, el) { tell(text); el.focus(); return false; };
    if (!t.value.trim()) return stop(T('Type or paste at least one hotel first.'), t);
    var L = readBox();
    if (!L.length) return stop(noHotels(L), t);
    if (L.some(function (x) { return x.i === i && x.o === o; })) {
      if (!i || !o) return stop(T('Add both dates.'), i ? $('tl-pout') : $('tl-pin'));
      if (i < ymd(new Date())) return stop(T('This check-in has passed. Pick new dates.'), $('tl-pin'));
      if (o <= i) return stop(T('Check-out must be after check-in.'), $('tl-pout'));
    }
    var all = L.every(fits);
    if (all && !(kept && kept.text === t.value) && clean1(L)) return false;
    putBox(L);
    return all && $('tl-box').hidden;   // a line that needs something, or more than 30 hotels: the visitor looks first
  }
  function settlePair(id) {
    var el = $(id);
    if (/^00\d\d-/.test(el.value)) { el.value = '20' + el.value.slice(2); el.dispatchEvent(new Event('input', { bubbles: true })); }
    else if (el.value && el.value < '2000') el.value = '';
  }
  $('tl-text').addEventListener('input', function () {
    if (!fresh) return;
    var v = this.value, a = 0, z = 0, w = Math.min(v.length, text0.length), L;
    if (v === text0) return;   // one paste can send several of these: nothing changed, so what was said about it stays
    while (a < w && v.charAt(a) === text0.charAt(a)) a++;
    while (z < w - a && v.charAt(v.length - 1 - z) === text0.charAt(text0.length - 1 - z)) z++;
    text0 = v;   // what came in at once: a word is typed, more is pasted
    if (kept && this.value !== kept.text) kept = null;
    if ($('tl-pin').parentNode.parentNode.hidden && !allDated(this.value)) pairShown(true);
    if (v.length - a - z <= 25) { if ($('tl-putmsg').textContent && !before) tell(''); return; }
    L = readBox();   // pasted, not typed
    if (!L.length) tell(noHotels(L));
    else if (L.every(fits)) { if (!clean1(L)) tell(''); }
    else tell((L.length === 1 ? T('1 hotel found. Press the button and look over the dates.') : T('{n} hotels found. Press the button and look over the dates.', { n: L.length })) + (alsoSaid(L) && ' ' + alsoSaid(L)) + (leftSaid(L) && ' ' + leftSaid(L)) + linkText(L), true);
  });
  $('tl-pin').addEventListener('focusin', function () { var i = this.value, o = $('tl-pout').value; if (i && o > i) len0 = nightsOf(i, o); });
  ['tl-pin', 'tl-pout'].forEach(function (id) {
    $(id).addEventListener('focusout', function () { if (fresh) settlePair(id); });
    $(id).addEventListener('input', function () {
      var out = $('tl-pout'), v = this.value;
      if (!fresh || !v || v < '2000') return;
      if (id === 'tl-pout') { chose = true; return; }
      if (!chose || !out.value || out.value <= v) out.value = addDays(v, len0);
      out.min = addDays(v, 1);
    });
  });
  $('tl-use').addEventListener('click', function () {
    var N = shownNames(), i = this.getAttribute('data-in'), t = $('tl-text'), was = t.value;
    if (i >= ymd(new Date())) { $('tl-pin').value = i; $('tl-pout').value = this.getAttribute('data-out'); chose = true; }
    t.value = N.join('\n'); tall(); pairShown(true); text0 = t.value; before = was.trim() && was !== t.value ? was : '';
    kept = { text: t.value, L: N.map(function (h) { return { h: h, on: true }; }) };
    tell(T('Nothing is checked yet. Press the button for today\u2019s prices, or type your own hotels over these.'), true, before);
    $('tl-go').scrollIntoView({ block: 'nearest', behavior: 'instant' }); $('tl-go').focus({ preventScroll: true });
  });
  $('tl-each').addEventListener('click', function () {
    var L = $('tl-text').value.trim() ? readBox() : [], i = $('tl-pin').value, o = $('tl-pout').value;
    if (L.length) { putBox(L); return; }
    S.rows = [row('', i, o)]; face(false); drawAll(); focusRow(S.rows[0]);
  });
  // Takes the text in the box into the list. Nothing is checked yet: the visitor sees each line as it was read first.
  function putBox(read1) {
    var text1 = $('tl-text').value, L = read1 || readList(text1, $('tl-pin').value, $('tl-pout').value, boxDates), had = {}, over = [], put = 0, looked = !!kept;
    if (!L.length) { tell(noHotels(L)); return false; }
    if (!read1) { L.took = takers(L); L.who = people(L.plain || text1); }
    if (fresh) face(false);
    S.rows = S.rows.filter(function (r) { return r.h.trim(); });
    S.rows.forEach(function (r) { had[same(r)] = 1; });
    var n = !S.rows.length && !looked ? partyOf(L) : 0, all4 = n && n !== S.adults; if (all4) setParty(n);
    L.forEach(function (x) {
      if (had[same(x)]) return;
      if (S.rows.length >= MAX) { over.push([x.h, x.i, x.o].filter(Boolean).join(', ')); return; }
      had[same(x)] = 1; var r = add(x.h, x.i, x.o); put++; r.out = true;
      if (x.half) r.msg = T('Add the check-out: the link has only a check-in.');
      else if (!(x.i && x.o)) r.msg = x.odd ? T('Add both dates: we could not read them in your text.') : T('Add both dates: we found none in your text.');
      else if (long(r)) { r.edit = true; r.msg = T('That is {n} nights. Are these the right dates?', { n: between(r.i, r.o) }); }
    });
    S.guest = false;
    // What did not fit stays in the box, so nothing is lost without a word.
    tell(!over.length ? '' : over.length === 1 ? T('A list holds {max} hotels. This one did not fit.', { max: MAX }) : T('A list holds {max} hotels. These {n} did not fit.', { max: MAX, n: over.length }));
    $('tl-text').value = over.join('\n'); $('tl-box').hidden = !over.length; $('tl-paste').setAttribute('aria-expanded', String(!!over.length));
    var short = function (x) { x = x.replace(/\*\*|__|`/g, '').replace(/^[\s#>*-]+|[\s.:!,;]+$/g, ''); x = esc(x.length > 42 ? x.slice(0, 40).trim() + '\u2026' : x); return L10N ? L10N.quote(x) : '\u201c' + x + '\u201d'; };
    note = put ? [put === 1 ? T('1 hotel added') : T('{n} hotels added', { n: put }), !all4 ? '' : n === 1 ? T('for 1 adult') : T('for {n} adults', { n: n })].filter(Boolean).join(', ') + '. ' + (S.team ? T('Look over the names and dates, then send the list to the families.') : T('Look over the names and dates, then press the button.')) : T('These hotels are already in your list.');
    var left = (L.left || []).filter(function (x) { return !(L.lost || []).some(function (h) { return has(x, h); }); });   // those stand by name over the list
    if (L.answer && left.length > 3) note += ' ' + T('The rest of the text is left out.');
    else if (left.length) note += ' ' + (left.length > 3 ? T('Left out as no hotel: {lines} and {n} more lines.', { lines: left.slice(0, 3).map(short).join(', '), n: left.length - 3 }) : T('Left out as no hotel: {lines}.', { lines: left.map(short).join(', ') }));
    gone = goneText(L); note += (alsoSaid(L) && ' ' + esc(alsoSaid(L))) + esc(linkText(L, 'rest'));
    save(); drawAll(); say(put === 1 ? T('1 hotel added.') : T('{n} hotels added.', { n: put }));
    var bad = S.rows.filter(function (r) { return r.edit; })[0]; if (bad) focusRow(bad); else $('tl-go').focus();
    return true;
  }
  $('tl-put').addEventListener('click', function () { putBox(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (running) return;
    $('tl-rows').querySelectorAll('input[type="date"]').forEach(settleField);
    if (fresh && !fromBox()) return;
    if (!$('tl-box').hidden && $('tl-text').value.trim()) { putBox(); return; }
    S.rows = S.rows.filter(function (r, k) { return r.h.trim() || (k === 0 && S.rows.length === 1); });
    var bad = null;
    S.rows.forEach(function (r) {
      r.msg = !r.h.trim() ? T('Type a hotel name first.') : !r.i || !r.o ? T('Add both dates for this hotel.') : r.i < ymd(new Date()) ? T('This check-in has passed. Pick new dates.') : r.o <= r.i ? T('Check-out must be after check-in.')
        : long(r) ? T('That is {n} nights. Change the dates, or press the button again if they are right.', { n: between(r.i, r.o) }) : '';
      if (r.msg) { r.edit = true; bad = bad || r; }
    });
    var can = S.rows.filter(function (r) { return ready(r) && !long(r); });
    can.forEach(function (r) { r.edit = false; });
    S.rows.forEach(function (r) { if (long(r)) r.sure = r.i + r.o; });
    if (!can.length) { drawAll(); if (bad) { focusRow(bad); say(bad.msg); } return; }
    var D = can.filter(due), W = D.length ? D : can;
    if (human(e)) {
      count('list_run'); if (W.length >= 3) count('list_run_many');
      if (began && !shownOnly()) { count('list_run_fresh'); if (L10N) count('list_run_' + L10N.lang); }   // the page was opened empty, and the hotels are the visitor's own
      if (W.some(function (r) { var l = S.seen[keyOf(r)]; return l && Date.now() - l.t > 6 * 36e5; })) count('list_again');
    }
    save(); run(W);
  });
  $('tl-stop').addEventListener('click', function () { stopNow = true; this.hidden = true; });
  $('tl-adults').addEventListener('change', function () { ownAdults = true; S.adults = Math.min(6, Math.max(1, parseInt(this.value, 10) || 2)); S.rows.forEach(function (r) { r.s = ''; r.a = null; r.was = null; }); save(); drawAll(); });
  $('tl-cur').addEventListener('change', function () { S.cur = this.value; S.rows.forEach(function (r) { r.s = ''; r.a = null; r.was = null; }); save(); drawAll(); });
  $('tl-copy').addEventListener('click', function () { copy(listText(), T('Copied, with the prices and the day they were checked.')); });
  // The confirmation goes into spam or junk at these four (the checker page holds the same table and says why; engine/trip-list-e2e.mjs compares them).
  var MAILS = [[/@(outlook|hotmail|live|msn)\.[a-z.]+$/i, 'Outlook', 'Junk Email', 'https://outlook.live.com/mail/0/junkemail'], [/@(yahoo\.(?!co\.jp$)[a-z.]+|ymail\.com|rocketmail\.com)$/i, 'Yahoo Mail', 'Spam', 'https://mail.yahoo.com/d/folders/6'], [/@(aol\.[a-z.]+|aim\.com)$/i, 'AOL Mail', 'Spam', 'https://mail.aol.com/d/folders/6'], [/@(icloud|me|mac)\.com$/i, 'iCloud Mail', 'Junk', 'https://www.icloud.com/mail/']];
  function junkStep(email) {
    var m = MAILS.filter(function (x) { return x[0].test(email); })[0]; if (!m) return ' ' + T('If it is not in your inbox in a few minutes, look in your spam or junk folder and mark it as not spam.');
    count('web_junk_shown');
    var v = { mail: m[1], folder: m[2] === 'Spam' ? T('Spam') : m[2] === 'Junk' ? T('Junk') : T('Junk Email') };
    return '<span id="tl-junk" class="tl-junk">' + (m[2] === 'Spam' ? T('<strong>One more step:</strong> in our own tests, {mail} put this email into its {folder} folder. Look there now and mark it as not spam, so the price alert reaches you too.', v)
      : T('<strong>One more step:</strong> in our own tests, {mail} put this email into its {folder} folder. Look there now and mark it as not junk, so the price alert reaches you too.', v)) + ' <a id="tl-junkgo" class="ub-desk-only" href="' + m[3] + '" target="_blank" rel="noopener noreferrer">' + T('Open {mail}', v) + '</a></span>';
  }
  $('tl-watchsaid').addEventListener('click', function (e) { if (e.target.id === 'tl-junkgo') count('web_junk_open'); });
  $('tl-watch').addEventListener('submit', async function (e) {
    e.preventDefault();
    var mine = human(e), field = $('tl-email'), btn = $('tl-watchgo'), said = $('tl-watchsaid'), email = field.value.trim(), R = watchable(), a = null, ok = false;
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { field.setAttribute('aria-invalid', 'true'); said.textContent = T('Enter a valid email.'); field.focus(); return; }
    field.removeAttribute('aria-invalid'); btn.disabled = true; said.textContent = T('Setting up your watch\u2026');
    var body = { email: email, adults: S.adults, currency: S.cur, gl: (R[0].as && R[0].as.g) || gl, stays: R.map(function (r) { var s = { hotel: r.h, checkIn: r.i, checkOut: r.o }; if (r.s === 'none' && r.none) s.none = 1; return s; }) };
    if (S.card) body.ext = 1;   // the extension sent this list here: its emails earn nothing
    try { var r = await fetch(API + '/watch-list', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); a = await r.json(); ok = r.ok && a && !a.error; } catch (x) { ok = false; }
    btn.disabled = false;
    if (!ok) { said.textContent = !L10N && a && typeof a.error === 'string' && /\.$/.test(a.error) ? a.error : T('Could not set the watch. Try again.'); return; }   // the server's own words are English
    watchSet = listKey(R); if (mine && a.added) count('list_watch_set');
    $('tl-watchrow').hidden = true;
    said.innerHTML = '<strong>' + (a.already ? T('You already watch these hotels.') : a.added ? T('Watching {n} hotels.', { n: a.n }) : T('Your list is full.')) + '</strong> ' + (a.left ? T('{n} did not fit: one address can watch 30 hotels.', { n: a.left }) + ' ' : '') +
      (a.already ? '' : (unpriced(R) ? T('We write to {email} when one of them gets cheaper or gets its first price, at most once a day.', { email: esc(email) }) : T('We write to {email} when one of them gets cheaper, at most once a day.', { email: esc(email) })) + ' ') +
      (a.confirmationSent ? T('A confirmation is on its way from alerts@underbook.co.') + junkStep(email) : T('Your confirmation came from alerts@underbook.co: every email from there has a link that stops the watch.'));
    said.setAttribute('tabindex', '-1'); try { said.focus({ preventScroll: true }); } catch (x) { /* the words stand there */ }
  });
  if (canSend) $('tl-link').textContent = T('Send this list');
  $('tl-link').addEventListener('click', send);
  $('tl-clear').addEventListener('click', function () { if (running) return; S.rows = []; S.seen = {}; S.old = null; S.guest = false; S.card = false; S.team = false; note = gone = ''; start(); empty(); try { localStorage.removeItem(KEY); } catch (x) { /* nothing kept */ } $('tl-copied').textContent = ''; drawAll(); });
  $('tl-oldshow').addEventListener('click', function () { if (running || !S.old) return; var was = S.rows.filter(function (r) { return r.h; }).map(function (r) { return [r.h, r.i, r.o]; }); S.rows = S.old.map(function (x) { return row(x[0], x[1], x[2]); }); S.old = was.length && !S.guest ? was : null; S.guest = false; note = gone = ''; save(); drawAll(); });
  function start() { var d = new Date(); d.setDate(d.getDate() + 21); var i = ymd(d); S.rows = [row('', i, addDays(i, 2))]; }

  // ---- open ----
  list.forEach(function (c) { var o = document.createElement('option'); o.value = c; o.textContent = c; $('tl-cur').appendChild(o); });
  load();
  // The extension's "Compare your 4 hotels for these dates" (X192) puts its list behind the #, which a browser never sends with
  // the request, and each hotel's town (loc) beside it.
  var q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1));
  if (!q.has('stay') && h.has('stay')) q = h;
  var ext = q === h && q.get('src') === 'ext', locs = ext ? q.getAll('loc') : [], mkt = /^[a-z]{2}$/.test(q.get('gl') || '') ? q.get('gl') : '';
  var sent = q.getAll('stay').slice(0, 200).map(function (x, k) {
    var r = readLine(x), l = String(locs[k] || '').slice(0, 60).trim(), town = l.split(',')[0].trim();
    if (ext && r.h) {
      r.as = { h: r.h, l: l, g: mkt };
      if (town && r.h.toLowerCase().indexOf(town.toLowerCase()) < 0) r.h = (r.h + ', ' + town).slice(0, 120);
      r.as.d = r.h;
    }
    return r;
  }).filter(function (r) { return r.h; }), given = sent.slice(0, MAX);
  // team=1: the link was made for a team, or the tournament page sent a team manager here to make one.
  if (given.length || q.get('team') === '1') S.team = q.get('team') === '1';
  if (sent.length > MAX) note = T('This link has {n} hotels and a list holds {max}, so the last {over} are not here.', { n: sent.length, max: MAX, over: sent.length - MAX });
  if (given.length) {
    if (ext || q.get('via') === 'ext') S.card = true;
    byMail = q.get('src') === 'mail';
    var mine = S.rows.map(same), theirs = given.map(function (r) { return same(r); });
    // Every stay of the link is in the visitor's own list already (a reload after adding more): that list stays.
    if (!theirs.every(function (k) { return mine.indexOf(k) >= 0; })) {
      if (mine.length && !S.guest && mine.some(function (k) { return theirs.indexOf(k) < 0; })) S.old = S.rows.map(function (r) { return [r.h, r.i, r.o]; });
      S.rows = given.map(function (r) { var x = row(r.h, r.i, r.o); x.out = !!r.o; if (x.edit) x.msg = r.odd ? T('Add both dates: we could not read them in the link.') : T('Add both dates: we found none in the link.'); return x; }); S.guest = true;
    }
    if (ext) given.forEach(function (g) { S.rows.forEach(function (r) { if (same(r) === same(g)) r.as = g.as; }); });
    if (/^[1-6]$/.test(q.get('adults') || '')) S.adults = Number(q.get('adults'));
    if (list.indexOf(q.get('cur')) >= 0) S.cur = q.get('cur');
    met = !ext && q.get('src') !== 'checker';
    count('list_link'); if (S.team) count('list_link_team');
    if (q.get('src') === 'checker') count('list_from_checker');
    if (q.get('src') === 'ext') count('list_from_ext');
    if (byMail) count('list_from_mail');
  }
  if (!given.length && q.get('team') === '1') count('list_team');
  if (!S.rows.length) { start(); empty(); }
  if (!fresh) face(false);
  began = fresh;
  count('list_view'); if (L10N) count('list_view_' + L10N.lang);   // list_view_fr, list_view_es: the page as the visitor met it
  drawAll();
  // #paste opens the box for a whole list at once (the tournament page's "Make the team's list").
  if (location.hash === '#paste' && fresh) $('tl-text').focus();
  if (location.hash === '#paste' && $('tl-box').hidden) { $('tl-paste').click(); $('tl-box').scrollIntoView({ block: 'center', behavior: 'instant' }); }
  window.UBTripList = { readLine: readLine, readList: readList };
})();
