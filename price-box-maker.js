// price-box-maker.js: the maker on /price-comparison-widget-for-hotels (X244, 2026-12-23, the owner chat; docs/EXPERIMENTS.md).
// An owner types the hotel and its booking page, tries the box as a guest would, and then gets the line to paste. The code comes only after one answer
// that shows the hotel's own price: it carries two marks of the house the owner has just seen (the numbers in its address, the host of its website),
// so a box can never show another hotel's prices. The box itself is /box (scripts/price_box_app.js).
(function () {
  var form = document.getElementById('box-maker'); if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  // Our own look: ?ubask=test, or a tab opened with utm_source=fleet-check, until it is closed (app.js and ask.js know the same mark). Asked with dev=1, never counted.
  var TEST = /[?&]ubask=test\b/.test(location.search) || (function () { try { if (/[?&]utm_source=fleet-check\b/.test(location.search)) sessionStorage.setItem('ub_ours', '1'); return sessionStorage.getItem('ub_ours') === '1'; } catch (x) { return false; } })(), frame = null, now = null, filled = '';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };
  var one = function (s, n) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, n); };
  var LINK = 'class="text-ink underline decoration-accent decoration-2 underline-offset-2"';

  // One anonymous line for a press here, as the look-up for hotels counts its own (scripts/outreach_opens.py reads them). Never the hotel.
  function tell(what) {
    try {
      if (TEST || navigator.webdriver || /bot|crawl|spider|headless|preview|scan|monitor|python|curl|wget|inspectiontool/i.test(navigator.userAgent || '')) return;
      var from = ''; try { from = sessionStorage.getItem('ub_o') || ''; } catch (x) { from = ''; }
      fetch('https://firestore.googleapis.com/v1/projects/underbook-prod/databases/(default)/documents/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
        body: JSON.stringify({ fields: { type: { stringValue: 'install_click' }, source: { stringValue: 'hotel:box:make-' + what }, offer: { stringValue: (from || 'none').slice(0, 19) }, createdAt: { timestampValue: new Date().toISOString() } } }) }).catch(function () {});
    } catch (x) { /* ignore */ }
  }

  // The booking page as typed: https:// put in front when it is missing, null when it is no web address.
  function page(v) {
    v = one(v, 600); if (!v) return '';
    if (!/^[a-z][a-z0-9+.-]*:/i.test(v)) v = 'https://' + v;
    try { var u = new URL(v.replace(/\{\w+\}/g, '1')); return /^https?:$/.test(u.protocol) && /\.[a-z]{2,}$/i.test(u.hostname) && !u.username ? v : null; } catch (x) { return null; }
  }
  function query(mark) {
    var q = new URLSearchParams(), c = $('bm-color').value.replace('#', '').toLowerCase();
    q.set('h', now.h); if (now.b) q.set('b', now.b); if (one($('bm-match').value, 140)) q.set('m', one($('bm-match').value, 140));
    if (c !== '1f2937') q.set('c', c); if ($('bm-lang').value) q.set('l', $('bm-lang').value);
    if (mark && now.z) q.set('z', now.z); if (mark && now.w) q.set('w', now.w);
    return q;
  }
  function preview() {
    var q = query(false); q.set('t', '1'); if (TEST) q.set('ubask', 'test');
    frame = document.createElement('iframe'); frame.src = '/box?' + q.toString(); frame.title = 'The box as your guests see it';
    frame.style.cssText = 'display:block;width:100%;max-width:36rem;height:240px;border:0';
    $('bm-frame').textContent = ''; $('bm-frame').appendChild(frame); $('bm-try').hidden = false;
  }
  function code() {
    if (!now || !now.z && !now.w) return;
    var q = esc(query(true).toString()), name = esc(now.h.replace(/,.*$/, ''));
    $('bm-code').value = '<script async src="https://underbook.co/box.js" data-box="' + q + '"><\/script>';
    $('bm-iframe').value = '<iframe src="https://underbook.co/box?' + q + '" title="' + name + '" loading="lazy" style="display:block;width:100%;max-width:36rem;height:560px;border:0"></iframe>';
    $('bm-done').hidden = false;
    // "Shall we write to you when it does?" below the line starts with this hotel and its town; what the owner typed there stays.
    var f = document.querySelector('[data-ub-ask="for-hotels-box"] input[aria-label^="Hotel"]');
    if (f && (!f.value || f.value === filled)) { f.value = one(now.h, 100); filled = f.value; }
  }

  // What the owner has just seen, in one or two sentences, and what to do about it.
  function tellOwner(r) {
    var where = r.name ? 'We looked at <strong class="text-ink">' + esc(r.name) + '</strong>' + (r.address ? ', ' + esc(r.address) : '') + (r.site ? ' (' + esc(r.site) + ')' : '') + '. Not your hotel? Add the street or the town above. ' : '';
    if (r.k === 'low') return where + 'On this stay nobody is below your own price, and the box says so.';
    if (r.k === 'lower') return where + (r.less === 1 ? 'On this stay one site is below your own price' : 'On this stay ' + r.less + ' sites are below your own price') + ', and the box says that too: it never leaves a lower price out. Fill in what you tell your guests then, or go to the cause first: <a href="/how-to-trace-wholesale-hotel-rate-leaks" ' + LINK + '>where such a price comes from</a>.';
    if (r.k === 'alone') return where + 'Only your own website has a price for this stay. Try another stay to see the list.';
    if (r.k === 'noown') return where + 'Google\u2019s list has no price from your own website for this stay, so the box has nothing to put beside the others. Try another stay. If it stays that way, <a href="/hotel-website-missing-from-google-hotels#own-check" ' + LINK + '>look up why, free</a>: the box works as soon as your site is in the list.';
    if (r.k === 'uneven') return where + 'Your own website is in Google\u2019s list, but its price for this stay cannot be compared with the others. Try another stay.';
    if (r.k === 'none' || r.k === 'far') return where + 'Nobody has a price for this stay. Try dates when you are open.';
    if (r.k === 'limit') return 'Today\u2019s free look-ups are used up. Come back tomorrow, or write to <a href="mailto:hi@underbook.co?subject=Price%20box" ' + LINK + '>hi@underbook.co</a> and we make your box.';
    if (r.k === 'lost') return 'Google does not know a hotel by that name there. Type the name as Google shows it, then a comma and the town.' + (r.sugg && r.sugg.length ? ' Google offers: ' + r.sugg.slice(0, 4).map(function (s) { return '<button type="button" class="pb-pick" data-name="' + esc(s) + '">' + esc(s) + '</button>'; }).join(' ') : '');
    return 'We could not read the prices just now. Please press the button in the box again in a minute.';
  }

  window.addEventListener('message', function (e) {
    if (!frame || e.source !== frame.contentWindow || !e.data || e.data.ub !== 'box') return;
    if (e.data.h > 60 && e.data.h < 5000) frame.style.height = Math.ceil(e.data.h) + 'px';
    var r = e.data.r; if (!r || !now) return;
    $('bm-said').innerHTML = tellOwner(r); $('bm-said').hidden = false;
    [].forEach.call($('bm-said').querySelectorAll('[data-name]'), function (b) { b.addEventListener('click', function () { var t = $('bm-hotel').value.replace(/^[^,]*/, ''), n = b.getAttribute('data-name'); $('bm-hotel').value = n + (/,/.test(n) ? '' : t); start(); }); });
    if (r.k !== 'low' && r.k !== 'lower' && r.k !== 'alone') return;
    now.z = String(r.z || '').slice(0, 60); now.w = String(r.site || '').slice(0, 80);
    // An address without a number leaves the website and the name as marks (price_box_app.js, right()): then the line carries the name as Google writes it.
    if (!now.z && r.name) now.h = one(r.name.replace(/,/g, ' ') + (/,/.test(now.h) ? now.h.replace(/^[^,]*/, '') : ''), 120);
    code();
  });

  function start() {
    var h = one($('bm-hotel').value, 120), b = page($('bm-book').value), bad = h.length < 3 ? 'Type the hotel\u2019s name, a comma and its town.' : b === null ? 'That is no web address. Copy it from your own booking page, or leave it empty.' : '';
    $('bm-bad').textContent = bad; $('bm-bad').hidden = !bad;
    if (bad) { $(h.length < 3 ? 'bm-hotel' : 'bm-book').focus(); return; }
    now = { h: h, b: b, z: '', w: '' };
    $('bm-done').hidden = true; $('bm-said').hidden = true; preview(); tell('start');
    var y = $('bm-try').getBoundingClientRect(); if (y.top < 0 || y.top > window.innerHeight * 0.6) $('bm-try').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); start(); });
  // The words for a lower price, the color and the language can change after the first look: the code and the frame follow, the house stays confirmed.
  // The sentence follows half a second after the last letter and never while the owner is in the frame: a field that has changed says so only when it is
  // left, so the press on the box's button would have put a new frame under the pointer and been lost.
  var typing = 0;
  ['bm-color', 'bm-lang'].forEach(function (id) { $(id).addEventListener('change', function () { if (!now) return; preview(); code(); }); });
  $('bm-match').addEventListener('input', function () { if (!now) return; code(); clearTimeout(typing); typing = setTimeout(function () { if (document.activeElement !== frame) preview(); }, 500); });
  ['bm-hotel', 'bm-book'].forEach(function (id) { $(id).addEventListener('input', function () { $('bm-done').hidden = true; }); });
  [['bm-copy', 'bm-code', 'copy'], ['bm-copy2', 'bm-iframe', 'copy-frame']].forEach(function (c) {
    $(c[0]).addEventListener('click', async function () {
      var t = $(c[1]), b = this, w = b.getAttribute('data-word') || b.textContent, ok = false; b.setAttribute('data-word', w);
      try { await navigator.clipboard.writeText(t.value); ok = true; } catch (x) { t.focus(); t.select(); try { ok = document.execCommand('copy'); } catch (y) { ok = false; } }
      b.textContent = ok ? 'Copied' : 'Press Ctrl or \u2318 and C'; setTimeout(function () { b.textContent = w; }, 4000); tell(c[2]);
    });
  });
  try { var P = new URLSearchParams(location.search), hq = one(P.get('hotel'), 120), bq = one(P.get('book'), 600); if (hq) $('bm-hotel').value = hq; if (bq && page(bq)) $('bm-book').value = bq; } catch (x) { /* ignore */ }
  form.hidden = false;
  if (location.hash === '#make') $('make').scrollIntoView();
})();
