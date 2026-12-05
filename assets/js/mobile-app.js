/* "Get the Churchmann app" section for churchmann.org
 * Usage: put  <div data-mobile-app></div>  where you want it, and load this script once.
 *
 * WHEN THE APP IS ON THE STORES: paste the two links below. The "Coming soon" badges and the email box
 * switch to real download buttons by themselves. Leave a link empty to keep "Coming soon" for that store.
 */
(function () {
  'use strict';
  var IOS_URL = '';       // e.g. 'https://apps.apple.com/gh/app/churchmann/id1234567890'
  var ANDROID_URL = '';   // e.g. 'https://play.google.com/store/apps/details?id=org.churchmann.app'

  var SUPABASE_URL = 'https://huiglhqqqtcowsvurqxu.supabase.co';
  var ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh1aWdsaHFxcXRjb3dzdnVycXh1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk5NjI2ODMsImV4cCI6MjA4NTUzODY4M30.yBmoQu06kGS-oAx3H0JisI6vkjEeEJchHfQMA9ZahOY'; // PUBLIC anon key (same as pricing-live.js); safe in the browser
  var PRICING = '/pricing.html';
  var DONE_KEY = 'cm_app_waitlist_done';

  var SCRIPT_SRC = (document.currentScript && document.currentScript.src) || '';
  var SHOT = SCRIPT_SRC ? SCRIPT_SRC.replace(/\/js\/[^\/?#]*(\?.*)?$/, '/images/app-home.jpg?v=1') : '/assets/images/app-home.jpg?v=1';

  var hosts = document.querySelectorAll('[data-mobile-app]');
  if (!hosts.length) return;

  (function ensureAssets() {
    if (!document.querySelector('link[href*="mobile-app.css"]')) {
      var src = (document.currentScript && document.currentScript.src) || '';
      var href = src ? src.replace(/\/js\/[^\/?#]*(\?.*)?$/, '/css/mobile-app.css?v=1') : '/assets/css/mobile-app.css?v=1';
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
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }

  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M5 20h14"/></svg>';

  function store(kind, url) {
    var live = !!url;
    var node = el(live ? 'a' : 'span', 'ma-store' + (live ? '' : ' ma-soon'));
    if (live) { node.href = url; node.target = '_blank'; node.rel = 'noopener'; }
    var ic = el('span', 'ma-ic'); ic.innerHTML = ICON; // fixed internal markup, no user text
    node.appendChild(ic);
    var tx = el('span', 'ma-tx');
    tx.appendChild(el('small', null, live ? (kind === 'ios' ? 'Download on the' : 'Get it on') : 'Coming soon to'));
    tx.appendChild(el('b', null, kind === 'ios' ? 'App Store' : 'Google Play'));
    node.appendChild(tx);
    return node;
  }

  function mock(s) { // simple CSS fallback if the screenshot cannot load
    s.classList.add('ma-fallback');
    s.appendChild(el('div', 'ma-hi', 'Churchmann'));
    s.appendChild(el('div', 'ma-name', 'Home'));
    [['Active members', '78'], ['Attendance', 'This month'], ['Giving', 'This month']].forEach(function (r) {
      var row = el('div', 'ma-row');
      row.appendChild(el('small', null, r[0]));
      row.appendChild(el('span', null, r[1]));
      s.appendChild(row);
    });
  }

  function phone() {
    var p = el('div', 'ma-phone'); p.setAttribute('aria-hidden', 'true');
    var s = el('div', 'ma-screen');
    s.appendChild(el('div', 'ma-notch'));
    var img = el('img', 'ma-shot'); img.alt = ''; img.decoding = 'async'; img.src = SHOT;
    img.addEventListener('error', function () { s.removeChild(img); mock(s); });
    s.appendChild(img);
    p.appendChild(s);
    return p;
  }

  function form(box) {
    var f = el('form', 'ma-form'); f.noValidate = true;
    var lab = el('label', 'ma-lab', 'Get notified the day it launches'); lab.setAttribute('for', 'ma-email');
    var row = el('div', 'ma-frow');
    var inp = el('input'); inp.type = 'email'; inp.id = 'ma-email'; inp.placeholder = 'Your email address'; inp.autocomplete = 'email'; inp.maxLength = 200; inp.required = true;
    var hp = el('input', 'ma-hp'); hp.type = 'text'; hp.tabIndex = -1; hp.autocomplete = 'off'; hp.setAttribute('aria-hidden', 'true'); hp.name = 'website'; // bots fill this, people never see it
    var btn = el('button', 'ma-btn', 'Notify me'); btn.type = 'submit';
    row.appendChild(inp); row.appendChild(btn);
    var msg = el('p', 'ma-msg'); msg.setAttribute('role', 'status');
    f.appendChild(lab); f.appendChild(row); f.appendChild(hp); f.appendChild(msg);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      msg.className = 'ma-msg'; msg.textContent = '';
      if (hp.value) { msg.textContent = 'Thank you! We will email you.'; return; }
      var email = inp.value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { msg.className = 'ma-msg ma-err'; msg.textContent = 'Please enter a valid email address.'; return; }
      btn.disabled = true; btn.textContent = 'Sending…';
      fetch(SUPABASE_URL + '/rest/v1/rpc/join_app_waitlist', {
        method: 'POST',
        headers: { apikey: ANON_KEY, Authorization: 'Bearer ' + ANON_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_email: email })
      }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (d) {
          if (d && d.success) {
            try { localStorage.setItem(DONE_KEY, '1'); } catch (x) {}
            f.innerHTML = ''; f.appendChild(el('p', 'ma-thanks', 'Thank you! We will email you the moment the app is ready.'));
          } else { throw new Error((d && d.error) || 'failed'); }
        })
        .catch(function (err) {
          btn.disabled = false; btn.textContent = 'Notify me';
          msg.className = 'ma-msg ma-err';
          msg.textContent = (err && /valid|later/i.test(err.message)) ? err.message : 'Sorry, that did not go through. Please try again.';
        });
    });
    return f;
  }

  hosts.forEach(function (host) {
    host.innerHTML = '';
    var sec = el('section', 'ma-wrap'); sec.id = host.id || 'mobile-app';
    sec.setAttribute('aria-label', 'Churchmann mobile app');
    var inner = el('div', 'ma-in');
    var copy = el('div', 'ma-copy');
    copy.appendChild(el('span', 'ma-eyebrow', 'Mobile app'));
    var h = el('h2', 'ma-title');
    h.appendChild(document.createTextNode('Run your church, '));
    h.appendChild(el('em', null, 'from your pocket'));
    copy.appendChild(h);
    copy.appendChild(el('p', 'ma-sub', 'Add members, take attendance, record giving and message your congregation from anywhere, with your numbers always one tap away.'));
    var ul = el('ul', 'ma-list');
    ['See members, attendance and giving at a glance', 'Add a new member in seconds', 'Take attendance and record giving on the spot', 'Send messages to your congregation'].forEach(function (t) { ul.appendChild(el('li', null, t)); });
    copy.appendChild(ul);
    var stores = el('div', 'ma-stores');
    stores.appendChild(store('ios', IOS_URL)); stores.appendChild(store('android', ANDROID_URL));
    copy.appendChild(stores);
    var allLive = !!(IOS_URL && ANDROID_URL);
    var done = false; try { done = localStorage.getItem(DONE_KEY) === '1'; } catch (x) {}
    if (!IOS_URL && !ANDROID_URL) {
      if (done) copy.appendChild(el('p', 'ma-thanks', 'Thank you! We will email you the moment the app is ready.'));
      else copy.appendChild(form());
    }
    var note = el('p', 'ma-note');
    note.appendChild(document.createTextNode('The app is included on every paid plan. '));
    var a = el('a', null, 'See plans'); a.href = PRICING; note.appendChild(a);
    note.appendChild(document.createTextNode('.'));
    copy.appendChild(note);
    inner.appendChild(copy); inner.appendChild(phone());
    sec.appendChild(inner); host.appendChild(sec);
  });
})();