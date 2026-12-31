# Shells
Shells · Learn Mandarin through karaoke, synced lyrics and spaced repetition.

Listen → sing → understand the lyrics → remember the words → use them in real conversations.

## Tabs
- **Home**: streak, shells, the next song, a daily quest and the song path (Shore, Shallows, Deep water, Sunset Bay, Moonlight Lagoon, Pearl Paradise and Midnight Ocean)
- **Practice**: opened from a song's three dots, its sheet on Home, or **Continue practicing** in Music, with synced lyrics, counted line repeats, replay, speed, saved lines and line study. **Options** sets pinyin, English, highlighting, repeats, pauses, singer fading, shadowing and more, and is remembered
- **Music**: **Songs** in their shell numbers, with instant search (Chinese, pinyin or artist) and sorting; **Favorites**, filled by the hearts; and **Playlists** with your own names, covers and order. Tapping a song plays it in the bar above the tabs; its three dots hold Sing, Practice, playlists and editing. `music.js` and `music.css` are this tab
- **Book**: opens your textbook straight on its lessons, 時代華語 1 unless you used another one last. The books button at the top left lists your books and saved pages
- **Review**: today's cards in three views. **All** has every word and the extra review, **Songs** the words you saved from songs, and **Books** your textbooks with their lessons
- **Me**: your name, day or night, this week, Karaoke scores, recordings, saved words, shells and daily goal. **Progress** has week, month and all-time numbers, vocabulary, song mastery and the 14-week calendar. The gear opens Settings, with Google Drive. `me.js` and `me.css` are these screens

Shells turns dark at 6 PM and light again at 6 AM, by the clock on your device. **Day**, **Night** and **Auto** at the top of Me change that, and Settings chooses whether Auto follows the clock or the device.

## Sing
**Sing** on a song opens a full-screen stage. **Practice** opens the song line by line.

- **Modes**: Karaoke is the scored one: stars at 40, 60 and 80, a Perfect Pearl bonus from 95, and more shells for more stars. Sing along and Duet are just for fun, though finishing a duet earns 5 shells. Each has its own remembered settings. **Record my voice** works in all three and starts off for every song. After a song, **Practice mistakes** repeats the hard lines slower
- **Notes to sing** are read from the song's own recording, on your device, the first time you sing it. They are never made up. A few can be wrong where the music is busy, and if the melody isn't clear there is no score.
- **Score**: pitch 50, timing 30, long notes 10, completion 10. `STRICT` in `singcore.js` sets the difficulty, now 0.5 of the original. It needs the microphone. On speaker, turn the original singer down, or the mic hears them too. Headphones work best.
- **Original singer**: lowered by removing the middle of the stereo sound, so some of the voice can stay. For a clean backing, add separate backing and vocal files in **Volume and mix**. Shells can't split a song itself.
- **Recordings** stay on your device, under **Me → My recordings**. They are never uploaded.
- **Score line**: in Karaoke a thin bar under the notes fills up as you sing, with stars at 40, 60 and 80 and a pearl at 95. It ends on the final score. Tap it for the goals. `singbar.js`
- **Skipping**: a Karaoke run is sung straight through, except that **Skip intro** and **Skip outro** show up when there are no words for a while before the first line or after the last. The song bar and tapping lyric lines only jump in the other modes.
- **Microphone delay**: use **Microphone → Measure it for me**, once for headphones and once for speaker.

- **The ending** is a moonlit beach. The first one takes 10 seconds, later ones 3.6, and a tap skips it. He sits down beside her and she rests her head on his shoulder, whatever the score. The score adds shooting stars from 40, sparkling water from 60, glowing shells from 80, a golden pearl from 95, and at 100 they hold hands. Sing along, Duet and Practice have their own results under the same scene. It is drawn and animated in `ending.js` and `ending.css`. Soft beach sounds play under it: light waves and far gulls by day, slow waves and crickets by night. `sea.js` makes them without any audio files, and Settings can turn them off.

- **History**: every finished song is kept with its date in `S.game.runs`, with score, pitch and timing for Karaoke. It is part of backups and Drive sync. Scores from before the list started only have their best.

`singcore.js` finds pitch and melody and scores, `singaudio.js` handles the microphone, mix and recordings, `sing.js` is the screen, `singsetup.js` is the mode choice and settings, and `gulls.js` draws the beach and seagulls. `learn.js` is the Practice screen. Test the first with `node tests/singcore.test.js`. `tests/sing-demo.js` adds a made-up song and a pretend singer for trying the screen in a browser. The rounded Chinese font loads from Google Fonts when you open the stage.

