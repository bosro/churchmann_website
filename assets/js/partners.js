/* "Our partners" marquee for churchmann.org
 * Shows the names of the churches on Churchmann, scrolling nicely. Names come from the public function
 * get_partner_churches (see partners.sql), which returns names only. Hide a church with hide_from_partners = true.
 * Usage: put  <div data-partners></div>  where you want it, and load this script once. If anything fails the
 * section simply does not appear, so the page never breaks.
 * The anon key below is the PUBLIC key (the same one in pricing-live.js and the web app); it is safe in the browser.
 */
(function () {
  'use strict';
  var SUPABASE_URL = 'https://huiglhqqqtcowsvurqxu.supabase.co';
  var ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh1aWdsaHFxcXRjb3dzdnVycXh1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk5NjI2ODMsImV4cCI6MjA4NTUzODY4M30.yBmoQu06kGS-oAx3H0JisI6vkjEeEJchHfQMA9ZahOY';
  var CACHE_KEY = 'cm_partners_v1', CACHE_MS = 10 * 60 * 1000;
  var SPEED = 80; // pixels per second

  var hosts = document.querySelectorAll('[data-partners]');
  if (!hosts.length) return;

  // stylesheet (same folder layout as this script)
  (function ensureAssets() {
    if (!document.querySelector('link[href*="partners.css"]')) {
      var src = (document.currentScript && document.currentScript.src) || '';
      var href = src ? src.replace(/\/js\/[^\/?#]*(\?.*)?$/, '/css/partners.css?v=1') : '/assets/css/partners.css?v=1';
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l);
    }
    if (!document.querySelector('link[href*="Playfair+Display"]')) {
      var f = document.createElement('link'); f.rel = 'stylesheet';
      f.href = 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,900;1,900&display=swap';
      document.head.appendChild(f);
    }
  })();

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text; // textContent: a church name can never inject HTML
    return e;
  }

  function fill(names, min) { // repeat the list until it is long enough to scroll without gaps
    var out = names.slice();
    while (out.length < min) out = out.concat(names);
    return out;
  }

  function row(names, reverse) {
    var wrap = el('div', 'pt-row' + (reverse ? ' pt-rev' : ''));
    var track = el('div', 'pt-track');
    var base = fill(names, 8);
    if (reverse) base = base.slice(Math.floor(base.length / 2)).concat(base.slice(0, Math.floor(base.length / 2))).reverse();
    for (var copy = 0; copy < 2; copy++) {          // two identical halves = seamless loop
      var half = el('div', 'pt-half');
      if (copy === 1) half.setAttribute('aria-hidden', 'true');
      base.forEach(function (n, i) {
        var item = el('span', 'pt-item pt-c' + (i % 3));
        item.appendChild(el('i', 'pt-dot', '✦'));
        item.appendChild(el('b', null, n));
        half.appendChild(item);
      });
      track.appendChild(half);
    }
    wrap.appendChild(track);
    return wrap;
  }

  function render(names) {
    names = (names || []).filter(function (n) { return typeof n === 'string' && n.trim(); });
    if (!names.length) return;
    var n = names.length;
    hosts.forEach(function (host) {
      host.innerHTML = '';
      var sec = el('section', 'pt-wrap');
      sec.setAttribute('aria-label', 'Churches using Churchmann');
      var head = el('div', 'pt-head');
      head.appendChild(el('span', 'pt-eyebrow', 'Our partners'));
      var h = el('h2', 'pt-title');
      h.appendChild(document.createTextNode('Churches already growing with '));
      h.appendChild(el('em', null, 'Churchmann'));
      head.appendChild(h);
      head.appendChild(el('p', 'pt-sub', (n === 1 ? '1 church trusts' : n + ' churches trust') + ' Churchmann with their members, giving and communication.'));
      sec.appendChild(head);
      // a short list is shown once per row; a long list is split over two rows going opposite ways
      if (n >= 10) {
        var mid = Math.ceil(n / 2);
        sec.appendChild(row(names.slice(0, mid), false));
        sec.appendChild(row(names.slice(mid), true));
      } else {
        sec.appendChild(row(names, false));
      }
      host.appendChild(sec);
      // speed depends on how long the line is, so short and long lists both move at a comfortable pace
      requestAnimationFrame(function () {
        sec.querySelectorAll('.pt-track').forEach(function (t) {
          var half = t.firstChild ? t.firstChild.scrollWidth : 0;
          if (half > 0) t.style.animationDuration = Math.max(20, Math.round(half / SPEED)) + 's';
        });
      });
    });
  }

  try {
    var c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
    if (c && Date.now() - c.t < CACHE_MS && Array.isArray(c.names) && c.names.length) { render(c.names); return; }
  } catch (e) {}
  fetch(SUPABASE_URL + '/rest/v1/rpc/get_partner_churches', {
    method: 'POST',
    headers: { apikey: ANON_KEY, Authorization: 'Bearer ' + ANON_KEY, 'Content-Type': 'application/json' },
    body: '{}'
  }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (names) {
      if (!Array.isArray(names) || !names.length) return;
      try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), names: names })); } catch (e) {}
      render(names);
    })
    .catch(function () { /* section stays hidden */ });
})();
