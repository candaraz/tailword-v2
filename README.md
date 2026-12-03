# TAILWORD

[![Competition](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/candaraz/tailword-v2/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/candaraz/tailword-v2/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Every word's tail becomes the next word's head.** A 60-second word-chain game for desktop Chrome — no install, no network.

The game deals an opening word (say GARDEN). Type a word that **starts with the last letter** of the word before it (GARDEN ends in N, so NIGHT works), and that word's tail sets the next letter. Every accepted word pays **10 points per letter** and puts **+2 seconds** back on the clock.

**The twist — the Golden Tail, with streaks:** one letter is golden each round. End a word on the golden letter and it pays a **multiplier** and gives back **+5 seconds**. Golden endings in a row build a streak: the first pays **×2**, the second consecutive **×3**, the third and later **×4** — and any plain word resets it, so the word you reach for changes on every turn.

**Hints:** three per round, −25 points each. A hint names a word that works, preferring one that ends on the golden letter. **Words left:** the game counts your exits live — how many words still start with the letter you need, and how many of them end on the gold. At three or fewer it warns **THIN ICE**.

Words must come from the game's own built-in list of 321 words, be at least 3 letters, and cannot repeat inside a round. A rejected word shakes the input and names the broken rule — wrong first letter, unknown word, repeat, or too short.

## Play it

```sh
node serve.ts --port 8080
```

Then open http://localhost:8080 in Chrome. Type a word and press ENTER (or click ADD). The how-to screen explains the whole game before the first round.

## Layout

- `game/index.html` — the three screens: how-to, play, round end.
- `game/styles.css` — all styling.
- `game/src/word-list.js` — the built-in word list, start words and golden letters.
- `game/src/chain-rules.js` — the chain rule, the rejection reasons, the words-left count and the hint pick.
- `game/src/scoring.js` — points, the golden streak multipliers, time bonuses, hint cost, rank titles.
- `game/src/game-state.js` — a round: dealing, playing a word, using a hint, the clock.
- `game/src/sound.js` — the WebAudio sounds.
- `game/src/render-game.js` — every DOM write.
- `game/src/main.js` — wiring: screens, input, buttons, timer, and the deterministic `?shot=` scenes.
- `main.ts` — the hand-in entrypoint: copies `game/` and `screenshots/` to the output directory and writes `dossier.json`.
- `serve.ts` — a small static server for local play.
- `shots.json` — the screenshot manifest the dossier is built from.

Built by an AI agent for the make.fun bounty "Build a Word Game People Want to Play". Referral: https://make.fun/r/jjhyamz7
