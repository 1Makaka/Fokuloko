/* ================================================================
   Fokuloko — minimal online auth + save server.
   Zero external deps. Persists to ./data.json next to this file.
   Endpoints:
     POST /api/register { username, password, gender }
     POST /api/login    { username, password }
     POST /api/save     { token, state }     (saves player game state)
     POST /api/load     { token }            (returns player game state)
   Serves the static frontend from the repo root.
   ================================================================ */
'use strict';

const http = require('http');
const fs   = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT      = process.env.PORT || 8080;
const ROOT      = path.resolve(__dirname, '..');
const DATA_FILE = path.join(__dirname, 'data.json');

/* ---------- tiny file-backed store ---------- */
let store = { users: {}, sessions: {} };
try {
  if (fs.existsSync(DATA_FILE)) {
    store = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    store.users    = store.users    || {};
    store.sessions = store.sessions || {};
  }
} catch (e) { console.error('failed to read data.json', e); }

let saveTimer = null;
function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    fs.writeFile(DATA_FILE, JSON.stringify(store, null, 2), err => {
      if (err) console.error('persist error:', err);
    });
  }, 80);
}

/* ---------- helpers ---------- */
function hash(pw, salt) {
  return crypto.scryptSync(pw, salt, 32).toString('hex');
}
function makeToken() { return crypto.randomBytes(24).toString('hex'); }

function send(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', c => {
      raw += c;
      if (raw.length > 1e6) { req.destroy(); reject(new Error('too large')); }
    });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); }
      catch (e) { reject(new Error('invalid json')); }
    });
    req.on('error', reject);
  });
}
function userBySession(token) {
  if (!token) return null;
  const username = store.sessions[token];
  return username ? store.users[username] : null;
}

/* ---------- API handlers ---------- */
async function apiRegister(req, res) {
  const body = await readBody(req);
  const username = String(body.username || '').trim();
  const password = String(body.password || '');
  const gender   = body.gender === 'female' ? 'female' : 'male';
  if (!username || username.length > 20)   return send(res, 400, { error: 'Имя должно быть от 1 до 20 символов' });
  if (!/^[\p{L}\p{N}_\-\s]+$/u.test(username)) return send(res, 400, { error: 'Имя содержит недопустимые символы' });
  if (password.length < 3)                  return send(res, 400, { error: 'Пароль слишком короткий' });
  const key = username.toLowerCase();
  if (store.users[key])                     return send(res, 409, { error: 'Герой с таким именем уже существует' });

  const salt = crypto.randomBytes(16).toString('hex');
  store.users[key] = {
    username,
    gender,
    salt,
    pw: hash(password, salt),
    state: null, // game state will be filled by first /save
    createdAt: Date.now(),
  };
  const token = makeToken();
  store.sessions[token] = key;
  persist();
  send(res, 200, { token, username, gender });
}

async function apiLogin(req, res) {
  const body = await readBody(req);
  const username = String(body.username || '').trim();
  const password = String(body.password || '');
  const key = username.toLowerCase();
  const u = store.users[key];
  if (!u)                                   return send(res, 401, { error: 'Героя с таким именем нет' });
  if (hash(password, u.salt) !== u.pw)      return send(res, 401, { error: 'Неверный пароль' });
  const token = makeToken();
  store.sessions[token] = key;
  persist();
  send(res, 200, { token, username: u.username, gender: u.gender, state: u.state });
}

async function apiSave(req, res) {
  const body = await readBody(req);
  const u = userBySession(body.token);
  if (!u) return send(res, 401, { error: 'Сессия истекла' });
  u.state = body.state || null;
  persist();
  send(res, 200, { ok: true });
}

async function apiLoad(req, res) {
  const body = await readBody(req);
  const u = userBySession(body.token);
  if (!u) return send(res, 401, { error: 'Сессия истекла' });
  send(res, 200, { state: u.state, gender: u.gender, username: u.username });
}

/* ---------- static file serving ---------- */
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.svg':  'image/svg+xml',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.ico':  'image/x-icon',
  '.json': 'application/json; charset=utf-8',
};
function serveStatic(req, res) {
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';
  // prevent path traversal
  const safe = path.normalize(urlPath).replace(/^([/\\.]+)+/, '/');
  const filePath = path.join(ROOT, safe);
  if (!filePath.startsWith(ROOT)) { res.writeHead(403); return res.end('forbidden'); }
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) { res.writeHead(404); return res.end('not found'); }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
}

/* ---------- HTTP server ---------- */
const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    return res.end();
  }

  try {
    if (req.url === '/api/register' && req.method === 'POST') return apiRegister(req, res);
    if (req.url === '/api/login'    && req.method === 'POST') return apiLogin(req, res);
    if (req.url === '/api/save'     && req.method === 'POST') return apiSave(req, res);
    if (req.url === '/api/load'     && req.method === 'POST') return apiLoad(req, res);
    if (req.url === '/api/ping')                              return send(res, 200, { ok: true, t: Date.now() });
    return serveStatic(req, res);
  } catch (e) {
    console.error(e);
    send(res, 500, { error: 'Тёмные силы помешали запросу' });
  }
});

server.listen(PORT, () => {
  console.log(`Fokuloko server listening on http://localhost:${PORT}`);
});
