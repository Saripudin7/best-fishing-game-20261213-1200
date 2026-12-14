# Dusk Pier — One Quiet Day of Fishing

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Saripudin7/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Saripudin7/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

An original fishing game that plays offline in a desktop browser from its own
static files — entry for the make.fun bounty
[Make the best fishing game](https://make.fun/c/best-fishing-game-20261213-1200).

## The day

Twelve casts between morning and night. Three spots — the Old Pier, the River
Mouth and the Reef Rocks — each with its own water, and the light moves on
every three casts: some fish only bite at dusk, some only in true dark, deep
over the reef.

- **Cast** — hold SPACE or the mouse to charge, release to throw. Farther
  casts reach deeper water and rarer fish. Aim with the mouse or arrow keys.
- **Read the bobber** — small dips are nibbles, and striking at one scares the
  fish off. Wait for the deep plunge, then tap to hook.
- **Fight on tension** — hold to reel, but when the fish shudders and surges,
  let go or the line snaps. Let it go slack too long and it spits the hook.
- **The log and the shop** — every catch is counted in the log with its
  weight, spot and worth, so the day's value is always on screen. Coins buy
  rods, line, bait and a bigger basket in the tackle shop; better gear casts
  farther, holds harder and tempts rarer species.

Twelve species, each drawn from its own body plan — Glass Minnow, Amber
Perch, Silver Mackerel, Ember Snapper, Coral Grouper, Night Catfish, Pearl
Puffer, Moon Eel, Velvet Ray, Lantern Koi, the Old Sturgeon and the Abyss
Lanternfish with its lit lamp. All art and sound are generated in code
(canvas + WebAudio); there are no assets and no network requests.

## Play

Serve `game/` with any static HTTP server and open `game/index.html`, or just
open the file in desktop Chrome.

Controls: hold/release SPACE or mouse (cast, hook, reel) · 1–3 spot ·
B shop · M sound · R end the day · ←/→ aim.

## Layout

- `game/index.html`, `game/style.css` — page and side panel
- `game/src/main.js` — day loop, cast/bite/fight mechanics, input
- `game/src/species.js` — spots, times of day, the fish catalogue
- `game/src/fish-art.js` — every species drawn from its body plan
- `game/src/scene.js` — sky, hills, pier, angler, water above and below
- `game/src/gear.js` — tackle shop items and their effects
- `game/src/hud.js` — catch log, shop panel, tension/power meters
- `game/src/audio.js` — synthesised waves, plips, splashes and chimes
- `main.ts` — copies `game/` + `screenshots/` to the output and writes
  `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game in a browser

## License

MIT — see [LICENSE](LICENSE).
