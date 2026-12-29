// trip-list.js: the list on /compare-several-hotels-at-once. WRITTEN BY scripts/trip_list_page.py from landing/public/hotel-price-checker.html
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
    var LANDS = /-(?:united-states-of-america|united-states|usa|united-kingdom|england|scotland|wales|ireland|france|germany|spain|italy|portugal|greece|netherlands|belgium|austria|switzerland|croatia|turkey|turkiye|czech-republic|czechia|hungary|poland|denmark|sweden|norway|finland|iceland|canada|mexico|dominican-republic|puerto-rico|jamaica|bahamas|aruba|costa-rica|brazil|argentina|chile|peru|colombia|japan|south-korea|china|taiwan|hong-kong-sar|hong-kong|macau|thailand|vietnam|indonesia|malaysia|singapore|philippines|india|sri-lanka|maldives|united-arab-emirates|qatar|israel|egypt|morocco|south-africa|kenya|australia|new-zealand|fiji)$/;
    var LOWER = /^(?:a|an|and|at|by|e|de|del|della|der|des|di|du|do|da|dos|das|el|en|et|for|in|la|las|le|les|los|of|on|the|to|und|y)$/, UPPER = /^(?:jw|mgm|ihg|nh|nyc|ny|la|dc|usa|uk|rsa|ac|w|ii|iii|iv|vi|vii|citizenm|yotel|sls|nyx|h10|cbd|nw|ne|sw|se)$/;
    var FULL = { citizenm: 'citizenM', yotel: 'YOTEL' };
    function nameFrom(slug) {
      var x = slug;
      try { x = decodeURIComponent(slug); } catch (e) { /* a broken escape: as it stands */ }
      var W = x.replace(/[-_+\s]+/g, ' ').replace(/[<>"{}|\\^`]/g, '').trim().split(' ');
      return W.map(function (w, n) {
        if (/[A-Z\u00c0-\u00de]/.test(w)) return w;   // the site wrote it with capitals: as it is
        if (FULL[w]) return FULL[w];
        if (n && LOWER.test(w)) return w;
        return UPPER.test(w) && !(LOWER.test(w) && !n) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1);
      }).join(' ').replace(/\b(las) (?=vegas)|\b(los) (?=angeles|cabos)|\b(la) (?=jolla|quinta|jolla|paz|spezia|rochelle)|\b(el) (?=paso)|\b(des) (?=moines)|\b(san|santa|new|saint|st) (?=\S)/gi, function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).replace(/ (\S+) S (?=\S)/g, ' $1\u2019s ').replace(/^(\S+) S (?=\S)/, '$1\u2019s ').slice(0, 110);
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
        else if (q.q && !/^https?:/.test(q.q) && /\/(?:travel|search|maps)/.test(path)) { slug = q.q; if (!/hotel|inn|resort|suites|lodge|marriott|hilton|hyatt|hostel|ryokan|palace/i.test(slug) || /\bhotels\b/i.test(slug)) { slug = ''; r.why = 'list'; } }
      } else if (/^(?:airbnb|vrbo|homeaway|fewo-direkt|abritel)$/.test(base)) r.why = 'home';
      if (!slug && !r.why) slug = get('hotelname', 'propertyname', 'hname');
      if (slug) r.hotel = nameFrom(slug.replace(/\.html?$/i, ''));
      if (r.hotel && !/[A-Za-z\u00c0-\uffff]{2}/.test(r.hotel)) r.hotel = '';
      if (r.hotel && town && plainly(r.hotel).indexOf(plainly(town)) < 0) r.hotel = (r.hotel + ', ' + town).slice(0, 120);
      if (!r.hotel) {
        // The words a phone's share button puts around a link that names nothing: "Check out Hotel Boss on Booking.com!"
        var around = t.replace(m0(t), ' ').replace(/\s+/g, ' ').trim(), w = /(?:check out|found|look at|see|stay at|book)\s+(?:this (?:hotel|place|property)[:,]?\s+)?(.{3,90}?)\s+(?:on|at|with|via|through)\s+(?:booking|expedia|hotels\.com|agoda|trip\.com|priceline|kayak|trivago|hopper)/i.exec(around);
        if (w && /^(?:[\u201c"'(]?[A-Z0-9\u00c0-\u00de\u0370-\uffff]|citizenM|the [A-Z])/.test(w[1]) && !/\b(?:found|saw|booked|sent|shared|liked|likes|wants?|has|is|was|more|it|this|that)$/.test(w[1]) && !/^(?:this|a|an|the|my)\b(?!\s+[A-Z])/.test(w[1]) && !/^(?:[Ii]|[Ww]e|[Yy]ou|[Tt]hey|[Ss]?[Hh]e|[Ii]t|[Ww]hat|[Ww]hich|[Ww]here|[Ww]ho|[Hh]ow)(?:['\u2019]\w+)?(?:\s+[a-z]|$)/.test(w[1])) { r.hotel = w[1].replace(/^[\u201c"']|[\u201d"']$/g, '').trim(); r.why = ''; }
      } else r.why = '';
      if (!r.hotel && !r.why) r.why = !get('hotelid', 'hotelids', 'propertyid', 'selected') && (/search|results|\/hotels?\/?$|city|region|destination/i.test(path) || /^\/(?:hotels|hoteles)\/[^\/]+-[cp]\d+\//i.test(path)) ? 'list' : 'noname';
      // A share button's link names nothing, but the words around it may: "Hyatt Place Nashville Downtown https://...". The visitor sees the name before pressing.
      if (!r.hotel && /^(?:short|noname)$/.test(r.why)) {
        var c = t.replace(m0(t), ' ').replace(/\s+/g, ' ').trim().replace(/^[^:]*\b(?:found|booked|check|look|see|saw|shar\w+|like|this|here|hotel)\b[^:]*:\s*/i, '')
          .replace(/[\s,(|\u2013-]*(?:\b(?:on|at|via|from)\s+)?(?:booking\.com|expedia(?:\.com)?|hotels\.com|agoda(?:\.com)?|trip\.com|priceline(?:\.com)?|kayak(?:\.com)?|trivago|hopper)\)?[!.:]?\s*$/i, '').replace(/^[\s"'\u201c\u2018]+|[\s"'\u201d\u2019:,.!|\u2013-]+$/g, '');
        if (/^[A-Z0-9\u00c0-\u00de]/.test(c) && /[A-Za-z\u00c0-\uffff]{3}/.test(c) && c.length < 90 && c.split(' ').length > 1 && c.split(' ').length < 11 && !/[?!:;]|https?/.test(c)
          && !/\b(?:at|on|is|was|for|with|and|or|to|of|from|found|saw|booked)$/.test(c) && !/^(?:also|then|or|and|maybe|another|compare|try|versus|vs|this|that|these|check|look|see|i|i.m|we|we.re|you|hi|hey|hello|my|our|your|what|which|who|how|is|are|can|could|do|does|book|booked|found|here|it|it.s|please|share|shared|sent|open|click|tap|the (?:link|hotel|property|place|one)|a|an)\b/i.test(c)) { r.hotel = c; r.why = ''; }
      }
      return r;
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
    ['(\\d{1,2})([-\\/.])(\\d{1,2})\\2(20\\d\\d(?!\\d)|\\d\\d(?!\\d|\\2\\d))', function (m) { return [inOrder(m[4], m[1], m[3], m[2] === '.')]; }, true],
    // July 4, 2027 (never the "Mar 3" of "Casa del Mar 3-6 May") | 4 July 2027, 4-Jul-27
    [WEEK + '\\b' + MON + GAP + DAY + '(?!' + TO + '\\d{1,2}' + NTH + '\\s+' + OF + MONX + ')' + YEAR, function (m) { return [[m[3], m[1], m[2]]]; }],
    [WEEK + '\\b' + DAY + GAP + OF + MON + YEAR, function (m) { return [[m[3], m[2], m[1]]]; }]
  ].map(function (d) { return [new RegExp(d[0], 'gi'), d[1], d[2]]; });
  // 7/4 to 7/7: only as a pair, so the "24/7" in a name stays a name. Joined by a "to" first, then side by side.
  var PAIRS = [TO, '[\\s,;()]*(?:\\b(?:check[\\s-]?out|and|depart(?:ure|ing)?)\\b[\\s:]*)?'].map(function (j) { return new RegExp('(\\d{1,2})\\/(\\d{1,2})' + j + '(\\d{1,2})\\/(\\d{1,2})(?![\\d\\/])', 'gi'); });
  // Something that looks like a date, in any language: such a line is never given other dates.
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
  var HOUSES = /^the\s(?!(?:hague|hamptons|cotswolds|maldives|bahamas|netherlands|philippines|gambia|azores|algarve|highlands|dolomites|catskills|berkshires|poconos|adirondacks|ozarks|rockies|burren|woodlands|villages|bronx|isles?|big|gold|outer|jersey|florida|lake|peak|finger|great|grand canyon|canadian|scottish|french|amalfi|black|cape|north|south|east|west|coast|city|beach|mountains?|islands?|first|second|third|next|last|same|rest)\b)[a-z]|\b(?:arlo|hoxton|kimpton|thompson|andaz|loews|omni|yotel\w*|citizenm|generator|selina|25hours|motel one|mama shelter|room mate|rosewood|waldorf|shangri-?la|mandarin oriental|four points|hard rock|st\.? regis|home2|tru by|soho house|pod (?:\d+|times|brooklyn))\b|^(?:ace|wynn|encore|virgin hotels?)\b|\S\s(?:grand|house)$/i;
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
    if (m && !HOTELISH.test(m[1]) && WORDS.test(m[2])) name = m[2] + (has(m[2], m[1]) ? '' : ', ' + m[1]);
    return name;
  }
  function has(a, b) { return a.toLowerCase().indexOf(b.toLowerCase()) >= 0; }

  // One line as it stands: its name, its dates, and what kind of line it is.
  function readOne(raw) {
    var s = String(raw || '').slice(0, 400), bold = /\*\*([^*]{2,}?)(:?)\*\*(\s*:)?/.exec(s);
    var r = { raw: s.trim(), h: '', i: '', o: '', found: [], n: 0, odd: false, hash: /^\s*#{1,6}\s/.test(s), bullet: /^\s*(?:[-*+\u2022\u25aa\u2013]|\d{1,2}[.)])\s+/.test(s), colon: /:\s*(?:\*\*|__)?\s*$/.test(s) };
    var cut = function (x) {
      var k = 0, d, nights = '';
      // "free cancellation until April 30": a date, but none of the stay's
      var cx = /\b(?:free\s+|fully\s+)?(?:cancel\w*|refundable)\b[^.;|]{0,25}?\b(?:until|till|by|before|up to)\b\s*(?:\d{1,2}:\d\d\s*(?:am|pm)?\s*(?:on\s+)?)?/i.exec(x), cd = cx && nextDate(x.slice(cx.index + cx[0].length));
      if (cd && cd.at < 3) x = x.slice(0, cx.index) + x.slice(cx.index + cx[0].length + cd.end);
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
    r.lab = /^\W*(?:check[\s-]?in|arriv)/i.test(plain) ? 'in' : /^\W*(?:check[\s-]?out|depart)/i.test(plain) ? 'out' : '';
    var t = cut(plain), day = r.found.length ? settle(r.found) : ['', ''];
    r.i = day[0]; r.o = day[1] || (day[0] && r.n ? addDays(day[0], r.n) : '');
    if (!(r.o > r.i)) r.o = '';
    r.odd = !(r.i && r.o) && (r.found.length > 0 || DATEISH.test(t));
    var b = bold && !bold[2] && !bold[3] ? bold[1] : '';
    if (b) { var keep = [r.found, r.n, miss]; r.found = []; b = cut(b); r.found = keep[0]; r.n = keep[1]; miss = keep[2]; }
    r.h = nameOf(t, b).slice(0, 120); r.both = !r.hash && new RegExp(MARK + '[\\s)\\]]*[-:\\u2013\\u2014]\\s*[^\\s\\d' + MARK + ']').test(t);   // a place and a hotel around the dates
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
    x = x.replace(/\s+(?:for|from|on|between)\s*(?=,|$)/gi, '');
    if (days > 2 || (all.found.length && !(all.i && all.o))) return null;
    var P = x.split(/\s*(?:[,;:()?]|\bvs?\b\.?|\bversus\b|\s\/\s|\bor\b|\band\b(?!\s+(?:suites|spa|casino|resort|residences?|towers?|conference|breakfast))|\.\s+(?=(?:which|what|where|who|how|can|could|please|i|we)\b))\s*/i);
    // "looking at the hoxton, mama shelter and hotel x in paris", "the ludlow / arlo soho / pod 51": here every part is a name, also one in small letters.
    var ASKS = /^\W*(?:hey|hi|hello)?[,\s]*(?:please\s+)?(?:comparing|(?:can|could|would) you (?:please )?(?:check|compare|price|look up)|(?:(?:i(?:'|\u2019)?m|i am|we(?:'|\u2019)?re|we are)\s+)?(?:looking at|choosing between|deciding between|considering|torn between|down to|thinking of)|compare|check|between)\s+/i;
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
    if (!every && intro && !HOTELISH.test(lead1) && (CITY.test(lead1) || PLACE.test(lead1)) && P.length > 3) { every = true; towns = false; town = lead1; P = P.filter(function (p) { return !new RegExp('(?:^|\\s)' + lead1.replace(/[^\w\s\u00c0-\u024f]/g, '.') + '$').test(tidy(p)); }); }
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
  var HEADWORD = new RegExp('^(?:' + [COLW.h, COLW.t, COLW.i, COLW.o, COLW.d, COLW.n].join('|') + '|country|area|land|pays|pa[i\u00ed]s|paese|price|preis|prix|precio|prezzo|pre\u00e7o|prijs|cena|fiyat|rate|cost|total|rooms?|notes?|status|stop|day|link|#|no\\.?)(?: (?:name|date|type|per night))?$', 'i');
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
    x = tidy(x.replace(/\*\*|__|^#+\s*/g, '').replace(/[\s:!]+$/, '')).replace(/^(?:hotels?|stays?|options?) (?:in|for) |^(?:hotels|stays|options) /i, '').replace(/\s+(?:options?|hotels?|list|shortlist|ideas|trip|stays?|weekend|(?:in )?(?:january|february|march|april|may|june|july|august|september|october|november|december|spring|summer|fall|autumn|winter)(?: 20\d\d)?)$/i, '');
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
  function noHotel(r) { var x = noNote(r.raw.replace(/^[\s*#>-]+/, '')); return PROSE.test(x) || MEAL.test(x) || chat(x) || chat(r.h || '') || /^\s*\(.*\)\s*$/.test(r.raw) || (/^\W*(?:yes|yep|yeah|nope?|lol|haha|sounds good|add it|good idea)\b/i.test(x) && !HOTELISH.test(x)) || (/[.!?]\W*$/.test(x) && x.split(/\s+/).length > 5) || (/[!?]\s*$/.test(r.raw) && !HOTELISH.test(x) && !HOUSES.test(x) && x.length + 3 > r.raw.length) || (NOTES.test(x) && !/^\W*rooms? mate\b/i.test(x)) || ROOM.test(x) || (!HOTELISH.test(x) && STREET.test(x)); }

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
  var SITES = /\b(?:[a-z]+\.(?:com|co|net|org|io|ai)\b|google|expedia|agoda|kayak|trivago|tripadvisor|hotels ?combined|priceline|momondo|skyscanner|hopper|airbnb|vrbo|orbitz|travelocity|hotwire|underbook|chatgpt)\b/i;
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
  // A heading that is only a place ("## Porto", "Stop 2: Porto, Portugal"), or ''.
  function placeOf(x) {
    x = x.replace(FACE, '').replace(/\*\*|__|^#+\s*|:\s*$/g, '').replace(/^(?:(?:stop|part|leg|days?|nights?)\s*[\d\s\u2013-]*|\d{1,2}[.)])\s*[:.)\u2013-]?\s*/i, '').trim();
    var first = x.split(/,| \(/)[0].trim();
    return PLACE.test(first.replace(/^(\w+) of (?=[A-Z])/, '$1 de ')) && first.split(/\s+/).length < 5 && !FIRST.test(first) && !hard(first) && !NOPLACE.test(first) && !/^[A-Z]{4,}$/.test(first) && !HOTELISH.test(first) && !HOUSES.test(first) && !SITES.test(first) && (first === x || PLACE.test(x.replace(/[,()]/g, '').replace(' of ', ' de '))) ? first : '';
  }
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
    var brothers = false, part = false, lab0 = null, K = [], pairs = [], towns = [], on = null, talk = 0, marks = 0, bolds = /\*\*[^*]+\*\*/.test(text);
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
      if (r.i && r.o) {   // dates: a hotel's own, a heading's, or said in a sentence for the whole answer
        var nm = r.h.replace(FACE, ''), place = /^[^:]{2,30}:\s+\S/.test(l.plain) && /,/.test(nm) && l.plain.indexOf(nm.split(', ').pop() + ':') === 0 ? '' : placeOf(nm);   // "Wanaka: Edgewater (12 Mar - 14 Mar)" is a stay
        if (l.bold && isName(plainName(l.bold.replace(/\(.*$/, '')), true) && !place && !hard(l.bold)) { K.push({ raw: l.body, how: 'dated', line: k }); marks++; return; }
        if (place && (l.hash || l.bold || /:\s*$/.test(l.plain) || nm.split(/\s+/).length < 5)) { K.push({ head: place, i: r.i, o: r.o, how: 'place', line: k }); marks++; return; }
        if (isName(nm, l.mark && !/[.:]\s*$/.test(l.plain))) { K.push({ raw: l.body, how: 'dated', line: k }); return; }
        // "**Porto (3rd-6th October):** Stay at **Torel Avantgarde**, where ..."
        var B = (l.body.match(/\*\*[^*]+\*\*/g) || []).map(function (y) { return y.slice(2, -2); }), at = B.length > 1 && readOne(B[0]).found.length > 0 && placeOf(readOne(B[0]).h || ''), of = B.slice(1).map(plainName).filter(function (y) { return isName(y, true); });
        if (at && of.length) { K.push({ head: at, i: r.i, o: r.o, how: 'place', line: k }); of.slice(0, 1).concat(of.slice(1).filter(function (y) { return HOTELISH.test(y); })).forEach(function (y) { hit(y, 'bold'); }); return; }
        split(digits(l.plain)).forEach(function (y) { y = readOne(y); if (y.i && y.o && between(y.i, y.o) <= 30) pairs.push([y.i, y.o]); }); if (/[.!?:]\s*$/.test(l.plain) || l.plain.split(/\s+/).length > 8) talk++; towns = towns.concat(placeIn(l.plain));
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
    var cur = A.base, town = '', cols = null, rows = [], any = !!A.base, asked = false;
    A.K.forEach(function (c) {
      if (c.how === 'head') { cols = columns(c.row); return; }
      if (c.how === 'place') { town = c.head; cur = c.i ? [c.i, c.o] : A.base; any = any || !!c.i; return; }
      var h = c.h, d = cur, r, t = town || A.town;
      if (c.how === 'dated') { r = readOne(c.raw); h = r.h.replace(FACE, ''); d = [r.i, r.o]; any = true; }
      if (c.how === 'row') {
        var x = cells(c.row).c, g = function (k) { return cols[k] === undefined ? '' : x[cols[k]] || ''; };
        r = readOne('x, ' + [g('d') || [g('i'), g('o')].filter(Boolean).join(' to '), /^\d{1,2}$/.test(g('n')) ? g('n') + ' nights' : g('n')].join(' , '));
        if (r.i && r.o) { d = [r.i, r.o]; any = true; }
        if (PLACE.test(tidy(g('t'))) && !FIRST.test(g('t'))) t = tidy(g('t'));
      }
      asked = asked || !d;
      rows.push({ h: (h + (t && !has(h.replace(/[.,]/g, ''), t.replace(/[.,]/g, '')) ? ', ' + t : '')).slice(0, 120), i: d ? d[0] : '', o: d ? d[1] : '', odd: false, own: h, pass: c.how === 'cap' || c.how === 'inline' });
    });
    if (chosen || !any) rows.forEach(function (r) { if (!r.i) { r.i = i; r.o = o; } });
    return { rows: twice(rows, A.town), left: A.left, answer: true, base: A.base, any: any };
  }

  var CHAT = /^(?:ok|hey|checking|looking|compar\w*|we|i|for|from|all|both|dates?|trip|stay(?:ing|s)?|arriving|it|they|travel\w*|when|same|our|my)\b/i;
  function assemble(lines, i, o, chosen) {
    var said = lines.filter(function (x) { return x.trim(); }), A = said.length === 1 && several(said[0].slice(0, 2000)) ? null : answer(lines.join('\n'));
    if (A) return fromAnswer(A, i, o, chosen);
    var recs = [], cols = null, rows = [], left = [];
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
      split(line.slice(0, 6000)).forEach(function (s) { recs.push(readOne(s)); });
    });
    var any = recs.some(function (r) { return r.found.length || r.odd; }), cur = null, town = '', open = [], half = null;
    var put = function (r, i2, o2) { var x = { h: r.h.slice(0, 120), i: i2 || '', o: o2 || '', odd: r.odd }; rows.push(x); return x; };
    // A dated line that is a place over a list of hotels, not a hotel: marked as a heading, or over a list while it is no list line.
    var heads = function (k) {
      var r = recs[k], n = recs[k + 1];
      if (n && n.table && !r.table && !r.both && !HOTELISH.test(r.h) && !recs.slice(k + 1).some(function (x) { return x.found.length; })) return true;
      if (r.table || r.both || r.some || !n || n.table || n.found.length || !n.h || noHotel(n)) return false;
      if (/^(?:hotels?|stays?|options?|where to stay)\s+(?:in|for|near|at)\b/i.test(r.h)) return true;
      if (townOnly(r.h) && !recs.slice(k + 1, k + 3).some(function (x) { return x.found.length; })) return true;
      return !HOTELISH.test(r.h) && !HOUSES.test(r.h) && (r.hash || r.colon || (n.bullet && !r.bullet) || HOTELISH.test(n.h) || !!n.some);
    };
    // "Sintra, Mar 5 to 7 / Tivoli Palacio / Cascais, Mar 7 to 9 / Hotel Baia": nights, then a name without, all the way down. When one of them is a town over its hotel, all are.
    var dated = recs.map(function (r, k) { return r.found.length ? k : -1; }).filter(function (k) { return k >= 0; }), steps = dated.length > 1 && dated[0] === 0 && dated.every(function (k) {
      var r = recs[k], n = recs[k + 1]; return r.i && r.o && !r.table && !r.some && PLACE.test(r.h) && !HOTELISH.test(r.h) && !HOUSES.test(r.h) && n && n.h && !n.found.length && !n.odd && !noHotel(n);
    }) && dated.some(heads), off = false;
    var MANY = /\b(?:hotels|hostels|resorts|places to stay)\s+(?:in|for|near|at|around)\b/i;
    recs.forEach(function (r, k) {
      if (r.found.length && (!r.h || (r.i && r.o && !r.table && CHAT.test(r.h) && !HOTELISH.test(r.h)))) {   // dates on a line of their own, or in a few words beside the list ("for our anniversary, Oct 9-11")
        var got = r.i && r.o ? [r.i, r.o] : null;
        if (!got && r.found.length === 1) {
          if (half && r.lab !== 'in') { got = settle([half, r.found[0]]); half = null; } else half = r.lab === 'out' ? null : r.found[0];
        }
        if (!got || !got[0] || !(got[1] > got[0])) return;
        var all = recs.slice(k + 1).filter(function (x) { return x.h; });
        if (open.length === 1 && rows.length === 1 && k < 3 && !HOTELISH.test(rows[0].h) && PLACE.test(rows[0].h) && all.length > 1 && !recs.slice(k + 1).some(function (x) { return x.found.length; }) && all.some(function (x) { return HOTELISH.test(x.h); })) { town = rows.pop().h; open = []; cur = got; return; }
        if (open.length) { open.forEach(function (x) { x.i = got[0]; x.o = got[1]; x.odd = false; }); open = []; cur = null; } else { cur = got; town = ''; }
        return;
      }
      if (!r.h) { if (r.raw && WORDS.test(r.raw)) left.push(r.raw); return; }
      if (r.odd && !r.found.length && /^\W*(?:du|vom|von|dal|del|van|od|fra)\s+\d/i.test(r.raw)) { left.push(r.raw); return; }   // "du 5 au 7 mars": dates we cannot read, no hotel
      if (r.found.length && !HOTELISH.test(r.h) && (GOING.test(r.h) || FLIGHT.test(r.h) || (!(r.i && r.o) && EATING.test(r.h)))) { left.push(r.raw); return; }
      if (r.found.length || r.odd) {
        half = null; open = []; off = false;
        if (r.i && r.o && (steps || heads(k))) { cur = [r.i, r.o]; town = townOnly(r.h) || r.h.replace(/^(?:hotels?|stays?|options?|where to stay)\s+(?:in|for|near|at)\s+/i, '').replace(/\s+(?:options?|hotels?|list|shortlist|ideas|trip|stays?|weekend|holiday|honeymoon)$/i, ''); if (!PLACE.test(town) && !CITY.test(town)) town = placeIn(r.raw)[0] || ''; return; }
        cur = null; town = '';
        put(r, r.i, r.o); return;
      }
      // "Things to do", and the sights under it.
      if (!r.table && OFF.test(r.raw)) { off = true; left.push(r.raw); return; }
      if (off && (HOTELISH.test(r.h) || HOUSES.test(r.h) || r.hash || r.colon)) off = false;
      if (off) { left.push(r.raw); return; }
      // A town by itself: over a list it is the town of what follows, under a hotel (then its country or its dates follow) that hotel's own.
      var at = !r.table && !r.some && townOnly(r.h), low = at ? '' : /^\W*(?:(?:they|these|those)(?:'|\u2019)?(?: a)?re\s+)?(?:all|both)\s+(?:\w+\s+)?in\s+(\S.{1,30}?)[.!\s]*$/i.exec(r.raw), prev = rows[rows.length - 1], next = recs[k + 1];
      var land = !at && prev && next && next.lab && !HOTELISH.test(r.h) && new RegExp('^[^,]{2,30},\\s*' + LAND.replace('[A-Z]{2}', '[a-z]{2}') + '$', 'i').test(r.h) ? r.h.split(',')[0] : '';
      if (at || low || land) {
        left.push(r.raw);
        if (low) rows.forEach(function (x) { if (!has(x.h, low[1])) x.h += ', ' + low[1]; });
        else if (prev && (land || !next || next.lab || /,/.test(r.h))) { if (!has(prev.h, at || land)) prev.h += ', ' + (at || land); }
        else { town = at; if (!half && any && rows.length) { cur = null; open = []; } }
        return;
      }
      if (!r.table && !r.some) r.h = noNote(r.h);
      if (r.hash || (r.colon && any) || noHotel(r) || MANY.test(r.h)) {
        left.push(r.raw);
        // "## Porto" ends the dates of "## Lisbon (May 3-6)"; "Where to stay" does not.
        if ((r.hash || r.colon) && !/^\W*(?:where to stay|hotels?|stays?|options?|accommodations?|lodging|recommend\w*|top picks?|budget|mid-?range|luxury)\b/i.test(r.raw)) { cur = null; town = placeOf(r.raw); open = []; }
        if (MANY.test(r.h)) town = placeIn(r.raw)[0] || town;
        return;
      }
      if (town && !has(r.h, town)) r.h += ', ' + town;
      var x = cur ? put(r, cur[0], cur[1]) : put(r, chosen || !any ? i : '', chosen || !any ? o : '');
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
    var I = rows.links, out = [], G = {}, names = function (R) { return R.length > 1 ? R.length + ' links' : 'the link for ' + R[0].h.split(',')[0]; }, big = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
    if (!I) return '';
    var KNOWN = /^(?:Booking\.com|Hotels\.com|Trip\.com|Super\.com|Vio\.com|[^.]+)$/, CHAINS = /^(?:IHG|Choice Hotels|Hilton|Marriott|Hyatt|Wyndham|Best Western)$/;
    if (part !== 'rest' && !(rows.answer && rows.length)) I.mute.forEach(function (r) { var w = r.why === 'home' || r.why === 'short' ? r.why : r.cut ? 'cut' : r.why === 'list' && !CHAINS.test(r.site) ? 'list' : 'noname'; (G[w] = G[w] || []).push(r); });
    var kinds = ['short', 'cut', 'list', 'noname'].filter(function (w) { return G[w]; });   // more than one kind: one sentence for all of them
    if (kinds.length > 1) G = { noname: [].concat.apply([], kinds.map(function (w) { return G[w]; })), home: G.home };
    ['noname', 'short', 'cut', 'list', 'home'].forEach(function (w) {
      var R = G[w], S1, one, who; if (!R) return;
      one = R.length === 1; S1 = R.map(function (r) { return r.site || 'a site we do not know'; }).filter(function (s, k, A) { return A.indexOf(s) === k; });
      who = one ? (KNOWN.test(S1[0]) ? 'The ' + S1[0] + ' link' : 'The link to ' + S1[0]) : S1.length === 1 && KNOWN.test(S1[0]) ? 'The ' + R.length + ' ' + S1[0] + ' links' : R.length + ' links (' + S1.slice(0, 3).join(', ') + (S1.length > 3 ? ' and more' : '') + ')';
      var type = one ? 'type the hotel\u2019s name' : 'type the hotels\u2019 names';
      out.push(w === 'noname' ? who + (one ? ' names' : ' name') + ' no hotel: ' + type + '.' : w === 'short' ? who + (one ? ' is a short one and names' : ' are short ones and name') + ' no hotel: open ' + (one ? 'it' : 'them') + ' and copy the long address, or ' + type + '.'
        : w === 'cut' ? who + (one ? ' is' : ' are') + ' cut off and ' + (one ? 'names' : 'name') + ' no hotel: copy the whole link again, or ' + type + '.' : w === 'list' ? who + (one ? ' opens a list' : ' open lists') + ' of hotels: open the hotel you mean and copy that link, or type its name.'
        : who + (one ? ' is for a holiday home' : ' are for holiday homes') + '. This page checks hotels.');
    });
    if (part === 'gone') return out.join(' ');
    var twice1 = rows.filter(function (r) { return r.links && r.links.length > 1; });
    if (I.bits) out.push('A piece of a broken link is left over: if a hotel is missing, copy its link again, whole.');
    if (twice1.length) out.push(twice1.length > 1 ? twice1.length + ' hotels have more than one link here: each stands in the list once.' : twice1[0].links.length + ' links are for ' + twice1[0].h.split(',')[0] + ', so it stands here once.');
    var R = rows.filter(function (r) { return r.links && r.links.length; }), cut = R.filter(function (r) { return r.links.some(function (l) { return l.cut; }); });
    var over = R.filter(function (r) { return r.over && !r.text; }), half = R.filter(function (r) { return r.half; }), none = rows.some(function (r) { return r.text || r.by === 'link'; }) ? R.filter(function (r) { return !r.text && !r.by && !r.over && !r.half; }) : [];
    var takes = function (M) { return M.every(function (r) { return r.i && r.o; }) ? (M.length > 1 ? ', so those hotels take' : ', so it takes') + ' the dates beside the box.' : ': add the dates.'; };
    if (over.length) out.push('The nights in ' + names(over) + ' are over' + takes(over));
    if (none.length) out.push(big(names(none)) + (none.length > 1 ? ' have' : ' has') + ' no nights' + takes(none));
    if (half.length) out.push(big(names(half)) + (half.length > 1 ? ' have a check-in' : ' has a check-in, ' + o.day(half[0].i) + ',') + ' but no check-out: add it.');
    if (cut.length) out.push(big(names(cut)) + (cut.length > 1 ? ' look' : ' looks') + ' cut off, so check the nights and the people.');
    out.push(readLink.apart(R.map(behindRow), { adults: o.adults, page: 'This page checks' }).trim());
    return out.filter(Boolean).join(' ');
  }
  function behindRow(r) { var l = r.links.filter(function (l) { return l.rooms > 1 || l.kids; })[0] || r.links.filter(function (l) { return l.people; })[0] || r.links[0]; return { hotel: r.h.split(',')[0], people: l.people, rooms: l.rooms, kids: l.kids }; }
  // The adults most of the links are for (a room's, as the check takes them); a tie goes to the first.
  function linkAdults(rows) {
    var n = {}, best = 0;
    rows.forEach(function (r) { var l = (r.links || []).filter(function (l) { return l.adults; })[0]; if (l) n[l.adults] = (n[l.adults] || 0) + 1; });
    rows.forEach(function (r) { (r.links || []).forEach(function (l) { if (l.adults && n[l.adults] > (n[best] || 0)) best = l.adults; }); });
    return best;
  }

  // Both orders are read; the one that gives stays of 1 to 30 nights, and dates that exist, wins. A tie goes to the visitor's market.
  function bothOrders(read) {
    var first = !/^(?:us|ph|jp|kr|cn|tw)$/.test(gl), best = null;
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
  function readLine(line) { return bothOrders(function () { return { rows: [readOne(line)] }; }).rows[0]; }
  // A pasted text. i and o are the dates beside the box: for lines without dates when the text has none at all, or when the
  // visitor set them there (chosen). The lines left out as no hotel are in .left.
  var HOUR = /^\W*(?:(?:today|yesterday|(?:mon|tues|wednes|thurs|fri|satur|sun)day)\W+(?:at\s+)?)?\d{1,2}:\d\d\s*(?:[ap]\.?m\.?)?\W*$/i, WHOAT = /^\s*[A-Z\u00c0-\u00dd][^\s\d,]*(?: [A-Z\u00c0-\u00dd][^\s\d,]*){0,2}\s+\[?\d{1,2}:\d\d(?:\s?[AP]M)?\]?\s*$/;
  var WHO2 = /^\s*\[?\d{1,2}:\d\d\s?(?:[AP]M)?\]?\s+[A-Z\u00c0-\u00dd][^\s\d,]*(?: [A-Z\u00c0-\u00dd][^\s\d,]*){0,2}\s*$|^\s*[A-Z\u00c0-\u00dd][^\s\d,]*(?: [A-Z\u00c0-\u00dd][^\s\d,]*){0,2},?\s+\[\d{1,2}[.\/]\d{1,2}[.\/]\d{2,4},?\s+\d{1,2}:\d\d(?::\d\d)?(?:\s?[AP]M)?\]:?\s*$/;
  var SITE2 = new RegExp('^\\s*(?:(?:www\\.)?' + SITEW + '|or|and|vs\\.?|versus)\\s*$', 'i'), FURN = /^\W*(?:(?:begin )?(?:forwarded|original) message|\S+(?: \S+)? (?:sent|shared) an? (?:link|attachment|photo)|you replied to .*|\S+(?: \S+)? replied to you|seen by .*|(?:media|image|video|audio|sticker|gif|document|photo) omitted|attached: .*|(?:this message was|you) deleted(?: this message)?|missed (?:voice|video) call.*|delivered|edited)\W*$/i;
  // The title of a booking page, copied with its address: "The Langham, Chicago (updated prices 2027)", "Bellagio - Las Vegas, NV | Expedia".
  var PAGE1 = /\s*\((?:updated|new) prices[^()\n]*\)/i, PAGE2 = new RegExp('^([^|\\t]*[^|\\s])\\s+[-\\u2013\\u2014|]\\s+(?:Booking\\.com|Expedia(?:\\.[a-z.]+)?|Hotels\\.com|Agoda(?:\\.com)?|Trip\\.com|Tripadvisor|KAYAK|trivago|Priceline|Orbitz|Travelocity|Hotwire|Google (?:hotels|maps|travel))\\s*$', 'i');
  var SIGNS = /^\W*(?:thanks|thank you|many thanks|cheers|best|(?:kind |best |warm )?regards|sincerely|love|xo+)(?: so much| again)?\s*,\s*$/i;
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
    var name = function (q) { var h = noNote(q.h.replace(FACE, '')); return h && nameish(h) && titled(h) && h.length < 60 && h.split(/\s+/).length < 8 && !CHAT.test(h) && !EVENT.test(h) && !OFF.test(h) && !(GOING.test(h) && !HOTELISH.test(h)) ? h : ''; };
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
      var m = /^\s*(?:#{1,6}\s+)?(?:\d{1,2}[.)]|[-*+\u2022])\s+(?:\*\*|__)(.{4,70}?)(?:\*\*|__)/.exec(line), h = m ? plainName(m[1]).replace(/\s*:\s*$/, '') : '';
      if (h && /^[A-Z\u00c0-\u00dd]/.test(h) && h.split(/\s+/).length < 9 && HOTELISH.test(h) && titled(h) && !/^hotels?\b[^A-Z]*$|\?|:\s/i.test(h) && !/\b(?:hotels|hostels|resorts|inns)\s+(?:in|for|near|at|around|by)\b/i.test(h) && !/\b(?:fees?|tax(?:es)?|prices?|rates?|tips?|costs?|reviews?|options?|cancellation)\b|\b(?:parking|breakfast|amenities|picks?|choices?)$/i.test(h) && !readOne(h).found.length && !stands(h, h)) out.push(h);
    });
    beside.forEach(function (s) { var h = name(readOne(s)); if (h && (h.indexOf(' ') > 0 || HOTELISH.test(h) || HOUSES.test(h)) && !stands(h, s)) out.push(h); });
    return out;
  }
  // "Left out: Arlo SoHo. If it is a hotel, add it."
  function leftSaid(rows) {
    var N = rows.lost || [], n = N.length;
    return n ? 'Left out: ' + (n > 2 ? N.slice(0, 2).join(', ') + ' and ' + (n - 2) + ' more' : N.join(' and ')) + '. If ' + (n > 1 ? 'one' : 'it') + ' is a hotel, add it.' : '';
  }
  function readList(text, i, o, chosen) {
    stripped = true; text = String(text || '');
    if (/<\/(?:a|li|td|p|div|span)>/i.test(text)) text = text.replace(/<a\b[^>]*?\bhref="([^"]*)"[^>]*>/gi, ' $1 ').replace(/<(?:br|\/li|\/p|\/tr|\/div)\b[^>]*>/gi, '\n').replace(/<\/?[a-z][^<>\n]*>/gi, ' ');   // a piece of a web page
    var sent1 = [], C = cutLinks(text), x = bothOrders(function () {
      if (!C) { sent1 = asSent(text); return assemble(sent1, i || '', o || '', !!chosen); }
      var S1 = asSent(C.t), B = assemble(S1.map(function (s) { return LK.test(s) ? restOf(s) : s; }), '', '', false), P = place(S1, C.L, B), y = assemble(P.lines, '', '', false); P.bits = C.bits; y.P = P; sent1 = S1.map(function (s) { return LK.test(s) ? restOf(s) : s; }); return y;
    });
    if (C) {
      settleLinks(x, x.P, C.L);
      if (chosen || !x.any) x.rows.forEach(function (r) { if (!r.i && !r.o && !r.odd) { r.i = i || ''; r.o = o || ''; } });
    }
    // Links behind words, "[Booking](https://...checkin=2027-03-05...)": when the text says no nights and such a link of the same hotel does, those are the nights, never the ones beside the box.
    if (!x.any && !chosen) text.replace(/\]\((https?:\/\/[^()\s]+)\)/g, function (a, u) {
      var l = readLink(u), r = l.hotel && l.in >= ymd(today) && x.rows.filter(function (r) { return !r.by && oneHotel(r.h, l.hotel); })[0]; if (r) { r.i = l.in; r.o = l.out; r.by = 'link'; }
    });
    // A whole sentence is no hotel's name: checked as one it costs a search and finds nothing (December 28: "We're deciding between the ... and the ...").
    var said = function (h) { return h.split(/\s+/).length > 6 && /^(we|we.re|we.ve|i|i.m|i.ve|can|could|would|should|please|which|what|where|is|are|do|does|hi|hey|hello|looking|comparing|deciding)\s|\b(we.re|we are|i.m|i am|deciding|looking (for|at)|would you|could you|can you|should (i|we))\b/i.test(h); };
    var rows = x.rows.filter(function (r) { return !said(r.h); });
    rows.left = (x.left || []).concat(x.rows.filter(function (r) { return said(r.h); }).map(function (r) { return r.h; })); rows.answer = !!x.answer;
    rows.lost = lostOf(sent1, rows, C ? x.P.left : []); stripped = false;
    if (C) { rows.links = x.links; rows.plain = C.t.replace(/[\ue000-\ue0ff]/g, ' '); }
    return rows;
  }

  // ---- the list ----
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
      direct: direct, own: direct ? (same.length ? same.slice(0, 2).join(same.length === 2 ? ' and ' : ', ') + (same.length > 2 ? ' and ' + (same.length - 2) + ' more list' : same.length === 2 ? ' list' : ' lists') + ' the same price.' : '') : ownLine(a, low.source, low.allIn, a.currency || S.cur), ownAt: a.own && a.engine !== 'makcorps' ? a.own.source : '', ownP: a.own && a.engine !== 'makcorps' ? a.own.allIn : null,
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
  async function run(which) {
    if (running) return;
    running = true; stopNow = false; capped = false; note = ''; S.guest = false;
    var queue = which.filter(ready), total = queue.length, done = 0;
    queue.forEach(function (r) { r.s = 'wait'; r.edit = false; });
    drawAll(); say('Checking ' + total + (total === 1 ? ' hotel' : ' hotels') + '. Each takes about 5 to 15 seconds.');
    // The button stands below the list: without this the first hotel's name and price end up behind the page's fixed header (2026-12-24, seen by a stranger's walk).
    var first = queue[0] && (gone && queue[0] === S.rows[0] ? $('tl-gone') : $('tl-row-' + queue[0].id)), lid = document.querySelector('nav');
    var above = first ? first.getBoundingClientRect().top - (lid ? lid.getBoundingClientRect().bottom : 0) - 8 : 0;
    if (above < 0) window.scrollBy(0, above);
    var next = async function () {
      while (queue.length && !stopNow && !capped) { await check(queue.shift()); done++; bar(done, total); }
    };
    bar(0, total);
    await Promise.all([next(), next()]);
    S.rows.forEach(function (r) { if (r.s === 'wait') r.s = ''; });
    running = false;
    note = capped ? 'You have reached today&#39;s limit of 80 checks from this connection. Your list is kept here: open this page again tomorrow and check the rest.' : '';
    if (!note && S.rows.some(function (r) { return r.edit && r.msg; })) note = 'One line or more still needs something: look for the note under it.';
    save(); drawAll();
    var ok = S.rows.filter(function (r) { return r.s === 'ok'; }).length;
    say(capped ? 'Today\u2019s limit of checks is reached. Your list is kept.' : ok + (ok === 1 ? ' hotel has' : ' hotels have') + ' a price.');
    if (ok && $('tl-offer') && !handheld) $('tl-offer').hidden = false;
  }

  // ---- drawing ----
  function say(text) { var el = $('tl-said'); el.textContent = ''; setTimeout(function () { el.textContent = text; }, 120); }
  function bar(done, total) { $('tl-go').textContent = done < total ? 'Checking ' + Math.min(done + 1, total) + ' of ' + total + '\u2026' : 'Finishing\u2026'; }
  function span(r) { var n = nightsOf(r.i, r.o); return esc(dayFmt(r.i)) + ' to ' + esc(dayFmt(r.o)) + ' \u00b7 ' + n + '\u00a0night' + (n === 1 ? '' : 's'); }
  function onDay(t) { var dl = /^en(-|$)/i.test(navigator.language || 'en-US') ? (navigator.language || 'en-US') : 'en-GB'; try { return new Intl.DateTimeFormat(dl, { month: 'short', day: 'numeric' }).format(new Date(t)); } catch (x) { return ymd(new Date(t)); } }
  function cc(c) { try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(c) || c; } catch (x) { return c; } }
  function peers(r) { return S.rows.filter(function (x) { return x.s === 'ok' && x.i === r.i && x.o === r.o; }); }
  function legit(a) { return a.legit ? ' <a class="tl-link" href="/' + esc(a.legit) + '" target="_blank" rel="noopener">Is ' + esc(a.legitName) + ' legit?</a>' : ''; }
  function opener(a, s, p, l, cls, label) {
    return '<a class="' + cls + '" href="' + esc(go(l, s)) + '" target="_blank" rel="noopener sponsored" data-go="1" data-site="' + esc(s) + '" aria-label="Open ' + esc(s) + ', ' + fmt(p, a.cur) + ' a night">' + label + '</a>';
  }
  function resultHtml(r) {
    var a = r.a, P = peers(r), low = P.length > 1 && P.every(function (x) { return x === r || x.a.p > a.p; }) && P.every(function (x) { return x.a.all === a.all && x.a.cur === a.cur; });
    var h = '<p class="tl-price"><strong>' + fmt(a.p, a.cur) + '</strong> a night' + (a.all ? ', all in,' : '') + ' on ' + esc(a.s) + (a.direct ? ', the hotel&#39;s own site' : '') + (low ? ' <span class="tl-tag">lowest of the ' + P.length + ' for these dates</span>' : '') + '</p>';
    var bits = [a.same ? 'Same room name as on ' + esc(a.same) + ': ' + esc(a.room) + '.' : a.room ? 'Room: ' + esc(a.room) + '.' : 'No room named, so check the room before you book.'];
    if (a.free) bits.push('Free cancellation listed.');
    else if (a.fc) bits.push('Lowest with free cancellation: ' + esc(a.fc.s) + ', ' + fmt(a.fc.p, a.cur) + '.');
    if (a.twin) bits.push('Same room name as on ' + esc(a.twin.as) + ': ' + esc(a.twin.room) + ', ' + fmt(a.twin.p, a.cur) + ' on ' + esc(a.twin.s) + '.');
    if (a.member != null && Math.round(a.member) < Math.round(a.p)) bits.push('Members who sign in on ' + esc(a.s) + ': ' + fmt(a.member, a.cur) + '.');
    if (a.signIn) bits.push(esc(a.s) + ' may ask you to sign in to see this price.');
    if (a.g != null && (a.gAll === a.all)) bits.push('Going rate ' + fmt(a.g, a.cur) + (a.gRoom ? ', for another room name: ' + esc(a.gRoom) : '') + '.');
    if (!a.all) bits.push('Taxes or fees may be missing.');
    h += '<p class="tl-sub">' + bits.join(' ') + legit(a) + '</p>' + (a.own ? '<p class="tl-sub tl-own">' + a.own + '</p>' : '');
    if (r.was && r.was.all === a.all && (r.was.c || S.cur) === a.cur) {
      var d = Math.round(a.p) - Math.round(r.was.p);
      h += '<p class="tl-was' + (d < 0 ? ' tl-down' : '') + '">' + (d === 0 ? 'The same as on ' + onDay(r.was.t) + '.' : fmt(Math.abs(d), a.cur) + (d < 0 ? ' less' : ' more') + ' than on ' + onDay(r.was.t) + ' (' + fmt(r.was.p, a.cur) + ' on ' + esc(r.was.s) + ').') + '</p>';
    }
    if (a.backup) h += '<p class="tl-sub tl-warn">These prices come from MakCorps, a backup price service, not from Google Hotels' + (a.name ? ', for ' + esc(a.name) : '') + '. It names no rooms and sends no links: check the hotel and the price on a booking site before you book.</p>';
    if (a.pos && a.pos !== gl.toUpperCase() && gl !== 'us') h += '<p class="tl-sub">Listed for a visitor in ' + esc(cc(a.pos)) + '. A site may show you a different price.</p>';
    var btns = (a.l ? opener(a, a.s, a.p, a.l, 'tl-open', 'Open ' + (a.direct ? 'the hotel&#39;s own site' : esc(a.s)) + ', ' + fmt(a.p, a.cur)) : '') +
      a.known.map(function (k) { return opener(a, k.s, k.p, k.l, 'tl-known', esc(k.s) + ' ' + fmt(k.p, a.cur)); }).join('');
    if (btns) h += '<div class="tl-btns">' + btns + '</div>';
    if (a.list.length > 1) h += '<details class="tl-all"><summary>' + (a.list.length < a.n ? a.list.length + ' of ' + a.n : 'All ' + a.list.length) + ' sites</summary><ul>' + a.list.map(function (s) {
      return '<li><span><strong>' + esc(s.source) + '</strong><small>' + (a.ownAt && s.source === a.ownAt ? 'The hotel&#39;s own site \u00b7 ' : '') + (s.rooms && s.rooms[0] ? esc(s.rooms[0]) : 'No room named') + (s.freeCancellation ? ' \u00b7 free cancellation' : '') + (a.of(s) != null && Math.round(a.of(s)) < Math.round(price(s)) ? ' \u00b7 members who sign in ' + fmt(a.of(s), a.cur) : '') + (s.allIn == null ? ' \u00b7 before taxes' : '') + '</small></span><span>' + fmt(price(s), a.cur) + (s.link ? ' ' + opener(a, s.source, price(s), s.link, 'tl-link', 'Open') : '') + '</span></li>'; }).join('') + '</ul></details>';
    return h;
  }
  function editHtml(r) {
    var n = 'tl-' + r.id, min = ymd(today);
    return '<div class="tl-edit"><label class="tl-wide">Hotel and town<input data-f="h" id="' + n + '-h" type="text" maxlength="120" autocomplete="off" placeholder="e.g. Hotel Mundial, Lisbon" value="' + esc(r.h) + '"></label>' +
      '<label>Check-in<input data-f="i" id="' + n + '-i" type="date" min="' + min + '" value="' + esc(r.i) + '"></label>' +
      '<label>Check-out<input data-f="o" id="' + n + '-o" type="date" min="' + (r.i ? addDays(r.i, 1) : min) + '" value="' + esc(r.o) + '"></label>' +
      (S.rows.length > 1 ? '<button type="button" class="tl-x" data-act="del" aria-label="Remove this line">Remove</button>' : '') + '</div>';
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
    return 'https://www.google.com/travel/search?q=' + encodeURIComponent(q) + '&ts=' + ts(r.i, r.o, S.cur) + '&hl=en&gl=' + gl;
  }
  function cardHtml(r) {
    if (r.edit) return editHtml(r) + (r.msg ? '<p class="tl-bad">' + r.msg + '</p>' : '');
    var h = '<div class="tl-head"><div><p class="tl-name">' + esc(r.h) + '</p><p class="tl-sub">' + (r.i && r.o ? span(r) : 'No dates yet') + '</p></div>' +
      '<div class="tl-acts"><button type="button" data-act="edit" aria-label="Change ' + esc(r.h) + '">Change</button><button type="button" data-act="del" aria-label="Remove ' + esc(r.h) + '">Remove</button></div></div>';
    if (r.s === 'run') return h + '<p class="tl-wait">Checking every booking site\u2026</p>';
    if (r.s === 'wait') return h + '<p class="tl-sub">Waiting its turn.</p>';
    if (r.s === 'ok') return h + resultHtml(r);
    if (r.s === 'none') return h + '<p class="tl-sub">' + esc(r.msg) + '</p><div class="tl-btns">' + r.sugg.map(function (s, i) { return '<button type="button" class="tl-known" data-act="sugg" data-i="' + i + '">' + esc(s) + '</button>'; }).join('') +
      (r.none && !r.none.far ? '<a class="tl-known" href="' + esc(otherNights(r)) + '" target="_blank" rel="noopener nofollow">See other nights on Google</a>' : '') + '<button type="button" class="tl-known" data-act="again">Try again</button></div>';
    var last = S.seen[keyOf(r)];
    if (r.i && r.i < ymd(new Date())) return h + '<p class="tl-sub">This check-in has passed. Press Change for new dates.</p>';
    return h + (last ? '<p class="tl-was">On ' + onDay(last.t) + ': ' + fmt(last.p, last.c || S.cur) + ' a night on ' + esc(last.s) + '. Check again for today&#39;s price.</p>' : '');
  }
  function draw(r) { var el = $('tl-row-' + r.id); if (el) el.innerHTML = cardHtml(r); }
  // The nights added up, only when every priced stay is all in, in one currency, and no two of them share a night.
  function total() {
    var R = S.rows.filter(function (r) { return r.s === 'ok'; }).sort(function (x, y) { return x.i < y.i ? -1 : 1; });
    if (R.length < 2 || !R.every(function (r, k) { return r.a.all && r.a.cur === R[0].a.cur && (!k || r.i >= R[k - 1].o); })) return '';
    var n = 0, low = 0, going = 0, g = true;
    R.forEach(function (r) { var k = nightsOf(r.i, r.o); n += k; low += r.a.p * k; if (r.a.g != null && r.a.gAll) going += r.a.g * k; else g = false; });
    var miss = S.rows.filter(ready).length - R.length;
    return '<p><strong>' + R.length + ' stops, ' + n + ' nights, one room: about ' + fmt(low, R[0].a.cur) + '</strong> at the lowest listed prices, all in.' + (g && going > low ? ' At the going rates: about ' + fmt(going, R[0].a.cur) + '.' : '') + (miss > 0 ? ' ' + miss + (miss === 1 ? ' stop has' : ' stops have') + ' no price yet.' : '') + '</p>';
  }
  function sums() { $('tl-sum').innerHTML = (S.rows.length >= MAX ? '<p>A list holds ' + MAX + ' hotels. Take one out to add another.</p>' : '') + (running ? '' : total()); $('tl-sum').hidden = !$('tl-sum').innerHTML; }
  function goWords() {
    var D = S.rows.filter(due).length, R = S.rows.filter(ready).length, any = S.rows.some(function (r) { return r.s === 'ok'; });
    if (!running) $('tl-go').textContent = !(D || R) ? 'Check these hotels' : !D ? (R === 1 ? 'Check it again' : 'Check all ' + R + ' again') : any && D < R ? 'Check ' + D + ' more' : D === 1 ? 'Check this hotel' : 'Check all ' + D + ' hotels';
  }
  function sameNights(R) { return R.length > 0 && R.every(function (r) { return r.i === R[0].i && r.o === R[0].o; }); }
  // Somebody opened a link with a filled-in list (2026-12-22, X210): a team manager's, a friend's, an assistant's. The page met them with
  // its words for people who search, and its button stood under the last hotel, five screens down on a phone for 16 hotels. They now
  // read one sentence about this list, with the button under it. The visitor's own list, the checker's and the extension's stay as they were.
  var said1 = function (id) { return $(id).getAttribute('data-list'); };
  var words = { text: said1('tl-textword'), pin: said1('tl-pinword'), hint: said1('tl-text') }, first = { text: $('tl-textword').textContent, pin: $('tl-pinword').textContent, hint: $('tl-text').placeholder };
  function greet() {
    var R = S.rows.filter(ready), n = R.length, on = met && S.guest && n > 0 && !running;
    $('tl-intro').hidden = met; $('tl-guest').hidden = !on; $('tl-team').hidden = $('tl-boxteam').hidden = !S.team;
    // A team's hotels share their nights, so the box asks for names only, and for the nights beside it.
    $('tl-textword').textContent = S.team ? 'Hotel and town, one on each line' : (fresh ? first : words).text; $('tl-pinword').textContent = S.team ? 'Check-in' : (fresh ? first : words).pin;
    $('tl-text').placeholder = S.team ? 'Aloft Savannah Airport, Pooler\nDrury Plaza Hotel, Pooler' : (fresh ? first : words).hint;
    if (on) $('tl-guestsaid').innerHTML = '<strong>' + (n === 1 ? 'One hotel is' : n + ' hotels are') + ' in this list' + (sameNights(R) ? (n === 1 ? '' : ', all') + ' for ' + esc(dayFmt(R[0].i)) + ' to ' + esc(dayFmt(R[0].o)) : '') +
      '.</strong> One press shows the lowest price listed today for ' + (n === 1 ? 'it' : 'each') + ', and which booking site has it. Free, no account.';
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
    $('tl-watchgo').textContent = R.length === 2 ? 'Watch both hotels' : 'Watch all ' + R.length + ' hotels';
    $('tl-watchfor').textContent = 'Get one email when any of these gets cheaper' + (unpriced(R) ? ', or gets its first price' : '');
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
    $('tl-note').innerHTML = running ? '' : note; $('tl-note').hidden = running || !note; overList(); sums(); watchBox(); voteLine();
    $('tl-share').hidden = !full; $('tl-copy').hidden = !any; greet();
    $('tl-old').hidden = !(S.old && S.old.length);
    if (S.old && S.old.length) $('tl-oldn').textContent = S.old.length === 1 ? 'Your earlier list of 1 hotel is kept.' : 'Your earlier list of ' + S.old.length + ' hotels is kept.';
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
    return 'Hotel prices checked with Underbook on ' + onDay(Math.min.apply(null, R.map(function (r) { return r.at; }))) + ', a night for ' + S.adults + ' adult' + (S.adults > 1 ? 's' : '') + ', taxes and fees in unless a line says otherwise:\n\n' + R.map(function (r, k) {
      var a = r.a; cur = a.cur;
      return (k + 1) + '. ' + r.h + ', ' + span(r).replace(/&[^;]+;/g, '').replace(/\u00a0/g, ' ') + '\n   ' + fmtNamed(a.p, a.cur) + ' on ' + a.s + (a.direct ? ', the hotel\u2019s own site' : '') + (a.all ? '' : ' (taxes or fees may be missing)') + (a.known.length ? '. Also ' + a.known.map(function (x) { return x.s + ' ' + fmt(x.p, a.cur); }).join(', ') : '') + (a.ownP != null && a.ownAt !== a.s ? '. The hotel\u2019s own site ' + fmt(a.ownP, a.cur) : '');
    }).join('\n') + '\n\nPrices change, and the booking site shows the final total. The same list with that day\u2019s prices: ' + listUrl();
  }
  async function copy(text, done) {
    var ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (x) { ok = false; }
    if (!ok) { var b = $('tl-byhand'); b.hidden = false; b.value = text; b.focus(); b.select(); try { ok = document.execCommand('copy'); } catch (x) { ok = false; } if (ok) b.hidden = true; }
    $('tl-copied').textContent = ok ? done : 'Copy it from the box below.';
    return ok;
  }
  // The list handed on: a phone's own share menu, with a note above the link; a computer copies the link.
  var canSend = handheld && !!navigator.share;
  async function send(e) {
    var u = listUrl(), mine = human(e), R = S.rows.filter(ready), n = R.length;
    if (canSend) {
      var t = (S.team ? 'Our team\u2019s hotels' : n + (n === 1 ? ' hotel' : ' hotels')) + (sameNights(R) ? ' for ' + dayFmt(R[0].i) + ' to ' + dayFmt(R[0].o) : '') + '. Open the list and press once to see that day\u2019s prices.' + (S.team ? ' Read the tournament\u2019s hotel rule before you book.' : '');
      try { await navigator.share({ title: 'Hotel prices for our dates', text: t, url: u }); if (mine) count('list_send'); return; }
      catch (x) { if (x && x.name === 'AbortError') return; /* no share menu here: copy instead */ }
    }
    if (await copy(u, 'Link copied. It opens this list, and one press checks it.') && mine) count('list_send');
  }

  // ---- presses ----
  // A date field as the visitor leaves it: the year 27 is 2027; one half typed is no date, never the one it had before.
  function settleField(el) {
    var f = el.getAttribute && el.getAttribute('data-f'), r = f && f !== 'h' && byEl(el);
    if (!r) return;
    if (/^00\d\d-/.test(el.value)) { el.value = '20' + el.value.slice(2); el.dispatchEvent(new Event('input', { bubbles: true })); }
    else if (el.validity.badInput || (el.value && el.value < '2000')) { r[f] = ''; r.s = ''; r.a = null; save(); sums(); goWords(); }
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
    save(); sums(); goWords();
    if (priced1) S.rows.forEach(function (x) { if (x !== r && x.s === 'ok') draw(x); });   // "lowest of the 3 for these dates" may be another now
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
    if (back) { var b = document.createElement('button'); b.type = 'button'; b.className = 'tl-plain'; b.textContent = 'Put my text back'; b.addEventListener('click', putBack); m.appendChild(document.createTextNode(' ')); m.appendChild(b); }
  }
  function tall() { var t = $('tl-text'); t.style.height = ''; if (fresh && t.value && t.scrollHeight > t.clientHeight) t.style.height = Math.min(t.scrollHeight + 2, 280) + 'px'; }   // what we read stands in sight, up to about ten lines
  function putBack() { if (adultsWas) setParty(adultsWas); adultsWas = 0; $('tl-text').value = before; tall(); pairShown(true); text0 = before; kept = null; before = ''; tell(''); $('tl-text').focus(); }
  var fits = function (r) { return ready(r) && between(r.i, r.o) <= 30; };
  function readBox() {
    var v = $('tl-text').value, i = $('tl-pin').value, o = $('tl-pout').value;
    var L;
    if (kept && kept.text === v) { L = kept.L.map(function (x) { return { h: x.h, i: x.on ? i : x.i, o: x.on ? o : x.o }; }); L.gone = kept.gone || ''; return L; }
    L = readList(v, i, o, false);   // the text's own dates first; a line without any then takes the pair beside the box
    L.forEach(function (x) { if (!x.i && !x.o && !x.odd) { x.i = i; x.o = o; } });
    return L;
  }
  // A line's own dates as people write them, and as this page reads them back: May 3-6, 2027 | May 30 - Jun 2, 2027.
  var MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function nights(i, o) {
    var a = i.split('-').map(Number), b = o.split('-').map(Number), d = function (x) { return MON3[x[1] - 1] + ' ' + x[2]; };
    return d(a) + (a[0] !== b[0] ? ', ' + a[0] : '') + (a[0] === b[0] && a[1] === b[1] ? '-' + b[2] : ' - ' + d(b)) + ', ' + b[0];
  }
  // Links in the text: what they could not give, or hold and this page does not check. And their adults, when the text says no number and the visitor chose none.
  var NOHOTEL = 'We found no hotel in that text. One hotel on each line, please.';
  function linkText(L, part) { var x = L.links ? linkSaid(L, { adults: S.adults, day: function (d) { return MON3[+d.slice(5, 7) - 1] + ' ' + +d.slice(8) + ', ' + d.slice(0, 4); } }, part) : ''; return x && ' ' + x; }
  function goneText(L) { return L.gone !== undefined ? L.gone : [leftSaid(L), linkText(L, 'gone').trim()].filter(Boolean).join(' '); }
  function partyOf(L, text) { var n = party(L.plain || text); if (!n && L.links && !ownAdults) n = linkAdults(L); return n > 6 ? 0 : n; }
  function noHotels(L) { return linkText(L).trim() || NOHOTEL; }
  // The pair of dates stands there for lines without their own; when every line has its own there is nothing for it to say.
  function pairShown(on) { $('tl-pin').parentNode.parentNode.hidden = !on; }
  function allDated(v) { return v.split('\n').every(function (x) { var r1 = x.trim() && readLine(x); return !r1 || (r1.i && r1.o); }); }
  // "January 15 to 17, 4 adults": a check for 2 would show the wrong price. Only when the text says one number of adults, or of guests in a line that names no hotel.
  function party(text) {
    var n = 0, two = false;
    text.split('\n').forEach(function (l) {
      var m = /(?:^|[^\d.,$\u20ac\u00a3-])([1-9]\d?|one|two|three|four|five|six)\s+adults?\b/i.exec(l) || (!readOne(l).h && /(?:^|[^\d.,$\u20ac\u00a3-])([1-9]\d?|one|two|three|four|five|six)\s+(?:guests?|people|persons?|ppl|pax|travell?ers?)\b/i.exec(l)), k = m && (+m[1] || NUM.indexOf(m[1].toLowerCase()) + 1);
      if (k && n && k !== n) two = true; if (k) n = k;
    });
    return two || n > 6 ? 0 : n;
  }
  function setParty(n) { S.adults = n; $('tl-adults').value = String(n); }
  // Writes what was read back into the box, one hotel on a line. True: the box now shows something else than before, so the visitor looks first.
  function clean1(L) {
    var t = $('tl-text'), was = t.value, i = $('tl-pin').value, o = $('tl-pout').value, dated = L.some(function (x) { return x.i !== i || x.o !== o || x.by; });
    var flat = function (x) { return x.split('\n').map(function (y) { return y.trim(); }).filter(Boolean).join('\n'); };
    if (dated && sameNights(L)) { i = L[0].i; o = L[0].o; $('tl-pin').value = i; $('tl-pout').value = o; chose = true; len0 = nightsOf(i, o); }
    var text = L.map(function (x) { return x.h + (x.i === i && x.o === o ? '' : ', ' + nights(x.i, x.o)); }).join('\n');
    pairShown(L.some(function (x) { return x.i === i && x.o === o; }));
    kept = { text: text, L: L.map(function (x) { return { h: x.h, i: x.i, o: x.o, on: x.i === i && x.o === o }; }), gone: goneText(L) };
    if (flat(was) === text) { t.value = text0 = text; return false; }
    before = was; t.value = text0 = text; tall();
    var n = partyOf(L, was), all4 = n && n !== S.adults; if (all4) { adultsWas = S.adults; setParty(n); }
    var more = (L.left || []).length > 0 || (L.answer && L.links && L.links.mute.length > 0), D = L.filter(function (x) { return x.text || x.by; }), own = D.length && D.every(function (x) { return x.by === 'link'; });
    tell(L.length + (L.length === 1 ? ' hotel' : ' hotels') + ' found' + (dated ? ', with the dates in your ' + (!own ? 'text' : D.length > 1 ? 'links' : 'link') : '') + (all4 ? ', for ' + n + (n === 1 ? ' adult' : ' adults') : '') + '. ' + (more && !leftSaid(L) ? 'The rest is left out. ' : '') + (dated ? (L.length === 1 ? 'Look it' : 'Look them') + ' over, then press the button.' : 'Choose your dates, then press the button.') + (leftSaid(L) && ' ' + leftSaid(L)) + linkText(L), true, true);
    return true;
  }
  // The button on the empty page. True: the list is made and can be checked.
  function fromBox() {
    ['tl-pin', 'tl-pout'].forEach(settlePair);
    var t = $('tl-text'), i = $('tl-pin').value, o = $('tl-pout').value, stop = function (text, el) { tell(text); el.focus(); return false; };
    if (!t.value.trim()) return stop('Type or paste at least one hotel first.', t);
    var L = readBox();
    if (!L.length) return stop(noHotels(L), t);
    if (L.some(function (x) { return x.i === i && x.o === o; })) {
      if (!i || !o) return stop('Add both dates.', i ? $('tl-pout') : $('tl-pin'));
      if (i < ymd(new Date())) return stop('This check-in has passed. Pick new dates.', $('tl-pin'));
      if (o <= i) return stop('Check-out must be after check-in.', $('tl-pout'));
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
    while (a < w && v.charAt(a) === text0.charAt(a)) a++;
    while (z < w - a && v.charAt(v.length - 1 - z) === text0.charAt(text0.length - 1 - z)) z++;
    text0 = v;   // what came in at once: a word is typed, more is pasted
    if (kept && this.value !== kept.text) kept = null;
    if ($('tl-pin').parentNode.parentNode.hidden && !allDated(this.value)) pairShown(true);
    if (v.length - a - z <= 25) { if ($('tl-putmsg').textContent && !before) tell(''); return; }
    L = readBox();   // pasted, not typed
    if (!L.length) tell(noHotels(L));
    else if (L.every(fits)) { if (!clean1(L)) tell(''); }
    else tell(L.length + (L.length === 1 ? ' hotel' : ' hotels') + ' found. Press the button and look over the dates.' + (leftSaid(L) && ' ' + leftSaid(L)) + linkText(L), true);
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
    tell('Nothing is checked yet. Press the button for today\u2019s prices, or type your own hotels over these.', true, before);
    $('tl-go').scrollIntoView({ block: 'nearest', behavior: 'instant' }); $('tl-go').focus({ preventScroll: true });
  });
  $('tl-each').addEventListener('click', function () {
    var L = $('tl-text').value.trim() ? readBox() : [], i = $('tl-pin').value, o = $('tl-pout').value;
    if (L.length) { putBox(L); return; }
    S.rows = [row('', i, o)]; face(false); drawAll(); focusRow(S.rows[0]);
  });
  // Takes the text in the box into the list. Nothing is checked yet: the visitor sees each line as it was read first.
  function putBox(read1) {
    var L = read1 || readList($('tl-text').value, $('tl-pin').value, $('tl-pout').value, boxDates), had = {}, over = [], put = 0;
    if (!L.length) { tell(noHotels(L)); return false; }
    if (fresh) face(false);
    S.rows = S.rows.filter(function (r) { return r.h.trim(); });
    S.rows.forEach(function (r) { had[same(r)] = 1; });
    var n = L.links && !S.rows.length ? partyOf(L, '') : 0, all4 = n && n !== S.adults; if (all4) setParty(n);
    L.forEach(function (x) {
      if (had[same(x)]) return;
      if (S.rows.length >= MAX) { over.push([x.h, x.i, x.o].filter(Boolean).join(', ')); return; }
      had[same(x)] = 1; var r = add(x.h, x.i, x.o); put++; r.out = true;
      if (x.half) r.msg = 'Add the check-out: the link has only a check-in.';
      else if (!(x.i && x.o)) r.msg = 'Add both dates: we ' + (x.odd ? 'could not read them' : 'found none') + ' in your text.';
      else if (long(r)) { r.edit = true; r.msg = 'That is ' + between(r.i, r.o) + ' nights. Are these the right dates?'; }
    });
    S.guest = false;
    // What did not fit stays in the box, so nothing is lost without a word.
    tell(over.length ? 'A list holds ' + MAX + ' hotels. ' + (over.length === 1 ? 'This one' : 'These ' + over.length) + ' did not fit.' : '');
    $('tl-text').value = over.join('\n'); $('tl-box').hidden = !over.length; $('tl-paste').setAttribute('aria-expanded', String(!!over.length));
    var short = function (x) { x = x.replace(/\*\*|__|`/g, '').replace(/^[\s#>*-]+|[\s.:!,;]+$/g, ''); return '\u201c' + esc(x.length > 42 ? x.slice(0, 40).trim() + '\u2026' : x) + '\u201d'; };
    note = put ? put + (put === 1 ? ' hotel' : ' hotels') + ' added' + (all4 ? ', for ' + n + (n === 1 ? ' adult' : ' adults') : '') + '. Look over the names and dates, then ' + (S.team ? 'send the list to the families.' : 'press the button.') : 'These hotels are already in your list.';
    var left = (L.left || []).filter(function (x) { return !(L.lost || []).some(function (h) { return has(x, h); }); });   // those stand by name over the list
    if (L.answer && left.length > 3) note += ' The rest of the text is left out.';
    else if (left.length) note += ' Left out as no hotel: ' + left.slice(0, 3).map(short).join(', ') + (left.length > 3 ? ' and ' + (left.length - 3) + ' more lines' : '') + '.';
    gone = goneText(L); note += esc(linkText(L, 'rest'));
    save(); drawAll(); say(put + (put === 1 ? ' hotel' : ' hotels') + ' added.');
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
      r.msg = !r.h.trim() ? 'Type a hotel name first.' : !r.i || !r.o ? 'Add both dates for this hotel.' : r.i < ymd(new Date()) ? 'This check-in has passed. Pick new dates.' : r.o <= r.i ? 'Check-out must be after check-in.'
        : long(r) ? 'That is ' + between(r.i, r.o) + ' nights. Change the dates, or press the button again if they are right.' : '';
      if (r.msg) { r.edit = true; bad = bad || r; }
    });
    var can = S.rows.filter(function (r) { return ready(r) && !long(r); });
    can.forEach(function (r) { r.edit = false; });
    S.rows.forEach(function (r) { if (long(r)) r.sure = r.i + r.o; });
    if (!can.length) { drawAll(); if (bad) { focusRow(bad); say(bad.msg); } return; }
    var D = can.filter(due), W = D.length ? D : can;
    if (human(e)) {
      count('list_run'); if (W.length >= 3) count('list_run_many');
      if (began && !shownOnly()) count('list_run_fresh');   // the page was opened empty, and the hotels are the visitor's own
      if (W.some(function (r) { var l = S.seen[keyOf(r)]; return l && Date.now() - l.t > 6 * 36e5; })) count('list_again');
    }
    save(); run(W);
  });
  $('tl-stop').addEventListener('click', function () { stopNow = true; this.hidden = true; });
  $('tl-adults').addEventListener('change', function () { ownAdults = true; S.adults = Math.min(6, Math.max(1, parseInt(this.value, 10) || 2)); S.rows.forEach(function (r) { r.s = ''; r.a = null; r.was = null; }); save(); drawAll(); });
  $('tl-cur').addEventListener('change', function () { S.cur = this.value; S.rows.forEach(function (r) { r.s = ''; r.a = null; r.was = null; }); save(); drawAll(); });
  $('tl-copy').addEventListener('click', function () { copy(listText(), 'Copied, with the prices and the day they were checked.'); });
  // The confirmation goes into spam or junk at these four (the checker page holds the same table and says why; engine/trip-list-e2e.mjs compares them).
  var MAILS = [[/@(outlook|hotmail|live|msn)\.[a-z.]+$/i, 'Outlook', 'Junk Email', 'https://outlook.live.com/mail/0/junkemail'], [/@(yahoo\.(?!co\.jp$)[a-z.]+|ymail\.com|rocketmail\.com)$/i, 'Yahoo Mail', 'Spam', 'https://mail.yahoo.com/d/folders/6'], [/@(aol\.[a-z.]+|aim\.com)$/i, 'AOL Mail', 'Spam', 'https://mail.aol.com/d/folders/6'], [/@(icloud|me|mac)\.com$/i, 'iCloud Mail', 'Junk', 'https://www.icloud.com/mail/']];
  function junkStep(email) {
    var m = MAILS.filter(function (x) { return x[0].test(email); })[0]; if (!m) return ' If it is not in your inbox in a few minutes, look in your spam or junk folder and mark it as not spam.';
    count('web_junk_shown');
    return '<span id="tl-junk" class="tl-junk"><strong>One more step:</strong> in our own tests, ' + m[1] + ' put this email into its ' + m[2] + ' folder. Look there now and mark it as not ' + (m[2] === 'Spam' ? 'spam' : 'junk') + ', so the price alert reaches you too. <a id="tl-junkgo" class="ub-desk-only" href="' + m[3] + '" target="_blank" rel="noopener noreferrer">Open ' + m[1] + '</a></span>';
  }
  $('tl-watchsaid').addEventListener('click', function (e) { if (e.target.id === 'tl-junkgo') count('web_junk_open'); });
  $('tl-watch').addEventListener('submit', async function (e) {
    e.preventDefault();
    var mine = human(e), field = $('tl-email'), btn = $('tl-watchgo'), said = $('tl-watchsaid'), email = field.value.trim(), R = watchable(), a = null, ok = false;
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { field.setAttribute('aria-invalid', 'true'); said.textContent = 'Enter a valid email.'; field.focus(); return; }
    field.removeAttribute('aria-invalid'); btn.disabled = true; said.textContent = 'Setting up your watch\u2026';
    var body = { email: email, adults: S.adults, currency: S.cur, gl: (R[0].as && R[0].as.g) || gl, stays: R.map(function (r) { var s = { hotel: r.h, checkIn: r.i, checkOut: r.o }; if (r.s === 'none' && r.none) s.none = 1; return s; }) };
    if (S.card) body.ext = 1;   // the extension sent this list here: its emails earn nothing
    try { var r = await fetch(API + '/watch-list', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); a = await r.json(); ok = r.ok && a && !a.error; } catch (x) { ok = false; }
    btn.disabled = false;
    if (!ok) { said.textContent = a && typeof a.error === 'string' && /\.$/.test(a.error) ? a.error : 'Could not set the watch. Try again.'; return; }
    watchSet = listKey(R); if (mine && a.added) count('list_watch_set');
    $('tl-watchrow').hidden = true;
    said.innerHTML = '<strong>' + (a.already ? 'You already watch these hotels.' : a.added ? 'Watching ' + a.n + ' hotels.' : 'Your list is full.') + '</strong> ' + (a.left ? a.left + ' did not fit: one address can watch 30 hotels. ' : '') + (a.already ? '' : 'We write to ' + esc(email) + ' when one of them gets cheaper' + (unpriced(R) ? ' or gets its first price' : '') + ', at most once a day. ') +
      (a.confirmationSent ? 'A confirmation is on its way from alerts@underbook.co.' + junkStep(email) : 'Your confirmation came from alerts@underbook.co: every email from there has a link that stops the watch.');
    said.setAttribute('tabindex', '-1'); try { said.focus({ preventScroll: true }); } catch (x) { /* the words stand there */ }
  });
  if (canSend) $('tl-link').textContent = 'Send this list';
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
  if (sent.length > MAX) note = 'This link has ' + sent.length + ' hotels and a list holds ' + MAX + ', so the last ' + (sent.length - MAX) + ' are not here.';
  if (given.length) {
    if (ext || q.get('via') === 'ext') S.card = true;
    byMail = q.get('src') === 'mail';
    var mine = S.rows.map(same), theirs = given.map(function (r) { return same(r); });
    // Every stay of the link is in the visitor's own list already (a reload after adding more): that list stays.
    if (!theirs.every(function (k) { return mine.indexOf(k) >= 0; })) {
      if (mine.length && !S.guest && mine.some(function (k) { return theirs.indexOf(k) < 0; })) S.old = S.rows.map(function (r) { return [r.h, r.i, r.o]; });
      S.rows = given.map(function (r) { var x = row(r.h, r.i, r.o); x.out = !!r.o; if (x.edit) x.msg = 'Add both dates: we ' + (r.odd ? 'could not read them' : 'found none') + ' in the link.'; return x; }); S.guest = true;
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
  count('list_view');
  drawAll();
  // #paste opens the box for a whole list at once (the tournament page's "Make the team's list").
  if (location.hash === '#paste' && fresh) $('tl-text').focus();
  if (location.hash === '#paste' && $('tl-box').hidden) { $('tl-paste').click(); $('tl-box').scrollIntoView({ block: 'center', behavior: 'instant' }); }
  window.UBTripList = { readLine: readLine, readList: readList };
})();
