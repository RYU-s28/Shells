/* Run once: node push/setup.mjs. It logs in to Cloudflare in the browser, makes the key pair, puts the sender online and
   writes its address into config.js. The private key goes straight to Cloudflare and is never shown or saved here. */
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, rmSync, mkdtempSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { b64 } from './webpush.js';
const here = dirname(fileURLToPath(import.meta.url)), toml = join(here, 'wrangler.toml'), config = join(here, '..', 'config.js');
const run = (args, o = {}) => spawnSync('npx', ['--yes', 'wrangler@4.80.0', ...args], { cwd: here, stdio: 'inherit', ...o, env: { ...process.env, WRANGLER_SEND_METRICS: 'false', ...o.env } }).status === 0;
const stop = m => { console.error('\n' + m); process.exit(1) };
const before = readFileSync(toml, 'utf8'), setKey = k => writeFileSync(toml, before.replace(/^VAPID_KEY = ".*"$/m, `VAPID_KEY = "${k}"`));

/* only what is needed: who you are, and your Workers */
if (!run(['login', '--scopes', 'account:read', 'user:read', 'workers_scripts:write'])) stop('Cloudflare login did not finish. Log in at dash.cloudflare.com first, in the browser that opens, and check that your email is verified. Close any old Cloudflare login tabs, then run this again.');
let key = before.match(/^VAPID_KEY = "(.+)"$/m)?.[1], secret;
if (!key) {
  const p = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']);
  key = b64(await crypto.subtle.exportKey('raw', p.publicKey)); secret = (await crypto.subtle.exportKey('jwk', p.privateKey)).d; setKey(key);
}
const dir = mkdtempSync(join(tmpdir(), 'shells-')), out = join(dir, 'out.json');
const undo = m => { rmSync(dir, { recursive: true, force: true }); if (secret) writeFileSync(toml, before); stop(m) };
if (!run(['deploy'], { env: { WRANGLER_OUTPUT_FILE_PATH: out } })) undo('The sender could not be put online. Open Workers & Pages once at dash.cloudflare.com, then run this again.');
if (secret && !run(['secret', 'put', 'VAPID_SECRET'], { input: secret, stdio: ['pipe', 'inherit', 'inherit'] })) undo('The key could not be stored. Run this again.');
const url = readFileSync(out, 'utf8').trim().split('\n').map(l => JSON.parse(l)).flatMap(x => x.targets || []).find(t => /workers\.dev/.test(t));
if (!url) undo('Cloudflare did not give an address. Run this again.');
rmSync(dir, { recursive: true, force: true });
const at = (/^https:/.test(url) ? url : 'https://' + url).replace(/\/$/, ''), c = readFileSync(config, 'utf8');
writeFileSync(config, c.replace(/window\.SHELLS_PUSH = .*/, `window.SHELLS_PUSH = { url: '${at}', key: '${key}' };`));
console.log(`\nDone. Notifications are sent by ${at}`);
