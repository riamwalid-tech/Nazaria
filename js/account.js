(function () {
  'use strict';
  var A = window.NZAuth;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* keep the model's eyes in frame (same rule the shop uses) */
  function fit() {
    var el = $('#aimg'), b = el && el.parentElement; if (!el || !b || !b.clientWidth || !b.clientHeight || typeof M === 'undefined') return;
    var m = M[el.dataset.m]; if (!m) return;
    var ar = m[0], fx = m[1], fy = m[2], box = b.clientWidth / b.clientHeight, px = 50, py = 50, v;
    if (ar < box) { v = ar / box; py = Math.min(1, Math.max(0, (fy - .36 * v) / (1 - v))) * 100; }
    else if (ar > box) { v = box / ar; px = Math.min(1, Math.max(0, (fx - .5 * v) / (1 - v))) * 100; }
    el.style.objectPosition = px + '% ' + py + '%';
  }
  window.addEventListener('resize', fit); window.addEventListener('load', fit); fit();

  var COPY = {
    login: ['Welcome back', 'Log in to your Nazaria account.'],
    register: ['Create account', 'Join Nazaria for faster checkout and your saved wishlist.'],
    forgot: ['Reset password', 'Enter your email and we will send you a reset link.'],
    reset: ['New password', 'Choose a new password for your account.']
  };
  var current = 'login';

  function show(name) {
    current = name;
    ['login', 'register', 'forgot', 'reset'].forEach(function (n) { $('#v-' + n).hidden = n !== name; });
    $('#v-user').hidden = true; $('#v-auth').hidden = false;
    $('#ttl').textContent = COPY[name][0]; $('#sub').textContent = COPY[name][1];
    $('#tabs').hidden = name === 'forgot' || name === 'reset';
    $$('#tabs [role=tab]').forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.go === name)); t.tabIndex = t.dataset.go === name ? 0 : -1; });
    $('#demo').hidden = A.mode !== 'local' || name === 'reset';
    document.title = COPY[name][0] + ' – NAZARIA';
    $$('form').forEach(function (f) { if (f.id !== 'v-' + name) { clearErrs(f); } });
  }
  function showUser(u) {
    $('#v-auth').hidden = true; $('#v-user').hidden = false;
    var name = u.name || u.email || 'Member';
    $('#u-name').textContent = name; $('#u-mail').textContent = u.email || '';
    $('#u-ini').textContent = name.trim().charAt(0).toUpperCase();
    document.title = 'My Account – NAZARIA';
  }
  function route() {
    var h = location.hash.replace(/^#/, '');
    if (A.user() && h !== 'reset') { showUser(A.user()); return; }
    show(COPY[h] && h !== 'reset' ? h : 'login');
  }
  function go(name) { if (location.hash.replace('#', '') === name) route(); else location.hash = name; }
  window.addEventListener('hashchange', function () { if (location.hash.indexOf('=') < 0) route(); });

  function setMsg(f, text, kind) { var m = $('.msg', f); m.textContent = text || ''; m.className = 'msg' + (text ? ' ' + kind : ''); }
  function clearErrs(f) {
    setMsg(f, '');
    $$('[data-err]', f).forEach(function (p) { p.textContent = ''; });
    $$('input', f).forEach(function (i) { i.removeAttribute('aria-invalid'); });
  }
  function showErrs(f, errs) {
    var first = null;
    Object.keys(errs).forEach(function (k) {
      var p = $('[data-err="' + k + '"]', f), i = $('[name="' + k + '"]', f);
      if (p) p.textContent = errs[k];
      if (i) { i.setAttribute('aria-invalid', 'true'); if (!first) first = i; }
    });
    if (first) first.focus();
  }
  function read(f) {
    var d = {};
    $$('input', f).forEach(function (i) { d[i.name] = i.type === 'checkbox' ? i.checked : i.value; });
    return d;
  }
  function busy(f, on) {
    f.dataset.busy = on ? '1' : '';
    var b = $('button[type=submit]', f);
    if (on) { b.dataset.t = b.textContent; b.textContent = 'Please wait…'; } else if (b.dataset.t) { b.textContent = b.dataset.t; }
    b.disabled = on;
  }
  function done(url) { setTimeout(function () { location.href = url || 'index.html'; }, 700); }

  var handlers = {
    login: function (d) { return A.login(d); },
    register: function (d) { return A.register(d); },
    forgot: function (d) { return A.forgot(d); },
    reset: function (d) { return A.setPassword(d); }
  };
  var success = {
    login: function (f) { setMsg(f, 'Welcome back! Taking you to the shop…', 'good'); done(); },
    register: function (f, r) {
      if (r.pending) { setMsg(f, r.message, 'good'); return; }
      setMsg(f, 'Your account is ready. Taking you to the shop…', 'good'); done();
    },
    forgot: function (f, r) { setMsg(f, r.message, 'good'); },
    reset: function (f) { setMsg(f, 'Password updated. Taking you to the shop…', 'good'); done(); }
  };

  $$('form').forEach(function (f) {
    var mode = f.dataset.mode;
    f.addEventListener('input', function (e) {
      var t = e.target, p = $('[data-err="' + t.name + '"]', f);
      if (p) p.textContent = ''; t.removeAttribute('aria-invalid'); setMsg(f, '');
    });
    f.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (f.dataset.busy) return;
      clearErrs(f);
      var d = read(f), errs = A.validate(d, mode);
      if (Object.keys(errs).length) { showErrs(f, errs); return; }
      busy(f, true);
      var r;
      try { r = await handlers[mode](d); } catch (x) { r = { ok: false, error: 'Unexpected error. Please try again.' }; }
      busy(f, false);
      if (r.ok) { success[mode](f, r); return; }
      if (r.errors) showErrs(f, r.errors);
      else if (r.field) showErrs(f, (function (o) { o[r.field] = r.error; return o; })({}));
      else setMsg(f, r.error || 'Something went wrong. Please try again.', 'bad');
    });
  });

  document.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]');
    if (g) { e.preventDefault(); go(g.dataset.go); return; }
    var eye = e.target.closest('[data-eye]');
    if (eye) {
      var i = eye.parentElement.querySelector('input'), show_ = i.type === 'password';
      i.type = show_ ? 'text' : 'password';
      eye.textContent = show_ ? 'Hide' : 'Show';
      eye.setAttribute('aria-pressed', String(show_)); eye.setAttribute('aria-label', show_ ? 'Hide password' : 'Show password');
    }
  });
  $('#tabs').addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    var next = current === 'login' ? 'register' : 'login'; go(next); $('#t-' + next).focus();
  });
  $('#signout').addEventListener('click', async function () {
    await A.logout(); location.hash = 'login'; route();
    var f = $('#v-login'); setMsg(f, 'You have been signed out.', 'good');
  });

  (async function init() {
    var r = null;
    try { r = await A.handleHash(); } catch (e) {}
    if (r && r.recovery) { show('reset'); history.replaceState(null, '', location.pathname); return; }
    if (r && r.error) { show('login'); setMsg($('#v-login'), r.error, 'bad'); return; }
    try { await A.refresh(); } catch (e) {}
    route();
    if (r && r.signedIn && A.user()) { setMsg($('#v-user'), 'Your email is confirmed. Welcome!', 'good'); }
  })();
})();
