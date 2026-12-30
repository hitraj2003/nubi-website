# Nubi website, the ghost is the notch

Sixth version, all scenes, 2026-12-30. The user approved the first two scenes and the smooth leap. Open `index.html`, no build step. The user found version 5 good but generic, saw reference sites, asked Claude to pick the best from all and said go. Facts come from `../../v0.1.8/README.md` only.

## Main idea

The ghost and the notch are the same black shape. Upside down, wide and flat, the ghost becomes the notch.

## Decisions

| Decision | Choice |
|---|---|
| Ghost | One drawn shape (`ghost` in `main.js`) for standing, leaping and hanging. It is the site's mascot. The app has no ghost, so the page never calls it a feature. It is the only thing that performs; hills and sky stay quiet. |
| World | Layers of cut paper hills with grain, drawn in code for Nubi. No artwork taken from other sites. |
| Colour | Evening coral over plum, then blue night, mixed by the scroll. Orange, green and red only mean needs you, working and may be stuck. The arc over each small ghost carries them. The big red arc is from the logo. |
| Type | Dela Gothic One for headlines: heavy and black like the ghost. Geist for text, because the app uses it. JetBrains Mono for commands. |
| Buttons | The main button has the ghost's outline: round head, flared hem. It hops. Quiet actions are underlined. Star on GitHub sits beside Download: in the header from 1360px, under the main button below that, because the open notch needs the room. No star count is shown. |
| Borrowed | Leading character (Sebastien Graf), layered depth (Firewatch), headline that reacts (Ribbit), paper grain (Aimee Xu). Not NotchNook's purple glow and card rows. |
| Motion | Leap about 1.1 seconds, one flowing move with overlapping parts, can be interrupted. Letters hop when the ghost lands. Reduced motion: no leap, finished states. |
| Notch tabs | All five work. Sessions, Usage, Music and Controls move to their scene. |

## Scenes

1. **Evening**, built. Claude asks, the ghost becomes the notch, your answer sends it back down. You can grab it with a mouse.
2. **Night**, built. Four ghosts for four agents. The orange one, docs, waits for Allow or Deny, laid out like the app's own approval. The red one walks into a rock until you pick it.
3. **Late**, built. The ghost is a tank of what is left. Moving the clock drains it, turns the sky to embers and moves the moon.
4. **Before dawn**, built, in two parts. The logo's arc becomes headphones and the ghost nods to the song. While it plays, the headline becomes the lyric and lights up word by word, and the four small ghosts are a choir: each hops on its own notes. Volume sets how high. Clicking the big ghost plays or pauses. Then its face fills the screen, and turning brightness down leaves only the eyes.
5. **Morning**, built. The notch closes and the ghost settles on the hill beside Download, asleep, with the four small ones around it. Pointing at them opens one eye; pointing at Download, or a click on them, wakes everyone. The sun rises under the logo's arc. The hill goes on down in torn layers: install, privacy, other features, keys beside a real picture of the Agents window, next, questions.

The clock runs 21:21 to 02:21 so the example session fits the night. Tools has no scene of its own and opens wherever you are.

## Without the stage

Screens under 600px high (a phone on its side, a small phone) and visitors without scripts get plain sections in the scenes' paper colours with app screenshots. Words that only make sense on the stage carry the class `live` and are hidden there.

The stage is sized from 100svh, never `innerHeight`, so a phone's address bar sliding away does not rebuild it.

## Working on it

    node design/live.mjs                              # http://localhost:4176
    node design/check.mjs <folder> <width> <height>   # plays the page, pictures, what covers what
    node design/late.mjs <folder> <width> <height>    # the same for the later scenes
    node design/use.mjs <folder> keys|calm|smooth|grab|contrast|tabs
    node design/morning.mjs <folder> <width> <height> # asleep, one eye, all awake
    node design/song.mjs <folder> <width> <height>    # the choir and the singing headline
    node design/leap.mjs                              # does the ghost's leap stall anywhere

## Publishing

Live at https://nubi-notch.vercel.app. A push to `main` of https://github.com/hitraj2003/nubi-website publishes by itself. `.vercelignore` keeps `design/` and this file off the site.
