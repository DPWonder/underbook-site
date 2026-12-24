// Underbook's price box for hotel websites: https://underbook.co/price-comparison-widget-for-hotels
// One line on the hotel's page loads this. It sets one frame where the line stands and gives it the height its content needs. It reads nothing on the
// page but its language, keeps nothing and loads nothing else. The frame loads when a guest scrolls near it.
(function () {
  // Its own line is the script that is running. A speed plugin may run this text from a script of its own: then it is the first line not done yet.
  var s = document.currentScript, L = document.querySelectorAll('script[data-box]'), i;
  if (!s || !s.getAttribute('data-box')) for (s = null, i = 0; !s && i < L.length; i++) if (!L[i].getAttribute('data-done')) s = L[i];
  if (!s || s.getAttribute('data-done')) return;
  s.setAttribute('data-done', '1');
  var q = s.getAttribute('data-box'), f = document.createElement('iframe'), lang = (document.documentElement.lang || '').slice(0, 2).toLowerCase(), name = '';
  if (/^[a-z]{2}$/.test(lang) && !/(^|&)l=/.test(q)) q += '&l=' + lang;
  try { name = (new URLSearchParams(q).get('h') || '').replace(/,.*$/, ''); } catch (x) { name = ''; }
  f.src = 'https://underbook.co/box?' + q;
  f.title = name || 'Underbook'; f.loading = 'lazy'; f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.style.cssText = 'display:block;width:100%;max-width:36rem;height:240px;border:0';
  window.addEventListener('message', function (e) {
    if (e.source === f.contentWindow && e.data && e.data.ub === 'box' && e.data.h > 60 && e.data.h < 5000) f.style.height = Math.ceil(e.data.h) + 'px';
  });
  function put() {
    var at = document.getElementById('underbook-box');
    if (at) at.appendChild(f); else if (s.parentNode && s.parentNode !== document.head) s.parentNode.insertBefore(f, s.nextSibling);
  }
  if (s.parentNode === document.head && document.readyState === 'loading') document.addEventListener('DOMContentLoaded', put); else put();
})();
