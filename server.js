// خادم أكاديمية الدعم الفني: بدون أي مكتبات خارجية (Node 22.5+).
// يقدّم ملفات الموقع من مجلد public ويوفر واجهة API للحسابات والتقدم.
"use strict";
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

const PORT = parseInt(process.env.PORT || "3000", 10);
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const INVITE_CODE = process.env.INVITE_CODE || "";          // لو اتحدد، التسجيل يتطلب هذا الكود
const SESSION_DAYS = 30;
const PUBLIC = path.join(__dirname, "public");
fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(path.join(DATA_DIR, "academy.db"));
db.exec(`
PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS users(username TEXT PRIMARY KEY,name TEXT NOT NULL,role TEXT NOT NULL,salt TEXT NOT NULL,hash TEXT NOT NULL,created TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,username TEXT NOT NULL,expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS data(username TEXT PRIMARY KEY,json TEXT NOT NULL,updated INTEGER NOT NULL);
`);

// ---------- أدوات ----------
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
function hashPw(pw, saltHex) {
  return crypto.scryptSync(pw, Buffer.from(saltHex, "hex"), 64).toString("hex");
}
function safeEq(a, b) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
const validUser = (u) => /^[a-z0-9_.-]{3,20}$/.test(u);
const send = (res, code, obj) => {
  const body = JSON.stringify(obj);
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(body);
};
function readBody(req, limit = 1_000_000) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on("data", (c) => { size += c.length; if (size > limit) { reject(new Error("big")); req.destroy(); } else chunks.push(c); });
    req.on("end", () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : {}); } catch (e) { reject(new Error("json")); } });
    req.on("error", reject);
  });
}

// ---------- تقييد محاولات الدخول (في الذاكرة) ----------
const fails = new Map(); // key -> {n, until}
function throttled(key) { const f = fails.get(key); return f && f.until > Date.now(); }
function recordFail(key) { const f = fails.get(key) || { n: 0, until: 0 }; f.n++; if (f.n >= 5) { f.until = Date.now() + 15 * 60 * 1000; f.n = 0; } fails.set(key, f); }
function clearFail(key) { fails.delete(key); }

// ---------- الجلسات ----------
function newSession(username) {
  const token = crypto.randomBytes(32).toString("hex");
  db.prepare("INSERT INTO sessions(token_hash,username,expires) VALUES(?,?,?)").run(sha(token), username, Date.now() + SESSION_DAYS * 864e5);
  return token;
}
function auth(req) {
  const h = req.headers["authorization"] || "";
  const t = h.startsWith("Bearer ") ? h.slice(7) : "";
  if (!t) return null;
  const s = db.prepare("SELECT username,expires FROM sessions WHERE token_hash=?").get(sha(t));
  if (!s || s.expires < Date.now()) return null;
  const u = db.prepare("SELECT username,name,role FROM users WHERE username=?").get(s.username);
  return u ? { ...u, tokenHash: sha(t) } : null;
}
setInterval(() => { try { db.prepare("DELETE FROM sessions WHERE expires<?").run(Date.now()); } catch (e) {} }, 3600e3).unref();

// ---------- دمج بيانات التقدم (نفس منطق العميل) ----------
function merge(a, b) {
  a = a || {}; b = b || {};
  const out = { done: {}, read: {}, tests: {}, exams: {}, interviews: [], name: b.name || a.name || "" };
  ["done", "read"].forEach((k) => { out[k] = Object.assign({}, a[k] || {}, b[k] || {}); });
  const t = {};
  [a.tests || {}, b.tests || {}].forEach((src) => {
    Object.keys(src).forEach((id) => {
      const x = src[id], o = t[id];
      if (!o) t[id] = Object.assign({}, x);
      else {
        const win = (x.best || 0) >= (o.best || 0) ? x : o;
        t[id] = Object.assign({}, o, x, { best: Math.max(o.best || 0, x.best || 0), passed: !!(o.passed || x.passed), th: win.th, pr: win.pr });
      }
    });
  });
  out.tests = t;
  const seen = {};
  (a.interviews || []).concat(b.interviews || []).forEach((r) => { if (r && r.id && !seen[r.id]) { seen[r.id] = 1; out.interviews.push(r); } });
  out.interviews.sort((p, q) => p.id - q.id);
  return out;
}
function getData(username) {
  const r = db.prepare("SELECT json FROM data WHERE username=?").get(username);
  try { return r ? JSON.parse(r.json) : {}; } catch (e) { return {}; }
}
function putData(username, obj) {
  db.prepare("INSERT INTO data(username,json,updated) VALUES(?,?,?) ON CONFLICT(username) DO UPDATE SET json=excluded.json,updated=excluded.updated").run(username, JSON.stringify(obj), Date.now());
}

