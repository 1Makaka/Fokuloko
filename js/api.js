/* ================================================================
   Fokuloko — online API client.
   Talks to the local server when available, falls back to localStorage
   so the game is playable offline (single-player) if the backend
   is not running. The frontend never assumes the server exists.
   ================================================================ */
const API = (() => {
  const BASE = ''; // same-origin
  let online = false;
  let pingTimer = null;
  const listeners = new Set();

  /* ---------- low-level helpers ---------- */
  async function call(path, body) {
    const r = await fetch(BASE + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || 'Серверная ошибка');
    return data;
  }
  async function ping() {
    try {
      const r = await fetch(BASE + '/api/ping', { cache: 'no-store' });
      const next = r.ok;
      if (next !== online) { online = next; listeners.forEach(fn => fn(online)); }
      return online;
    } catch {
      if (online) { online = false; listeners.forEach(fn => fn(false)); }
      return false;
    }
  }
  function startPing() {
    ping();
    if (pingTimer) clearInterval(pingTimer);
    pingTimer = setInterval(ping, 15000);
  }
  function onStatus(fn) { listeners.add(fn); fn(online); }

  /* ---------- local storage fallback ---------- */
  const LS_USERS = 'fokuloko.users.v1';
  const LS_SESSION = 'fokuloko.session.v1';
  function lsLoadUsers() {
    try { return JSON.parse(localStorage.getItem(LS_USERS) || '{}'); }
    catch { return {}; }
  }
  function lsSaveUsers(u) { localStorage.setItem(LS_USERS, JSON.stringify(u)); }
  function lsHash(pw) {
    // tiny non-secure hash, just to avoid storing plain text in dev
    let h = 0; for (let i = 0; i < pw.length; i++) h = ((h << 5) - h + pw.charCodeAt(i)) | 0;
    return 'lh_' + (h >>> 0).toString(16);
  }

  /* ---------- public API ---------- */
  async function register({ username, password, gender }) {
    if (online) {
      const r = await call('/api/register', { username, password, gender });
      localStorage.setItem(LS_SESSION, JSON.stringify({ token: r.token, username: r.username, gender: r.gender, offline: false }));
      return r;
    }
    // offline
    const users = lsLoadUsers();
    const key = username.toLowerCase().trim();
    if (!key) throw new Error('Введите имя героя');
    if (users[key]) throw new Error('Герой с таким именем уже существует');
    users[key] = { username, gender, pw: lsHash(password), state: null };
    lsSaveUsers(users);
    const token = 'local_' + key;
    localStorage.setItem(LS_SESSION, JSON.stringify({ token, username, gender, offline: true }));
    return { token, username, gender, state: null };
  }

  async function login({ username, password }) {
    if (online) {
      const r = await call('/api/login', { username, password });
      localStorage.setItem(LS_SESSION, JSON.stringify({ token: r.token, username: r.username, gender: r.gender, offline: false }));
      return r;
    }
    const users = lsLoadUsers();
    const key = (username || '').toLowerCase().trim();
    const u = users[key];
    if (!u) throw new Error('Героя с таким именем нет');
    if (u.pw !== lsHash(password)) throw new Error('Неверный пароль');
    const token = 'local_' + key;
    localStorage.setItem(LS_SESSION, JSON.stringify({ token, username: u.username, gender: u.gender, offline: true }));
    return { token, username: u.username, gender: u.gender, state: u.state };
  }

  async function save(state) {
    const session = currentSession();
    if (!session) throw new Error('Нет активной сессии');
    if (online && !session.offline) {
      try { await call('/api/save', { token: session.token, state }); return; }
      catch (e) { /* fall through to local cache */ }
    }
    // also/always cache locally for resilience
    const users = lsLoadUsers();
    const key = session.username.toLowerCase();
    users[key] = users[key] || { username: session.username, gender: session.gender, pw: '' };
    users[key].state = state;
    lsSaveUsers(users);
  }

  async function load() {
    const session = currentSession();
    if (!session) return null;
    if (online && !session.offline) {
      try {
        const r = await call('/api/load', { token: session.token });
        return r.state;
      } catch { /* fall through */ }
    }
    const users = lsLoadUsers();
    return users[session.username.toLowerCase()]?.state || null;
  }

  function logout() {
    localStorage.removeItem(LS_SESSION);
  }

  function currentSession() {
    try { return JSON.parse(localStorage.getItem(LS_SESSION) || 'null'); }
    catch { return null; }
  }

  function isOnline() { return online; }

  return { startPing, onStatus, isOnline, register, login, save, load, logout, currentSession };
})();
