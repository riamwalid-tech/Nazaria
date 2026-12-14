/* Nazaria auth: Supabase Auth (REST) when configured, otherwise a browser-only demo mode. */
(function () {
  'use strict';
  var CFG = window.NZ_CONFIG || {};
  var URL_ = String(CFG.supabaseUrl || '').trim().replace(/\/+$/, '');
  var KEY = String(CFG.supabaseAnonKey || '').trim();
  var REMOTE = /^https?:\/\/\S+$/i.test(URL_) && KEY.length > 20;
  var USERS = 'nz_users', SESS = 'nz_session', FAIL = 'nz_fail', SB = 'nz_sb';
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var LS = {
    get: function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  function norm(e) { return String(e || '').trim().toLowerCase(); }
  function hex(b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function rand(n) {
    var a = new Uint8Array(n);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a);
    else for (var i = 0; i < n; i++) a[i] = Math.floor(Math.random() * 256);
    return hex(a);
  }

  function validate(d, mode) {
    var e = {}; d = d || {};
    if (mode !== 'reset') {
      var em = norm(d.email);
      if (!em) e.email = 'Enter your email address.';
      else if (em.length > 254 || !EMAIL.test(em)) e.email = 'Enter a valid email address.';
    }
    var pw = String(d.password || '');
    if (mode === 'login') {
      if (!pw) e.password = 'Enter your password.';
    } else if (mode === 'register' || mode === 'reset') {
      if (pw.length < 8) e.password = 'Use at least 8 characters.';
      else if (pw.length > 72) e.password = 'Password is too long (72 characters max).';
      else if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) e.password = 'Include at least one letter and one number.';
      if (!e.password && pw !== String(d.confirm || '')) e.confirm = 'Passwords do not match.';
    }
    if (mode === 'register') {
      var n = String(d.name || '').trim();
      if (n.length < 2) e.name = 'Enter your full name (at least 2 characters).';
      else if (n.length > 60) e.name = 'Name is too long (60 characters max).';
      if (!d.terms) e.terms = 'Please accept the terms to continue.';
    }
    return e;
  }

  /* ---------- local demo mode ---------- */
  function hasSubtle() { return !!(window.crypto && crypto.subtle && window.TextEncoder); }
  async function hashPw(pw, salt, kind) {
    if (kind === 'p') {
      var enc = new TextEncoder();
      var k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
      var b = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 100000, hash: 'SHA-256' }, k, 256);
      return 'p' + hex(b);
    }
    var h = 2166136261, s = salt + pw;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return 'f' + (h >>> 0).toString(16);
  }
  function pub(u) { return { id: u.id, email: u.email, name: u.name }; }
  function startLocal(u) { LS.set(SESS, { id: u.id, email: u.email, name: u.name, exp: Date.now() + 7 * 864e5 }); }
  function lockLeft(em) { var f = (LS.get(FAIL, {}) || {})[em]; return f && f.until > Date.now() ? Math.ceil((f.until - Date.now()) / 1000) : 0; }
  function addFail(em) { var all = LS.get(FAIL, {}) || {}, f = all[em] || { n: 0, until: 0 }; f.n++; if (f.n >= 5) { f.until = Date.now() + 30000; f.n = 0; } all[em] = f; LS.set(FAIL, all); }
  function clearFail(em) { var all = LS.get(FAIL, {}) || {}; delete all[em]; LS.set(FAIL, all); }
  function allUsers() { var u = LS.get(USERS, []); return Array.isArray(u) ? u : []; }

  async function localRegister(d) {
    var em = norm(d.email), users = allUsers();
    if (users.some(function (u) { return u.email === em; })) return { ok: false, field: 'email', error: 'An account with this email already exists. Try logging in.' };
    var salt = rand(16), kind = hasSubtle() ? 'p' : 'f';
    var u = { id: rand(8), email: em, name: String(d.name).trim(), salt: salt, hash: await hashPw(d.password, salt, kind), created: Date.now() };
    users.push(u);
    if (!LS.set(USERS, users)) return { ok: false, error: 'Could not save your account (browser storage is unavailable).' };
    startLocal(u);
    return { ok: true, user: pub(u) };
  }
  async function localLogin(d) {
    var em = norm(d.email), left = lockLeft(em);
    if (left) return { ok: false, error: 'Too many attempts. Try again in ' + left + ' seconds.' };
    var u = allUsers().filter(function (x) { return x.email === em; })[0];
    var bad = { ok: false, error: 'Incorrect email or password.' };
    if (!u) { addFail(em); return bad; }
    var kind = String(u.hash).charAt(0);
    if (kind === 'p' && !hasSubtle()) return { ok: false, error: 'This browser cannot verify the saved password. Open the site over https or localhost.' };
    var h = await hashPw(String(d.password), u.salt, kind);
    if (h !== u.hash) { addFail(em); return bad; }
    clearFail(em); startLocal(u);
    return { ok: true, user: pub(u) };
  }

  /* ---------- Supabase (REST) ---------- */
  function msg(d, s) {
    var m = (d && (d.msg || d.error_description || d.message || d.error)) || '', l = String(m).toLowerCase();
    if (l.indexOf('invalid login') > -1) return 'Incorrect email or password.';
    if (l.indexOf('already registered') > -1 || l.indexOf('already been registered') > -1) return 'An account with this email already exists. Try logging in.';
    if (l.indexOf('not confirmed') > -1) return 'Please confirm your email first. Check your inbox for the link.';
    if (s === 429 || l.indexOf('rate limit') > -1 || l.indexOf('too many') > -1) return 'Too many attempts. Please wait a minute and try again.';
    return m || 'Something went wrong. Please try again.';
  }
  async function sb(path, o) {
    o = o || {};
    var res, d = null;
    try {
      res = await fetch(URL_ + '/auth/v1' + path, {
        method: o.method || 'POST',
        headers: { apikey: KEY, 'Content-Type': 'application/json', Authorization: 'Bearer ' + (o.token || KEY) },
        body: o.body ? JSON.stringify(o.body) : undefined
      });
    } catch (e) { return { ok: false, error: 'Network error. Check your connection and try again.' }; }
    try { d = await res.json(); } catch (e) {}
    if (!res.ok) return { ok: false, status: res.status, error: msg(d, res.status) };
    return { ok: true, data: d || {} };
  }
  function redirectQ() {
    if (String(location.protocol).indexOf('http') !== 0) return '';
    return '?redirect_to=' + encodeURIComponent(location.origin + location.pathname.replace(/[^\/]*$/, '') + 'account.html');
  }
  function saveSession(d) {
    var u = d.user || {}, meta = u.user_metadata || {};
    var s = {
      access_token: d.access_token, refresh_token: d.refresh_token || '',
      expires_at: d.expires_at || Math.floor(Date.now() / 1000) + (d.expires_in || 3600),
      user: { id: u.id, email: u.email, name: meta.full_name || meta.name || String(u.email || '').split('@')[0] }
    };
    LS.set(SB, s);
    return s.user;
  }
  async function remoteRegister(d) {
    var r = await sb('/signup' + redirectQ(), { body: { email: norm(d.email), password: d.password, data: { full_name: String(d.name).trim() } } });
    if (!r.ok) return { ok: false, error: r.error, field: /already exists/.test(r.error) ? 'email' : undefined };
    var x = r.data, u = x.user || x;
    if (x.access_token && x.user) return { ok: true, user: saveSession(x) };
    if (u && u.identities && u.identities.length === 0) return { ok: true, pending: true, message: 'If this email is not registered yet, a confirmation link is on its way. If you already have an account, please log in or reset your password.' };
    return { ok: true, pending: true, message: 'Account created. Check your email for a confirmation link, then log in.' };
  }
  async function remoteLogin(d) {
    var r = await sb('/token?grant_type=password', { body: { email: norm(d.email), password: d.password } });
    if (!r.ok) return { ok: false, error: r.error };
    return { ok: true, user: saveSession(r.data) };
  }

  /* ---------- public API ---------- */
  function user() {
    if (REMOTE) { var s = LS.get(SB, null); return s && s.user ? s.user : null; }
    var l = LS.get(SESS, null);
    if (l && l.exp > Date.now()) return { id: l.id, email: l.email, name: l.name };
    if (l) LS.del(SESS);
    return null;
  }
  async function register(d) {
    var e = validate(d, 'register'); if (Object.keys(e).length) return { ok: false, errors: e };
    return REMOTE ? remoteRegister(d) : localRegister(d);
  }
  async function login(d) {
    var e = validate(d, 'login'); if (Object.keys(e).length) return { ok: false, errors: e };
    return REMOTE ? remoteLogin(d) : localLogin(d);
  }
  async function logout() {
    if (REMOTE) { var s = LS.get(SB, null); LS.del(SB); if (s && s.access_token) sb('/logout', { token: s.access_token }); }
    else LS.del(SESS);
    return { ok: true };
  }
  async function forgot(d) {
    var e = validate(d, 'forgot'); if (Object.keys(e).length) return { ok: false, errors: e };
    if (!REMOTE) return { ok: true, message: 'Demo mode: email reset needs Supabase. Connect it in js/config.js to enable password reset.' };
    var r = await sb('/recover' + redirectQ(), { body: { email: norm(d.email) } });
    if (!r.ok && (r.status === 429 || !r.status)) return { ok: false, error: r.error };
    return { ok: true, message: 'If an account exists for that email, a reset link is on its way.' };
  }
  async function refresh() {
    if (!REMOTE) return user();
    var s = LS.get(SB, null); if (!s) return null;
    if (s.expires_at * 1000 - Date.now() > 60000) return s.user;
    var r = await sb('/token?grant_type=refresh_token', { body: { refresh_token: s.refresh_token } });
    if (r.ok && r.data.access_token) return saveSession(r.data);
    if (r.status && r.status < 500 && r.status !== 429) { LS.del(SB); return null; }
    return s.user;
  }
  async function setPassword(d) {
    var e = validate(d, 'reset'); if (Object.keys(e).length) return { ok: false, errors: e };
    var s = LS.get(SB, null);
    if (!REMOTE || !s) return { ok: false, error: 'Your reset link has expired. Please request a new one.' };
    var r = await sb('/user', { method: 'PUT', token: s.access_token, body: { password: d.password } });
    return r.ok ? { ok: true } : { ok: false, error: r.error };
  }
  async function handleHash() {
    var h = String(location.hash || '').replace(/^#/, '');
    if (h.indexOf('=') < 0) return null;
    var o = {};
    h.split('&').forEach(function (p) {
      var i = p.indexOf('='); if (i < 1) return;
      try { o[decodeURIComponent(p.slice(0, i))] = decodeURIComponent(p.slice(i + 1).replace(/\+/g, ' ')); } catch (e) {}
    });
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    if (o.error || o.error_description) return { error: o.error_description || o.error };
    if (!REMOTE || !o.access_token) return null;
    var r = await sb('/user', { method: 'GET', token: o.access_token });
    if (!r.ok) return { error: r.error };
    saveSession({ access_token: o.access_token, refresh_token: o.refresh_token || '', expires_at: o.expires_at ? +o.expires_at : 0, expires_in: +o.expires_in || 3600, user: r.data });
    return o.type === 'recovery' ? { recovery: true } : { signedIn: true };
  }

  window.NZAuth = { mode: REMOTE ? 'supabase' : 'local', validate: validate, user: user, register: register, login: login, logout: logout, forgot: forgot, refresh: refresh, setPassword: setPassword, handleHash: handleHash };
})();