// ---------- API ----------
async function api(req, res, url) {
  const p = url.pathname, m = req.method;
  if (p === "/api/health") return send(res, 200, { ok: true });
  if (p === "/api/config" && m === "GET") return send(res, 200, { server: true, invite: !!INVITE_CODE, users: db.prepare("SELECT COUNT(*) c FROM users").get().c });

  if (p === "/api/register" && m === "POST") {
    const b = await readBody(req);
    const username = String(b.username || "").trim().toLowerCase(), name = String(b.name || "").trim(), pw = String(b.password || "");
    if (!validUser(username)) return send(res, 400, { error: "اسم المستخدم لازم يكون 3 إلى 20 حرف إنجليزي أو أرقام (يسمح بـ . و _ و -)." });
    if (!name || name.length > 60) return send(res, 400, { error: "اكتب اسمك الكامل." });
    if (pw.length < 6 || pw.length > 200) return send(res, 400, { error: "كلمة السر لازم تكون 6 أحرف على الأقل." });
    if (INVITE_CODE && !safeEq(String(b.code || ""), INVITE_CODE)) return send(res, 403, { error: "كود الدعوة غير صحيح." });
    if (db.prepare("SELECT 1 FROM users WHERE username=?").get(username)) return send(res, 409, { error: "اسم المستخدم ده موجود بالفعل." });
    const first = db.prepare("SELECT COUNT(*) c FROM users").get().c === 0;
    const salt = crypto.randomBytes(16).toString("hex");
    const role = first ? "manager" : "student";
    db.prepare("INSERT INTO users(username,name,role,salt,hash,created) VALUES(?,?,?,?,?,?)").run(username, name, role, salt, hashPw(pw, salt), new Date().toISOString());
    return send(res, 200, { token: newSession(username), profile: { username, name, role }, data: {} });
  }

  if (p === "/api/login" && m === "POST") {
    const b = await readBody(req);
    const username = String(b.username || "").trim().toLowerCase(), pw = String(b.password || "");
    const key = (req.socket.remoteAddress || "") + "|" + username;
    if (throttled(key)) return send(res, 429, { error: "محاولات كتير غلط. حاول بعد 15 دقيقة." });
    const u = db.prepare("SELECT * FROM users WHERE username=?").get(username);
    // نحسب الهاش حتى لو المستخدم مش موجود عشان التوقيت ما يكشفش وجوده
    const calc = hashPw(pw, u ? u.salt : "00".repeat(16));
    if (!u || !safeEq(calc, u.hash)) { recordFail(key); return send(res, 401, { error: "اسم المستخدم أو كلمة السر غير صحيحة." }); }
    clearFail(key);
    return send(res, 200, { token: newSession(username), profile: { username: u.username, name: u.name, role: u.role }, data: getData(username) });
  }

  const me = auth(req);
  if (!me) return send(res, 401, { error: "غير مسجّل الدخول." });

  if (p === "/api/me" && m === "GET") return send(res, 200, { profile: { username: me.username, name: me.name, role: me.role }, data: getData(me.username) });
  if (p === "/api/logout" && m === "POST") { db.prepare("DELETE FROM sessions WHERE token_hash=?").run(me.tokenHash); return send(res, 200, { ok: true }); }

  if (p === "/api/data" && m === "PUT") {
    const b = await readBody(req);
    if (!b || typeof b.data !== "object") return send(res, 400, { error: "بيانات غير صالحة." });
    const merged = merge(getData(me.username), b.data);
    putData(me.username, merged);
    return send(res, 200, { data: merged });
  }

  if (p === "/api/password" && m === "POST") {
    const b = await readBody(req);
    const u = db.prepare("SELECT * FROM users WHERE username=?").get(me.username);
    if (!safeEq(hashPw(String(b.old || ""), u.salt), u.hash)) return send(res, 400, { error: "كلمة السر الحالية غير صحيحة." });
    const np = String(b.password || "");
    if (np.length < 6 || np.length > 200) return send(res, 400, { error: "كلمة السر لازم تكون 6 أحرف على الأقل." });
    const salt = crypto.randomBytes(16).toString("hex");
    db.prepare("UPDATE users SET salt=?,hash=? WHERE username=?").run(salt, hashPw(np, salt), me.username);
    db.prepare("DELETE FROM sessions WHERE username=? AND token_hash<>?").run(me.username, me.tokenHash);
    return send(res, 200, { ok: true });
  }

  // ---------- المدير فقط ----------
  if (p.startsWith("/api/admin/")) {
    if (me.role !== "manager") return send(res, 403, { error: "للمدير فقط." });
    if (p === "/api/admin/users" && m === "GET") {
      const rows = db.prepare("SELECT username,name,role,created FROM users ORDER BY created").all();
      return send(res, 200, { users: rows.map((r) => Object.assign({}, r, { data: getData(r.username) })) });
    }
    if (p === "/api/admin/reset" && m === "POST") {
      const b = await readBody(req); const u = String(b.username || "");
      const pw = String(b.password || "");
      if (pw.length < 6 || pw.length > 200) return send(res, 400, { error: "كلمة السر لازم تكون 6 أحرف على الأقل." });
      if (!db.prepare("SELECT 1 FROM users WHERE username=?").get(u)) return send(res, 404, { error: "الحساب غير موجود." });
      const salt = crypto.randomBytes(16).toString("hex");
      db.prepare("UPDATE users SET salt=?,hash=? WHERE username=?").run(salt, hashPw(pw, salt), u);
      db.prepare("DELETE FROM sessions WHERE username=?").run(u);
      return send(res, 200, { ok: true });
    }
    if (p.startsWith("/api/admin/users/") && m === "DELETE") {
      const u = decodeURIComponent(p.slice("/api/admin/users/".length));
      if (u === me.username) return send(res, 400, { error: "ما ينفعش تحذف حسابك." });
      db.prepare("DELETE FROM users WHERE username=?").run(u);
      db.prepare("DELETE FROM sessions WHERE username=?").run(u);
      db.prepare("DELETE FROM data WHERE username=?").run(u);
      return send(res, 200, { ok: true });
    }
    if (p === "/api/admin/role" && m === "POST") {
      const b = await readBody(req); const u = String(b.username || ""), role = b.role === "manager" ? "manager" : "student";
      if (u === me.username && role !== "manager") return send(res, 400, { error: "ما ينفعش تشيل صلاحية المدير من نفسك." });
      db.prepare("UPDATE users SET role=? WHERE username=?").run(role, u);
      return send(res, 200, { ok: true });
    }
  }
  return send(res, 404, { error: "غير موجود." });
}

