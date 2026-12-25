# Saltglass

A 3D adventure game for phones, in the spirit of the classic story adventures. The story is complete in four chapters, about half an hour each, and each chapter keeps its own save.

You play Tove Marrack, a ferry mechanic in a half-drowned city whose reflection has started to run late. The story, characters, music and graphics are original. Every model, texture and sound is made in code, so there are no asset files.

## Playing

Open `index.html` through any web server, for example `npx serve .` or `python3 -m http.server`.

- Tap the ground to walk (tap twice to hurry). Tap a thing or a person to look, talk or use.
- The satchel holds what you carry: tap an item, then tap where to use it.
- The lamp button shows everything you can touch.
- The menu has the current goal, hints, sound, text size and picture quality.

The game saves itself after every step. It is made for a phone held sideways; held upright, it turns itself round.

### With a mouse and keyboard

Click wherever you would tap. Space or Enter moves a conversation on, Esc opens the menu, I opens the satchel, H shows everything you can click and L raises the saltglass once you have it.

### On Windows, as an app

GitHub builds `Saltglass-Setup.exe` every time the game changes. To get it, sign in to GitHub, open **Actions**, choose **Windows app** and then the latest run with a green tick, and download **Saltglass-Windows** at the bottom of the page. Unzip it and run the file inside. It installs for you alone, needs no administrator, and puts an icon on the desktop. Windows may say it does not know the publisher, because the app is not signed: choose **More info**, then **Run anyway**.

In the app, F11 or Alt+Enter switches full screen. It works with no internet connection. Its saves stay on that computer, apart from the web page's.

## How it is put together

Plain scripts with no build step, loaded in order by `index.html` and sharing one object, `SG`.

| File | What it does |
| --- | --- |
| `js/core.js` | maths, clock, game state, saving |
| `js/render.js` | painterly renderer: materials, sky, water, mirror pass, brush pass |
| `js/kit.js`, `js/sets.js` to `js/sets4.js` | modelling tools and the places built with them |
| `js/people.js` | characters, poses, faces |
| `js/audio.js` | music and sounds, synthesised as you play |
| `js/ui.js`, `js/items.js` | words, choices, satchel, menu |
| `js/game.js` | scenes, walking, cameras, tapping, the script language |
| `js/scenes/` | the chapters. The order they load in `index.html` is the order they are played in |
| `desktop/` | the Windows app: a window round the same files, its icon and its test. The web page does not use it |
| `js/main.js`, `js/goals2.js` to `js/goals4.js` | the title, the main loop, and each chapter's goals and hints |

There are two worlds in every place. Each frame draws one directly and the other in the water, using layers: 0 is in both, 1 only above, 2 only below, 3 only through the saltglass. `S.side(true)` takes the picture from the upper side for a moment, and `S.across(true)` cuts between the two while people talk through the water.

## Testing

`tools/play.js` plays a whole chapter in a headless browser with real taps. It needs Playwright.

    node tools/play.js 852 393                 # width and height of the phone
    node tools/play.js 393 852 --shots out     # held upright, with pictures
    node tools/play.js 852 393 --chapter 4     # chapter four

`--from <step>` starts from a state saved by an earlier run with `--shots`, and `--only <step>` stops after that step, so parts can be run side by side. The steps are in `tools/route.js` to `tools/route4.js`. `tools/monkey.js` taps at random from a saved state, looking for errors and dead ends.

`.github/workflows/windows-app.yml` builds the Windows installer, installs it, and runs `desktop/test.js` on the installed app: it opens the game, plays a little with a mouse, shuts it and checks that the save is still there. If any of that fails, there is no download. To try the app from these files, run `npm install` and then `npm start` in `desktop`.

## Licences

three.js is MIT (`js/lib/three.LICENSE.txt`). The fonts Grenze Gotisch, Alegreya and Alegreya Sans are under the SIL Open Font License (`fonts/`).