## Flashcards
**Review now** opens a full-screen session. Tap the card to turn it, then swipe left for Again, down for Hard, right for Good or up for Easy. The four buttons do the same and show when the word would come back. On a keyboard, use Space, the arrow keys or 1 to 4, and Z to undo.

- New words go through short steps (1, 6 or 10 minutes) before their first day. After that the wait grows with each good answer.
- Finishing a review earns 1 shell a word, 5 more for a pearl (five Good or Easy answers in a row), and a scallop for the collection. Extra review never changes when a card comes back and earns nothing.
- Examples are lines from your own songs, books and saved sentences. New cards a day, hints, pinyin and swiping are in the settings button on the Review tab.

`srs.js` decides when cards come back, `cards.js` and `cards.css` are the screens. Test the timing with `node tests/srs.test.js`.

## Books
The authorized **時代華語 1** book is built into Shells and appears automatically in the **Book** tab. It is stored as the separate `assets/books/shidai-1.shellbook` asset, cached in the browser and by the service worker for offline learning. Google Drive is not needed to access it. There is no import or remove button: books are added as assets.

The bundled book has the permanent ID `shidai-1`. Each lesson's permanent ID is its explicit `id` in the book file, and each vocabulary ID is its exact Traditional Chinese lexicon headword. Keep those IDs unchanged when editing or replacing the book; lesson numbers and display text can change independently. On app startup Shells checks the bundled asset for content changes and refreshes the cached copy without clearing progress. Progress, cards and rewards remain in Shells' separate user data; bump the book's `v` when publishing an improved edition so Drive copies can also recognize it as newer.

Only include textbooks in this public repository when you own them or have permission to redistribute them publicly. PDFs and private source material remain ignored; `.gitignore` allows only the authorized bundled `.shellbook` asset.

- Starting a lesson adds that lesson's words to your new cards. They still arrive a few a day. **Pause** puts away the ones you haven't studied
- The book and every lesson are a path of shells. Outline is not started, bright pink with a glow is where you are, pink with a tick is finished, gold with stars is mastered, and the open shell with a pearl is the lesson challenge. Tap a shell and it opens in place, one at a time: finished activities, **Start lesson**, new and due words, and a menu with pause and reset. A reset clears that lesson's activities on every device and keeps cards and shells
- **Start lesson** and **Continue learning** go straight to the next unfinished activity, and **Continue** under each one leads on to the next, through the mock exam and into the next lesson. **Explore lesson** opens the lesson's shells to pick from. Leaving is always safe: half-done exercises, exams, roles and readings are kept on the device (`keepPart` in `lesson.js`), and the place in the lesson syncs
- Each lesson is a path of dialogues, reading, speaking and a lesson review, and every part is open from the start. Dialogues have tappable words, pinyin and English on their own, speeds, and **Try a role**, alone or with a friend. **Words** opens as flashcards, seven new ones at a time
- Lines are read by the device's own voice. Speaking uses the browser's speech recognition, and without it you confirm that you said the line
- A word has one card and one schedule, wherever you meet it. Its sheet lists the lessons, songs, saved sentences and your own sentences it is in, and learning it in a song counts for the lesson
- **Skip**, beside **Explore lesson**, is for lessons someone already knows: the mock exam, and 95% or more marks the whole lesson as completed (`done['1.v.out']`). A lower score changes nothing. It gives the test's shells only, and the words stay to be learned
- Speaking can be skipped anywhere, but a step with skipped speaking isn't finished until those lines are said. Each end screen offers just the skipped ones
- **Shells**, each given once: dialogue 15, vocabulary set 25, grammar 20, speaking 30, lesson test 50 (80% or more), perfect test 100, whole lesson mastered 100, whole book 500, and 10 for the first review of a day. `WINS` in `books.js` sets them

`books.js` is the shelf, lessons, dialogues, reading and speaking, `lesson.js` the exercises, quiz, mock exam and writing, `bookart.js` the drawings and `books.css` the look.

## Songs
Every song plays from your own audio file (MP3, M4A or WAV). **Import songs**, in Me → Settings, takes many files at once, matches them to the song path by file name and tags, and lets you fix wrong matches. It then finds the lyrics, fits the words, and lists the songs that still need timing by hand.

Files stay in the browser, and go to your private Google Drive if it is connected. On another device with the same Drive, a song downloads when you tap it and then works offline. Songs saved earlier with a YouTube link keep their lyrics, timing and progress, and play again once their song file is in Drive.

