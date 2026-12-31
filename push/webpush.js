/* Web Push with nothing but Web Crypto: RFC 8291 (encryption), RFC 8188 (aes128gcm) and RFC 8292 (VAPID).
   Test: node tests/push.test.mjs */
const enc = new TextEncoder();
export const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const join = (...l) => { const out = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of l) { out.set(x, i); i += x.length } return out };
const EC = { name: 'ECDH', namedCurve: 'P-256' };

async function hkdf(salt, key, info, size) {
  const k = await crypto.subtle.importKey('raw', key, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, size * 8));
}

/* sub is {endpoint, keys: {p256dh, auth}}. pair and salt are only given by the test */
export async function seal(sub, text, pair, salt = crypto.getRandomValues(new Uint8Array(16))) {
  const theirs = un64(sub.keys.p256dh), auth = un64(sub.keys.auth);
  pair ??= await crypto.subtle.generateKey(EC, true, ['deriveBits']);
  const mine = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
  const secret = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', theirs, EC, false, []) }, pair.privateKey, 256));
  const ikm = await hkdf(auth, secret, join(enc.encode('WebPush: info\0'), theirs, mine), 32);
  const key = await crypto.subtle.importKey('raw', await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']);
  const iv = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, join(enc.encode(text), new Uint8Array([2]))));
  return join(salt, new Uint8Array([0, 0, 16, 0, mine.length]), mine, body);
}

/* vapid is {key: public key, secret: private key, about: a contact address}, the keys as unpadded base64url */
export async function sign(endpoint, vapid, now = Date.now()) {
  const p = un64(vapid.key), part = o => b64(enc.encode(JSON.stringify(o)));
  const k = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: b64(p.slice(1, 33)), y: b64(p.slice(33)), d: vapid.secret }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const t = part({ typ: 'JWT', alg: 'ES256' }) + '.' + part({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: vapid.about });
  return `vapid t=${t}.${b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, enc.encode(t)))}, k=${vapid.key}`;
}

export async function push(sub, text, vapid, send = fetch) {
  return send(sub.endpoint, { method: 'POST', headers: { Authorization: await sign(sub.endpoint, vapid), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'high' }, body: await seal(sub, text) });
}