// ---------- الملفات الثابتة ----------
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".md": "text/plain; charset=utf-8" };
function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.pathname);
  if (rel.endsWith("/")) rel += "index.html";
  const file = path.normalize(path.join(PUBLIC, rel));
  if (!file.startsWith(PUBLIC + path.sep) && file !== PUBLIC) { res.writeHead(403); return res.end("Forbidden"); }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }); return res.end("غير موجود"); }
    const ext = path.extname(file).toLowerCase();
    const headers = { "Content-Type": MIME[ext] || "application/octet-stream", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "same-origin" };
    // الـ service worker وملفات المحتوى لازم تتحدّث بسرعة
    headers["Cache-Control"] = (ext === ".html" || file.endsWith("sw.js") || ext === ".js" || ext === ".css") ? "no-cache" : "public, max-age=86400";
    res.writeHead(200, headers);
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://x");
    if (url.pathname.startsWith("/api/")) return await api(req, res, url);
    if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405); return res.end(); }
    serveStatic(req, res, url);
  } catch (e) {
    const code = e.message === "big" ? 413 : e.message === "json" ? 400 : 500;
    if (!res.headersSent) send(res, code, { error: code === 500 ? "خطأ في الخادم." : "طلب غير صالح." });
    if (code === 500) console.error(e);
  }
});
if (require.main === module) server.listen(PORT, () => console.log("الخادم شغال على http://localhost:" + PORT));
module.exports = { server, merge };
