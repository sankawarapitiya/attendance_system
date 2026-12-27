/**
 * Password hashing (scrypt) with transparent upgrade of legacy plain-text values.
 * Stored format: $scrypt$<N>$<saltHex>$<hashHex>
 * Hashes begin with "$" so the mobile client (which only compares plain secrets)
 * can never treat a stored hash as a usable password.
 */
const crypto = require('crypto');

const SCRYPT_N = 16384;
const KEY_LEN = 64;
const PREFIX = '$scrypt$';

// Passwords that were shipped as defaults and must never be accepted as "strong".
const KNOWN_WEAK = new Set([
  '123456', 'admin123', 'manager123', 'staff123', 'admin', 'password', 'Admin@123', '1234', '12345678',
]);

function isHashed(stored) {
  return typeof stored === 'string' && stored.startsWith(PREFIX);
}

function hashPassword(plain) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(String(plain), salt, KEY_LEN, { N: SCRYPT_N });
  return `${PREFIX}${SCRYPT_N}$${salt.toString('hex')}$${hash.toString('hex')}`;
}

function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

/**
 * @returns {{ valid: boolean, needsUpgrade: boolean }}
 */
function verifyPassword(plain, stored) {
  const input = String(plain ?? '');
  const saved = String(stored ?? '');
  if (!input || !saved) return { valid: false, needsUpgrade: false };

  if (isHashed(saved)) {
    try {
      const [, , nStr, saltHex, hashHex] = saved.split('$');
      const expected = Buffer.from(hashHex, 'hex');
      const actual = crypto.scryptSync(input, Buffer.from(saltHex, 'hex'), expected.length, { N: Number(nStr) });
      return { valid: crypto.timingSafeEqual(expected, actual), needsUpgrade: false };
    } catch (e) {
      return { valid: false, needsUpgrade: false };
    }
  }

  // Legacy plain-text value: exact (constant-time) match only, then upgrade to a hash.
  const valid = safeEqual(input, saved.trim()) || safeEqual(input.trim(), saved.trim());
  return { valid, needsUpgrade: valid };
}

function isWeakPassword(plain) {
  const p = String(plain ?? '');
  return p.length < 6 || KNOWN_WEAK.has(p) || KNOWN_WEAK.has(p.toLowerCase());
}

function generateTempPassword() {
  // 12 chars, unambiguous alphabet
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  const bytes = crypto.randomBytes(12);
  let out = '';
  for (let i = 0; i < 12; i++) out += alphabet[bytes[i] % alphabet.length];
  return out;
}

module.exports = { hashPassword, verifyPassword, isHashed, isWeakPassword, generateTempPassword, KNOWN_WEAK };
