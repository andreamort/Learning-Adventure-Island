# Learning Adventure Island

Big ideas for little minds. Educational island games for kids ages 4–8, in English and Ukrainian.

Play it: https://andreamort.github.io/Learning-Adventure-Island/

- `Main.dc.html` is the island map (the homepage; `index.html` opens it).
- Each island town and game is its own `.dc.html` page.
- `assets/` holds the art, 3D models, voices and videos.
- `_runtime/` is what runs the pages in the browser.
- `_runtime/lai-knowledge.js` runs on every page: knowledge tokens (finish a game: 3 the first time, 1 after; discover an island: 2), a Knowledge Key every 10 tokens, the Wonder House door on each island town, the Knowledge Passport (tap the token counter) and the saved hero.
- `WonderHouse.dc.html?island=<id>` is the reward room a Knowledge Key opens on each island.
- `Create.dc.html` builds the hero (12 kids, hats, buddies, name) and saves it on the device.
