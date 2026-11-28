const crypto = require("crypto");
const PREFIX = "enc:v1:";

function getKey() {
  const buf = Buffer.from(process.env.BANK_ENC_KEY || "", "hex");
  if (buf.length !== 32) throw new Error("BANK_ENC_KEY must be 64 hex characters (32 bytes)");
  return buf;
}

const isEncrypted = (v) => typeof v === "string" && v.startsWith(PREFIX);

function encrypt(plain) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getKey(), iv);
  const ct = Buffer.concat([cipher.update(String(plain), "utf8"), cipher.final()]);
  return PREFIX + Buffer.concat([iv, cipher.getAuthTag(), ct]).toString("base64");
}

function decrypt(stored) {
  if (!stored || !isEncrypted(stored)) return stored;   // old plain-text rows still work
  const raw = Buffer.from(stored.slice(PREFIX.length), "base64");
  const decipher = crypto.createDecipheriv("aes-256-gcm", getKey(), raw.subarray(0, 12));
  decipher.setAuthTag(raw.subarray(12, 28));
  return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8");
}

const maskAccount = (n) => (n ? "XXXXXX" + String(n).slice(-4) : "");

module.exports = { encrypt, decrypt, isEncrypted, maskAccount };