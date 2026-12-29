# Shells
Shells · Learn Mandarin through karaoke, synced lyrics and spaced repetition.

Listen → sing → understand the lyrics → remember the words → use them in real conversations.

## Tabs
- **Home**: streak, shells, the next song, a daily quest and the song path (Shore, Shallows, Deep water, More music)
- **Karaoke**: the last song in Learn, with synced lyrics, fading pinyin, line looping, vocal reduction and line study
- **Music**: importing, your library, playlists and shared recordings
- **Practice**: flashcards, recall and speaking practice
- **Me**: progress, stats, Google Drive and settings

## Sing
**Sing** on a song opens a full-screen stage. **Learn** still opens the Karaoke tab.

- **Modes**: Sing along, Karaoke, Practice (repeat lines, slower), Record and Duet
- **Notes to sing** are read from the song's own recording, on your device, the first time you sing it. They are never made up. A few can be wrong where the music is busy, and if the melody isn't clear there is no score.
- **Score**: pitch 50, timing 30, long notes 10, completion 10. It needs the microphone. On speaker, turn the original singer down, or the mic hears them too. Headphones work best.
- **Original singer**: lowered by removing the middle of the stereo sound, so some of the voice can stay. For a clean backing, add separate backing and vocal files in **Volume and mix**. Shells can't split a song itself.
- **Recordings** stay on your device, under **Me → My recordings**. They are never uploaded.
- **Microphone delay**: use **Microphone → Measure it for me**, once for headphones and once for speaker.

`singcore.js` finds pitch and melody and scores, `singaudio.js` handles the microphone, mix and recordings, and `sing.js` is the screen. Test the first with `node tests/singcore.test.js`. `tests/sing-demo.js` adds a made-up song and a pretend singer for trying the screen in a browser. The rounded Chinese font loads from Google Fonts when you open the stage.

## Songs
Every song plays from your own audio file (MP3, M4A or WAV). **Import songs** takes many files at once, matches them to the song path by file name and tags, and lets you fix wrong matches. It then finds the lyrics, fits the words, and lists the songs that still need timing by hand.

Files stay in the browser, and go to your private Google Drive if it is connected. On another device with the same Drive, a song downloads when you tap it and then works offline. Songs saved earlier with a YouTube link keep their lyrics, timing and progress, and play again once their song file is in Drive.

The path itself is the `PATH` list in `songs.js`. Stars, shells and quests are in `game.js`.

## Run it
There is nothing to build.

```bash
npm start
```

Then open http://localhost:4178. Use Chrome for pronunciation practice.

Songs, lyrics and progress stay in your browser unless you connect Google Drive. No audio is included in this repository.

## Google Drive sync
Shells keeps songs, lyrics, cards and progress the same on every device, using a `Shells library` folder in your own Google Drive. Songs you put in that folder yourself show up in the app, matched by name. You can move the folder anywhere in your Drive, and it can stay private.

It asks for two permissions: `drive.file` to save its own files, and `drive.readonly` to notice songs you added by hand. Google has no permission for a single folder, so the second one covers all of Drive, but the code only looks inside the Shells folder. Without it, everything else still works. Google treats it as a restricted permission and shows a warning until an app is verified. For personal use, keep the app in **Testing** and add yourself as a test user.

**Me → Copy songs to this phone** is for someone who shouldn't have to log in: sign in once on their phone, and Shells copies the songs, lyrics and timing, then signs out. Cards, streaks and settings are not copied.

To set it up for your own copy:
1. In [Google Cloud](https://console.cloud.google.com/), create a project and enable the **Google Drive API**.
2. In **Google Auth platform**, set up the app, choose **External**, and add your Google account under **Audience → Test users**.
3. In **Clients**, create a **Web application** client. Under **Authorized JavaScript origins**, add the site's address, such as `https://ryu-s28.github.io`.
4. In **Data Access**, add the scopes `drive.file` and `drive.readonly`.
5. Put the client ID in `config.js`. It is public by design. Never add a client secret.
6. In Shells, open **Me → Connect Google Drive** on each device.

## Lyrics
**Find lyrics** looks up a match on [LRCLIB](https://lrclib.net/) and keeps it on your device. Songs on Home already know their match, so their lyrics are added by themselves. With Google Drive connected, each song's lyrics are also saved as an `.lrc` file beside it in `Shells library`.

When you open a song without line times, Shells looks it up on LRCLIB by title, artist and length, and adds the lyrics or times by itself. If you pasted your own lyrics, only the times are added. If nothing matches and the song has an audio file, line times are estimated from the file.

How the word highlight is timed, best first:
1. **Tapped by you**: choose **Tap each word myself** in Karaoke. These times are never changed by automatic timing.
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
The first loading screen is written directly in `index.html`, so it shows before anything else arrives. `load.js` holds the other scenes and fetches the dictionary after the app has opened. `sw.js` keeps a copy of the app for opening without internet; it always asks the network first, so updates show right away.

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