The path itself is the `PATH` list in `songs.js`. Stars, shells and quests are in `game.js`.

## Shell Shop

The bag at the top of Home opens it. Shells buy love coupons and things for the crab to wear. The Emergency Hug is always free.

- Prices and limits are the `COUPONS` list in `shoprules.js`. Weeks start on Monday and months on the 1st, both in Taiwan time. A full date day comes back two months after the last one was bought or used
- A coupon that is kept still counts, so they can't be saved up past the limit
- Vouchers are in `S.shop` and sync through Drive. If two offline phones both take the last coupon, or spend the same shells, the later unused voucher is given back
- **Partner alerts**, under My vouchers, links two accounts: one makes a code, the other types it in. A used voucher or a hug then shows up in the other one's Shells, and the sender sees when it was seen. `partner.js` does it, and `firestore.rules` lets only those two read the alerts. The code works once, for a day
- In-app alerts show while Shells is open. Notifications on a locked phone are sent by a small Cloudflare Worker, set up in [push/README.md](push/README.md). Without a link, the message opens the phone's share sheet
- `shop.js` is the pages, `shopart.js` the drawings and `WEAR` items, `shop.css` the look. Test: `node tests/shop.test.js`

## Run it
There is nothing to build.

```bash
npm start
```

Then open http://localhost:4178. Use Chrome for pronunciation practice.

Songs, lyrics and progress stay in your browser unless you log in or connect Google Drive. No audio is included in this repository.

## First time
`welcome.js` shows three welcome screens to someone with no progress, account or Drive on the phone, and one-time tips on the first lesson, Karaoke and voucher. The words are in `HI` and `HINTS`. **Me → Settings → Show the welcome again** brings the screens back.

## Log in
An optional email and password login keeps words, scores, book progress, shells and vouchers online, and the same on every phone. Songs, favorites and saved song lines are not part of it. The code is `account.js`, and it stays hidden until `config.js` has a Firebase config.

