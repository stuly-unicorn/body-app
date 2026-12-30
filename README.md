# Body

A pixel-art body that heals, then upgrades, one week at a time, with lungs that grow with your cardio and four sports characters that evolve as you train. It is a web app for iPhone: open it in Safari, add it to the Home Screen, and it works offline.

## Try it on this computer

1. `npm start`
2. Open http://localhost:4173

Nothing needs installing except Node.

## Check that everything still works

`npm test` runs the automatic tests for the weekly rules, the art, and the offline file list.

## Publish a change

1. `npm run stamp` so phones notice the new version
2. `npm test`
3. Commit and push to `main`. The live app updates in a minute or two, and each phone switches over the next time it is opened online

## Test mode

In Settings, tap the version number five times. Test mode works on a copy of your progress: change the week, jump to any step, and log freely. Leaving it throws the copy away.

## Where things are

| Folder | What is in it |
| --- | --- |
| `data/` | Section names, starting levels, and the text for each healing step |
| `art/` | The pictures, drawn by code. `art/GUIDE.md` explains how to draw a new one |
| `js/log.js` | Weeks and the list of sessions, shared by every area |
| `js/body-rules.js` | Healing, titanium, levels and reinjuries |
| `js/gut-rules.js`, `js/gut-screen.js` | The gut: points, the microscope, and the list of points |
| `js/micro.js` | The names under the microscope views that can be tapped |
| `js/lungs-rules.js` | Weekly cardio target, lung levels, freezing, and what grows after level 24 |
| `js/sports-rules.js`, `js/sports-screen.js` | Sport levels, dust, the slow slip, extra parts, and what grows after level 24 |
| `js/liver-rules.js`, `js/liver-screen.js` | The liver: drinks against a yearly limit |
| `js/kidneys-rules.js`, `js/kidneys-screen.js` | The kidneys: sodium against a daily limit |
| `js/heart-rules.js`, `js/heart-screen.js` | The heart: plaque from fatty and processed food |
| `js/checkin-rules.js`, `js/checkin-screen.js` | The weekly check-in: one tap for each yes, saved as ordinary sessions and gut points |
| `js/app.js` | The main screen, the body sections, lungs, logging and settings |
| `js/link-rules.js`, `js/link.js` | The connection to the workout app: the code, the lock, sending levels, and taking in finished workouts |
| `js/store.js`, `js/saved.js` | Saving, test mode, backups, and upgrading older saved data |
| `js/stage.js` | The animations |
| `sw.js` | Offline use. Every file the app needs is listed here |
| `tools/`, `samples/` | Helpers that make the font, icons and sample images |

Progress is saved only on the phone. The one exception is off until you turn it on: after connecting the workout app in Settings, the level of each body part (nothing else) is sent, locked, to a private storage that both apps use. Workouts finished in the workout app come back the same way and become ordinary sessions, with ids that start with `w-`.
