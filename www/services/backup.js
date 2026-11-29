/**
 * SmritiSetu — Encrypted family backup (backup.js, upgrade #12)
 * -------------------------------------------------------------
 * Passphrase-encrypted full export / restore for moving between devices
 * without any cloud. AES-GCM-256 with PBKDF2-SHA256 key derivation
 * (120k iterations). Envelope: `SSB1.<base64url(salt|iv|cipher)>`.
 * Works in browsers and node (globalThis.crypto); never throws
 * synchronously — all failures reject the promise.
 */

const PREFIX = 'SSB1.';
const ITERATIONS = 120000;

function webcrypto() {
  const c = (typeof globalThis !== 'undefined' && globalThis.crypto) || null;
  const s = (c && c.subtle) || null;
  if (!s) throw new Error('WebCrypto unavailable on this device.');
  return { crypto: c, subtle: s };
}

function nodeBuffer() {
  try {
    return (typeof globalThis !== 'undefined' && globalThis.Buffer) || null;
  } catch (_) {
    return null;
  }
}

function b64u(bytes) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  const Buf = nodeBuffer();
  const b64 = (typeof btoa !== 'undefined')
    ? btoa(bin)
    : (Buf ? Buf.from(bin, 'binary').toString('base64') : (() => { throw new Error('Base64 unavailable.'); })());
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function unb64u(str) {
  const b64 = String(str).replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
  if (typeof atob !== 'undefined') {
    const bin = atob(b64 + pad);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  const Buf = nodeBuffer();
  if (!Buf) throw new Error('Base64 unavailable.');
  return new Uint8Array(Buf.from(b64 + pad, 'base64'));
}

async function deriveKey(passphrase, salt) {
  const { subtle } = webcrypto();
  const base = await subtle.importKey(
    'raw', new TextEncoder().encode(String(passphrase)), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function encryptBackup(jsonText, passphrase) {
  if (!passphrase || String(passphrase).length < 4) {
    throw new Error('A passphrase (4+ characters) is required to protect the backup.');
  }
  const { crypto, subtle } = webcrypto();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt);
  const cipher = new Uint8Array(await subtle.encrypt(
    { name: 'AES-GCM', iv }, key, new TextEncoder().encode(String(jsonText))));
  const packed = new Uint8Array(salt.length + iv.length + cipher.length);
  packed.set(salt);
  packed.set(iv, salt.length);
  packed.set(cipher, salt.length + iv.length);
  return PREFIX + b64u(packed);
}

export async function decryptBackup(payload, passphrase) {
  if (!passphrase) throw new Error('The backup passphrase is required.');
  const raw = String(payload || '');
  if (!raw.startsWith(PREFIX)) throw new Error('Not a SmritiSetu backup file.');
  const { subtle } = webcrypto();
  const packed = unb64u(raw.slice(PREFIX.length));
  if (packed.length < 16 + 12 + 16) throw new Error('Backup file is damaged.');
  const salt = packed.slice(0, 16), iv = packed.slice(16, 28), cipher = packed.slice(28);
  const key = await deriveKey(passphrase, salt);
  try {
    return new TextDecoder().decode(await subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher));
  } catch (_) {
    throw new Error('Wrong passphrase or damaged backup file.');
  }
}

/** Minimal shape check before a restore overwrites local state. */
export function looksLikeBackup(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  if (data.notice !== undefined && typeof data.notice !== 'string') return false;
  return true;
}
