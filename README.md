# Phil's Lantern

A story-led space adventure for phone and computer. No combat.

- `src/world.js`: 3D places, figures and the four art styles
- `src/content.js`: creation options, gear, fixtures, strangers, vistas (safe to read)
- `src/more.js`: later additions to those decks. Only add to the ends; saved games count from the front
- `src/cast.js`: characters met twice, and quiet talks with the companion
- `src/pasts.js`: backgrounds, and the memories that go with them
- `src/friends.js`: companion shapes and natures
- `src/wardrobe.js`: patterns, lifeforms, hair, gender
- `src/chat.js`: talking with the companion, and the rules that keep it kind
- `src/marks.js`: how a journey shapes a traveller
- `src/duo.js`: cues for two people sharing one phone
- `src/game.js`: rules, saving, pages
- `src/creed.js`: working notes for the live storyteller, encoded
- `src/live.js`: the optional live storyteller (Claude)
- `src/connect.js`: connecting a player's own AI. Keys stay in the player's browser
- `src/sealed.js`: the hidden mysteries, encoded. **Decoding it spoils the game**
- `web/`: icons and offline support for the website
- `node build.mjs`: makes `docs/` (the website), `site/` (the claude.ai page) and `dist/far-lantern.html` (one file, no connection needed)
- `node test/bot.js 12`: plays whole games at random. `node test/live.js`: checks the live layer. `node test/connect.js`: checks each way of connecting an AI
