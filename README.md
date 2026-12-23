# Body

A pixel-art body that heals, then upgrades, one week at a time. It is a web app for iPhone: open it in Safari, add it to the Home Screen, and it works offline.

## Try it on this computer

1. `npm start`
2. Open http://localhost:4173

Nothing needs installing except Node.

## Check that everything still works

`npm test` runs the automatic tests for the weekly rules, the art, and the offline file list.

## Test mode

In Settings, tap the version number five times. Test mode works on a copy of your progress: change the week, jump to any step, and log freely. Leaving it throws the copy away.

## Where things are

| Folder | What is in it |
| --- | --- |
| `data/` | Section names, starting levels, and the text for each healing step |
| `art/` | The pictures, drawn by code. `art/GUIDE.md` explains how to draw a new one |
| `js/rules.js` | The weekly rules |
| `js/app.js` | The screens |
| `js/store.js` | Saving, and test mode |
| `js/stage.js` | The animations |
| `sw.js` | Offline use. Every file the app needs is listed here |
| `tools/`, `samples/` | Helpers that make the font, icons and sample images |

Progress is saved only on the phone. It is never sent anywhere.
