// Google OAuth client ID for Drive sync. It is public by design: it only works from the web
// addresses allowed in Google Cloud. Never put a client secret here.
window.SHELLS_GOOGLE_CLIENT_ID = '837665674508-06dbboardv3jmv2ihime3cqvhtaasi80.apps.googleusercontent.com';

// Browser API key for playing recordings their maker has made public. Restrict it to the Google Drive API and
// this site's address. Leave empty to turn it off.
window.SHELLS_GOOGLE_API_KEY = 'AIzaSyBD0iw6F5U6FT4bCZgigi3gLR4Aa-mqJu4';

// Web app address of apps-script/Code.gs, for the shared song list. Leave empty to turn it off.
window.SHELLS_SHARED_URL = 'https://script.google.com/macros/s/AKfycbx2BbFIKWTIOrKp030LTgOwLrA0iFag1K6KkHllHN0UiKINXg1XrNjs3yZa-M3EQI_E/exec';

// Firebase web config, for logging in with an email and password. Public by design: firestore.rules keeps each
// person's progress to themselves. Leave empty to turn logging in off.
window.SHELLS_FIREBASE = { apiKey: 'AIzaSyDPtW9JvXNYLw8vyCJebPNb2y25X1xklUk', projectId: 'shells-cea0b' };

// The sender of partner notifications (push/README.md), and its public key. push/setup.mjs fills these in. Empty is off.
window.SHELLS_PUSH = { url: 'https://shells-push.shells-app.workers.dev', key: 'BNV3RxAwG9xRA-O6k2kc-jW4_pHPWQdmwY_2BxbpidFb2JyxFe_gzXJZnxbe6YbDw0j8FkjGXll9OxxfIhAHdkQ' };
