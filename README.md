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

Songs, lyrics and progress stay in your browser. Nothing is uploaded, and no audio is included in this repository.

## Rebuild the dictionary
`dict.js` is generated. To make it again:

```bash
npm install
npm run build:dict
```

## Credits
- Dictionary: [CC-CEDICT](https://cc-cedict.org/), CC BY-SA 4.0. `dict.js` is a trimmed version that uses Taiwan readings where listed, under the same license.
- Character conversion: [opencc-js](https://github.com/nk2028/opencc-js) and OpenCC, MIT and Apache 2.0
- Font: Nunito, SIL Open Font License 1.1
- Icons: [Lucide](https://lucide.dev/), ISC

License texts are in [`licenses/`](licenses).
