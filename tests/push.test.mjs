/* node tests/push.test.mjs */
import assert from 'node:assert';
import { createECDH, createPublicKey, verify, createDecipheriv, hkdfSync } from 'node:crypto';
import { seal, sign, un64, b64 } from '../push/webpush.js';
import { handle } from '../push/worker.js';
const buf = x => Buffer.from(x);
/* the worked example in RFC 8291, appendix A */
{
  const pub = 'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8', p = un64(pub), jwk = { kty: 'EC', crv: 'P-256', x: b64(p.slice(1, 33)), y: b64(p.slice(33)) }, EC = { name: 'ECDH', namedCurve: 'P-256' };
  const pair = { publicKey: await crypto.subtle.importKey('raw', p, EC, true, []), privateKey: await crypto.subtle.importKey('jwk', { ...jwk, d: 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw' }, EC, false, ['deriveBits']) };
  const out = await seal({ keys: { p256dh: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4', auth: 'BTBZMqHH6r4Tts7J_aSIgg' } }, 'When I grow up, I want to be a watermelon', pair, un64('DGv6ra1nlYgDCS1FRnbzlw'));
  assert.equal(b64(out), 'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN');
}
/* a phone, written apart from the sender, that opens what it is sent */
export function phone(host = 'https://web.push.apple.com/') {
  const e = createECDH('prime256v1'), pub = e.generateKeys(), auth = Buffer.from(crypto.getRandomValues(new Uint8Array(16)));
  return { sub: { endpoint: host + b64(auth), keys: { p256dh: b64(pub), auth: b64(auth) } }, open(body) {
    const b = buf(body), salt = b.subarray(0, 16), n = b[20], from = b.subarray(21, 21 + n), data = b.subarray(21 + n);
    const ikm = buf(hkdfSync('sha256', e.computeSecret(from), auth, Buffer.concat([buf('WebPush: info\0'), pub, from]), 32));
    const d = createDecipheriv('aes-128-gcm', buf(hkdfSync('sha256', ikm, salt, 'Content-Encoding: aes128gcm\0', 16)), buf(hkdfSync('sha256', ikm, salt, 'Content-Encoding: nonce\0', 12)));
    d.setAuthTag(data.subarray(-16)); const t = Buffer.concat([d.update(data.subarray(0, -16)), d.final()]); assert.equal(t.at(-1), 2); return JSON.parse(t.subarray(0, -1)) } };
}
const v = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']), raw = await crypto.subtle.exportKey('raw', v.publicKey), secret = (await crypto.subtle.exportKey('jwk', v.privateKey)).d;
const env = { PROJECT: 'p', SITES: 'https://a.example http://localhost:4178', ABOUT: 'https://a.example/', VAPID_KEY: b64(raw), VAPID_SECRET: secret };
/* the signature is good, for the right service, and not for longer than a day */
{
  const [, t, k] = (await sign('https://web.push.apple.com/abc', { key: env.VAPID_KEY, secret, about: env.ABOUT })).match(/^vapid t=(.+), k=(.+)$/), [h, c, s] = t.split('.'), claims = JSON.parse(buf(un64(c)));
  assert.equal(k, env.VAPID_KEY); assert.equal(claims.aud, 'https://web.push.apple.com'); assert.ok(claims.exp * 1000 - Date.now() < 864e5);
  const p = un64(k), key = createPublicKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', x: b64(p.slice(1, 33)), y: b64(p.slice(33)) } });
  assert.ok(verify('sha256', buf(h + '.' + c), { key, dsaEncoding: 'ieee-p1363' }, un64(s)));
}
/* the sender, with a pretend database and push service */
const his = phone(), hers = phone(), evil = phone('https://evil.example/'), dead = phone('https://fcm.googleapis.com/fcm/send/'), S = x => ({ stringValue: x });
const token = u => 'e30.' + b64(buf(JSON.stringify({ sub: u }))) + '.sig-sig-sig-sig';
let got, status = 201;
const alert = (o = {}) => ({ by: S('her'), k: S('boba'), seen: { booleanValue: false }, at: { timestampValue: new Date().toISOString() }, ...o });
const net = alerts => async (u, o) => {
  u = String(u); if (!u.includes('/databases/')) { got.push([u, o]); return { ok: u.includes('fcm') ? false : status < 300, status: u.includes('fcm') ? 410 : status } }
  const path = u.split('/pairs/ABCD2345')[1]; if (path === undefined || o.headers.Authorization === 'Bearer ' + token('stranger')) return { ok: false, status: 403 };
  const j = path === '' ? { fields: { a: S('him'), b: S('her'), an: S('Leo'), bn: S('Mia') } } : path.startsWith('/subs') ? { documents: [['h1', 'him', his], ['d1', 'him', dead], ['e1', 'him', evil], ['s1', 'her', hers]].map(([id, by, p]) => ({ name: 'x/subs/' + id, fields: { by: S(by), s: S(JSON.stringify(p.sub)) } })) } : alerts[path.slice(8)] && { fields: alerts[path.slice(8)] };
  return j ? { ok: true, json: async () => j } : { ok: false, status: 404 } };
const ask = async (body, { who = 'her', from = 'https://a.example', method = 'POST', alerts = { a1: alert() } } = {}) => { got = []; const r = await handle(new Request('https://w.example/', { method, headers: { Origin: from, Authorization: 'Bearer ' + token(who) }, ...method === 'POST' ? { body: JSON.stringify(body) } : {} }), env, net(alerts)); return [r.status, await r.json().catch(() => null), r] };
let r = await ask({ pair: 'ABCD2345', alert: 'a1' });
assert.equal(r[0], 200); assert.equal(r[1].sent, 1); assert.deepEqual(r[1].gone.sort(), ['d1', 'e1']); assert.ok(!got.some(([u]) => u.includes('evil')));
const mine = got.find(([u]) => u === his.sub.endpoint); assert.deepEqual(his.open(mine[1].body), { t: 'Mia used a voucher!', b: 'Boba 珍珠奶茶券', id: 'a1' });
assert.ok(!got.some(([u]) => u === hers.sub.endpoint)); assert.throws(() => hers.open(mine[1].body));
r = await ask({ pair: 'ABCD2345', alert: 'a1' }, { alerts: { a1: alert({ k: S('hug') }) } }); assert.equal(his.open(got.find(([u]) => u === his.sub.endpoint)[1].body).t, 'Mia needs a hug!');
r = await ask({ pair: 'ABCD2345' }); assert.equal(r[1].sent, 1); assert.equal(got[0][0], hers.sub.endpoint); assert.equal(hers.open(got[0][1].body).id, 'test');
/* refused, with nothing sent */
const no = async (want, body, o) => { const x = await ask(body, o); assert.equal(x[0], want); assert.equal(got.length, 0) }, A = { pair: 'ABCD2345', alert: 'a1' };
await no(403, A, { who: 'stranger' }); await no(403, A, { who: 'third' }); await no(403, A, { from: 'https://b.example' }); await no(409, A, { who: 'him' }); await no(403, { ...A, alert: 'zz' });
await no(409, A, { alerts: { a1: alert({ at: { timestampValue: '2026-01-01T00:00:00Z' } }) } }); await no(409, A, { alerts: { a1: alert({ seen: { booleanValue: true } }) } });
await no(400, { pair: '../users' }); await no(400, { ...A, alert: '../../x' }); await no(405, A, { method: 'GET' });
r = await ask(A, { method: 'OPTIONS' }); assert.equal(r[0], 204); assert.equal(r[2].headers.get('Access-Control-Allow-Origin'), 'https://a.example');
status = 500; r = await ask(A); assert.equal(r[1].sent, 0); assert.ok(!r[1].gone.includes('h1'));
console.log('all good');
/* what the phone does with it: shows one notification, and a tap opens Shells or brings it forward */
{
  const { readFileSync } = await import('node:fs'), on = {}, shown = []; let opened = '', open = [];
  const self = { addEventListener: (n, f) => (on[n] ??= []).push(f), registration: { scope: 'https://a.example/Shells/', showNotification: async (t, o) => shown.push([t, o]) }, clients: { matchAll: async () => open, openWindow: async u => { opened = u } } };
  new Function('self', 'caches', 'location', readFileSync(new URL('../sw.js', import.meta.url), 'utf8'))(self, {}, { origin: 'https://a.example' });
  const fire = async (n, e) => { let w; on[n][0]({ ...e, waitUntil: p => w = p }); await w };
  await fire('push', { data: { json: () => ({ t: 'Mia needs a hug!', b: 'x', id: 'hug' }) } }); await fire('push', { data: null });
  assert.equal(shown[0][0], 'Mia needs a hug!'); assert.equal(shown[0][1].tag, 'hug'); assert.equal(shown[1][0], 'Shells');
  const tap = { notification: { close() {} } }; await fire('notificationclick', tap); assert.equal(opened, './'); opened = ''; let front = 0; open = [{ url: 'https://a.example/Shells/?x', focus: async () => front++ }]; await fire('notificationclick', tap); assert.ok(front && !opened);
}
console.log('phone all good');
