# Shells
Shells · Learn Mandarin through karaoke, synced lyrics and spaced repetition.

Listen → sing → understand the lyrics → remember the words → use them in real conversations.

## Tabs
- **Home**: daily goal, streak, recent songs and cards ready to review
- **Music**: your library, playlists, covers, and audio and lyric import (LRC, SRT, VTT, TXT), with Simplified turned into Traditional
- **Karaoke**: synced lyrics, fading pinyin, line looping, vocal reduction, timing fixes and line study
- **Review**: spaced-repetition flashcards, recall, song words and speaking practice
- **Progress**: vocabulary growth, song mastery, activity, settings and backup

## Run it
There is nothing to build.

```bash
npm start
```

Then open http://localhost:4178. Use Chrome for pronunciation practice.

Songs, lyrics and progress stay in your browser unless you connect Google Drive. No audio is included in this repository.

## Google Drive sync
Shells can keep songs, lyrics, cards and progress the same on every device, using a `Shells library` folder in your own Google Drive. It asks only for the `drive.file` permission, so it can see only files it made. You can move that folder anywhere in your Drive.

To set it up for your own copy:
1. In [Google Cloud](https://console.cloud.google.com/), create a project and enable the **Google Drive API**.
2. In **Google Auth platform**, set up the app, choose **External**, and add your Google account under **Audience → Test users**.
3. In **Clients**, create a **Web application** client. Under **Authorized JavaScript origins**, add the site's address, such as `https://ryu-s28.github.io`.
4. Put the client ID in `config.js`. It is public by design. Never add a client secret.
5. In Shells, open **Progress → Connect Google Drive** on each device.

## YouTube and lyrics
A song with a YouTube link and no audio file plays its video inside Shells, with synced lyrics. **Find lyrics** looks up a match on [LRCLIB](https://lrclib.net/) and keeps it on your device.

When you open a song without line times, Shells looks it up on LRCLIB by title, artist and length, and adds the lyrics or times by itself. If you pasted your own lyrics, only the times are added. If nothing matches and the song has an audio file, line times are estimated from the file.

How the word highlight is timed, best first:
1. **Tapped by you**: choose **Tap each word myself** in Karaoke. These times are never changed by automatic timing.
2. **Timed by listening**: a small speech model on your device listens for the lyrics you already have, and characters that sound the same. What it can't make out is filled in from the rhythm. Songs with an audio file are read directly. For YouTube songs, **Listen while it plays** uses your microphone.
3. **LRCLIB phrases**: some songs there have phrase times, usually one or two per Chinese line. Characters are estimated between them.
4. **Estimated** from the line's start and end.

YouTube only lets a video's owner download captions, so **Use the video's captions** takes a pasted transcript or an SRT or VTT file. If the words match, the lyrics you have keep their finer timing and are moved as a whole to fit the video.

The listener downloads once (36 MB) when you first use it and then stays in the browser. The sound is never saved or sent. It understands Mandarin only.

YouTube's sound can't be read by a web page, so those songs use 3 or 4 until you let Shells listen, tap them or add the audio file. **Time words automatically** runs the lookup and matching again.

## Learning a word
Tap any word for its sheet. The example is the word's own line in the song, and its play button plays that part of the song.

- **Speak** draws the pitch of your voice next to the tone you're aiming for, for words of up to four characters. If the listener is downloaded, it checks the sounds too.
- **Write** checks each stroke and its order. A few rare characters have no stroke guide.
- **New** adds the word to your cards, **Familiar** brings it back in 5 days, and **By heart** counts it as known.

## English translations
Shells translates every lyric line ahead of time with [MyMemory](https://mymemory.translated.net/), which is free and needs no key. Only the lyric text is sent. It has a daily limit per internet connection. If that runs out, Shells tries again every hour or so. Edit any line under **Study line**; your own translations are never replaced.

## Search YouTube in the app
The search box in **Music** looks through your songs, the Tide Pool and YouTube, and labels each group. To turn on the YouTube part:

1. In Google Cloud, open **APIs & Services → Library** and enable **YouTube Data API v3**.
2. Open **Credentials**, choose the API key, and add **YouTube Data API v3** to its allowed APIs. Keep the Google Drive API and the website restriction.

Google allows 100 searches a day for the whole site. After that, Shells links to YouTube until the next day.

## Tide Pool: the shared song list
Anyone can see shared songs and suggest new ones, with no login. The list holds titles, artists, small cover images, YouTube videos, word lists and line timing. Audio and lyrics are never included, except for recordings people made themselves (below).

1. Create a Google Sheet, then open **Extensions → Apps Script**.
2. Replace the code there with [`apps-script/Code.gs`](apps-script/Code.gs) and save.
3. Choose `setup`, press **Run**, and allow access. The script can reach only that Sheet.
4. Choose **Deploy → New deployment → Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone**.
5. Put the web app address in `config.js` as `SHELLS_SHARED_URL`.

If `Code.gs` changes later, paste the new code, then choose **Deploy → Manage deployments → Edit → New version**. The address stays the same.

New songs wait for approval. The owner of the Sheet, and anyone who can edit it, can sign in under **Progress → Tide Pool admin** to approve, hide, rename or remove songs. Ticking **Approved** in the `Songs` tab works too. If you use your own Google client ID, set the same one as `CLIENT_ID` in `Code.gs`.

## Share your own recordings
People can play a recording you made yourself, or have permission to share, without logging in. The file stays in your Drive, and only that file becomes public. Sharing asks for a confirmation that you own or have permission to share the recording. Nothing checks this automatically, so an admin should before approving it.

1. In Google Cloud, open **APIs & Services → Credentials → Create credentials → API key**.
2. Restrict the key to the **Google Drive API** (and **YouTube Data API v3**, if you use YouTube search) and to your site's address (for example `https://ryu-s28.github.io/*`).
3. Put it in `config.js` as `SHELLS_GOOGLE_API_KEY`. The key is visible to visitors by design, which is why the restrictions matter.
4. In Shells, open a song's options and choose **Share my own recording**.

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
