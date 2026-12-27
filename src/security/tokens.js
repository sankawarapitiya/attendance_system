/**
 * Signed, expiring session tokens (HMAC-SHA256).
 * Format: v1.<base64url(JSON payload)>.<base64url(HMAC)>
 * Unsigned legacy base64 tokens are rejected.
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const TOKEN_PREFIX = 'v1';
const DEFAULT_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

let cachedSecret = null;

function loadSecret() {
  if (cachedSecret) return cachedSecret;
  const fromEnv = String(process.env.SESSION_SECRET || '').trim();
  if (fromEnv.length >= 32) {
    cachedSecret = fromEnv;
    return cachedSecret;
  }
  const dir = path.join(__dirname, '..', '..', 'data', 'credentials');
  const file = path.join(dir, 'session-secret.key');
  try {
    if (fs.existsSync(file)) {
      const existing = fs.readFileSync(file, 'utf8').trim();
      if (existing.length >= 32) {
        cachedSecret = existing;
        return cachedSecret;
      }
    }
    fs.mkdirSync(dir, { recursive: true });
    const generated = crypto.randomBytes(48).toString('hex');
    fs.writeFileSync(file, generated, { mode: 0o600 });
    cachedSecret = generated;
  } catch (e) {
    // Last resort: per-process random secret (sessions reset on restart)
    cachedSecret = crypto.randomBytes(48).toString('hex');
  }
  return cachedSecret;
}

function b64url(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromB64url(str) {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
  return Buffer.from(str.replace(/-/g, '+').replace(/_/g, '/') + pad, 'base64');
}

function sign(data) {
  return b64url(crypto.createHmac('sha256', loadSecret()).update(data).digest());
}

function signToken(payload, ttlMs = DEFAULT_TTL_MS) {
  const now = Date.now();
  const body = b64url(JSON.stringify({ ...payload, iat: now, exp: now + ttlMs }));
  const head = `${TOKEN_PREFIX}.${body}`;
  return `${head}.${sign(head)}`;
}

/** Returns the payload object for a valid, unexpired token; otherwise null. */
function verifyToken(token) {
  try {
    const raw = String(token || '').replace(/^Bearer\s+/i, '').trim();
    const parts = raw.split('.');
    if (parts.length !== 3 || parts[0] !== TOKEN_PREFIX) return null;
    const head = `${parts[0]}.${parts[1]}`;
    const expected = Buffer.from(sign(head));
    const given = Buffer.from(parts[2]);
    if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
    const payload = JSON.parse(fromB64url(parts[1]).toString('utf8'));
    if (!payload || typeof payload !== 'object') return null;
    if (!payload.exp || Date.now() > Number(payload.exp)) return null;
    return payload;
  } catch (e) {
    return null;
  }
}

/** Extracts + verifies the token from an Authorization header value. */
function verifyAuthHeader(headerValue) {
  if (!headerValue) return null;
  return verifyToken(headerValue);
}

module.exports = { signToken, verifyToken, verifyAuthHeader, DEFAULT_TTL_MS };
