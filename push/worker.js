/* Sends a partner's alert to a locked phone. It runs on Cloudflare Workers (push/README.md) and keeps nothing.
   It has no key to the database: it reads with the sender's own login, so firestore.rules decide what it may see, and it only
   sends what is really there: an alert the sender just made, to the phones their partner turned notifications on for. */
import SHOP from '../shoprules.js';
import { push } from './webpush.js';
const APPLE = /(^|\.)push\.apple\.com$/, OTHERS = /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com)$|\.notify\.windows\.com$/;
const FRESH = 15 * 60e3;

export async function handle(req, env, net = (...a) => fetch(...a)) {
  const from = req.headers.get('Origin') || '', ok = env.SITES.split(' ').includes(from);
  const head = { Vary: 'Origin', ...ok ? { 'Access-Control-Allow-Origin': from, 'Access-Control-Allow-Headers': 'authorization, content-type', 'Access-Control-Max-Age': '86400' } : {} };
  const say = (status, x) => new Response(x && JSON.stringify(x), { status, headers: { ...head, ...x ? { 'Content-Type': 'application/json' } : {} } });
  if (!ok) return say(403);
  if (req.method === 'OPTIONS') return say(204);
  if (req.method !== 'POST') return say(405);
  const auth = req.headers.get('Authorization') || '', raw = await req.text();
  let d; try { d = raw.length < 500 && JSON.parse(raw) } catch {}
  /* alert is left out for a test, which goes to the sender's own phones */
  if (!/^Bearer [\w.-]{20,4000}$/.test(auth) || !/^[A-Z2-9]{8}$/.test(d?.pair) || (d.alert !== undefined && !/^[\w-]{1,60}$/.test(d.alert))) return say(400);

  const base = `${env.DB || 'https://firestore.googleapis.com'}/v1/projects/${env.PROJECT}/databases/(default)/documents/pairs/${d.pair}`;
  const read = async p => { const r = await net(base + p, { headers: { Authorization: auth } }); if (!r.ok) throw r.status; return r.json() };
  try {
    /* the database refuses a login that is false or not in this pair, so past this line the name in the login can be trusted */
    const [subs, pair, alert] = await Promise.all([read('/subs?pageSize=20'), read(''), d.alert && read('/alerts/' + d.alert)]);
    const me = JSON.parse(atob(auth.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub, f = pair.fields, at = alert?.fields;
    if (![f.a.stringValue, f.b.stringValue].includes(me)) return say(403);
    if (at && (at.by.stringValue !== me || at.seen.booleanValue || Date.now() - Date.parse(at.at.timestampValue) > FRESH)) return say(409);
    const mine = f.a.stringValue === me, name = (mine ? f.an : f.bn).stringValue, who = name && name !== 'Shell' ? name : 'Your partner', c = at && SHOP.of(at.k.stringValue);
    const text = JSON.stringify(!at ? { t: 'Notifications are on 🐚', b: 'You’ll hear when your partner needs a hug or uses a voucher.', id: 'test' }
      : at.k.stringValue === 'hug' ? { t: `${who} needs a hug!`, b: '緊急抱抱 🤗', id: 'hug' } : { t: `${who} used a voucher!`, b: c ? `${c.name} ${c.zh}` : 'Open Shells to see it.', id: d.alert });
    let sent = 0; const gone = [];
    await Promise.all((subs.documents || []).filter(x => (x.fields.by.stringValue === me) === !at).map(async x => {
      const id = x.name.split('/').pop();
      try {
        const sub = JSON.parse(x.fields.s.stringValue), u = new URL(sub.endpoint);
        if (!env.TEST && (u.protocol !== 'https:' || u.port || !(APPLE.test(u.hostname) || OTHERS.test(u.hostname)))) return gone.push(id);
        const r = await push(sub, text, { key: env.VAPID_KEY, secret: env.VAPID_SECRET, about: env.ABOUT }, net);
        if (r.ok) sent++; else { console.log('push', u.hostname, r.status); if ([404, 410].includes(r.status)) gone.push(id) }
      } catch (e) { console.log('push', e.message) }
    }));
    return say(200, { sent, gone });
  } catch (e) { return say([401, 403, 404].includes(e) ? 403 : 502) }
}
export default { fetch: (req, env) => handle(req, env) };
