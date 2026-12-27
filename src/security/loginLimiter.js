/**
 * Brute-force protection for login endpoints.
 * Locks an (ip + identifier) pair after MAX_FAILURES within the window.
 */
const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;
const LOCK_MS = 15 * 60 * 1000;

const records = new Map();

function keyOf(ip, identifier) {
  return `${String(ip || '')}|${String(identifier || '').trim().toLowerCase()}`;
}

function checkLocked(ip, identifier) {
  const rec = records.get(keyOf(ip, identifier));
  if (!rec) return { locked: false, retryAfterSec: 0 };
  const now = Date.now();
  if (rec.lockedUntil && rec.lockedUntil > now) {
    return { locked: true, retryAfterSec: Math.ceil((rec.lockedUntil - now) / 1000) };
  }
  return { locked: false, retryAfterSec: 0 };
}

function recordFailure(ip, identifier) {
  const key = keyOf(ip, identifier);
  const now = Date.now();
  let rec = records.get(key);
  if (!rec || now - rec.first > WINDOW_MS) {
    rec = { count: 0, first: now, lockedUntil: 0 };
  }
  rec.count += 1;
  if (rec.count >= MAX_FAILURES) {
    rec.lockedUntil = now + LOCK_MS;
  }
  records.set(key, rec);
}

function recordSuccess(ip, identifier) {
  records.delete(keyOf(ip, identifier));
}

setInterval(() => {
  const now = Date.now();
  for (const [k, rec] of records.entries()) {
    if (now - rec.first > WINDOW_MS && (!rec.lockedUntil || rec.lockedUntil < now)) records.delete(k);
  }
}, 5 * 60 * 1000).unref();

module.exports = { checkLocked, recordFailure, recordSuccess, MAX_FAILURES };
