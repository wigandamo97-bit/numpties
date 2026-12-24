# Numpties

A browser game where you coach a crowd of 60 learning creatures in plain English. You write **Do** rules (they earn a biscuit) and **Don't** rules (they get told off), press Practise, and they really do learn by trial and error to get to the light.

![Numpties: a crowd of rocket cars learning to touch the sky and park in the light](docs/screenshot.png)

Made by **BlazinChronic**, built with Claude.

## Credit for the idea

The idea comes from **Code Bullet** and his YouTube video [AI Learns to Fly a Car (Deep Reinforcement Learning)](https://www.youtube.com/watch?v=jnKVe2eIlGo). In it he gives an AI a goal, a list of things to do and a list of things not to do, and watches what it comes up with. Numpties is an attempt to turn that into a game anyone can play. Go and watch the video: it is funnier than this game.

None of his code or assets are used here, and he has nothing to do with this project.

## Status: parked, and open to anyone who wants it

This is a working prototype that its maker has stopped working on. The learning works and every lesson can be won. What has **not** been proven is that it is fun. If you want to take it somewhere, fork it and go.

Problems found so far, all of them design problems and not bugs:

- **The wait.** You type a rule, then sit through a practice (10 to 20 seconds on the machine it was tested on) before you find out if it worked.
- **The typing is not really free.** Whatever you write is matched to one of 28 things the game can reward, so "anything goes" is only half true.
- **Blame is unclear.** When they do something daft, it is hard to tell whether it was your wording or the learning.

Ideas nobody has tried yet are at the bottom of this page.

## Run it

It is plain HTML and JavaScript with no build step. It needs a local web server, because it uses web workers.

```
cd site
python -m http.server 8000
```

Then open `http://localhost:8000`. `npx serve site` works too.

## How it works

| File | What it does |
|---|---|
| `site/engine.js` | Physics, senses, brains, reward rules and the training loop. Custom rigid bodies at 60 Hz. Each creature runs a small linear policy (24 senses in, 6 outputs). Training is evolution strategies with mirrored sampling, 64 tries a generation, 200 generations a practice. |
| `site/words.js` | Reads a typed sentence and turns it into a rule: a reward feature, a condition and a strength. Scored patterns, negation handling and a typo fixer. No language model needed. |
| `site/report.js` | Looks at what the crowd did and writes the one-line report, a clue, and a fix the player can apply with one button. |
| `site/game.js` | The page: lessons, whiteboard, practice sessions, dialogs, sound. |
| `site/art.js` | The 3D gym, courses and characters (three.js, procedural textures). |
| `site/worker.js` | Runs practice generations off the main thread. |
| `site/bot.js`, `site/robots.js`, `site/tester.js` | Robot players that play whole games by themselves, and the in-game "Robot testers" panel (press ? in the game). |
| `site/mods/` | Characters defined as lists of shapes in a `mod.json`. See `site/mods/how-to-make-a-mod.txt`. |

Two lines in `game.js` call `window.claude`. They are optional extras from where the prototype was first hosted (a language-model fallback for sentences the reader cannot place, and dictation). The game runs without them.

## Tests

The `test` folder holds the scripts used while building it. They are working notes, not a tidy suite. The useful ones:

```
node test/corpus.js            # 199 sentences the reader must understand
node test/words.js             # 108 more
node test/fuzz_words.js        # thousands of phrasings, typos and rubbish input
node test/fuzz_phys.js 0 1     # every character with every strap-on combination
node test/soak.js 1 10 out.jsonl          # robots play random full games for 10 minutes
node test/tally.js out.jsonl              # add up the results
```

The `e2e_*.js` and `monkey.js` scripts drive a real browser and need [Playwright](https://playwright.dev) (`npm i playwright`).

Last robot run on this code: 29 of 33 full games passed with no crashes. Those are small numbers. Treat them as "it works", not as "it is balanced".

## Ideas for whoever picks it up

- **Kill the wait.** Let the crowd learn live on screen in short rounds, so you see the effect of a rule in a few seconds.
- **Make cause and effect visible.** Show which rule paid out for which creature, as it happens.
- **Open up the typing.** Use a language model to turn any sentence into a small reward function, and drop the fixed list.
- **Lean into watching.** The video is fun because of the failures. A mode built around sharing clips of what they did wrong might suit it better than lessons.
- **Steam and Workshop.** The plan was an Electron wrapper with Steam Workshop for mods. The mod format in `site/mods` is the starting point.

## Credits

- Idea: Code Bullet, from his video [AI Learns to Fly a Car](https://www.youtube.com/watch?v=jnKVe2eIlGo).
- Game: BlazinChronic, built with Claude.
- 3D: three.js. Fonts: Baloo 2 and Patrick Hand.

## Licence

The game's own code and art are under the MIT licence: see [LICENSE](LICENSE). It bundles three.js and two fonts under their own licences: see [THIRD-PARTY.md](THIRD-PARTY.md).
