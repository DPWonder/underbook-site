/* One line in their words (2026-11-26, the owner; docs/USER_QUESTIONS.md "One line in their words").
 *
 * Why: in the 3 days to 11/26 no stranger said a word to Underbook: no reply at hi@, 0 store reviews (Chrome, Edge,
 * Firefox, App Store), and the one-tap question on the checker answered 0 of 12 times. A tap is a count, not words.
 * This puts one question with a one-line box on the pages where people decide: the homepage (not adding it today?),
 * the welcome page every install opens (what made you add it?), the page Chrome opens after a removal (what happened?)
 * and the Black Friday page. Markup: <div data-ub-ask="<page id>" data-q="<question>"></div>; this script fills it.
 *
 * What is sent, and only after the visitor types at least 2 characters and presses Send: the words (up to 300
 * characters), the page id, the browser's language and the time, to the write-only Firestore collection `words`
 * (firestore.rules: no other field is accepted, nobody can read it from the web). No email, no id, no cookie.
 * Read with: python3 scripts/words_read.py
 *
 * Not drawn: on a translated page (i18n.js language other than English; the question is English only for now), for a
 * browser that says it is automated (navigator.webdriver), or once this browser has sent an answer on that page.
 * ?ubask=test draws it anyway and files the line under "test:<page id>" so our own checks never count as strangers.
 *
 * 2026-11-30 (the owner chat, on the operator's suggestion): a box marked data-ub-ask-wait is not drawn on page load. The
 * page draws it at the moment it means, with window.ubAsk('<page id>'), which returns the box or null (same rules as above:
 * not on a translated page, not for an automated browser, not once this browser has answered there). The checker uses it
 * right under a result that shows a lower price, the step where most people stop.
 *
 * 2026-11-30 (outside review NORTHSTAR.md, /for-hotels: "one unstructured text box"): data-fields="A|B|C" (at most 4)
 * draws one box per field instead of the one line; each must have 2 characters or more, a field named with "email" is
 * an email box, and what is sent is still the one text field, "A: ... | B: ... | C: ...", up to 300 characters. *
 * 2026-12-12 (web-checks owner, X165): data-any-lang lets a box with data-chips draw on a translated page too, as the
 * question and its one-tap answers only (no line, no small print): data-q-<lang> and data-chips-<lang> (lang as i18n.js
 * names it, lower case, e.g. data-q-pt-br) give the words; without both, nothing is drawn in that language. A tap files
 * the ENGLISH answer at the same place in data-chips, with the browser's language, so every line reads the same way;
 * data-thanks-<lang> replaces the answers after the tap. First use: the welcome page every install opens (16 of 26
 * installs in the 7 days to 12/11 were browsers not set to English, and they never saw a question).
 */
