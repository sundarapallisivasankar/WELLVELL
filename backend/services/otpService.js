const crypto = require('crypto');

// Email verification without an OTP database table: the 6-digit code,
// the email it belongs to, and its expiry are packed into a JSON
// payload, then encrypted (AES-256-GCM, authenticated so it can't be
// tampered with) using a key derived from OTP_SECRET. The resulting
// token is handed to the client alongside the emailed code; the client
// carries both forward and the server only needs to decrypt the token
// to check them - no server-side storage, nothing to clean up.
const ALGORITHM = 'aes-256-gcm';
const OTP_TTL_MS = 15 * 60 * 1000; // 15 min - long enough to finish filling the rest of the form after verifying

const getKey = () => {
  const secret = process.env.OTP_SECRET || process.env.JWT_SECRET;
  if (!secret) throw new Error('OTP_SECRET (or JWT_SECRET) must be set to issue verification codes');
  return crypto.createHash('sha256').update(secret).digest(); // 32 bytes for aes-256
};

// Generates a fresh 6-digit code + its encrypted token for the given email.
const generateOtp = (email) => {
  const otp = String(crypto.randomInt(100000, 1000000));
  const payload = JSON.stringify({ email: email.toLowerCase().trim(), otp, exp: Date.now() + OTP_TTL_MS });

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(payload, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  const token = Buffer.concat([iv, authTag, encrypted]).toString('base64url');
  return { otp, token };
};

// Decrypts the token and checks it matches the given email + code and
// hasn't expired. Any decryption failure (wrong key, corrupted/forged
// token) is treated as an invalid code rather than a server error.
const verifyOtp = ({ email, otp, token }) => {
  try {
    const raw = Buffer.from(token, 'base64url');
    const iv = raw.subarray(0, 12);
    const authTag = raw.subarray(12, 28);
    const encrypted = raw.subarray(28);

    const decipher = crypto.createDecipheriv(ALGORITHM, getKey(), iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
    const payload = JSON.parse(decrypted);

    if (payload.email !== String(email).toLowerCase().trim()) return { valid: false, reason: 'This code was issued for a different email address' };
    if (Date.now() > payload.exp) return { valid: false, reason: 'This code has expired - request a new one' };
    if (payload.otp !== String(otp).trim()) return { valid: false, reason: 'Incorrect verification code' };
    return { valid: true };
  } catch {
    return { valid: false, reason: 'Invalid or corrupted verification token' };
  }
};

module.exports = { generateOtp, verifyOtp };