1. In [Firebase](https://console.firebase.google.com/), create a project. Google Analytics is not needed.
2. **Authentication → Sign-in method**: turn on **Email/Password**.
3. **Firestore Database**: create one in production mode. In **Rules**, paste `firestore.rules` and publish. They let each person open only their own progress, and linked partners their own alerts. Publish them again whenever that file changes.
4. **Project settings → Your apps**: add a **Web app** and copy its `apiKey` and `projectId` into `SHELLS_FIREBASE` in `config.js`. Both are public by design.
5. Create your accounts in Shells. To keep strangers from making accounts, then turn off **Enable create (sign-up)** in **Authentication → Settings → User actions**.

## Google Drive sync
Shells keeps songs, lyrics, cards and progress the same on every device, using a `Shells library` folder in your own Google Drive. Songs you put in that folder yourself show up in the app, matched by name. You can move the folder anywhere in your Drive, and it can stay private.

It asks for two permissions: `drive.file` to save its own files, and `drive.readonly` to notice songs you added by hand. Google has no permission for a single folder, so the second one covers all of Drive, but the code only looks inside the Shells folder. Without it, everything else still works. Google treats it as a restricted permission and shows a warning until an app is verified. For personal use, keep the app in **Testing** and add yourself as a test user.

**Me → Settings → Copy songs to this phone** is for someone who shouldn't have to log in: sign in once on their phone, and Shells copies the songs, lyrics and timing, then signs out. Cards, streaks and settings are not copied.

To set it up for your own copy:
1. In [Google Cloud](https://console.cloud.google.com/), create a project and enable the **Google Drive API**.
2. In **Google Auth platform**, set up the app, choose **External**, and add your Google account under **Audience → Test users**.
3. In **Clients**, create a **Web application** client. Under **Authorized JavaScript origins**, add the site's address, such as `https://ryu-s28.github.io`.
4. In **Data Access**, add the scopes `drive.file` and `drive.readonly`.
5. Put the client ID in `config.js`. It is public by design. Never add a client secret.
6. In Shells, open **Me → Settings → Connect Google Drive** on each device.

## Lyrics
**Find lyrics** looks up a match on [LRCLIB](https://lrclib.net/) and keeps it on your device. Songs on Home already know their match, so their lyrics are added by themselves. With Google Drive connected, each song's lyrics are also saved as an `.lrc` file beside it in `Shells library`.

When you open a song without line times, Shells looks it up on LRCLIB by title, artist and length, and adds the lyrics or times by itself. If you pasted your own lyrics, only the times are added. If nothing matches and the song has an audio file, line times are estimated from the file.

The Home recordings have checked times for every line and character in `timing.js`, measured from those exact files (`tests/time-songs.js` shows how) and applied by `checked.js`. They replace times made for another copy of the song, except lines you tapped yourself.

Words in other languages are highlighted and scored like the Chinese ones: one step per English word, one per Korean or Japanese syllable. Their times come from `timing.js` where known, otherwise they are spread by syllables between the Chinese characters around them. Lyrics are kept in Traditional; stray Simplified characters are changed when Shells opens or lyrics are added.

How the word highlight is timed in other songs, best first:
1. **Tapped by you**: choose **Tap each word myself** under **••• → Lyric timing** in Practice. These times are never changed by automatic timing.
2. **Timed by listening**: a small speech model on your device listens for the lyrics you already have, and characters that sound the same. What it can't make out is filled in from the rhythm. The song file is read directly.
3. **LRCLIB phrases**: some songs there have phrase times, usually one or two per Chinese line. Characters are estimated between them.
4. **Estimated** from the line's start and end.

The listener downloads once (36 MB) when you first use it and then stays in the browser. The sound is never saved or sent. It understands Mandarin only.

**Time words automatically** runs the lookup and matching again.

## Learning a word
Tap any word for its sheet. The example is the word's own line in the song, and its play button plays that part of the song.

- **Speak** draws the pitch of your voice next to the tone you're aiming for, for words of up to four characters. If the listener is downloaded, it checks the sounds too.
- **Write** checks each stroke and its order. A few rare characters have no stroke guide.
- **New** adds the word to your cards, **Familiar** brings it back in 5 days, and **By heart** counts it as known.

## English translations
Shells translates every lyric line ahead of time with [MyMemory](https://mymemory.translated.net/), which is free and needs no key. Only the lyric text is sent. It has a daily limit per internet connection. If that runs out, Shells tries again every hour or so. Edit any line under **Study line**; your own translations are never replaced.

## Tide Pool: shared recordings
Music shows recordings people made themselves and shared earlier, and plays them without a login. Shells no longer adds songs to this list and never makes a Drive file public. The list lives in a Google Sheet run by [`apps-script/Code.gs`](apps-script/Code.gs), whose web app address is `SHELLS_SHARED_URL` in `config.js`. Its owner can hide or remove songs under **Me → Tide Pool admin**. Playing the recordings needs `SHELLS_GOOGLE_API_KEY`, restricted to the Google Drive API and this site's address.

## Loading screens and offline use
The first loading screen is written directly in `index.html`, so it shows before anything else arrives. It stays for about 4 seconds even when everything is ready (`SHOW_MS` in `load.js`), and a tap on it skips the wait. `load.js` holds the other scenes and fetches the dictionary after the app has opened. `sw.js` keeps a copy of the app for opening without internet; it always asks the network first, so updates show right away.

When you change files, also change the `?v=` tags in `index.html`, so phones don't mix old and new files.

## Rebuild the dictionary
`dict.js` is generated. To make it again:

```bash
npm install
npm run build:dict
```

## Credits
- Dictionary: [CC-CEDICT](https://cc-cedict.org/), CC BY-SA 4.0. `dict.js` is a trimmed version that uses Taiwan readings where listed, under the same license.
- Character conversion: [opencc-js](https://github.com/nk2028/opencc-js) and OpenCC, MIT and Apache 2.0
- Lyric lookup: [LRCLIB](https://lrclib.net/). Lyrics belong to their owners.
- Font: Nunito, SIL Open Font License 1.1
- Icons: [Lucide](https://lucide.dev/), ISC

- Stroke order: [Hanzi Writer](https://hanziwriter.org/) 3.7.3, MIT. Each character's strokes load from `hanzi-writer-data` 2.0.1 on jsDelivr (Arphic Public License) the first time you write it.
- Listener: [`vendor/hear/model.int8.onnx`](vendor/hear), an 8-bit version of sherpa-onnx-streaming-zipformer-small-ctc-zh-2025-04-01 by [k2-fsa](https://github.com/k2-fsa/sherpa-onnx), Apache 2.0, taken unchanged from the npm package `ptmaker-asr-zh-ctc` 1.0.0. It runs with [ONNX Runtime Web](https://onnxruntime.ai/) 1.22.0, MIT.

License texts are in [`licenses/`](licenses).
