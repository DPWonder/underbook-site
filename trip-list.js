// trip-list.js: the list on /compare-several-hotels-at-once. WRITTEN BY scripts/trip_list_page.py from landing/public/hotel-price-checker.html
// (the lifted part), scripts/paste_link_read.js (word for word) and scripts/trip_list_app.js: edit those, never this file.
// A French, Spanish or German page runs this once its words are in (UBI18N.ready, i18n.js); in English it runs at once, as before.
(window.UBI18N ? UBI18N.ready : function (f) { f(); })(function wholeList() {
  var form = document.getElementById('tl-form');
  if (!form || window.UBTripList) return;
  if (window.UBI18N && UBI18N.lang === 'de' && !window.UBListDe) {   // German lists: the same script with their reader, a file of its own; when it does not come, this one goes on
    window.UBListDe = 1; var de = document.createElement('script'); de.src = '/trip-list-de.js?v=c362a6d48c'; de.onerror = function () { wholeList(); }; document.head.appendChild(de); return;
  }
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
    var SITES = [['booking', 'Booking.com'], ['expedia', 'Expedia'], ['hotels', 'Hotels.com'], ['agoda', 'Agoda'], ['trip', 'Trip.com'], ['priceline', 'Priceline'], ['kayak', 'KAYAK'], ['momondo', 'momondo'], ['hotelscombined', 'HotelsCombined'],
      ['trivago', 'trivago'], ['tripadvisor', 'Tripadvisor'], ['orbitz', 'Orbitz'], ['travelocity', 'Travelocity'], ['cheaptickets', 'CheapTickets'], ['hotwire', 'Hotwire'], ['ebookers', 'ebookers'], ['wotif', 'Wotif'], ['google', 'Google'],
      ['marriott', 'Marriott'], ['hilton', 'Hilton'], ['hyatt', 'Hyatt'], ['airbnb', 'Airbnb'], ['vrbo', 'Vrbo'], ['super', 'Super.com'], ['vio', 'Vio.com'], ['ihg', 'IHG'], ['wyndhamhotels', 'Wyndham'], ['bestwestern', 'Best Western'], ['choicehotels', 'Choice Hotels']];
    var STATE = /-(alabama|alaska|arizona|arkansas|california|colorado|connecticut|delaware|florida|georgia|hawaii|idaho|illinois|indiana|iowa|kansas|kentucky|louisiana|maine|maryland|massachusetts|michigan|minnesota|mississippi|missouri|montana|nebraska|nevada|new-hampshire|new-jersey|new-mexico|new-york|north-carolina|north-dakota|ohio|oklahoma|oregon|pennsylvania|rhode-island|south-carolina|south-dakota|tennessee|texas|utah|vermont|virginia|washington|west-virginia|wisconsin|wyoming|ontario|quebec|british-columbia|alberta|manitoba|saskatchewan|nova-scotia|new-brunswick)$/;
    var EXPEDIAS = /^(?:expedia|orbitz|travelocity|cheaptickets|ebookers|wotif|hotwire|hotels|lastminute)$/;
    var LANDS = /-(?:united-states-of-america|united-states|usa|united-kingdom|england|scotland|wales|ireland|france|germany|spain|italy|portugal|greece|netherlands|belgium|austria|switzerland|croatia|turkey|turkiye|czech-republic|czechia|hungary|poland|denmark|sweden|norway|finland|iceland|canada|mexico|dominican-republic|puerto-rico|jamaica|bahamas|aruba|costa-rica|brazil|argentina|chile|peru|colombia|japan|south-korea|china|taiwan|hong-kong-sar|hong-kong|macau|thailand|vietnam|indonesia|malaysia|singapore|philippines|india|sri-lanka|maldives|united-arab-emirates|qatar|israel|egypt|morocco|south-africa|kenya|australia|new-zealand|fiji|etats-unis(?:-d-?amerique)?|royaume-uni|angleterre|ecosse|irlande|allemagne|espagne|italie|grece|pays-bas|belgique|autriche|suisse|croatie|turquie|republique-tcheque|tchequie|hongrie|pologne|danemark|suede|norvege|finlande|islande|mexique|republique-dominicaine|porto-rico|jamaique|bresil|argentine|perou|colombie|japon|coree-du-sud|chine|thailande|indonesie|malaisie|singapour|emirats-arabes-unis|egypte|maroc|tunisie|afrique-du-sud|australie|nouvelle-zelande|martinique|guadeloupe|espana|estados-unidos(?:-de-america)?|reino-unido|inglaterra|escocia|irlanda|francia|alemania|italia|grecia|paises-bajos|belgica|suiza|croacia|turquia|republica-checa|chequia|hungria|polonia|dinamarca|suecia|noruega|finlandia|islandia|republica-dominicana|brasil|corea-del-sur|tailandia|malasia|singapur|emiratos-arabes-unidos|egipto|marruecos|tunez|sudafrica|nueva-zelanda)$/;   // the second and third line: fr.hotels.com, es.hotels.com
    var LOWER = /^(?:a|an|and|at|by|e|de|del|della|der|des|di|du|do|da|dos|das|el|en|et|for|in|la|las|le|les|los|of|on|the|to|und|y)$/, UPPER = /^(?:jw|mgm|ihg|nh|nyc|ny|la|dc|usa|uk|rsa|ac|w|ii|iii|iv|vi|vii|citizenm|yotel|sls|nyx|h10|cbd|nw|ne|sw|se)$/;
    var FULL = { citizenm: 'citizenM', yotel: 'YOTEL' };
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
    var ENDS = '(?:com|net|org|info|biz|travel|hotels?|eu|co|de|fr|es|it|pt|nl|be|ch|at|uk|ie|us|ca|au|nz|jp|kr|in|sg|hk|th|br|mx|se|no|dk|fi|pl|cz|gr|tr|ae)';
    var LINK = /https?:\/\/[^\s<>"\u201c\u201d]+/i, HOST = '(?:[a-z0-9-]+\\.)+' + ENDS + '\\/', BARE = new RegExp('(?:^|[^\\w\\/@.=%-])(' + HOST + '[^\\s<>"]+)', 'i');
    var NAMED = new RegExp('(?:^|[^\\w\\/@.=%-])(?:www\\.[a-z0-9.-]+\\/|' + HOST + ')[^\\s]', 'i');
    readLink.has = function (t) { return /https?:\/\/[^\s\/]+\/\S/i.test(t) || NAMED.test(t); };
    readLink.begun = function (t) { return /https?:\/\//i.test(t) || NAMED.test(t); };
    var START = new RegExp('(^|[^=\\/%])(?=https?:\\/\\/)|(^|[\\s,;|()<>\\[\\]"\u201c\u201d\u2022\u00b7*]|(?:^|\\s)\\d\\d?[.)])(?=(?:www\\.[a-z0-9.-]+\\/|(?:[a-z0-9-]+\\.)*(?:' + SITES.map(function (s) { return s[0]; }).join('|') + ')\\.[a-z]{2,6}(?:\\.[a-z]{2})?\\/)[^\\s])', 'gi');
    function links(t) { return t.replace(START, '$1$2\u0001').split('\u0001').slice(1).map(function (x) { var m = (/^https?:/i.test(x) ? LINK : BARE).exec(whole(x)); return m ? (m[1] || m[0]).replace(/[)\].,;|*\u2022\u00b7]+$/, '') : ''; }).filter(Boolean); }
    function bare(s) { return plainly(s).split(',')[0].replace(/\b(?:hotel|hotels|the|and|by)\b/g, ' ').replace(/[^a-z0-9\u0370-\uffff]+/g, ' ').trim(); }
    function readLink(text) {
      var t = String(text || '').replace(/[\u200b-\u200f\u2060\ufeff\u0001]/g, '').trim(), A, r, seen = {}, L, f;
      t = unwrap(t); A = links(t);
      if (A.length < 2) { r = readOneLink(whole(t)); r.more = []; r.mute = 0; return r; }
      L = A.map(readOneLink); f = L[0]; r = L.filter(function (x) { return x.hotel; })[0] || f;
      if (r === f && !r.hotel) r = readOneLink(t.slice(0, t.indexOf(A[0].slice(0, 12))) + A[0]);   // the words before a share link may name it
      if (r !== f && !f.hotel) {
        if (!r.in && !r.start) { r.in = f.in; r.out = f.out; r.start = f.start; }
        if (!r.people) { r.adults = f.adults; r.people = f.people; r.rooms = f.rooms; r.kids = f.kids; }
      }
      seen[bare(r.hotel)] = 1;
      r.more = L.filter(function (x) { if (!x.hotel) return false; var k = bare(x.hotel); return seen[k] ? false : (seen[k] = 1); });
      r.mute = r.hotel ? L.filter(function (x) { return !x.hotel && /^(?:short|noname|home)$/.test(x.why) && SITES.some(function (s) { return s[1] === x.site; }); }).length : 0;
      return r;
    }
    function carry(s, A) { var W = plainly(s).split(/[^a-z0-9\u0370-\uffff]+/).filter(function (w) { return w.length > 2 && !/^(?:hotels?|the|and|inn|resort|suites?|downtown|airport|cent(?:er|re)|city|north|south|east|west|beach|midtown|near|old|town)$/.test(w); }), L = W.filter(function (w) { return A.indexOf(w) < 0; }); return L.length ? L : W; }   // a hotel named after its street keeps its name
    readLink.same = function (x, y, address) {
      var A = plainly(address || '').split(/[^a-z0-9\u0370-\uffff]+/), X = carry(x, A), Y = carry(y, A);
      if (!X.length || !Y.length || Y.indexOf(X[0]) >= 0 || X.indexOf(Y[0]) >= 0) return true;
      var run = function (s) { return plainly(s).replace(/[^a-z0-9\u0370-\uffff]+/g, ''); };   // many links write the name in one word: novotelkoelncity
      var inside = function (w, s) { return w.length > 3 && A.indexOf(w) < 0 && run(s).indexOf(w) >= 0; };
      return inside(X[0], y) || inside(Y[0], x);
    };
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
    readLink.also = function (r) { return (r.cut || r.more.some(function (x) { return x.cut; }) ? ' The link looks cut off, so check the nights and the people.' : '') + (r.mute ? ' ' + (r.mute === 1 ? 'One more link in your text names no hotel: type its' : r.mute + ' more links in your text name no hotel: type their') + ' name.' : ''); };
    function readOneLink(text) {
      var r = { site: '', hotel: '', in: '', out: '', start: '', adults: 0, people: 0, rooms: 0, kids: 0, why: '', cut: false, more: [] }, t = text;
      var m = LINK.exec(t) || BARE.exec(t);
      if (!m) { r.why = 'none'; return r; }
      var u, raw = (m[1] || m[0]).trim().replace(/[)\].,;!'\u2019]+$/, '').replace(/&amp;/g, '&');
      try { u = new URL(/^https?:/i.test(raw) ? raw : 'https://' + raw); } catch (e) { r.why = 'none'; return r; }
      r.cut = /[-%]$|[?&;][^=&;]+=$/.test(raw) || /[?&;][^=&;?#]*=[^#]*[&;][a-z_]{2,}$/i.test(raw) || /=20\d\d(?:-\d{0,2}|-\d\d-\d?)$/.test(raw);
      if (r.cut) raw = raw.replace(/=20\d\d(?:-\d{0,2}|-\d\d-\d?)$/, '=');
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
        var around = t.replace(m0(t), ' ').replace(/\s+/g, ' ').trim(), w = /(?:check out|found|look at|see|stay at|book)\s+(?:this (?:hotel|place|property)[:,]?\s+)?(.{3,90}?)\s+(?:on|at|with|via|through)\s+(?:booking|expedia|hotels\.com|agoda|trip\.com|priceline|kayak|trivago|hopper)/i.exec(around);
        if (w && /^(?:[\u201c"'(]?[A-Z0-9\u00c0-\u00de\u0370-\uffff]|citizenM|the [A-Z])/.test(w[1]) && !/\b(?:found|saw|booked|sent|shared|liked|likes|wants?|has|is|was|more|it|this|that)$/.test(w[1]) && !/^(?:this|a|an|the|my)\b(?!\s+[A-Z])/.test(w[1]) && !/^(?:[Ii]|[Ww]e|[Yy]ou|[Tt]hey|[Ss]?[Hh]e|[Ii]t|[Ww]hat|[Ww]hich|[Ww]here|[Ww]ho|[Hh]ow)(?:['\u2019]\w+)?(?:\s+[a-z]|$)/.test(w[1])) { r.hotel = w[1].replace(/^[\u201c"']|[\u201d"']$/g, '').trim(); r.why = ''; }
        if (!r.hotel) r.hotel = nameBeside(around);
        if (r.hotel) r.why = '';
      } else r.why = '';
      if (!r.hotel && !r.why) r.why = !get('hotelid', 'hotelids', 'propertyid', 'selected') && (/search|results|\/hotels?\/?$|city|region|destination/i.test(path) || /^\/(?:hotels|hoteles)\/[^\/]+-[cp]\d+\//i.test(path)) ? 'list' : 'noname';
      if (!r.hotel && /^(?:short|noname)$/.test(r.why)) {
        var c = t.replace(m0(t), ' ').replace(/\s+/g, ' ').trim().replace(/^[^:]*\b(?:found|booked|check|look|see|saw|shar\w+|like|this|here|hotel)\b[^:]*:\s*/i, '').replace(HELLO, '')
          .replace(/[\s,(|\u2013-]*(?:\b(?:on|at|via|from|sur|chez|en)\s+)?(?:booking\.com|expedia(?:\.(?:com|fr|es))?|hotels\.com|agoda(?:\.com)?|trip\.com|priceline(?:\.com)?|kayak(?:\.com)?|trivago|hopper)\)?[!.:]?\s*$/i, '').replace(/^[\s"'\u201c\u2018]+|[\s"'\u201d\u2019:,.!|\u2013-]+$/g, '');
        if (!OURS.test(c) && !SMALL.test(c) && /^[A-Z0-9\u00c0-\u00de]/.test(c) && /[A-Za-z\u00c0-\uffff]{3}/.test(c) && c.length < 90 && c.split(' ').length > 1 && c.split(' ').length < 11 && !/[?!:;]|https?/.test(c)
          && !/\b(?:at|on|is|was|for|with|and|or|to|of|from|found|saw|booked)$/.test(c) && !/^(?:also|then|or|and|maybe|another|compare|try|versus|vs|this|that|these|check|look|see|i|i.m|we|we.re|you|hi|hey|hello|my|our|your|what|which|who|how|is|are|can|could|do|does|book|booked|found|here|it|it.s|please|share|shared|sent|open|click|tap|the (?:link|hotel|property|place|one)|a|an)\b/i.test(c)) { r.hotel = c; r.why = ''; }
      }
      return r;
    }
    var OURS = /^[\u00a1\u00bf\s]*(?:j['\u2019]|qu['\u2019]|(?:voici|voil\u00e0|voila|bonjour|bonsoir|salut|coucou|bien s\u00fbr|avec plaisir|parfait|merci|ci-joint|c['\u2019]est|est-ce|cet|ce (?:lien|sera|n)|le (?:lien|m\u00eame|voici)|lien|regarde[zs]?|d\u00e9couvre[zs]?|on (?:a|est|part|sera|va|y|dort|h\u00e9site|pourrait)|quelle?|peux|peut|pouvez|h\u00f4tel (?:trouv\u00e9|vu|r\u00e9serv\u00e9|sur|pour)|hola|buenas|buenos|claro|perfecto|gracias|aqu\u00ed|este|esta|esto|es (?:el|este|un)|el (?:enlace|link|mismo)|enlace|mira|mirad|mire|descubre|hemos|encontr\u00e9|puedes|podr\u00edas|qu\u00e9|cu\u00e1l|cu\u00e1nto|por favor|vamos|somos|hotel (?:encontrado|visto|reservado|para|en)|dates? ?:|fechas? ?:|prix|precio|combien|(?:du|del|le|el|desde el|au|al)? ?\d\d?(?:er)? ?(?:au|al|-|\u2013|et|y|\/) ?\d|(?:(?:le|el) )?\d\d?(?:er)? (?:de )?(?:janv|f\u00e9vr|mars|avr|mai|juin|juil|ao\u00fbt|sept|oct|nov|d\u00e9c|enero|feb|marzo|abr|mayo|junio|julio|agosto|dic)[a-z\u00e9]*|\d\d? (?:nuits?|adultes?|personnes?|enfants?|chambres?|noches?|adultos?|personas?|ni\u00f1[oa]s?|habitaci\u00f3n|habitaciones))(?![\w\u00c0-\u024f-]))/i;
    var SMALL = /^(?:Je|Tu|Il|Elle|Nous|Vous|On|Un|Une|Mon|Ma|Mes|Notre|Nos|Votre|Vos|Pour|Que|Qui|Du|Avec|Dans|Et|Cette|Ces|Yo|He|Te|Os|Un|Una|Mi|Mis|Nuestr[oa]|Tus|Para|Con|Del|Y|Les|Los|Las|En|Week-end|Vacances|Vacaciones|S\u00e9jour) [a-z\u00e0-\u00ff]/;
    var HELLO = /^(?:[\u00a1\s]*(?:bonjour|bonsoir|salut|coucou|bien s\u00fbr|avec plaisir|parfait|hola|buenas(?: tardes| noches)?|buenos d\u00edas|claro|perfecto|por supuesto)(?: \u00e0 tous| a todos)?\s*[!,.:]+\s*)*(?:(?:voici|voil\u00e0|ci-joint|aqu\u00ed|este es|esta es|notre h\u00f4tel|nuestro hotel|l['\u2019]h\u00f4tel|el hotel|lien|enlace)[^:]{0,60}:\s*)?/i;
    var OTA = '(?:booking|expedia|hotels\\.com|hoteles\\.com|agoda|trip\\.com|priceline|kayak|trivago|abritel)';
    var SHARED = new RegExp('(?:^|[\\s\u00a1!:.,])(?:d\u00e9couvre[zs]?|regarde[zs]?|voici|voil\u00e0|trouv\u00e9|vu|s\u00e9journe[rz]?(?: au| \u00e0| chez)?|r\u00e9serve[rz]?|descubre|mira(?:d)?|echa un vistazo a|\u00e9chale un vistazo a|encontrado|encontr\u00e9|encontramos|visto|vimos|aqu\u00ed tienes|reserva(?:r)?|al\u00f3jate en)\\s+(?:(?:cet|ce|este)\\s+(?:h\u00f4tel|hotel|h\u00e9bergement|\u00e9tablissement|alojamiento)\\s*[:,]?\\s+)?(?:(?:l[\'\u2019]|le |el |la |au )(?=(?:h[o\u00f4]tel|[A-Z\u00c0-\u00de])))?(.{3,90}?)\\s+(?:sur|via|chez|en|a trav\u00e9s de)\\s+' + OTA, 'i');
    function nameBeside(around) {
      var w = SHARED.exec(around), x = w ? w[1].replace(/^[\u201c\u00ab"'\s]+|[\u201d\u00bb"'\s:,]+$/g, '').trim() : '';
      if (/^h[o\u00f4]tel [A-Z\u00c0-\u00de0-9]/.test(x)) x = 'H' + x.slice(1);
      return x && /^[A-Z0-9\u00c0-\u00de]/.test(x) && x.length > 3 && !OURS.test(x) && !SMALL.test(x) && !/[?!:;]|https?/.test(x) && !/^(?:h[o\u00f4]tel|hostal)$/i.test(x) && !/(?:^|\s)(?:trouv\u00e9|vu|que|qui|de|du|avec|pour|encontrado|visto|con|para|y|et)$/i.test(x) ? x : '';
    }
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
  var T = L10N ? L10N.t : function (s, v) { return String(s).replace(/\{([A-Za-z_]+)\}/g, function (m, k) { return v && k in v ? String(v[k]) : m; }); };
  var onDate = function (s) { return L10N ? L10N.date(parseYmd(s), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : dayFmt(s); };
  var pageOf = function (path) { return L10N && L10N.link(path) || path; };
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

  // ---- reading a line: hotel, town, check-in, check-out, in the ways people write dates ----
  var MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  var MON = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?(?![a-z])';
  var MONX = MON.replace('(jan', '(?:jan');  // the same words, no group of its own
  var NTH = '(?:st|nd|rd|th)?', DAY = '(\\d{1,2})' + NTH + '(?!\\d)', GAP = '(?:\\s+|[-\\/.]\\s*)', OF = '(?:of\\s+)?';
  var YEAR = '(?:(?:,?\\s+|[-\\/.])[\'\\u2019]?(20\\d\\d|2[6-9])(?!\\d|\\s*(?:nights?\\b|nts?\\b|:\\d|(?:st|nd|rd|th)\\b|' + MONX + ')))?';
  var WEEK = '(?:\\b(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:day)?\\.?,?\\s+)?';
  var TO = '\\s*(?:-|\\u2013|\\u2014|~|\\u301c|\\uff5e|\\u2192|\\b(?:to|until|till|through|thru)\\b)\\s*', NOTDAY = '(?!\\s*(?:nights?\\b|nts?\\b|' + MONX + '|[\\/.:]\\d))';
  var MARK = '\u0001';
  var DTO = '\\s*(?:-|\\u2013|\\u2014|~|\\u2192|\\b(?:to|until|till|through|bis|tot|t\\/m|do|al?|au|til)\\b)\\s*', DM = '(\\d{1,2})\\.\\s?(\\d{1,2})', DY = '\\.\\s?(20\\d\\d|\\d\\d)(?!\\d|\\.\\d)';
  var DATES = [
    [WEEK + '\\b' + MON + '\\s+' + DAY + TO + DAY + NOTDAY + YEAR, function (m) { return [[m[4], m[1], m[2]], [m[4], m[1], m[3]]]; }],
    [WEEK + '\\b' + DAY + TO + WEEK + DAY + '\\s+' + OF + MON + YEAR, function (m) { return [[m[4], m[3], m[1]], [m[4], m[3], m[2]]]; }],
    ['(20\\d\\d)([-\\/.])(\\d{1,2})\\2(\\d{1,2})(?!\\d)', function (m) { return [[m[1], m[3], m[4]]]; }, true],
    [DM + '\\.?' + DTO + DM + DY, function (m) { return [['', m[2], m[1]], [full(m[5]), m[4], m[3]]]; }, true],
    ['(\\d{1,2})(?:\\.' + DTO + '|[-\\u2013])' + DM + DY, function (m) { return +m[1] < +m[2] ? [[full(m[4]), m[3], m[1]], [full(m[4]), m[3], m[2]]] : null; }, true],
    [DM + '\\.' + DTO + DM + '\\.(?!\\s?\\d)', function (m) { return [['', m[2], m[1]], ['', m[4], m[3]]]; }, 2],
    ['(\\d{1,2})[-\\u2013](\\d{1,2})\\/(\\d{1,2})(?![\\d\\/])', function (m) { return +m[1] < +m[2] && +m[2] > 12 ? [['', m[3], m[1]], ['', m[3], m[2]]] : null; }, 2],
    ['(\\d{1,2})\\.\\s(\\d{1,2})\\.\\s(20\\d\\d)(?!\\d)', function (m) { return [[m[3], m[2], m[1]]]; }, true],
    ['(\\d{1,2})(?:[-\\u2013]|\\s*[\\u2192~]\\s*|\\s+(?:to|until|till|through|thru)\\s+)(\\d{1,2})([-\\/.])(\\d{1,2})\\3(20\\d\\d(?!\\d)|\\d\\d(?!\\d|\\3\\d))', function (m) { return +m[1] < +m[2] ? [[full(m[5]), m[4], m[1]], [full(m[5]), m[4], m[2]]] : null; }, true],
    ['(?:^|[,(:;]\\s*|\\bfrom\\s+)(\\d{1,2})\\s+[-\\u2013]\\s+(\\d{1,2})([-\\/.])(\\d{1,2})\\3(20\\d\\d(?!\\d)|\\d\\d(?!\\d|\\3\\d))', function (m) { return +m[1] < +m[2] ? [[full(m[5]), m[4], m[1]], [full(m[5]), m[4], m[2]]] : null; }, true],
    ['(\\d{1,2})\\s+(?:to|until|till|through|thru)\\s+(\\d{1,2})\\/(\\d{1,2})(?![\\d\\/])', function (m) { return +m[1] < +m[2] ? [['', m[3], m[1]], ['', m[3], m[2]]] : null; }, 2],
    ['(\\d{1,2})([-\\/.])(\\d{1,2})\\2(20\\d\\d(?!\\d)|\\d\\d(?!\\d|\\2\\d))', function (m) { return [inOrder(m[4], m[1], m[3], m[2] === '.')]; }, true],
    [WEEK + '\\b' + MON + GAP + DAY + '(?!' + TO + '\\d{1,2}' + NTH + '\\s+' + OF + MONX + ')' + YEAR, function (m) { return [[m[3], m[1], m[2]]]; }],
    [WEEK + '\\b' + DAY + GAP + OF + MON + YEAR, function (m) { return [[m[3], m[2], m[1]]]; }]
  ].map(function (d) { return [new RegExp(d[0], 'gi'), d[1], d[2]]; });
  var PAIRS = [TO, '[\\s,;()]*(?:\\b(?:check[\\s-]?out|and|depart(?:ure|ing)?)\\b[\\s:]*)?'].map(function (j) { return new RegExp('(\\d{1,2})\\/(\\d{1,2})' + j + '(\\d{1,2})\\/(\\d{1,2})(?![\\d\\/])', 'gi'); });
  var HALF = new RegExp('\\d(?:[-\\u2013\\u2192]|\\s*\\b(?:to|until|till|through|thru|au|al|bis|tot)\\b\\s*)' + MARK + '|' + MARK + '(?:[-\\u2013\\u2192]|\\s*\\b(?:to|until|till|through|thru|au|al|bis|tot)\\b\\s*)\\d', 'i');
  var LOOSE = new RegExp('(?:[\\s,(]|\\bbetween\\b)*\\b\\d{1,2}' + NTH + '\\s*(?:&|\\+|\\/|\\band\\b)\\s*(?=' + MARK + ')', 'i');
  var DATEISH = new RegExp('\\b20[2-9]\\d\\b|\\b\\d{1,2}(?:st|nd|rd|th|\\.)?[\\s\\/-]*' + MONX + '|\\b' + MONX + '[\\s\\/-]*\\d{1,2}(?!\\d)|(?:^|[^\\d.,\\/])\\d{1,2}[.\\/]\\d{1,2}(?:[.\\/](?!\\d)|(?=\\s*(?:-|\\u2013|~|to\\b)\\s*\\d))|\\d{1,2}\\s*[\\u6708\\uc6d4]|' +
    '\\b\\d{1,2}\\.?\\s+(?:de\\s+)?(?:janv|f\\u00e9vr|mars|avril|mai|juin|juil|ao\\u00fbt|d\\u00e9c|januar|febr|m\\u00e4rz|juni|juli|okt|dez|enero|marzo|abril|mayo|junio|julio|agosto|dic|gen|maggio|giugno|luglio|sett|ott|fev|mar\\u00e7o|maio|junho|julho|set|out)', 'i');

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
  var HOUSES = /\bextended stay\b|\bworldmark\b|^the\s(?!(?:hague|hamptons|cotswolds|maldives|bahamas|netherlands|philippines|gambia|azores|algarve|highlands|dolomites|catskills|berkshires|poconos|adirondacks|ozarks|rockies|burren|woodlands|villages|bronx|isles?|big|gold|outer|jersey|florida|lake|peak|finger|great|grand canyon|canadian|scottish|french|amalfi|black|cape|north|south|east|west|coast|city|beach|mountains?|islands?|first|second|third|next|last|same|rest)\b)[a-z]|\b(?:arlo|hoxton|kimpton|thompson|andaz|loews|omni|yotel\w*|citizenm|generator|selina|25hours|motel one|mama shelter|room mate|rosewood|waldorf|shangri-?la|mandarin oriental|four points|hard rock|st\.? regis|home2|tru by|soho house|pod (?:\d+|times|brooklyn))\b|^(?:ace|wynn|encore|virgin hotels?)\b|\S\s(?:grand|house)$/i;
  var WORDS = /[^\s\d,.;:$()-]{2}/;
  var LABEL = /^\W*(?:(?:stop|days?|nights?|leg|part|option)\s*#?\s*\d{1,2}(?:\s*[-\u2013]\s*\d{1,2})?\s*(?:[:.,)\u2013\u2014-]\s*|$)|(?:option|choice)\s+[a-f]\s*[:.)\u2013\u2014-]\s*|(?:hotel|stay|lodging|accommodation|property|hotel name|name|where|staying at|overnight)\s*:\s*)/i;
  var PLACE = /^[A-Z\u00c0-\u00dd]\S*(?:\s+(?:[A-Z\u00c0-\u00dd]\S*|de|da|do|del|la|le|di))*$/;   // Lisbon, New York: not "rooftop bar"
  var AFTER = /^(?:booked|paid|confirmed|reserved|done|free|breakfast|from|about|approx|incl|with|no\b|~|[$\u20ac\u00a3]|\d)/i;
  var EDGE = '(?:[\\s,;|:()\\[\\]\\u2013\\u2014>\\u2192*-]|\\b(?:check[\\s-]?in|check[\\s-]?out|arriv(?:e|al|ing)|depart(?:ure|ing)?|from|to|until|till|through|for|on|and|of|at|in|when|trip|travel|start(?:s|ing)?(?=\\s+(?:date|on|from)\\b)|dates?|stay(?:ing)?|between(?!\\s+the\\b)|vom|von|bis|dal|du|tot|til)\\b)*';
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
  var MANYX = '(?:\\d{1,2}|an?|one|two|three|four|five|six|seven|eight|nine|ten|our|the)', WHO = '(?:adults?|guests?|people|persons?|ppl|pax|travell?ers?|friends|couples?|kids?|child(?:ren)?|infants?|bab(?:y|ies)|toddlers?|teen(?:ager)?s?|rooms?|nights?|nts?|beds?|(?:queen|king|double|twin|single)s?(?:\\s+(?:size\\s+)?(?:beds?|rooms?))?)';
  var ASIDE = new RegExp('^(?:(?:for|we are|we.re|there are|just|only|party of|family of|group of|a total of)\\s+)*(?:' + MANYX + '\\s+)?(?:' + WHO + ')(?:\\s+(?:total|each|per room|sharing|\\(?ages?\\b.*|aged\\b.*))?$|^(?:(?:for|we are|we.re|just|only|a)\\s+)*(?:party|family|group) of ' + MANYX + '$|^for ' + MANYX + '$|^(?:for\\s+)?(?:just\\s+|only\\s+)?(?:me|myself|us|both of us|the two of us|(?:my|our|the) family|(?:my (?:wife|husband|partner) and )?(?:me|i))$|^(?:for\\s+)?(?:all|both|each|the same|same (?:dates|nights) for (?:all|both|each))(?: of (?:them|these))?$|^(?:under|below|max(?:imum)?|up to|less than|no more than|budget)$|^(?:many )?(?:thanks|thank you|thx|ty|cheers|please|pls)(?: (?:so much|a lot|in advance))?$|^(?:dates )?(?:are |is )?(?:a (?:bit|little) )?flexible$|^(?:usd|eur|gbp|cad|aud)$', 'i');
  function aside(y) {
    y = y.replace(/[().!?]+/g, ' ').replace(/\b(adults?|people|guests?|kids?|child(?:ren)?|nights?)\s+(?=\d)/gi, '$1 & ').replace(/\s+/g, ' ').trim();
    if (/^(?:de|du|des|del|el|le|al|au|por|pour|para|in|out|out by|(?:the |a |le |un |el |long )*(?:week-?end|fin de semana)|starting|starts?|ends?|ending|leave|leaving|et|y|e)$/i.test(y)) return true;   // the small words around the days of a line
    return !!y && y.split(/\s*(?:&|\+|\/|\band\b|\bwith\b)\s*/i).filter(Boolean).every(function (z) { return ASIDE.test(z); });
  }
  var BESIDE = [];
  function isHouse(x) { return (HOTELISH.test(x) || HOUSES.test(x)) && x.indexOf(' ') > 0 && titled(x) && isName(x, true) && !townOnly(x) && !noHotel({ raw: x }); }
  function nameOf(t, bold) {
    var turned = new RegExp(MARK + '[\\s)\\]]*:\\s*\\S').test(t), dash = !turned && new RegExp(MARK + '[\\s)\\]]*[-\\u2013\\u2014]\\s+[^\\s' + MARK + ']').test(t);   // "Lisbon (May 3-6): Hotel Mundial", "split 5-8 june - hotel x"
    var L = t.replace(/([\u00c0-\u024f])(?=[a-z])/g, '$1_').replace(new RegExp(EDGE + MARK + EDGE, 'gi'), MARK).replace(/([\u00c0-\u024f])_/g, '$1').split(MARK).map(plainName).filter(function (x) { return WORDS.test(x); });
    if (!L.length) return '';
    var name = L[0], m;
    if (dash && L.length === 2 && !AFTER.test(L[1]) && !HOTELISH.test(L[0]) && L[0].split(' ').length < 4 && L[1].split(' ').length < 7) return L[1] + (has(L[1], L[0]) ? '' : ', ' + L[0]);
    if (turned && L.length > 1 && !AFTER.test(L[1]) && !(HOTELISH.test(L[0]) && !HOTELISH.test(L[1]))) return L[1] + (has(L[1], L[0]) ? '' : ', ' + L[0]);
    L = L.filter(function (x) { return !/^(?:or|and|then|also|plus|ou|et|puis|o|y|luego|to)$/i.test(x); }); if (!L.length) return ''; name = L[0];
    if (L.length > 1 && !HOTELISH.test(L[0]) && !HOUSES.test(L[0])) for (var k = 1; k < L.length; k++) {
      if ((AFTER.test(L[k]) && !(/^\d+[a-z]*\s/.test(L[k]) && !/^\d+\s*(?:x\s*)?(?:nights?|adults?|guests?|rooms?|people|persons?|pax|kids?|child\w*|beds?|stars?)\b/i.test(L[k]))) || !isHouse(L[k]) || (bold && has(bold, L[0]))) continue;
      BESIDE = L.filter(function (x, j) { return j !== k && !townOnly(x) && isName(x, true) && titled(x) && !EVENT.test(x) && !OCCASION.test(x); });
      return L[k] + (townOnly(L[0]) || (!EVENT.test(L[0]) && placeOf(L[0]) && L[0].split(/\s+/).length < 4) ? (has(L[k], townOnly(L[0]) || L[0]) ? '' : ', ' + L[0]) : '');
    }
    BESIDE = L.slice(1).filter(function (x) { return !AFTER.test(x) && !has(L[0], x) && (isHouse(x) || (!!townOnly(L[0]) && x.length > 3 && isName(x, true) && titled(x) && !townOnly(x) && !new RegExp('^' + LAND + '$', 'i').test(x) && !EVENT.test(x) && !OCCASION.test(x) && !FILLER.test(x) && !CHAT.test(x) && !/^(?:booked|confirmed|paid|reserved|tb[ad]|done|hold|pending|refundable|direct|cash|points|open|free|none|yes|no|ok)\b/i.test(x))); });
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
    else if (m && !HOTELISH.test(m[1]) && WORDS.test(m[2])) name = m[2] + (has(m[2], m[1]) || ONLYDAY.test(m[1]) ? '' : ', ' + m[1]);
    return name;
  }
  function has(a, b) { return a.toLowerCase().indexOf(b.toLowerCase()) >= 0; }

  var ONLYDAY = /^\W*(?:(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:day)?\.?(?:\W+|$)(?:(?:to|through|thru|until|till|and)\s+)?)+$/i;
  var JOINED = /^[\s,]*(?:to|until|till|through|thru|and|[-\u2013\u2014])\s*(?:the\s+)?(?:(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*\.?,?\s*)?$/i;
  function readOne(raw) {
    var s = String(raw || '').slice(0, 400), bold = /\*\*([^*]{2,}?)(:?)\*\*(\s*:)?/.exec(s);
    var r = { raw: s.trim(), h: '', i: '', o: '', found: [], n: 0, odd: false, hash: /^\s*#{1,6}\s/.test(s), bullet: /^\s*(?:[-*+\u2022\u25aa\u2013]|\d{1,2}[.)])\s+/.test(s), colon: /:\s*(?:\*\*|__)?\s*$/.test(s) };
    var cut = function (x) {
      var k = 0, d, nights = '';
      var cx = /\b(?:free\s+|fully\s+)?(?:cancel\w*|refundable)\b[^.;|]{0,25}?\b(?:until|till|by|before|up to)\b\s*(?:\d{1,2}:\d\d\s*(?:am|pm)?\s*(?:on\s+)?)?/i.exec(x), cd = cx && nextDate(x.slice(cx.index + cx[0].length));
      if (cd && cd.at < 3) x = x.slice(0, cx.index) + x.slice(cx.index + cx[0].length + cd.end);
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
    if (r.found.length === 1 && !r.o && LOOSE.test(t)) { r.i = ''; t = t.replace(LOOSE, MARK); }   // "14 and 17 May", "14/15 May": the first day belongs to the days, not to the name
    if (r.found.length === 1 && r.i && !r.o && HALF.test(t)) r.i = '';   // "30 to 2/07/2027": one day of a pair was read and the other was not, so neither is filled in
    r.odd = !(r.i && r.o) && (r.found.length > 0 || DATEISH.test(t));
    var b = bold && !bold[2] && !bold[3] ? bold[1] : '';
    if (b) { var keep = [r.found, r.n, miss]; r.found = []; b = cut(b); r.found = keep[0]; r.n = keep[1]; miss = keep[2]; }
    BESIDE = []; r.h = nameOf(t, b).slice(0, 120); r.beside = BESIDE; r.both = !r.hash && new RegExp(MARK + '[\\s)\\]]*[-:\\u2013\\u2014]\\s*[^\\s\\d' + MARK + ']').test(t);   // a place and a hotel around the dates
    r.lead = r.both && !new RegExp('[A-Za-z\\u00c0-\\u024f]{3}').test(t.slice(0, t.search(new RegExp(MARK))).replace(/\b(?:from|dates?|nights?|between|check-?in)\b/gi, ''));   // nothing stands before them: "June 5-8, 2027 - Seville"
    if (/^(?:or|and|maybe|also)\s/i.test(r.h) && HOTELISH.test(r.h)) r.h = r.h.replace(/^\w+\s+/, '');
    if (r.found.length && ONLYDAY.test(r.h)) r.h = '';
    if (r.lab && r.found.length === 1 && !HOTELISH.test(r.h)) r.h = '';   // Check-in: May 3, 2027 (from 3 PM)
    if (stripped && r.h) r.h = undescribed(r.h);
    return r;
  }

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

  function cityTail(p) { var m = /^([A-Z\u00c0-\u00dd][^\s,]+)\s+([A-Z\u00c0-\u00dd][^,]*)$/.exec(tidy(p)); return !!m && !townOnly(p) && !!townOnly(m[2]) && !/^(?:north|south|east|west|old|new|upper|lower|greater|central|downtown|midtown|uptown|inner|outer|near|port|fort|saint|san|santa|st\.?|mount|lake|city|historic|northern|southern|eastern|western|metro)$/i.test(m[1]) && !SIGHT.test(m[1]); }
  var NIGHTS1 = /\s+(?:for\s+)?(?:a|one|two|three|four|five|six|seven|eight|nine|ten|\d{1,2})\s+nights?(\s*(?:[,;.?!)]|$))/gi;
  function several(line) {
    if (/\*\*|\t|\|/.test(line)) return null;
    var x = line, d, k = 0, days = 0, all = readOne(line), names = [], odd = 0, town = '', last = null, who1 = 0;
    x = x.replace(/\s*\([^)]*\)/g, function (y) { return nextDate(y) ? y : ''; }).replace(/(?:[\u2190-\u2bff\ufe0f\u200d\u20e3]|[\ud83c-\ud83e][\udc00-\udfff])+/g, '');
    while (k++ < 4 && (d = nextDate(x))) { days += d.days.length; x = x.slice(0, d.at) + ' , ' + x.slice(d.end); }
    if (days === 2) x = x.replace(/( , )\s*(?:(?:to|until|till|through|thru)\b|[-\u2013\u2014~\u2192])\s*(?= , )/i, '$1');   // "Prague, 14 May to 16 May: Hotel A, ...": the "to" between the days is no hotel
    x = x.replace(/\s+(?:for|from|on|between)\s*(?=,|$)/gi, '').replace(NIGHTS1, '$1');
    if (days > 2 || (all.found.length && !(all.i && all.o))) return null;
    var P = x.split(/\s*(?:[,;:()?]|\bvs?\b\.?|\bversus\b|\s\/\s|\bor\b|\band\b(?!\s+(?:suites|spa|casino|resort|residences?|towers?|conference|breakfast))|\.\s+(?=(?:which|what|where|who|how|can|could|please|i|we|also|maybe|perhaps|plus)\b))\s*/i), from1 = 0, places = [];
    var ASKS = /^\W*(?:hey|hi|hello)?[,\s]*(?:please\s+)?(?:comparing:?|(?:can|could|would) you (?:please )?(?:check|compare|price|look up)|(?:(?:i(?:'|\u2019)?m|i am|we(?:'|\u2019)?re|we are)\s+)?(?:looking at|choosing between|deciding between|considering|torn between|down to|thinking of)|compare|check|between)\s+/i;
    var slash = /\S\s+\/\s+\S.*\S\s+\/\s+\S/.test(x) || (/\S\s*;\s+[A-Z\u00c0-\u00dd].*\S\s*;\s+[A-Z\u00c0-\u00dd]/.test(x) && !/,.*;/.test(line)), every = slash || (ASKS.test(x) && P.filter(function (p) { return HOTELISH.test(p); }).length > 0 && P.length > 2);
    var vs = /\bvs?\b\.?|\bversus\b/i, of = P.filter(function (p) { return WORDS.test(p); }), towns = of.filter(function (p) { return HOTELISH.test(p); }).length >= of.length / 2;
    var ends = of.map(function (p) { p = tidy(p).toLowerCase().split(' '); return p.length > 1 ? p[p.length - 1] : ''; });
    if (!every && towns && of.length > 2 && ends[0].length > 3 && ends.every(function (w) { return w === ends[0]; })) { every = true; towns = false; }
    var house = function (p) { return HOTELISH.test(p) || HOUSES.test(p); };
    if (!every && of.length > 2 && of.filter(house).length > 1 && house(tidy(of[of.length - 1])) && of.every(function (p) { p = tidy(p); return p.indexOf(' ') > 0 && titled(p) && isName(p, true) && !townOnly(p); })) { every = true; towns = false; }
    if (new RegExp('\\S\\s+(?:' + vs.source + ')\\s+\\S', 'i').test(x)) { every = true; towns = false; P = x.replace(/\b(St|Mt|Ft|Dr)\.(?=\s)/g, '$1\u0001').split(/[,;:()?!]|\.\s/).filter(function (p) { return vs.test(p); })[0].split(new RegExp('\\s+(?:' + vs.source + ')\\s+', 'i')).map(function (p) { return p.replace(/\u0001/g, '.'); }); }
    var intro = /^\s*([^,:;]{2,30}?)[\s(]*,[\s,]*(?:(?:to|until|till|through|-|\u2013)[\s,]*)?\)?\s*:\s*(.+)$|^\s*([^,:;]{2,30}):\s*(.+)$/.exec(x), lead1 = intro && tidy(intro[1] || intro[3]).replace(/^.*\b(?:for|in)\s+(?=[A-Z\u00c0-\u00dd])/, '');
    if (!every && intro && !HOTELISH.test(lead1) && (CITY.test(lead1) || PLACE.test(lead1)) && P.length > 3) { every = true; towns = false; town = lead1; P = P.filter(function (p) { p = tidy(p); return !new RegExp('(?:^|\\s)' + lead1.replace(/[^\w\s\u00c0-\u024f]/g, '.') + '$').test(p) || (p !== lead1 && HOTELISH.test(p.replace(/\b(?:hotels|hostels|resorts)\b/gi, ''))); }); }   // "Hotel Paris Prague" stays
    else if (every && intro && P.length > 2 && CITY.test(lead1) && has(P[0], lead1) && !HOTELISH.test(P[0].replace(/\b(?:hotels|hostels|resorts)\b/gi, ''))) P = P.slice(1);
    P.forEach(function (p) {
      var at1 = x.indexOf(p, from1), joined = at1 > 0 && /\b(?:or|and)\s*$/i.test(x.slice(0, at1)); if (at1 >= 0) from1 = at1 + p.length;
      if (/^\W*(?:(?:it(?:'|\u2019)?s|there(?:'|\u2019)?s|we(?:'|\u2019)?re|we are|this is|just|only|for|the)\s+)*(?:\d|two|three|four|five|six)\s+(?:of\s+us|adults?|people|ppl|guests?|persons?)\b/i.test(p)) { who1++; return; }
      var also1 = last && /^\W*(?:[Mm]aybe|[Pp]erhaps|[Pp]ossibly|[Aa]lso|[Pp]lus)\s+(?:also\s+)?(?:(?:looked|looking) at\s+)?(?:the\s+)?[A-Z\u00c0-\u00dd]/.test(p);   // ", its for 2 of us"
      if (/^\W*(?:hotels|hoteles|h\u00f4tels|options|opciones)\W*$/i.test(p)) return;
      if (last && /^\s*(?:A[LKZR]|C[AOT]|D[CE]|FL|GA|HI|I[ADLN]|K[SY]|LA|M[ADEINOST]|N[CDEHJMVY]|O[HKR]|PA|RI|S[CD]|T[NX]|UT|V[AT]|W[AIVY])\s*$/.test(p)) return;
      p = tidy(p.trim().replace(ASKS, '').replace(/^(?:also|plus|maybe|perhaps)\s+(?:(?:we\s+|i\s+)?(?:looked|looking|considered|considering|thinking|thought|checked|checking|saw|liked?)\s+(?:at\s+|of\s+|about\s+)?)?(?=(?:the\s+)?[A-Z\u00c0-\u00dd])/i, '').replace(/^(?:I|[a-z']+)(?:\s+[a-z']+)*\s+(?=[A-Z\u00c0-\u00dd])/, '').replace(/[.!\s]+$/, ''));
      var m = /^(.*\S)\s+(?:in|for)\s+([A-Z\u00c0-\u00dd].{2,30})$/.exec(p) || (every && /^(.*\S)\s+in\s+([a-z\u00e0-\u00ff ]{3,20})$/.exec(p)); if (m) { p = m[1]; town = m[2]; places.push({ k: names.length, t: m[2] }); }
      if (!WORDS.test(p)) return;
      if (last && !every && isName(p, true) && !hard(p) && !/\b(?:hotels|hostels|resorts|motels)\b/i.test(p) && ((m && joined && townsIn('in ' + m[2]).length === 1) || (/^la quinta$/i.test(p) && townsIn(x.replace(/la quinta/ig, ' ')).length === 1))) { last = { h: (p.indexOf(' ') < 0 && /\bthe\s$/i.test(x.slice(0, x.indexOf(p, at1 < 0 ? 0 : at1))) ? 'The ' : '') + p }; names.push(last); return; }
      if (also1 && isName(p, true) && !townOnly(p) && !hard(p)) { last = { h: 'The ' + p }; if (/\bthe\s/i.test(x.slice(0, x.indexOf(p)).slice(-4))) names.push(last); else { last.h = p; names.push(last); } return; }
      if (every && p.split(/\s+/).length < 7 && !hard(p) && !/\b(?:hotels|which|these|is|are|my|our|we|i|there|it|you)\b/i.test(p) && !(towns && last && !last.t && !slash && PLACE.test(p) && !HOTELISH.test(p) && !/^the\s/i.test(p) && !cityTail(p))) { last = { h: p }; names.push(last); return; }
      if (p.split(/\s+/).length > 1 && ((house(p) && !/\b(?:hotels|hostels|resorts|motels|these|this|which|site|sites)\b/i.test(p) && !hard(p)) || (/^The [A-Z]/.test(p) && isName(p, true)))) { last = { h: p }; names.push(last); }
      else if (last && cityTail(p) && isName(p, true) && !hard(p)) { last = { h: p }; names.push(last); }
      else if (last && !last.t && PLACE.test(p) && !hard(p)) last.t = p; else odd++;
    });
    var pair = names.length === 2 && (function () {
      var A = names[0].h, B = names[1].h, low = x.toLowerCase(), k = low.indexOf(A.toLowerCase()), m = low.indexOf(B.toLowerCase(), k + A.length), wa = A.toLowerCase().split(/\s+/), wb = B.toLowerCase().split(/\s+/);
      if (k < 0 || m < 0 || wa.length < 2 || wb.length < 2 || /^hilton head\b/i.test(B)) return false;
      var same = wa.filter(function (w) { return w.length > 3 && wb.indexOf(w) >= 0 && !HOTELISH.test(w); }), both = HOTELISH.test(A) && HOTELISH.test(B);
      return /\band\b/.test(low.slice(k + A.length, m)) ? both || (wa[wa.length - 1] === wb[wb.length - 1] && same.length > 0) : both && wa.length > 2 && wb.length > 2 && same.length > 0;
    })();
    if (names.length < 2 || (!pair && !slash && !vs.test(x) && !names.some(function (n) { return house(n.h); })) || (!pair && !(who1 && every) && names.length === 2 && !/\bvs?\b|\bversus\b|\bor\b|;/i.test(x) && !names[0].t) || (odd && !pair && names.length < 3 && !vs.test(x) && !/\bcompar|\bbetween\b/i.test(x))) return null;
    if (places.length) names.forEach(function (n, j) {
      var q = places.filter(function (q) { return q.k >= j; })[0], own1 = /^(.*\S)\s+([A-Z\u00c0-\u00dd]\S*(?:\s[A-Z\u00c0-\u00dd]\S*)?)$/.exec(n.h);
      if (!n.t && q) n.t = q.k > j && own1 && /\b(?:marriott|hilton|hyatt|sheraton|westin|radisson|hampton|courtyard|fairmont|ritz|four seasons|intercontinental|wyndham|novotel|ibis|mercure|sofitel|holiday inn|best western|doubletree|embassy suites|w)\b/i.test(own1[1]) && townsIn('in ' + own1[2]).length === 1 ? own1[2] : q.t;
    });
    return names.map(function (n) { var t = n.t || town; return { raw: n.h, h: n.h + (t && !has(n.h, t) ? ', ' + t : ''), i: all.i, o: all.o, odd: false, found: all.found, some: true }; });
  }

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
    var loose = !all && c.by !== ',' && c.c.length > 1 && c.c.every(function (x) { return !/[\d$\u20ac\u00a3]/.test(x) && x.split(/\s+/).length < 7; }) && c.c.some(function (x) { return COLS.h.test(x); });
    if (!all && !loose) return null;
    c.c.forEach(function (x, j) { for (var f in COLS) if (at[f] === undefined && COLS[f].test(x)) { at[f] = j; k++; break; } });
    return at.h !== undefined && (k > 1 || loose || (c.by !== ',' && c.c.length > 2)) ? at : { by: c.by, len: 0 };   // a header without a hotel column is only left out
  }

  var CITY = new RegExp('^(?:amsterdam|antalya|antwerp|athens|atlanta|auckland|austin|bali|bangkok|barcelona|bath|beijing|berlin|bilbao|bologna|bordeaux|boston|bruges|brussels|budapest|buenos aires|cairo|calgary|cancun|canc\u00fan|cape town|cartagena|charleston|charlotte|chiang mai|chicago|cologne|copenhagen|dc|cusco|dallas|delhi|denver|doha|dresden|dubai|dublin|dubrovnik|edinburgh|florence|fort lauderdale|frankfurt|geneva|glasgow|granada|hamburg|hanoi|havana|helsinki|ho chi minh city|hong kong|honolulu|houston|hvar|istanbul|jakarta|jerusalem|kauai|key west|krakow|krak\u00f3w|kuala lumpur|kyoto|las vegas|vegas|lima|lisbon|liverpool|london|los angeles|lyon|madrid|malaga|m\u00e1laga|manchester|manila|maui|marrakech|marrakesh|marseille|melbourne|mexico city|miami|miami beach|milan|montevideo|montreal|montr\u00e9al|mumbai|munich|mykonos|naples|nashville|new orleans|new york|new york city|nyc|nice|orlando|osaka|oslo|palermo|palm springs|paris|philadelphia|phoenix|phuket|pisa|porto|portland|prague|quebec city|reykjavik|rio de janeiro|rome|salt lake city|salzburg|san antonio|san diego|san francisco|santiago|santorini|savannah|seattle|sedona|seoul|seville|shanghai|siena|singapore|sorrento|split|stockholm|sydney|taipei|tampa|tel aviv|tokyo|toronto|tulum|turin|valencia|vancouver|venice|verona|vienna|warsaw|washington|washington,? dc|york|zurich|z\u00fcrich)$', 'i');
  var LAND = '(?:[A-Z]{2}|argentina|australia|austria|belgium|brazil|canada|chile|china|colombia|croatia|czech republic|czechia|denmark|egypt|england|finland|france|germany|greece|hungary|iceland|india|indonesia|ireland|israel|italy|japan|malaysia|mexico|morocco|netherlands|the netherlands|new zealand|norway|peru|philippines|poland|portugal|scotland|singapore|south africa|south korea|spain|sweden|switzerland|taiwan|thailand|turkey|t\u00fcrkiye|uae|united arab emirates|uk|united kingdom|usa|united states|vietnam|wales)';
  var TOWNS = new RegExp('^(?:truth or consequences|albuquerque|anchorage|ann arbor|annapolis|asheville|aspen|atlantic city|augusta|bakersfield|baltimore|bar harbor|baton rouge|bellevue|bend|berkeley|big sur|billings|birmingham|boise|boulder|bozeman|branson|breckenridge|burlington|cambridge|cape cod|cape may|carmel|carmel[ -]by[ -]the[ -]sea|charlottesville|chattanooga|cheyenne|cincinnati|cleveland|coeur d[\'\u2019]alene|colorado springs|columbia|columbus|corpus christi|dayton|daytona beach|des moines|destin|detroit|duluth|durham|el paso|estes park|eugene|fairbanks|fayetteville|flagstaff|fort collins|fort myers|fort worth|fredericksburg|galveston|gatlinburg|grand rapids|greenville|hartford|healdsburg|hilo|huntsville|indianapolis|ithaca|jackson hole|jacksonville|juneau|kansas city|ketchikan|knoxville|laguna beach|lake placid|lake tahoe|lancaster|lexington|little rock|long beach|louisville|madison|malibu|memphis|miami|milwaukee|minneapolis|missoula|moab|monterey|montgomery|myrtle beach|nantucket|napa|naples|newport|newport beach|norfolk|oklahoma city|omaha|palm beach|palo alto|panama city beach|park city|pasadena|pensacola|philadelphia|pigeon forge|pittsburgh|portland,? (?:maine|oregon|me|or)|providence|provincetown|raleigh|rapid city|reno|richmond|roanoke|rochester|sacramento|san jose|san juan|santa barbara|santa cruz|santa fe|santa monica|sarasota|saratoga springs|scottsdale|sioux falls|spokane|springfield|st\.? augustine|st\.? louis|st\.? paul|st\.? petersburg|steamboat springs|syracuse|tacoma|tallahassee|taos|telluride|tempe|toledo|tucson|tulsa|vail|virginia beach|waikiki|washington d\.?c\.?|whitefish|wichita|williamsburg|wilmington|winston[ -]salem|banff|canmore|charlottetown|edmonton|halifax|jasper|kelowna|mont[ -]tremblant|niagara falls|ottawa|quebec|saskatoon|st\.? john[\'\u2019]s|tofino|whistler|winnipeg|cabo san lucas|cozumel|guadalajara|guanajuato|isla mujeres|merida|monterrey|oaxaca|playa del carmen|puebla|puerto vallarta|punta cana|queretaro|san miguel de allende|sayulita|nassau|montego bay|negril|aberdeen|belfast|blackpool|bournemouth|bradford|brighton|bristol|canterbury|cardiff|cork|derry|dundee|exeter|falmouth|fort william|galway|harrogate|inverness|keswick|kilkenny|killarney|leeds|leicester|limerick|margate|newcastle|norwich|nottingham|oxford|penzance|plymouth|portsmouth|sheffield|southampton|st\.? andrews|st\.? ives|stirling|stratford[ -]upon[ -]avon|swansea|torquay|waterford|whitby|winchester|windermere|aix[ -]en[ -]provence|ajaccio|amiens|angers|annecy|antibes|arles|arcachon|avignon|bayonne|besan[c\u00e7]on|beaune|biarritz|caen|cannes|carcassonne|chamonix|clermont[ -]ferrand|colmar|deauville|dijon|grenoble|honfleur|la rochelle|le havre|lille|limoges|lourdes|menton|metz|montpellier|mulhouse|nantes|narbonne|n[i\u00ee]mes|orl[e\u00e9]ans|perpignan|poitiers|quimper|reims|rennes|rouen|saint[ -]malo|saint[ -]tropez|strasbourg|toulon|toulouse|vannes|versailles|a coru[n\u00f1]a|la coru[n\u00f1]a|alicante|almer[i\u00ed]a|[a\u00e1]vila|badajoz|benidorm|burgos|c[a\u00e1]ceres|c[a\u00e1]diz|c[o\u00f3]rdoba|cuenca|gij[o\u00f3]n|girona|huelva|ibiza|ja[e\u00e9]n|jerez(?: de la frontera)?|le[o\u00f3]n|lleida|logro[n\u00f1]o|marbella|m[e\u00e9]rida|murcia|oviedo|palma(?: de mallorca)?|pamplona|ronda|salamanca|san sebasti[a\u00e1]n|santander|santiago de compostela|segovia|sevilla|sitges|tarragona|valladolid|vigo|vitoria(?:[ -]gasteiz)?|zaragoza|bogot[a\u00e1]|medell[i\u00ed]n|quito|la paz|mendoza|bariloche|valpara[i\u00ed]so|panama city|albufeira|aveiro|braga|cascais|coimbra|[e\u00e9]vora|faro|funchal|guimar[a\u00e3]es|lagos|nazar[e\u00e9]|[o\u00f3]bidos|ponta delgada|set[u\u00fa]bal|sintra|tavira|viana do castelo|amalfi|assisi|bari|bergamo|bolzano|cagliari|capri|catania|cortina d[\'\u2019]ampezzo|genoa|lecce|lucca|mantua|matera|modena|olbia|orvieto|padua|parma|perugia|positano|ravenna|rimini|san gimignano|siracusa|taormina|trento|treviso|trieste|urbino|varenna|aachen|baden[ -]baden|bamberg|bonn|bremen|dortmund|d[u\u00fc]sseldorf|dusseldorf|erfurt|freiburg|garmisch[ -]partenkirchen|hannover|hanover|heidelberg|konstanz|leipzig|l[u\u00fc]beck|mainz|mannheim|nuremberg|potsdam|regensburg|rothenburg ob der tauber|stuttgart|trier|weimar|w[u\u00fc]rzburg|graz|hallstatt|innsbruck|linz|basel|bern|davos|grindelwald|interlaken|lausanne|lucerne|lugano|montreux|st\.? moritz|zermatt|ghent|leuven|delft|eindhoven|groningen|haarlem|leiden|maastricht|rotterdam|the hague|utrecht|luxembourg|aarhus|bergen|gothenburg|malm[o\u00f6]|odense|stavanger|troms[o\u00f8]|trondheim|turku|uppsala|visby|riga|tallinn|vilnius|gdansk|gda[n\u0144]sk|lodz|poznan|pozna[n\u0144]|wroclaw|wroc[l\u0142]aw|zakopane|bratislava|brno|cesky krumlov|karlovy vary|bled|ljubljana|zagreb|zadar|rovinj|korcula|kotor|belgrade|sarajevo|bucharest|brasov|sofia|plovdiv|thessaloniki|chania|heraklion|rhodes|corfu|paros|naxos|nafplio|bodrum|cappadocia|goreme|izmir|fethiye|valletta|paphos|limassol|agadir|casablanca|chefchaouen|essaouira|fes|fez|rabat|tangier|luxor|aswan|amman|abu dhabi|muscat|riyadh|jeddah|haifa|eilat|agra|jaipur|udaipur|kochi|goa|bengaluru|bangalore|chennai|hyderabad|kolkata|new delhi|varanasi|kathmandu|colombo|kandy|galle|ubud|canggu|seminyak|yogyakarta|krabi|koh samui|pattaya|ayutthaya|siem reap|phnom penh|luang prabang|hoi an|da nang|nha trang|penang|langkawi|cebu|busan|jeju|sapporo|hakone|nara|hiroshima|kanazawa|fukuoka|nagoya|takayama|yokohama|kobe|hakodate|macau|guangzhou|shenzhen|chengdu|xi[\'\u2019]an|adelaide|brisbane|byron bay|cairns|canberra|darwin|gold coast|hobart|perth|christchurch|dunedin|queenstown|rotorua|wellington|wanaka|nairobi|zanzibar|johannesburg|durban|stellenbosch|franschhoek|windhoek|accra|petropolis|salvador|florian[o\u00f3]polis|foz do igua[c\u00e7]u|recife|s[a\u00e3]o paulo|sao paulo|arequipa|ollantaytambo|ushuaia|el calafate|punta del este|colonia del sacramento|oahu|big island|long island|key largo|islamorada|sanibel|hilton head(?: island)?|outer banks|catalina island|vancouver island|mackinac island|crete|sicily|sardinia|corsica|majorca|mallorca|menorca|tenerife|gran canaria|lanzarote|madeira|azores|lombok|koh phangan|napa valley|sonoma|zion|springdale|yosemite|yellowstone|joshua tree|tahoe|lake como|lake garda|cinque terre|tuscany|provence|bavaria|isle of skye|skye|cornwall|cotswolds|lake district|jaco|la fortuna|stowe|woodstock|stockbridge|lenox|mystic|sun valley|ketchum|big sky|bryson city|traverse city|door county|hot springs|durango|ouray|marfa|solvang|cambria|half moon bay|mendocino|cannon beach|leavenworth|friday harbor|sitka|denali|seward)$', 'i');
  var HERE = {};   // towns this text itself shows to be towns
  function townOnly(x) {
    var x0 = String(x).trim().replace(/[\s:*!]+$/, '');
    if (/^(?:the\s+)?[A-Z\u00c0-\u00dd]\S*(?:\s+[A-Z\u00c0-\u00dd]\S*)?\sHotel$/.test(x0)) return '';   // "Oxford Hotel"; "Boston hotel" is a heading
    if (HERE[x0.toLowerCase()] === 1) return tidy(x);
    x = tidy(x.replace(/\*\*|__|^#+\s*/g, '').replace(/[\s:!]+$/, '')).replace(/^(?:hotels?|stays?|options?|opciones|h\u00f4tels|hoteles) (?:in|for|en|\u00e0) |^(?:options?|opciones|hotels|hoteles|h\u00f4tels), |^(?:hotels|hoteles|h[o\u00f4]tels|stays|options) /i, '').replace(/\s+(?:options?|hotels?|list|shortlist|ideas|trip|stays?|weekend|(?:in )?(?:january|february|march|april|may|june|july|august|september|october|november|december|spring|summer|fall|autumn|winter)(?: 20\d\d)?)$/i, '');
    if (x === 'nice') return '';   // "nice! what about this one?"
    var m = new RegExp('^(.{2,30}?)(?:,\\s*|\\s*\\()' + LAND.replace('[A-Z]{2}', '[a-z]{2}') + '\\)?$', 'i').exec(x);
    if (!m && /\s(?:A[LKZR]|C[AOT]|D[CE]|FL|GA|HI|I[ADLN]|K[SY]|LA|M[ADEINOST]|N[CDEHJMVY]|O[HKR]|PA|RI|S[CD]|T[NX]|UT|V[AT]|W[AIVY])$/.test(x0)) m = [x, x.replace(/\s+\S+$/, '')];   // "Chicago IL"
    return CITY.test(x) || TOWNS.test(x) ? x : m && (CITY.test(m[1]) || TOWNS.test(m[1])) ? m[1] : '';
  }
  function noNote(x) {
    x = x.replace(/^(?:also|and|or|maybe|(?:what|how) about)\s+(?=[A-Z\u00c0-\u00dd])/i, '').replace(/([^\s?!])[?!]+\s+[a-z].*$/, '$1').replace(/(\S)\s+(?:if|because|since|but|though)\s+[a-z].*$/, '$1');
    var m = /^([A-Z\u00c0-\u00dd\d].*?)(?:\s[-\u2013\u2014]+\s|\s*\(|(,)\s+)([a-z][^,]*)$/.exec(x);
    return m && WORDS.test(m[1]) && !CITY.test(m[3].replace(/\W+$/, '')) && (!m[2] || /[!?]$|\b(?:all|only|pool|kids|views?|nice|expensive|cheap|near|close|with|our|my|favou?rite|suites|breakfast|too|very|super|so|maybe|great|free|rooftop|spa|walk\w*|min\w*)\b/.test(m[3])) ? tidy(m[1]) : x.replace(/\s*[!?]+$/, '');
  }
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
  var PROSE = /^\W*(?:sure\b(?=[!,.])|of course\b|certainly\b|absolutely\b|your (?:\w+ )?(?:stays|trips|bookings|reservations|hotels|list)\b|(?:love|cheers|thanks|xo+|sincerely|(?:kind |best |warm )?(?:regards|wishes)|best)(?=\s*(?:,|$))|here(?:'s|\u2019s| is| are)|these are|this is (?:your|the|a)|let me know|would you|please|enjoy|thank|all prices|i(?:'ve|\u2019ve| have| can| would| recommend)|we(?:'ve|\u2019ve| have)|note that|(?:from|to|subject|date|sent|cc)\s*:\s*|dear\b|hi\b|hey\b|hello\b|don(?:'|\u2019)?t\b|remember\b|your (?:booking|reservation|trip|stay|itinerary))\b/i;
  var NOTES = /^\W*(?:(?:nothing|max(?:imum)?|under|below|budget|less than|no more than)\b[^,]*\d|(?:booking|reservation|confirmation|itinerary|ref(?:erence)?|address|phone|tel|e-?mail|price|total|cost|rate|rooms?|guests?|adults?|child(?:ren)?|nights?|meals?|cancellation|notes?|pin|status|website|link|rating|why|pros?|cons?|distance|parking|includes?)\s*(?:number|no\.?|code|type|name|date|policy)?\s*(?::|#|\d)|breakfast|free (?:cancell?ation|wi-?fi|parking|breakfast)|non-?refundable|fully refundable|total\b|\d+\s*(?:adults?|guests?|rooms?|nights?|people)\b|[$\u20ac\u00a3]|\+?\d[\d\s().-]{6,}$)/i;
  var STREET = /\b(?:street|st\.|road|rd\.?|avenue|ave\.?|blvd|boulevard|lane|drive|rua|pra\u00e7a|avenida|calle|via|rue|platz|plaza)\b.*\d|\d.*\b(?:street|road|avenue|ave|blvd|boulevard|lane|drive|stra(?:ss|\u00df)e)\b|\b\d{4,5}(?:-\d{3,4})?\b/i;
  var ROOM = /^\W*(?:\d+\s*x\s*)?(?:standard|superior|deluxe|double|twin|single|king|queen|family|junior|classic|economy|comfort|executive|studio)\b.*\b(?:rooms?|suite|beds?|studio)\b/i;
  var TALK = /^\W*(?:(?:or|and|but)\s+)?(?:(?:this|that|these|those)\s+(?:one|ones|two|flat|place|apartment|is|has|looks?)\b|stay(?:ing)?\s+(?:with|at)\s+(?:my|our|friends?|family|mom|dad)\b)/i, TALK2 = /^\W*(?:(?:[Oo]r|[Aa]nd|[Bb]ut)\s+)?(?:(?:[Nn]ice|[Cc]ool|[Ww]ow|[Gg]reat|[Ll]ove|[Tt]oo|[Ss]o|[Vv]ery|[Rr]eally|[Ll]ooks?|[Cc]loser?|[Cc]heaper|[Nn]icer|[Bb]etter|[Mm]aybe|[Nn]ah|[Oo]k(?:ay)?|[Hh]mm+|[Oo]o+h|[Ff]ound|[Aa]greed)\W*\s[a-z]|(?:nice|cool|wow|great|ok(?:ay)?|hmm+|nah)\W*$)/;   // the words around them in small letters: "Love Lane" is a name
  function chat(x) { return (TALK.test(x) || TALK2.test(x) || TALK3.test(x)) && !HOTELISH.test(x); }
  var TALK3 = /\s(?:is|are|was|looks?|seems?|sounds?|feels?)\s+(?:a|an|too|so|very|really|pretty|quite|way|more|less|nice|great|good|better|cheap\w*|expensive|far|close|full|sold)\b/i;   // "the Watergate is a bit much no?"
  var EATING = /^(?:breakfast|brunch|lunch|dinner|drinks|coffee)\s+(?:at|with|in|on|near)\s|^[^\s,]+(?:\s[^\s,]+)?\s+to\s+[A-Z][^\s,]*(?:\s[^\s,]+)?$/;   // "dinner at Le Diplomate", "Acela to DC" on a day
  var GOING = /^(?:fly|flight|drive|train|bus|ferry|return|head|travel|transfer|leave|arrive|depart)\w*(?=\s+(?:home|back|to|from|out|in|at)\b|$)|^home$/i;
  var MEAL = /^\W*(?:(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:day)?\W+)?(?:breakfast|brunch|lunch|dinner|drinks|coffee|bar|restaurant|flights?|trains?|museum|show|tour|do|see|eat)\s*:/i, FLIGHT = /\b[A-Z]{3}\s?(?:-|\u2013|\u2192|>|to)\s?[A-Z]{3}\b/;
  var OFF = /^\W*(?:things to (?:do|see)|what to (?:do|see|eat|pack)|(?:sights?(?:eeing)?|attractions?|activities|restaurants?|where to eat|places to eat|food|bars|caf[e\u00e9]s?|museums?|shopping|packing(?: list)?|to-?do(?: list)?|flights?|tickets|shows)(?: ideas| list)?)\W*$/i;
  var TITLE1 = /^\W*(?:hotels|hoteles|h[o\u00f4]tels)\s+(?!.*(?:hotel|h[o\u00f4]tel)(?![a-z]))[^\d]*$|^\W*(?:mi |mon |notre |nuestro |my |our )?(?:viaje|voyage|road[ -]?trip|trip|itin[e\u00e9]raire|itinerario|itinerary|ruta|circuit|escapad[ae]|week-?end|vacances|vacaciones|vacation)\s+(?:a|al|por|en|au|aux|\u00e0|dans|to|in|around|through|across)\s(?!.*(?:hotel|h[o\u00f4]tel)(?![a-z]))[^\d(]*(?:\([^()]*\)\W*)?$/i;
  var TRIPONLY = /^\W*(?:booked|reserved|found|saw(?: it)?|paid|bought)\s+(?:it\s+)?(?:on|via|through|with)\s+(?:expedia|booking|hotels?\.com|priceline|agoda|kayak|airbnb|hotwire|orbitz|travelocity|amex|chase|costco|google)\b|^\W*(?:group|couples|college|company|club|church|bachelor(?:ette)?|hen|stag|[a-z\u00c0-\u024f' \u2019]{2,40}(?:'s|s'|\u2019s|s\u2019))\s+(?:trip|getaway|weekend|vacation|holiday|visit|stay|party|birthday|wedding|anniversary)\W*$|^\W*(?:please\s+|pls\s+)?(?:check|compare|price|look at|look up|see)\s+(?:these|this|them|those)(?:\s+(?:out|for me|please|pls|hotels?|ones?|options?|for us))*\W*$|^\W*(?:they|we|she|he|i)(?:'d|\u2019d)?\s+(?:want|need|like|would like|prefer|love)s?\s+(?:an?|the|some)\s+(?:\w+\s+){0,4}(?:beds?|views?|rooms?|parking|pool|breakfast|balcony|crib|cot|floor|kitchen|suites?)\W*$|^\W*(?:voyage de noces|lune de miel|luna de miel|honeymoon|viaje de novios|(?:our |my )?anniversary|(?:solo|single|one|1)\s+travell?er|(?:confirmation de |confirmaci\u00f3n de )?(?:r\u00e9servation|reserva)s?(?:\s+(?:d['\u2019]|de\s+)?(?:h\u00f4tel|hotel))?)\W*$|^\W*(?:for\s+)?(?:the|our|a|that|this)\s+(?:long\s+)?(?:weekend|week|trip|stay)\W*$|^\W*(?:(?:our|my|the|a|big|annual|short|long|quick)\s+)*(?:(?:business|work|family|girls?'?s?|boys?'?|guys'?|solo|road|city|day|school|ski|golf|summer|winter|spring|fall|christmas|birthday|anniversary|corporate|team|weekend|trip|travel|vacation|holiday|hotel)\s+)+(?:trip|travel|getaway|vacation|holidays?|break|reunion|retreat|plans?|itinerary|details|info|ideas|notes|short\s?list|list|options|picks|choices|candidates)\W*$|^\W*(?:(?:your|my|our|hotel|room)\s+)*(?:booking|reservation)\s+(?:confirmation|confirmed|details|summary|number|reference|voucher)\b(?!.*\b(?:hotel|inn)\b)|^\W*(?:in|part of|member of|belongs to|one of)\s+(?:the|an?|hilton|marriott|hyatt|ihg|accor)\s/i;
  var ANYHOTEL = /^\W*(?:[a-z\u00c0-\u024f'\u2019]+\s+){0,4}?(?:need|want|looking for|find|book|cherch[a-z]+|busc[a-z]+|necesit[a-z]+|voudr[a-z]+|quer[a-z]+|quier[a-z]+)\s+(?:me\s+|us\s+)?(?:an?|un|une|one|una)\s+(?:[a-z]+\s+)?(?:h[o\u00f4]tel|room|place|chambre|habitaci\u00f3n)(?=\s+(?:in|near|at|around|\u00e0|en|a|pour|para|for)\b|\W*$)/i;
  function noHotel(r) { var x = noNote(r.raw.replace(/^[\s*#>-]+/, '')); return PROSE.test(x) || TRIPONLY.test(x) || TRIPONLY.test(r.h || '') || TITLE1.test(x) || (x.trim().length > 3 && new RegExp('^\\W*' + LAND + '\\W*$', 'i').test(x)) || /^\W*(?:guests?|people|persons|adults?|child(?:ren)?|kids?|travell?ers?|pax|occupancy|rooms?)\W*:\W*\d/i.test(x) || /^\W*(?:we are|we.re|there are|there will be)\s+(?:\d+|two|three|four|five|six)(?:\s+(?:of us|people|friends|adults))?\W*$/i.test(x) || /^\W*(?:the\s+|(?:it(?:'|\u2019)?s\s+|this is\s+|just\s+|only\s+)*for\s+(?:the\s+)?)?(?:\d+|two|three|four|five|six)\s+of\s+us\b/i.test(x) || (/^\W*(?:(?:we are|we.re|there are|there(?:'|\u2019)?(?:s| is| will be)|it(?:'|\u2019)?s|this is)\s+)+(?:just\s+)?(?:for\s+)?(?:\d+|an?|one|two|three|four|five|six)\s+(?:adults?|people|persons?|guests?|friends|couples?|of us)\b/i.test(r.raw) && !HOTELISH.test(x)) || (/^\W*(?:arriv\w*|fly|flight|drive|train|depart\w*|leave|return)\s+(?:in\s+|at\s+|to\s+|from\s+|into\s+)*\S/i.test(x) && !!townOnly(x.replace(/^\W*\S+\s+(?:(?:in|at|to|from|into)\s+)*/i, ''))) || /^\W*\d+\s*(?:bis|ter)?,?\s+(?:rue|avenue|av\.|boulevard|bd\.?|place|quai|chemin|impasse|all[e\u00e9]e|route)\s/i.test(x) || (HOTELISH === HOTEL1 && /^\W*(?:une?\s+|una\s+|\d+\s+)?(?:chambres?|habitaci(?:\u00f3|o)n(?:es)?|cuartos?)\s+(?:\S+\s*){1,3}\W*$/i.test(x)) || MEAL.test(x) || chat(x) || chat(r.h || '') || /^\s*\(.*\)\s*$/.test(r.raw) || (/^\W*(?:yes|yep|yeah|nope?|lol|haha|sounds good|add it|good idea)\b/i.test(x) && !HOTELISH.test(x)) || (/[.!?]\W*$/.test(x) && x.split(/\s+/).length > 5) || (/[!?]\s*$/.test(r.raw) && !HOTELISH.test(x) && !HOUSES.test(x) && x.length + 3 > r.raw.length) || (NOTES.test(x) && !/^\W*rooms? mate\b/i.test(x)) || ROOM.test(x) || (!HOTELISH.test(x) && STREET.test(x)); }

  // ---- an assistant's answer, pasted whole (2026-12-28) ----
  var CAPS = '[A-Z\\u00c0-\\u00dd][\\w\\u00c0-\\u024f\'\\u2019-]*', PLACES = '(' + CAPS + '(?: (?:(?:de|da|do|del|la|le|di|of) )?' + CAPS + '){0,2})';
  var IN = new RegExp('\\b(?:hotels?|stay(?:ing|s)?|nights?|trip|options?|places|visit|days?|weekend|week|break|holiday|vacation|picks?|travel(?:ing|ling)?)\\b[^.:;\\n]{0,30}?\\b(?:in|to|around)\\s+(?:central |downtown )?' + PLACES, 'g');
  var OFX = new RegExp('(?:^|[\\s(])' + PLACES + ' hotels?(?![\\w\'-])', 'g'), FORX = new RegExp('^\\W*(?:For|In) ' + PLACES + '\\s*[,:]');
  var TRIPX = new RegExp('\\b(?:your|our|my|the|this|a|an|for)\\s+(?:upcoming |next )?' + PLACES + ' (?:trip|stay|visit|getaway|weekend|vacation|holiday|honeymoon|itinerary)\\b', 'g'), TIMEOF = /^(?:christmas|xmas|new year|easter|thanksgiving|valentine|memorial|labou?r|independence|presidents|spring|summer|autumn|fall|winter|super bowl)/i;
  var NOPLACE = new RegExp('^(?:' + MONX + '\\b|(?:mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun)(?:day|sday|nesday|rsday|urday)?\\b|the\\b|best|top|budget|mid|luxury|better|boutique|cheap|three|four|five|two|your|these|google|chrome|firefox|safari|compar\\w*|checks?\\b|tracks?\\b|offers?\\b|includes?\\b|adds?\\b|enter\\b|finds?\\b|shows?\\b|gets?\\b|try\\b|free\\b|embed\\w*|searches\\b|monitors?\\b|an?\\b|some\\b|most\\b|many\\b|other\\b|if\\b|when\\b|for\\b|is\\b|are\\b|use\\b|good\\b|great\\b|independent\\b|small\\b|specific\\b|need(?:s|ed|ing)?\\b|want(?:s|ed|ing)?\\b|look(?:s|ing)?\\b|seek(?:s|ing)?\\b|requir\\w*|request\\w*|reserv(?:ing|ed|ations?)\\b|book(?:ing|ings|ed)?\\b|shortlist\\w*|please\\b|hello\\b|thanks?\\b|usd|eur|gbp|ces\\b|q[1-4]\\b)', 'i');
  var SITES = /\b(?:[a-z]+\.(?:com|co|net|org|io|ai)\b|google|expedia|agoda|kayak|trivago|tripadvisor|hotels ?combined|priceline|momondo|skyscanner|hopper(?!\s+hotel\s+[^\s,.:;]*[a-z])|airbnb|vrbo|orbitz|travelocity|hotwire|underbook|chatgpt)\b/i;   // Hopper Hotel St. Antonius is a hotel
  var HARD = /\b(?:recommend\w*|suggest\w*|options?|prices?|pricing|pric(?:e|i)er|comparisons?|compar(?:e|ed|ing)|tips?|itinerary|summary|verdict|conclusion|overview|websites?|tools?|cancellation|included|availab\w*|neighbou?rhoods?|picks?|choices?|why|how|what|when|which|should|would|you|your|checklist|reviews?|ratings?|parking|breakfast|amenities|costs?|estimated|total|cheape\w*|walkable|rates?|minutes?|chart|caveat|snapshot|category|budgets|fees?|tax(?:es)?)\b/i;
  var NAMED = /\bbed(?: and |\s?&\s?|-and-|\s?n['\u2019]?\s)breakfast\b|\bneighbou?rhood (?=hotel|inn)/gi;
  function hard(x) { return HARD.test(x.replace(NAMED, 'Hotel ')); }
  var FIRST = /^(?:best|top|my|our|final|quick|overall|bottom|other|another|more|most|important|key|great|good|ideal|perfect|excellent|for|if|in|on|from|near|next|right|luxury|mid(?:-?\s?range)?|budget|affordable|upscale|high-end|splurge|boutique|family|romantic|value|central|downtown|old|free|tip|notes?|pros?|cons?|location|style|vibe|service|rooms?|food|dinner|lunch|morning|afternoon|evening|night|arriv\w*|depart\w*|explore|visit|walk|take|enjoy|see|book|use|look|avoid|consider|ask|search|set|try|start|all|each|both|day|step|stop|do|eat|where|who|are|is|check|get|go|keep|here|this|that|these|it|expand|reset|show|source|log)\b/i;
  var SMALL = /^(?:[dl]['\u2019][A-Z\u00c0-\u00dd].*|of|the|by|at|de|la|do|da|di|del|des|du|au|aux|el|los|las|dos|das|le|les|and|&|in|on|e|y|et|und|am|an|der|den|im|zum|zur|a|to|\/|\||[-\u2013\u2014+])$/i;
  var FACE = /^(?:(?:[\u2190-\u2bff\u3030\u303d\ufe0f\u200d\u20e3]|[\ud83c-\ud83e][\udc00-\udfff])\s*)+/;
  function titled(x) { return x.split(/\s+/).every(function (w) { return SMALL.test(w) || /^[("'\u201c]?[A-Z\u00c0-\u00dd\d]/.test(w) || /^[a-z]+[A-Z]/.test(w); }); }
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
  var INTOWN = new RegExp('(?:\\s(?:in|\\u00e0|a|en|(?:pr\\u00e8s|centre|autour|c\\u0153ur|cerca|centro|alrededor) (?:de|du))\\s+|,\\s+)([A-Z\\u00c0-\\u00dd][^\\s,.:()\\d]*(?:[ -](?:(?:de|del|la|le|les|sur|en)[ -])*[A-Z\\u00c0-\\u00dd][^\\s,.:()\\d]*){0,2}),?\\s+\\(?(?:from\\s+|between\\s+)?(?:(?:on\\s+)?(?:' + '[Mm]on|[Tt]ue|[Ww]ed|[Tt]hu|[Ff]ri|[Ss]at|[Ss]un' + ')\\w*,?\\s+)?(?:\\d|(?:' + MONX.replace(/(^|\(\?:|\|)([a-z])/g, function (m, a, c) { return a + '[' + c.toUpperCase() + c + ']'; }) + ')\\.?\\s+\\d)', '');
  var TOWN3 = '([A-Z\\u00c0-\\u00dd][^\\s,.:()\\d]*(?:[ -](?:(?:de|del|la|le|les|sur|en)[ -])*[A-Z\\u00c0-\\u00dd][^\\s,.:()\\d]*){0,2})', TOWNEND = new RegExp('(?:20\\d\\d|nights?|people|adults?)\\)?,?\\s+(?:(?:\\u00e0|a|en|in|(?:dans le |en el )?(?:pr\\u00e8s|centre|autour|c\\u0153ur|cerca|centro|alrededor) (?:de|du))\\s+)?' + TOWN3 + '\\s*:\\s*$');
  var TOWNFOR = new RegExp('(?:id\\u00e9es|pistes|suggestions|propositions|options|adresses|s\\u00e9lection|ideas|sugerencias|propuestas|opciones|recomendaciones|direcciones|selecci\\u00f3n)\\s+(?:pour|para|\\u00e0|en|a)\\s+' + TOWN3 + '(?=\\s*[,:(]|\\s+(?:from|check-in)\\s)');
  function townBefore(s) {
    s = s.replace(/\*\*|__/g, ''); var m = HOTELISH === HOTEL1 && /:\s*$/.test(s) && (INTOWN.exec(s) || TOWNEND.exec(s) || TOWNFOR.exec(s)), t = m ? m[1] : '';
    return t && !NOPLACE.test(t) && !HOTELISH.test(t) && !HOUSES.test(t) && !hard(t) && !new RegExp('^(?:' + MONX + '|mon|tue|wed|thu|fri|sat|sun)', 'i').test(t) ? t : '';
  }
  var OCCASION = /\S\s.*\b(?:wedding|birthday|anniversary|conference|marathon|reunion|honeymoon|graduation|festival|room block|[1-9]\d(?:st|nd|rd|th)$)|\S\s.*\broom block\b|\b(?:wedding|birthday|anniversary|conference|marathon|reunion|honeymoon|graduation|festival)\b.*\s\S/i;   // "Wedding of Jana", "Boston Marathon"; "Marathon" alone is a town in Florida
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
  var ABOUT = /^(?:location|address|area|neighbou?rhood|price|rate|cost|pros?|cons?|why(?: [\w ]{1,20})?|ratings?|best for|highlights?|good for|vibe|style|distance|from (?:[$\u20ac\u00a3]|about)|perks?|downsides?|amenities|the good|the bad|what (?:to|you) \w+)\b[^.]{0,24}?(?::|[$\u20ac\u00a3]\d)/i;
  function about(l) { return !!l && (ABOUT.test(l.plain) || /^(?:pros|cons)$/i.test(l.plain) || (/(?:^|\s)(?:from|around|about|~)\s*[$\u20ac\u00a3]\s?\d/i.test(l.plain) && l.plain.split(/\s+/).length < 12)); }
  function talkish(x) { return PROSE.test(x) || /\?\s*$/.test(x) || (/[.!]\s*$/.test(x) && !/:\s|\s[\u2013\u2014-]\s/.test(x) && x.split(/\s+/).length > 5) || x.split(/\s+/).length > 22; }
  function answer(text) {
    text = clean(text.replace(/\n[ \u00a0]*\n[ \u00a0]*\t[ \u00a0]*\n[ \u00a0]*\n/g, '\t')).replace(/(^|\n)([ \t]*(?:\d{1,2}[.)]|[-*\u2022]))[ \u00a0]*\n\s*(?=\S)/g, '$1$2 ');
    var L = text.split('\n').map(function (raw) {
      var m = /^(\s*)(#{1,6}\s+)?((\d{1,2}[.)])(?=\D)|[-*+](?=\s)|[\u2022\u25aa])?\s*(.*?)\s*$/.exec(raw.replace(/^(\s*)\*\*(\d{1,2}[.)])\s*/, '$1$2 **')), body = m[5].replace(FACE, '').replace(/^\*\*\s*((?:[\u2190-\u2bff\ufe0f\u200d\u20e3]|[\ud83c-\ud83e][\udc00-\udfff])\s*)+/, '**'), b = /^(\*\*|__)(.+?)\1/.exec(body);
      return { raw: raw, hash: !!m[2], num: !!m[4], mark: !!m[3], body: body, plain: body.replace(/\*\*|__|`/g, '').trim(), bold: b && !/:\s*$/.test(b[2]) && !/^\s*:/.test(body.slice(b[0].length)) ? b[2].trim() : '', rest: b ? body.slice(b[0].length) : '', cell: /\t|\S\s*\|\s*\S/.test(raw) };
    }).filter(function (l) { return l.plain && !/^(?:https?:\/\/|\[\d+\]:|```)|^[\s|:+=_*-]+$/.test(l.plain); });
    var brothers = false, part = false, lab0 = null, in1 = null, owns = [], K = [], pairs = [], towns = [], on = null, talk = 0, marks = 0, bolds = /\*\*[^*]+\*\*/.test(text);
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
      x = s && labelled(l.plain); if (x && x.L) { x.L.forEach(function (y) { hit(y, 'stay'); }); return; }
      x = s && !readOne(s[1]).found.length && several('x: ' + s[1]); if (x && x.length > 2) { x.forEach(function (y) { hit(plainName(y.h), 'stay'); }); return; }   // "Hotels: The Read House, The Edwin Hotel, Moxy Chattanooga Downtown"
      if (s && isName(plainName(s[1].split(/\s+(?:\/|or|vs\.?)\s+/)[0].split(/\s[\u2013\u2014-]\s|\.\s|\s\(/)[0]), true) && !readOne(s[1]).found.length) {
        s[1].split(/\s+(?:\/|or|vs\.?)\s+/).forEach(function (y) { y = plainName(y.replace(/\b(St|Mt|Ft|Dr)\.(?=\s)/g, '$1\u0001').split(/\s[\u2013\u2014-]\s|\.\s|\s\(/)[0].replace(/\u0001/g, '.')); if (isName(y, true)) hit(y, 'stay'); }); return;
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
        var B = (l.body.match(/\*\*[^*]+\*\*/g) || []).map(function (y) { return y.slice(2, -2); }), at = B.length > 1 && readOne(B[0]).found.length > 0 && placeOf(readOne(B[0]).h || ''), of = B.slice(1).map(plainName).filter(function (y) { return isName(y, true); });
        if (at && of.length) { K.push({ head: at, i: r.i, o: r.o, how: 'place', line: k }); of.slice(0, 1).concat(of.slice(1).filter(function (y) { return HOTELISH.test(y); })).forEach(function (y) { hit(y, 'bold'); }); return; }
        split(digits(l.plain)).forEach(function (y) { y = readOne(y); if (y.i && y.o && between(y.i, y.o) <= 30) { x = [y.i, y.o]; x.line = k; pairs.push(x); } }); if (/[.!?:]\s*$/.test(l.plain) || l.plain.split(/\s+/).length > 8) talk++; towns = towns.concat(placeIn(l.plain).length || !townOnly(nm) ? placeIn(l.plain) : [townOnly(nm)]);   // "Luang Prabang stays, Nov 2 - Nov 9"
        if (!(l.body.match(/\*\*[^*]+\*\*/g) || []).length) return;
      } else {
        if (next && /^(?:\u2605\s*)?\d\.\d\b.*\b(?:hotels?|resorts?|inns?|hostels?|motels?|lodges?|apartments?|guest\s?houses?)\b/i.test(next.plain) && isName(plainName(l.plain), true)) { hit(plainName(l.plain), 'card'); return; }
        x = l.bold && !l.rest.trim() && !l.mark && next && next.mark && !HOTELISH.test(l.bold) ? placeOf(l.plain) : '';
        if (x && (part || !CITY.test(x)) && towns.some(function (y) { return CITY.test(y); })) { part = l.quarter = true; return; }
        if (x) { K.push({ head: x, how: 'place', line: k }); return; }
        if (l.bold && !l.rest.trim() && !l.mark && !l.hash && !r.found.length && next && !next.cell && !/^(?:dates?|check)/i.test(next.plain) && (townOnly(l.bold) || (!next.bold && placeOf(l.plain) && !HOUSES.test(l.bold) && isHouse(next.plain)))) { K.push({ head: townOnly(l.bold) || placeOf(l.plain), how: 'place', line: k }); return; }
        if (l.bold && !r.found.length && !(l.hash && placeOf(l.plain) && !HOTELISH.test(l.bold)) && isName(plainName(l.bold), true)) {
          x = plainName(l.bold); m = /^\s*(?:[\u2013\u2014:-]\s*)(.+)$/.exec(l.rest), more = m ? tidy(m[1]) : '';
          if (!HOTELISH.test(x) && HOTELISH.test(more) && isName(more)) hit(more + ', ' + x, 'bold');            // **Lisbon** - Hotel Mundial
          else hit(x + (after(l) || (PLACE.test(more) && more.length < 30 && text.split(more).length > 2 ? ', ' + more : '')), 'bold');
          inline(l.rest); return;
        }
        x = L[k + 2] && /^pros:?$/i.test(L[k + 2].plain) && !about(next) && !about(l);
        if ((x || (about(next) && !about(l) && !l.part)) && isName(plainName(l.plain), true)) { hit(plainName(l.plain), 'card'); if (x) next.part = true; return; }
        x = placeOf(l.plain);
        if (x && (l.hash || (l.bold && !l.rest.trim()))) { K.push({ head: x, how: 'place', line: k }); return; }
        x = plainName(l.plain.split(/\s[\u2013\u2014-]\s/)[0]); m = /^(.+?\s[\u2013\u2014-]\s)(\S+\s\S+\s\S.*)$/.exec(l.plain);
        if (m && HOTELISH.test(m[0]) && titled(m[2]) && isName(plainName(l.plain))) x = plainName(l.plain);   // InterContinental Porto - Palacio Das Cardosas by IHG
        if (l.num && !bolds && isName(plainName(l.plain), true)) { hit(plainName(l.plain), 'num'); return; }
        l.x = x; l.dash = /\S\s[\u2013\u2014-]\s+\S/.test(l.plain); l.blurb = !l.mark && !l.hash && l.plain === x && !!next && /\S\s+\S+\s+\S.*[.!]$/.test(next.plain) && !titled(next.plain);
        if (l.dash && /\s[\u2013\u2014-]\s+(?:\w+ ){0,2}(?:places|hotels|options|stays|picks|ideas)\b/i.test(l.plain) && placeOf(x)) { towns.push(x, x); l.x = ''; return; }
        if (!l.hash && isName(x) && !TRIPONLY.test(x)) { l.cap = true; hit(x, l.dash ? 'item' : 'cap'); return; }
        if (l.hash && HOTELISH.test(x) && isName(x)) { hit(x, 'bold'); return; }
      }
      if (/[.!?:]\s*$/.test(l.plain) || l.plain.split(/\s+/).length > 7) talk++;
      towns = towns.concat(placeIn(l.plain));
      inline(l.body);
    });
    var like = function (f) { return L.filter(function (l) { return l.cap && f(l); }).length; }, items = like(function (l) { return l.dash; }), blurbs = like(function (l) { return l.blurb; }) || K.filter(function (c) { return c.how === 'card'; }).length > 1;
    if (!bolds && (items > 1 || blurbs)) L.forEach(function (l, k) {
      if (l.x && !l.hit && !l.cap && ((items > 1 && l.dash) || (blurbs && l.blurb)) && isName(l.x, true)) { l.hit = true; K.push({ h: l.x, how: 'item', line: k }); }
    });
    if (!K.some(function (c) { return c.h; })) {   // "Riad Yasmine is the one with the pool. ..." "El Fenn is more of a scene ..."
      var P = L.map(function (l, k) { var m = new RegExp('^((?:' + CAPS + '|de|da|do|del|la|le|di|of|the|&|and)(?: (?:' + CAPS + '|de|da|do|del|la|le|di|of|the|&|and|\\d+)){0,6}) (?:is|sits|has|offers|pairs|feels|stands|was|gives|makes)\\b').exec(l.plain); return m && isName(m[1], true) && (HOTELISH.test(m[1]) || m[1].indexOf(' ') > 0) ? { h: m[1], how: 'item', line: k } : null; }).filter(Boolean);
      if (P.length > 1 && P.some(function (c) { return HOTELISH.test(c.h); })) { K = K.concat(P); marks += P.length; }
    }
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
    if (sole.length > 1) sole.forEach(function (B) { if (B.length && B.every(function (x) { return x.how === 'inline'; })) { B[0].how = 'bold'; marks++; } });
    if (good > 1 && good >= all0 * 0.7 && (/\bhotels?\b|\bstay/i.test(text) || L.some(function (l) { return HOTELISH.test(l.plain); }))) { K = K.concat(under); if (under.length) marks++; } else under = [];
    K.sort(function (p, q) { return p.line - q.line; });
    owns = owns.filter(function (w) { w.of = K.filter(function (c) { return c.line < w.line; }).pop(); return w.of && w.of.h && w.of.how !== 'row' && !K.some(function (c) { return c.line === w.line; }); });
    var all1 = K.filter(function (c) { return c.h && c.how !== 'inline'; });
    if (owns.length && owns.every(function (w, k) { return !owns.slice(0, k).some(function (v) { return v.of === w.of; }); })) {
      if (owns.length === 1 && owns[0].of !== all1[all1.length - 1] && !HOTELISH.test(owns[0].of.h) && !HOUSES.test(owns[0].of.h)) owns = [];   // "Portree / Dates: ... / - Hotel A / - Hotel B": for all of them
      else if (owns.length === 1 && owns[0].of === all1[all1.length - 1]) { if (owns[0].p[0] && !pairs.length && !K.some(function (c) { return c.i || c.how === 'dated'; })) pairs.push(owns[0].p); }
      else { owns.forEach(function (w) { w.of.p = w.p; }); pairs = pairs.filter(function (x) { return !owns.some(function (w) { return w.line === x.line; }); }); if (pairs.some(function (x) { return owns.some(function (w) { return w.p[0] !== x[0] || w.p[1] !== x[1]; }); })) pairs = []; }
    }
    var last1 = K[K.length - 1], rest1 = K.slice(0, -1);
    if (last1 && last1.how === 'place' && last1.i && !pairs.length && rest1.some(function (c) { return c.h; }) && !rest1.some(function (c) { return c.how === 'place' || c.how === 'dated'; }) && daysFor(readOne(L[last1.line].raw)) && !L.slice(last1.line + 1).some(function (l) { return HOTELISH.test(l.plain); })) { K = rest1; pairs.push([last1.i, last1.o]); if (!towns.length) towns.push(last1.head); }
    K = K.map(function (c, k) { var l = L[c.line], n = K[k + 1]; return c.how === 'place' && c.i && !(n && n.how !== 'place') && !l.hash && !l.bold && !/:\s*$/.test(l.plain) && /,/.test(readOne(l.raw).h) && !townOnly(readOne(l.raw).h) ? { raw: l.body, how: 'dated', line: c.line } : c; });
    K = K.map(function (c, k) { var l = L[c.line], n = K[k + 1], d = c.how === 'place' && c.i && n && n.how === 'dated' && !l.hash && !l.bold && !CITY.test(c.head) && readOne(n.raw); return d && d.i && d.o && !(d.i >= c.i && d.o <= c.o && d.i + d.o !== c.i + c.o) ? { raw: l.body, how: 'dated', line: c.line } : c; });
    var hood = /\b(?:areas?|neighbou?rhoods?|districts?)\b/i.test(text) && !K.some(function (c) { return c.how === 'head' || c.how === 'stay' || HOTELISH.test(c.h || c.raw || ''); });   // the best areas to stay in are no hotels
    if (hood) K = K.filter(function (c) { return !c.h; });
    var named = K.filter(function (c) { return c.h || c.how === 'dated'; }), firm = named.filter(function (c) { return !/^(?:inline|cap|item)$/.test(c.how); });
    var others = L.length - K.length;
    var maybe = L.some(function (l) { return HOTELISH.test(l.plain.replace(/\b(?:hotels|hostels|resorts)\b/gi, '')) && l.plain.split(/\s+/).length < 9 && !hard(l.plain) && !/[.!?:]\s*$/.test(l.plain); });
    if (!named.length) return hood || (talk > 3 && talk > L.length * 0.3 && !(maybe && L.length < 10)) ? { K: [], base: null, town: '', left: L.map(function (l) { return l.plain; }) } : null;   // talk, and no hotel in it
    if (L.filter(function (l, k) { var x; return !K.some(function (c) { return c.line === k; }) && !talkish(l.plain) && (x = readOne(l.raw)).h && x.i && x.o && (l.cell || /,/.test(x.h) || isName(x.h, true)) && !CHAT.test(x.h) && !townOnly(x.h) && !/\b(?:trip|nights?|hotels|weekend|vacation|holiday)\b/i.test(x.h) && !(x.hash || x.colon); }).length >= (L.length < 10 ? 1 : L.length * 0.25)) return null;
    if (!(under.length > 1 || brothers || (firm.length && marks && (others > 0 || K.some(function (c) { return c.how === 'head' || c.how === 'stay'; }))) || (named.length > 1 && talk > 0 && named.every(function (c) { return c.how === 'inline'; })) || (talk > 1 && others > named.length && (named.length > 1 || talk > 3)) || (talk > 0 && K.filter(function (c) { return c.how === 'item'; }).length > 1))) return null;
    if (named.some(function (c) { return c.how !== 'inline'; })) K = K.filter(function (c) { return c.how !== 'inline' || (HOTELISH.test(c.h) && c.h.split(' ').length > 1); });
    var count = {}, town = ''; towns.forEach(function (x) { count[x] = (count[x] || 0) + 1; if (!town || count[x] > count[town]) town = x; });
    var one = pairs.length && pairs.every(function (x) { return x[0] === pairs[0][0] && x[1] === pairs[0][1]; }) && pairs[0][0] >= ymd(today) ? pairs[0] : null;
    if (!town && one) L.some(function (l) { return (town = townBefore(l.plain)); });
    return { K: K, base: one, town: town, left: L.filter(function (l, k) { return !K.some(function (c) { return c.line === k; }); }).map(function (l) { return l.plain; }) };
  }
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
  var OPENER = /^\W*(?:(?:here (?:are|is)|here['\u2019]s|these are)\b[^\d:]{0,40}|(?:(?:our|my|the|some|a few|two|three|four|five|six|\d|top|good|nice|great|possible|suggested|recommended|proposed|selected|nearby|available|partner)\s+){0,3}(?:hotels?|stays?|options?|places(?: to stay)?|accommodations?|lodging|picks?|choices|candidates|short\s?list|list|suggestions|recommendations|ideas|favou?rites)(?:\s+(?:nearby|near\s[^\d:]{2,40}|to (?:compare|check|consider)|we like|i like|so far|for (?:us|you|guests)|for the (?:nights?|weekend|wedding|trip|stay|event|party)|under consideration))?)\s*:\s*(?:\*\*|__)?\s*$/i;
  var FILLER = /^\W*(?:(?:your|our|my|the|this|that|so|and|ok(?:ay)?|yes|booking|reservation|confirmed|total|period|(?:room )?block|group|(?:(?:the|that|this|our|my|a) )?(?:long )?(?:weekend|week)(?: of)?)|(?:right|correct|ok(?:ay)?|please|thanks|maybe|i think|if possible|or so|is (?:good|best|fine|perfect)|(?:we are|we.re|there are|it.s|i am|i.m)|works?(?: (?:best|well|great))?(?: for (?:me|us|everyone|all))?|(?:is|are) (?:our|the|my) (?:dates?|days|nights|weekend|plan)))\W*$/i;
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
    var legs = []; if (trip.length === 1 && !recs.some(function (r, k) { return (k < trip[0].at || k >= trip[0].at + trip[0].n) && (r.found.length || r.odd); }) && recs.some(function (r, k) { return (k < trip[0].at || k >= trip[0].at + trip[0].n) && (HOTELISH.test(r.h) || HOUSES.test(r.h)); })) { legs = trip[0].legs; recs.splice(trip[0].at, trip[0].n); left.push(trip[0].raw); }
    recs.forEach(function (r) {   // "May 6 2027 through May 9 2027 (Derby is over by then)", "(both for Rose Bowl, Dec 30 2027 to Jan 2 2028)": days with a note, no hotel
      if (r.table || !r.i || !r.o || !r.h || HOTELISH.test(r.h) || HOUSES.test(r.h)) return;
      var bare = r.raw.replace(/\s*\([^()]*\)\W*$/, ''), q = bare !== r.raw && bare.trim() ? readOne(bare) : null;
      if ((q && !q.h && q.i === r.i && q.o === r.o) || /^\W*(?:both|all (?:of them|three|four|five)?)\s+(?:for|from|are)\b/i.test(r.raw)) r.h = '';
    });
    recs.forEach(function (r) { if (!r.table && /^\W*(?:(?:we|i)(?:'ll|\u2019ll| will| would)? )?(?:need|want|require|itinerary)\W*$/i.test(r.h)) r.h = ''; });   // "need 2 rooms"
    var any = recs.some(function (r) { return r.found.length || r.odd; }), cur = null, town = '', open = [], half = null;
    var put = function (r, i2, o2) { var x = { h: r.h.slice(0, 120), i: i2 || '', o: o2 || '', odd: r.odd }; rows.push(x); return x; };
    var heads = function (k) {
      var r = recs[k], n = recs[k + 1], j = k + 1, opened = false;
      while (r.i && r.o && !r.table && !HOTELISH.test(r.h.replace(/\bhotels\b/gi, '')) && !HOUSES.test(r.h) && n && !n.found.length && !n.odd && (opensList(n) || (!n.h && (r.colon || r.hash || MANY.test(r.h) || townOnly(r.h) || EVENT.test(r.h) || (dated.length === 1 && !rows.length && placeOf(r.h) && recs.slice(k + 1).filter(function (x) { return HOTELISH.test(x.h || ''); }).length > 1))))) { opened = opened || opensList(n); n = recs[++j]; }
      if (opened && n && n.h && !n.found.length && !noHotel(n)) return true;
      if (n && n.table && !r.table && !r.both && !HOTELISH.test(r.h) && !recs.slice(k + 1).some(function (x) { return x.found.length; })) return true;
      if (r.table || r.some || !n || n.table || n.found.length || !n.h || noHotel(n)) return false;
      if (r.both && !(r.lead && !HOTELISH.test(r.h) && !HOUSES.test(r.h) && r.h.split(' ').length < 5 && ((n.bullet && !r.bullet) || (HOTELISH.test(n.h) && (dated.length > 1 || recs.slice(k + 1).filter(function (x) { return x.h; }).length > 1))))) return false;
      if (/^(?:hotels?|stays?|options?|where to stay|(?:a |our |my )?(?:long )?(?:weekend|week-end|trip|getaway|vacation))\s+(?:in|for|near|at)\b/i.test(r.h)) return true;
      if (!r.bullet && /\S\s+hotels$/i.test(r.h.split(',')[0]) && !HOUSES.test(r.h) && dated.length === 1 && recs.slice(k + 1).some(function (x) { return HOTELISH.test(x.h || '') || HOUSES.test(x.h || ''); })) return true;   // "Family reunion hotels, 3 rooms, July 22-25 2027"
      if (r.colon && !r.bullet && /\b(?:hotels|hostels|resorts|places to stay|options|stays|picks)\s+(?:in|for|near|at|around)\b/i.test(r.h)) return true;   // "Here are 2 hotels in Lyon from February 3 to 5, 2027:"
      if (r.colon && !r.bullet && (/(?:^|[^a-z])(?:h[o\u00f4]tels|hoteles)(?![a-z])/i.test(r.h) || (HOTELISH === HOTEL1 && (SEVERAL.test(r.raw) || /\btrip (?:\S+ ){0,4}in\s/.test(r.raw)) && !ONEHOTEL.test(r.raw)))) return true;   // "Les h\u00f4tels pour le s\u00e9minaire, 1 nuit le 14/10 :"
      if (townOnly(r.h) && !recs.slice(k + 1, k + 3).some(function (x) { return x.found.length; })) return true;
      if (dated.length === 1 && !r.bullet && !rows.length && !HOTELISH.test(r.h.replace(/\b(?:need|want|book|find|for|get)\s+(?:a|an|one|two|some|our) (?:hotels?|rooms?)\b/gi, '')) && !HOUSES.test(r.h) && (EVENT.test(r.h) || OCCASION.test(r.h)) && recs.slice(k + 1).some(function (x) { return HOTELISH.test(x.h || ''); })) return true;   // "Mum's 70th, 24-26 September 2027", "Work trip: San Diego, Aug 2 to 5"
      return !HOTELISH.test(r.h) && !HOUSES.test(r.h) && (r.hash || r.colon || (n.bullet && !r.bullet) || HOTELISH.test(n.h) || !!n.some);
    };
    var dated = recs.map(function (r, k) { return r.found.length ? k : -1; }).filter(function (k) { return k >= 0; }), steps = dated.length > 1 && dated[0] === 0 && dated.every(function (k) {
      var r = recs[k], n = recs[k + 1]; return r.i && r.o && !r.table && !r.some && PLACE.test(r.h) && !HOTELISH.test(r.h) && !HOUSES.test(r.h) && n && n.h && !n.found.length && !n.odd && !noHotel(n);
    }) && dated.some(heads), off = false;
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
        if (open.length) { open.forEach(function (x) { x.i = got[0]; x.o = got[1]; x.odd = false; }); open = []; cur = null; } else { cur = got; town = townBefore(r.raw) || (r.colon && FORX.test(r.raw.replace(/[*_#]/g, '')) && placeIn(r.raw)[0]) || (!rows.length && k && town && townOnly(recs[k - 1].h || '') === town ? town : ''); }
        return;
      }
      if (!r.h) { if (r.raw && WORDS.test(r.raw)) left.push(r.raw); return; }
      if (r.odd && !r.found.length && /^\W*(?:du|vom|von|dal|del|van|od|fra)\s+\d/i.test(r.raw)) { left.push(r.raw); return; }   // "du 5 au 7 mars": dates we cannot read, no hotel
      if (r.odd && !r.found.length && TITLE1.test(r.h.replace(/\s*\d.*$/, ''))) { left.push(r.raw); return; }
      if (r.found.length && !HOTELISH.test(r.h) && (GOING.test(r.h) || FLIGHT.test(r.h) || (!(r.i && r.o) && EATING.test(r.h)))) { left.push(r.raw); return; }
      if (r.found.length || r.odd) {
        half = null; open = []; off = false;
        if (r.i && r.o && (steps || heads(k))) { cur = [r.i, r.o]; town = townOnly(r.h) || r.h.replace(/^(?:hotels?|stays?|options?|where to stay|(?:a |our |my )?(?:long )?(?:weekend|week-end|trip|getaway|vacation))\s+(?:in|for|near|at)\s+/i, '').replace(/\s+(?:options?|hotels?|list|shortlist|ideas|trip|stays?|weekend|holiday|honeymoon)$/i, ''); if ((!PLACE.test(town) && !CITY.test(town)) || OCCASION.test(town) || GENERAL.test(town) || /^(?:family|wedding|business|work|team|group|class|school|family reunion|reunion|conference|possible|our|my)$/i.test(town) || (EVENT.test(town) && !CITY.test(town)) || (EVENT.test(r.h) && /,/.test(town))) town = placeIn(r.raw)[0] || townBefore(r.raw) || r.h.split(',').concat(r.raw.split('|')).map(function (x) { return townOnly(x.trim()); }).filter(Boolean)[0] || ''; return; }
        var for1 = r.i && r.o && !r.table && !r.some && dated.length === 1 && rows.length && rows.every(function (x) { return !x.i || x.box; }) && !recs.slice(k + 1).some(function (x) { return x.h && !noHotel(x); }) ? daysFor(r) || (placeOf(r.h) && !r.bullet && rows.length > 1 && recs.slice(0, k).every(function (x) { return !x.h || x.bullet || noHotel(x); }) ? { t: placeOf(r.h) } : null) : null;
        if (for1 && !rows.some(function (x) { var t = townOf(x.h); return for1.t && t && t !== for1.t.toLowerCase() && (townOnly(t) || /,/.test(x.h)) && !has(x.h, for1.t); })) {
          rows.forEach(function (x) { x.i = r.i; x.o = r.o; x.odd = x.box = false; if (for1.t && !/,/.test(x.h) && !has(x.h, for1.t)) x.h += ', ' + for1.t; }); open = []; return;
        }
        cur = null; town = '';
        put(r, r.i, r.o); return;
      }
      if (!r.table && OFF.test(r.raw)) { off = true; left.push(r.raw); return; }
      if (off && (HOTELISH.test(r.h) || HOUSES.test(r.h) || r.hash || r.colon)) off = false;
      if (off) { left.push(r.raw); return; }
      var where = !r.table && !r.some && !r.odd && /^\W*(?:where|city|town|destination|place(?=\W*:\W*(?:Cape|Lake|Isle|Mount|Port)\s)|ville|ciudad|destino|lieu|lugar)\W*:\W*([^:\d]{2,40}?)\W*$/i.exec(r.raw); if (where && (HOTELISH.test(where[1]) || HOUSES.test(where[1]))) where = null;   // "City: Galveston" is no hotel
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
        if ((r.hash || r.colon) && !(cur && opensList(r)) && !/^\W*(?:where to stay|hotels?|stays?|options?|accommodations?|lodging|recommend\w*|top picks?|budget|mid-?range|luxury)\b/i.test(r.raw)) { cur = null; town = GENERAL.test(r.raw) ? '' : placeOf(r.raw); open = []; }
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
  var LK = /[\ue000-\ue0ff]/, LKS = /[\ue000-\ue0ff]/g, ASIS = new RegExp('(' + ['^\\W*(?:sources?|references?|citations?|footnotes?|further reading|learn more|read more)\\W*$[\\s\\S]*', '!?\\[(?:[^\\[\\]]|\\[[^\\]]*\\])*\\]\\([^()\\s]*(?:\\([^()]*\\)[^()\\s]*)*(?:\\s+"[^"]*")?\\)',
    '^[ \\t]*(?:\\[\\^?[\\w-]+\\]|[\\u00b9\\u00b2\\u00b3\\u2070-\\u2079]+)[: \\t].*$', '^\\W*\\(?(?:sources?|references?)\\W*:.*$', '\\((?:sources?|see|via)\\b[^()\\n]*\\)'].join('|') + ')', 'gim');
  var NEXT = /&(?=\s+[^\s=]+(?:\s|$))|[^=\s](?=\s+(?:\d{1,2}[.)](?:\s|$)|\d{1,2}(?:\s*[-\u2013]\s*\d{1,2})?[ \t]+[A-Za-z]|20\d\d-\d\d-\d\d(?:[\s,]|$)|[-*\u2022]\s))|=(?=\s+(?:\d{1,3}(?:hours|c|st|nd|rd|th)\b|check-?(?:in|out)\b))/i;
  var BIT = /(^|\s)(?=[^\s\ue000-\ue0ff]{9,}(?:\s|$))(?:[^\s\ue000-\ue0ff]*(?:[?&;][\w.-]+=|%[0-9a-f]{2}|:\/\/)[^\s\ue000-\ue0ff]*|(?=[\w.\/-]*\d)(?=[\w.\/-]*[a-z])[\w.\/-]{32,})/gi;
  function cutLinks(text) {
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
  var KIN = /^(?:garden|place|express|courtyard|residence|fairfield|springhill|towneplace|home2|embassy|doubletree|hampton|regency|centric|crowne|homewood|candlewood|staybridge|aloft|element|moxy|microtel|tru|canopy|jw|grand|plaza|extended|studio)$/;
  var PART = /^(?:downtown|airport|cent(?:er|re)|city|north|south|east|west|beach|midtown|uptown|near|old|town|strip|central|inn|suites?|resort|spa)$/, CITYIN = new RegExp(CITY.source.replace('^', '\\b').replace(/\$$/, '\\b'), 'gi');
  function sig(s) { return readLink.inner.plainly(s || '').replace(/['\u2019]/g, '').split(/[^a-z0-9\u0370-\uffff]+/).filter(function (w) { return w && !/^(?:the|hotels?|and|by|at|of|an?|in|on|de|la|le|el)$/.test(w); }); }
  function lacks(A, y) { var B = sig(y), run = B.join(''); return A.filter(function (w) { return B.indexOf(w) < 0 && !(w.length > 3 && run.indexOf(w) >= 0); }); }
  function oneHotel(x, y) {
    var A = sig(x.split(',')[0]), a = lacks(A, y), b = lacks(sig(y.split(',')[0]), x);
    if ((a.length && b.length) || a.length === A.length || !sig(x.split(',')[0].replace(CITYIN, ' ')).some(function (w) { return !PART.test(w) && a.indexOf(w) < 0; })) return false;
    if (!a.length && A.length < 3 && !A.some(function (w) { return w.indexOf(sig(y)[0]) === 0 || (w.length > 4 && sig(y)[0].indexOf(w) === 0); })) return false;   // "Memphis" over The Peabody Memphis is the town
    return sig(x).length < 2 || !a.concat(b).some(function (w) { return KIN.test(w); });
  }
  function twins(x, y) { return !lacks(sig(x.split(',')[0]), y).length && !lacks(sig(y.split(',')[0]), x).length; }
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
  function fuller(h, y) { return !!y && !/[a-z]{3}\d+$/i.test(y) && !lacks(sig(h), y).length && sig(h).filter(function (w) { return !PART.test(w) && !KIN.test(w); }).length < 3 && sig(y).length > sig(h).length; }
  function mark(k) { return 'Hotel Xq' + 'abcdefghij'.charAt(Math.floor(k / 10)) + 'abcdefghij'.charAt(k % 10) + 'z'; }   // stands for a link's hotel while the lines are read
  function restOf(line) {
    if (/\t|\S\s*\|\s*\S|^\s*\|/.test(line)) return line.replace(LKS, '');
    while (BEFORE.test(line)) line = line.replace(BEFORE, ' ');
    line = line.replace(BEHIND, '$1').replace(SITE1, '$1').replace(LKS, ' ').replace(/\(\s*\)|\[\s*\]|<\s*>|"\s*"/g, ' ').replace(/(\S)\s+/g, '$1 ').replace(/(?:\s*(?:[:,;|(\[<>=\u2013\u2014&-]|\b(?:and|or|vs\.?|versus|then|also|plus)))+\s*$/i, '')
      .replace(/^(\s*(?:[-*\u2022]|\d{1,2}[.)])\s+)?\s*(?:[:,;|)\]>\u2013\u2014&-]\s*|(?:and|or|vs\.?|versus|then|also|plus)\b\s*)*/i, '$1').replace(/^\s*\(([^()]+)\)\s*$/, '$1');
    return NOTNAME.test(line) ? '' : line;   // "Link:", "Option 2 -"
  }
  var HOUSE = /^the\s|(?:hotel|house|haus|hof)\b|\b(?:casa|maison|hacienda|finca|quinta|domaine|agriturismo|masseria|locanda|albergo|posada|dar|arms|residences?|place|plaza|cent(?:er|re)|club|collection|astoria|tower|castle|farm|retreat|lofts?|hall|abbey|court|boutique|hi)\b/i;
  function place(lines, L, B) {
    var K = [], mute = [], left = [], asis = [], T = [], cols = null, extra = L.length;
    var iso = function (q) { return q.i ? ', ' + q.i + (q.o ? ', ' + q.o : '') : ''; }, night2 = function (r) { return r.in + r.out; };
    var push = function (x) { T.push(x); return x; };
    var join = function (x, h, k) {
      var y = L[k].hotel, head = h.split(',')[0], at = x.t.indexOf(head);
      if (fuller(h, y) && at >= 0 && !x.k) { x.t = x.t.slice(0, at) + mark(k) + x.t.slice(at + head.length); K.push({ k: k, h: y, mark: true }); x.k = [k]; x.y = y; return; }
      K.push(x.y ? { k: k, h: x.y, mark: true, of: x.k[0] } : { k: k, h: h }); (x.k = x.k || []).push(k);
    };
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
      var say1 = function (s) { return WORDS.test(s.replace(/\b(?:and|or|vs?\.?|versus|then|also|plus|to)\b/gi, ' ').replace(LABEL, ' ')); }, Q = S.map(function (s, k) { return k % 2 ? null : readOne(s); });
      var D = Q.filter(function (q) { return q && q.i && q.o; }), ahead = say1(S[0]) && !(Q[0].i && !Q[0].h), all = D.length === 1 ? D[0] : null;
      for (j = 0; j < n; j++) { var w = ahead ? j * 2 : j * 2 + 2, s = S[w].replace(/^\s*[,;]\s*/, ' '); one((ahead ? s + S[j * 2 + 1] : S[j * 2 + 1] + ' ' + s) + (all && Q[w] !== all ? iso(all) : '')); }
      if (ahead && Q[n * 2].h && !(all === Q[n * 2])) { if (nameish(nm(S[n * 2]))) push({ t: S[n * 2], text: true }); else left.push(S[n * 2].trim()); }
    });
    if (T.some(function (x) { return x.only !== undefined; })) T.forEach(function (x) {
      var q = x.text && !x.gap && readOne(x.t), h = q && !q.found.length && !q.odd && !q.hash && noNote(q.h);
      if (h && !nameish(h) && !townOnly(h) && (hard(h) || CHAT.test(h) || /\bhotels\b/i.test(h)) && !/^[^:]{2,30}:\s+\S/.test(x.t) && B.rows.some(function (b) { return has(b.h, h); })) { left.push(x.t.trim()); x.t = ''; x.text = false; x.gap = true; }
    });
    var other = function (j, q) { while (T[++j] && (T[j].gap || T[j].only !== undefined)) { var l = !T[j].gap && L[T[j].only]; if (l && l.in && night2(l) !== q.i + q.o) return !q.hash && !q.colon; } return false; };
    T.forEach(function (x, j) {
      var q = x.text && !x.k && !/\t|\|/.test(x.t) && readOne(x.t), h = q && q.i && q.o && !HOTELISH.test(q.h) ? noNote(q.h) : '', c = h.split(','), at = x.t.indexOf(h);
      if (!h || at < 0 || townOnly(h) || CITY.test(tidy(c[0]).toLowerCase()) || !nameish(tidy(c[0])) || !(HOUSE.test(h) || HOUSES.test(h) || other(j, q) || (c.length === 2 && CITY.test(tidy(c[1]).toLowerCase())))) return;
      K.push({ k: extra, h: h, mark: true }); x.t = x.t.slice(0, at) + mark(extra) + x.t.slice(at + h.length); x.y = h; x.k = [extra++];
    });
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
    var grid = function (x) { return x && /\t|\S\s*\|\s*\S/.test(x.t); }, end = T.filter(function (x, j) { return x.only !== undefined && !x.gone && grid(T[j - 1]); });
    if (end.length) T = T.filter(function (x) { return end.indexOf(x) < 0; }).concat([{ t: '' }], end);
    return { lines: T.filter(function (x) { return !x.gone; }).map(function (x) { return x.t; }), K: K, mute: mute, left: left, asis: asis };
  }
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
    out = out.filter(function (r) { var l = P.asis.filter(function (l) { return has(r.h, l.url); })[0]; if (l) { P.mute.push(l); P.left.push(r.h.replace(l.url, ' ').trim()); } return !l; });
    x.rows = out; x.links = { mute: P.mute, bits: P.bits };
    x.left = (x.left || []).filter(function (s) { return !/Hotel Xq[a-j]{2}z/.test(s); }).concat(P.left);
  }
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
  function linkAdults(rows) {
    var n = {}, best = 0;
    rows.forEach(function (r) { var l = (r.links || []).filter(function (l) { return l.adults; })[0]; if (l) n[l.adults] = (n[l.adults] || 0) + 1; });
    rows.forEach(function (r) { (r.links || []).forEach(function (l) { if (l.adults && n[l.adults] > (n[best] || 0)) best = l.adults; }); });
    return best;
  }

  // ---- French and Spanish lists (2026-12-29) ----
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
    }
  };
  var SUM = '(\\d{1,3}(?:[ .\\u00a0\\u202f]\\d{3})+|\\d+)(?:,\\d{1,2})?', COINS = [['\\u20ac|euros?|eur', '\u20ac'], ['\\$|usd|d\\u00f3lares|dollars', '$'], ['\\u00a3|livres|libras|gbp', '\u00a3']];
  var STREETS = /(?:^|[\s,(])(?:rue|avenue|av\.?|ave\.?|avda\.?|avenida|bd\.?|boulevard|bulevar|place|plaza|quai|square|m[\u00e9e]tro|station|estaci[\u00f3o]n|calle|c\/|paseo|carrera|colonia|parque|parc|puente|pont|barrio|h[\u00f4o]tel|hostal|residencia|r[\u00e9e]sidence|apart\S*)\s+(?:du|de|del|de la|le|el)?\s*$/i;
  var TOLD = [], ONES = [], ownWords = {}, asWritten = '';   // the last text, and what its words were before they were told
  var HOTEL0 = HOTELISH, HOTEL1 = new RegExp(HOTELISH.source + '|(?:^|[^' + LETTER + '])(?:h[o\u00f4]tels?|auberges?|g[i\u00ee]tes?|maisons? d[\'\u2019]h[o\u00f4]tes|chambres? d[\'\u2019]h[o\u00f4]tes|appartements?|appart[\'\u2019]?h[o\u00f4]tel|r[e\u00e9]sidences?|relais|ch[a\u00e2]teau|hostal(?:es)?|parador(?:es)?|posada|hacienda|finca|cortijo|casa(?! blanca)|palacio|palacete|manoir|domaine|albergue|hosper[i\u00ed]a|residencia|apartamentos?|aparthotel|pensi[o\u00f3]n|pullman|campanile|kyriad|best western|barcel[o\u00f3]|meli[a\u00e1]|iberostar|riu|eurostars|nh collection|nh|petit palace|room mate|vincci|catalonia|b&b h[o\u00f4]tel|okko|citadines|adagio)(?![' + LETTER + '])', 'i');
  var CITY0 = CITY, CITY1 = new RegExp('^(?:' + 'londres|lisbonne|lisboa|barcelone|s\u00e9ville|sevilla|roma|florence|florencia|venise|venecia|mil\u00e1n|naples|n\u00e1poles|vienne|viena|m\u00fanich|bruxelles|bruselas|brujas|anvers|amberes|gen\u00e8ve|ginebra|z\u00farich|copenhague|stockholm|estocolmo|ath\u00e8nes|atenas|praga|varsovie|varsovia|cracovie|cracovia|berl\u00edn|hambourg|hamburgo|francfort|istanbul|estambul|le caire|el cairo|nueva york|\u00e9dimbourg|edimburgo|dubl\u00edn|oporto|grenade|m\u00e1laga|valence|saint-s\u00e9bastien|san sebasti\u00e1n|c\u00f3rdoba|cordoue|toledo|zaragoza|niza|marsella|burdeos|toulouse|strasbourg|estrasburgo|lille|nantes|montpellier|biarritz|annecy|par\u00eds|tokio|kioto|singapour|singapur|qu\u00e9bec|ciudad de m\u00e9xico|bogot\u00e1|medell\u00edn|oaxaca|playa del carmen|punta cana|la habana|amsterdam|\u00e1msterdam|marrakech|marraquech|palma|palma de mallorca|ibiza|tenerife' + '|' + CITY.source.slice(4), 'i');
  function tongueOf(text) {
    var here = typeof L10N !== 'undefined' && L10N ? L10N.lang : '';
    return Object.keys(TONGUES).filter(function (l) { return l === here || new RegExp(TB + '(?:' + TONGUES[l].sure + ')' + TE, 'i').test(text); });
  }
  var SEVERAL = /(?:^|[^a-z\u00e0-\u00ff])(?:h[o\u00f4]tels|hoteles|adresses|options|favoris|s[e\u00e9]lection|suggestions|id[e\u00e9]es|pistes|propositions|choix|h[e\u00e9]bergements|direcciones|opciones|favoritos|selecci[o\u00f3]n|ideas|sugerencias|recomendaciones|propuestas|alojamientos|hospedajes)(?![a-z\u00e0-\u00ff])/i, ONEHOTEL = /(?:^|[^A-Za-z\u00c0-\u00ff])[Hh][o\u00f4]tel\s+(?:(?:de|du|des|la|le|les|l['\u2019]|del|el|los|las)\s*)*[A-Z\u00c0-\u00dd0-9]/;
  function tellLine(line, X) {
    var put = function (re, f, flags) {
      line = line.replace(new RegExp(re, flags || 'gi'), function (m) {
        var y = f.apply(null, arguments); if (y !== m && y.trim() !== m.trim()) TOLD.push([y.trim(), m.trim()]); return y;
      });
    };
    var MONTH = X.months.map(function (m) { return '(?:' + m + ')'; }).join('|'), MONTH1 = EN12.join('|'), WK = '(?:(?:' + X.week + ')\\.?,?\\s+)', num = function (w) { if (/^\d+$/.test(w)) return +w; for (var k = 0; k < X.count.length; k++) if (new RegExp('^(?:' + X.count[k] + ')$', 'i').test(w)) return k + 1; return 0; }, NUMW = '(\\d{1,2}|' + X.count.join('|') + ')';
    line = line.replace(/[\u00a0\u202f]/g, ' ').replace(/(\S) :(?=\s|\*|$)/g, '$1:').replace(/\u00ab\s*|\s*\u00bb/g, '').replace(/^(\s*)(?:[a-h]\)\s+|\d{1,2}\s?[-\u2013\u00b0\u00ba]\s+)(?=[A-Z\u00c0-\u00dd*])/, '$1- ').replace(/^(\s*(?:[-*+\u2022]\s+)?)[\u274c\u2716\u2717]\ufe0f?\s*/, '$1- ').replace(/^(\s*)- - /, '$1- ');
    line = line.replace(new RegExp('^(\\s*)\\ud83d\\udccd\\s*(?=[^\\n]*(?:\\d\\s*(?:de\\s+)?(?:' + MONTH + ')(?:\\s+(?:del?\\s+)?20\\d\\d)?|\\d/20\\d\\d)\\W*$)', 'i'), '$1').replace(/^(\s*)\ud83d\udccd\s*/, '$1Town: ').replace(/^(\s*)(?:\ud83d\udcc5|\ud83d\udcc6|\ud83d\uddd3\ufe0f?)\s*/, '$1Dates: ').replace(/^(\s*)(?:\ud83d\udcb6|\ud83d\udcb0|\ud83d\udcb5)\s*/, '$1Price: ');   // the pin, the calendar and the money
    if (DAYSAID.test(line)) put('^\\W*[^?\\d:]{3,70}\\?\\s+(?=h[o\\u00f4]tel\\s+\\S)', function (m) { return HOTEL1.test(m) ? m : ''; }, 'i');
    if (DAYSAID.test(line)) put('^(\\W*)(h[o\\u00f4]tel\\s[^,.:;()\\d]{4,50}?)\\s+(?:' + X.and + ')\\s+([^,.:;()\\d]{4,50})(,\\s*[^:]*\\d[^:]*)$', function (m, a, x, y, rest) { return x === x.toLowerCase() && y === y.toLowerCase() && (HOTEL1.test(y) || HOUSES.test(y) || /^(?:ibis|novotel|mercure|casa|mama|motel|riad|campanile|kyriad|nh|ac|b&b)\s/.test(y)) ? a + x + rest + '\n' + y + rest : m; }, 'i');
    put('(^|[,.;]\\s*|\\s(?:et|y)\\s+)(?:[A-Z\\u00c0-\\u00dd]?[a-z\\u00e0-\\u00ff\\u2019\']+\\s+){0,3}(?:propose|sugg\\u00e8re|pr\\u00e9f\\u00e8re|pr\\u00e9f\\u00e9rerais|plut\\u00f4t|propone|sugiere|prefiere|prefiero|preferimos|recomienda|recommande)\\s+(?:(?:le|el|l[\'\\u2019])\\s*)?(?=(?:\\*\\*)?[Hh][o\\u00f4]tel\\s)', function (m, a) { return a; }, 'g');
    put('^(\\W*)(?:les|los)\\s+(?=\\d{1,2}\\s)', function (m, a) { return a; }, 'i');
    put('(20\\d\\d),?\\s+(?:\\u00e0\\s+l[\'\\u2019]|au\\s+|en\\s+el\\s+|en\\s+la\\s+)(?=(?:h[o\\u00f4]tel|parador|hostal|casa|relais|ch\\u00e2teau)' + TE + ')', function (m, a) { return a + ', '; }, 'i');
    if (/:\s*(?:\*\*|__)?\s*$/.test(line) && !/^\s*[-*+\u2022|]\s/.test(line) && SEVERAL.test(line) && !ONEHOTEL.test(line)) {
      put('^(\\W*)(?:(?:on|nous|je|j[\'\\u2019])\\s?)?(?:h[\\u00e9e]sit\\S+ entre|compar(?:e|ons)|(?:estoy |estamos )?(?:dud(?:o|amos|ando)|comparando|comparo|comparamos)(?: entre)?|estamos entre)\\s+(?=\\S)', function (m, a) { return a; }, 'i');
      put('\\s(?:pour|para|\\u00e0|(?:on|nous) (?:est|sera|sommes|serons)|somos|seremos)\\s+' + NUMW + '(?=\\s*(?:$|[,.;:)(])|\\s+(?:du|des|le|la|\\u00e0|en|dans|pr[\\u00e8e]s|pour|arriv\\S*|d[\\u00e9e]part|del|el|cerca|para|por|entrada|llegada|check-in)\\s)', function (m, n) { n = num(n); return n > 1 ? ' for ' + n + ' people' : m; });
    }
    var label = function (x) { for (var k = 0; k < X.labels.length; k++) if (new RegExp('^(?:' + X.labels[k][0] + ')$', 'i').test(x)) return X.labels[k][1]; return ''; };
    if (/\t|\S\s*\|\s*\S/.test(line)) {
      var C = line.split(/(\t|\|)/), W = C.filter(function (c) { return /[^\s|:-]/.test(c); });
      if (W.length > 1 && W.every(function (c) { return !/\d/.test(c); }) && W.filter(function (c) { return label(c.replace(/\*\*|__/g, '').trim()); }).length > W.length / 2) { line = C.map(function (c) { var w = label(c.replace(/\*\*|__/g, '').trim()); return w ? c.replace(/\S(?:.*\S)?/, w) : c; }).join(''); return line; }
    }
    put('^(\\s*(?:[-*+\\u2022]\\s+|\\d{1,2}[.)]\\s+)?(?:[^\\s' + LETTER + '*_#|]{1,3}\\s*)?(?:\\*\\*|__)?\\s*)([^:*_|\\t]{2,40}?)(\\s*(?:\\*\\*|__)?:)', function (m, a, w, z) { var y = label(w.trim()); return y ? a + y + z : m; }, 'i');
    put('^(\\W*)Hotel(?:\\*\\*)?\\s*:\\s*(?:\\*\\*)?\\s*(?=[A-Z\\u00c0-\\u00dd0-9])', function (m, a) { return a; }, '');
    X.step.forEach(function (s) { put('^(\\W*)(?:' + s[0] + ')\\s*(\\d{1,2})(?:\\s*(?:-|\\u2013|' + X.to + ')\\s*(\\d{1,2}))?' + TE + '(?=\\s*(?:[:.,)(\\u2013\\u2014-]|\\*\\*|$))', function (m, a, x, y) { return a + s[1] + (y ? 's ' + x + '-' + y : ' ' + x); }, 'i'); });
    put('^\\W*(?:[^,.:!\\d]{2,20}[,.!]\\s*)?(?:' + X.seek + ')\\s+(?:' + X.into + ')\\s+(?=\\S)', function (m, at, all) { return /^[A-Z\u00c0-\u00dd]/.test(all.slice(at + m.length)) ? 'hotels in ' : m; }, 'i');
    put('^(\\W*)(?:[^\\s' + LETTER + ']*(?:voici|voil\\u00e0|aqu\\u00ed (?:tienes|est\\u00e1)|esta es)\\s+)?(?:' + X.mine + ')\\s+(?=\\S)', function (m, a, at, all) { return /^[A-Z\u00c0-\u00dd]/.test(all.slice(at + m.length)) ? a + 'hotels in ' : m; }, 'i');
    put('^(\\W*)(?:' + X.when + ')\\s+(?=(?:(?:' + X.from + ')\\s+)?' + WK + '?\\d{1,2}(?!\\d))', function (m, a) { return a + 'Dates: '; }, 'i');
    if (!HOTEL1.test(line)) put('^(\\W*)(?:s\\u00e9jour|voyage|vacances|escapade|estancia|viaje|vacaciones|escapada)\\s+(?=(?:' + X.from + ')\\s+' + WK + '?\\d{1,2}(?!\\d)[^:]*20\\d\\d\\W*$)', function (m, a) { return a + 'Dates: '; }, 'i');
    if (/^\W*Dates: /.test(line)) put('[,.;]\\s*[^,.;\\d?]{3,60}\\?\\s*$', function () { return ''; }, '');
    put('^(\\W*)(?:' + X.trip + ')\\s+(?:' + X.into + ')\\s+([^\\s,:()\\d]+(?:[ -][^\\s,:()\\d]+){0,2})\\W*$', function (m, a, t) { return CITY.test(t) ? a + 'hotels in ' + t + ':' : m; }, 'i');
    put('^.*?(?:' + X.torn + ')' + TE + '[^:\\d]{0,40}?\\s(?:' + X.into + '|' + X.for1 + ')\\s+([^\\s,:()\\d]+(?:[ -][^\\s,:()\\d]+){0,2})\\s*:\\s*$', function (m, t) { return CITY.test(t) ? 'hotels in ' + t + ':' : m; }, 'i');
    if (/\d|:\s*$/.test(line)) put('^(\\W*)(?:' + X.trip + ')\\s+(?:' + X.into + ')\\s+(?=\\S)', function (m, a, at, all) { var t = all.slice(at + m.length); return /^[A-Z\u00c0-\u00dd]/.test(t) && !new RegExp('^(?:' + X.lands + ')' + TE, 'i').test(t) ? a + 'hotels in ' : m; }, 'i');
    put('^(\\W*)(?:' + X.hotels + ')(?:\\s+[^\\s(]+){0,3}\\s*\\(([^\\s,()\\d]+(?:[ -][^\\s,()\\d]+){0,2}),\\s*(?=[^()]*\\d)([^()]*)\\)', function (m, a, t, d) { return CITY.test(t) ? a + 'hotels in ' + t + ', ' + d : m; }, 'i');
    put('^(\\W*)(?:(?:les|los|nos|mes|nuestros|mis)\\s+)?(?:\\d+|deux|trois|quatre|cinq|dos|tres|cuatro|cinco)?\\s*(?:' + X.hotels + ')\\s+(?:que|qui)\\s[^:.]{3,50}?\\s(?:' + X.into + ')\\s+([^\\s,:()\\d]+(?:[ -][^\\s,:()\\d]+){0,2})\\s*:', function (m, a, t) { return CITY.test(t) ? a + 'hotels in ' + t + ':' : m; }, 'i');
    if (!/^\W*hotels in /.test(line) && new RegExp('(?:^\\W*[Hh]|\\sh)' + X.hotels.slice(1) + TE).test(line) && !/[:?!]\s*[A-Z\u00c0-\u00dd0-9]/.test(line)) put('^(\\W*)([^\\n]*?)[Hh]' + X.hotels.slice(1) + TE + '([^\\n]*?)\\s(' + X.into + '|' + X.for1 + ')\\s+([A-Z\\u00c0-\\u00dd][^\\s,.:;?!()\\d]*(?:[ -](?:de |del |la )?[A-Z\\u00c0-\\u00dd][^\\s,.:;?!()\\d]*){0,2})([^\\n]*)$', function (m, a, pre, mid, p, t, rest) {
      var sure = CITY.test(t) && (CITY.exec(t) || [''])[0].length >= t.split(' ')[0].length;
      if (!/^[A-Z\u00c0-\u00dd]/.test(t) || (!sure && (new RegExp('^(?:' + X.for1 + ')$', 'i').test(p) || new RegExp('^(?:' + X.lands + '|no\u00ebl|navidad|p\u00e2ques)' + TE, 'i').test(t) || !/^\s*(?:[,:(?]|$)/.test(rest)))) return m;
      var says = new RegExp('\\d(?:er|ro|\\u00ba)?\\s+(?:de\\s+)?(?:' + MONTH + ')|\\d[/.]\\d|(?:' + X.for1 + ')\\s+\\d|\\d+\\s+(?:' + X.night + '|adult|people|person|voyageur|viajero|h[u\\u00f3]e?spe|ni\\u00f1o|enfant)', 'i');
      var kept = [pre.slice(0, pre.lastIndexOf(',') + 1).replace(/,\s*$/, ''), mid.trim().replace(/^[,(]\s*|[,)]$/g, '')].filter(function (x) { return says.test(x); }).join(', ');
      return 'hotels in ' + t + (kept ? ', ' + kept : '') + (/\d/.test(rest) ? (kept && /^\s*[^\s,(]/.test(rest) ? ',' : '') + rest.replace(/\s*[?!.:]*\s*$/, '') : '') + ':';
    }, 'g');
    if (!HOTEL1.test(line)) put('^\\W*(?:road[ -]?trip|circuit|tour|ruta|itin\\S+|' + X.trip + ')\\s[^:\\d]{3,50}(?:' + MONTH + ')\\s+(?:de[l]?\\s+)?20\\d\\d\\W*$', function () { return 'Here are:'; }, 'i');
    put('^(\\W*)(\\d{1,2}[^:\\n]{3,40}?20\\d\\d)[\\s,\\u2013-]+([A-Z\\u00c0-\\u00dd][^\\s,:()\\d]*(?:[ -][^\\s,:()\\d]+){0,2})\\s*:\\s*(?=\\S)', function (m, a, d, t) { return CITY.test(t) ? a + t + ' ' + d + ': ' : m; }, 'g');
    put('^(\\W*[^:,\\d]{3,30}\\s[^:\\n]*\\d[^:\\n]*:)\\s*([^,:\\n]{4,60}),\\s*([^,:\\n]{4,60})$', function (m, a, x, y) { return HOTEL1.test(x) && HOTEL1.test(y) && !HOTEL1.test(a) ? a + '\n' + x + '\n' + y : m; }, 'g');
    if (/^\W*hotels in [^:]+:/.test(line)) { put('([:,]\\s*|\\s(?:' + X.and + ')\\s+)(?:l[\'\\u2019]|le |la |les |el |los )(?=[A-Z\\u00c0-\\u00dd])', function (m, a) { return a; }, 'g'); put('\\s(?:' + X.and + ')\\s+(?=[A-Z\\u00c0-\\u00dd][^.:]*\\.)', function () { return ' and '; }, ''); }
    if (new RegExp('^\\W*(?:[^,.!\\d]{2,20}[,.!]\\s*)?(?:' + X.going + ')' + TE, 'i').test(line) && /\d/.test(line) && !HOTEL1.test(line.replace(new RegExp(X.hotels, 'gi'), '')) && !/\?/.test(line)) put('^.*?\\s(?:' + X.into + ')\\s+([^\\s,.:()\\d]+(?:[ -](?!du |del |de |le |el )[^\\s,.:()\\d]+){0,2})(?=[\\s,.:(])', function (m, t) {
      if (!CITY.test(t)) return m;
      var who = m.match(/\d{1,2}\s+[a-z\u00e0-\u00ff]{5,}/gi) || [], some = new RegExp('(?:' + X.going + ')\\s+(?:\\u00e0\\s+|a\\s+)?' + NUMW + '(?=\\s+(?:' + X.into + ')\\s|\\s*[,(])', 'i').exec(m), k = some && num(some[some.length - 1]);
      if (k > 1 && !who.length) who = [k + ' people']; return 'hotels in ' + t + (who.length ? ', ' + who.join(', ') + ',' : '');
    }, 'i');
    if (/^hotels in /.test(line)) put('[.!]\\s+(?:[^.:\\d]{3,40}(?:' + X.hotels + ')|[^.:\\d]{3,40}(?:liste|lista|options?|opciones))\\s*:\\s*$', function () { return ':'; }, 'i');
    put('\\.\\s+(?:' + X.there + ')\\s+(?=\\S)', function () { return '\n'; }, 'i');
    put('^(\\W*(?:Days? [\\d-]+\\s*)?[^:]*:\\s*)[^:]*?\\s([A-Z\\u00c0-\\u00dd][^\\s,]*(?: [A-Z\\u00c0-\\u00dd][^\\s,]*)*),\\s*(?:nuit(?:\\u00e9e)?|noche|dodo|h\\u00f4tel|hotel) (?:au|\\u00e0 l[\'\\u2019]|\\u00e0|en el|en|chez)\\s*(?=[A-Z\\u00c0-\\u00dd])', function (m, a, t) { return CITY.test(t) ? a + '1 night, ' + t + ', ' : a + '1 night, '; }, '');
    put('^(\\W*)(?:' + X.award + ')' + TE + '[^:*|\\t]{0,45}:\\s*(?=(?:\\*\\*)?\\s*\\S)', function (m, a, at, all) { var h = all.slice(at + m.length).replace(/^[*\s]+/, '').split(/\*\*|[,(\u2013\u2014]/)[0]; return /^[A-Z\u00c0-\u00dd]/.test(h) && HOTEL1.test(h) ? a : m; }, 'i');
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
    put('^(\\W*(?:(?:hola|bonjour|salut|oye|coucou|bonsoir)\\W+)?)(?:peux-tu|tu peux|pouvez-vous|vous pouvez|pourrais-tu|tu pourrais|pourriez-vous|(?:me )?(?:puedes|podr\\u00edas|puede|podr\\u00eda))\\s+(?:me\\s+)?(?:regarder|v\\u00e9rifier|checker|comparer|chercher|trouver|voir|mirar|comparar(?:me)?|ver|revisar|buscar(?:me)?|consultar|checar)\\s*:?\\s*(?:(?:les prix|le prix|el precio|los precios)\\s+(?:de |du |del |pour )?)?(?:l[\'\\u2019]|le |la |el )?(?=\\S)', function (m, a, at, all) { return /^(?:[A-Z\u00c0-\u00dd]|h[o\u00f4]tel )/.test(all.slice(at + m.length)) && HOTEL1.test(all.slice(at + m.length)) ? (/[a-z]/i.test(a) ? '' : a) : m; }, 'i');
    X.opens.forEach(function (o) { put('^([^' + LETTER + ']*)(?:' + o[0] + ')' + TE + ',?', function (m, a) { return a.replace(/[\u00a1\u00bf]/g, '') + o[1]; }, 'i'); });
    line = line.replace(/[\u00a1\u00bf]/g, '');
    X.remarks.forEach(function (r) { put(TB + '(?:' + r[0] + ')' + TE, function (m, a) { return a + r[1]; }); });
    put('(\\S\\s[-\\u2013\\u2014]\\s+|\\*\\*\\s*:?\\s*|\\S:\\s+|\\s\\()(' + X.praise + ')' + TE, function (m, a, w, at, all) {
      var up = /^[A-Z\u00c0-\u00dd]/.test(w), rest = all.slice(at + m.length).split(/[,.;(|*]/)[0];
      if (HOTEL1.test(w + rest) || (up && (/:\s+$/.test(a) || /^\s+(?:\S+\s+)?[A-Z\u00c0-\u00dd]/.test(rest)))) return m;   // "Hôtel : Grand Hôtel de Bordeaux": a name, no praise
      var y = /^\s*(?:$|[;.])/.test(all.slice(at + m.length)) ? 'breakfast included' : up ? 'Modern' : 'modern'; TOLD.push([y, w]); return a.replace(/:\s+$/, ' - ') + y;
    });
    put(TB + '(' + WK + ')?(\\d{1,2})' + X.nth + '(\\s*|[-/])' + X.of + '(' + MONTH + ')(?:\\.|' + TE + ')(?:(?:,?\\s+(?:del?\\s+)?|[-/])(20\\d\\d)(?!\\d))?', function (m, a, w, d, gap, mon, y, at, all) {
      var k = 0; while (k < 12 && !new RegExp('^(?:' + X.months[k] + ')$', 'i').test(mon)) k++;
      if (+d < 1 || +d > 31 || k > 11 || /\d[.,]?$/.test(all.slice(0, at + a.length))) return m;
      if (!w && !y && STREETS.test(all.slice(0, at + a.length)) && !new RegExp('^\\s*(?:-|\\u2013|(?:' + X.to + ')' + TE + ')').test(all.slice(at + m.length))) return m;
      return a + d + ' ' + EN12[k] + (y ? ' ' + y : '');
    });
    put('^(\\W*)Night \\d{1,2}(?:\\*\\*)?\\s*[-\\u2013\\u2014:,(]\\s*(?:(?:' + X.on + ')\\s+)?(?:' + WK + ')?(\\d{1,2} (?:' + EN12.join('|') + ')(?: 20\\d\\d)?)\\)?(?:\\*\\*)?\\s*[-\\u2013\\u2014:,]\\s*', function (m, a, d) { return a + d + ', 1 night, '; }, 'i');
    var dm = function (d, m) { return +d > 0 && +d < 32 && +m > 0 && +m < 13 ? +d + ' ' + EN12[m - 1] : ''; };
    put('(^|[^\\d.,/' + LETTER + '])(\\d{1,2})/(\\d{1,2})(\\s*(?:-|\\u2013|\\u2192)\\s*|\\s+(?:' + X.to + ')\\s+)(?:' + WK + ')?(\\d{1,2})/(\\d{1,2})(?![\\d/])', function (m, a, d, n, t, e, o) { return dm(d, n) && dm(e, o) ? a + dm(d, n) + ' to ' + dm(e, o) : m; });
    put(TB + '((?:' + X.from + '|' + X.on + ')\\s+(?:' + WK + ')?)(\\d{1,2})/(\\d{1,2})(?![\\d/])', function (m, a, w, d, n) { return dm(d, n) ? a + w + dm(d, n) : m; });
    put(TB + '(?:nuit(?:\\u00e9e)?|noche)\\s+(?:du|del)\\s+(?:' + WK + ')?(\\d{1,2} (?:' + EN12.join('|') + ')(?: 20\\d\\d)?)(?!\\s*(?:' + X.to + '|-|\\u2013)' + TE + ')', function (m, a, d) { return a + d + ', 1 night'; });
    put(TB + '(?:(?:les|las)\\s+)?(?:nuits|nuit\\u00e9es|noches)\\s+(?:du|des|del|de los d\\u00edas|de)\\s+(?:' + WK + ')?(\\d{1,2})(?:\\s+(?:' + EN12.join('|') + '))?\\s+(?:' + X.and + ')\\s+(?:(?:du|del|au|al)\\s+)?(?:' + WK + ')?(\\d{1,2})(\\s+(?:' + EN12.join('|') + ')(?: 20\\d\\d)?)', function (m, a, x, y, mon) { return +y === +x + 1 ? a + x + mon + ', 2 nights' : m; });   // "noches del 12 y 13 de junio": both are nights
    put('(^|[^\\d.,/' + LETTER + '])(\\d{1,2})' + X.nth + '\\s+(?:' + X.and + ')\\s+(\\d{1,2})(?=' + X.nth + '\\s+(?:' + EN12.join('|') + '))', function (m, a, x, y, at, all) { return +y !== +x + 1 ? m : new RegExp(TB + '(?:2|' + X.count[1] + ')\\s+(?:' + X.night + '|nights)' + TE, 'i').test(all) ? a + x : (ONES.push([+x, +y]), a + x + ' to ' + y); });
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
    put(TB + NUMW + '\\s*(?:' + X.night + ')' + TE, function (m, a, n, at) { var name = at > 2 && /^[A-Z]/.test(n); n = num(n); return n && !name ? a + n + (n === 1 ? ' night' : ' nights') : m; });   // "Hôtel des Trois Nuits" is a name
    X.who.forEach(function (w) { put(TB + NUMW + '\\s*(?:' + w[0] + ')' + TE, function (m, a, n) { n = num(n); return n ? a + n + ' ' + (n === 1 ? w[1] : w[2]) : m; }); });
    put(TB + '(?:' + X.for1 + ')\\s+' + NUMW + '(?=\\s*(?:$|[,.;)])|\\s+(?:adult|person|people|child|room|night|bab|bed))', function (m, a, n) { n = num(n); return n ? a + 'for ' + n : m; });
    put('\\s(?:' + X.and + ')\\s+(?=\\d{1,2} (?:adult|person|people|child|room|night|bab|bed))', function () { return ' and '; });
    put('\\s(?:' + X.with1 + ')\\s+(?=\\d{1,2} (?:adult|person|people|child|room|night|bab|bed))', function () { return ' with '; });
    var PER = '(\\s*(?:' + X.per + ')' + TE + ')?';
    COINS.forEach(function (c) {
      put('(^|[^\\d.,])' + SUM + '\\s?(?:-|\\u2013|' + X.to + ')\\s?' + SUM + '\\s?(?:' + c[0] + ')' + TE + PER, function (m, a, x, y, p) { return a + c[1] + x.replace(/\D/g, '') + '-' + y.replace(/\D/g, '') + (p ? ' per night' : ''); });
      put('(^|[^\\d.,])' + SUM + '\\s?(?:' + c[0] + ')' + TE + PER, function (m, a, x, p) { return a + c[1] + x.replace(/\D/g, '') + (p ? ' per night' : ''); });
    });
    put('([\\u20ac$\\u00a3]\\s?\\d[\\d.,]*)\\s*(?:' + X.per + ')' + TE, function (m, a) { return a + ' per night'; });
    put(TB + '(?:' + X.about + ')\\s+(?=[\\u20ac$\\u00a3~])', function (m, a) { return a + 'from '; });
    put(TB + '(?:' + X.upto + ')\\s+(?=[\\u20ac$\\u00a3])', function (m, a) { return a + 'under '; });
    put(TB + '(?:' + X.per + ')' + TE, function (m, a) { return a + 'per night'; });
    put(TB + '(' + X.nouns + ')((?:\\s+[^\\s.:;,]+){0,4}?)\\s+(?:' + X.into + ')\\s+(?=\\S)', function (m, a, w, rest, at, all) { return !/^[A-Z\u00c0-\u00dd]/.test(all.slice(at + m.length)) ? m : a + (new RegExp('^(?:' + X.hotels + ')$', 'i').test(w) ? 'hotels' : 'trip') + rest + ' in '; });
    put('(we are deciding|compare)\\s+entre\\s+', function (m, a) { return a + ' between '; });
    var many = /\s(?:and|or|vs\.?|entre|between|et|y|ou|o)\s|,[^,]*,/.test(line.replace(/\d.*$/, '')) || /^\W*(?:we are|hotels|can you|compare)/.test(line);
    ['(?:[ -][^\\s,.;:()\\d]+)', ''].forEach(function (more) { put('(\\S)\\s+(?:' + X.at + ')\\s+([^\\s,.;:()\\d]+' + more + ')(?=\\s*(?:$|[,.;:?(]|from \\d|for \\d|\\d))', function (m, a, t) { return CITY.test(t) ? a + (many ? ' in ' : ', ') + t : m; }); });
    put('\\s(?:' + X.and + ')\\s+(?=(?:(?:le|el|l[\'\\u2019])\\s*)?(?:h[o\\u00f4]tel|hostal|hostel|parador|riad)' + TE + ')', function () { return ' and '; });
    put('\\s(?:' + X.or + ')\\s+(?=(?:(?:le|el|l[\'\\u2019])\\s*)?(?:h[o\\u00f4]tel|hostal|hostel|parador|riad)' + TE + ')', function () { return ' or '; });
    line = line.replace(new RegExp('^(.*\\S)\\s(?:' + X.or + ')\\s+(?=[A-Z\\u00c0-\\u00dd])'), function (m, a, at) { return HOTEL1.test(a) || HOUSES.test(a) ? (HOTEL1.test(line.slice(m.length)) || HOUSES.test(line.slice(m.length)) ? a + ' or ' : m) : m; });
    put('(between |and |or )(?:l[\'\\u2019]|le |la |el )(?=(?:h[o\\u00f4]tel|hostal|parador|riad)' + TE + ')', function (m, a) { return a; });
    var few = new RegExp('(?:^|[^' + LETTER + '])(?:' + X.hotels + ')' + TE, 'i').test(line) && !/^\W*hotels in |\||\t|\?/i.test(line) && !/h[o\u00f4]tel\s+[A-Z\u00c0-\u00dd]/.test(line), D = few ? nextDate(line) : null, town = '';
    if (D && /^[\s).:,]*(?:\(?\d{1,2} (?:nights?|adults?|people)[\s).:,]*)*$/.test(line.slice(D.end))) {
      line.slice(0, D.at).replace(new RegExp('\\s(?:' + X.into + '|pour|para|de|d[\'\\u2019])\\s*([A-Z\\u00c0-\\u00dd][^\\s,.:()]*(?:[ -][^\\s,.:()]+){0,2})', 'g'), function (m, t) { for (t = t.split(' '); t.length && !town; t.pop()) if (CITY.test(t.join(' '))) town = t.join(' '); return m; });
      var more1 = (line.slice(0, D.at).match(/(?:^|[\s,(])\d{1,2} (?:nights?|adults?|people|child(?:ren)?|rooms?)(?![a-z])/gi) || []).map(function (x) { return x.replace(/^[\s,(]+/, ''); });
      if (town) line = 'hotels in ' + town + ', ' + line.slice(D.at).replace(/^\(|\)/g, '');
      if (town && more1.length) line = line.replace(/\s*:?\s*$/, '') + ', ' + more1.join(', ') + ':';
    }
    return line;
  }
  var MONW1 = '(?:jan(?:uary|vier)?|feb(?:ruary|rero)?|f\\u00e9v(?:rier)?|mar(?:ch|s|zo)?|apr(?:il)?|avr(?:il)?|abr(?:il)?|may|mai|mayo|june?|juin|junio|july?|juil(?:let)?|julio|aug(?:ust)?|ao\\u00fbt|ago(?:sto)?|sept?(?:ember|embre|iembre)?|oct(?:ober|obre|ubre)?|nov(?:ember|embre|iembre)?|dec(?:ember)?|d\\u00e9c(?:embre)?|dic(?:iembre)?|enero|ene)\\.?';
  var GLUED = new RegExp('(^|[^\\w])(\\d{1,2})(' + MONW1 + ')(20\\d\\d)(?!\\d)', 'gi'), GLUED2 = new RegExp('(^|[^\\w])(' + MONW1 + ')(\\d{1,2})(?=\\s*(?:st|nd|rd|th)?\\s*(?:$|[\\s,\\u2013\\u2014-]))', 'gi');
  var MONFIRST = new RegExp('(^|[\\s,;:(])(' + MONW1 + ')\\s+(?:de\\s+)?(20\\d\\d)\\s*[,:]\\s*(?:(?:from|the|du|del)\\s+)*(\\d{1,2})(?:st|nd|rd|th|er)?\\s*(?:-|\\u2013|\\u2014|to|au|al|a|through|until)\\s*(?:the\\s+)?(\\d{1,2})(?:st|nd|rd|th)?(?=\\s*(?:$|[,;:)(]))', 'gi');
  var STARTS = new RegExp('(^|[\\s,(])(?:starting|beginning)\\s+(?:on\\s+|from\\s+)?(?=(?:(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:day)?,?\\s+)?(?:' + MONW1 + '\\s+\\d|\\d{1,2}(?:st|nd|rd|th)?\\s+(?:of\\s+)?' + MONW1 + '|\\d{1,2}/\\d|20\\d\\d-\\d))', 'gi');
  function bareDay(a, b) {
    var first = (typeof L10N !== 'undefined' && !!L10N && !!TONGUES[L10N.lang]) || !/^(?:us|ph|jp|kr|cn|tw)$/.test(gl), D = +a, M = +b, y = today.getFullYear(), s;
    if (+a > 12 || (first && +b < 13)) { D = +a; M = +b; } else { D = +b; M = +a; }
    if (M < 1 || M > 12 || D < 1 || D > [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][M - 1]) return '';
    s = (M < 10 ? '-0' : '-') + M + (D < 10 ? '-0' : '-') + D; return (y + s < ymd(today) ? y + 1 : y) + s;
  }
  var BARE = '(\\d{1,2})[\\/.](\\d{1,2})(?![\\d\\/]|\\.\\d|\\s*(?:stars?|\\/))', NTS = '(\\d{1,2}|one|two|three|four|five|six|seven|une|deux|trois|quatre|cinq|una|dos|tres|cuatro|cinco)\\s+(?:nights?|nuits?|noches?)(?![a-z])';
  var SPAN0 = /(^|[\s,;:(])(?:(?:from|du|del)\s+)?(\d{1,2})\/(\d{1,2})\s*(?:-|\u2013|\u2014|\u2192|to|until|till|through|thru|au|al|a|\u00e0|hasta(?: el)?)\s*(?:(\d{1,2})\/)?(\d{1,2})(?![\d\/]|\.\d|\s*(?:stars?|nights?|nuits?|noches?|adults?|people|guests?)\b)/gi;
  function bareDays(l) {
    if (l.length > 2000 || /20\d\d/.test(l) || !/\d[\/.-]\d/.test(l)) return l;
    var spans = l.replace(SPAN0, function (m, p, a, b, c, d) {
      var i = bareDay(a, b), o = c ? bareDay(c, d) : i && i.slice(0, 8) + (+d < 10 ? '0' : '') + +d;
      if (!c && (!i || +i.slice(8) !== +b || +d <= +b || +d > 31)) return m;
      return i && o && i < o && between(i, o) < 31 ? p + i + ' to ' + o : m;
    });
    if (spans !== l) return spans;
    if (l.length > 300 || nextDate(l)) return l;
    var num = function (w) { return +w || { one: 1, une: 1, una: 1, trois: 3, tres: 3 }[w.toLowerCase()] || figure(w); }, stay = function (m, p, a, b, n) { var i = bareDay(a, b); n = num(n); return i && n > 0 && n < 31 ? p + i + ' to ' + addDays(i, n) : m; };
    var two = function (m, p, a, b, c, d) { var i = bareDay(a, b), o = bareDay(c, d); return i && o && i < o && between(i, o) < 31 ? p + i + ' to ' + o : m; };
    return l.replace(new RegExp('(^|[\\s,;:(])(?:(?:from|on|arriving|starting|le|du|el|del|desde el|\\u00e0 partir du)\\s+)?' + BARE + '\\s*(?:,|;|\\(|-|\\u2013|\\bx\\b|\\bfor\\b|\\bpour\\b|\\bpor\\b|\\bdurante\\b)?\\s*' + NTS + '\\)?', 'gi'), stay)
      .replace(new RegExp('(^|[\\s,;:(])' + NTS + '\\s*,?\\s*(?:from|on|starting|beginning|arriving|\\u00e0 partir du|d\\u00e8s le|le|desde el|a partir del|el|as of)?\\s*(?:on\\s+)?' + BARE, 'gi'), function (m, p, n, a, b) { return stay(m, p, a, b, n); })
      .replace(new RegExp('(^|[\\s,;:(])(?:arriv\\S*|check(?:ing)?[\\s-]*in|in|llega\\S*|llego|entrada|from)\\s*:?\\s*(?:on\\s+|le\\s+|el\\s+)?' + BARE + '\\s*[,;\\u2013\\u2014-]?\\s*(?:and\\s+|et\\s+|y\\s+)?(?:leav\\S*|depart\\S*|d\\u00e9part|check(?:ing)?[\\s-]*out|out|sal\\S*|to|until|till)\\s*:?\\s*(?:on\\s+|le\\s+|el\\s+)?' + BARE, 'gi'), two)
      .replace(/(^|[\s,;:(])(\d{1,2})-(\d{1,2})\s+(?:to|until|till|through|thru)\s+(\d{1,2})-(\d{1,2})(?![\d-])/gi, two)
      .replace(/(^|[\s,;:(])((?:from|starting|beginning|arriving|\u00e0 partir du|desde el)\s+(?:on\s+)?)(\d{1,2})\/(\d{1,2})(?![\d\/]|\.\d|\s*(?:stars?|\/|-|\u2013|to\b))/gi, function (m, p, w, a, b) { var i = bareDay(a, b); return i ? p + w + i : m; });
  }
  function dotted(l) {
    return l.replace(/(^|[^\d.])(\d{1,2})\.(\d{1,2})\.((?:20)?\d\d)(\s*(?:-|\u2013|\u2014|to|until|till|through|thru|au|al|bis)\s*)(\d{1,2})\.(\d{1,2})\.((?:20)?\d\d)(?![\d.]\d|\d)/gi, function (m, p, a, b, y, s, c, d, z) {
      var iso = function (yy, mm, dd) { yy = yy.length === 2 ? '20' + yy : yy; return +mm > 0 && +mm < 13 && +dd > 0 && +dd < 32 ? yy + (+mm < 10 ? '-0' : '-') + +mm + (+dd < 10 ? '-0' : '-') + +dd : ''; }, i = iso(y, b, a), o = iso(z, d, c), i2 = iso(y, a, b), o2 = iso(z, c, d);
      return i && o && i < o && between(i, o) > 45 && i2 && o2 && i2 < o2 && between(i2, o2) < 15 ? p + i2 + ' to ' + o2 : m;
    });
  }
  function plainDays(text) {
    return String(text || '').split('\n').map(function (l) {
      l = l.replace(/(^|[^\w.\/-])(20\d\d)(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(?![\d\w])/g, '$1$2-$3-$4');   // "20270514 to 20270516"
      l = l.replace(/,?\s*(?:\bfor\s+|\bpour\s+|\bpor\s+)?(?:\b\d|one|two|three|four|une?|deux|trois|una|dos|tres)\s*(?:or|ou|o|-|\u2013|to)\s*(?:\d|two|three|four|five|deux|trois|quatre|dos|tres|cuatro)\s+(?:nights?|nuits?|noches?)\b/gi, function (m, at) { return /\d$/.test(l.slice(0, at)) && /^\s*[-\u2013]/.test(m) ? m : ''; });   // "for 2 or 3 nights": how many is not said, so the check-out stays open
      if (/\d\.\d{1,2}\.\d\d/.test(l) && !LK.test(l) && !/https?:/.test(l)) l = dotted(l);
      if (/\d/.test(l) && !LK.test(l) && !/https?:/.test(l)) l = bareDays(l);
      if (!/\d/.test(l) || LK.test(l) || /https?:/.test(l)) return l;
      var x = l.replace(GLUED, '$1$2 $3 $4');
      if (/20\d\d/.test(x)) x = x.replace(GLUED2, '$1$2 $3');
      if (!nextDate(x)) return x.replace(MONFIRST, '$1$4-$5 $2 $3');
      return x.replace(MONFIRST, '$1$4-$5 $2 $3').replace(STARTS, '$1from ').replace(/(\d(?:st|nd|rd|th)?)\s+thru\s+/gi, '$1 through ').replace(/(20\d\d-\d\d-\d\d)\s+(?:au|al|a|\u00e0)\s+(?=20\d\d-\d\d-\d\d)/gi, '$1 to ')
        .replace(/\bchecking in\s+(?:on\s+)?([^,;:]*?\d[^;:]*?)\s+and\s+(?:checking\s+)?out\s+(?:on\s+)?(?=[^,;:]*\d)/i, 'check in $1, check out ')
        .replace(/(^|[\s,(])(one|two|three|four|five|six|seven|eight)\s+nights?(?=\s*(?:$|[,.;:)]|\s(?:from|in|at|for|on|after|before)\b))/gi, function (m, a, n) { return a + (/^one$/i.test(n) ? '1 night' : figure(n) + ' nights'); })
        .replace(/^(\W*)(?:week-?end|fin de semana)\s+(?=(?:du|del)\s+(?:[a-z\u00e0-\u00ff]+\s+)?\d{1,2}\s+(?:[a-z\u00e0-\u00ff.]+\s+)?(?:au|al)\s)/i, '$1');
    }).join('\n');
  }
  function told(text) {
    var A = tongueOf(text);
    TOLD = []; ONES = []; ownWords = {}; asWritten = text.replace(/[\u00a0\u202f]/g, ' '); HOTELISH = A.length ? HOTEL1 : HOTEL0; CITY = A.length ? CITY1 : CITY0;
    text = text.replace(/(^|[^A-Za-z])(Only) (YOU|You)(?=\s+[A-Z\u00c0-\u00dd]|\s*(?:$|[\n,;.)]))/g, function (m, p, a, b) { TOLD.push([a + b, a + ' ' + b]); return p + a + b; });
    text = counted(plainDays(text));
    if (!A.length) return comesGoes(text);
    var H = text.split('\n').filter(function (l) { return /;/.test(l) && !/\t|\|/.test(l); })[0], cols = H ? H.split(';').map(function (c) { return c.replace(/^"|"$/g, '').trim(); }) : [];
    if (cols.length > 1 && A.some(function (l) { return cols.filter(function (c) { return TONGUES[l].labels.some(function (b) { return new RegExp('^(?:' + b[0] + ')$', 'i').test(c); }); }).length > cols.length / 2; })) text = text.split('\n').map(function (l) { return l.split(';').length === cols.length ? l.replace(/;/g, '\t') : l; }).join('\n');
    return text.split('\n').map(function (line) {
      var x = comesGoes(line).split(/(\S*(?:https?:\/\/|www\.)\S+)/).map(function (p, k) { return k % 2 ? p : A.reduce(function (y, l) { return tellLine(y, TONGUES[l]); }, p); }).join('');
      if (x !== line) ownWords[plain1(x)] = line.trim();
      return x;
    }).join('\n').replace(/^([^\n:]*\S)((?:\n[ \t]*(?:[-*+\u2022][ \t]*)?(?:\*\*)?(?:Town|Dates|Nights|check-in|check-out)\b[^\n]*){2,})(?=\n|$)/gmi, function (m, name, rest) {
      var DAY = '(\\d{1,2} (?:' + EN12.join('|') + ')(?: 20\\d\\d)?|\\d{1,2}[./]\\d{1,2}[./]\\d{2,4})', at = function (w) { return (new RegExp(w + '[^\\d\\n]*' + DAY).exec(rest) || [])[1]; };
      var W = /Dates(?:\*\*)?:(?:\*\*)?\s*(\d[^\n]*)/.exec(rest), w = W && nextDate(W[1]);
      var town = (/Town(?:\*\*)?:(?:\*\*)?\s*([^\n*]+)/.exec(rest) || [])[1], a = at('check-in'), b = at('check-out');
      if (!town || !((a && b) || (w && w.days.length === 2)) || nextDate(name) || /^\W*(?:Dates|Town|Price|Nights|Guests|Here are|hotels in)\b/i.test(name)) return m;
      var one = name.replace(/\*\*|__/g, '').trim() + (has(name, town.trim()) ? '' : ', ' + town.trim()) + ', ' + (a && b ? a + ' to ' + b : W[1].slice(w.at, w.end));
      ownWords[plain1(one)] = ownWords[plain1(name)] || name.trim(); return one;
    }).replace(/^\W*Dates\b[^\n:]*:\s*(\d[^\n]*)\n\W*Town:\s*([^\n]+)$/mi, function (m, d, t) { return t.trim() + ', ' + d; }).replace(/^\W*Town:\s*([^\n]+)\n\W*Dates\b[^\n:]*:\s*(\d[^\n]*)$/mi, function (m, t, d) { return t.trim() + ', ' + d; }).replace(/^\W*Town:\s*([^\n:]+)(?=\n)/i, function (m, t) { return t.trim() + ':'; })
      .replace(/^(\W*hotels in [^\n:\d]+):?[ \t]*\n+\W*Dates\b[^\n:]*:\s*(\d[^\n]*?):?[ \t]*((?:\n+\W*(?:\d{1,2} (?:people|person|adults?|child(?:ren)?|bab(?:y|ies)|rooms?|nights?)[ \t]*(?:(?:,|and|et|y|[-\u00b7/+])[ \t]*)?)+(?=\n)){0,2})$/mi, function (m, t, d, who) { return t + ', ' + d + (who ? ', ' + who.replace(/\s+/g, ' ').trim() : '') + ':'; });
  }
  function plain1(x) { return x.replace(/\*\*|__|`|\|/g, '').replace(/^[\s#>*+\u2022-]+/, '').replace(/^\d{1,2}[.)]\s+/, '').replace(/\s+/g, ' ').trim(); }
  function own(x, name) {
    if (!x || !TOLD.length) return x;
    var whole = !name && ownWords[plain1(x)]; if (whole) return whole;
    x = x.replace(/^[\s.,;:)]+/, ''); if (name) x = x.replace(/^(?:et puis|puis|ensuite|et|y luego|luego|despu\u00e9s|y)\s+(?=[A-Z\u00c0-\u00dd])/, '');
    return x.split(', ').map(function (y) {
      for (var k = TOLD.length - 1; k >= 0 && asWritten.indexOf(y) < 0; k--) if (TOLD[k][0].length > 2 && y.indexOf(TOLD[k][0]) >= 0) y = y.split(TOLD[k][0]).join(TOLD[k][1]);
      return y;
    }).join(', ');
  }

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
  function thin(x) { return String(x || '').replace(/[^\S\n]{41,}/g, function (m) { return m.slice(0, 40); }).replace(/(?:[^\S\n]*\n){41,}/g, new Array(41).join('\n')); }
  function readLine(line) {
    line = thin(line); var iso = /,20\d\d-\d\d-\d\d,20\d\d-\d\d-\d\d$/.test(line), x = iso ? line : told(String(line || '')), r = bothOrders(function () { return { rows: [readOne(x)] }; }).rows[0];
    if (!iso) r.h = own(r.h, true);
    return r;
  }
  var HOUR = /^\W*(?:(?:today|yesterday|(?:mon|tues|wednes|thurs|fri|satur|sun)day)\W+(?:at\s+)?)?\d{1,2}:\d\d\s*(?:[ap]\.?m\.?)?\W*$/i, WHOAT = /^\s*[A-Z\u00c0-\u00dd][^\s\d,]*(?: [A-Z\u00c0-\u00dd][^\s\d,]*){0,2}\s+\[?\d{1,2}:\d\d(?:\s?[AP]M)?\]?\s*$/;
  var WHO2 = /^\s*\[?\d{1,2}:\d\d\s?(?:[AP]M)?\]?\s+[A-Z\u00c0-\u00dd][^\s\d,]*(?: [A-Z\u00c0-\u00dd][^\s\d,]*){0,2}\s*$|^\s*[A-Z\u00c0-\u00dd][^\s\d,]*(?: [A-Z\u00c0-\u00dd][^\s\d,]*){0,2},?\s+\[\d{1,2}[.\/]\d{1,2}[.\/]\d{2,4},?\s+\d{1,2}:\d\d(?::\d\d)?(?:\s?[AP]M)?\]:?\s*$/;
  var SITE2 = new RegExp('^\\s*(?:(?:www\\.)?' + SITEW + '|or|and|vs\\.?|versus)\\s*$', 'i'), FURN = /^\W*(?:(?:begin )?(?:forwarded|original) message|\S+(?: \S+)? (?:sent|shared) an? (?:link|attachment|photo)|you replied to .*|\S+(?: \S+)? replied to you|seen by .*|(?:media|image|video|audio|sticker|gif|document|photo) omitted|attached: .*|(?:this message was|you) deleted(?: this message)?|missed (?:voice|video) call.*|delivered|edited)\W*$/i;
  var PAGE1 = /\s*\((?:updated|new) prices[^()\n]*\)/i, PAGE2 = new RegExp('^([^|\\t]*[^|\\s])\\s+[-\\u2013\\u2014|]\\s+(?:Booking\\.com|Expedia(?:\\.[a-z.]+)?|Hotels\\.com|Agoda(?:\\.com)?|Trip\\.com|Tripadvisor|KAYAK|trivago|Priceline|Orbitz|Travelocity|Hotwire|Google (?:hotels|maps|travel))\\s*$', 'i');
  var SIGNS = /^\W*(?:thanks|thank you|many thanks|cheers|best|(?:kind |best |warm )?regards|sincerely|love|xo+)(?: so much| again)?\s*,\s*$/i;
  function blocks(lines) {
    var full = lines.map(function (l, k) { return l.trim() ? k : -1; }).filter(function (k) { return k >= 0; }), out = [], N = full.length;
    var NONAME = /^(?:phase|stop|leg|part|stay|week|segment|section|etappe|\u00e9tape|etapa)\s*#?\s*\d+$/i, nightly = false;
    var head1 = function (l) {
      var p = l.replace(/\*\*|__/g, '').replace(/^[\s\u2190-\u2bff\ufe0f\u200d\ud800-\udfff]*(?:#{1,6}\s+)?[\s\u2190-\u2bff\ufe0f\u200d\ud800-\udfff]*/, '').trim(), y = p.replace(/\s*[([]\s*\d+\s*(?:nights?|nts?)\s*[)\]]\s*:?$|\s*[,\u2013\u2014:-]\s*\d+\s*(?:nights?|nts?)\s*:?$/i, '').replace(/^(?:\d{1,2}[.)]\s+|(?:phase|stop|leg|part|stay|week|segment|\u00e9tape|etapa)\s*#?\s*\d+\s*[:.\u2013\u2014-]\s*)(?=\S)/i, function (m) { return /^\d/.test(m) && !townOnly(p.slice(m.length).replace(/\s*[([].*$/, '')) ? m : ''; });
      nightly = /\d\s*(?:nights?|nts?)\W*$/i.test(p) && y !== p; return y;
    };
    var town = function (l) {
      var p = head1(l), nt = nightly; if (NONAME.test(p)) return p; if (nt && p.length > 2 && p.length < 30 && /^[A-Z\u00c0-\u00dd]/.test(p) && !HOTELISH.test(p) && !HOUSES.test(p) && !EVENT.test(p) && !/\d/.test(p)) return townOnly(p) || p; if (!p || p.length > 40 || /^(?:[-*+\u2022]|\d{1,2}[.)])\s/.test(p) || HOTELISH.test(p) || HOUSES.test(p) || EVENT.test(p) || readOne(l).found.length) return '';
      return townOnly(p) || placeOf(p);
    }, bare = function (l) { var q = l === undefined ? null : readOne(l); return !!q && !q.h && q.found.length > 0; };
    if (N > 3 && !readOne(lines[full[0]]).found.length && (HOTELISH.test(lines[full[0]]) || HOUSES.test(lines[full[0]])) && town(lines[full[1]]) && bare(lines[full[2]])) return lines;   // the hotel comes first: the days are its own
    var D = full.map(function (k, a) { return bare(lines[k]) ? a : -1; }).filter(function (a) { return a >= 0; }), all = D.length > 1 && D[D.length - 1] < N - 1 && D.every(function (a) { var n = a < N - 1 && readOne(lines[full[a + 1]]); return a > 0 && !!town(lines[full[a - 1]]) && n && !n.found.length && HOTELISH.test(n.h); });
    for (var a = 0; a < N - 2; a++) {
      var l0 = lines[full[a]], t = town(l0), big = /^\s*(?:#{1,6}\s|\*\*|__)/.test(l0); if (!t || !(big || !a || all || !lines[full[a] - 1].trim())) continue;   // under a hotel it is that hotel's own town
      var bare1 = function (l) { return l.replace(/^\s*([*_])(?![\s*_])(.*[^\s*_])\1\s*$/, '$2').replace(/^[\s\u2190-\u2bff\ufe0f\u200d\ud800-\udfff]+(?=[A-Za-z\d])/, ''); }, q = readOne(bare1(lines[full[a + 1]])), w = readOne(lines[full[a + 2]]), d = null, n = 2;
      if (q.i && q.o && !q.table && (!q.h || (CHAT.test(q.h) && !HOTELISH.test(q.h)))) d = [q.i, q.o]; else if (q.lab === 'in' && w.lab === 'out' && !q.h && !w.h && q.found.length === 1 && w.found.length === 1) { d = settle([q.found[0], w.found[0]]); n = 3; }
      var h = d && d[0] && d[1] > d[0] && full[a + n] !== undefined ? readOne(lines[full[a + n]]) : null;
      if (h && h.h && !h.found.length && !h.lab && (HERE[t.toLowerCase()] === 1 ? !townOnly(lines[full[a + n]]) : !town(lines[full[a + n]])) && !bare(lines[full[a + n + 1]]) && (big || townOnly(t) || NONAME.test(t) || HOTELISH.test(h.h))) out.push({ at: full[a], to: full[a + n - 1], s: NONAME.test(t) ? d[0] + ' to ' + d[1] : '### ' + t + ' (' + d[0] + ' to ' + d[1] + ')', sure: /\bnights?\W*$/i.test(l0) || NONAME.test(t) });
    }
    if ((out.length < 2 && !out.some(function (x) { return x.sure; })) || !lines.some(function (l) { return HOTELISH.test(l) || HOUSES.test(l); })) return lines;
    return lines.map(function (l, k) { var b = out.filter(function (x) { return k >= x.at && k <= x.to; })[0]; return !b ? l : k === b.at ? b.s : ''; });
  }
  var ASKW = new RegExp('^(?:' + ('please|pls|plz|price|prices|priced|pricing|can|could|would|will|you|u|mind|check|checking|compare|comparing|comparison|find|finding|get|getting|give|show|tell|let|know|look|looking|up|see|pull|run|quote|quotes|quick|help|me|us|i|we|id|im|ive|ill|wed|were|weve|well|lets|want|wanted|need|like|love|to|the|a|an|of|for|at|on|in|from|with|between|and|or|vs|versus|against|than|either|both|also|then|too|what|whats|which|how|much|is|are|am|do|does|be|it|its|this|that|these|those|cost|costs|costing|rate|rates|room|rooms|nightly|per|each|night|nights|hey|hi|hello|thanks|thank|thx|cheers|so|just|only|my|our|wife|husband|partner|friend|friends|kid|kids|child|children|adult|adults|people|persons?|guest|guests|couple|family|stay|staying|sleep|sleeping|book|booking|booked|considering|decide|deciding|choose|choosing|pick|picking|torn|thinking|about|down|narrowed|have|got|cheaper|better|cheapest|best|lowest|good|total|totals|hotel|hotels|option|options|two|three|four|five|six|one|dates?|when|now|today|currently|current|trying|figure|out|going|go|by|double|single|twin|appreciate|appreciated|elsewhere|anywhere|lower|available|expensive|cheap|she|he|they|likes?|liked|wants|prefers?|loves?|loved|mom|dad|sister|brother|boss|mon|ma|mari|femme|moi|pr\u00e9f\u00e8re|pr\u00e9f\u00e9rons|aime|aimons|adore|plaisent|nos|gustan?|me|mi|marido|mujer|esposa|esposo|yo|prefiero|prefiere|preferimos|anniversary|birthday|honeymoon|wedding|weekend|getaway|vacation|holidays?|reunion|if|ok|okay|there|any|as|well|' +
    'necesito|necesitamos|quiero|queremos|quisiera|busco|buscamos|precio|precios|tarifa|tarifas|del?|el|la|los|las|y|o|para|por|favor|con|en|entre|estoy|estamos|dudando|dudo|dudamos|cu\u00e1nto|cuanto|cuesta|cuestan|vale|valen|somos|adultos?|personas?|noches?|gracias|hola|me|nos|puedes|podr\u00edas|decirme|dime|comparar|mirar|saber|un|una|al?|habitaci\u00f3n|habitaciones|entrada|salida|del|desde|hasta|fechas?|' +
    'hotels?|h\u00f4tels?|chambres?|je|jh\u00e9site|h\u00e9site|h\u00e9sitons|week-end|weekend|serons|nous|on|cherche|cherchons|voudrais|voudrions|veux|aimerais|aimerions|besoin|conna\u00eetre|savoir|dune|une|nuits?|personnes?|prix|tarif|tarifs|du|des|le|les|et|ou|pour|avec|entre|combien|co\u00fbtent?|co\u00fbte|sommes|est|adultes?|personnes?|nuits?|merci|bonjour|salut|pouvez|peux|pourriez|tu|vous|moi|conna\u00eetre|avoir|donner|comparer|regarder|chambre|chambres|dans|\u00e0|au|aux|svp|stp|deux|trois|dos|tres|check-in|check-out|decir|cu\u00e1l(?:es)?|ser\u00eda|dar|pas[ae]r|savoir|dire|(?:pouvez|pourriez)-vous|(?:peux|pourrais)-tu|ages?|aged|years?|old|yo|a\u00f1os|ans|ni\u00f1os?|enfants?') + ')$', 'i');
  var ASKED1 = /(?:^|[^a-z])(?:cheaper|elsewhere|available|expensive|please|pls|can|could|would|price[sd]?|pricing|cost|costs|compare|comparing|check|find|need|want|looking|decid\w+|choos\w+|consider\w+|torn|rates?|how|what|which|staying|(?:we|i)(?:'|\u2019)?(?:re|m| are| am) at|necesit\w+|quier\w+|quer\w+|quisiera|busc\w+|precios?|cu\u00e1nto|puedes|podr\u00edas|cherch\w+|voudr\w+|prix|tarifs?|combien|pouvez|peux|pourriez|comparar|comparer|decir|dud\w+|likes?|prefers?|loves?|wants|gustan?|prefier\w+|pr\u00e9f\u00e8re|pr\u00e9f\u00e9rons|aime|aimons|plaisent|j'h\u00e9site|h\u00e9sit\w+)(?![a-z])/i;
  function asked(line) {
    if (line.length > 400 || LK.test(line) || /[|\t]|\*\*|https?:|^\s*(?:[-*+\u2022#]|\d{1,2}[.)])\s/.test(line) || !ASKED1.test(line)) return null;
    var r = readOne(line), x = line.replace(/\u2019/g, "'").replace(/\bd'(?=\d)/g, ''), d, k = 0, N = [], cur = null, glue = [], town = '', ok = true, two = /^[A-Z\u00c0-\u00dd]/;
    if ((r.found.length || r.odd) && !(r.i && r.o)) return null;
    if (split(line).length > 1) return null;
    while (k++ < 4 && (d = nextDate(x))) x = x.slice(0, d.at) + ' ; ' + x.slice(d.end);
    x = x.replace(/\s;\s*(?:-|\u2013|\u2014|to|until|through|thru|till)\s*(?=;\s)/gi, ' ; ').replace(/;\s+(\d{1,2})[\s-]+nights?/i, '; ');
    var W = x.replace(/\b(vs|St|Mt|Ft|[A-Z])\.(?=\s)/g, '$1\u0002').replace(/([,;:?!()"\u201c\u201d\u00bf\u00a1\/]|\.(?=\s|$)|\s[-\u2013\u2014](?=\s))/g, ' $1 ').trim().split(/\s+/).map(function (w) { return w.replace('\u0002', '.'); });
    var close = function () { if (cur) { while (cur.w.length && (SMALL.test(cur.w[cur.w.length - 1]) && !two.test(cur.w[cur.w.length - 1]))) cur.w.pop(); N.push(cur); cur = null; glue = []; } };
    W.forEach(function (w, j) {
      if (!ok) return;
      var next = W[j + 1] || '', plain = w.replace(/^[ld]'(?=[A-Z\u00c0-\u00dd])/i, ''), bare = w.replace(/['.]/g, '');
      if (cur) {
        if (/^\d+[a-z]*$/.test(w) && (!ASKW.test(next) || /^(?:and|or|y|o|et|ou|vs|in|at|for|en|\u00e0)$/i.test(next))) { cur.w.push(w); return; }
        if (two.test(w) && !(ASKW.test(bare) && !/^(?:The|Hotel|H\u00f4tel|La|Le|El|A|U)$/.test(w))) { cur.w.push(w); return; }
        if (w === '&' && two.test(next)) { cur.w.push(w); return; }
        if (/^and$/i.test(w) && /^(?:suites|spa|casino|resort|residences?|towers?|conference)$/i.test(next)) { cur.w.push(w); return; }
        if (!/^(?:and|in|y|et|&|to|a|e|le|les|el|los|las)$/i.test(w) && SMALL.test(w) && (two.test(next) || (/^(?:the|la|le|las|los)$/.test(next) && two.test(W[j + 2] || '')))) { cur.w.push(w); return; }
        if (/^the$/.test(w) && /^(?:at|on|of|by)$/.test(W[j - 1]) && two.test(next)) { cur.w.push(w); return; }
        close();
      }
      if (/^[,;:?!.()"\u201c\u201d\u00bf\u00a1\/&+-]$|^[\u2013\u2014]$/.test(w)) { glue.push(w); return; }
      if (/^\d{1,2}$/.test(w) && !two.test(next) && (ASKW.test(next.replace(/['.]/g, '')) || (/^[),]$/.test(next) && N.length))) { glue.push(w); return; }
      if (two.test(plain) && (!ASKW.test(bare) || (w === 'Four' && next === 'Seasons') || (/^(?:the|le|la|el|h[o\u00f4]tel|w|a)$/i.test(bare) && two.test(next) && (j > 0 || /^(?:h[o\u00f4]tel|w)$/i.test(bare)))) || (/^\d+[a-z]*$/.test(w) && two.test(next))) { cur = { w: [plain], glue: glue.slice() }; if (/^(?:in|\u00e0|en|a|at)$/i.test(glue[glue.length - 1] || '') && (/^in$/i.test(glue[glue.length - 1]) ? N.length || townOnly(plain) || /hotel|room|place|stay/.test(glue.slice(-2)[0] || '') : townOnly(plain))) cur.town = true; return; }
      if (ASKW.test(bare)) { glue.push(w.toLowerCase()); return; }
      ok = false;
    });
    close(); if (!ok || !N.length) return null;
    var end1 = N[N.length - 1]; if (N.length > 1 && end1.glue.join('') === ',' && townOnly(end1.w.join(' '))) end1.town = true;   // "l'H\u00f4tel Carlton, Lyon"
    if (N[N.length - 1].town) { town = N.pop().w.join(' '); if (HOTELISH.test(town) || !PLACE.test(town)) return null; }
    if (!town && N.length > 1) { var T1 = N.filter(function (n) { return n.town; }), t1 = T1.length === 1 ? T1[0].w.join(' ') : ''; if (t1 && townOnly(t1)) { town = t1; N = N.filter(function (n) { return !n.town; }); N[0].glue = []; } }
    if (!N.length || N.some(function (n) { return n.town; })) return null;
    var L = N.map(function (n, j) {
      var h = n.w.join(' '), the = /^(?:the|le|la|el)$/i.test(n.glue[n.glue.length - 1] || '');
      n.house = isHouse(h) || (HOTELISH.test(h) && n.w.length === 1 && the) || CHAINED.test(h);
      n.fine = (the || !townOnly(h)) && !EVENT.test(h) && !OCCASION.test(h) && !TIMEOF.test(h) && !hard(h) && (n.house || the || /^The\s/.test(h) || n.w.length > 1) && (!j || n.glue.every(function (g) { return (g === 'to' && /compar/.test(N[0].glue.join(' '))) || /^(?:and|&|\+|i|he|she|they|we|my|wife|husband|mom|dad|sister|brother|friend|likes?|wants?|prefers?|loves?|moi|je|mon|ma|mari|femme|pr\u00e9f\u00e8re|aime|yo|mi|marido|mujer|esposa|prefiero|prefiere|and|or|vs\.?|versus|the|at|also|with|against|than|about|how|,|\?|\/|y|o|et|ou|el|la|le|l|del|de|du|d)$/i.test(g); }));
      return the && !n.house && !/^the\s/i.test(h) ? (/^the$/i.test(n.glue[n.glue.length - 1]) ? 'The ' : n.glue[n.glue.length - 1].replace(/^./, function (c) { return c.toUpperCase(); }) + ' ') + h : h;
    });
    if (!N.some(function (n) { return n.house; }) || !N.every(function (n) { return n.fine; })) return null;
    if (N.length === 2 && N[1].glue.join('') === ',' && !(N[0].house && N[1].house)) return null;   // "The Standard, High Line" is one
    return L.map(function (h) { return h + (town && !has(h, town) ? ', ' + town : '') + (r.i && r.o ? ', ' + r.i + ' to ' + r.o : ''); });
  }
  var LIKED = /^\W*(?:the\s+)?(?:hotels|places|options|ones)\s+(?:that\s+)?(?:we|i)(?:(?:'|\u2019)?(?:re|m| are| am))?\s+(?:really\s+)?(?:like|liked|love|want|found|considering|looking at|have in mind)\W*$/i;
  var GENERAL = /^[\W_]*(?:(?:hotel|h[o\u00f4]tel|stay|option)|(?:(?:my|our|your|the|top|best|recommended|suggested|possible|mes|nos|les|mis|nuestros|los)\s+)?(?:hotels|h[o\u00f4]tels|hoteles|options|opciones|stays|accommodations?|alojamientos?|h[e\u00e9]bergements?|lodging|short\s?list|list|liste|lista|picks|choices|candidates))[\W_]*$/i;
  var CHECKIN = /\bcheck(?:ing)?[ -]?in(?:to)?(?:\s+(?:at|to))?:?\s+(?:the\s+(?=[A-Z]))?([A-Z\u00c0-\u00dd\d][^,;.()]*)/i, GOHOME = /\b(?:check(?:ing)?[ -]?out|(?:fly|flight|drive|train|travel|head|go|return|back|bus|ferry)(?:ing)?\s+(?:back\s+)?home|depart\w*|leave|home)\b/i;
  var ONWAY = /^\W*(?:(?:early|late|morning|afternoon|evening|then)\W+)*(?:arriv\w*|land\w*|fly\w*|flights?|driv\w*|trains?|bus|ferry|taxi|transfer|depart\w*|leav\w*|return\w*|travel\w*|head\w*|check\w*|pick up|drop off|free (?:day|time)|explor\w*|sightseeing|tour|visit\w*|walk\w*|beach|lunch|dinner|breakfast|home)\b/i;
  var SAIDFIRST = new RegExp('^(\\W*(?:\\d{1,2}[.)]\\s+)?)(?:\\*\\*|__)?((?:(?:our|my|the|your)\\s+)?(?:(?:best|top|most|good|great|ideal|perfect|for|if|with|near|close|first|second|third|\\d(?:st|nd|rd|th))\\b[^:*|]{0,40}|(?:' + 'budget|luxury|luxe|lujo|mid[ -]?range|mid[ -]?tier|boutique|beachfront|beach|oceanfront|waterfront|historic|heritage|modern|contemporary|downtown|midtown|uptown|family|family[ -]friendly|romantic|couples|cheap|cheaper|cheapest|splurge|value|classic|trendy|hip|central|quiet|back-?up|alternative|alternate|wild ?card|favou?rite|upscale|upper[ -]?mid(?:scale|range)|affordable|moderate|high[ -]end|economy|econ[o\u00f3]mico|[e\u00e9]conomique|design|business|airport|city cent(?:er|re)|cent(?:er|re|ro)|old town|ski[ -]in(?:/ski[ -]out)?|pool|spa|charme|milieu de gamme|gama media|also|maybe|pick|choice|runner[ -]?up|winner|r\u00e9serv\u00e9|d\u00e9j\u00e0 r\u00e9serv\u00e9|\u00e0 voir aussi|reservado|ya reservado|alternativas?|booked|already booked|current|current(?:ly)? book(?:ed|ing)|considering|also considering|alternatives?|options?' + ')(?:\\s+(?:pick|choice|option|stay|hotel|one|friendly))?))\\s*:\\s*(?:\\*\\*|__)?\\s*(?=\\S)', 'i');
  var TIER = /^[^a-z0-9\u00c0-\u024f]*(?:(?:budget|luxury|mid[ -]?range|mid[ -]?tier|splurge|upscale|affordable|moderate|high[ -]end|economy|boutique|value|premium)(?:[ -]friendly)?|(?:petit|moyen|gros) budget|(?:haut|milieu|entr\u00e9e) de gamme|luxe|[\u00e9e]conomiques?|coups? de coeur|econ[o\u00f3]micos?|lujo|gama (?:alta|media|baja)|(?:family|budget|kid|pet)[ -]friendly|(?:our\s+|my\s+|the\s+)?(?:(?:best|good|great) (?:value|location|for (?:families|couples|kids|groups))|top picks?|runners?[ -]up|back-?ups?))(?:\s+(?:picks?|choices?|options?|stays?|hotels?|tier))?[^a-z0-9\u00c0-\u024f]*$/i;
  function saidFirst(line, at, all) {
    if (line.length > 400 || /[|\t]/.test(line) || LK.test(line)) return line;
    var m = SAIDFIRST.exec(line), rest, first; if (!m) return line;
    rest = line.slice(m[0].length); first = tidy(rest.replace(/\*\*|__/g, '').split(/\s*[,;(]\s*|\s[-\u2013\u2014/]\s|\.\s/)[0]);
    if (all.some(function (x, k) { return k !== at && has(x, first); })) return line;   // a closing word about a hotel that is in the list already
    return townOnly(first) || !(isHouse(first) || strong(first) || (/^The\s[A-Z]/.test(first) && titled(first)) || (titled(first) && isName(first, true) && /,\s/.test(rest) && isHouse(tidy(rest.split(/,\s+/)[1])))) ? line : (/^\W*$/.test(m[1]) ? m[1].replace(/[*_]+$/, '') : m[1]) + (/^\W*\*\*/.test(line) && !/\*\*/.test(rest) ? '**' + first + '**' + rest.slice(rest.indexOf(first) + first.length) : rest);
  }
  function houseIn(p) { return (p.match(/[A-Z\u00c0-\u00dd\d][^\s,;:/?!.]*(?:\s+(?:[A-Z\u00c0-\u00dd\d&][^\s,;:/?!.]*|of|the|at|de|la|del|du|des|on|by))*/g) || []).filter(function (f) { return isHouse(tidy(f)) || /^The\s[A-Z]/.test(f); }); }
  function morePairs(x) { var c = 0, d; while (c < 2 && (d = nextDate(x))) { c += d.days.length; x = x.slice(d.end); } return c > 1 && !!nextDate(x); }   // days of a second stay behind the first two
  function lineUp(x) {
    if (x.length > 400 || LK.test(x) || /[|\t]|\*\*/.test(x)) return [x];
    var P, D, own2 = function (p) { var r = readOne(p); return r.i && r.o; }, m, L;
    P = x.split(/\s*;\s+|\s+\/\s+/); if (P.length > 1 && P.every(own2)) return P;
    P = x.split(/(?:^|\s+)\(?([1-9])[.)]\s+(?=[A-Z\u00c0-\u00dd])/); if (P.length > 4 && !WORDS.test(P[0]) && P.every(function (p, k) { return k % 2 === 0 || +p === (k + 1) / 2; })) {
      L = P.filter(function (p, k) { return k && k % 2 === 0; }); m = readOne(L[L.length - 1]);
      if (L.slice(0, -1).every(function (p) { return !nextDate(p); }) && (!nextDate(L[L.length - 1]) || (m.i && m.o && m.h))) return L.map(function (p, k) { return (k === L.length - 1 && m.i ? m.h : p.replace(/[\s,;]+(?:and|or)?$/, '')) + (m.i && m.o ? ', ' + m.i + ' to ' + m.o : ''); });
    }
    P = x.replace(/\.,\s*(?=\d+ adults?\b)/, '. ').replace(/([a-z])\.\s+(?=\d+ (?:adults?|people|guests?|nights?|rooms?)\b)/g, '$1. For ').replace(/\b(St|Mt|Ft|Dr|Mr|Mrs|No|vs|Ave|Blvd|Rd|approx|incl|[A-Z])\.(?=\s)/g, '$1\u0002').split(/([.!?])\s+(?=[A-Z\u00c0-\u00dd\u00bf\u00a1])/); L = [];
    for (var k = 0; k < P.length; k += 2) L.push((P[k] + (P[k + 1] === '.' ? '' : P[k + 1] || '')).replace(/([a-z\u00c0-\u024f\d])\.\s*$/, '$1').replace(/\u0002/g, '.'));
    if (L.length < 2 || L.length > 6 || several(x)) return [x];
    D = L.filter(function (p) { return nextDate(p); }); if (D.length === 1 && /^\W*(?:we|i)(?:['\u2019](?:ve|re|m|d))?\s+(?:[a-z]+\s+){1,4}/.test(D[0].replace(/^\W*(?:We|I)/, function (w) { return w.toLowerCase(); })) && own2(D[0]) && !morePairs(D[0]) && namesIn(D[0]).length === 1 && L.every(function (p) { return alone(p, namesIn(D[0])[0]); }) && L.every(function (p) { return namesIn(p).length === (p === D[0] ? 1 : 0) && (p === D[0] || !HOTELISH.test(p.replace(/\bhotels?\b/g, ''))); })) { m = readOne(D[0]); P = placeIn(D[0])[0]; return [namesIn(D[0])[0] + (P && !has(namesIn(D[0])[0], P) ? ', ' + P : '') + ', ' + m.i + ' to ' + m.o].concat(L.filter(function (p) { return p !== D[0] && /\d/.test(p); })); }
    L = L.filter(function (p) { return nextDate(p) || HOTELISH.test(p) || HOUSES.test(p) || namesIn(p).length || LK.test(p) || /\d/.test(p); });   // "It has fireplaces and a garden."
    if (L.length < 2) return [x];
    D = L.filter(function (p) { return nextDate(p); }); if (D.length !== 1 || !own2(D[0]) || morePairs(D[0]) || houseIn(D[0].replace(/^[^,]*\btrip\b/i, '')).length || !L.some(function (p) { return p !== D[0] && houseIn(p).length; })) return [x];
    m = readOne(D[0]); P = townOnly(m.h) || placeIn(D[0])[0] || townOnly(((/\b(?:in|to|about|for)\s+([A-Z][^,.\d]*?)(?=\s*(?:,|\d|$|from\b|on\b|for\b|[A-Z][a-z]{2,8}\s+\d))/.exec(D[0]) || [])[1] || '')) || townOnly(((/^\W*([A-Z][^,\d]*?)\s+(?:trip|weekend|stay)\b/.exec(D[0]) || [])[1] || ''));
    return [(P ? P + ', ' : '') + m.i + ' to ' + m.o].concat(L.filter(function (p) { return p !== D[0]; }).map(function (p) { var N3 = SAYS.test(p) ? namesIn(p) : []; return N3.length === 1 && !several(p) && alone(p, N3[0]) ? N3[0] : houseIn(p).length === 1 && titled(tidy(p.replace(/[?!.]+$/, ''))) ? p.replace(/[?!.]+$/, '') : /\?$/.test(p) && titled(p) ? p.replace(/\?+$/, '') : p.replace(/^(?:(?:[Ww]e(?:'|\u2019)?re\s+|[Ww]e are\s+|I(?:'|\u2019)?m\s+)?(?:[Ss]taying|[Ll]ooking|[Ss]leeping)\s+at|(?:We|I)\s+(?:(?:really|also)\s+)?(?:like|love|prefer|want|have|found|shortlisted|picked|are considering|am considering))\s+(?=[A-Z])/, 'Hotels: ').replace(/^(Hotels: )(?!.*[,/]|.*\b(?:or|and)\b)/, ''); }).filter(function (p) { return !/^For \d+ (?:adults?|people|guests?|nights?|rooms?)\W*$/.test(p); }));
  }
  function townsHere(L) {
    var B = [[]], T1, only = function (x) { var r = readOne(x); return r.i && r.o && !r.h && !LK.test(x); };
    L.forEach(function (x) { if (x.trim()) B[B.length - 1].push(x); else if (B[B.length - 1].length) B.push([]); });
    B = B.filter(function (b) { return b.length > 2 && only(b[1]) && !nextDate(b[0]) && !b.slice(2).some(only); });
    T1 = B.map(function (b) { return tidy(plainName(b[0])).replace(/[\s:]+$/, ''); });
    if (T1.length < 2 || !T1.some(function (t) { return townOnly(t); }) || T1.some(function (t) { return HOTELISH.test(t) || HOUSES.test(t) || t.split(/\s+/).length > 3 || !/^[A-Z\u00c0-\u00dd]/.test(t) || /\d/.test(t) || CHAINED.test(t); })) return {};
    var out = {}; T1.forEach(function (t) { out[t.toLowerCase()] = 1; }); return out;
  }
  function byDays(L) {
    var X = L.filter(function (x) { return x.trim(); }), day = function (x) { var r = readOne(x); return r.i && !r.o && !r.h && !LK.test(x) ? r.i : ''; };
    if (X.length < 5 || X.length % 2 === 0) return null;
    for (var k = 0; k < X.length; k++) { var d = day(X[k]); if (k % 2 ? d || nextDate(X[k]) || LK.test(X[k]) || !(isHouse(plainName(X[k])) || /^\W*The\s[A-Z]/.test(X[k])) : !d || (k && d <= day(X[k - 2]))) return null; }
    return X.filter(function (x, k) { return k % 2; }).map(function (x, k) { return plainName(x) + ', ' + day(X[2 * k]) + ' to ' + day(X[2 * k + 2]); });
  }
  function diary(L) {
    var day = '', open1 = null, S = [], ok = true, days = 0;
    L.forEach(function (line) {
      if (!ok || !line.trim()) return;
      if (LK.test(line) || /[|\t]/.test(line)) { ok = false; return; }
      var r = readOne(line), d = nextDate(line), rest = line, m, h;
      if ((r.odd && !r.i) || (r.i && r.o)) { ok = false; return; }
      if (d) { if (!r.i || nextDate(line.slice(d.end))) { ok = false; return; } if (day && r.i <= day) { ok = false; return; } day = r.i; days++; rest = (line.slice(0, d.at) + ' ' + line.slice(d.end)).replace(/^[\s,:;\u2013\u2014-]+|[\s,:;\u2013\u2014-]+$/g, ''); if (!WORDS.test(rest)) return; }
      rest = rest.replace(/^\W*day\s*#?\d+\b[\s():.,\u2013\u2014-]*/i, '');
      m = CHECKIN.exec(rest); if (!m && (h = /^\W*(?:arriv\w*|mov(?:e|ing)|switch(?:ing)?)(?:\s+(?:to|at|in))?[\s,:]+(.*)$/i.exec(rest)) && HOTELISH.test(h[1]) && !/[,;.]|\s(?:and|or|then)\s/i.test(h[1])) m = h;
      if (/^\W*(?:\d|one|two|three|four)\s+(?:adults?|people|guests?|persons?|kids?|children)\W*$/i.test(rest) || (!day && !m && /^\W*(?:\S+\s+){0,4}(?:trip|itinerary|plan|travel|holiday|vacation)\W*$/i.test(rest))) return;
      if (day && !m && !ONWAY.test(rest) && !HOTELISH.test(rest) && !HOUSES.test(rest) && !/\b(?:stay\w*|overnight|sleep\w*|mov\w+|switch\w*|chang\w+|nights?|to)\b/i.test(rest)) return;   // "Day 2: Forsyth Park, Bonaventure Cemetery"
      if (!day || !(m || ONWAY.test(rest))) { ok = false; return; }
      if (open1 && (m || GOHOME.test(rest))) { if (day <= open1.i) { ok = false; return; } open1.o = day; open1 = null; }
      if (!m) return;
      h = plainName(m[1].replace(/\s+(?:hotel\s+)?(?:for|at|around|by|from)\s+[\da-z].*$/, '')); if (/\bthe\s+$/i.test(rest.slice(0, rest.indexOf(m[1])))) h = 'The ' + h;
      if ((!(isName(h, true) && titled(h)) && !(HOTELISH.test(h) && h.indexOf(' ') > 0 && h.split(' ').length < 6 && !/[A-Z]/.test(line) && !hard(h))) || townOnly(h)) { ok = false; return; }
      open1 = { h: h, i: day, o: '' }; S.push(open1);
    });
    return ok && S.length && !open1 && days > 1 ? S.map(function (s) { return s.h + ', ' + s.i + ' to ' + s.o; }) : null;
  }
  var CROSSED = [];   // "\u274c Loews Minneapolis" beside lines with a tick: no row, but the page names it
  var FAC1 = /^(?:the\s+)?(?:suites?|spa|casinos?|resorts?|residences?|towers?|villas?|cottages?|cabins?|golf|clubs?|conference|convention|restaurants?|bars?|breakfast|pool|beach|marina|lofts?|apartments?|gardens?|bistro|winery|vineyards?|kitchen|rooms?|events?|retreat|wellness|bungalows?|studios?|ranch|farm|lounge|brewery|gallery|(?:hotel|inn|lodge)$)\b(?!\s+(?:[A-Z]\S*\s*)*\b(?:Hotel|Inn|Resort)\b)/i;
  var MORE1 = /^(?:nice|too|cheaper|booked|reserved|held|saved|instead|also|looks?|seems?|sounds?|good|great|better|already|maybe|perhaps|possibly|considering|are|our|hold|on|hotels?|staying|torn|friends?|told|recommended|people|same|dates?|nights?|cute|lovely|pretty|tempting|interesting|closer|bit|more|less|than|but|although|though|while|currently|usually|really|wants?|likes?|prefers?|wife|husband|partner|son|daughter|mom|dad|sister|brother|friend|both|or|and|with|versus|vs|save|right|now|here|there|hesitating|debating|wondering|if|whether|still|think|thinking|of|heard|noticed|saw|found|spotted|short|list|shortlist|shortlisted|far|alternatives?|nearby|considered|looked|quote|quoted|offered|offer|part|partons|partir|va|allons|on|\u00e0|heard|settled|leaning|toward|towards|main|conference|venue|watch|track|keep|eye|follow|costs?|worth|more|less|expensive|elsewhere|anyone|somewhere|finalists?|candidates?|final|favou?rites?|(?:le|la)?quel(?:le)?s?|est-ce|moins|plus|cher|que|qu|bien|aussi|mais|soit|sinon|lair|jaime|jaimerais|a|ce|cest|comparons|hesite|h\u00e9sitant|pense|pensons|vu|m\u00e1s|barat[oa]|pero|tambi\u00e9n|parece|parecen|bonito|bien|si|no|cu\u00e1l|es|son|gusta|dudando|pienso|pensamos|visto|mejor|puis|luego|despu\u00e9s|ensuite)$/i;
  var MORE2 = /^(?:another|sites?|websites?|sale|salen|saldr[i\u00ed]a|resulta|conviene|madre|padre|padres|hermanas?|hermanos?|hij[oa]s?|ch\u00e8res?|m\u00e8re|p\u00e8re|filles?|fils|fr\u00e8re|s\u0153ur|puente|pont|feria|company|office|agency|agent|organi[sz]ers?|group|team|boss|parents|kids?|children|couple|pareja|matrimonio|deux|dos|first|second|two|three|one|beat|doing|choice|planning|plans?|planned|visiting|visits?|travell?ing|travel|trips?|celebrat\w+|getting|married|attend(?:ing)?|work|business|meeting|reservations?|confirm(?:ed|ation)?|your|has|had|having|been|was|were|being|should|might|finding|found|search(?:ing)?|checked|anyone|someone|everyone|knows?|asks?|asking|asked|wonder|direct|directly|online|much|many|very|quite|super|king|queen|beds?|suites?|view|quiet|possible|parking|included|free|cancellation|refundable|non-?refundable|flexible|prepaid|plus|tax(?:es)?|fees?|budget|max|maximum|under|below|around|approx(?:imately)?|roughly|come|coming|came|back|again|return(?:ing)?|last|time|years?|flying|fly|land(?:ing)?|leaving|leave|arriving|arrive|depart(?:ing)?|into|off|over|anything|something|else|others?|kindly|today|tomorrow|tonight|soon|who|where|why|any|some|all|every|few|old|new|big|small|little|wanting|wish|hope|hoping|needing|needs|seem|fine|great|perfect|awesome|alerts?|notify|drops?|dropped|pricey|affordable|youd|youll|youre|youve|thats|theres|hes|shes|theyre|thinking|up|look|looking|lookup|ideally|preferably|standard|deluxe|breakfast|stays?|stayed|been|before|after|because|since|happy|excited|hear|hearing|wedding|married|friend|cousin|coworkers?|colleagues?|recommend(?:s|ed)?|suggested|suggests?|suggesting|mentioned|says?|said|love|loves|loving|book|finally|chose|chosen|picked|decided|settling|going|rather|maybe|definitely|probably|actually|basically|honestly|apparently|trouver|trouv\u00e9|r\u00e9serv\u00e9e?|r\u00e9servation|r\u00e9servations|aller|aimerais|adorerait|dormir|s\u00e9jour|s\u00e9journer|loger|logeons|descendre|descendons|pr\u00e9vu|pr\u00e9voyons|partir|partons|allons|va|vont|fait|faire|faites|votre|vos|notre|son|sa|ses|leur|un|petit|petite|grand|s'il|pla\u00eet|pla\u00eet|sil|possible|chaque|site|ailleurs|meilleur|meilleure|tr\u00e8s|trop|cherche|actuellement|actuel|\u00e9t\u00e9|\u00eatre|sont|serait|seraient|recommand\u00e9|conseill\u00e9|anniversaire|mariage|vacances|amis|copains|encontrar|encontr\u00e9|encontramos|reservad[oa]|reserva|reservas|ir|vamos|voy|dormir|alojarnos|alojarme|quedarnos|quedarme|estancia|hemos|he|tenemos|tengo|hay|visto|recomendaron|recomendado|recomiendan|viaje|boda|cumplea\u00f1os|vacaciones|amigos|otro|otra|sitio|web|mejor|muy|tan|ahora|actual|s\u00ed|hacer|ver|mucho|bastante|f\u00e1cil|su|sus|mi|mis|nuestro|nuestra)$/i;
  function bracketed(line) {
    var s = line.length < 300 && !nextDate(line) ? /^\W*(?:(?:you(?:'ll|\u2019ll| will) )?(?:stay(?:ing)?|overnight|sleep(?:ing)?|accommodation|book(?:ed)?)\s*(?:at|in))\s+(?:the\s+(?=[A-Z][^,.]*\b(?:Hotel|Inn|Lodge|Resort)\b))?([^,.;:(]{4,60}?)(?:\s*[,;(]\s*(?:a|an|the|just|right|steps|on|in|near|next|close|with|which|where|only|minutes|\d+)\b.*|\s+(?:on|near|by|with|which|in)\s+(?:the|its?|a)\s.*)?[.!]?\s*$/i.exec(line) : null;
    if (s && /^(?:the\s)?[A-Z\u00c0-\u00dd]/.test(s[1]) && titled(s[1]) && isName(s[1], true) && !townOnly(s[1]) && !hard(s[1]) && !/^(?:The\s)?(?:Hotels?|Hostels?|Airbnb|Home)$/i.test(s[1])) return [s[1].replace(/^the /, 'The ')];
    var u = line.length < 200 && !LK.test(line) && !/[|\t]/.test(line) ? /^(\s*(?:[-*+\u2022]\s+|\d{1,2}[.)]\s+)?)([A-Z\u00c0-\u00dd][^(\d,:]{1,30}?)\s*:\s*(\S.*\d\S*)\s*(?:,|\s[-\u2013\u2014])\s*(?:at\s+|the\s+(?=[A-Z][^,]*\b(?:Hotel|Inn)\b))?([A-Z\u00c0-\u00dd][^,:()\d]{3,50}?)\s*$/.exec(line) : null, w = u && readOne(u[3]);
    if (u && w.i && w.o && !w.h && !HOTELISH.test(u[2]) && !HOUSES.test(u[2]) && !hard(u[2]) && !nextDate(u[2]) && titled(u[2]) && titled(u[4]) && isName(u[4], true) && !townOnly(u[4]) && !aside(u[4]) && !new RegExp('^' + LAND + '$', 'i').test(u[4]) && (townOnly(u[2]) || HOTELISH.test(u[4]) || HOUSES.test(u[4]))) return [u[1] + u[4] + ', ' + u[2] + ', ' + w.i + ' to ' + w.o];
    var m = line.length < 200 && !LK.test(line) && !/[|\t]/.test(line) ? /^(\s*(?:[-*+\u2022]\s+|\d{1,2}[.)]\s+)?)([A-Z\u00c0-\u00dd][^(\d,:]{1,30}?)[\s,:\u2013\u2014-]+([^(]*\d[^(]*?)\s*\(\s*([A-Z\u00c0-\u00dd][^()\d]{3,50}?)\s*\)\s*$/.exec(line) : null, t, h, d;
    if (!m) return null; t = m[2]; h = m[4]; d = readOne(m[3]);
    if (HOTELISH.test(t) || HOUSES.test(t) || nextDate(t) || h.indexOf(' ') < 0 || !titled(h) || !isName(h, true) || townOnly(h) || aside(h) || !(d.i && (d.o || d.n)) || d.h || !(townOnly(t) || ((HOTELISH.test(h) || HOUSES.test(h)) && isName(t, true) && titled(t) && !hard(t) && !EVENT.test(t)))) return null;
    return [m[1] + h + ', ' + t + ', ' + m[3]];
  }
  function couple(line) {
    if (line.length > 400 || !/[A-Za-z]{3}/.test(line) || /[|\t]|https?:|www\.|\.com|@/.test(line) || LK.test(line) || several(line)) return null;
    var all = readOne(line), bul = (/^\s*(?:[-*+\u2022]|\d{1,2}[.)])\s+/.exec(line) || [''])[0], x = line.slice(bul.length), d, k = 0, days = 0, own = function (h) { return (HOTELISH.test(h) || HOUSES.test(h) || CHAINED.test(h) || (abroad && /^(?:(?:Le|La|Les|El)\s|L['\u2019])[A-Z\u00c0-\u00dd]/.test(h))) && h.indexOf(' ') > 0; }, abroad = HOTELISH === HOTEL1, who = [], town = '', out = [], hint = false, hint1 = false, talk = false, over = false, loose = false, soft = false, last = null, bad = false;
    if (all.odd || (all.found.length && !(all.i && all.o)) || nextDate(bul)) return null;
    if (/^\s*\d/.test(bul) && /\s[2-9][.)]\s/.test(line)) { if (!/\s[2-9]\)\s/.test(line)) return null; x = line; bul = ''; }
    x = x.replace(/(\*\*|__)\s*(?:and|&|\+|,|or)\s*(?=\1)/gi, ' ; ').replace(/\*\*|__|["\u201c\u201d]/g, ' ').replace(/\u2019/g, "'");
    while (k++ < 4 && (d = nextDate(x))) { days += d.days.length; x = x.slice(0, d.at) + ' , ' + x.slice(d.end); }
    if (days > 2 || (days && !(all.i && all.o)) || /20\d\d/.test(x)) return null;
    if (days) x = x.replace(/( , )\s*(?:(?:to|until|till|through|thru)\b|[-\u2013\u2014~\u2192])\s*(?= , )/i, '$1').replace(new RegExp('(^|[\\s,(])' + WD3 + '(?![a-z])\\.?', 'gi'), '$1').replace(/\(\s*[, ]*\)/g, ' ').replace(/\b(?:for|on|from|between)\s*(?= , )/gi, ' ');
    var RATE1 = /\s*\(\s*(?:\u2605\s*)?\d(?:[.,]\d)?\s*(?:\u2605|\/\s*5|\/\s*10|stars?)?\s*\)/gi, COST1 = /\s*[-\u2013\u2014:(]?\s*(?:~|about |approx\.? |from )?[$\u20ac\u00a3]\s?\d(?:[\d,.]*\d)?(?:\s*(?:\/|per|a)\s*(?:night|nt))?\)?/gi;
    if (abroad) x = x.replace(/(^|[\s(])[ldLD]'(?=[A-Z\u00c0-\u00dd])/g, '$1');
    x = x.replace(/\s*\(?\b(?:from|until|till|after|before|by|at)\s+\d{1,2}(?::\d\d)?\s*(?:am|pm)\b\)?/gi, ' ').replace(/[$\u20ac\u00a3]\s?\d[\d,.]*(?:\s*(?:\/|per|a)\s*(?:night|nt))?\s+(?=(?:for|at)\s+(?:the\s+)?[A-Z])/g, ' ');
    x = x.replace(RATE1, (x.match(RATE1) || []).length > 1 ? ' ; ' : ' ').replace(COST1, (x.match(COST1) || []).length > 1 ? ' ; ' : ' , ')
      .replace(/\s+\(\s*(or|vs\.?|and)\s+([^()]*)\)/gi, ' $1 $2 ').replace(/\b(St|Mt|Ft|Dr|No|vs)\.(?=\s)/gi, '$1\u0001')
      .replace(/(^|[\s,;])(?:options?|opci(?:\u00f3|o)n|choix|choice|hotel)\s*#?\s*(?:[A-D]|\d)\s*(?::|[-\u2013\u2014]|\)|\.)\s*/gi, '$1 ; ').replace(/(^|[\s,;])(?:[1-6]|[a-d])\)\s+/gi, '$1 ; ').replace(/\b(?:first|second|third|1st|2nd|3rd|top|next|other)\s+(?:choice|option|pick)\b\s*(?:is\b|:|[-\u2013\u2014])?/gi, ' ; ').replace(/(^|[\s,;])(?:(?:premier|deuxi\u00e8me|second|troisi\u00e8me|1er|2e|2\u00e8me)\s+choix|(?:primera|segunda|tercera|1a|2a)\s+opci(?:\u00f3|o)n|ou bien|o bien|sinon|si no|soit|puis|luego)(?=\s*:?\s)\s*:?/gi, '$1 ; ').replace(/(^|[\s,;(])(?:backup|back-up|plan b|alternatively|alternative|otherwise|if not|maybe|perhaps|possibly)\b\s*(?:is\b|:|[-\u2013\u2014])?/gi, '$1 ; ');
    var J0 = /\s*(\bor\b|\band\b|\bthan\b|\bwith\b|\bbut\b|\bet(?=\s)|\bou(?=\s)|\by(?=\s)|\bo(?=\s)|\bmais\b|\bpero\b|\bque\b|\bcon\b|\bavec\b|\bvs\u0001?|\bversus\b|;|,|&|\+|\s\/\s|[.!?\u00bf\u00a1]+(?:\s+|$|(?=[A-Z]))|:|\(|\))\s*/i, J = /\s*(\bvs\u0001?|\bversus\b|\bor\b|\band\b|\bwith\b|\bthan\b|\bbut\b|\bso\b|;|,|&|\+|\s\/\s|[.!?]+(?:\s+|$)|:|\(|\))\s*/i, B = x.split(new RegExp((abroad ? J0 : J).source, 'gi')), P = [], pend = '';
    B.forEach(function (p, at) {
      if (at % 2) { p = p.trim().toLowerCase().replace('\u0001', ''); if (abroad) p = { et: 'and', y: 'and', con: 'with', avec: 'with', ou: 'or', o: 'or', mais: 'but', pero: 'but', que: 'than' }[p] || p; pend = pend && /^(?:vs|versus|or|;|\/|than|but|\+)$/.test(pend) && !/^(?:vs|versus|or|;|\/|than|but|\+)$/.test(p) ? pend : p || ' '; return; }
      p = p.replace(/\u0001/g, '.').trim(); if (!p || bad) return;
      if (/^(?:for\s+)?\d+\s+(?:adults?|people|guests?|persons?|child(?:ren)?|kids?|rooms?)$/i.test(p)) { who.push(p); return; }
      if (/^(?:there are |we are |we're |there's )?(?:the )?\d of us$/i.test(p)) { who.push(/\d/.exec(p)[0] + ' people'); return; }
      if (/^(?:somos|seremos|iremos|vamos|nous (?:sommes|serons)|on (?:est|sera)|we(?: are|.re| will be|.ll be)(?: going)?|there (?:are|will be))\s+[1-9]$/i.test(p)) { who.push(/\d/.exec(p)[0] + (/1$/.test(p) ? ' adult' : ' people')); return; }
      if (/^(?:for |stay |staying )*\d{1,2} nights?(?: from| starting| on| desde| beginning)*$/i.test(p)) return;
      if (!/[A-Z\u00c0-\u00dd]/.test(p.slice(1)) && p.split(' ').length > 2 && !/\b(?:the|at|hotels?|inn|lodge|resort|vs|versus|or|than|le|la|el|les|los|al|del|chez)\b/i.test(p) && /^(?:for|during|because|since|tell|let|please|can|could|would|we|i|it|is|our|my|if|just|not|no|that|this|there|they|she|he|pour|je|on|nous|si|para|me|queremos|quiero|dime|dis|merci|gracias)\b/i.test(p) && !/\b(?:at|to|like|love|want|prefer|book\w*|stay\w*)\s+\S+\s+\S+$/i.test(p)) { if (p.split(' ').length > 3) talk = true; return; }   // "Tell me if it gets cheaper", "for cherry blossom season"
      if (/\b(?:last (?:year|time|month|summer|winter|spring|fall|week|trip)|cancell?ed|used to|sold out|fully booked|is full|was full)\b/i.test(p) && /[a-z] [A-Z]/.test(p)) { bad = true; return; }   // it speaks of a stay that is not asked for
      var W = p.split(/\s+/), a = 0, z = W.length, low = function (w) { return /^[a-z\u00e0-\u00ff']/.test(w); }, known = function (w) { w = w.replace(/['.]/g, ''); return !w || ASKW.test(w) || MORE1.test(w) || (MORE2.test(w) && !/^(?:Grand|Casa|King|Queen|Standard|Little|New|Old|Big|First|Second|One|Two|Three|Deux|Dos|Office|Company|Agency|Group|Boss|Couple|Pareja)$/.test(w)); };
      var whole0 = titled(p) && isHouse(p) && /^[A-Z\u00c0-\u00dd]/.test(p) && !/^(?:Is|Are|Does|Do|Was|Will|Would|Could|Can|Should|How|What|Which|Why|When|We|I|My|Our|Compare|Check|Prices?|Rates?|Find|Quote|Looking|Or|And|But|Also|Maybe|Than|Then|Either|Please|Book|Booked|Stay|Staying|Try|See|Get|For|At|In|On|From|With|So|Option|Hotels|Est|Es|Soit|Comparer|Comparar|Prix|Precio|Pour|Para)\s/i.test(p);
      if (!whole0 && /^The$/.test(W[0]) && z > 2 && low(W[1]) && known(W[1]) && low(W[2]) && known(W[2])) a = 1;   // "The first two nights we'll be at the X Hotel"
      if (!whole0) while (a < z && !(/^h[o\u00f4]tel$/i.test(W[a]) && W[a + 1] && !/^(?:is|was|es|est|will|would|and|or|y|et|ou|o)$/i.test(W[a + 1])) && !(/^(?:the|le|la|el)$/i.test(W[a]) && W[a + 1] && /^[A-Z\u00c0-\u00dd]/.test(W[a + 1])) && (low(W[a]) || (/^Hotel$/.test(W[a]) && /^(?:is|was|es|est)$/.test(W[a + 1] || '')) || (known(W[a]) && !/^(?:Hotel|H\u00f4tel|Best|Four|One|Le|La|El|Les|Las|Los|The)$/.test(W[a]) && !/^(?:Room Mate|Only You|Double Eagle|Good Hotel|Nice Hotel|Good Nite|(?:Two|Three|Five|Six) [A-Z])/.test(W.slice(a, a + 2).join(' '))))) { if (!known(W[a])) { bad = true; return; } a++; }
      if (a === 0 && whole0) z = W.length; else while (z > a && low(W[z - 1]) && !/^(?:h[o\u00f4]tel)$/.test(W[a])) { if (!known(W[z - 1])) { bad = true; return; } z--; }
      if (a > 0 && /\b(?:looking|between|compar\w+|cheaper|considering|deciding|like|likes|want|wants|torn|choosing|which|debating|entre|h\u00e9sit\w+|dud\w+|j'aime|gustan?|cuestan|cher|barato)\b/i.test(W.slice(0, a).join(' '))) hint = true;
      if (a > 1 && /\b(?:quote|price|prices|rate|rates|cost|costs|cheaper|much|found|saw|got|precio|prix|cu\u00e1nto|combien|co\u00fbte|cuesta)\b/i.test(W.slice(0, a).join(' ')) && z > a) hint1 = true;
      if (z > a && (a > 0 || z < W.length)) talk = true; if (/^(?:thank|thanks|thx|cheers|regards|merci|gracias|sincerely)\b/i.test(p)) over = true;
      if (/^h[o\u00f4]tel$/.test(W[a])) while (z > a + 2 && known(W[z - 1])) z--;
      var n = W.slice(a, z).join(' ').replace(/([a-z]{3})\.+$/, '$1').replace(/^(the|le|la|el)\s(.*)$/, function (m, q, r) { return (/^the$/i.test(q) ? HOTELISH.test(r) && r.indexOf(' ') > 0 : isHouse(r)) ? r : q.charAt(0).toUpperCase() + q.slice(1) + ' ' + r; }), inT = /^(.*\S)\s+(?:in|en|\u00e0)\s+([A-Z\u00c0-\u00dd].*)$/.exec(n), whole = a === 0 && z === W.length;
      if (!n && W.length > 2) talk = true;
      if (!n || (over && !own(n)) || SITES.test(n)) return;
      var mid = /^(.*?\S)\s+((?:[a-z']+\s+)+)([A-Z\u00c0-\u00dd].*)$/.exec(n);
      while (mid && mid[2].trim().split(/\s+/).every(function (w) { return SMALL.test(w); })) { var m2 = /^(.*?\S)\s+((?:[a-z']+\s+)+)([A-Z\u00c0-\u00dd].*)$/.exec(n.slice(mid[1].length + mid[2].length + 1)); mid = m2 ? [n, n.slice(0, mid[1].length + mid[2].length + 1) + m2[1], m2[2], m2[3]] : null; }
      if (mid && !(inT && /^(?:in|en|\u00e0)$/.test(mid[2].trim()))) { if (!mid[2].trim().split(/\s+/).every(known) || own(mid[3]) || /\d$/.test(mid[1]) || mid[1].indexOf(' ') < 0 || /\b(?:or|and|vs|ou|et)\b/.test(mid[2])) { bad = true; return; } if (townOnly(mid[3])) town = mid[3]; else if (!SIGHT.test(mid[3] + ' ' + (W[z] || '')) && !EVENT.test(mid[3] + ' ' + (W[z] || ''))) { bad = true; return; } n = mid[1]; inT = null; talk = true; }
      else if (/^(?:weekend|games?|shows?|concert|festival|trip|wedding|conference|parade|marathon|race|tour)$/.test(W[z] || '')) { bad = true; return; }
      if (inT) inT[1] = inT[1].split(' ').reduceRight(function (q, w) { return q.length || !(low(w) && known(w)) ? [w].concat(q) : q; }, []).join(' ');
      if (/^\d/.test(n) && !/[a-z]{3}/i.test(n)) { bad = true; return; }
      if (inT && (townOnly(inT[2]) || (own(inT[1]) && /^[A-Z][a-z]+$/.test(inT[2]) && !ASKW.test(inT[2])))) { n = inT[1]; town = inT[2]; }
      if (town && !last && pend === ',' && n.indexOf(' ') < 0) { pend = ''; return; }   // "Portland, Maine"
      if (townOnly(n) || new RegExp('^' + LAND + '$', n.length > 3 ? 'i' : '').test(n)) { if (last && whole && pend === ',') last.t = (last.t ? last.t + ', ' : '') + n; else town = n; if (!last) town = n; pend = ''; return; }
      if (/\s(?:Day|Eve|Weekend|Week|Break)$/.test(n) || OCCASION.test(n)) { pend = ''; return; }   // "Memorial Day weekend"
      if (/^(?:hotels|h\u00f4tels|hoteles|stays|places|options|choices|candidates)$/i.test(n)) { hint = true; pend = ''; return; }
      if (last && pend === ',' && /^[A-Z\u00c0-\u00dd][a-z\u00e0-\u00ff]{3,}$/.test(n) && whole && !loose) { loose = true; last.t = n; pend = ''; return; }
      if (pend === '/' && last && !own(n) && !(/^The\s/.test(n) && /^The\s/.test(last.h))) { bad = true; return; }
      if (/^[:(]/.test(pend) && last) { bad = true; return; }   // a word behind a name in brackets, or a name behind a label, is not a second hotel
      if (B[at + 1] && /^\s*:/.test(B[at + 1])) { bad = true; return; }
      var glue = /^(?:and|&|\+|with)$/.test(pend) && last, right = /^(?:The|Hotel|H\u00f4tel|hotel|Le|La|Les|Las|Los|El|Hostal|Pensi\u00f3n|Parador|Palacio|Auberge|Ch\u00e2teau|Domaine|Villa|Virgin|Ace|Wynn|Encore|Casa|Hacienda)\s/.test(n) || new RegExp('^' + CHAINS1 + '\\b', 'i').test(n);
      if (glue && (FAC1.test(n) || !(right || (pend === '+' && n.indexOf(' ') > 0 && last.h.replace(/^The /, '').indexOf(' ') > 0) || (HOTELISH.test(last.h.split(' ').slice(-1)[0]) && n.indexOf(' ') > 0 && (HOTELISH.test(n) || HOUSES.test(n)))) || (/^The\s/.test(n) && FAC1.test(n.slice(4))))) { if (n.indexOf(' ') > 0 && last.h.indexOf(' ') > 0 && !FAC1.test(n)) soft = true; last.h += ' ' + (pend === 'and' ? 'and' : pend) + ' ' + n; pend = ''; return; }
      last = { h: n, by: pend, a: /^(?:an?|in|part of|by)\s/i.test(p) }; out.push(last); pend = '';
    });
    if (bad) return null;
    var name = function (h) { return h.split(' ').length < 9 && h.indexOf(' ') > 0 && (/^hotel(?:\s+[a-z\u00e0-\u00ff]{3,}){1,3}$/.test(h) ? !h.split(' ').slice(1).some(function (w) { return ASKW.test(w) || MORE1.test(w); }) : titled(h) && isName(h, true)) && !townOnly(h) && !hard(h) && !EVENT.test(h.replace(/\bresidence inn|extended stay\b/i, '')) && !FILLER.test(h) && !/^(?:hotels?|the)\s*$/i.test(h) && !new RegExp('^The ' + SIGHT.source.slice(2, -2) + '$', 'i').test(h); };
    if (out.length === 1 && soft && (hint || / \+ /.test(out[0].h)) && name(out[0].h)) { PAIRED.push({ ask: out[0].h, of: [out[0].h.replace(/^The /, '')] }); return null; }
    if (soft) return null;
    if (out.length === 2 && out[1].by === ',' && !hint && !out[0].t && !out[1].a && !/\bby\s+\S+$/i.test(out[0].h) && out.every(function (n) { return name(n.h) && own(n.h); }) && (strong(out[1].h) || HOUSES.test(out[1].h) || abroad)) { PAIRED.push({ ask: out[0].h + ', ' + out[1].h, of: [out[0].h, out[1].h] }); return null; }
    if (loose && out.length > 1) return null;
    if (out.length === 1 && /\b(?:both|each|these|those|them|all (?:of|three|four))\b/i.test(x)) return null;   // it speaks of the other lines
    if (out.length === 1 && days && (hint1 || talk || out[0].by === ':') && !/\s[\u2013\u2014-]\s/.test(x) && !(titled(tidy(x).split(',')[0]) && isHouse(tidy(x).split(',')[0])) && name(out[0].h) && (own(out[0].h) || (/\b(?:stay\w*|book\w*|reserv\w+|rates?|prices?|costs?|hotel|quoted?|cheaper)\b/i.test(line) && !SIGHT.test(out[0].h) && !OFF.test(out[0].h)))) { d = out[0].t || town; return [bul + out[0].h + (d && !has(out[0].h, d) ? ', ' + d : '') + ', ' + all.i + ' to ' + all.o].concat(who.length ? [who.join(', ')] : []); }
    if (out.length < 2 || out.length > 8 || !out.every(function (n) { return name(n.h); }) || !out.some(function (n) { return own(n.h); })) return null;
    if (out.some(function (n, k) { return k && n.by === ',' && !(out.length > 2 && own(n.h) && own(out[k - 1].h)) && !hint; }) || out.some(function (n, k) { return out.some(function (m, q) { return q < k && (has(m.h, n.h) || has(n.h, m.h)); }); })) return null;
    return out.map(function (n) { var t = n.t || town; return bul + n.h + (t && !has(n.h, t) ? ', ' + t : '') + (days ? ', ' + all.i + ' to ' + all.o : ''); }).concat(who.length ? [who.join(', ')] : []);
  }
  function stays(line) {
    if (line.length > 600 || /[|\t]/.test(line) || LK.test(line) || !morePairs(line)) return null;
    var P = line.replace(/\b(St|Mt|Ft|Dr|vs)\.(?=\s)/g, '$1\u0001').replace(/\s+(?:and|then|and then)\s+(?=(?:for\s+)?\d{1,2} nights?\s*\([^()]*\d[^()]*\)\s+(?:at|in)\s)/gi, '; Next ').split(/[.;,]?\s+(?:and\s+)?(?:then|after that|afterwards|puis|ensuite|luego|despu\u00e9s)\b[,:]?\s+|[.;]\s+(?:next|finally)\b[,:]?\s+|[.;]\s+(?=[A-Z\u00c0-\u00dd])/i).map(function (p) { return p.replace(/\u0001/g, '.').replace(/^\W*(?:first|d'abord|primero)\b[,:]?\s+(?!(?:choice|option|pick)\b)/i, '').replace(/[.\s]+$/, ''); });
    if (P.length > 2 && !nextDate(P[0]) && !HOTELISH.test(P[0]) && !HOUSES.test(P[0]) && /^(?:We|I|My|Our|It|Hi|Hey|Hello|So|This|There)\b/.test(P[0]) && houseIn(P[0]).length === 0 && P.slice(1).every(function (p) { var r = readOne(p); return r.i && r.o && titled(tidy(r.h)) && isName(tidy(r.h), true); }) && P.slice(1).some(function (p) { return HOTELISH.test(p) || HOUSES.test(p); })) return P.slice(1);
    return P.length > 1 && P.every(function (p) { var r = readOne(p); return r.i && r.o && WORDS.test(r.h) && !morePairs(p) && (HOTELISH.test(p) || HOUSES.test(r.h) || /:\s*\S/.test(p) || /\bthe\s+[A-Z]/i.test(p)); }) ? P.map(function (p) { return p.replace(/^the\s+(?=[A-Z])/, 'The '); }) : null;
  }
  function townChain(L) {
    var T = null, at = -1;
    L.forEach(function (x, k) { var c = !T && x.trim() && chained(x, true); if (c) { T = c; at = k; } });
    if (!T) return L;
    var on = function (x, t) { return new RegExp('^\\W*' + t.h.replace(/[^\w\s\u00c0-\u024f]/g, '.') + '(?:,[^:]{2,20})?\\s*(?::|$|\\s[-\\u2013\\u2014]\\s)', 'i').test(x) && !nextDate(x); };
    if (!T.every(function (t) { return L.filter(function (x, k) { return k !== at && on(x, t); }).length === 1; }) || L.some(function (x, k) { return k !== at && nextDate(x); })) return L;
    return L.map(function (x, k) { if (k === at) return ''; var t = T.filter(function (t) { return on(x, t); })[0]; if (!t) return x; var m = /^(.*?)\s*(:|\s[-\u2013\u2014]\s|$)(.*)$/.exec(x); return m[1] + ' ' + t.i + ' to ' + t.o + (m[2] ? ': ' + m[3].trim() : ''); });
  }
  function chained(line, towns) {
    if (line.length > 400 || /[|\t]/.test(line) || LK.test(line) || (line.match(/\b\d{1,2} nights?\b/gi) || []).length < 2) return null;
    var d = nextDate(line), at = d && d.days.length === 1 && !nextDate(line.slice(d.end)) ? settle(d.days)[0] : '', rest = at && (line.slice(0, d.at).replace(/(?:\b(?:from|on|starting|starts?|beginning|desde|desde el|a partir del?)|\u00e0 partir du)\s*(?:(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:day)?,?\s*)?$/i, '') + ' ; ' + line.slice(d.end)), out = [], bad = false;
    if (!rest || /20\d\d/.test(rest)) return null;
    rest.replace(/([A-Za-z])\s*,\s+(?=\d{1,2} nights?\s*(?:;|from\b|$))/gi, '$1 ').replace(/(nights?)\s+from\b/gi, '$1 ').replace(/\b(St|Mt|Ft|Dr)\.(?=\s)/g, '$1\u0001').split(/\s*(?:;|,|\.\s|\bthen\b|\bfollowed by\b|\bplus\b(?=\s+\d)|\b(?:and|et|y)\b(?=\s+(?:then\s+|puis\s+|luego\s+)?\d)|\bpuis\b|\bensuite\b|\bluego\b|\bdespu\u00e9s\b|:)\s*/i).forEach(function (p) {
      p = p.replace(/\u0001/g, '.').trim().replace(/^(?:and|then|we have|we want|first|i need|we need|primero|d['\u2019]abord|premi\u00e8rement|pasamos|nous passons|on passe|queremos|necesito|necesitamos)\s+/i, ''); if (!p || bad) return;
      var m = /^(\d{1,2}) nights?\s+(?:(?:en (?:el|la)|\u00e0 l['\u2019]|\u00e0 la|dans le|at|in|\u00e0|au|en|a|chez)(?:\s+|(?=H\u00f4tel)))?(\S.*)$/i.exec(p), h = m ? m[2] : (m = /^(\S.*?)[\s(]+(?:for\s+)?(\d{1,2}) nights?\)?$/i.exec(p)) ? m[1] : ''; if (!h) { if (WORDS.test(p) && !aside(p)) bad = true; return; }
      if (towns) { h = tidy(h); if (!townOnly(h) && (HOTELISH.test(h) || HOUSES.test(h) || !titled(h) || h.split(' ').length > 3)) { bad = true; return; } out.push({ h: h, n: +(/^\d/.test(m[1]) && m[1] !== h ? m[1] : m[2]) }); return; }
      h = tidy(h.replace(/^the\s/, 'The ').replace(/^l['\u2019](?=H\u00f4tel)/i, '')); if (townOnly(h) || !(/^hotel(?:\s+[a-z\u00e0-\u00ff]{3,}){1,3}$/.test(h) || (titled(h) && isName(h, true)))) { bad = true; return; } out.push({ h: h, n: +(m[1] === h || !/^\d/.test(m[1]) ? m[2] : m[1]) });
    });
    if (bad || out.length < 2) return null;
    if (towns) return out.map(function (r) { var t = { h: r.h, i: at, o: addDays(at, r.n) }; at = t.o; return t; });
    return out.map(function (r) { var to = addDays(at, r.n), l = r.h + ', ' + at + ' to ' + to; at = to; return l; });
  }
  var PAIRED = [];
  function townStays(l) {
    if (l.length > 400 || LK.test(l) || /[|\t]|https?:/.test(l)) return null;
    var S = [], x = l, base = 0, d, k = 0, plainTown = function (t) { return /^[A-Z\u00c0-\u00dd][^\d,;:()]{1,30}$/.test(t) && t.split(/\s+/).length < 5 && !HOTELISH.test(t) && !HOUSES.test(t); };
    while (k++ < 14 && (d = nextDate(x))) {
      var a = base + d.at, e = base + d.end, P = S[S.length - 1];
      if (P && P.n === 1 && d.days.length === 1 && /^\s*(?:to|-|\u2013|\u2014|until|till|through|thru|al?|au)\s*$/i.test(l.slice(P.e, a))) { P.e = e; P.n = 2; } else S.push({ a: a, e: e, n: d.days.length });
      base = e; x = l.slice(e);
    }
    if (S.length < 2 || S.length > 6 || S.some(function (s) { return s.n !== 2; })) return null;
    var lead = l.slice(0, S[0].a).replace(/[\s,(:]*(?:from|de|del|du)?\s*$/i, '').replace(/^\W*(?:(?:first|primero|d['\u2019]abord|so)\W+)?(?:(?:we(?:['\u2019]re| are| will be|['\u2019]ll be)|i(?:['\u2019]m| am| will be|['\u2019]ll be)|staying|estamos|estaremos|estar\u00e9|vamos a estar|nous (?:serons|sommes)|on (?:sera|est)|je (?:serai|suis)),?\s+)?(?:going\s+)?(?:(?:in|en|\u00e0|a)\s+)?(?=[A-Z\u00c0-\u00dd])/i, '');
    if (!lead || (plainTown(lead) && /^\s*:\s*[^:]*$/.test(l.slice(S[0].e, S[1].a)) && /^[\s,-]*[A-Z\u00c0-\u00dd][^:,;\d]{1,30}:/.test(l.slice(S[1].e)))) {   // "May 14-16 Rome: Hotel Artemide, May 16-18 Florence: Hotel Brunelleschi"
      var Q = S.map(function (s, j) { if (!j && lead) { var g0 = /^\s*:\s*(?:the\s+)?([A-Z\u00c0-\u00dd][^:;,]{2,60}?)[\s,;.>\u2192]*$/.exec(l.slice(s.e, S[1].a)); return g0 && !CITY.test(g0[1]) ? g0[1] + ', ' + lead + ', ' + l.slice(s.a, s.e) : ''; } var g = /^[\s,-]*([A-Z\u00c0-\u00dd][^:,;]{1,30}):\s*(?:the\s+)?([A-Z\u00c0-\u00dd][^:;]{2,60}?)[\s,;.>\u2192]*$/.exec(l.slice(s.e, j + 1 < S.length ? S[j + 1].a : l.length)); return g && plainTown(g[1]) && !CITY.test(g[2]) && !/,/.test(g[2]) && (HOTELISH.test(g[2]) || HOUSES.test(g[2]) || CITY.test(g[1])) ? g[2] + ', ' + g[1] + ', ' + l.slice(s.a, s.e) : ''; });
      return Q.every(Boolean) ? Q : null;
    }
    if (!plainTown(lead)) return null;
    var town = lead, out = [], tail = '', sure = 0;
    for (k = 0; k < S.length; k++) {
      var m = /^\s*\)?\s*,?\s*(?:at|@|en|\u00e0|au|chez)\s+(the\s+|el\s+|la\s+|le\s+|los\s+|las\s+|les\s+|l['\u2019])?(?=[A-Z\u00c0-\u00dd])/.exec(l.slice(S[k].e)), rest, h, next = '', q, comma = false;
      if (!m) { m = /^\s*\)?\s*(?:[,:]\s|[-\u2013\u2014]\s)?\s*(the\s+)?(?=[A-Z\u00c0-\u00dd])/.exec(l.slice(S[k].e)); comma = true; }   // "Rome 10/10-10/13 Hotel Artemide"; and "en el Hotel X" was told as ", Hotel X"
      if (!m) return null; rest = l.slice(S[k].e + m[0].length, k + 1 < S.length ? S[k + 1].a : l.length);
      if (k + 1 < S.length) {
        q = /^(.*\S)\s*(?:[,;.>\u2192]\s*(?:(?:and then|and|then|y luego|y despu\u00e9s|y|luego|despu\u00e9s|et puis|et|puis|ensuite)\s+)?|\s(?:and then|and|then|y luego|y despu\u00e9s|y|luego|despu\u00e9s|et puis|et|puis|ensuite)\s+)(?:(?:in|en|\u00e0|a|to|on to)\s+)?([A-Z\u00c0-\u00dd][^,;.\d]{1,30}?)[\s,(:]*(?:from|de|del|du)?\s*$/.exec(rest); if (!q || !plainTown(q[2])) return null; h = q[1]; next = q[2];
      } else { q = /^([^,;.!?(>\u2192]*(?:\bSt\.[^,;.!?(]*)?)([,;.!?(>\u2192][\s\S]*)?$/.exec(rest); if (!q) return null; h = q[1]; tail = (q[2] || '').replace(/^[,;.!?]\s*/, ''); }
      h = h.trim(); if (!h || h.split(/\s+/).length > 8 || CITY.test(h) || /\d{3}/.test(h) || new RegExp('^' + LAND + '$', 'i').test(h)) return null;
      if (/\s(?:or|vs\.?|ou|o|\+|\/)\s/.test(h) || h.split(/[,;]\s+/).slice(1).some(function (p) { return HOTELISH.test(p) || HOUSES.test(p) || !(CITY.test(p) || STATE1.test(p) || /^[A-Z]{2}$/.test(p)); }) || (k + 1 === S.length && /^[,;]/.test(q[2] || '') && (HOTELISH.test(tail) || HOUSES.test(tail) || /^(?:or|and|vs)\s/i.test(tail)))) return null;
      if ((m[1] && !comma) || HOTELISH.test(h) || HOUSES.test(h) || CITY.test(town)) sure++;
      out.push(h + ', ' + town + ', ' + l.slice(S[k].a, S[k].e)); town = next;
    }
    return !sure ? null : tail.trim() ? out.concat(tail) : out;
  }
  function semiNames(l) {
    if (l.length > 600 || !/;/.test(l) || LK.test(l) || /[|\t]|https?:/.test(l)) return null;
    var c = l.indexOf(':'), head = c > 0 && c < l.indexOf(';') && /:\s/.test(l) ? l.slice(0, c).trim() : '', P = l.slice(head ? c + 1 : 0).split(/\s*;\s*/), last = P[P.length - 1], cut = /^([^.]{2,60})\.\s+(?=\S)([\s\S]*)$/.exec(last), names = 0, bad = false;
    if (cut && nextDate(cut[2]) && !nextDate(cut[1])) P.splice(P.length - 1, 1, cut[1], cut[2]);
    P = P.map(function (p) { return p.trim().replace(/^(?:and|or|et|ou|y|o)\s+/, '').replace(/([^.\s]{2,})\.$/, '$1'); }).filter(Boolean);
    P.forEach(function (p) { if (nextDate(p)) { if (/[A-Za-z]{3,}/.test(p.replace(new RegExp(MONW1, 'gi'), ' ').replace(/\b(?:to|from|through|until|till|thru|and|mon|tue|wed|thu|fri|sat|sun)[a-z]*\b/gi, ' '))) bad = true; } else if (/^(?:(?:The|the|L[ea]|El|La)\s+)?[A-Z\u00c0-\u00dd]/.test(p) && p.split(/\s+/).length < 8 && !/[:!?]/.test(p) && !ADULTS1.test(p)) names++; else if (p.length > 40) bad = true; });
    return bad || names < 2 || (P.every(function (p) { return HOTELISH.test(p) || HOUSES.test(p) || nextDate(p); }) && !head) ? null : (head && !/^\W*(?:hotels?|h\u00f4tels?|hoteles|options?|places|choices)\W*$/i.test(head) ? [head + ':'] : []).concat(P);
  }
  var LISTS1 = /^\W*(?:[A-Za-z']+\s+){0,3}(?:short-?\s?list|wish-?\s?list|contenders|finalists|candidates|front-?runners|possibilities|top (?:picks|choices|\d))\W*$/i;
  var NUMDAY = /^(.{3,60}?)(?:\s*[,;:.]\s+|\s+(?:--?|\u2013|\u2014)\s+|\s+)((?:(?:from|for|on|du|del|le|el)\s+)?(?:(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*\.?,?\s+)?(?:\d{1,2}[\/.-]\d|20\d\d-\d|\d{1,2}(?:st|nd|rd|th)?\s+(?:to\s+\d{1,2}\s+)?(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d).*)$/i;
  function numbered(l) {
    if (l.length > 500 || LK.test(l) || /[|\t]|https?:/.test(l)) return null;
    var R = /(^|[\s:(])\(?([1-9]|[a-e])[.)]\s+(?=[A-Z\u00c0-\u00dd])/g, m, P = [], k, out = [], last;
    while ((m = R.exec(l))) { k = /\d/.test(m[2]) ? +m[2] : m[2].charCodeAt(0) - 96; if (k === P.length + 1) P.push({ a: m.index, e: R.lastIndex }); }
    if (P.length < 2 || /\d/.test(l.slice(0, P[0].a).replace(/[^\d]/g, '')) && nextDate(l.slice(P[0].e, P[1].a))) return null;
    for (k = 0; k < P.length; k++) out.push(l.slice(P[k].e, k + 1 < P.length ? P[k + 1].a : l.length).trim().replace(/[,;]$/, ''));
    if (out.slice(0, -1).some(function (h) { return h.split(/\s+/).length > 7 || nextDate(h) || /[.:?!]\s/.test(h.replace(/\b(?:St|Ste|Mt|Ft|Dr|[A-Z])\.\s/g, '')); })) return null;
    last = out[out.length - 1];
    if (nextDate(last)) {   // the last name ends where the days begin ("The St. Anthony, May 14-16"), or before " -- "; no such place: the older rules read the line
      m = NUMDAY.exec(last) || /^(.{3,60}?)\s+(?:--|\u2013|\u2014)\s+(.*)$/.exec(last); if (!m || nextDate(m[1]) || !nextDate(m[2])) return null;
      out.pop(); out.push(m[1], m[2]);
    }
    k = l.slice(0, P[0].a).trim().replace(/:$/, ''); return (k && nextDate(k) ? [k] : []).concat(out);
  }
  function shaped(text) {
    var L = text.split('\n'); if (L.filter(function (l) { return l.trim(); }).length > 2) L = L.filter(function (l) { return !LISTS1.test(l) || HOTELISH.test(l.replace(/\bhotels?\b/i, '')); });
    L = L.map(function (l) { var m = l.length < 300 && !LK.test(l) && !/[|\t]|https?:/.test(l) ? /^([^:]{4,80}):\s+(?=[A-Z\u00c0-\u00dd])(.*)$/.exec(l) : null; return m && /(?:^|[\s,(])(?:\d{1,2}|two|three|four|five|six|seven|eight)\s+(?:adults?|people|persons|guests|women|men|girls|guys|friends|of us|ladies|couples|rooms?)\b/i.test(m[1]) && !HOTELISH.test(m[1]) && !HOUSES.test(m[1]) && !nextDate(m[1]) && (HOTELISH.test(m[2]) || HOUSES.test(m[2])) ? m[2] : l; });
    if (L.length > 1) L = L.filter(function (l) { return LK.test(l) || /[|\t]/.test(l) || !HEADL1.test(l) || HOTELISH.test(l) || HOUSES.test(l.replace(/^[^:=]*[:=]\s*/, '')) || nextDate(l); });
    return [].concat.apply([], L.map(function (l) { return (l.trim() && (townStays(l) || semiNames(l) || numbered(l))) || [l]; })).join('\n');
  }
  function asSent(text) {
    CROSSED = []; HERE = {}; PAIRED = []; text = shaped(String(text || '').replace(/\r\n?/g, '\n'));
    text = String(text || '').replace(/^(.*[|\t,;]\s*)in(\s*[|\t,;]\s*)out(?=\s*(?:[|\t,;]|$))/im, function (m, a, b) { return /\d/.test(m) || !/(?:hotel|name|property)/i.test(a) ? m : a + 'Check-in' + b + 'Check-out'; });
    var L = String(text || '').split(/\r?\n/), stamp = /^\W?\[?(?:\d{1,2}[\/.]\d{1,2}[\/.]\d{2,4},?\s+)?\d{1,2}:\d\d(?::\d\d)?\s*(?:[ap]m)?\]?\s*(?:[-\u2013]\s*)?[^:\n]{1,25}:\s+/i, gap = function (x) { return x.trim().split(/ {2,}/).length > 2; };
    if (L.filter(function (x) { return stamp.test(x); }).length > 1) L = L.map(function (x) { return x.replace(stamp, ''); });   // "[10:15] Dev: Ahilya by the Sea"
    var ST1 = /^\W*([A-Z][A-Za-z.' -]{2,30}),\s*(?:AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|DC)(?:\s+\d{5})?\W*$/, TW1 = L.filter(function (x) { return ST1.test(x); }); if (TW1.length === 1 && !HOTELISH.test(TW1[0]) && !/^\W*The\s/.test(TW1[0]) && !townOnly(tidy(TW1[0])) && L.some(function (x, k) { return x !== TW1[0] && (L[k + 1] === TW1[0] || L[k - 1] === TW1[0]) && !nextDate(x) && isHouse(tidy(x)); })) L = L.map(function (x) { return x === TW1[0] ? 'City: ' + ST1.exec(x)[1] : x; });
    if (L.length > 2) L = L.map(function (x, k) { if (x.length > 120 || LK.test(x) || /[|\t]/.test(x) || !/20\d\d/.test(x) || !/\b(?:list|options?|candidates|choices|picks|finalists|shortlist|hotels|ideas|favou?rites|contenders|places|dates|plan)\b/i.test(x) || L.slice(k + 1).filter(function (y) { return y.trim() && !nextDate(y); }).length < 2) return x; var r = readOne(x); return r.i && r.o && r.h && !HOTELISH.test(r.h.replace(/\bhotels\b/i, '')) && /^[A-Z][a-z']*(?:\s[a-z']+)*$/.test(tidy(r.h)) && tidy(r.h).split(/\s+/).every(function (w) { w = w.replace(/'/g, ''); return /^(?:the|is|are|for|of)$/i.test(w) || ASKW.test(w) || MORE1.test(w) || MORE2.test(w); }) ? r.i + ' to ' + r.o + ':' : x; });
    var full = L.filter(function (x) { return x.trim(); }), F1 = full[0] || ''; if (full.length > 2 && !HOTELISH.test(F1) && !HOUSES.test(tidy(F1)) && !LK.test(F1) && !/[|\t]/.test(F1) && full.slice(1).every(function (x) { var r = readOne(x); return r.i && r.o && /20\d\d/.test(x) && r.h; }) && (new RegExp('^[^\\d]{2,40}\\b' + MONW1 + '\\s+20\\d\\d\\W*$', 'i').test(F1) || (!/\d/.test(F1) && WORDS.test(F1) && ((F1 === F1.toUpperCase() && tidy(F1).indexOf(' ') > 0) || /\b(?:coast|riviera|region|islands?|lakes?|valley|alps|peninsula|highlands|countryside)\W*$/i.test(F1))))) L = L.map(function (x) { return x === F1 ? '' : x; });
    L = townChain([].concat.apply([], L.map(function (x) { return (x.trim() && stays(x)) || [x]; })));
    L = [].concat.apply([], L.map(function (x) { return (x.trim() && (bracketed(x) || chained(x) || couple(x))) || [x]; }));
    var none = function (x) { return !HOTELISH.test(x) && !HOUSES.test(x); }, who = /^\s*[A-Z\u00c0-\u00dd][^\s\d,]*(?: [A-Z\u00c0-\u00dd][^\s\d,]*){0,2}\s*$/, at = L.filter(function (x) { return HOUR.test(x); }).length, said = function (x) { return (WHOAT.test(x) || WHO2.test(x)) && none(x); }, whos = L.filter(said).length;
    L = L.filter(function (x, k) {
      if (HOUR.test(x) || FURN.test(x) || SITE2.test(x) || (whos > 1 && said(x))) return false;
      return !(who.test(x) && none(x) && ((at > 1 && HOUR.test(L[k + 1] || '')) || (SIGNS.test(L.slice(0, k).filter(function (y) { return y.trim(); }).pop() || '') && !L.slice(k + 1).some(function (y) { return y.trim(); }))));
    });
    var end = L.map(function (x) { return SIGNS.test(x); }).lastIndexOf(true);
    if (end > 0 && L.length - end < 9 && L.slice(0, end).some(function (x) { return !none(x) || LK.test(x); }) && L.slice(end + 1).every(function (x) { return none(x) && !LK.test(x) && !readOne(x).found.length; })) L = L.slice(0, end + 1);
    var by = /^\s*([A-Z\u00c0-\u00dd][^\s\d:,]*(?: [A-Z\u00c0-\u00dd][^\s\d:,]*)?):\s+(\S.*)$/, names = {}, talk = 0;
    L.forEach(function (x) { var m = by.exec(x); if (m && none(m[1]) && !CITY.test(m[1]) && !FIRST.test(m[1]) && !hard(m[1]) && !ABOUT.test(x) && !NOTES.test(x)) { names[m[1]] = (names[m[1]] || 0) + 1; if (chat(m[2]) || CHAT.test(m[2]) || PROSE.test(m[2]) || /\?\s*$/.test(m[2])) talk++; } });
    if (talk && Object.keys(names).some(function (n) { return names[n] > 1; })) L = L.map(function (x) { var m = by.exec(x); return m && names[m[1]] ? m[2] : x; });
    L = L.map(function (x) { return x.replace(PAGE1, '').replace(PAGE2, '$1').replace(/^(\s*(?:[-*+\u2022]\s+)?)\[[ xX]?\]\s+/, '$1'); });
    if (/^\s*(?:[-*\u2022]\s*)?\u2705/m.test(text) && /^\s*(?:[-*\u2022]\s*)?\u274c/m.test(text)) L = L.filter(function (x) { var c = /^\s*(?:[-*\u2022]\s*)?\u274c/.test(x); if (c) CROSSED.push(plainName(x.replace(/^\W+/, '').split(/\s+[-\u2013\u2014]\s|:\s|\s\(/)[0])); return !c; });   // the crossed ones are out
    if (L.filter(gap).length > 2) L = L.map(function (x) { return gap(x) ? x.trim().replace(/ {2,}/g, '\t') : x; });
    L = L.map(function (x) { var m = /^(\W*)(?:stay(?:ing|s)?|sleep(?:ing)?|overnight(?:ing)?)\s+at\s+(?:the\s+)?(?=[A-Z\u00c0-\u00dd])/i.exec(x); return m && !LK.test(x) && houseIn(x.slice(m[0].length)).length ? m[1] + x.slice(m[0].length) : x; });
    if (L.some(function (x) { return isHouse(plainName(x)) || (HOTELISH.test(x) && nextDate(x)); })) L = L.filter(function (x) { var r; return !(/^\W*(?:(?:booked|reserved|ordered|purchased|paid|created|issued)(?:\s+on)?|(?:booking|reservation|order|issue|payment)\s+(?:date|made|created)(?:\s+on)?)\W/i.test(x) && (r = readOne(x)).found.length === 1 && !HOTELISH.test(x) && !HOUSES.test(x)); });
    L = L.map(function (x) { return /^\W*(?:who|travell?ers|guests|party|qui|voyageurs|qui\u00e9nes?|viajeros)\s*:\s*(?:me|my|us|just|moi|nous|yo|nosotros)\b[^.]{0,40}$/i.test(x) ? '' : x; });
    L = L.map(function (x) { return /[|\t]/.test(x) || LK.test(x) || !nextDate(x) ? x : x.replace(/[\s,;\u00b7-]+(?:guests?|adults?|people|travell?ers?|rooms?|pax|occupancy)\s*:\s*\d{1,2}(?=\s*(?:$|[,;.]|[A-Za-z]+\s*:))/gi, ' '); });
    if (L.length > 2) L = L.filter(function (x) { return !LIKED.test(x); });
    var IO = L.map(function (x) { var d = LK.test(x) || /[|\t]/.test(x) ? null : nextDate(x), w; if (!d || d.days.length !== 1) return ''; w = (x.slice(0, d.at) + ' ' + x.slice(d.end)).replace(new RegExp('\\b' + WD3 + '(?![a-z])', 'gi'), ' ').replace(/[^A-Za-z]+/g, ' ').trim(); return /^(?:(?:we |i )?arrive|in|starts?|starting|begins?)$/i.test(w) ? 'in' : /^(?:(?:we |i )?leave|out|ends?|ending|(?:go |fly |drive )?(?:back )?home)$/i.test(w) ? 'out' : ''; }), io = IO.filter(Boolean).join(' ');
    if (/^in out(?: in out)*$/.test(io)) L = L.map(function (x, k) { var d = IO[k] && nextDate(x); return d ? (IO[k] === 'in' ? 'Check-in: ' : 'Check-out: ') + x.slice(d.at, d.end) : x; });
    L = L.map(function (x) { var P = LK.test(x) || !/\([^()\d]{3,30}\)/.test(x) ? [] : x.split(/\s+(?:or|vs\.?|and)\s+/i); return P.length > 1 && P.every(function (p) { return isHouse(tidy(p.replace(/\s*\([^()\d]{3,30}\)/g, ''))); }) ? x.replace(/\s*\([^()\d]{3,30}\)/g, '') : x; });   // "Hotel A (Uptown) or Hotel B (Museum District)"
    var NI = L.filter(function (x) { return /^\W*(?:(?:number|no\.?) of )?nights?\W*:\s*\d{1,2}\W*$/i.test(x); }), AR = L.filter(function (x) { var r = nextDate(x) && readOne(x); return r && r.found.length; });
    if (NI.length === 1 && AR.length === 1 && /^\W*(?:arriv\w*|check[ -]?in|from|start\w*)\b/i.test(AR[0]) && !readOne(AR[0]).o) L = L.map(function (x) { return x === NI[0] ? '' : x === AR[0] ? x.replace(/\s+$/, '') + ', ' + /\d+/.exec(NI[0])[0] + ' nights' : x; });
    L = L.map(function (x) { var m = /^(\s*(?:[-*+\u2022]\s+|\d{1,2}[.)]\s+)?)([A-Z\u00c0-\u00dd][^:]{3,60}):\s+([a-z\u00e0-\u00ff][^:]*)$/.exec(x); return m && !nextDate(x) && !LK.test(x) && !HOTELISH.test(m[3]) && (isHouse(m[2]) || /^The\s[A-Z]/.test(m[2])) && !GENERAL.test(m[2]) && !TIER.test(m[2]) && !SAYS.test(m[2]) ? m[1] + m[2] : x; });
    if (L.some(function (x) { return isHouse(plainName(x)); }) || L.some(function (x) { return /\bhotels?\b[^:]*:/i.test(x); })) L = L.map(function (x) { return LK.test(x) || HOTELISH.test(x.replace(/\bnotes for\b/i, '')) ? x : /^\W*(?:dinner|lunch|brunch|drinks|breakfast|coffee|spa day|tickets?)\s+(?:at|in|for|with)\s|^\W*notes?\s+(?:for|on|about)\s+\S+(?:\s\S+)?\W*$/i.test(x) && !nextDate(x) ? '' : x.replace(/^\W*(?:flights?|we)\s+(?:are\s+|is\s+)?(?:booked|confirmed|done)\W+(?=(?:we\s+)?(?:land|arriv|fly)\w*\b)/i, '').replace(/^\W*(?:(?:we|i)\s+)?land(?:ing|s)?\b/i, 'Arrive').replace(/\bfly(?:ing)?\s+(?:back|home)\b/i, 'depart'); });
    L = [].concat.apply([], L.map(lineUp));
    L = L.map(function (x) { return LK.test(x) ? x : x.replace(/^\W*(?:seremos|somos|vamos a ser|nous (?:serons|sommes)|on sera|we(?:'|\u2019)?(?:re| are| will be|ll be))\s+(?:\S+\s+)?(?:adult\w*|people|personnes?|personas?|guests?)?\s*(?:\u00e0|en|at|in)\s+(?:el\s+|la\s+|l['\u2019]\s*|le\s+|the\s+)?(?=[A-Z\u00c0-\u00dd])/i, ''); });
    var AB = L.map(function (x) { var m = /^\s*\(?([a-hA-H])[.)]\s+(?=\S)/.exec(x); return m ? m[1].toLowerCase() : ''; }), ab = AB.filter(Boolean).join('');   // "a) Park MGM", "B. The San Luis Resort"
    if (ab.length > 1 && 'abcdefgh'.indexOf(ab) === 0) L = L.map(function (x, k) { return AB[k] ? x.replace(/^\s*\(?[a-hA-H][.)]\s+/, '- ') : x; });
    var D1 = byDays(L) || diary(L); if (D1) return D1;
    HERE = townsHere(L);
    var B3 = [[]]; L.forEach(function (x) { if (x.trim()) B3[B3.length - 1].push(x); else if (B3[B3.length - 1].length) B3.push([]); }); B3 = B3.filter(function (b) { return b.length; });
    var headed3 = B3.length > 1 && B3.every(function (b) { var r = b.length > 1 ? readOne(b[0]) : null; return r && r.i && r.o && !r.h && !b.slice(1).some(function (y) { return nextDate(y) || /[|\t]/.test(y) || LK.test(y); }); }), town3 = function (y) { y = tidy(y); return !HOTELISH.test(y) && !HOUSES.test(y) && y.split(' ').length < 4 && titled(y) && isName(y, true) && !/^\s*[-*+\u2022\d]/.test(y); };
    if (headed3 && B3.every(function (b) { return b.length > 2; }) && B3.some(function (b) { return !!townOnly(b[1]); }) && B3.every(function (b) { return !!townOnly(b[1]) || town3(b[1]); })) B3.forEach(function (b) { if (!townOnly(b[1])) HERE[tidy(b[1]).toLowerCase()] = 1; });
    else if (headed3 && !B3.every(function (b) { return !!townOnly(b[1]); })) { L = [].concat.apply([], B3.map(function (b) { var r = readOne(b[0]); return [''].concat(b.slice(1).map(function (y) { return !WORDS.test(y) || aside(y) || several(y) || /:\s*$/.test(y) || /\b(?:or|and|vs)\b/i.test(y) ? y : y.replace(/\s+$/, '') + ', ' + r.i + ' to ' + r.o; })).concat(b.slice(1).some(function (y) { return several(y) || /\b(?:or|and|vs)\b/i.test(y); }) ? [b[0]] : []); })); B3 = []; }
    if (B3.length > 1 && B3.every(function (b) { var r = b.length > 2 ? readOne(b[0]) : null; return r && r.i && r.o && !r.h && !!townOnly(b[1]) && !nextDate(b[1]); })) L = [].concat.apply([], B3.map(function (b) { return ['', b[1], b[0]].concat(b.slice(2)); }));
    L = L.map(saidFirst).map(function (x) { return x.replace(/^(\W*)hoteles(?=\s*:)/i, '$1Hotels').replace(/\s+(?:pour|para|por)\s+l[ea]s\s+(?=from\s)/i, ' '); });
    L = [].concat.apply([], L.map(function (x) { var P = x.length < 400 && !LK.test(x) && !/[|\t]/.test(x) ? x.split(/[.,;]?\s+(?:and\s+)?then\s+(?:(?:we|i)\s+(?:move|go|stay|switch)\s+(?:to|at)\s+)?/i) : [x]; return P.length > 1 && P.every(function (p) { var r = readOne(p); return r.i && r.o && (p.match(/[A-Z\u00c0-\u00dd][^\s,.;]*(?:\s+(?:[A-Z\u00c0-\u00dd&\d][^\s,.;]*|of|the|at|de|la|on))*/g) || []).some(function (h) { return isHouse(tidy(h)); }); }) ? P.map(function (p) { return p.replace(/^(?:at\s+)?the\s+(?=[A-Z])/, 'The '); }) : [x]; }));
    L = [].concat.apply([], L.map(function (x) { var y = labelled(x); return y && y.L && !y.plain ? y.L : asked(x) || [x]; }));
    return L.map(function (x) {
      if (!/#|\*\*|__/.test(x) && TIER.test(x)) return '';
      if (!/\*\*|[|\t]/.test(x)) x = x.replace(/^(\s*(?:[-*+\u2022]\s+|\d{1,2}[.)]\s+)?)([*_])(?![\s*_])([^*_\n]{2,80}?)\2(?=[\s,.;:!?]|$)/, '$1$3');
      return /^\s*(?:#{1,6}\s|\*\*|__)/.test(x) && GENERAL.test(x) ? '' : x;
    });
  }
  var EVENT = /\b(?:trip|holidays?|vacation|weekend|getaway|honeymoon|anniversary|birthday|wedding|conference|festival|marathon|dates?|break|itinerary|plans?|tour|cruise|flights?|meeting|stay(?:ing|s)?|visit(?:ing)?|nights?|arriv\w*|depart\w*|leav\w*)\b/i;
  var SAYS = /(?:^|[^a-z\u00c0-\u024f])(?:is|are|was|were|it(?:'|\u2019)?s|looks?|likes?|prefers?|wants?|choice|between|decide|should|recommended|stay(?:ed|ing)?|booked|also|considering|found|think|thinking|check|est|sont|pr\u00e9f\u00e8re|sinon|soit|es|son|opci\u00f3n|prefiero|prefiere)(?![a-z\u00c0-\u024f])/i;
  var SIGHT = /\b(?:loop|strand|strip|quarter|village|old town|beach|riverwalk|museums?|parks?|gardens?|palace|theat(?:er|re)|stadium|arena|airport|cent(?:er|re)|bar|restaurant|caf\u00e9|cafe|square|bridge|tower|pier|coast|islands?|lakes?|river|mountains?|district|downtown|convention|church|cathedral|market|plaza|zoo|aquarium|university|hospital|station|street|avenue|boulevard|bay|harbou?r|world|kingdom|uk|usa|us|states|hamptons|cotswolds|keys|catskills|poconos|berkshires|algarve|alps|bronx|rockies|dolomites|highlands|weekend|[a-z]+day|show|game|concert|series|cup|open|derby|festival|marathon|hotel|h\u00f4tel|resort|inn|places?|rooms?|dates?|price|rate|total|best|same|first|second|third|next|other|whole|kids?|wife|husband|family)\b/i;
  function namesIn(x) {
    var out = [], re = /(?:(^|[^A-Za-z\u00c0-\u024f])(the|le|la|el)\s+|\bl['\u2019]\s*)?((?:[A-Z\u00c0-\u00dd][^\s,;:/?!.()"]*|h[o\u00f4]tel(?=\s+[A-Z]))(?:\s+(?:[A-Z\u00c0-\u00dd\d&][^\s,;:/?!.()"]*|(?:of|the|at|de|la|del|du|des|on|by)(?:\s+the)?(?=\s+[A-Z\u00c0-\u00dd])))*)/g, m;
    if (x.length > 400) return out;
    while ((m = re.exec(x))) {
      var f = tidy(m[3]), art = m[2] || '', k = 0; if (/^(?:The|Le|La|El)\s/.test(f)) { art = f.split(' ')[0]; f = f.slice(art.length + 1); }
      while (k++ < 4 && f.indexOf(' ') > 0 && ASKW.test(f.split(' ')[0].replace(/['\u2019.]/g, '')) && !/^(?:The|Hotel|H\u00f4tel|La|Le|El|Four)$/.test(f.split(' ')[0])) { f = f.slice(f.indexOf(' ') + 1); art = ''; if (/^(?:The|Le|La|El)\s/.test(f)) { art = f.split(' ')[0]; f = f.slice(art.length + 1); } }
      if (f.length < 3 || f.length > 60 || nextDate(f) || hard(f) || townOnly(f) || new RegExp('^' + LAND + '$', 'i').test(f) || FIRST.test(f)) continue;
      var h = (art && /^the$/i.test(art) ? 'The ' : art ? art.charAt(0).toUpperCase() + art.slice(1) + ' ' : '') + f, s = isHouse(f) && strong(f) > 1 || isHouse(h) && strong(h) > 1;
      if (!s && !(art && !new RegExp(SIGHT.source + '$', 'i').test(f) && !EVENT.test(f) && !OCCASION.test(f) && !ASKW.test(f) && isName('The ' + f, true))) continue;
      if (s && !art) h = f; if (!out.some(function (y) { return has(y, f); })) out.push(h);
    }
    return out;
  }
  function alone(p, name) {
    if (/\b(?:than|vs\.?|versus)\b/i.test(p) && p.replace(name.replace(/^(?:The|Le|La|El)\s+/, ''), ' ').split(/[^A-Za-z\u00c0-\u024f'\u2019]+/).some(function (w) { w = w.replace(/['\u2019]/g, ''); return /^[a-z\u00e0-\u00ff]{3,}$/.test(w) && !ASKW.test(w) && !MORE1.test(w) && !MORE2.test(w); })) return false;
    return !(p.replace(name.replace(/^(?:The|Le|La|El)\s+/, ''), ' ; ').match(/[A-Z\u00c0-\u00dd][^\s,;:/?!.()"]*(?:\s+[A-Z\u00c0-\u00dd][^\s,;:/?!.()"]*)*/g) || []).some(function (g) {
      g = g.split(/\s+/).filter(function (w) { return !ASKW.test(w.replace(/['\u2019.]/g, '')) && !/^(?:It|If|Its|Since|Both|All|There|This|That|The|But|And|Or|Also|Which|When|Where|Because|As|At|In|On|For|To|With|Near|Close)$/.test(w); }).join(' ');
      return g.length > 2 && !new RegExp(SIGHT.source + '$', 'i').test(g) && !townOnly(g) && !EVENT.test(g) && !new RegExp('^' + LAND + '$', 'i').test(g) && !nextDate(g + ' 14') && !/^(?:mon|tues|wednes|thurs|fri|satur|sun)day$/i.test(g);
    });
  }
  var SAIDTEXT = [];
  function lostOf(lines, rows, beside) {
    var out = [], over = [], own = function (r) { return r.h.split(',')[0]; };
    var stands = function (h, line) { return rows.some(function (r) { return !lacks(sig(own(r)), line).length || !lacks(sig(h.split(',')[0]), own(r)).length; }) || out.some(function (x) { return twins(x, h); }); };
    var name = function (q) { var h = noNote(q.h.replace(FACE, '')); if (h && h.indexOf('(') < 0) h = h.replace(/\)/g, ''); return h && h.length > 2 && nameish(h) && titled(h) && h.length < 60 && h.split(/\s+/).length < 8 && !CHAT.test(h) && !EVENT.test(h) && !OCCASION.test(h) && !FILLER.test(h) && !OFF.test(h) && !(GOING.test(h) && !HOTELISH.test(h)) ? h : ''; };
    lines.forEach(function (line) {
      if (columns(line)) return;
      if (line.length < 400 && !/[|\t]/.test(line) && !LK.test(line) && readOne(line).found.length) houseIn(line).forEach(function (f) { f = tidy(f.replace(/^(?:The\s+)?(?:We|I|My|Our|Or|And|But|Maybe|Then|Also|Hey|Hi|Please)\s+/, '')); if (isHouse(f) && strong(f) > 1 && f.length < 60 && !hard(f) && !rows.some(function (r) { return has(r.h, f) || has(f, r.h.split(',')[0]); }) && !stands(f, f)) out.push(f); });
      split(line.slice(0, 2000)).forEach(function (s) {
        var q = readOne(s), h = q.i && q.o && !q.hash && !q.colon ? name(q) : '', under;
        if (!/[|\t]/.test(s) && !several(line.slice(0, 2000))) q.beside.forEach(function (x) { if (!stands(x, x)) out.push(x); });
        if (!h || stands(h, s)) return;
        under = rows.filter(function (r) { return has(r.h.slice(own(r).length), h); });   // it stands behind other hotels as their town
        if (!under.length) out.push(h); else if (!/^\W*(?:stop|days?|nights?|leg|part)\s*#?\s*\d|^\s*\*\*[^*]+\*\*\W*$/i.test(s)) over.push({ h: h, R: under, d: q.i + q.o });
      });
    });
    if (over.length === 1 && (over[0].R.length === 1 || over[0].R.some(function (r) { return r.link || r.i + r.o !== over[0].d; }))) { out.push(over[0].h); over[0].R.forEach(function (r) {
      if (!r.link) return;
      var l = r.links.filter(function (l) { return l.in >= ymd(today); })[0]; r.h = own(r); if (l && r.i + r.o === over[0].d) { r.i = l.in; r.o = l.out; r.by = 'link'; }   // then the link's own nights are the ones we know
    }); }
    if (rows.length > 1) lines.forEach(function (line) {
      var m = /^\s*(?:#{1,6}\s+)?(?:\d{1,2}[.)]|[-*+\u2022])\s+(?:\*\*|__)(.{4,70}?)(?:\*\*|__)/.exec(line) || /^\s*(?:\d{1,2}[.)]|[-*+\u2022])\s+([^*_:(]{4,60}?)(?:\s+[-\u2013\u2014]\s.*|:\s.*|\s\(.*)?$/.exec(line), h = m ? plainName(m[1]).replace(/\s*:\s*$/, '') : '';
      if (h && !TRIPONLY.test(h) && /^[A-Z\u00c0-\u00dd]/.test(h) && h.split(/\s+/).length < 9 && HOTELISH.test(h) && titled(h) && !/^hotels?\b[^A-Z]*$|\?|:\s/i.test(h) && !/\b(?:hotels|hostels|resorts|inns)\s+(?:in|for|near|at|around|by)\b/i.test(h) && !/\b(?:fees?|tax(?:es)?|prices?|rates?|tips?|costs?|reviews?|options?|cancellation)\b|\b(?:parking|breakfast|amenities|picks?|choices?)$/i.test(h) && !readOne(h).found.length && !stands(h, h)) out.push(h);
    });
    var B9 = SAIDTEXT.map(function (l) { var m = /^\s*(?:[-*+\u2022]|\d{1,2}[.)])\s+\W{0,2}([^\d(:;|\t]{4,50}?)\W{0,2}\s*(?:[-\u2013\u2014(:,].*)?$/.exec(l); return m ? m[1].trim() : ''; }).filter(function (h) { return h && /^[A-Z\u00c0-\u00dd]/.test(h) && h.split(/\s+/).length < 6 && h.split(/\s+/).length > 1 && h.split(/\s+/).every(function (w) { return /^(?:[A-Z\u00c0-\u00dd&]|of$|the$|and$|at$|on$|by$|in$|de$|du$|la$|le$|del$|amo$)/.test(w); }); }),
      M9 = B9.filter(function (h) { return !rows.some(function (r) { return has(r.h, h) || has(h, own(r)); }) && !stands(h, h); });
    if (M9.length && B9.length - M9.length >= Math.max(1, M9.length / 2) && B9.length < 30) M9.forEach(function (h) { if (!CITY.test(h) && !OFF.test(h) && !hard(h)) out.push(h); });
    if (lines.join('\n').length < 900) lines.forEach(function (line) { if (SAYS.test(line) && !/[|\t]|https?:|www\.|@|\.com|\*\*|^\s*(?:[-*+\u2022#]|\d{1,2}[.)])\s/.test(line) && !LK.test(line)) namesIn(line).forEach(function (f) { var g = f.replace(/^(?:The|Le|La|El)\s+/, ''); if (!rows.some(function (r) { return has(r.h, g); }) && !out.some(function (o) { return has(o, g); }) && !stands(f, f)) out.push(f); }); });
    lines.forEach(function (line) { if (line.length < 400 && !/[|\t]|https?:|www\.|@|\.com/.test(line) && !LK.test(line)) (line.match(/(?:^|\s)[A-Za-z0-9]+hotel(?=[\s,.;:!?(]|$)/g) || []).forEach(function (w) { w = w.trim(); if (!/^(?:the|a|my|our)hotel$/i.test(w) && !rows.some(function (r) { return has(r.h, w); }) && !stands(w, w)) out.push(w); }); });
    var ITEM = /^\s*(?:[-*+\u2022]\s+|\d{1,2}[.)]\s+)?(?:\*\*|__)([^*_]{3,60}?)(?:\*\*|__)\s*[:\u2013\u2014(-]/, I1 = lines.map(function (l) { var m = ITEM.exec(l), h = m ? plainName(m[1]).replace(/\s*:\s*$/, '') : ''; return h && !nextDate(h) && /^(?:l['\u2019])?[A-Z\u00c0-\u00dd\d]/.test(h) ? h : ''; }).filter(Boolean), in1 = function (h) { return rows.some(function (r) { return has(r.h, h); }); };
    if (I1.filter(in1).length > 1) I1.forEach(function (h) { if (!in1(h) && isName(h, true) && titled(h) && h.split(/\s+/).length < 7 && !GENERAL.test(h) && !TIER.test(h) && !TRIPONLY.test(h) && !EVENT.test(h) && !hard(h) && !townOnly(h) && !/\b(?:tips?|notes?|prices?|budget|parking|breakfast|location|dates?|check|dining|restaurants?|food|transport\w*|weather|safety|booking|getting|pros?|cons?|why|when|where|what|how)\b/i.test(h) && !stands(h, h)) out.push(h); });
    CROSSED.forEach(function (h) { if (h && isName(h, true) && titled(h) && !stands(h, h)) out.push(h); });
    lines = lines.concat(SAIDTEXT.filter(function (l) { return lines.indexOf(l) < 0; }));   // also what a sentence lost on its way into rows
    lines.forEach(function (line) { if (line.length < 400 && !/[|\t]|https?:|www\.|@|\.com/.test(line) && !LK.test(line)) line.replace(/(?:^|[^A-Za-z\u00c0-\u024f])(?:[Hh]otel(?:'s|\u2019s| is| was)|[Ii]f not,?|[Ss]inon,?|[Ss]i no,?|[Oo]r|vs\.?|versus|than|rather(?: have| stay at| book| do)?|instead of|[Oo]therwise,?|[Aa]lternatively,?|(?:[Bb]ackup|option|choice|pick|one) is|ou|o)\s+(?:the\s+|The\s+)?([A-Z\u00c0-\u00dd][A-Za-z\u00c0-\u024f'\u2019-]+(?:\s+(?:(?:of|at|on|the|de|la|del|du)\s+)*[A-Z\u00c0-\u00dd][A-Za-z\u00c0-\u024f'\u2019-]+)+)/g, function (m, f) { f = tidy(f); if (f.length < 50 && titled(f) && isName(f, true) && !hard(f) && !townOnly(f) && !nextDate(f + ' 14') && !new RegExp('^' + LAND + '$', 'i').test(f) && !EVENT.test(f) && !OCCASION.test(f) && !SITES.test(f) && !ASKW.test(f.split(' ')[0]) && !/\b(?:Room|Suite|Bed|King|Queen|Airport|Beach|Park|County|Island|Museum|Center|Street|Avenue|University)$/.test(f) && !rows.some(function (r) { return has(r.h, f) || has(f, r.h.split(',')[0]); }) && !out.concat(beside).some(function (o) { return has(o, f) || has(f, o); }) && !stands(f, f) && !lines.some(function (l) { return new RegExp('\\b(?:in|to|near|around|visit(?:ing)?)\\s+' + f.replace(/[^\w\s\u00c0-\u024f]/g, '.')).test(l); })) out.push(f); return m; }); });
    lines.forEach(function (line) { if (line.length < 400 && !/[|\t]|https?:/.test(line) && !LK.test(line)) line.replace(/(?:^|[^A-Za-z])(?:[Jj]ust|[Ii]nstead|[Mm]aybe|[Pp]refer|[Tt]ry|[Ww]ant|[Rr]ather)\s+(The(?:\s+[A-Z][A-Za-z\u00c0-\u024f'\u2019-]{2,})+)/g, function (m, f) { if (f.length < 50 && !townOnly(f) && !CITY.test(f.slice(4)) && !EVENT.test(f) && !OCCASION.test(f) && !rows.some(function (r) { return has(r.h, f.slice(4)); }) && !out.some(function (o) { return has(o, f.slice(4)); }) && !stands(f, f)) out.push(f); return m; }); });
    lines.forEach(function (line) { if (line.length < 400 && !/[|\t]|https?:|www\.|@|\.com/.test(line) && !LK.test(line)) houseIn(line).forEach(function (f) { f = tidy(f.replace(/^(?:The\s+)?(?:We|I|My|Our|Or|And|But|Maybe|Then|Also|Hey|Hi|Please)\s+/, '')); var g = f.replace(/^(?:The|Le|La|El)\s+/, ''); if (isHouse(f) && (strong(f) > 1 || /[A-Z][A-Za-z\u00c0-\u024f'\u2019]{2,} (?:Hotel|H\u00f4tel|Resort|Inn|Lodge) [A-Z]/.test(f)) && f.length < 60 && !hard(f) && !/\b(?:Room|Suite|Chambre|Habitaci\u00f3n)$/.test(f) && !rows.some(function (r) { return has(r.h, g) || has(f, r.h.split(',')[0]); }) && !out.concat(beside).some(function (o) { return has(o, g) || has(f, o); }) && !stands(f, f)) out.push(f); }); });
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
    return out || short1(rows, lines);
  }
  function short1(rows, lines) {
    if (!rows.length || !rows.every(function (r) { return r.i && r.o && !r.box; })) return null;
    var S = {}, all = 0, from = rows.map(function (r) { return r.i; }).sort()[0], to = rows.map(function (r) { return r.o; }).sort().pop(), ok = [between(from, to)], N = [];
    rows.forEach(function (r) { if (!S[r.i + r.o]) { S[r.i + r.o] = 1; all += between(r.i, r.o); } ok.push(between(r.i, r.o)); }); ok.push(all);
    lines.forEach(function (line) {
      if (line.length > 2000 || /[|\t]|https?:/.test(line) || LK.test(line)) return;
      digits(line).replace(/(^|[^\d.,\/$\u20ac\u00a3-])(\d{1,2})[\s-]*(?:nights?|nuits?|noches?)(?![a-z])([^,.;\n]{0,40})/gi, function (m, a, n, after, at) { if (+n && +n < 31 && ok.indexOf(+n) < 0 && N.indexOf(+n) < 0 && !/\b(?:free|minimum|min\.?|at least|or more|per|every|package|sale|offer|for the price|cancel\w*|before)\b/i.test(digits(line).slice(Math.max(0, at - 25), at) + ' ' + after)) N.push(+n); });
    });
    if (!N.length) return null;
    var r = rows[rows.length - 1]; return { n: N[0], i: r.i, o: r.o };
  }
  function astray(rows, lines) {
    var P = [], dim = false, now = ymd(today), had = function (p) { return rows.some(function (r) { return r.i === p[0] && r.o === p[1]; }); };
    lines.forEach(function (line) {
      if (columns(line) || line.length > 2000 || /\b(?:cancel\w*|refund\w*|sale|offer|valid|closed|booked (?:on|by)|deadline|renovat\w*)\b/i.test(line)) return;
      split(line).forEach(function (s) { var q = readOne(s); if (/20\d\d/.test(s) && (q.i > now || q.o > now) && (q.found.length > 1 || q.odd) && !(q.i && q.o && between(q.i, q.o) <= 30)) dim = true; if (q.i >= now && q.o && between(q.i, q.o) <= 30 && !P.some(function (p) { return p[0] === q.i && p[1] === q.o; })) P.push([q.i, q.o]);
        var x = s, c = 0, d; while (c < 2 && (d = nextDate(x))) { c += d.days.length; x = x.slice(d.end); }
        if (c === 2 && q.i && q.o && nextDate(x)) { q = readOne(x); if (q.i >= now && q.o && q.i < q.o && between(q.i, q.o) <= 30 && !P.some(function (p) { return p[0] === q.i && p[1] === q.o; })) P.push([q.i, q.o]); }
      });
    });
    var lost = P.filter(function (p) { return !had(p); }), free = rows.filter(function (r) { return r.box || (!r.i && !r.o && !r.odd); });
    if (dim && !P.length && free.length === rows.length) free.forEach(function (r) { r.box = false; r.i = r.o = ''; r.odd = true; });   // days stand there and could not be read: open, not the page's own
    if (!lost.length || !rows.length) return [];
    if (free.length) { free.forEach(function (r) { r.box = false; if (P.length === 1 && free.length === rows.length) { r.i = P[0][0]; r.o = P[0][1]; } else { r.i = r.o = ''; r.odd = true; } }); return []; }
    var from = rows.map(function (r) { return r.i; }).sort()[0], to = rows.map(function (r) { return r.o; }).sort().pop();
    return rows.some(function (r) { return r.odd; }) ? [] : lost.filter(function (p) { return p[0] !== from || p[1] !== to; });   // "Trip dates: May 14 to 19" over two stays that fill them
  }
  function leftSaid(rows) {
    var N = rows.lost || [], n = N.length;
    return !n ? '' : n === 1 ? T('Left out: {name}. If it is a hotel, add it.', { name: N[0] }) : n === 2 ? T('Left out: {name} and {name_b}. If one is a hotel, add it.', { name: N[0], name_b: N[1] })
      : T('Left out: {name}, {name_b} and {n} more. If one is a hotel, add it.', { name: N[0], name_b: N[1], n: n - 2 });
  }
  // ---- how an answer begins, "same dates", who travels (2026-12-29) ----
  var HI = '(?:bonjour|bonsoir|salut|coucou|re-?bonjour|hello|hallo|hi|hiya|hey|hola|buenas(?: (?:tardes|noches))?|buenos d[i\u00ed]as|good (?:morning|afternoon|evening|day)|dear|cher|ch[e\u00e8]re|chers|estimad[oa]s?|querid[oa]s?)(?:(?: [A-Z\\u00c0-\\u00dd][^\\s,!.]*| (?:there|all|again|everyone|everybody|team|guys|friends|folks|both|you two|\u00e0 (?:tous|toutes|vous|toi)|tout le monde|les (?:amis|filles|gars|copains|copines)|a tod[oa]s|chic[oa]s|amig[oa]s|equipo|de nuevo|et|and|y|&)){1,4})?';
  var YES = '(?:avec (?:(?:tr\u00e8s )?grand )?plaisir|bien s[u\u00fb]r(?: que oui)?|bien entendu|\u00e9videmment|parfait|super|g\u00e9nial|excellent|formidable|magnifique|volontiers|absolument|certainement|tout \u00e0 fait|d[\'\\u2019]accord|entendu|compris|c[\'\\u2019]est not\u00e9|not\u00e9|ok(?:ay)?|o\\.?k\\.?|(?:oui|yes|s\u00ed)|tr\u00e8s bien|(?:pas de|aucun) (?:probl\u00e8me|soucis?)|voil\u00e0|' +
    'merci(?: (?:beaucoup|bien|\u00e0 (?:vous|toi)|(?:pour|de) [^!.\\d]{2,50}))?|enchant\u00e9e?|(?:ravie?|heureu(?:x|se)) de [^!.\\d]{2,40}|je (?:vous |t[\'\\u2019])?aide (?:avec plaisir|volontiers)|(?:(?:quel(?:le)? |tr\u00e8s |une? )*(?:bon(?:ne)?|beau|bel(?:le)?|joli[e]?|excellente?|super|superbe|chouette) (?:choix|id\u00e9e|nouvelle|question|programme|projet|plan|destination))|' +
    'claro(?: que s\u00ed)?|por supuesto|perfecto|con (?:mucho )?gusto|desde luego|genial|estupendo|fant\u00e1stico|excelente|fenomenal|vale|de acuerdo|entendido|muy bien|sin problemas?|ciertamente|c\u00f3mo no|encantad[oa](?: de [^!.\\d]{2,40})?|te ayudo encantad[oa]|(?:muchas )?gracias(?: (?:por|a) [^!.\\d]{2,50})?|(?:(?:qu\u00e9 |muy |una? )*(?:buen[a]?|gran|excelente|bonit[oa]|linda?|lindo) (?:elecci\u00f3n|idea|plan|viaje|noticia|pregunta|destino|opci\u00f3n))|' +
    'listo|hecho|anotado|marchando|c[\'\\u2019]est fait|done|all set|noted|sure(?: thing)?|of course|nice|certainly|absolutely|definitely|gladly|perfect|great|awesome|amazing|wonderful|lovely|fantastic|brilliant|cool|got it|understood|no problem|you bet|with pleasure|my pleasure|sounds (?:good|great|lovely|fun|perfect)|(?:i[\'\\u2019]d be |i[\'\\u2019]m |i am |we[\'\\u2019]d be )?(?:happy|glad|delighted) to help(?: [^!.\\d]{2,40})?|thank(?:s| you)(?: (?:so much|again|for [^!.\\d]{2,50}))?|(?:(?:what an? |very |a )*(?:good|great|excellent|nice|lovely|fun|wonderful|fantastic) (?:choice|idea|news|question|plan|trip|pick|destination)))';
  var GREET = new RegExp('^((?:' + HI + '|' + YES + ')(?:\\s*,?\\s*(?:et |and |y )?(?:' + HI + '|' + YES + ')){0,2})\\s*([!.\\u2026]+|$)', 'i'), CRY = /^([^!:\n\d*|\t]{2,70})!+/, SPARK = /^(?:[\s\u00a0\u202f\u00a1\u00bf]|\*\*(?=\s|$)|[\u2190-\u2bff\u3030\u303d\ufe0f\u200d\u20e3]|[\ud83c-\ud83e][\udc00-\udfff])+/;
  var OPENS = /^(?:\*\*)?(?:here(?:['\u2019]s|\s)|below\b|these are\b|i(?:['\u2019]ve| have)? (?:found|picked|selected|chose)\b|voici\b|voil\u00e0\s|ci-dessous|en voici|je (?:vous|te) (?:propose|recommande|sugg\u00e8re)|j['\u2019]ai (?:trouv|s\u00e9lectionn|choisi)|aqu[i\u00ed]\s|estos son|estas son|a continuaci[o\u00f3]n|te (?:dejo|paso|propongo|recomiendo)|he (?:encontrado|seleccionado|elegido))/i;
  function ungreeted(text) {
    if (DAYSAID.test(text) || /20\d\d/.test(text)) text = text.split('\n').map(function (l, k, all) { return HEAD0.test(l) && all.some(function (x, j) { return j !== k && /\S/.test(x) && !/20\d\d/.test(x); }) ? '' : l; }).join('\n').replace(/^\n+/, '');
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
  var SAMEX = /(^|[\s,;:|(])(?:(?:pour|aux|\u00e0|sur|en|for|on|over|at|in|a|con|para)\s+)?(?:(?:les|las|the|los|el|la|le)\s+)?(?:exact(?:ly|ement)?\s+(?:the\s+|les\s+)?)?(?:m[\u00eae]mes?\s+(?:dates?|nuits?|nuit\u00e9es?|jours|s[\u00e9e]jour|p[\u00e9e]riode|semaine|week-?end)|mism[oa]s?\s+(?:fechas?|noches?|d[i\u00ed]as|estancia|semana|fin de semana)|same\s+(?:dates?|nights?|days|stay|week(?:end)?))(?![\w\u00c0-\u024f])(?:\s+(?:as|que|qu['\u2019])\s*[^,;|()\n]{1,40})?(?:\s+(?:too|also|aussi|\u00e9galement|tambi\u00e9n|again))?/i;
  var IDEM = /([,;:|(]\s*|\s[-\u2013\u2014]\s+|\s(?=(?:pareil|igual|idem|[\u00edi]dem|ditto|la m[\u00eae]me chose|lo mismo)[ \t]*[.!]?[ \t]*$))(?:idem|[\u00edi]dem|ditto|same|pareil|igual|lo mismo|(?:la )?m[\u00eae]me chose|\u3003|\u2033)(?:\s+(?:as above|que (?:ci-dessus|arriba|el anterior)|above|dates|fechas))?(?=\s*(?:[,;.!|)]|$))/im;
  var FORALL = /^\W*(?:(?:pour|for|para|en|in|at|\u00e0|dans|chez|de)\s+)?(?:tou(?:s|tes)(?:\s+(?:les|ces)\s+\S+)?|les (?:deux|trois|quatre|cinq|\d|autres)(?:\s+h[o\u00f4]tels)?|partout|tod[oa]s(?:\s+(?:los|las|estos)\s+\S+)?|l[oa]s (?:dos|tres|cuatro|cinco|\d|dem[a\u00e1]s|otr[oa]s)(?:\s+hoteles)?|amb[oa]s|all(?:\s+(?:of\s+)?(?:them|these|hotels|three|four|five|\d))?|both(?:\s+(?:of\s+)?(?:them|these|hotels))?|each|every(?:where|\s+hotel)|the\s+(?:rest|others?))?\W*$/i;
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
  var MON12 = ['jan(?:uary|vier)?|janv|enero|ene', 'feb(?:ruary|rero)?|f[e\u00e9]v(?:rier)?', 'mar(?:ch|s|zo)?', 'apr(?:il)?|avr(?:il)?|abr(?:il)?', 'may|mai|mayo', 'june?|juin|junio', 'july?|juil(?:let)?|julio', 'aug(?:ust)?|ao[u\u00fb]t|ago(?:sto)?', 'sep(?:t|tember|tembre|tiembre)?|setiembre', 'oct(?:ober|obre|ubre)?', 'nov(?:ember|embre|iembre)?', 'dec(?:ember)?|d[e\u00e9]c(?:embre)?|dic(?:iembre)?'];
  var DAYSAID = new RegExp('(?:^|[^\\d.,/])[0-3]?\\d(?:er|ro|\\u00ba)?\\s+(?:del?\\s+)?(?:' + MON12.join('|') + ')(?![a-z\\u00e0-\\u00ff])|(?:^|[^\\d.,/])[0-3]?\\d[/.-][01]?\\d[/.-]20\\d\\d|(?:^|[^a-z\\u00e0-\\u00ff])(?:' + MON12.join('|') + ')\\.?\\s+[0-3]?\\d(?!\\d)', 'i');
  var INLINE1 = /^[ \t]*((?:check-?in|arrival|arriv\u00e9e|entrada|llegada|ingreso|inicio)\s*:\s*[^\n:]{4,40}?20\d\d)[ \t]*\n+[ \t]*((?:check-?out|departure|d\u00e9part|salida|egreso|fin)\s*:\s*[^\n:]{4,40}?20\d\d)[ \t]*$/gim;
  var HICOMMA = new RegExp('^\\W*' + HI + '\\s*,\\s*(?=(?:\\d|[-*\\u2022]\\s|(?:for|from|pour|para|du|del|desde|the|les|los|voici|voil\\u00e0|estos|aqu\\u00ed|here|h[o\\u00f4]tels?|hotels?|hoteles|we are|we.re|we arrive|nous|on (?:est|sera|arrive|part)|somos|seremos|llegamos|it is|it.s|c.est|es para|guests|viajeros|voyageurs|arriv\\S+|check-in|entrada|llegada|stay\\S*|s\\u00e9jour|estancia|nights|noches|nuits|dates|fechas|there (?:are|will be)|' + MON12.join('|') + ')(?![a-z\\u00e0-\\u00ff])))', 'i');
  var HEAD0 = /^\W*(?:(?:here are|here.s|these are|voici|voil\u00e0|ce sont|estos son|aqu\u00ed (?:tienes|tiene|est\u00e1n|van))\s+)?(?:(?:the|my|our|these|les|mes|nos|ces|los|mis|nuestros|estos|two|three|four|five|deux|trois|quatre|cinq|dos|tres|cuatro|cinco|\d)\s+){0,2}(?:hotels|h[o\u00f4]tels|hoteles)(?:\s+(?:to (?:compare|check)|\u00e0 (?:comparer|v\u00e9rifier)|(?:a|para|por) (?:comparar|revisar)|we like|are|sont|son))?\s*:\s*(?:\*\*)?\s*$/i;
  var DAY12 = '(?:[^\\d\\n:.!?]{0,14}?\\s)??(?:(?:le|el|on|the|d[i\\u00ed]a)\\s+){0,2}(?:(' + MON12.join('|') + ')\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?|(\\d{1,2})(?:st|nd|rd|th|er|ro|\\u00ba)?(?!\\d|[/.]\\d)(?:\\s+(?:of\\s+|de\\s+)?(' + MON12.join('|') + ')(?![a-z\\u00e0-\\u00ff]))?)(?:,?\\s+(?:del?\\s+)?(20\\d\\d))?';
  var COMES = new RegExp('(^|[^a-z\\u00e0-\\u00ff])(?:(?:we|i|we.ll|i.ll|on|nous|je|j.)\\s*)?(?:(?:will|would|are|am)\\s+)?(?:arriv(?:e|ing|ons|erons|erai|era|es)|get(?:ting)? (?:in|there)|check(?:ing)? in|llegamos|llego|llegaremos|llegar[e\\u00e9]|entramos)' + DAY12 + '[^\\d\\n.!?]{0,24}?[\\s,](?:leav(?:e|ing)|depart(?:ing)?|check(?:ing)? out|fly(?:ing)? (?:home|out|back)|head(?:ing)? (?:home|back)|re?par(?:t|s|tons|tirons|tira|tirai)|rentr(?:e|ons|erons|era|erai)|quitt(?:e|ons|erons)|(?:nos vamos|me voy|nos iremos)|sal(?:imos|go|dremos)|regres(?:amos|o|aremos)|volv(?:emos|eremos)|vuelvo|partimos)' + DAY12, 'gi');
  var HOWMANY = /(?:\d|\b(?:one|two|three|four|five|six|seven|une|deux|trois|quatre|una|dos|tres|cuatro))[\s-]*$/i;
  var WDAY = '(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:day)?\\.?', FIGS = '(?:\\d{1,2}\\/\\d{1,2}(?:\\/(?:20)?\\d\\d)?(?![\\d\\/])|20\\d\\d[-\\/.]\\d{1,2}[-\\/.]\\d{1,2}(?!\\d)|\\d{1,2}[-.]\\d{1,2}[-.](?:20)?\\d\\d(?!\\d)|\\d{1,2}\\.\\d{1,2}\\.(?!\\d))';
  var WDAY1 = new RegExp('(^|[^\\w\\u00c0-\\u024f\\/])' + WDAY + ',?[^\\S\\n]+(?=' + FIGS + ')', 'gim'), WDAYS = new RegExp('(^|[^\\w\\u00c0-\\u024f\\/])' + WDAY + '\\s*(?:[-\\u2013\\u2014&]|\\b(?:to|through|thru|until|till|and)\\b)\\s*' + WDAY + '[^\\S\\n]*[,:(]?[^\\S\\n]*(?=' + FIGS + '|' + MONX + '\\s+\\d|\\d{1,2}(?:st|nd|rd|th)?(?:\\s*(?:-|\\u2013|to)\\s*\\d{1,2}(?:st|nd|rd|th)?)?\\s+(?:of\\s+)?' + MONX + ')', 'gim');
  var WD3 = '(?:mon|tue|tues|wed|weds|thu|thur|thurs|fri|sat|sun)(?:day|sday|nesday|rsday|urday)?\\.?,?';
  function weekdays(text) {
    text = text.replace(/\b(from|between|to|until|till|through|thru|and|-)\s+the\s+(?=\d{1,2}(?:st|nd|rd|th)\b)/gi, '$1 ');
    text = text.replace(new RegExp('(?:\\b(?:the\\s+)?(?:(?:first|second|third|last)\\s+)?weekend\\s+(?:of|in)\\s+)?\\b(' + MONX + ')\\.?\\s+(20\\d\\d)\\s*[(:,]\\s*(?:' + WD3 + '\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s*(?:-|\\u2013|\\u2014|to)\\s*(?:' + WD3 + '\\s+)?(\\d{1,2})(?:st|nd|rd|th)?(?![\\d/.:]|\\s*(?:[ap]\\.?m\\b|h\\b|hrs?\\b|uhr|nights?|adults?|people|guests?|rooms?|' + MONX + '))\\s*\\)?', 'gi'), function (m, mon, y, a, b, at, all) { return +b > +a && +b < 32 && !/\d(?:st|nd|rd|th)?\.?\s*(?:of\s+)?$/i.test(all.slice(0, at)) ? a + ' - ' + b + ' ' + mon + ' ' + y : m; });
    var f = function (m, a, at, all) { return /(?:hotel|hostel|the|casa)\W*$/i.test(all.slice(Math.max(0, at - 8), at + a.length)) ? m : a; };
    return text.replace(WDAYS, f).replace(WDAY1, f);
  }
  function comesGoes(text) {
    text = weekdays(text);
    var RUN = '(\\d{1,2}),\\s*(\\d{1,2})(?:,\\s*(\\d{1,2}))?,?\\s+(?:et|y|and|&)\\s+(?:le\\s+|el\\s+)?(\\d{1,2})', run = function (m, a, w, x, y, z) { var L = [w, x, y, z].filter(Boolean).map(Number); return L.every(function (d, k) { return !k || d === L[k - 1] + 1; }) ? a + w + ' to ' + z : m; };
    text = text.replace(new RegExp('(^|[^a-z\\u00e0-\\u00ff])(?:(?:the|les|las)\\s+)?(?:nuit(?:\\u00e9e)?s|noches|nights)\\s+(?:du |des |del? |de los d[i\\u00ed]as |of |on )?(?:les |los )?((?:' + MON12.join('|') + ')\\.?\\s+)?' + RUN + '((?:\\s+(?:de\\s+|of\\s+)?(?:' + MON12.join('|') + ')(?![a-z\\u00e0-\\u00ff]))?(?:,?\\s+(?:del?\\s+)?20\\d\\d)?)', 'gi'), function (m, a, mon, w, x, y, z, tail) {
      var L = [w, x, y, z].filter(Boolean).map(Number); if (!(mon || /[a-z]/i.test(tail)) || !L.every(function (d, k) { return !k || d === L[k - 1] + 1; })) return m;
      return a + (mon || '') + w + tail + ', ' + L.length + ' nights';
    });
    text = text.replace(new RegExp('(^|[^a-z\\u00e0-\\u00ff])(nuits|noches)(?:\\s*:\\s*|\\s+)(?:les |los )?(\\d{1,2})\\s+(?:et|y)\\s+(?:le |el )?(\\d{1,2})((?:\\s+(?:de\\s+)?(?:' + MON12.join('|') + ')(?![a-z\\u00e0-\\u00ff]))(?:,?\\s+(?:del?\\s+)?20\\d\\d)?)', 'gi'), function (m, a, w, x, y, tail, at, all) { return +y !== +x + 1 || HOWMANY.test(all.slice(0, at) + a) ? m : a + x + tail + ', 2 nights'; });
    var MF = '((?:' + MON12.join('|') + ')(?![a-z])\\.?)', DF = '(\\d{1,2})(?:st|nd|rd|th)?', FS = '\\b' + WD3 + '\\s*(?:\\band\\b|&|\\+)\\s*' + WD3 + '\\s+nights?\\b[\\s,(:-]*(?:of\\s+|on\\s+)?', TO2 = '\\s*(?:-|\\u2013|\\u2014|\\band\\b|&|\\+|\\bto\\b)\\s*', YF = '(,?\\s*20\\d\\d)?';
    text = text.replace(new RegExp(FS + MF + '\\s+' + DF + TO2 + '(?:\\1\\s+)?' + DF + '(?!\\d)' + YF, 'gi'), function (m, mo, x, y, z) { return +y === +x + 1 ? mo + ' ' + x + (z || '') + ', 2 nights' : m; })
      .replace(new RegExp(FS + DF + TO2 + DF + '\\s+' + MF + YF, 'gi'), function (m, x, y, mo, z) { return +y === +x + 1 ? x + ' ' + mo + (z || '') + ', 2 nights' : m; })
      .replace(new RegExp('\\b(?:the\\s+)?nights(?:\\s+(?:of|on))\\s+' + MF + '\\s+' + DF + '\\s*(?:-|\\u2013|to|and)\\s*(?:\\1\\s+)?' + DF + '(?!\\d)' + YF, 'gi'), function (m, mo, x, y, z) { return +y === +x + 1 ? mo + ' ' + x + (z || '') + ', 2 nights' : m; })   // "the nights of May 14-15": never one
      .replace(new RegExp('(?:\\b(?:we|i)\\s+(?:\\w+\\s+){0,2}?(?:need|want|book|spend|stay|have)\\s+)?\\b(\\d{1,2}|one|two|three|four|five|six|seven)\\s+nights?\\s+in\\s+([^\\n\\d,;:.]{2,40}?)\\s*,?\\s+(?:starting|beginning|from)\\s+(?:on\\s+)?(?:' + WD3 + '\\s+)?((?:' + MF + '\\s+' + DF + '|' + DF + '\\s+(?:of\\s+)?' + MF + ')' + YF + '|' + FIGS + ')(?!\\s*(?:-|\\u2013|\\u2014|to\\b|until\\b|till\\b|through|\\d|/))', 'gi'), function (m, n, where, d) { return 'hotels in ' + where + ', ' + d + ', ' + (+n || NUM.indexOf(n.toLowerCase()) + 1) + ' nights'; })   // "two nights in Savannah starting April 9 2027"
      .replace(new RegExp('\\b(?:just\\s+|only\\s+)?(?:one night|1 night|(?:for\\s+)?(?:the\\s+)?night of|overnight)(?:\\s+(?:on|of))?[\\s,]+(?:' + WD3 + '\\s+)?(?:' + MF + '\\s+' + DF + '|' + DF + '\\s+(?:of\\s+)?' + MF + ')' + YF + '(?!\\s*(?:-|\\u2013|\\u2014|to\\b|until\\b|till\\b|and\\b|&|through|or\\b|\\d))', 'gi'), function (m, a, b, c, d, z) { return (a ? a + ' ' + b : c + ' ' + d) + (z || '') + ', 1 night'; });
    var NOF = '\\b(nights(?:\\s+(?:of|on)|\\s*:)?\\s+)(?:the\\s+)?(?:' + WD3 + '\\s+)?', MN = '((?:' + MON12.join('|') + ')(?![a-z])\\.?)', DN = '(\\d{1,2})(?:st|nd|rd|th)?', ANDN = '\\s*(?:\\band\\b|&)\\s*(?:the\\s+)?(?:' + WD3 + '\\s+)?';
    text = text.replace(new RegExp(NOF + MN + '\\s+' + DN + ANDN + '(?:\\2\\s+)?' + DN + '(?!\\d)', 'gi'), '$1$2 $3 and $4').replace(new RegExp(NOF + DN + '\\s+(?:of\\s+)?' + MN + ANDN + DN + '\\s+(?:of\\s+)?(?=\\3)', 'gi'), '$1$2 and $4 ');
    text = text.replace(new RegExp('\\b(?:the\\s+)?nights(?:\\s+(?:of|on)|\\s*:)?\\s+(?:the\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s*(?:and|&)\\s*(?:the\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?((?:' + MON12.join('|') + ')(?![a-z]))\\.?(,?\\s*20\\d\\d)?', 'gi'), function (m, x, y, w, z, at, all) { if (+y !== +x + 1 || HOWMANY.test(all.slice(0, at))) return m; var said = x + ' ' + w + (z || '') + ', 2 nights'; TOLD.push([said, m]); return said; });
    text = text.replace(new RegExp('\\b(?:the\\s+)?nights?(?:\\s+(?:of|on)|\\s*:)?\\s+((?:' + MON12.join('|') + ')\\.?)\\s+(\\d{1,2})(?:st|nd|rd|th)?\\s*(?:and|&)\\s*(?:\\1\\s+)?(\\d{1,2})(?:st|nd|rd|th)?(?!\\d)(,?\\s*20\\d\\d)?', 'gi'), function (m, w, x, y, z, at, all) { if (+y !== +x + 1 || HOWMANY.test(all.slice(0, at))) return m; var said = w + ' ' + x + (z || '') + ', 2 nights'; TOLD.push([said, m]); return said; });
    text = text.replace(new RegExp('(^|[^\\d.,/])' + RUN + '(?=(?:\\s+(?:de\\s+|of\\s+)?(?:' + MON12.join('|') + ')(?![a-z\\u00e0-\\u00ff])))', 'gi'), run).replace(new RegExp('((?:^|[^a-z\\u00e0-\\u00ff])(?:' + MON12.join('|') + ')\\.?\\s+)' + RUN + '(?!\\d)', 'gi'), run);
    text = bothDays(text);
    var mon = function (x) { for (var k = 0; k < 12; k++) if (new RegExp('^(?:' + MON12[k] + ')$', 'i').test(x)) return k; return -1; };
    return text.split('\n').map(roomFor).map(manned).join('\n').replace(COMES, function (m, a, m1, d1, d2, m2, y1, m3, d3, d4, m4, y2) {
      var x = +(d1 || d2), y = +(d3 || d4), p = mon(m1 || m2 || ''), q = mon(m3 || m4 || '');
      if (p < 0 && q < 0) return m; if (p < 0) p = q; if (q < 0) q = y > x ? p : (p + 1) % 12;
      var said = x + ' ' + EN12[p] + (y1 ? ' ' + y1 : '') + ' to ' + y + ' ' + EN12[q] + (y2 ? ' ' + y2 : '');
      TOLD.push([said, m.slice(a.length).trim()]); return a + said;
    });
  }
  function bothDays(text) {
    var ND = '(?:st|nd|rd|th)?', D1 = '([0-3]?\\d)' + ND, WK1 = '(?:' + WDAY + ',?\\s+)?', AND = '\\s*(?:&|\\band\\b)\\s*(?:the\\s+)?', M = '((?:' + EN12.concat(EN12.map(function (x) { return x.slice(0, 3); }), 'Sept').join('|') + ')(?![a-z])\\.?)', Y = '(,?\\s+20\\d\\d)?', CUT = '(^|[^\\d.,/a-z\\u00c0-\\u024f-]|,\\s)';
    var f = function (m, a, between, x, y, mon, year, all, at) {
      var line = all.slice(all.lastIndexOf('\n', at) + 1).split('\n')[0], two = +y === +x + 1; year = year || '';
      if (+x < 1 || +y > 31 || +y <= +x || (!two && !between) || HOWMANY.test(all.slice(0, at) + a)) return m;
      if (two && !between && (/\b(?:2|two)[\s-]*(?:nights?|nts?)\b/i.test(line) || /\bnights\W+(?:(?:are|of|on|the|both)\W+)*$/i.test(all.slice(0, at) + a))) return a + x + ' ' + mon + year;
      if (two && !between) ONES.push([+x, +y]);
      return a + x + ' to ' + y + ' ' + mon + year;
    };
    text = text.replace(new RegExp(M + '\\s+' + D1 + AND + WK1 + '\\1\\s+' + D1 + '(?!\\d)', 'gi'), '$1 $2 and $3').replace(new RegExp('([0-3]?\\d' + ND + ')\\s+(?:of\\s+)?' + M + AND + WK1 + D1 + '\\s+(?:of\\s+)?(?=\\2)', 'gi'), '$1 and $3 ');
    return text.replace(new RegExp(CUT + '(between\\s+)?(?:the\\s+)?' + WK1 + D1 + AND + WK1 + D1 + '\\s+(?:of\\s+)?' + M + Y, 'gi'), function (m, a, b, x, y, mon, year, at, all) { return f(m, a, b, x, y, mon, year, all, at); })
      .replace(new RegExp(CUT + '(between\\s+)?(?:the\\s+)?' + WK1 + M + '\\s+' + D1 + AND + WK1 + D1 + '(?!\\d|\\s*(?:[:/]\\d|' + MONX + '))' + Y, 'gi'), function (m, a, b, mon, x, y, year, at, all) { return f(m, a, b, x, y, mon, year, all, at); });
  }
  var MONW = '(?:' + MON12.join('|') + ')(?![a-z\\u00e0-\\u00ff])\\.?', DAYNEXT = '(?:from|on|du|le|del|el|au|the|check-?in|arriv\\S*|entrada|llegada|week-?end|fin de semana|\\d{1,2}[/.]\\d|\\d{1,2}\\s*[-\\u2013]\\s*\\d{1,2}\\s|\\d{1,2}\\s+(?:nights?|nuits?|noches?)|' + MONW + '\\s+\\d{1,2}(?!\\d))';
  var COUNT2 = '([1-9]\\d?|two|three|four|five|six|seven|eight|deux|trois|quatre|cinq|sept|huit|dos|tres|cuatro|cinco|seis|siete|ocho)';
  var MANNED = new RegExp('(\\S)(\\s+[-\\u2013\\u2014]\\s+|,?\\s+)(?:(?:for|pour|para)\\s+)?' + COUNT2 + '\\s+(adults?|adultes?|adultos?|guests?|people|persons?|ppl|pax|travell?ers?|personnes?|personas?|pers\\b\\.?|voyageurs?|viajeros?|hu\\u00e9spedes)(?=\\s*$|\\s*[,.;]|\\s+[-\\u2013\\u2014]\\s|\\s+' + DAYNEXT + '|\\s+\\d{1,2}(?:er|ro)?\\s+(?:de\\s+)?' + MONW + ')\\s*(?:[-\\u2013\\u2014]\\s+|,)?', 'gi');
  var MANNED1 = new RegExp('(\\S)(\\s+[-\\u2013\\u2014]\\s+|,?\\s+)(?:for|pour|para)\\s+' + COUNT2 + '(?=\\s*$|\\s*[,;]|\\s+(?:[-\\u2013\\u2014]\\s+)?' + DAYNEXT + ')\\s*(?:[-\\u2013\\u2014]\\s+|,)?', 'gi');
  function figure(w) { return +w || { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, deux: 2, trois: 3, quatre: 4, cinq: 5, sept: 7, huit: 8, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8 }[w.toLowerCase()]; }
  var PEOPLE2 = '(adults?|adultes?|adultos?|guests?|people|persons?|ppl|pax|travell?ers?|personnes?|personas?|pers\\b\\.?|voyageurs?|viajeros?|hu\\u00e9spedes|friends|amis|amies|amigos|amigas|of us)';
  var ONES2 = '(?:friends|buddies|colleagues|guys|girls|copains|copines|coll\\u00e8gues|colegas|compa\\u00f1er[oa]s|convives|grandes personnes)';
  var WHOLINE = new RegExp('^\\W*(?:(?:for|pour|para|\\u00e0|(?:on|nous)\\s+(?:y\\s+)?(?:est|sera|sommes|serons|va|allons|part|partons|voyage|voyageons)(?:\\s+\\u00e0)?|somos|seremos|vamos|iremos|viajamos|there (?:are|will be)|there.ll be|we (?:are|will be)|we.re|we.ll be|it.s)\\s+)?(?:(?:a|un|une)\\s+)?((?:group|party|groupe|grupo)\\s+(?:of|de)\\s+)?' + COUNT2 + '(?:\\s+(' + PEOPLE2.slice(1, -1) + '|' + ONES2.slice(3, -1) + '))?(?:\\s+are going)?\\W*$', 'i');
  var WHOLABEL = new RegExp('(^\\W*|[,;]\\s*)(?:(?:(?:nombre|nb\\.?|number|no\\.?|n\\u00famero|n\\u00ba|n\\u00b0|n\\u00fam\\.?)\\s+(?:de |d[\'\\u2019]|of )?)?(?:' + PEOPLE2.slice(1, -1) + '|occupation|occupancy|ocupaci\\u00f3n|qui|who|qui\\u00e9n(?:es)?|total)\\s*:|\\ud83d\\udc65\\s*:?)\\s*([1-9]\\d?)(?!\\d|\\s*(?:nights?|nuits?|noches?|child|kid|enfant|ni\\u00f1|room|chambre|hab))(?:\\s+(' + PEOPLE2.slice(1, -1) + '))?(?=\\s*(?:$|[,.;+&]|\\s(?:et|y|and)\\s))', 'gi');
  var FAMILY = /^\W*(?:(?:nous sommes|on est|somos|we are|we.re|pour|para|for)\s+)?(?:une |una |a |la )?(?:famille|familia|family)\s+(?:de|of)\s+([1-9]|[a-z]+)\W*$/i, COUPLES = /^\W*(?:(?:nous sommes|on est|somos|pour|para)\s+)?([2-6]|deux|trois|dos|tres)\s+(?:couples|parejas|matrimonios)\W*$/i;
  var WITHME = new RegExp('^\\W*(?:je (?:voyage|pars|viens)|viajo|voy|(?:i.m |i am )?(?:travell?ing|going))\\s+(?:avec|con|with)\\s+(?:mes |mis |my )?' + COUNT2 + '\\s+' + '(?:amis|amies|amigos|amigas|' + ONES2.slice(3) + '\\W*$', 'i');
  var COUNTED = new RegExp('(?:^|[^\\d.,])' + '(?:\\d{1,2}|an?|one|une?|un[oa]|' + 'two|three|four|five|six|deux|trois|quatre|cinq|dos|tres|cuatro|cinco|seis)\\s+(?:adult|guest|people|person|ppl\\b|pax\\b|travell?er|voyageur|viajero|hu\\u00e9sped|friend|ami[es]|amig|child|kid|enfant|ni\\u00f1|b[e\\u00e9]b|bab(?:y|ies)|couple|pareja|of us)|\\b(?:for|pour|para|(?:party|group|family|famille|groupe|familia|grupo) (?:of|de)|somos|we are|we.re|(?:on|nous) (?:est|sera|sommes|serons))\\s+(?:\\d|two|three|four|five|six|deux|trois|quatre|cinq|dos|tres|cuatro|cinco|seis)(?!\\d*\\s*(?:nights?|nuits?|noches?|days|jours|d\\u00edas|weeks?|' + MONX + '))|(?:guests?|people|adults?|travell?ers?|occupancy|adultes|personnes|voyageurs|adultos|personas|viajeros|hu\\u00e9spedes)\\s*:\\s*\\d|\\ud83d\\udc65', 'i');
  var ONE1 = 'singles?|simples?|individuelles?|individual(?:es)?|sencillas?', ALONE1 = /(^|[^a-z\u00e0-\u00ff])(?:(?:for|en|pour|para|with|in|\u00e0)\s+)?(?:(?:single|sole)[ -](?:use|occupancy)|(?:usage|occupation) (?:simple|single|individuel(?:le)?)|(?:uso|ocupaci\u00f3n) individual)(?![a-z])/i;
  function each1(w) { return /^t/i.test(w) ? 3 : new RegExp('^(?:' + ONE1 + ')$', 'i').test(w) ? 1 : 4; }
  var ROOMOF = new RegExp('(^\\W*|[,;.(+]\\s*|\\s[-\\u2013\\u2014]\\s+|20\\d\\d\\s+|\\s(?:in|with|need|want|en|dans|con|avec)\\s+|[a-z\\u00e0-\\u00ff]\\s+(?=[^,;:]*' + DAYNEXT + '))(?:(?:room(?: type)?|chambre|type de chambre|habitaci\\u00f3n|tipo de habitaci\\u00f3n)\\s*:\\s*)?(?:(an?|one|une?|una|[1-6]|two|deux|dos)\\s+(?:x\\s+)?)?(?:(?:standard\\s+)?(triple|quad(?:ruple)?|single)\\s+rooms?|chambres?\\s+(triples?|quadruples?|' + ONE1 + ')|habitaci(?:\\u00f3|o)n(?:es)?\\s+(triples?|cu[a\\u00e1]druples?|' + ONE1 + '))(?=\\s+(?:please|pls|thanks|svp|por favor)|\\s*(?:$|[,.;!)]|\\s' + DAYNEXT + '))', 'i');
  var ROOMX = /(?:(\d|an?|one|two|three|une?|una|deux|trois|dos|tres)\s+)?(?:(triple|quad(?:ruple)?|single)\s+rooms?|(?:rooms?|chambres?)\s+(triples?|quadruples?|singles?|simples?|individuelles?)|habitaci(?:\u00f3|o)n(?:es)?\s+(triples?|cu[a\u00e1]druples?|individual(?:es)?|sencillas?|simples?))(?![a-z])/gi;
  function roomFor(line, k, all) {
    if (!/triple|quad|cu[a\u00e1]dr|single|simple|individu|sencill|sole/i.test(line) || /[|\t]/.test(line) || COUNTED.test(all.join('\n')) || (/^\s*(?:[-*+\u2022]|\d{1,2}[.)])\s/.test(line) && !DAYSAID.test(line) && !/20\d\d/.test(line) && HOTEL1.test(line))) return line;
    var bare = /^\W*(?:room(?: type)?|(?:type de )?chambre|(?:tipo de )?habitaci\u00f3n)\s*:\s*(?:standard\s+)?(triple|quad(?:ruple)?|cu[a\u00e1]druple|single|simple|individuelle|individual|sencilla)(?:\s+room)?\W*$/i.exec(line), of1 = bare ? each1(bare[1]) : 0;
    if (of1) { of1 += of1 > 1 ? ' people' : ' adult'; TOLD.push([of1, line.trim()]); return of1; }
    if (ALONE1.test(line)) return line.replace(ALONE1, function (m, a) { TOLD.push(['1 adult', m.slice(a.length).trim()]); return (/^[\s\w]$/.test(a) ? ', ' : a) + '1 adult'; });
    return line.replace(ROOMOF, function (m, a, n, w1, w2, w3, at) {
      var many = /^\d$/.test(n || '') ? +n : /^(?:two|deux|dos)$/i.test(n || '') ? 2 : 1, each = each1(w1 || w2 || w3), said = many * each + (many * each > 1 ? ' people' : ' adult') + (many > 1 ? ', ' + many + ' rooms' : ''), lead = /^[a-z\u00e0-\u00ff]\s+$/.test(a) ? a.trim() + ', ' : /[a-z]/i.test(a) ? ', ' : /20\d\d/.test(a) ? a.trim() + ', ' : a;
      TOLD.push([said, m.slice(a.length).trim()]); return lead + said + (/^\s*(?:$|[,.;!)])/.test(line.slice(at + m.length)) ? '' : ',');
    });
  }
  function manned(line) {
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
  var COUNT1 = '([1-9]\\d?|one|two|three|four|five|six|seven|eight|nine|ten)', CUT1 = '(?:^|[^\\d.,$\\u20ac\\u00a3-])', ENDS1 = '(?=\\s*(?:$|[,.;:!?()|\\u2013\\u2014\\u00b7+&-]|\\d|\\u00e0\\s|(?:and|with|in|from|et|y|dont|con|avec|on|this|next|check-in|en|dans|near|for|pour|para|pr\\u00e8s|cerca|at|(?:jan|feb|mar|apr|may|june?|july?|aug|sep|oct|nov|dec)[a-z]*)\\b))';
  var ADULTS1 = new RegExp(CUT1 + COUNT1 + '\\s+adults?\\b', 'i'), CROWD1 = COUNT1 + '\\s+(?:guests?|people|persons?|ppl|pax|travell?ers?|hu[e\u00e9]sped(?:es)?|viajeros?|voyageurs?)\\b';
  var ANY1 = new RegExp(CUT1 + CROWD1, 'i'), OWN1 = new RegExp('(?:^|\\W)(?:we are|we.re|there are)\\s+' + COUNT1 + '\\s+(?:friends|adults?|colleagues|of us)\\b|(?:^|\\W)(?:just |only )?us\\s+' + COUNT1 + '(?=\\s*(?:$|[,.;:!)]))|(?:^|\\W)(?:the\\s+)?' + COUNT1 + '\\s+of us\\b|(?:^|[,;:(|\\u2013\\u2014\\u00b7+]\\s*|\\s-\\s+|[.!]\\s+)(?:for\\s+|just\\s+|only\\s+|we are\\s+(?:going\\s+)?|we.re\\s+)?' + CROWD1 + ENDS1 + '|\\S\\s+for\\s+' + CROWD1 + ENDS1 + '|(?:^|[,;:(|\\u2013\\u2014\\u00b7]\\s*|\\b(?:hotels?|h\\u00f4tels?|hoteles|week-?end|trip|stay|s\\u00e9jour|estancia|viaje|voyage|escapade|escapada)\\s+)(?:for|pour|para)\\s+' + COUNT1 + '(?=\\s*(?:$|[,.;:!?)|])|\\s+(?:from|in|on|du|le|au|del|el|en|a|\\u00e0)\\s)|\\b20\\d\\d\\)?\\s+for\\s+' + COUNT1 + '(?=\\s*(?:$|[,.;:!?)|]))|\\b(?:party|family|group) of\\s+' + COUNT1 + '\\b|(?:^|\\W)(?:we are|we are going|we.re|we.ll be|we will be|there are|there.ll be|there will be|nous sommes|(?:on|nous) (?:est|sera|serons)|somos|seremos)\\s+' + COUNT1 + '(?=\\s*(?:$|[,.;:!?)])|\\s+(?:and|in|on|for|this|going|people)\\s)', 'i');
  var MATES = '(?:friends|girls|guys|women|men|ladies|golfers|colleagues|co-?workers|sisters|brothers|cousins|students|filles|gar\\u00e7ons|gars|chicas|chicos|amie?s|copines|copains|coll\\u00e8gues|amig[oa]s|compa\\u00f1er[oa]s)';
  var CROWD2 = new RegExp('(?:^|\\s)(?:for|pour|para)\\s+' + COUNT1 + '\\s+(?:old\\s+|close\\s+|good\\s+)?' + MATES + '\\b|(?:^|\\W)(?:we are|we.re|on est|nous sommes|somos)\\s+' + COUNT1 + '\\s+' + MATES + '\\b|(?:^|[,;:(]\\s*)' + COUNT1 + '\\s+' + MATES + '(?=\\s*(?:$|[,.;)]))|^\\W*(?:adults?|guests?|adultes|adultos|people|pax)\\s+([1-9]\\d?)\\W*$|^\\W*(?:(?:we are|we.re|we.ll be|for)\\s+)?' + COUNT1 + '\\s+(?:adults|people|persons|guests|' + MATES + ')\\s+(?:sharing|staying|total|altogether|in total|in (?:one|a|1|the same) room|travell?ing|going|coming)\\b', 'i');
  var UNREAD = new RegExp('(?:^|[^\\d.,$\\u20ac\\u00a3-])' + COUNT1 + '\\s+(?:of us|adults|lads|boys|' + MATES.slice(3) + '\\b', 'i');
  var HOLDS = /(?:sleeps?|up to|max\w*|fits?|capacity|holds?|rooms?|suites?|studios?|apartments?|ideal|perfect|best|great|good|modern|chambres?|familia\S*|jusqu\S*|hasta|habitaci\S*|apartament\S*|appartements?)(?:\s+\S+){0,2}?\s*(?:for\s+)?$/i;
  var KIDS1 = /(?:^|[^\d.,$\u20ac\u00a3-])([1-9]|an?|one|two|three|four|five|six)\s+(?:child(?:ren)?|kids?|bab(?:y|ies)|toddlers?|infants?|teen(?:ager)?s?)\b/i, ROOMS1 = new RegExp('(?:^|[,;:(|\\u2013\\u2014\\u00b7+&]\\s*|\\s-\\s+|\\b(?:and|in|need|want|book|people|adults|guests)\\s+)([2-9]|two|three|four|five|six)\\s+(?:(?:double|twin|single|separate)\\s+)?rooms?' + ENDS1.replace('(?:and|', '(?:for|and|'), 'i');
  function semis(text) {
    var L = String(text || '').split('\n'), F = L.filter(function (l) { return l.trim(); }), n = F.length > 1 && !/[|\t]/.test(text) ? F[0].split(';').length : 0;
    return n > 2 && /(?:^|;)\s*"?(?:hotels?|name|property|h\u00f4tel|nombre|nom)\b/i.test(F[0]) && !/\d/.test(F[0]) && F.every(function (l) { return l.split(';').length === n; }) ? L.map(function (l) { return l.replace(/"/g, '').split(';').join('\t'); }).join('\n') : text;
  }
  var KINF = '(?:(?:my|our)\\s+)?(?:best\\s+|older\\s+|younger\\s+|little\\s+|big\\s+)?(?:wife|husband|hubby|partner|spouse|fianc(?:e|\\u00e9)e?|mom|mum|mother|dad|father|sister|brother|friend|girlfriend|boyfriend|aunt|uncle|cousin|grandm(?:a|other)|grandpa|grandfather|boss|colleague|co-?worker|roommate|(?:mother|father|sister|brother)-in-law)', KINF1 = '(?:' + KINF + '|me|myself|i)';
  var KINS = new RegExp('(^\\W*|[,.;:(]\\s+|\\s[-\\u2013\\u2014]\\s+|20\\d\\d\\s+)((?:for|with)\\s+)?(' + KINF1 + '(?:(?:\\s*,\\s*(?:(?:and|&)\\s+)?|\\s+(?:and|&|\\+)\\s+)' + KINF1 + ')*)(?=\\s*(?:$|[.;)!]))', 'i');
  var SOLO1 = new RegExp('^(?:' + [
    '(?:(?:it.?s|it is|this is|there.?s)\\s+)?(?:for\\s+)?(?:just|only)\\s+(?:for\\s+)?(?:me|myself)(?:\\s+(?:travell?ing|going|staying|this time|alone))?', '(?:(?:it.?s|it is|this is)\\s+)?for (?:me|myself)(?: only| alone)?', '(?:i.?m|i am|i.?ll be|i will be)\\s+(?:travell?ing\\s+|going\\s+)?(?:alone|solo|by myself|on my own)(?:\\s+(?:on this (?:trip|one)|this time))?',
    '(?:travell?ing\\s+)?(?:alone|solo|by myself|on my own)(?:\\s+(?:trip|travel|for work|for business))?', '(?:(?:a|business|work|solo|short|quick)\\s+)*(?:trip|room|stay|hotel) for (?:just )?(?:one|1|me|myself)(?: (?:person|adult|guest|travell?er))?', '(?:for )?(?:just |only )?(?:an?|one|1)(?: single| solo)? (?:guest|person|adult|travell?er|occupant)(?: only| total| travell?ing)?', '(?:for )?(?:an? |one |1 )?(?:single|solo|lone)(?: (?:female|male|woman|business|lady))? (?:guest|person|adult|travell?er|occupant|man|woman|female|male|lady)', '(?:i.?m |i am )?(?:an?|one|1) (?:man|woman|lady|guy|girl)', '(?:i.?ll |i )(?:am |will be )?(?:travel|go|stay|travell?ing|going|staying)\\s+(?:alone|solo|by myself|on my own)', '(?:(?:it.?s|it is|for|just|only)\\s+)*(?:me|myself) (?:and|&|\\+|with) (?:my|our|the|a) (?:dog|cat|pup|puppy|doggy|pet|bike|laptop)', '(?:an? |my )?solo (?:work |business |weekend |short |quick |road |city )*(?:trip|stay|visit|getaway|weekend|vacation|holiday|travel)', '(?:for )?(?:just|only) (?:her|him)(?: (?:alone|this time|travell?ing))?', '(?:standard )?single', '1 ?p|1 ?x ?(?:guest|adult|person)|(?:guest|people|adult) ?count\\W{1,3}(?:1|one)', '(?:i )?(?:need|want|book|would like)?\\s*(?:an? |one |1 )single(?: please)?', 'occupancy\\W{1,3}(?:1|one|single)',
    '(?:pour |voyage d.)?(?:une |un |1 )?(?:seule? )?(?:personne|voyageur|voyageuse|adulte)(?: seule?| solo)?', '(?:je (?:suis|serai|voyage|pars|viens|voyagerai)\\s+)?(?:tout |toute )?(?:seule?|en solo)', '(?:une |1 )?chambres? pour (?:une|1)(?: seule)? (?:personne|adulte)', '(?:(?:c.est|juste|seulement|uniquement|rien que)\\s+)+(?:pour )?moi(?: seule?)?', 'pour moi(?: tout)? seule?',
    '(?:viajo|voy|estoy|ir\\u00e9|viajar\\u00e9|viaje|voy a viajar)\\s+(?:yo )?sol[oa]', '(?:es )?(?:s[o\\u00f3]lo |solamente )?(?:para )?(?:yo|m\\u00ed)(?: sol[oa])?', '(?:para )?(?:una?|1)(?: sol[oa])? (?:persona|hu[e\\u00e9]sped|viajer[oa]|adulto)(?: sol[oa]| s[o\\u00f3]lo)?', '(?:una |1 )?habitaci[o\\u00f3]n para (?:un[oa]|1)(?: (?:sola )?(?:persona|adulto))?'].join('|') + ')$', 'i');
  var LAB1 = new RegExp('^(?:(?:of|no\\.?|nr\\.?|number|total|nombre|n\\u00famero)\\s+(?:of|de)?\\s*|total\\s+)?(guests?|people|persons?|adults?|travell?ers?|pax|occupants?|personnes?|adultes?|voyageurs?|personas?|adultos?|viajeros?|hu[e\\u00e9]sped(?:es)?)\\s*[:=-]?\\s*(1|one|une?|un[oa]|' + COUNT2.slice(1) + '$', 'i');
  var LONE1 = /(?:^|[^a-z\u00e0-\u00ff])(?:(?:viajo|voy|viajar\u00e9|ir\u00e9|viaje|estoy)\s+(?:yo\s+)?sol[oa]|(?:je\s+|j['\u2019]\s*)(?:y\s+)?(?:voyage|pars|suis|serai|viens|voyagerai|partirai|dors|vais|irai|reste|resterai|arrive|s[e\u00e9]journe)\s+(?:tout\s+|toute\s+)?seule?|(?:travell?ing|travel|going|go|flying|staying|stay)\s+(?:alone|solo|by myself|on my own)|i(?:.m| am| will be|.ll be)\s+(?:alone|solo|by myself|on my own))(?![a-z\u00e0-\u00ff])(?!\s*(?:and|&|\+|with|plus|et|y|con|avec)(?![a-z]))/i;
  var WHOS = '(?:people|persons?|guests?|pax|travell?ers?|occupants?|attendees|participants?|visitors?|personnes?|pers(?![a-z])\\.?|voyageurs?|clients?|invit\\u00e9s?|personas?|hu[\\u00e9e]sped(?:es)?|viajer[oa]s?|ocupantes?|participantes?|clientes)', GROWN = '(?:adults?|adultes?|adult[oa]s?)',
    NOF = '(?:#|(?:total\\s+)?num(?:ber|ero|\\u00e9ro)?\\.?|n\\u00famero|n\\s?[.o\\u00ba\\u00b0]{1,2}|nro\\.?|nbre\\.?|nb\\.?|nombre|total|cantidad|size)\\s*(?:of\\s+(?:the\\s+)?|de\\s+|d[\'\\u2019])?',
    HEADS = '(?:' + NOF + '(?:' + WHOS + '|' + GROWN + '|party|group|groupe|grupo)|(?:total\\s+)?(?:' + WHOS + '|' + GROWN + ')(?:\\s+(?:count|total|per room|in (?:the )?room))?|(?:number\\s+in\\s+(?:the\\s+|our\\s+)?)?(?:party|group|family|famille|familia|groupe|grupo)(?:\\s+(?:size|count))?|head\\s?-?count|occupancy|ocupaci\\u00f3n|taille du groupe|tama\\u00f1o del grupo|effectif|friends|amigos|amis|(?:how many|combien(?: de)?|cu\\u00e1nt[oa]s)(?:\\s+(?:' + WHOS + '|' + GROWN + '|of us))?\\??)',
    COUNT1 = '(\\d{1,2}|one|two|three|four|five|six|seven|eight|une?|deux|trois|quatre|cinq|sept|huit|un[oa]|dos|tres|cuatro|cinco|seis|siete|ocho)',
    HEAD1 = new RegExp('(^|[\\n,;(\\u00b7\\u2022|]|[.!?]\\s|\\s(?=[^\\n:=]{3,30}[:=]))([^\\S\\n]*(?:[-*+\\u2022][^\\S\\n]+)?\\W{0,2})(' + HEADS + ')(\\*{0,2}[^\\S\\n]*(?:[:=]|[-\\u2013](?=\\s))\\*{0,2}[^\\S\\n]*|[^\\S\\n]+)' + COUNT1 + '(?=[^\\S\\n]*(?:$|[\\n,;)|]|\\.(?!\\d)|(?:and|et|y|in|en|dans)\\s|[-\\u2013+]\\s))', 'gi'),
    HEAD2 = new RegExp('(^|\\n|[,;]\\s)([^\\S\\n]*)(?:party|group|groupe|grupo|party size|head\\s?count|who|qui|qui\\u00e9n(?:es)?)[^\\S\\n]*[:=][^\\S\\n]*(?=\\d{1,2}\\s+(?:' + WHOS + '|' + GROWN + '))', 'gi'), HEAD3 = new RegExp('^\\W{0,4}' + HEADS + '\\W{0,4}$', 'i');
  var PIECE0 = '(^|\\n\\s*|[,;(]\\s*|[.!?]\\s+|\\s[-\\u2013\\u2022]\\s+)', PIECE1 = '(?=\\s*(?:$|[\\n,;)!]|\\.(?!\\d)))', HOW1 = '(\\d|one|two|three|four|five|six|une?|deux|trois|quatre|cinq|un[oa]|dos|tres|cuatro|cinco|seis)',
    SAID1 = { one: 1, un: 1, une: 1, uno: 1, una: 1, two: 2, deux: 2, dos: 2, three: 3, trois: 3, tres: 3, four: 4, quatre: 4, cuatro: 4, five: 5, cinq: 5, cinco: 5, six: 6, seis: 6 }, much = function (w) { return +w || SAID1[String(w).toLowerCase()] || 0; };
  var PIECES = [
    ['(?:(?:we are|we\\S?re|there (?:are|will be)|with)\\s+)?' + HOW1 + '\\s+(?:(?:people|persons?|adults?|friends|guests?|women|men|girls|guys|of us|personnes|personas|adultes|adultos|amis|amies|amig[oa]s)\\s+)?(?:sharing|to share|qui partagent|\\u00e0 partager|compartiendo|que comparten)(?:\\s+(?:one|a|1|the same|une|la m\\u00eame|una|la misma)\\s+(?:room|bed|suite|chambre|habitaci\\u00f3n))?', 0],
    ['(?:a\\s+|one\\s+|1\\s+|une\\s+|una\\s+)?(?:room|suite|chambre|habitaci\\u00f3n)\\s+(?:for|pour|para)\\s+' + HOW1, 0],
    ['(?:me|myself|moi|yo)\\s*(?:\\+|plus|and|et|y|m\\u00e1s)\\s*' + HOW1 + '(?:\\s+(?:others?|more|friends?|colleagues?|co-?workers?|autres|amis?|amies?|coll\\u00e8gues?|amig[oa]s?|colegas?|compa\\u00f1er[oa]s?|m\\u00e1s))?', 1],
    ['(?:somos|vamos|iremos|seremos|(?:un\\s+)?grupo de|on est|on sera|nous sommes|nous serons|(?:un\\s+)?groupe de|\\u00e0)\\s+' + HOW1, 0]].map(function (x) { return [new RegExp(PIECE0 + x[0] + PIECE1, 'gi'), x[1]]; });
  var BESIDE1 = new RegExp('(20\\d\\d|\\d\\/\\d{1,2}|\\d-\\d{1,2})(?:[ \\t]+|[ \\t]*[-\\/\\u2013][ \\t]+)' + HOW1 + '[ \\t]+(' + WHOS + '|' + GROWN + ')' + PIECE1, 'gi'), BESIDE2 = new RegExp('(^|\\n)([ \\t]*)' + HOW1 + '[ \\t]+(' + WHOS + '|' + GROWN + ')[ \\t]+(?=\\S)', 'gi'),
    ANYWHO = new RegExp('(^|[^A-Za-z\\u00c0-\\u024f\\d.,\\/$\\u20ac\\u00a3-])' + HOW1 + '\\s+(?:' + WHOS + '|' + GROWN + ')(?![a-z\\u00e0-\\u00ff])', 'gi');
  function counts1(text) {   // the net: "one guest" anywhere, unless a room holds them; "for 3 Hotel Emma", "solo Hotel Emma"
    var m; ANYWHO.lastIndex = 0;
    while ((m = ANYWHO.exec(text))) if (much(m[2]) !== 2 && !HOLDS.test(text.slice(Math.max(0, m.index - 60), m.index + 1).replace(/\bfor\s*$/i, ''))) return true;
    return /(?:^|\s)(?:for|pour|para|\u00e0)\s+(?:one|1|une?|un[oa]|[3-9]|three|four|five|six|trois|quatre|cinq|tres|cuatro|cinco|seis)(?=\s*(?:$|\n|\)|[\/-](?!\s*\d))|\s+(?:Hotel|H\u00f4tel|The\s|at\s|du\s\d|del\s\d|from\s|\d{1,2}\/|20\d\d-))/.test(text) || /(?:^|\s)(?:[Ss]ol[oa]|[Ss]eule?|[Aa]lone)\s+(?:Hotel|H\u00f4tel|The\s|du\s\d|del\s\d|from\s|\d{1,2}\/|20\d\d-|[A-Z][a-z]{2,8}\s\d)/.test(text);
  }
  function piecesOf(text) {
    text = text.replace(BESIDE1, function (m, p, n) { n = much(n); return n ? p + ', ' + n + (n === 1 ? ' adult' : ' adults') : m; }).replace(BESIDE2, function (m, p, q, n, w, at, all) { n = much(n); return n && /^[A-Z\u00c0-\u00dd]/.test(all.slice(at + m.length)) ? p + q + n + (n === 1 ? ' adult' : ' adults') + ', ' : m; });
    PIECES.forEach(function (x) { text = text.replace(x[0], function (m, p, n) { n = much(n); return n ? p + (n + x[1]) + ' adults' : m; }); });
    return text.replace(new RegExp(PIECE0 + '(triple|quad(?:ruple)?)\\s+occupancy' + PIECE1, 'gi'), function (m, p, w) { return p + (/^t/i.test(w) ? 3 : 4) + ' adults'; })
      .replace(new RegExp(PIECE0 + 'me only' + PIECE1, 'gi'), '$11 adults')
      .replace(/(^|[^\w.\/-])(\d)\s*x\s*(adults?|guests?|people|persons?|pax|adultes?|personnes?|adult[oa]s?|personas?)(?![a-z\u00e0-\u00ff])/gi, '$1$2 $3').replace(/(^|[^\w])(adults?|guests?|people|pax|adultes|personnes|adultos|personas)\s*x\s*(\d)(?![\d\w\/]|\.\d)/gi, '$1$3 $2')
      .replace(/(^|[\s,;])(?:(?:one|two|three|four|five|six)\s*)?\((\d)\)\s*(adults?|guests?|people|persons?|travell?ers?)(?![a-z])/gi, '$1$2 $3')
      .replace(/(^|[\s,;(])(\d|one|two|three|four|five|six)\s+grown[\s-]?ups?(?![a-z])/gi, '$1$2 adults')
      .replace(/(^|[\s,;(])(\d)\s*pers\b(?!\w)/gi, function (m, p, n) { return p + n + (+n === 1 ? ' adult' : ' adults'); });
  }
  var WHOL = '(?:' + HEADS + '|who|qui|qui\\u00e9n(?:es)?|for|pour|para)', ONLY1 = '(?:(?:just|only)\\s+)?(?:one|a|1)(?:\\s+(?:single|solo))?\\s+(?:adult|person|guest|travell?er)(?:\\s+only)?|(?:just |only )?(?:me|myself)(?: only| alone)?|solo|(?:traveling |travelling )?alone|single|one|une?(?:\\s+seule?)?\\s+(?:personne|adulte|voyageu(?:r|se))(?:\\s+seule?)?|(?:juste |seulement )?moi(?:\\s+seule?)?|seule?|une?|un[oa]?(?:\\s+sol[oa])?\\s+(?:persona|adult[oa]|viajer[oa]|hu\\u00e9sped)|(?:s[o\\u00f3]lo |solamente )?yo(?:\\s+sol[oa])?|sol[oa]|un[oa]',
    HEADW1 = new RegExp('(^|[\\n,;(]|[.!?]\\s)([^\\S\\n]*\\W{0,3})' + WHOL + '\\W{0,3}[:=]\\W{0,3}(?:(?:' + ONLY1 + ')|1\\s*\\((?:just me|me|only me|solo|moi|yo|solo yo)\\))' + PIECE1, 'gi'),
    HEADW2 = new RegExp('(^|[\\n,;(]|[.!?]\\s)([^\\S\\n]*\\W{0,3})' + WHOL + '\\W{0,3}[:=]\\W{0,3}' + HOW1 + '(?:\\s+(?:' + WHOS + '|' + GROWN + '))?(?:\\s*\\((?:all |both |tous |todos )?(?:adults?|adultes|adultos)\\))?' + PIECE1, 'gi'),
    HEADC1 = new RegExp('(^|[\\n,;(]|[.!?]\\s)([^\\S\\n]*\\W{0,3})' + WHOL + '\\W{0,3}[:=]\\W{0,3}(?:(?:an?\\s+|une?\\s+|una\\s+|1\\s+)?(?:couple|pareja|matrimonio)|(?:my |our )?(?:wife|husband|partner|spouse|fianc\\u00e9e?|boyfriend|girlfriend|mom|mum|mother|dad|father|friend) (?:and|&|\\+) (?:i|me|myself))' + PIECE1, 'gi'),
    HEADL1 = new RegExp('^\\W{0,5}(?:' + HEADS + '|who|qui|qui\\u00e9n(?:es)?)\\W{0,3}[:=]\\s*[^\\d:]{1,60}$|^\\W{0,4}(?:size|count|team|staying|going|sleeps|crew)\\s*[:=]\\s*\\d{1,2}\\W*$', 'i'),
    HEADW3 = new RegExp('(?:^|[\\n,;(]|[.!?]\\s)[^\\S\\n]*\\W{0,3}(?:' + HEADS + '|who|qui|qui\\u00e9n(?:es)?)\\W{0,3}[:=]\\W{0,3}(?=[a-z\\u00e0-\\u00ff])', 'i');
  function heads(text) {
    text = text.replace(HEADW1, '$1$2Guests: 1').replace(HEADC1, '$1$2Guests: 2').replace(HEADW2, function (m, p, q, n) { n = much(n); return n ? p + q + 'Guests: ' + n : m; });
    text = piecesOf(text);
    text = text.replace(HEAD2, '$1$2').replace(HEAD1, function (m, p, q, l, s, n) {
      var k = +n || { one: 1, un: 1, une: 1, uno: 1, una: 1, two: 2, deux: 2, dos: 2, three: 3, trois: 3, tres: 3, four: 4, quatre: 4, cuatro: 4, five: 5, cinq: 5, cinco: 5, six: 6, seis: 6, seven: 7, sept: 7, siete: 7, eight: 8, huit: 8, ocho: 8 }[n.toLowerCase()], plain = !/[:=]|[-\u2013]/.test(s);
      if (!k || (plain && !/^[\n,;]?$/.test(p)) || (plain && /^(?:friends|amis|amigos|un|no\s)/i.test(l))) return m;
      return p + q + (new RegExp(GROWN, 'i').test(l) ? 'Adults: ' : 'Guests: ') + k;
    });
    var T1 = text.split('\n'), cells = function (l) { return (l.match(/(?:^|,)(?:\s*"[^"]*"\s*|[^,]*)/g) || []).map(function (x) { return x.replace(/^,/, '').trim().replace(/^"([^"]*)"$/, '$1'); }); };
    T1.forEach(function (l, k) {
      if (/\d|\t|\|/.test(l) || !/,/.test(l)) return; var H = cells(l); if (H.length < 3 || H.length > 20 || !H.some(function (x) { return HEAD3.test(x); }) || !H.some(function (x) { return /^\W*(?:hotel|h\u00f4tel|property|name|nombre|nom)(?:\s+name)?\W*$/i.test(x); }) || !H.some(function (x) { return /^\W*(?:check[\s-]?in|arriv\w*|in|entrada|llegada|from|start|dates?)\b/i.test(x); })) return;
      var e = k + 1, L = []; while (e < T1.length && (L = cells(T1[e])).length === H.length && /\d/.test(T1[e])) T1[e++] = L.join('\t'); if (e > k + 1) T1[k] = H.join('\t');
    });
    text = T1.join('\n');
    return !/\t|\||,/.test(text) ? text : text.split('\n').map(function (l) {
      var c = /\t/.test(l) ? '\t' : /\|/.test(l) ? '|' : ',', L = l.split(c); if (L.length < 3 || /\d/.test(l) || !L.some(function (x) { return /^\W*(?:hotel|h\u00f4tel|property|name|check[\s-]?in|arriv\w*|in|entrada|llegada|from)\W*$/i.test(x); })) return l;
      return L.map(function (x) { return HEAD3.test(x) && !/^\W*(?:guests?|pax|people|adults?|adultes|adultos|personnes|personas)\W*$/i.test(x) ? x.replace(/[^\W].*[^\W]/, 'Guests') : x; }).join(c);
    }).join('\n');
  }
  function counted(text) {
    text = counted0(heads(text));
    return LONE1.test(text) && !COUNTED.test(text) && !/\b(?:my|our)\s+(?:wife|husband|partner|friends?|kids?|children|son|daughter|parents|famil\w+)\b/i.test(text) ? text.replace(/\s+$/, '') + '\n1 adult' : text;
  }
  function counted0(text) {
    return String(text || '').split('\n').map(function (l) {
      if (!l.trim() || l.length > 600 || /[|\t]/.test(l) || LK.test(l) || /^\s*https?:/.test(l)) return l;
      l = l.replace(/((?:^|[\s,.;:!?(\u00bf\u00a1])(?:somos|seremos|iremos|vamos|viajamos|vendremos|nous (?:sommes|serons|voyageons)|on (?:est|sera)|we.ll be|we are(?: going)?))\s+(trois|quatre|cinq|sept|huit|tres|cuatro|cinco|seis|siete|ocho)(?![a-z\u00e0-\u00ff])/gi, function (m, a, w) { return a + ' ' + figure(w); });
      l = l.replace(/((?:^|[^a-z\u00e0-\u00ff])(?:on|nous)\s+(?:y\s+)?(?:part|partons|partira|partirons|voyage|voyageons|vient|viendra|venons|viendrons|va|ira|irons|allons|sera|serons|est|sommes|arrive|arrivons|dort|dormons|reste|restons|s[e\u00e9]journe|s[e\u00e9]journons)\s+)\u00e0\s+([3-9]|trois|quatre|cinq|six|sept|huit)(?=\s+(?:\u00e0|en|dans|aux?|pour|du|de|le|sur|chez)\s)/gi, function (m, a, w) { return a.trim() + ', ' + figure(w) + ' personnes,'; });
      l = l.replace(/(^|[\s,(])([1-9])(ppl|pax|adults?|people|guests?|persons?)(?![a-z])/gi, '$1$2 $3');
      l = l.replace(KINS, function (m, a, w, who) {
        var P = who.split(/\s*,\s*(?:(?:and|&)\s+)?|\s+(?:and|&|\+)\s+/i), me = P.some(function (p) { return /^(?:me|myself|i)$/i.test(p); });
        if (!(me ? P.length > 1 : /^with/i.test(w || '')) || !/\b(?:my|our)\b/i.test(who)) return m;
        return a + (P.length + (me ? 0 : 1)) + ' people';
      });
      return l.split(/([,;(]\s*|[.!?]\s+|\s+[-\u2013\u2014]\s+)/).map(function (c, k) {
        if (k % 2) return c;
        var m = /^(\W*)(.*?)([\s.!)?*_]*)$/.exec(c), x = m[2], n;
        if (!x || x.length > 60) return c;
        if (SOLO1.test(x)) return m[1].replace(/[#]/g, '') + '1 adult' + m[3];
        if ((n = LAB1.exec(x)) && (k || !/[:=]/.test(x) || !/\d/.test(x) || /#/.test(c))) { x = /^(?:1|one|un)/i.test(n[2]) && !/^1\d/.test(n[2]) ? 1 : figure(n[2]); return m[1].replace(/[#]/g, '') + x + (x === 1 ? ' adult' : /^adult/i.test(n[1]) ? ' adults' : ' people') + m[3]; }
        if (k && (n = new RegExp('^(?:for|pour|para) ' + COUNT2 + '$', 'i').exec(x))) return m[1] + figure(n[1]) + ' people' + m[3];
        if ((n = new RegExp('^(?:(?:avec|con|with)\\s+)(?:mes |mis |my |our |nos )?' + COUNT2 + '\\s+(?:amie?s|copains|copines|coll\\u00e8gues|amig[oa]s|compa\\u00f1er[oa]s|friends|colleagues|co-?workers)$', 'i').exec(x))) return m[1] + (figure(n[1]) + 1) + ' people' + m[3];
        if (/^(?:avec|con|with)\s+(?:mon|ma|mes|notre|nos|mi|mis|nuestr[oa]s?|my|our|the)\s+(?:fils|fille|b\u00e9b\u00e9|enfants?|hij[oa]s?|beb\u00e9|ni\u00f1[oa]s?|son|daughter|baby|kids?|children|toddler)$/i.test(x)) return m[1] + '1 child' + m[3];
        if (/^(?:just |only )?(?:us two|the two of us|two of us)$/i.test(x)) return m[1] + '2 people' + m[3];
        if (!k && (n = new RegExp('^' + COUNT2 + '\\s+rooms?\\s+(?:please|pls|needed)$', 'i').exec(x))) return m[1] + figure(n[1]) + ' rooms' + m[3];
        if (!k && (n = new RegExp('^(?:(?:an?|one|two|1|2)\\s+)?(?:(?:queen|king|double|twin)s?(?:\\s+(?:beds?|rooms?))?|rooms?|beds?)\\s+for\\s+' + COUNT2 + '\\s+(?:people|adults|guests|persons)$', 'i').exec(x))) return m[1] + figure(n[1]) + ' people' + m[3];
        return c;
      }).join('');
    }).join('\n');
  }
  var UNIT1 = /^(?:nights?|nuits?|nuit\u00e9es?|noches?|days?|jours?|d[i\u00ed]as?|weeks?|semaines?|semanas?|months?|mois|mes(?:es)?|years?|ans|a\u00f1os?|yrs?|hours?|hrs?|h|heures?|horas?|min(?:s|utes?|utos?)?|miles?|mi|km|kms|kilometers?|kilom\u00e8tres|kil\u00f3metros|m|ft|blocks?|stars?|\u00e9toiles?|estrellas?|hotels?|h\u00f4tels?|hoteles|places?|options?|choices?|picks?|opciones|properties|resorts?|inns?|stays?|spots?|names?|quotes?|rates?|prices?|prix|precios|rooms?|chambres?|habitaci\S+|beds?|bedrooms?|bdrm|br|ba|baths?|lits?|camas?|suites?|kings?|queens?|doubles?|twins?|floors?|stor(?:y|ies)|stops?|cit(?:y|ies)|towns?|villes?|ciudades|legs?|parts?|trips?|sites?|pools?|restaurants?|bars?|meals?|courses?|steps?|dogs?|cats?|pets?|cars?|bags?|points?|pts|times?|th|st|nd|rd|am|pm|a\.m\.?|p\.m\.?|percent|usd|eur|euros?|dollars?|pounds?|gbp|bucks|or|ou|x|games?|shows?|concerts?|matches|rounds?|holes?|tickets?|tabs?|links?|reviews?|out|more|months|different|other|others|separate|seasons?|star|acres?|ideas?|id\u00e9es?|suggestions?|sugerencias?|candidates?|candidats?|finalists?|contenders?|alternatives?|fav(?:ou?rites?|es|s)?|favor[ai]tos?|properties|homes?|houses?|villas?|cottages?|cabins?|apartments?|condos?|lodges?|motels?|hostels?|listings?|results?|items?|things|questions?|dates?|weekends?|visits?|islands?|countries|areas?|neighborhoods?|beach(?:es)?|parks?|minute|nighters?|day|way|ways)(?![a-z\u00e0-\u00ff])/i;
  var OTHERS = /night|nuit|noche|room|chambre|habitaci|suite|bed|\blits?\b|cama|star|\u00e9toile|estrella|budget|price|prix|precio|cost|rate|rating|score|\bnotes?\b|rank|priorit|option|choice|choix|opci|\bpicks?\b|day|jour|\bd[i\u00ed]as?\b|date|week|semaine|semana|stop|\u00e9tape|etapa|\blegs?\b|\bparts?\b|page|\bn[or\u00ba\u00b0]\b|version|item|\bline\b|\brow\b|hotel|h\u00f4tel|\binn\b|resort|lodge|child|kid|enfant|ni\u00f1|menor|infant|bab|\bpets?\b|dog|\bcats?\b|\bcars?\b|parking|bag|floor|\bstages?\b|\blots?\b|block|phase|trip|voyage|viaje|step|\bages?\b|unit|\bm(?:ax|in)\b|distance|mile|\bkm\b|hour|time|point|\bref|code|\bzip\b|cabin|class|qty|quantit|\bids?\b|table|section|figure|plan|round|test|check|arriv|depart|\bin\b|\bout\b|from|\bto\b|january|february|march|april|\bmay\b|june|july|august|september|october|november|december/i;
  function sized(text) {
    return text.split('\n').some(function (l) { return l.length < 600 && !/\t|\||https?:/.test(l) && !LK.test(l) && l.split(/[,;]/).some(function (p) { var m = /^\W*([A-Za-z\u00c0-\u024f][A-Za-z\u00c0-\u024f ]{1,23}?)\s*[:=]\s*(\d{1,2})\W*$/.exec(p) || /^\W*(size|count|team|staying|going|sleeps|who|crew|crowd|squad|bodies|humans|friends|family)\s+(\d{1,2})\W*$/i.exec(p); return m && +m[2] > 0 && +m[2] !== 2 && +m[2] < 21 && !OTHERS.test(m[1]); }); });
  }
  var ALONE2 = /(?:^|[^a-z\u00c0-\u024f])(?:(?:no[\s-]?one|nobody) else|by (?:him|her)self|the one of me|without (?:my|the) (?:husband|wife|partner|kids|family|others)|personne d['\u2019]autre|en solitaire|nadie m\u00e1s|por mi cuenta|on (?:his|her) own|(?:the )?only (?:one|person) (?:going|travell?ing|staying|coming)|(?:just|only) be me|be (?:just|only) me|(?:nobody|no[\s-]?one)(?: else)?(?: is)?(?: coming| going| joining)|with (?:nobody|no[\s-]?one)|(?:husband|wife|partner|family|kids|boyfriend|girlfriend) (?:is |are )?(?:staying|stays?) (?:at )?(?:home|behind)|(?:one of )?(?:my|our) [a-z]+ needs? (?:a|one) room|one of (?:my|our) [a-z]+s (?:is|will|needs?)|for me only|(?:is|just|room|bed) for one(?=\s*(?:$|[,.;!)\n]))|(?:mom|mum|dad|mother|father|wife|husband|sister|brother|son|daughter|friend|kids?)s?,\s+(?:(?:my |her |his )?[a-z]+,\s+)?(?:me|myself|i)(?=\s*(?:$|[,.;!)\n]))|(?:va|part|voyage|sera|serai|ira|irai|reste|restera|vient|viendra|arrive|dormira|dort|soit) (?:y )?(?:toute? )?seule?|(?:la|une) seule personne|(?:aura|sera|est|serai) que moi|personne ne (?:m['\u2019]accompagne|vient)|qu['\u2019]une (?:seule )?personne|(?:va|viaja|ir\u00e1|viajar\u00e1|estar\u00e1|estar\u00e9|est\u00e1|viene|vendr\u00e1|duerme|dormir\u00e1|queda|quedar\u00e1|ir|viajar) sol[oa]|nadie (?:me acompa\u00f1a|viene)|sans (?:mon|ma|mes) (?:mari|femme|conjoint|enfants)|sin mi (?:marido|mujer|pareja|familia))(?![a-z\u00c0-\u024f])|(?:^|[\n,;(]\s*|\.\s+)[1-9]A(?=\s*(?:$|[\n,;)]|\.(?!\d)))/i,
    KIN3 = /(?:^|[^a-z\u00c0-\u024f])(?:mom|mum|mother|dad|father|wife|husband|partner|sister|brother|parents|son|daughter|friend|femme|mari|m\u00e8re|p\u00e8re|s\u0153ur|soeur|fr\u00e8re|mujer|marido|esposa|esposo|madre|padre|hermana|hermano)s?\s*,\s*(?:(?:my|our|her|his|and|ma|mon|sa|son|mi|su)\s+)?[a-z\u00e0-\u00ff-]+\s*,?\s*(?:and|&|et|y)\s+(?:i|me|myself|moi|yo)(?![a-z\u00e0-\u00ff'\u2019])/i;
  function unsaid(text) {
    if (counts1(text) || sized(text) || ALONE2.test(text) || KIN3.test(text) || HEADW3.test(text)) return true;
    if (/(?:^|[^a-z\u00c0-\u024f])(?:(?:just|only) (?:my|our) [a-z-]+(?=\s*(?:$|[\n,;.)!]))|(?:my|our) [a-z-]+ (?:only|alone))(?![a-z\u00c0-\u024f])/i.test(text)) return true;
    if (/(?:^|[^A-Za-z\u00c0-\u024f])(?:(?:[Jj]ust|[Oo]nly|[Ff]or)\s+(?:her|him|herself|himself)(?!\s+(?:and|birthday|graduation|wedding|\w+day)\b)|(?:[Ff]or|[Jj]ust|[Oo]nly)\s+(?:my|our)\s+(?:mom|mum|mother|dad|father|boss|sister|brother|friend|colleague|co-?worker|cousin|aunt|uncle|grandm\w+|grandp\w+|grandfather|husband|wife|partner|client|guest|employee|assistant|nurse)(?!['\u2019\w]|\s+(?:and|&|\+|or)\b)|[Ss]olo\s+(?=[a-z])(?!un|una|quiero|quer|necesit|para|dos|dorm|falta|busc|me |hay|si |se |con )|(?:traveling|travelling) as one|(?:[Pp]our|[Pp]ara)\s+(?:elle|lui|ella|\u00e9l|(?:ma|mon|mi|nuestr[oa]|notre) (?:m\u00e8re|p\u00e8re|fils|fille|s\u0153ur|soeur|fr\u00e8re|coll\u00e8gue|patronn?e?|chef|amie?|madre|padre|hij[oa]|herman[oa]|jef[ea]|compa\u00f1er[oa]|amig[oa]|colega)(?!\s+(?:et|y|e)\s))(?![a-z\u00e0-\u00ff]))/.test(text) || /20\d\d[^\n]{0,40}[,;]\s*1\s*$/m.test(text)) return true;
    if (/(?:^|[^a-z\u00c0-\u024f])(?:alone|myself|on my own|toute? seule?|seule?(?=\s*(?:$|[,.;!?)]|du\b|le\b|\u00e0\b|en\b|pour\b|au\b|cette\b))|sola(?=\s*(?:$|[,.;!?)]|del\b|el\b|a\b|en\b|por\b))|solo(?=\s*(?:$|[,.;!?)]|trip\b|travel|del\b|a\b|en\b|por\b)))(?![a-z\u00c0-\u024f])/im.test(text) && !/\b(?:un seul|une seule|una sola|un solo|leave|left) /i.test(text)) return true;
    var WE = /(?:^|[^a-z\u00e0-\u00ff])(?:we|us|nous|somos|seremos|iremos|vamos|vendremos|there|on (?:est|sera|serait)|serons|sommes|(?:we|they|there|it)(?:.re|.ll| are| will)(?: be| have)?|for|pour|para|party of|group(?:e)? (?:of|de)|total(?: of)?|making|be|being|going|coming|travell?ing)\s*$/i;
    return text.split('\n').some(function (l) {
      if (l.length > 600 || /[|\t]|https?:/.test(l) || LK.test(l)) return false;
      var d, k = 0, R = /(^|[^\w.,:\/#$\u20ac\u00a3\u00c0-\u024f'\u2019-])([1-9]|1\d|three|four|five|six|seven|eight|nine|ten|trois|quatre|cinq|sept|huit|neuf|dix|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)(?![\w\u00c0-\u024f:\/%$\u20ac\u00a3+-]|[.,]\d)/gi, m;
      l = l.replace(/\*\*|__/g, '').replace(/^\s*(?:[-*+\u2022>]\s*)*(?:\d{1,2}|[a-z])[.):]\s+/i, ''); while (k++ < 12 && (d = nextDate(l))) l = l.slice(0, d.at) + ' # ' + l.slice(d.end);
      while ((m = R.exec(l))) {
        var b = l.slice(0, m.index + m[1].length), a = l.slice(m.index + m[0].length), w = (/^\s*([^\s,.;:!?()]+)/.exec(a) || [])[1] || '', p = (/([^\s,.;:!?()]+)\s*$/.exec(b) || [])[1] || '', we = WE.test(b), num = /^\d/.test(m[2]) ? +m[2] : 3;
        if (UNIT1.test(w) || /[#]\s*$/.test(b) || /^\s*#/.test(a) || /^[A-Z\u00c0-\u00dd0-9#]/.test(w) || HOLDS.test(b + ' ')) continue;
        if (we ? num !== 2 : num > 2 && num < 10 && !/^(?:[A-Z\u00c0-\u00dd0-9]|n[o\u00ba\u00b0]|option|day|part|stop|week|phase|leg|room|top|the|les|los|las|these|those|last|first|next|other|over|under|about|only)/.test(p) && /^[a-z\u00e0-\u00ff]{4,}s$/.test(w)) return true;
      }
      return false;
    });
  }
  function people(text) {
    text = counted(semis(text));
    var num = function (w) { return +w || NUM.indexOf(String(w).toLowerCase()) + 1; }, B2, n = 0, two = false, kids = false, rooms = 0;
    text.split('\n').forEach(function (l) {
      l = l.replace(/\*\*|__/g, '');
      var m = ADULTS1.exec(l), k = m ? num(m[1]) : 0, own;
      if (!m) {
        m = OWN1.exec(l); own = m && !HOLDS.test(l.slice(0, m.index + m[0].search(/[1-9]|\b(?:one|two|three|four|five|six|seven|eight|nine|ten)\b/i)).replace(/\bfor\s+$/i, '')); k = own ? num(m.slice(1).filter(Boolean)[0]) : 0;
        if (!k && !readOne(l).h && (m = ANY1.exec(l)) && !HOLDS.test(l.slice(0, m.index + 1).replace(/\bfor\s*$/i, ''))) k = num(m[1]);
      }
      if (!m && !k && (m = /(?:^|[|;\u00b7\u2022]|,\s|\b20\d\d\s)\W*(?:(?:number of |no\. of )?(?:guests?|people|persons|adults?|travell?ers?|pax|occupancy)|personnes|personas|adultes|adultos|voyageurs|viajeros|hu[e\u00e9]spedes)\W*:\W*([1-9]\d?)(?!\d|\s*(?:child|kid|room))/i.exec(l))) k = num(m[1]);
      if (!k && (m = CROWD2.exec(l)) && !HOLDS.test(l.slice(0, m.index + 1).replace(/\bfor\s*$/i, ''))) k = num(m.slice(1).filter(Boolean)[0]);
      if (k && n && k !== n) two = true; if (k) n = k;
      if (/\b(?:[2-6]|two|three|dos|deux|tres|trois)\s+(?:couples|parejas|matrimonios)\b/i.test(l)) { n = n || 4; two = true; }
      if (KIDS1.test(l) || /^\W*(?:children|kids|child)\W*:\W*[1-9]/i.test(l)) kids = kids === true || !ADULTS1.test(text) ? true : 1;
      if ((m = ROOMS1.exec(l))) rooms = num(m[1]);
      if (new RegExp('(?:^|[\\s,(])' + COUNT1 + '\\s*(?:-|\\u2013|/|or|to|ou|o|\\u00e0)\\s*' + COUNT1 + '\\s+(?:adults?|people|persons|guests|travell?ers|pax|ppl|of us|friends)\\b', 'i').test(l) && !HOLDS.test(l.split(/[,;(]/).slice(-1)[0].replace(/\d.*$/, '') + ' ')) { n = n || 2; two = true; }   // "2-3 people": the page says whom it checks
    });
    var col = -1; text.split('\n').forEach(function (l) {
      if (!/\t|\|/.test(l)) { col = -1; return; }
      var C = l.replace(/^\s*\|/, '').split(/\t|\|/).map(function (c) { return c.replace(/[*_]/g, '').trim(); }), at = C.map(function (c) { return /^(?:(?:no\.?|number|nb|nombre|n[\u00fau]mero|#) (?:of |de |d['\u2019])?)?(?:adults?|adultes?|adultos?|guests?|people|persons?|personnes?|personas?|travell?ers?|voyageurs?|viajeros?|hu[e\u00e9]spedes|pax)$/i.test(c); }).indexOf(true);
      if (at >= 0) { col = at; return; }
      var k = col >= 0 && /^([1-9]\d?)$/.test(C[col] || '') ? +C[col] : 0; if (k && n && k !== n) two = true; if (k) n = k;
    });
    var beds = !n && !kids && /[|\t]/.test(text) && /(?:^|[|\t])\s*(?:standard\s+)?single(?:\s+room)?\s*(?=[|\t]|$)/im.test(text); if (!n && !kids && !beds) {
      var B1 = []; text.replace(ROOMX, function (m, a, b, c, d, at) {
        var from = text.lastIndexOf('\n', at) + 1, l = text.slice(from).split('\n')[0], asks = (DAYSAID.test(l) || /20\d\d|\b(?:need|want|looking for|book|cherch\w+|busc\w+|necesit\w+|quer\w+|voul\w+|voudr\w+)\b/i.test(l)) && !(/^\s*(?:[-*+\u2022]|\d{1,2}[.)])\s/.test(l) && !DAYSAID.test(l));
        B1.push({ n: figure(b || c || d ? a || '1' : '1') || 1, each: each1(b || c || d), asks: asks }); return m;
      });
      if (B1.length === 1 && B1[0].asks && !/\b(?:double|twin|dobles?)\s+rooms?\b|\b(?:rooms?|chambres?|habitaci\S+)\s+(?:doubles?|twin|dobles?)\b/i.test(text)) { n = B1[0].n * B1[0].each; if (B1[0].n > 1) rooms = B1[0].n; } else beds = B1.length > 0;
    }
    if (!n && !kids && !beds && (/\b(?:just|only) (?:one|1) (?:person|adult|guest|travell?er|people|pax)\b|(?:^|[.,;(]\s*)for (?:one|1)(?=\s*(?:please\s*)?(?:$|[.,;)!]))|\b(?:reservation|booking|room|table|quote|rate|price|hotel|stay|trip|nights?) for one(?=\s+(?:at|in|from|on)\b)|\bune seule personne\b|\bun seul (?:adulte|voyageur)\b|\bje (?:suis|serai|pars|voyage|viens|dors) seule?\b|\buna sola persona\b|\bun solo (?:adulto|viajero)\b|\b(?:estoy|voy|ir\u00e9|viajar\u00e9|voy a ir) sol[oa]\b|\bpara (?:uno|m\u00ed solo|m\u00ed sola)(?=\s*(?:$|[.,;)!]))/im.test(text) || /\boccupancy\W{0,3}(?:1|one|single)\b/i.test(text))) n = 1;
    if (!n && (B2 = /(?:^|\s)([1-9])\s?AD?\b[\s,+&\/]*(?:([1-9])\s?CH?(?:D|N)?\b)?/.exec(text)) && (B2[2] || /AD/.test(B2[0]))) { n = +B2[1]; if (B2[2]) kids = true; }   // "2A 1C", "2AD"
    if (!n && !kids && !beds && !rooms && /\b(?:(?:just|only) me|by myself|on my own|travell?ing (?:alone|solo)|(?:room|stay|trip|hotel|rates?|prices?|just) for (?:just )?(?:one|1)(?= person\b|\s*(?:[,.;)]|$|at\b|in\b|from\b|on\b|please\b))|solo (?:travell?er|trip)|single travell?er|voyage seule?|viajo sol[oa])\b(?!\s*(?:and|&|\+|with|plus|et|y)\b)/i.test(text)) n = 1;
    if (!ADULTS1.test(text) && /\b(?:family of|famille de|familia de)\s+(?:\d|[a-z]+\b)/i.test(text)) kids = kids || 2;   // a family's number holds children nobody counted out
    if (!n && !kids && /\b(?:[2-9]|two|three|four)\s+(?:singles|doubles|twins)\b|\b(?:single|double|twin)(?:\s+room)?\s+(?:and|&|\+|plus)\s+(?:an?\s+|one\s+|1\s+)?(?:single|double|twin)\b/i.test(text)) beds = true;
    if (/(?:^|\s)(?:x\s?[2-9]|[2-9]\s?x)\s+(?:rooms?|hotel|the)\b/i.test(text)) rooms = rooms || 2;
    if (!n && !kids && !beds) beds = /\b(?:my|our)\s+(?:parents|friends|sisters|brothers|sons|daughters|in-laws|cousins|colleagues|co-?workers|team|(?:whole )?family|kids|children)\b(?!\s+(?:reunion|trip|like|live|recommend))|\b(?:me|i|we|us)\s+(?:and|\+|&)\s+(?:my\s+)?(?:\d|two|three|four|five)\b/i.test(text);
    if (!n && !kids && !beds) beds = text.split('\n').some(function (l) { var m = UNREAD.exec(l.replace(/\*\*|__/g, '')); return m && !/^(?:one|1)$/i.test(m[1]) && !HOLDS.test(l.slice(0, m.index + 1).replace(/\bfor\s*$/i, '')); });
    if (!n && !kids && !beds) beds = /\b(?:with|and|&|\+|for|,)\s+(?:my|our|a|the)\s+(?:\w+\s+)?(?:son|daughter|kid|child|baby|toddler|teen(?:ager)?|boys?|girls|grand(?:son|daughter|child(?:ren)?|kids?)|twins)\b/i.test(text) || /\b(?:my|our)\s+(?:wife|husband|partner|mom|mum|mother|dad|father|sister|brother|friend|girlfriend|boyfriend|spouse|aunt|uncle|cousin|grandma|grandpa|boss)\s*(?:,|and|&|\+)\s*(?:my\s+|our\s+)?(?:wife|husband|partner|mom|mum|mother|dad|father|sister|brother|friend|spouse|aunt|uncle|cousin|grandma|grandpa|boss|son|daughter|two|2)\b/i.test(text) || /\b(?:avec|con)\s+(?:mon|ma|mes|notre|nos|mi|mis|nuestr[oa]s?)\s+(?:fils|fille|b\u00e9b\u00e9|enfants?|hij[oa]s?|beb\u00e9|ni\u00f1[oa]s?|parents|padres|amis|amig[oa]s)(?![a-z])/i.test(text) || /\bsleeps?\s+(?:[3-9]|three|four|five|six)\b|\bfamily (?:room|suite)\b/i.test(text.split('\n').filter(function (l) { return !/^\s*(?:[-*+\u2022]|\d{1,2}[.)])\s/.test(l) && /20\d\d|\b(?:need|want|looking for|book|please)\b/i.test(l); }).join('\n'));
    var net = !n && !kids && !beds && unsaid(text);   // apart from open: the German page counts by itself and asks for open first
    var said = n > 0, one = rooms > 1 && rooms <= n ? Math.ceil(n / rooms) : n;
    if (two || one > 6 || kids === true || kids === 2) one = 0;
    return { adults: one, kids: !!kids && kids !== 2, rooms: rooms, open: (said && !one) || beds, net: net };
  }
  function whoSaid(P, adults) {
    if (!(P.rooms > 1 || P.kids || P.open || P.net || (P.adults && P.adults !== adults))) return '';
    return P.kids ? (adults === 1 ? T('This page checks one room for 1 adult, without the children.') : T('This page checks one room for {n} adults, without the children.', { n: adults })) : adults === 1 ? T('This page checks one room for 1 adult.') : T('This page checks one room for {n} adults.', { n: adults });
  }
  function oneNight(rows) {
    if (/(?:^|[^\d.,a-z\u00e0-\u00ff])(?:1|une|una|one)\s+(?:nuit(?:\u00e9e)?|noche|night)(?![a-z])/i.test(asWritten)) return [];   // "21 et 22 janvier (1 nuit)": the text says so itself
    return ONES.filter(function (p) { return rows.some(function (r) { return r.i && r.o && +r.i.slice(8) === p[0] && +r.o.slice(8) === p[1] && between(r.i, r.o) === 1; }); }).map(function (p) {
      var m = new RegExp('(?:^|[^\\d])((?:(?:' + MON12.join('|') + ')\\.?\\s+)?' + p[0] + '[^\\d\\s,]{0,2}(?:\\s+(?:de\\s+|of\\s+)?(?:' + MON12.join('|') + ')\\.?)?\\s+(?:et|y|and|&)\\s+(?:(?:le|el|the)\\s+)?(?:(?:' + WDAY + '|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|lunes|martes|mi\\u00e9rcoles|jueves|viernes|s\\u00e1bado|domingo),?\\s+)?(?:(?:' + MON12.join('|') + ')\\.?\\s+)?' + p[1] + '(?!\\d)[^\\d\\s,.;:)]{0,2}(?:\\s+(?:de\\s+|of\\s+)?(?:' + MON12.join('|') + ')(?![a-z\\u00e0-\\u00ff])\\.?)?(?:,?\\s+(?:del?\\s+)?20\\d\\d)?)', 'i').exec(asWritten); return m ? m[1].trim() : '';
    }).filter(function (x, k, A) { return x && A.indexOf(x) === k; });
  }
  function takers(L) { var N = takers0(L); N.twin = L.twin || []; N.one = L.one || []; N.astray = L.astray || []; N.clash = L.clash || null; return N; }
  function takers0(L) { return L.days || L.some(function (r) { return !r.box && (r.i || r.odd); }) || (L.left || []).some(function (l) { l = readOne(l); return l.found.length > 0 || l.odd; }) ? L.filter(function (r) { return r.box && !(r.links && r.links.length); }).map(function (r) { return r.h.split(',')[0]; }) : []; }
  function tookSaid(N) {
    if (!N) return '';
    var day = function (s) { return typeof L10N !== 'undefined' && L10N && L10N.date ? L10N.date(parseYmd(s), { day: 'numeric', month: 'long', year: 'numeric' }) : EN12[+s.slice(5, 7) - 1] + ' ' + +s.slice(8) + ', ' + s.slice(0, 4); };
    return [tookSaid0(N), N.twin && N.twin.length ? N.twin.slice(0, 3).map(function (x) { return T('Is {name} one hotel? If it is two, put each on its own line.', { name: x }); }).join(' ') : '', N.one && N.one.length ? T('We read {days} as one night. If you stay both nights, set the check-out one day later.', { days: typeof L10N !== 'undefined' && L10N && L10N.quote ? L10N.quote(N.one[0]) : '\u201c' + N.one[0] + '\u201d' }) : '',
      N.astray && N.astray.length ? T('Your text also has {from} to {to}, and no hotel in the list has those nights: look over the dates.', { from: day(N.astray[0][0]), to: day(N.astray[0][1]) }) : '',
      N.clash ? T('Nights in your text: {n}. The dates {from} to {to} do not match that: look them over.', { n: N.clash.n, from: day(N.clash.i), to: day(N.clash.o) }) : ''].filter(Boolean).join(' ');
  }
  function tookSaid0(N) { return !N.length ? '' : N.length === 1 ? T('{hotel} has no dates in your text: it takes the check-in and check-out on this page.', { hotel: N[0] }) : T('{n} hotels have no dates in your text: they take the check-in and check-out on this page.', { n: N.length }); }
  function foreign(x) { var A = asWritten.toLowerCase(); return x.toLowerCase().split(/[^a-z0-9\u00c0-\u024f]+/).some(function (w) { return w.length > 2 && A.indexOf(w) < 0; }); }
  function quoted(x) {
    x = own(x); if (!TOLD.length || !foreign(x)) return x;
    var y = plain1(x), k = Object.keys(ownWords).filter(function (k) { return y && k.indexOf(y) >= 0; })[0]; return k ? ownWords[k] : '';
  }
  var CHAINS1 = '(?:hilton|hampton|hyatt|marriott|sheraton|westin|courtyard|residence inn|fairfield|springhill|towneplace|home2|homewood|embassy suites|doubletree|holiday inn|crowne plaza|intercontinental|kimpton|ibis|novotel|mercure|sofitel|pullman|radisson|moxy|aloft|le m[e\u00e9]ridien|renaissance|four seasons|ritz|st\\.? regis|w hotel|best western|la quinta|days inn|comfort inn|comfort suites|quality inn|motel 6|motel one|premier inn|travelodge|citizenm|hoxton|the hoxton|graduate|thompson|andaz|omni|loews|fairmont|canopy|staybridge|candlewood|ramada|wyndham|melia|meli\u00e1|barcel[o\u00f3]|riu|nh|mama shelter|kyriad|campanile|okko hotels|eurostars|vincci|petit palace|iberostar|citadines)';
  var HEADED = /^(?:the\s+)?(?:inn|lodge|resort|mansion)\s+(?:at|on|of|by)\s\S|^(?:the\s+|le\s+|la\s+|el\s+|l['\u2019])?(?:gran(?:de?)?\s+)?(?:h[o\u00f4]tel|hostal|parador|riad|casa|albergo|pousada|palazzo|villa|ch[a\u00e2]teau)\s+(?!(?:and|&|et|y|by)\s)\S/i, TAILED = /^(?!an?\s)\S.*\s(?:h[o\u00f4]tel|inn|hostel|resort|lodge|motel|guest\s?house|suites|palace|manor|house)$/i, CHAINED = new RegExp('^(?:the\\s+)?' + CHAINS1 + '\\b(?! head\\b)', 'i');
  var PLAINW = new RegExp('\\b(?:' + CHAINS1.slice(3, -1) + '|h[o\u00f4]tels?|hostels?|inns?|motels?|resorts?|lodges?|suites?|spa|golf|club|casino|conference|cent(?:er|re)|collection|luxury|autograph|curio|tapestry|tribute|portfolio|residences?|the|and|by|a|an|of|at)\\b|[^a-z\\u00c0-\\u024f]+', 'gi');
  function strong(p) { p = p.trim(); return !p || /^hotel\s+(?:zone|circle|district|strip|row|area)\b/i.test(p) || !/^[A-Z\u00c0-\u00dd\d]|^[a-z]+[A-Z]|^(?:the|le|la|el|l['\u2019])\s*[A-Z\u00c0-\u00dd]|^h[o\u00f4]tel\s/.test(p) || !(HEADED.test(p) || TAILED.test(p) || CHAINED.test(p)) || p.split(/\s+/).length > 8 || (!CHAINED.test(p) && p.indexOf(' ') < 0) || hard(p) ? 0 : p.replace(PLAINW, '').length > 1 ? 2 : CHAINED.test(p) ? 1 : 0; }
  var CAP1 = /^\s*(?:[A-Z\u00c0-\u00dd\d]|[a-z]+[A-Z])/;
  function twoIn(h) {
    var x = h.replace(/,?\s+(?:an?|part of|member of)\s+[^,]*/g, ' ').replace(/,\s*[^,]*\b(?:collection|portfolio|by (?:hilton|hyatt|marriott|wyndham|ihg|accor|radisson|choice)|worldhotels|design hotels|an? \S+ hotel)\b[^,]*/gi, ' ');
    var F = (x.match(/[A-Z\u00c0-\u00dd][^\s,;:/?!.]*(?:\s+(?:[A-Z\u00c0-\u00dd\d&][^\s,;:/?!.]*|of|the|at|de|la|del|du|des|on|by|and(?=\s+(?:Suites|Spa|Casino|Resort|Breakfast)\b)))*/g) || []).map(function (f) { return tidy(f.replace(/^(?:First|Second|Backup|Maybe|Also|Or|And|Then|How|What|Is|Compare|Check)\s+/, '')); }).filter(function (f) { return f.indexOf(' ') > 0 && isHouse(f) && strong(f) > 1; });
    F = F.filter(function (f, k) { return F.indexOf(f) === k; });
    if (F.length > 1) return F.slice(0, 2).join(', ');
    F = x.split(/,\s+/)[0].split(/\s+&\s+/).map(tidy); if (F.length === 2 && F.every(function (f) { return isHouse(f) && strong(f) > 1; })) return F.join(', ');
    var P = x.split(/\s*,\s+/); return P.length > 1 && isHouse(P[1]) && strong(P[1]) > 1 && !HOTELISH.test(P[0]) && P[0].indexOf(' ') > 0 && isName(P[0], true) && titled(P[0]) && !townOnly(P[0]) ? P[0] + ', ' + P[1] : '';
  }
  function parted(h) {
    if (/\btruth or consequences\b/i.test(h)) return null;   // a town in New Mexico
    h = h.replace(/\s+in\s+([A-Z\u00c0-\u00dd][^,]*)$/, function (m, t) { return /\s(?:or|and|\/|&)\s/.test(h) && townOnly(t) ? ', ' + t : m; });
    var S = h.split(/(\s*,?\s+(?:or|ou)\s+(?:maybe\s+|perhaps\s+|else\s+)?(?:the\s+(?=[A-Z]))?|\s*,\s+|\s*\/\s+|\s+\/|\s+[-\u2013\u2014]\s+|\/(?=(?:the\s)?h[o\u00f4]tel\s)|\s+[&+]\s+|\s+(?:and|et|y|o)\s+)/i), P, by = [], k, ask = '';
    for (k = 1; k < S.length; k += 2) if (/\bthe\s+$/i.test(S[k])) S[k + 1] = (/\bThe\s+$/.test(S[k]) || !isHouse(S[k + 1]) ? 'The ' : '') + S[k + 1];
    P = [S[0]];
    for (k = 1; k < S.length; k += 2) {
      var sep = S[k].trim().toLowerCase(), left = P[P.length - 1], own1 = left.split(/\s*,\s+/)[0], a = strong(own1), b = strong(S[k + 1]), slash = sep === '/', or1 = /^,?\s*(?:or|ou)\b/.test(sep) || /^\s+o\s+$/.test(S[k]), end1 = /(\S+)$/.exec(tidy(own1)), end2 = /(\S+)$/.exec(tidy(S[k + 1].split(/\s*,\s+/)[0]));
      if (or1 && !/[A-Z]/.test(h) && own1.indexOf(' ') > 0 && S[k + 1].indexOf(' ') > 0 && (HOTELISH.test(own1) || HOUSES.test(own1)) && (HOTELISH.test(S[k + 1]) || HOUSES.test(S[k + 1]))) { P.push(S[k + 1]); by.push(sep); continue; }
      if (((or1 && CAP1.test(own1) && CAP1.test(S[k + 1])) || (slash && end1 && end2 && end1[1] === end2[1] && townOnly(end1[1]) && own1.indexOf(' ') > 0 && S[k + 1].indexOf(' ') > 0)) && !townOnly(own1) && !townOnly(S[k + 1]) && !hard(own1) && !hard(S[k + 1])) { P.push(S[k + 1].replace(/[.\s]+$/, '')); by.push(sep); continue; }
      if (/^[-\u2013\u2014]$/.test(sep) && b < 2 && P.length > 1 && /^[-\u2013\u2014]$/.test(by[by.length - 1]) && CAP1.test(S[k + 1]) && isName(S[k + 1], true) && !townOnly(S[k + 1])) { P.push(S[k + 1]); by.push(sep); continue; }
      if (a && b && (slash || (a > 1 && b > 1)) && !(sep === ',' && has(own1, S[k + 1]))) { P.push(S[k + 1]); by.push(sep); continue; }
      if (slash && (a || b || (CAP1.test(own1) && CAP1.test(S[k + 1]) && titled(own1) && titled(S[k + 1]))) && WORDS.test(left) && WORDS.test(S[k + 1]) && !townOnly(S[k + 1]) && /\s/.test(S[k])) ask = own1 + S[k] + S[k + 1].split(/\s*,\s+/)[0];
      P[P.length - 1] += S[k] + S[k + 1];
    }
    if (P.length < 2 && !ask) { if (/\S\s+(?:and\s+)?then\s+\S/i.test(h) && !/\bthen\s+(?:inn|hotel)/i.test(h)) ask = h.split(', ')[0]; else if (/\S\s(?:or|ou)\s+(?!(?:similar|so|equivalent|the like|nearby|near|close|\u00e9quivalent|similaire)\b)\S/i.test(h) && !/\d\s+(?:or|ou)\s+\d/i.test(h)) ask = h.split(', ')[0]; else if (twoIn(h)) ask = twoIn(h); else if (!/[A-Z]/.test(h) && /^(.+)\s+and\s+(?:the\s+)?(.+)$/.test(h) && [RegExp.$1, RegExp.$2].every(function (p) { return p.trim().indexOf(' ') > 0 && (HOTELISH.test(p) || HOUSES.test(p)); })) ask = h; else if (/^[^,]+,\s+The\s[A-Z]/.test(h) && !/,\s+The\s(?:Hague|Bronx|Strip|Loop|Villages|Valley|Dalles|Woodlands|Rocks|Quarter|Netherlands|Bahamas|Gambia|Philippines|Highlands|Hamptons|Algarve|Cotswolds|Lakes|Palm|Colony|Bay|Keys|Point|Docks|Wharf|Marina|Beach|Pearl|Gulch|Mall|Domain|Battery|Village)\b/.test(h) && (isHouse(h.split(',')[0]) || strong(h.split(',')[0]))) ask = h.split(', ').slice(0, 2).join(', '); }
    if (P.length === 2 && by[0] === ',' && !P.every(function (p) { return HEADED.test(p); })) { ask = P.map(function (p) { return p.split(/\s*,\s+/).filter(function (q, j) { return !j || (CAP1.test(q) && q.indexOf(' ') > 0 && isName(q, true) && !townOnly(q) && !placeOf(q)); }).join(', '); }).join(', '); P = []; }
    if (P.length < 2) return ask ? { ask: ask } : null;
    var tail = /^[^,]*(,\s+.+)$/.exec(P[P.length - 1]);
    P = P.map(function (p) { var y = p.replace(/^(?:les?|la|el|the|l['\u2019])\s*(?=[A-Z\u00c0-\u00dd])/, ''); return strong(y) ? y : p; });
    return { ask: ask, L: P.map(function (p, j) { return tail && j < P.length - 1 && p.indexOf(',') < 0 && !has(p, tail[1].replace(/^,\s+/, '').split(',')[0]) ? p + tail[1] : p; }) };
  }
  function labelled(line) {
    var m = /^\W*(?:(?:my|our|the|possible|top|shortlisted|recommended|mes|nos|mis|nuestros|les|los)\s+)?(?:(?:hotels|hoteles|h[o\u00f4]tels)(?:\s+(?:in|en|\u00e0|at|near)\s+([A-Z\u00c0-\u00dd][^:,\d]{2,30}?))?|(?:[a-z]+\s+){0,2}hotels(?:\s+(?:please|pls|we like|i like|to (?:check|compare|price)))?|(?:hotels?\s+)?(?:options|opciones|choices|candidates|picks|short\s?list|ideas|list))\s*(?::|\s[-\u2013\u2014])\s*(\S.*)$/i.exec(line), town = '', days = '', L, r;
    if (m) { town = m[1] ? tidy(m[1]) : ''; m = [m[0], m[2]]; }
    if (!m || m[1].length > 400) return null;
    m[1] = m[1].replace(/\s*\([^()\d]*\)/g, '').replace(/[,;.(]?\s*(?:for\s+|para\s+|pour\s+)?\b(?:\d|one|two|three|four)\s+(?:adults?|people|persons?|guests?|rooms?|nights?|adultos?|personas?|personnes?|adultes?)\b\)?/gi, '');
    if (/[|\t]|\*\*|\(/.test(m[1]) || LK.test(m[1])) return null;
    r = readOne(m[1]); if (r.found.length || r.odd) {
      if (!r.i || !r.o || split(m[1]).length > 1) return null;
      var x = m[1], d, k = 0, on = []; while (k++ < 4 && (d = nextDate(x))) { x = x.slice(0, d.at) + '\u0002' + x.slice(d.end); }
      x = x.replace(/\u0002\s*(?:-|\u2013|\u2014|to|until|through|thru)\s*(?=\u0002)/gi, ''); on = x.split(/\u0002+/);
      if (on.length > 2 || (WORDS.test(on[0]) && WORDS.test(on[1]))) return null;
      m[1] = (WORDS.test(on[0]) ? on[0].replace(/[\s,;:(]*(?:\s(?:from|for|on|between))?[\s,;:(]*$/i, '') : on[1].replace(/^[\s,;:)-]+/, '')); days = ', ' + r.i + ' to ' + r.o;
    }
    if (/\s[-\u2013\u2014]\s/.test(m[1])) return null;
    L = m[1].replace(/[.\s]+$/, '').split(/\s*[,;]\s+(?:(?:and|or|et|y|ou|o)\s+)?|\s+\/\s+|\s+(?:or|ou)\s+|\s+(?:and|et|y)\s+(?!(?:suites|spa|casino|resort|residences?|towers?)\b)/i).filter(Boolean);
    if (L.length > 2 && townOnly(L[L.length - 1]) && !/^downtown\s/i.test(L[L.length - 1])) town = L.pop();
    if (L.length < 2 || L.some(function (p) { return (townOnly(p) && !/^downtown\s/i.test(p)) || !/^[A-Z\u00c0-\u00dd\d]|^[a-z]+[A-Z]/.test(p) || !(isName(p, true) || /^downtown\s\S/i.test(p)) || hard(p) || GENERAL.test(p); })) return null;
    var sure = L.filter(function (p) { return strong(p) || isHouse(p) || CHAINED.test(p); }).length;
    if (sure < 2 || (L.length === 2 && !L.every(function (p) { return HEADED.test(p); }))) return { ask: L.join(', '), of: L };
    return { L: L.map(function (p) { return p + (town && !has(p, town) ? ', ' + town : '') + days; }), plain: !days && /^\W*(?:\S+\s+)?h[o\u00f4]tels\s*:/i.test(line) };
  }
  var WHOLEAD = /^(?:\d (?:adults?|people)|just me|me and my [a-z]+|my [a-z]+ and (?:i|me)|solo (?:trip|travell?er)|single travell?er|(?:double|single|twin) (?:room|occupancy)|family of (?:\d|[a-z]+)|party of (?:\d|[a-z]+)|(?:\d|one|two|three) (?:double |twin |single )?rooms?)\s*(?:[.,:-]\s*|\s)(?:(?:at|in|for)\s+)?(?:the\s+)?(?=[A-Z\u00c0-\u00dd\d])/i;
  var INNAME = new RegExp('(?:^|\\s)(?:arriv\\w*|leav\\w*|depart\\w*|check\\S*|from|to|thru|until|till|du|au|del|al)\\s+\\d{1,2}\\/\\d{1,2}(?![\\d\\/])|\\b\\d{1,2}\\/\\d{1,2}\\s*(?:-|\\u2013|to|thru|through|au|al)\\s*\\d|(?:^|[\\s(])(?:' + MONW + ')\\.?\\s+\\d{1,2}(?:st|nd|rd|th)?(?!\\d)|(?:^|[\\s(])\\d{1,2}(?:st|nd|rd|th|er)?\\s+(?:de\\s+|of\\s+)?(?:' + MONW + ')(?![a-z])', 'i');
  var STATE1 = /^(?:alabama|alaska|arizona|arkansas|california|colorado|connecticut|delaware|florida|georgia|hawaii|idaho|illinois|indiana|iowa|kansas|kentucky|louisiana|maine|maryland|massachusetts|michigan|minnesota|mississippi|missouri|montana|nebraska|nevada|new (?:hampshire|jersey|mexico|york)|north (?:carolina|dakota)|ohio|oklahoma|oregon|pennsylvania|rhode island|south (?:carolina|dakota)|tennessee|texas|utah|vermont|virginia|washington|west virginia|wisconsin|wyoming|england|scotland|wales|ireland|france|spain|espa\u00f1a|italy|italia|portugal|germany|austria|switzerland|greece|croatia|netherlands|belgium|canada|mexico|m\u00e9xico|japan|australia|new zealand|british columbia|ontario|qu[e\u00e9]bec|alberta|nova scotia|provence|tuscany|bali|indonesia|thailand|india|morocco|maroc|marruecos|colombia|peru|per\u00fa|chile|argentina|costa rica|usa|uk)\.?$/i;
  function partRows(rows, text) {
    var out = [], twin = [];
    rows = rows.filter(function (r) { return r.link || (r.links && r.links.length) || rows.length < 2 || !/^\W*(?:qu\u00e9|cu\u00e1l(?:es)?|which|what|how|quel(?:le)?s?|o\u00f9|where|d\u00f3nde)\s/i.test(r.h) || /[A-Z\u00c0-\u00dd]/.test(r.h.replace(/^\W*\S+/, '')); });
    if (rows.length > 2 && !rows[0].link && rows[0].i && rows[0].o && !HOTELISH.test(rows[0].h) && !HOUSES.test(rows[0].h) && (townOnly(rows[0].h) || /\btrip|itinerary|tour|vacation|holidays?|honeymoon|voyage|viaje\b/i.test(text.replace(/^\s+/, '').split('\n')[0]))) { var O1 = rows.slice(1), I2 = O1.map(function (r) { return r.i; }).sort(), O2 = O1.map(function (r) { return r.o; }).sort(); if (O1.every(function (r) { return r.i && r.o; }) && I2[0] === rows[0].i && O2[O2.length - 1] === rows[0].o && I2[0] !== I2[I2.length - 1]) rows = O1; }
    if (rows.length > 1) rows = rows.filter(function (r) { return r.link || (r.links && r.links.length) || HOTELISH.test(r.h) || HOUSES.test(r.h) || !(new RegExp('^\\W*' + MONW1 + '\\W*$', 'i').test(r.h) || ((r.box || (!r.i && !r.o)) && /\s(?:trip|itinerary|vacation|holidays?|honeymoon|getaway|road ?trip)$/i.test(r.h) && rows.some(function (s) { return s !== r && !s.box && s.i && s.o; }))); });
    rows.forEach(function (r) { if (!r.link) r.h = r.h.replace(/^[.,;:]+\s+(?=\S)/, '').replace(/^[?!]+\s+(?:(?:[Oo]r|[Aa]nd|[Oo]u|[Oo])\s+)?(?=\S)/, '').replace(/^(?:(?:and|or|then|et|y|puis|luego)\s+)+(?=[A-Z\u00c0-\u00dd]|hotel\s|the\s)/, ''); if (r.h.indexOf(')') >= 0 && r.h.indexOf('(') < 0) r.h = r.h.replace(/\)/g, ''); });
    rows = rows.filter(function (r) { return r.link || (r.links && r.links.length) || !/^(?:at|in|on|for|to|the|and|or|of|an?|from|with|by|is|are)$/i.test(r.h); });
    rows.forEach(function (r) {
      if (/^[^:,]{0,30}\b(?:hotels|hoteles|h[o\u00f4]tels)\b[^:,]{0,25}:\s*(?=\S)/i.test(r.h) && !r.link) r.h = r.h.replace(/^[^:]*:\s*/, '').replace(/([a-z])\.$/, '$1');
      if (!r.link) r.h = r.h.replace(/^(?:(?:my|our|the)\s+)?(?:choices|options|picks|hotels|candidates)\s+(?:are|were|include)\s+(?:the\s+)?/i, '');
      var q = r.link || (r.links && r.links.length) || r.h.length > 400 ? null : parted(r.h);
      if (!r.link) { var h1 = r.h.replace(/\.?,\s*(?:stay|stop|leg|part|option|hotel)\s*#?\s*\d+$/i, '').replace(/,\s*(?:(?:best(?! western)|top|most|ideal|perfect|good|great)\b[^,]*|(?:\d(?:st|nd|rd|th)|first|second|third|backup|back-up|budget|luxury|mid-?range)\b(?:\s+(?:choice|pick|option|for [^,]*))?)$/i, '').replace(WHOLEAD, ''); if (h1 !== r.h && isHouse(h1.split(',')[0])) r.h = h1; }
      if (q && q.ask) twin.push(q.ask); else if (!r.link && !(q && q.L) && SAYS.test(r.h)) { var N2 = namesIn(r.h); if (N2.length > 1) twin.push(N2.slice(0, 2).join(', ')); }
      if (!q || !q.L) { out.push(r); return; }
      q.L.forEach(function (h) { var x = {}; for (var f in r) x[f] = r[f]; x.h = h.trim(); out.push(x); });
    });
    if (!twin.length) out.forEach(function (r) { var m = r.link || r.h.length > 160 ? null : /^([A-Z\u00c0-\u00dd][^,]{3,40}, (?:(?:the|The|le|la|el|l')\s?)?[A-Z\u00c0-\u00dd][^,]{3,40}?)(,?)\s+(?:and|or|et|ou|y|o)\s+((?:(?:the|The|le|la|el|l')\s?)?[A-Z\u00c0-\u00dd].*)$/.exec(r.h); if (m && (m[2] || HOTELISH.test(m[3]) || HOUSES.test(m[3]))) twin.push(m[1]); });
    if (!twin.length) out.forEach(function (r) { var m = r.link || (r.links && r.links.length) || r.h.length > 160 ? null : /^((?:(?:the|le|la|el|l')\s?)?[A-Z\u00c0-\u00dd][^,]{2,60}?),?\s+(?:or|ou|o)\s+((?:(?:the|le|la|el|l')\s?)?[A-Z\u00c0-\u00dd][^,]{2,60})(?:,.*)?$/.exec(r.h); if (m) twin.push(m[1] + ', ' + m[2]); });
    if (!twin.length) out.forEach(function (r) {
      if (twin.length || r.link || (r.links && r.links.length) || r.h.length > 200) return;
      var cap = /^(?:(?:the|le|la|el|les|los|l['\u2019])\s?)?[A-Z\u00c0-\u00dd0-9]/, m = /^([^;+]{3,60}?)\s*(?:;|\s\+\s|\svs\.?\s|\s\/\s)\s*([^;+]{3,60}?)(?:\s*(?:;|\s\+\s|\svs\.?\s|\s\/\s|,).*)?$/.exec(r.h), P;
      if (m && cap.test(m[1]) && cap.test(m[2]) && !/^(?:spa|suites?|residences?|villas|casino|golf|resort|beach|lodge|restaurant|bar|apartments?|cottages?)\b/i.test(m[2])) { twin.push(m[1].trim() + ', ' + m[2].trim().replace(/\.$/, '')); return; }
      P = r.h.split(/,\s+/); var N3 = P.filter(function (p) { return cap.test(p) && !CITY.test(p) && !/^(?:[A-Z]{2}|USA?|UK|[A-Z][a-z]+ County)\.?$/.test(p) && !STATE1.test(p) && !/\d{3}/.test(p); });
      if (P.length > 2 && N3.length > 2 && N3[0] === P[0] && N3[1] === P[1] && !P.some(function (p) { return HOTELISH.test(p) || HOUSES.test(p) || p.split(' ').length > 4; })) { twin.push(N3[0] + ', ' + N3[1]); return; }
      if (P.length === 2 && N3.length === 2 && out.length > 1) { var at = text.indexOf(r.h), aft = at < 0 ? '' : text.slice(at + r.h.length, at + r.h.length + 12); if (/^,?\s+(?:or|and|ou|et|o|y|vs\.?|\+|\/)\s+\S/.test(aft)) twin.push(r.h); }
    });
    if (!twin.length && /h(?:o|\u00f4)tel(?:e)?s\W*:/i.test(text)) text.split('\n').forEach(function (l) { var q = l.length < 500 && labelled(l); if (q && q.ask && out.some(function (r) { return q.of.every(function (p) { return has(r.h, p); }); })) twin.push(q.ask); });
    PAIRED.forEach(function (p) { if (!twin.length && p.of.every(function (h) { return !out.some(function (r) { return has(r.h, h) && !p.of.every(function (g) { return has(r.h, g); }); }); }) && out.some(function (r) { return p.of.some(function (h) { return has(r.h, h); }); })) twin.push(p.ask); });
    return { rows: out, twin: twin };
  }
  function headNet(rows) {
    var f = rows[0]; if (rows.length < 3 || (L10N && L10N.lang !== 'en') || f.link || f.box || !f.i || !f.o || ((HOTELISH.test(f.h) || HOUSES.test(f.h)) && !/\bhotel (?:block|options|ideas|list|shortlist)\b/i.test(f.h)) || rows.slice(1).some(function (r) { return r.link || (!r.box && (r.i || r.o || r.odd)); })) return;
    if (!/\b(?:weekend|trip|getaway|vacation|holiday|honeymoon|visiting|staying|stay in|going|heading|travell?ing|christmas|thanksgiving|easter|new year\S*|birthday|anniversary|want to|need|booked|compared?|off-?site|retreat|reunion|conference|meeting|wedding|concert|game|festival|marathon|graduation|party|team|company|family|girls|(?:hotel|room) block)\b|\?\s*$/i.test(f.h) && !(/[A-Z]/.test(f.h) && /\s(?:or|this|that|is|are|we|our|my|for|not|please|turning|time|sent|with|from|to|about|maybe|leaving|arriving|coming|and I)(?=\s|[!.?]|$)/.test(f.h)) && !/^(?:meet|call|ask|tell|talk|see you|lunch|dinner)\s/i.test(f.h) && !(/\sin\s/i.test(f.h) && townsIn(f.h).length === 1) && !Object.prototype.hasOwnProperty.call(TOWN5, f.h.replace(/^(?:(?:the )?old town|town|downtown|central)\s+/i, '').toLowerCase())) return;
    rows.shift(); rows.forEach(function (r) { r.i = f.i; r.o = f.o; r.box = false; }); rows.left = (rows.left || []).concat(f.h);
  }
  var TOWN5 = {}, TOWN6 = {};
  "Aberdeen|Abu Dhabi|Acapulco|Adelaide|Agra|Ajaccio|Albany|Albufeira|Albuquerque|Alicante|Amalfi|Amsterdam|Anaheim|Anchorage|Andover|Ann Arbor|Antalya|Antwerp|Arcata|Arequipa|Arlington|Aruba|Asheville|Atlanta|Atlantic Beach|Atlantic City|Auburn Hills|Auckland|Bakersfield|Bali|Baltimore|Bangalore|Bangkok|Bar Harbor|Barbados|Barcelona|Bari|Barstow|Basel|Baton Rouge|Beaverton|Beijing|Beirut|Bel Air|Belcamp|Belfast|Belgrade|Berkeley|Berlin|Berwyn|Beverly Hills|Biarritz|Big Sky|Big Spring|Bilbao|Biloxi|Binghamton|Birmingham|Blacksburg|Bloomington|Boca Raton|Bogota|Bogot\u00e1|Boise|Bolingbrook|Bologna|Bordeaux|Boston|Bozeman|Bradenton|Branson|Bratislava|Breckenridge|Bridgeport|Brighton|Brisbane|Broomfield|Bruges|Brunswick|Brussels|Bucharest|Budapest|Buenos Aires|Burlington|Cabo San Lucas|Cairns|Cairo|Calgary|Cancun|Canc\u00fan|Cannes|Cannon Beach|Cape Cod|Cape May|Cape Town|Carlsbad|Cartagena|Casablanca|Centreville|Chamonix|Chapel Hill|Charles Town|Charlottesville|Chattanooga|Chengdu|Cherry Hill|Chiang Mai|Chicago|Cincinnati|Cinque Terre|Clackamas|Clearwater|Clearwater Beach|Cocoa Beach|Coeur d'Alene|Colorado Springs|Copenhagen|Corfu|Cornwall|Coronado|Corpus Christi|Cortez|Cotswolds|Cozumel|Cranford|Crested Butte|Crete|Curacao|Cusco|C\u00f3rdoba|Da Nang|Danbury|Daytona Beach|De Funiak Springs|Deadwood|Death Valley|Delray Beach|Denver|Des Moines|Destin|Detroit|Doha|Donostia|Door County|Dresden|Dubai|Dublin|Dubrovnik|Duluth|Durango|Dusseldorf|D\u00fcsseldorf|East St. Louis|Eatontown|Edinburgh|Edmonton|El Paso|Essaouira|Essington|Estes Park|Fairborn|Fairview Heights|Falmouth|Fargo|Faro|Fayetteville|Fez|Flagstaff|Flemington|Floral Park|Fort Collins|Fort Lauderdale|Fort Myers|Fort Walton Beach|Fort Worth|Foster City|Frankfurt|Fredericksburg|Freehold|Fresno|Fukuoka|Funchal|Galveston|Galway|Garden City|Gardiner|Gatlinburg|Gdansk|Gettysburg|Ghent|Glasgow|Glens Falls|Glenwood Springs|Gothenburg|Grand Canyon|Grand Lake|Grand Rapids|Grapevine|Great Neck|Greensboro|Greenville|Grenada|Groton|Guadalajara|Gualala|Gulf Breeze|Gulf Shores|Gunnison|Hakone|Half Moon Bay|Halifax|Hamburg|Hanoi|Harrisburg|Hartford|Havana|Healdsburg|Helsinki|Hilton Head|Hilton Head Island|Hiroshima|Ho Chi Minh City|Hoi An|Hong Kong|Honolulu|Hot Springs|Huntington Beach|Huntsville|Hyannis|Ibiza|Incline Village|Indianapolis|Innsbruck|Interlaken|Inverness|Istanbul|Ithaca|Jackson Hole|Jacksonville|Jaipur|Jakarta|Jamestown|Jekyll Island|Jersey City|Jerusalem|Johannesburg|Kalispell|Kansas City|Kathmandu|Kauai|Kayenta|Kennebunk|Ketchum|Key Largo|Key West|Kill Devil Hills|Killarney|Killington|Kittery|Knoxville|Krabi|Krakow|Krak\u00f3w|Kuala Lumpur|Kyoto|La Jolla|La Paz|Laconia|Laguna Beach|Lake Buena Vista|Lake Como|Lake Geneva|Lake George|Lake Placid|Lake Tahoe|Lanzarote|Las Vegas|Leavenworth|Leesville|Lemont|Lewes|Lille|Lincoln City|Lisbon|Little Rock|Liverpool|Ljubljana|London|Long Beach|Los Angeles|Louisville|Loveland|Lucerne|Luxembourg|Lynchburg|Lynnwood|Lyon|Macau|Mackinac Island|Madeira|Madrid|Majorca|Malaga|Malibu|Mallorca|Malvern|Mammoth Lakes|Manchester|Manila|Marbella|Marfa|Marrakech|Marrakesh|Marseille|Martha's Vineyard|Maui|Mazatlan|McKinleyville|Medellin|Medell\u00edn|Melbourne|Memphis|Mendoza|Menorca|Mexico City|Miami|Miami Beach|Middletown|Milan|Mill Valley|Milwaukee|Minneapolis|Missoula|Moab|Monaco|Montauk|Monte Carlo|Montevideo|Montpelier|Montreal|Montrose|Montr\u00e9al|Moorestown|Morehead City|Moscow|Mumbai|Munich|Muscat|Muskegon|Mykonos|Myrtle Beach|M\u00e1laga|M\u00e9rida|NYC|Nairobi|Nantucket|Nashville|Natchitoches|Naxos|New Bedford|New Delhi|New Haven|New London|New Orleans|New Providence|New Rochelle|New York|New York City|Newark|Newcastle|Newport Beach|Niagara Falls|Niagara-on-the-Lake|Norfolk|Northampton|Novato|Nyack|O'Fallon|Oakbrook Terrace|Oakhurst|Oakland|Oaxaca|Ocean City|Ocean Shores|Oklahoma City|Orlando|Osaka|Oslo|Oswego|Ottawa|Outer Banks|Overland Park|Palermo|Palm Beach|Palm Desert|Palm Springs|Palo Alto|Panama City|Panama City Beach|Paphos|Park City|Paros|Parsippany|Pasadena|Pasco|Pecos|Penang|Pensacola|Petoskey|Philadelphia|Phuket|Pigeon Forge|Pinedale|Pisa|Piscataway|Pittsburgh|Pittsfield|Plano|Playa del Carmen|Point Arena|Port Angeles|Port Townsend|Porto|Portsmouth|Positano|Poughkeepsie|Prague|Provo|Puerto Vallarta|Punta Cana|Punta Gorda|Quebec City|Queenstown|Quito|Qu\u00e9bec City|Radnor|Rapid City|Ravello|Redondo Beach|Reno|Reykjavik|Richland|Ridgecrest|Riga|Rio de Janeiro|Riverhead|Riyadh|Roanoke|Rockport|Romeoville|Ronkonkoma|Rosemary Beach|Rotterdam|Sacramento|Saigon|Saint Louis|Saint-Tropez|Salt Lake City|Salzburg|San Antonio|San Diego|San Francisco|San Jose|San Jos\u00e9|San Juan|San Luis Obispo|San Mateo|San Miguel de Allende|San Rafael|San Sebastian|San Sebasti\u00e1n|Sandusky|Santa Barbara|Santa Cruz|Santa Fe|Santa Monica|Santa Rosa|Santorini|Sao Paulo|Sapporo|Sarajevo|Sarasota|Saratoga Springs|Sausalito|Schenectady|Scottsdale|Seaside|Seattle|Sebring|Sedona|Seoul|Seville|Shanghai|Siem Reap|Silverthorne|Singapore|Sintra|Sioux Falls|Sonoma|Sorrento|South Bend|South Haven|South Lake Tahoe|South Padre Island|Southaven|Spearfish|Spokane|Springfield|St Augustine|St Louis|St Petersburg|St. Augustine|St. Louis|St. Michaels|St. Moritz|St. Paul|St. Pete Beach|St. Petersburg|Starkville|State College|Stateline|Steamboat Springs|Stockholm|Stockton|Stowe|Strasbourg|Sturgeon Bay|Stuttgart|Sunnyvale|Syracuse|S\u00e3o Paulo|Tacoma|Tahoe|Tahoe City|Taipei|Tallahassee|Tallinn|Tampa|Taormina|Tarrytown|Taunton|Tbilisi|Tel Aviv|Telluride|Tempe|Tenerife|The Hague|Thessaloniki|Tokyo|Toms River|Topeka|Toronto|Toulouse|Traverse City|Tromso|Troms\u00f8|Truckee|Tucson|Tulsa|Tulum|Tumwater|Tybee Island|Ubud|Utrecht|Valletta|Vancouver|Vero Beach|Victorville|Vilnius|Virginia Beach|Visalia|Waikiki|Wallops Island|Warsaw|Washington D.C|Washington DC|West Hollywood|West Lafayette|West Lebanon|West Palm Beach|West Point|West Sacramento|West Yellowstone|Whistler|White Plains|White River Junction|Whitefish|Williamsburg|Wilmington|Winston-Salem|Woburn|Worcester|Yellowstone|Yosemite|Zagreb|Zermatt|Zurich|Z\u00fcrich".split('|').forEach(function (x) { TOWN5[x.toLowerCase()] = x; });
  'Alexandria|Annapolis|Antigua|Antioch|Aspen|Athens|Augusta|Aurora|Austin|Bath|Belmont|Bend|Bergen|Bermuda|Boulder|Brentwood|Bristol|Brooklyn|Buffalo|Cambridge|Capri|Carmel|Charleston|Charlotte|Chester|Cleveland|Cologne|Columbia|Columbus|Como|Concord|Cordoba|Cork|Dallas|Dayton|Delhi|Durham|Eugene|Eureka|Florence|Frankfort|Geneva|Goa|Granada|Hamilton|Helena|Hershey|Holland|Houston|Jackson|Kingston|Lafayette|Lagos|Lahaina|Lancaster|Lebanon|Leeds|Lexington|Lima|Lincoln|Luxor|Madison|Malta|Manhattan|Marietta|Merida|Midland|Mobile|Monterey|Montgomery|Mystic|Napa|Naples|Nara|Nassau|Newport|Nice|Odessa|Olympia|Omaha|Ontario|Oxford|Palma|Paris|Perth|Petra|Phoenix|Plymouth|Portland|Princeton|Providence|Quincy|Raleigh|Reading|Rhodes|Richmond|Rochester|Rome|Salem|Sanford|Santiago|Savannah|Siena|Sofia|Somerset|Split|Sun Valley|Sydney|Taos|Tours|Trenton|Turin|Vail|Valencia|Venice|Verona|Victoria|Vienna|Washington|Wellington|Windsor|York'.split('|').forEach(function (x) { TOWN5[x.toLowerCase()] = x; TOWN6[x.toLowerCase()] = 1; });
  var STATE5 = /^,?\s+(A[KLRZ]|C[AOT]|D[CE]|FL|GA|HI|I[ADLN]|K[SY]|LA|M[ADEINOST]|N[CDEHJMVY]|O[HKR]|PA|RI|S[CD]|T[NX]|UT|V[AT]|W[AIVY])(?![A-Za-z])|^,?\s+(Maine|Oregon|Ohio|Texas|Georgia|Florida|Virginia|Vermont|Colorado|California|Tennessee|Missouri|Illinois|Indiana|Kentucky|Louisiana|Massachusetts|Michigan|Minnesota|Mississippi|Montana|Nevada|New Jersey|New Mexico|North Carolina|South Carolina|Pennsylvania|Utah|Washington|Wisconsin|Wyoming|Arizona|Alabama|Idaho|Kansas)(?![A-Za-z])/;
  var AWAY5 = /(?:\bfrom|\blike|\bthan|\bnot|\bsimilar to|\bcompared to|\bclose to|\bnext to|\bnear|\boutside|\bvia|\bthrough|\bafter|\bbefore|\bleav(?:e|ing)|\bdepart(?:ing)?)\s+(?:downtown |central |the )?$/i;
  var CTX5 = /(?:\b(?:in|to|for|visit(?:ing)?|doing|around|our|my|the|this|at)\s+(?:downtown |central |old town )?|\b(?:city|town|where|destination|location|place|area)\s*:\s*|(?:^|\n)[^\S\n]*(?:[-*#\u2022>]\s*)*)$/i;
  var TRAVEL5 = /\b(?:hotels?|rooms?|stay(?:ing|s)?|trip|weekend|nights?|vacation|holiday|getaway|honeymoon|conference|wedding|places|going|travell?ing|heading|visiting)\b[^.:;!?\n]{0,30}\b(?:in|to)\s+(?:downtown |central )?$|\bvisiting\s+$/i, LABEL5 = /(?:^|\n)[^\S\n]*(?:[-*#\u2022>]\s*)*(?:city|town|destination)\s*:\s*$/i;
  var NOTOWN = /^(?:phase|part|stage|round|leg|stop|head ?count|occupancy|attendees|guests?|people|adults|party|group|travell?ers?|nights?|days?|dates?|check|arriv|depart|stay|rooms?|suites?|budget|total|from|until|till|options?|week|month|person|team|mom|dad|grand\w*|europe|america|asia|africa|out|in|pier|beach|airport|downtown|station|cent(?:er|re)|central|old town|universit|stadium|convention|campus|museum|north|south|east|west|eastern|pacific|terminal|building|tower|floor|hall|section|row|gate|usd|eur|euros?|dollars?|english|spanish|french|german|italian|economy|business|first|advance|general|particular|case|between|cash|points|love|time|town|place|bed|bath|king|queen|double|twin|me|you|us|him|her|them|it|do|be|see|book|work|school|church|disney|universal|sundance|coachella|comic|mr|mrs|ms|dr|uncle|aunt|christmas|easter)/i;
  function townsIn(text) {
    var W = [], m, re = /[A-Za-z\u00c0-\u024f][A-Za-z\u00c0-\u024f'\u2019.-]*/g, sure = {}, weak = {};
    while ((m = re.exec(text))) W.push([m.index, m[0]]);
    for (var i = 0; i < W.length; i++) {
      var hit = '', n = 0, at = W[i][0], big = /^[A-Z\u00c0-\u00dd]/.test(W[i][1]);
      for (var k = Math.min(4, W.length - i); k > 0 && !hit; k--) {
        var end = W[i + k - 1][0] + W[i + k - 1][1].length, raw = text.slice(at, end); if (raw.length > 40 || /[^\S ]| {2}|[,;:()]/.test(raw)) continue;
        var key = raw.replace(/\u2019/g, "'").replace(/[.'-]+$/, '').toLowerCase(); if (Object.prototype.hasOwnProperty.call(TOWN5, key)) { hit = key; n = k; }
      }
      if (!hit && !big) continue;
      var pre = text.slice(Math.max(0, at - 90), at), s;
      if (hit) {
        var stop = at + text.slice(at).toLowerCase().replace(/\u2019/g, "'").indexOf(hit) + hit.length, post = text.slice(stop, stop + 30); s = STATE5.exec(post); i += n - 1;
        if (/^['\u2019]s?\b|^-[A-Za-z]/.test(post) || /^ (?:time|times|airport|style|office|team|based|friends|people|[A-Z][a-z]+s (?:game|match|vs))\b/.test(post) || AWAY5.test(pre) || (/\bthe\s+$/i.test(pre) && !/^the /.test(hit) && !/^\s+(?:area|region|trip|weekend|stay|visit|wedding|meeting|conference|marathon|hotels?)\b/i.test(post)) || (!big && (TOWN6[hit] || !CTX5.test(pre))) || (TOWN6[hit] && !s && !CTX5.test(pre)) || (TOWN6[hit] && /^ (?:is|was|has|will|wants|likes|says|turns|and I)\b/.test(post))) continue;   // "Florence is turning 40"
        sure[hit] = TOWN5[hit] + (s ? ', ' + (s[1] || s[2]) : sure[hit] && /, /.test(sure[hit]) ? sure[hit].slice(TOWN5[hit].length) : '');
        continue;
      }
      if (AWAY5.test(pre)) continue;
      var w = (/^[A-Z\u00c0-\u00dd][a-z\u00df-\u00ff']+(?:[ -](?:(?:de|del|da|do|la|le|of|on|sur) )?(?:d')?[A-Z\u00c0-\u00dd][a-z\u00df-\u00ff']+){0,2}/.exec(text.slice(at, at + 60)) || [''])[0].replace(new RegExp('[\\s-]+(?:' + MONX + ')\\b.*$', 'i'), '');
      if (w.length < 3 || /'s?$|'s\s/.test(w)) continue;
      s = STATE5.exec(text.slice(at + w.length, at + w.length + 30));
      if (!(s && s[1] && (CTX5.test(pre) || /[(,]\s*$/.test(pre))) && !LABEL5.test(pre) && !(TRAVEL5.test(pre) && (s || new RegExp('^(?:\\s*(?:[,.;:!?()\\n\\u2013\\u2022-]|$)|\\s+(?:for|from|on|in|and|with|this|next|around|\\d|' + MONX + ')\\b)', 'i').test(text.slice(at + w.length, at + w.length + 30))))) continue;
      if (NOTOWN.test(w) || !placeOf(w) || TIMEOF.test(w) || EVENT.test(w) || new RegExp('^(?:' + MONX + '|mon|tue|wed|thu|fri|sat|sun)(?![a-z]{4})', 'i').test(w)) continue;
      weak[w.toLowerCase()] = w + (s ? ', ' + (s[1] || s[2]) : '');
    }
    var S = Object.keys(sure); return S.length ? S.map(function (x) { return sure[x]; }) : Object.keys(weak).map(function (x) { return weak[x]; });
  }
  function townNet(rows, text) {
    if (!rows.length || (L10N && L10N.lang !== 'en') || rows.some(function (r) { return r.link || r.i !== rows[0].i || r.o !== rows[0].o || /\(|\sin\s+[A-Z]/.test(r.h); })) return;
    var two = function (h) { var P = h.split(', '); return P.length > 1 && P.slice(1).every(function (x) { return (/^The\s+[A-Z]/.test(x) || HOTELISH.test(x) || HOUSES.test(x)) && isName(x, true); }) ? P : null; };
    if (rows.some(function (r) { return /,/.test(r.h) && !two(r.h); })) return;
    var rest = text.replace(/\*\*|__/g, ''), one;
    rows.forEach(function (r) { (two(r.h) || [r.h]).forEach(function (h) { rest = rest.replace(new RegExp(h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), ' \u2022 '); }); });   // "the Valencia" is the hotel, not the town
    one = townsIn(rest); if (one.length !== 1) return;
    for (var k = rows.length - 1; k >= 0; k--) { var P = two(rows[k].h); if (P) rows.splice.apply(rows, [k, 1].concat(P.map(function (h) { var r = {}; for (var x in rows[k]) r[x] = rows[k][x]; r.h = h; return r; }))); }
    rows.forEach(function (r) { if (!has(r.h, one[0].split(', ')[0])) r.h += ', ' + one[0]; });
  }
  function unsigned(x) {
    var y = x.replace(/(\n[^\S\n]*(?:many thanks|thanks(?: so much| again| a lot)?|thank you(?: so much)?|thx|cheers|all the best|best(?: wishes| regards)?|kind regards|warm regards|regards|sincerely|love|xo+|talk soon|yours)[\s,.!\u2013\u2014-]*)[A-Z][a-z]+(?:[^\S\n]+[A-Z][a-z]*\.?)?[\s.!]*$/i, '$1');
    if (y === x) { var m = /\n[^\S\n]*[-\u2013\u2014~][^\S\n]*([A-Z][a-z]+)[\s.]*$/.exec(x); if (m && TOWN6[m[1].toLowerCase()] && !/^[^\S\n]*[-\u2013\u2014*\u2022][^\S\n]/m.test(x.slice(0, m.index))) y = x.slice(0, m.index); }
    return y;
  }
  function readList(text, i, o, chosen) {
    var long1 = String(text || ''), wide = (text = thin(text)) !== long1;
    var raw1 = String(text || ''), bare1 = ungreeted(unsigned(raw1)), UNGREETED = bare1 !== raw1;
    stripped = true; text = told(semis(bare1))
      .replace(/^(\W*)for\s+(\d+\s+(?:adults?|people|persons|guests|travell?ers?))(?:(?:\s*,|\s+and|\s*[+&])\s+(\d+\s+(?:child(?:ren)?|kids?)))?\s*,\s*(?=[^\n]*\d[^\n]*:\s*$)/gim, function (m, a, n, k) { return a + n + (k ? ', ' + k : '') + ', '; })
      .replace(/^(\W*)for\s+(?:a|our)\s+(?:party|group)\s+of\s+(\d+)(?=\s+in\s[^\n]*\d[^\n]*:\s*$)/gim, '$1$2 people')   // "For 2 adults, Aug 14 to 21, 2027 in Biarritz:" cost the town
    if (/<\/(?:a|li|td|p|div|span)>/i.test(text)) text = text.replace(/<a\b[^>]*?\bhref="([^"]*)"[^>]*>/gi, ' $1 ').replace(/<(?:br|\/li|\/p|\/tr|\/div)\b[^>]*>/gi, '\n').replace(/<\/?[a-z][^<>\n]*>/gi, ' ');   // a piece of a web page
    var sent1 = [], C = cutLinks(text), x = bothOrders(function () {
      var same = sameNights0(C ? C.t : text), y;
      if (!C) { sent1 = blocks(asSent(same.text)); y = assemble(sent1, i || '', o || '', !!chosen); y.same = same.odd; y.s1 = sent1; return y; }
      var S1 = asSent(same.text), B = assemble(S1.map(function (s) { return LK.test(s) ? restOf(s) : s; }), '', '', false), P = place(S1, C.L, B), y = assemble(P.lines, '', '', false); P.bits = C.bits; y.P = P; y.same = same.odd; y.s1 = sent1 = S1.map(function (s) { return LK.test(s) ? restOf(s) : s; }); return y;
    });
    sent1 = x.s1;   // the lines as the order that won reads them: 12/3 is March 12 in the other one
    if (C) {
      settleLinks(x, x.P, C.L);
      if (chosen || !x.any) x.rows.forEach(function (r) { if (!r.i && !r.o && !r.odd) { r.i = i || ''; r.o = o || ''; r.box = true; } });
    }
    x.rows.forEach(function (r) { if ((!r.i || r.box) && x.same.some(function (h) { return has(r.h, h); })) { r.i = r.o = ''; r.box = false; r.odd = true; } });   // "same dates" under dates we could not read
    if (!C) x.rows.forEach(function (r) { if (!r.link && r.i && r.o && (r.box || x.rows.some(function (s) { return s !== r && s.i === r.i && s.o === r.o; })) && INNAME.test(r.h)) { r.i = r.o = ''; r.box = false; r.odd = true; } });
    if (!chosen && !C && x.rows.length && x.rows.every(function (r) { return r.box || (!r.link && !r.i && !r.o && /(?:^|[\s,;:(])\d{1,2}\.\d{1,2}\.?\s*[-\u2013]\s*\d{1,2}\.\d{1,2}(?![\d.])/.test(text)); }) && new RegExp('(?:^|[\\s,;:(])(?:0?[1-9]|[12]\\d|3[01])[\\/](?:0?[1-9]|[12]\\d|3[01])(?![\\d\\/]|\\s*(?:stars?|\\())|(?:^|[\\s,;:(])\\d{1,2}\\.\\d{1,2}\\.?\\s*[-\\u2013]\\s*\\d{1,2}\\.\\d{1,2}(?![\\d.])|(?:^|[\\s,;:(])(?:mid|early|late|end of|beginning of|sometime in|mi|d\u00e9but|fin|finales de|principios de|mediados de)[\\s-]+(?:' + MONW + ')(?![a-z])', 'i').test(text.replace(/\b24\/7\b|\b\d\/(?:5|10)\b/g, ' '))) x.rows.forEach(function (r) { r.i = r.o = ''; r.box = false; r.odd = true; });
    if (!x.any && !chosen) text.replace(/\]\((https?:\/\/[^()\s]+)\)/g, function (a, u) {
      var l = readLink(u), r = l.hotel && l.in >= ymd(today) && x.rows.filter(function (r) { return !r.by && oneHotel(r.h, l.hotel); })[0]; if (r) { r.i = l.in; r.o = l.out; r.by = 'link'; }
    });
    var said = function (h) { return h.split(/\s+/).length > 6 && /^(we|we.re|we.ve|i|i.m|i.ve|can|could|would|should|please|which|what|where|is|are|do|does|hi|hey|hello|looking|comparing|deciding)\s|\b(we.re|we are|i.m|i am|deciding|looking (for|at)|would you|could you|can you|should (i|we))\b/i.test(h); };
    var said0 = said, OVER1 = /(?:^|\s)(?:les|los|nos|mes|ces|estos|nuestros|mis|\d+|deux|trois|quatre|cinq|dos|tres|cuatro|cinco)\s+(?:\S+\s+)?(?:h[o\u00f4]tels|hoteles)\s+(?:de |d['\u2019]|du |del |des |\u00e0 |a |en |pour |para )/i;
    said = function (h) { return said0(h) || /^(?:for|with|and|or|at|in|to|from|pour|para|avec|con)\s*(?:,|$)/i.test(h) || (x.rows.length > 1 && !HOTELISH.test(h.replace(/\bhotels\b/, '')) && !HOUSES.test(h) && (/^(?:We|I|My|Our|It|It's|There|There's|They|You|This|These)(?:\s[a-z0-9']+){2,}$/.test(h) || (/^[1-9]\d?\s[a-z]/.test(h) && (/^\d+[\s-]stars?\s[a-z\s]+$/.test(h) || UNIT1.test(h.replace(/^\d+\s/, '')) || /^\d+(?:\s[a-z']+){2,}$/.test(h))))) || (/^(?!The\s)[A-Z][a-z']*(?:\s[a-z']+)+$/.test(h) && h.split(' ').every(function (w) { w = w.replace(/'/g, ''); return ASKW.test(w) || MORE1.test(w) || MORE2.test(w); }) && !HOTELISH.test(h) && !HOUSES.test(h)) || (x.rows.length > 1 && /\b(?:area|region|neighbou?rhood)\b/i.test(h) && !HOTELISH.test(h) && !HOUSES.test(h)) || (HOTELISH === HOTEL1 && x.rows.length > 1 && OVER1.test(h)); };
    var S2 = partRows(x.rows.filter(function (r) { return !said(r.h); }), text), rows = S2.rows; rows.twin = S2.twin.map(function (h) { return own(h, true); });
    rows.left = (x.left || []).concat(x.rows.filter(function (r) { return said(r.h); }).map(function (r) { return r.h; })); rows.answer = !!x.answer;
    SAIDTEXT = C ? [] : text.split('\n'); rows.lost = lostOf(sent1, rows, C ? x.P.left : []); rows.astray = C || chosen ? [] : astray(rows, sent1); rows.one = oneNight(rows); rows.clash = C ? null : clash(rows, sent1); stripped = false;
    if (C) { rows.links = x.links; rows.plain = C.t.replace(/[\ue000-\ue0ff]/g, ' '); }
    else if (TOLD.length || UNGREETED || wide) rows.plain = text;
    rows.days = !C && (text.split('\n').some(function (l) { return l.length < 2000 && readOne(l).found.length > 0; }) || (HOTELISH === HOTEL1 && DAYSAID.test(asWritten)));   // the text says days somewhere: a hotel that did not get them is named
    rows.forEach(function (r) { r.h = own(r.h, true).replace(/(\S)\s+for\s+(?:a|one|two|three|four|five|six|seven|eight|nine|ten|\d{1,2})\s+nights?$/i, '$1'); if (HOTELISH === HOTEL1) r.h = r.h.replace(/, (?:para|pour) (?:el|la|los|las|le|les|l['\u2019]|un|une?a?|notre|nuestr[oa])\s?[^,]*(?=,|$)/i, ''); });   // "Para la Feria" is no town
    rows.left = rows.left.map(quoted).filter(function (x) { return x && !foreign(x) && !(/^\W*(?:(?:guests|adults): \d+|\d+ adults?)\W*$/i.test(x) && asWritten.toLowerCase().indexOf(x.trim().toLowerCase()) < 0) && !/^(?:for|with|and|or|at|in|to|from|pour|para|avec|con)\s*(?:,|$)/i.test(x) && !((/20\d\d-\d\d-\d\d/.exec(x) || [''])[0] && asWritten.indexOf(/20\d\d-\d\d-\d\d/.exec(x)[0]) < 0); }); rows.lost = rows.lost.map(quoted).filter(Boolean);
    for (var z = rows.length - 1; z >= 0; z--) if (/^\d+\s+(?:people|persons?|adults?|guests?|travell?ers?|rooms?|child(?:ren)?|kids?)$/i.test(rows[z].h)) rows.splice(z, 1);   // "..., Hotel C for Oct 8-10? 4 people, 2 rooms"
    if (TOLD.length) for (var k = rows.length - 1; k >= 0; k--) if (!rows[k].link && foreign(rows[k].h)) {
      var name1 = rows[k].h.split(', ').filter(function (y) { return !foreign(y); }).join(', ');
      if (WORDS.test(name1) && !foreign(rows[k].h.split(', ')[0])) rows[k].h = name1; else rows.splice(k, 1);
    }
    if (!C && !tongueOf(raw1).length) { headNet(rows); townNet(rows, bare1); }
    return rows;
  }

  // ---- the list ----
  try { if (/[?&]utm_source=fleet-check\b/.test(location.search)) sessionStorage.setItem('ub_ours', '1'); if (sessionStorage.getItem('ub_ours') === '1') isAuto = true; } catch (x) { /* storage blocked: a visitor like any other */ }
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
      direct: direct, own: direct ? (same.length > 2 ? T('{site}, {site_b} and {n} more list the same price.', { site: same[0], site_b: same[1], n: same.length - 2 }) : same.length === 2 ? T('{site} and {site_b} list the same price.', { site: same[0], site_b: same[1] }) : same.length ? T('{site} lists the same price.', { site: same[0] }) : '') : ownSite(a, low.source, low.allIn, a.currency || S.cur), ownAt: a.own && a.engine !== 'makcorps' ? a.own.source : '', ownP: a.own && a.engine !== 'makcorps' ? a.own.allIn : null,
      legit: tn.page || '', legitName: tn.name || '', backup: a.engine === 'makcorps', name: a.engine === 'makcorps' ? String(a.mcName || '') : '', pos: String(a.pointOfSale || a.searchedMarket || '').toUpperCase() };
  }
  function go(link, source) {
    if (!link) return '';
    var u = link.indexOf(API + '/go?') === 0 ? link : API + '/go?u=' + encodeURIComponent(link) + '&s=' + encodeURIComponent(source || '');
    return u + '&ch=web&src=list' + (S.card ? '&via=ext' : '') + '&arm=x190';
  }
  async function ask(p) {
    var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 75000), a = null;
    try { var r = await fetch(API + '/compare?' + p.toString(), ctl ? { signal: ctl.signal } : {}); try { a = await r.json(); } catch (x) { a = null; } return { status: r.status, a: a }; } finally { clearTimeout(t); }
  }
  var priced = function (a) { return !!(a && !a.error && !a.none && a.consensus != null); };
  async function check(r) {
    var key = keyOf(r), was = S.seen[key];
    r.s = 'run'; r.msg = ''; r.none = null; r.sugg = []; r.edit = false; draw(r);
    try {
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
  var said1 = function (id) { return $(id).getAttribute('data-list'); };
  var words = { text: T(said1('tl-textword')), pin: T(said1('tl-pinword')), hint: T(said1('tl-text')) }, first = { text: $('tl-textword').textContent, pin: $('tl-pinword').textContent, hint: T($('tl-text').placeholder) };
  if (L10N) { $('tl-byhand').setAttribute('aria-label', T($('tl-byhand').getAttribute('aria-label'))); document.querySelector('.tl-code').textContent = words.hint; }   // the example list further down is the same one
  function greet() {
    var R = S.rows.filter(ready), n = R.length, on = met && S.guest && n > 0 && !running;
    $('tl-intro').hidden = met; $('tl-guest').hidden = !on; $('tl-team').hidden = $('tl-boxteam').hidden = !S.team;
    $('tl-textword').textContent = S.team ? T('Hotel and town, one on each line') : (fresh ? first : words).text; $('tl-pinword').textContent = S.team ? T('Check-in') : (fresh ? first : words).pin;
    $('tl-text').placeholder = S.team ? 'Aloft Savannah Airport, Pooler\nDrury Plaza Hotel, Pooler' : (fresh ? first : words).hint;
    var v = on && { n: n, from: esc(onDate(R[0].i)), to: esc(onDate(R[0].o)) };
    if (on) $('tl-guestsaid').innerHTML = n === 1 ? T('<strong>One hotel is in this list for {from} to {to}.</strong> One press shows the lowest price listed today for it, and which booking site has it. Free, no account.', v)
      : sameNights(R) ? T('<strong>{n} hotels are in this list, all for {from} to {to}.</strong> One press shows the lowest price listed today for each, and which booking site has it. Free, no account.', v)
      : T('<strong>{n} hotels are in this list.</strong> One press shows the lowest price listed today for each, and which booking site has it. Free, no account.', v);
  }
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
    if (f !== 'h' && (e.target.validity.badInput || (e.target.value && e.target.value < '2000'))) return;
    var n = r.i && r.o ? nightsOf(r.i, r.o) : 0, priced1 = r.s === 'ok';
    r[f] = e.target.value; r.s = ''; r.msg = ''; r.a = null; r.was = null; S.guest = false; gone = ''; overList();
    if (f === 'o') r.out = true;   // a check-out the visitor chose stays, unless the check-in passes it
    if (f === 'i' && r.i) { var out = $('tl-' + r.id + '-o'); if (!r.o || r.o <= r.i || (n > 0 && !r.out)) { r.o = addDays(r.i, (!r.out && n > 0 && n) || (r.len > 0 && r.len) || 2); out.value = r.o; } out.min = addDays(r.i, 1); }
    save(); sums(); side(); goWords();
    if (priced1) S.rows.forEach(function (x) { if (x !== r && x.s === 'ok') draw(x); });   // "lowest of the 3 for these dates" may be another now
  });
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
  var MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function nights(i, o) {
    if (L10N) return nightsIn(i, o);
    var a = i.split('-').map(Number), b = o.split('-').map(Number), d = function (x) { return MON3[x[1] - 1] + ' ' + x[2]; };
    return d(a) + (a[0] !== b[0] ? ', ' + a[0] : '') + (a[0] === b[0] && a[1] === b[1] ? '-' + b[2] : ' - ' + d(b)) + ', ' + b[0];
  }
  function nightsIn(i, o) {
    var part = function (s) { var d = parseYmd(s); return { d: L10N.date(d, { day: 'numeric', month: 'long' }).split(/\s/)[0], m: L10N.date(d, { month: 'long' }), y: s.slice(0, 4) }; }, a = part(i), b = part(o), v = { from: a.d, month: a.m, year: a.y, to: b.d, month_b: b.m, year_b: b.y };
    return i.slice(0, 7) === o.slice(0, 7) ? T('{month} {from}-{to}, {year}', v) : a.y === b.y ? T('{month} {from} - {month_b} {to}, {year}', v) : T('{month} {from}, {year} - {month_b} {to}, {year_b}', v);
  }
  var NOHOTEL = T('We found no hotel in that text. One hotel on each line, please.');
  function linkText(L, part) { var x = L.links ? linkSaid(L, { adults: S.adults, day: function (d) { return L10N ? L10N.date(parseYmd(d), { day: 'numeric', month: 'long', year: 'numeric' }) : MON3[+d.slice(5, 7) - 1] + ' ' + +d.slice(8) + ', ' + d.slice(0, 4); } }, part) : ''; return x && ' ' + x; }
  function goneText(L) { return L.gone !== undefined ? L.gone : [leftSaid(L), linkText(L, 'gone').trim()].filter(Boolean).join(' '); }
  function partyOf(L) { var n = (L.who || people(L.plain || '')).adults; if (!n && L.links && !ownAdults) n = linkAdults(L); return n > 6 ? 0 : n; }
  function alsoSaid(L) { var w = L.who ? whoSaid(L.who, S.adults) : '', x = w && L.links ? linkText(L) : ''; return [tookSaid(L.took), x.indexOf(w.slice(0, -1)) >= 0 ? '' : w].filter(Boolean).join(' '); }
  function noHotels(L) { return linkText(L).trim() || NOHOTEL; }
  function pairShown(on) { $('tl-pin').parentNode.parentNode.hidden = !on; }
  function allDated(v) { return v.split('\n').every(function (x) { var r1 = x.trim() && readLine(x); return !r1 || (r1.i && r1.o); }); }
  function setParty(n) { S.adults = n; $('tl-adults').value = String(n); }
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
    putBox(L, all);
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
  function putBox(read1, runs) {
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
    tell(!over.length ? '' : over.length === 1 ? T('A list holds {max} hotels. This one did not fit.', { max: MAX }) : T('A list holds {max} hotels. These {n} did not fit.', { max: MAX, n: over.length }));
    $('tl-text').value = over.join('\n'); $('tl-box').hidden = !over.length; $('tl-paste').setAttribute('aria-expanded', String(!!over.length));
    var short = function (x) { x = x.replace(/\*\*|__|`/g, '').replace(/^[\s#>*-]+|[\s.:!,;]+$/g, ''); x = esc(x.length > 42 ? x.slice(0, 40).trim() + '\u2026' : x); return L10N ? L10N.quote(x) : '\u201c' + x + '\u201d'; };
    note = put ? [put === 1 ? T('1 hotel added') : T('{n} hotels added', { n: put }), !all4 ? '' : n === 1 ? T('for 1 adult') : T('for {n} adults', { n: n })].filter(Boolean).join(', ') + '. ' + (S.team ? T('Look over the names and dates, then send the list to the families.') : T('Look over the names and dates, then press the button.')) : T('These hotels are already in your list.');
    var left = (L.left || []).filter(function (x) { return !(L.lost || []).some(function (h) { return has(x, h); }); });   // those stand by name over the list
    if (L.answer && left.length > 3) note += ' ' + T('The rest of the text is left out.');
    else if (left.length) note += ' ' + (left.length > 3 ? T('Left out as no hotel: {lines} and {n} more lines.', { lines: left.slice(0, 3).map(short).join(', '), n: left.length - 3 }) : T('Left out as no hotel: {lines}.', { lines: left.map(short).join(', ') }));
    gone = goneText(L); note += (alsoSaid(L) && ' ' + esc(alsoSaid(L))) + esc(linkText(L, 'rest'));
    save(); drawAll(); say(put === 1 ? T('1 hotel added.') : T('{n} hotels added.', { n: put }));
    var bad = S.rows.filter(function (r) { return r.edit; })[0]; if (bad) focusRow(bad); else $('tl-go').focus({ preventScroll: !!runs && !over.length });   // the check follows at once: the button now stands below the new hotels, and Safari would scroll to it, past the answer (a visitor on an iPhone, 2027-01-02)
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
  if (given.length || q.get('team') === '1') S.team = q.get('team') === '1';
  if (sent.length > MAX) note = T('This link has {n} hotels and a list holds {max}, so the last {over} are not here.', { n: sent.length, max: MAX, over: sent.length - MAX });
  if (given.length) {
    if (ext || q.get('via') === 'ext') S.card = true;
    byMail = q.get('src') === 'mail';
    var mine = S.rows.map(same), theirs = given.map(function (r) { return same(r); });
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
  if (location.hash === '#paste' && fresh) $('tl-text').focus();
  if (location.hash === '#paste' && $('tl-box').hidden) { $('tl-paste').click(); $('tl-box').scrollIntoView({ block: 'center', behavior: 'instant' }); }
  window.UBTripList = { readLine: readLine, readList: readList };
});
