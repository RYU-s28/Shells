# Partner notifications
Sends a hug or used voucher to a locked phone, straight from Shells. `worker.js` runs on Cloudflare Workers' free plan. It stores nothing and has no key to the database: it reads with the sender's own login, so `firestore.rules` decide what it may see.

1. Publish `firestore.rules` in Firebase.
2. Make a free account at [cloudflare.com](https://dash.cloudflare.com/sign-up) and open **Workers & Pages** once.
3. Run `node push/setup.mjs`. It opens a Cloudflare login in the browser, puts the sender online, and fills in `config.js` and `wrangler.toml`.
4. Bump the `?v=` tag and push.
5. On each iPhone: open the site in Safari, **Share → Add to Home Screen**, open Shells from the Home Screen, log in, then **My vouchers → Partner alerts → Turn on notifications**.

The private key is only in Cloudflare. If you ever make a new pair, each phone gets a new address the next time Shells opens. Run `node push/setup.mjs` again after changing coupon names, since the sender carries a copy.

Test: `node tests/push.test.mjs`