(function () {
  var URL = 'https://firestore.googleapis.com/v1/projects/underbook-prod/databases/(default)/documents/words';
  var TEST = /[?&]ubask=test\b/.test(location.search);

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (x) { return null; } }

  function el(tag, css, text) {
    var e = document.createElement(tag);
    if (css) e.setAttribute('style', css);
    if (text) e.textContent = text;
    return e;
  }

  function draw(host) {
    var id = (host.getAttribute('data-ub-ask') || 'page').slice(0, 30);
    var q = host.getAttribute('data-q') || 'Anything you want to tell us? One line is plenty.';
    // Optional per-page words (2026-11-26, /for-hotels): data-ph placeholder, data-small small print, data-thanks reply.
    var ph = host.getAttribute('data-ph') || 'One line is plenty';
    var smallText = host.getAttribute('data-small') || 'No email needed. We keep only the words you send, and we read every one (';
    var thanks = host.getAttribute('data-thanks') || 'Thank you. We read every line, and this one goes to the person who decides what to change.';
    // data-btn (2026-11-30, outside review LOOK.md, /for-hotels): the button's words; "Send" when not given.
    var btnText = (host.getAttribute('data-btn') || 'Send').slice(0, 40);
    var fields = (host.getAttribute('data-fields') || '').split('|').map(function (f) { return f.trim(); }).filter(Boolean).slice(0, 4);
    var tl = pageLang();
    var other = tl !== 'en' && host.hasAttribute('data-any-lang');
    if (other) {
      // X165: a translated page draws only the question and its taps, in that language, or nothing.
      q = host.getAttribute('data-q-' + tl) || '';
      if (!q || !host.getAttribute('data-chips-' + tl) || fields.length) return;
    }
    if (!TEST && store('ub_ask_' + id) && !other) return;

    var box = el('div', 'border:1px solid #e7e5e4;background:#fff;border-radius:16px;padding:16px 20px;max-width:42rem;margin:0 auto;');
    var p = el('p', 'margin:0 0 10px;color:#334155;font-weight:600;', q);
    var form = el('form', 'display:flex;gap:8px;flex-wrap:wrap;margin:0;');
    var input = el('input', 'flex:1 1 220px;min-width:0;padding:10px 12px;border:1px solid #78716c;border-radius:12px;font-size:16px;');
    input.type = 'text';
    input.maxLength = 300;
    input.autocomplete = 'off';
    input.placeholder = ph;
    input.setAttribute('aria-label', q);
    var boxes = fields.map(function (f) {
      var b = el('input', 'flex:1 1 100%;min-width:0;padding:10px 12px;border:1px solid #78716c;border-radius:12px;font-size:16px;');
      b.type = /email/i.test(f) ? 'email' : 'text';
      b.maxLength = 100;
      b.autocomplete = /email/i.test(f) ? 'email' : 'off';
      b.placeholder = f;
      b.setAttribute('aria-label', f);
      return b;
    });
    // ?hotel= (2026-12-01, Lighthouse teardown play 1): the checker's line for the hotel itself hands over the hotel it
    // checked, so a field whose name starts with "Hotel" starts filled with it (the visitor can change it). Nothing is sent
    // until the visitor presses the button, the same as before.
    try {
      var hq = (new URLSearchParams(location.search).get('hotel') || '').replace(/\s+/g, ' ').trim().slice(0, 100);
      if (hq) for (var hi = 0; hi < boxes.length; hi++) { if (/^hotel/i.test(fields[hi]) && !boxes[hi].value) boxes[hi].value = hq; }
    } catch (x) {}
    var btn = el('button', 'padding:10px 18px;border:0;border-radius:12px;background:#0f172a;color:#fff;font-weight:600;font-size:16px;cursor:pointer;', btnText);
    btn.type = 'submit';
    var small = el('p', 'margin:8px 0 0;font-size:12px;color:#64748b;');
    small.appendChild(document.createTextNode(smallText));
    var a = el('a', 'color:inherit;text-decoration:underline;', 'privacy');
    a.href = '/privacy';
    small.appendChild(a);
    small.appendChild(document.createTextNode(').'));
    var msg = el('p', 'margin:8px 0 0;font-size:14px;color:#047857;');
    msg.setAttribute('role', 'status');
    msg.setAttribute('aria-live', 'polite');
    if (boxes.length) { for (var bi = 0; bi < boxes.length; bi++) form.appendChild(boxes[bi]); } else form.appendChild(input);
    form.appendChild(btn);
    box.appendChild(p);
    // data-chips="A|B|C|D" (2026-12-07, web-checks owner; docs/USER_QUESTIONS.md): up to 4 one-tap answers above the line.
    // A tap sends "tap: <answer>" at once (same collection, same fields), the answers give way to a thank-you, and the line
    // stays for anyone who wants to say more in their own words. Once tapped in this browser the answers are not drawn again.
    var chips = (host.getAttribute('data-chips') || '').split('|').map(function (c) { return c.trim(); }).filter(Boolean).slice(0, 4);
    var shown = chips;
    if (other) {
      shown = (host.getAttribute('data-chips-' + tl) || '').split('|').map(function (c) { return c.trim(); }).filter(Boolean).slice(0, chips.length);
      if (shown.length !== chips.length || (!TEST && store('ub_ask_tap_' + id))) return;
    }
    if (chips.length && !boxes.length && (TEST || !store('ub_ask_tap_' + id))) {
      var row = el('div', 'display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px;');
      var tapped = false;
      chips.forEach(function (c, ci) {
        var b = el('button', 'padding:9px 14px;border:1px solid #d6d3d1;border-radius:12px;background:#fafaf9;color:#0f172a;font-weight:600;font-size:15px;cursor:pointer;text-align:left;', shown[ci]);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (tapped) return;
          tapped = true;
          var body = JSON.stringify({ fields: {
            text: { stringValue: ('tap: ' + c).slice(0, 300) },
            page: { stringValue: (TEST ? 'test:' : '') + id },
            lang: { stringValue: String(navigator.language || '').slice(0, 12) },
            createdAt: { timestampValue: new Date().toISOString() },
          } });
          fetch(URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body }).then(function (r) {
            if (r.ok) store('ub_ask_tap_' + id, '1');
          }).catch(function () {});
          row.remove();
          if (other) { p.textContent = host.getAttribute('data-thanks-' + tl) || '\u2713'; return; }
          p.textContent = 'Thank you. Anything to add in your own words? One line is plenty.';
          input.placeholder = 'Optional';
          // data-chip-next="<answer>|<link>|<link words>" (2026-12-10, web-checks owner): the tapped answer leads on in one
          // press. First use: the home phone ask's "A hotel I already booked" opens the booked-stay price watch (a he-IL
          // stranger tapped it on 12/09 and was shown only a thank-you). Entries are separated by ";;".
          (host.getAttribute('data-chip-next') || '').split(';;').forEach(function (n) {
            var f = n.split('|');
            if (f.length < 3 || f[0].trim() !== c || !/^\/[a-z0-9\-\/?=&_]*$/i.test(f[1].trim())) return;
            var go = el('a', 'display:inline-block;margin:0 0 10px;padding:11px 16px;border-radius:12px;background:#10b981;color:#0a0a0a;font-weight:700;font-size:15px;text-decoration:none;', f[2].trim());
            go.href = f[1].trim();
            go.setAttribute('data-ask-next', id);
            box.insertBefore(go, form);
          });
        });
        row.appendChild(b);
      });
      box.appendChild(row);
    }
    if (!other) {
      box.appendChild(form);
      box.appendChild(small);
      box.appendChild(msg);
    }
    host.appendChild(box);
    host.hidden = false;

    var busy = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = (input.value || '').replace(/\s+/g, ' ').trim().slice(0, 300);
      if (boxes.length) {
        var parts = [];
        for (var fi = 0; fi < boxes.length; fi++) {
          var v = (boxes[fi].value || '').replace(/\s+/g, ' ').trim();
          if (v.length < 2) { boxes[fi].focus(); return; }
          parts.push(fields[fi] + ': ' + v);
        }
        text = parts.join(' | ').slice(0, 300);
      }
      if (text.length < 2) { input.focus(); return; }
      if (busy) return;
      busy = true;
      btn.disabled = true;
      var lang = String(navigator.language || '').slice(0, 12);
      var body = JSON.stringify({ fields: {
        text: { stringValue: text },
        page: { stringValue: (TEST ? 'test:' : '') + id },
        lang: { stringValue: lang },
        createdAt: { timestampValue: new Date().toISOString() },
      } });
      fetch(URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          store('ub_ask_' + id, '1');
          form.remove();
          small.remove();
          msg.textContent = thanks;
        })
        .catch(function () {
          busy = false;
          btn.disabled = false;
          msg.style.color = '#b45309';
          msg.textContent = '';
          msg.appendChild(document.createTextNode('That did not send. You can '));
          var m = el('a', 'color:inherit;text-decoration:underline;', 'email it to hi@underbook.co');
          m.href = 'mailto:hi@underbook.co?subject=' + encodeURIComponent('A line about Underbook') + '&body=' + encodeURIComponent(text);
          msg.appendChild(m);
          msg.appendChild(document.createTextNode(' instead.'));
        });
    });
  }

  // The page's language as i18n.js shows it, lower case ('en' when the page is English or i18n.js is not on it).
  function pageLang() {
    return String((window.UBI18N && UBI18N.lang) || 'en').toLowerCase();
  }

  function allowed(host) {
    if (navigator.webdriver && !TEST) return false;
    if (pageLang() !== 'en' && !TEST && !(host && host.hasAttribute('data-any-lang'))) return false;
    return true;
  }

  function start() {
    var hosts = document.querySelectorAll('[data-ub-ask]');
    for (var i = 0; i < hosts.length; i++) { if (!hosts[i].hasAttribute('data-ub-ask-wait') && allowed(hosts[i])) { try { draw(hosts[i]); } catch (x) {} } }
  }

  window.ubAsk = function (id) {
    try {
      var host = document.querySelector('[data-ub-ask="' + String(id).replace(/[^a-z0-9-]/gi, '') + '"]');
      if (!host || !allowed(host)) return null;
      if (!host.firstChild) draw(host);
      return host.firstChild ? host : null;
    } catch (x) { return null; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
