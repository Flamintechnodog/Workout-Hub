# Workouts

A phone web app for logging four kettlebell circuits and a four-day gym split. Pick a workout, tap an exercise to open its form card (drawing, form tip, muscles worked), log reps and weight for each set, run work and rest timers, and look back at your history.

## Put it on your iPhone

1. Open the app's GitHub Pages link in **Safari**.
2. Tap **Share**, then **Add to Home Screen**, then **Add**.
3. Open it from the home screen icon. It runs full screen and works offline.

Your history is stored on the phone, in the app. Use **History → Backup → Copy backup** now and then and keep the text somewhere safe (a note or email to yourself). **Restore** adds a backup back in.

## Daily creatine reminder

The **Body** tab has a creatine check-in with a streak, and the app shows a reminder on the Plan tab once your chosen time passes. iPhone web apps can't send their own scheduled notifications without a server, so set the daily alert on the phone itself:

**Option 1, Reminders app (simplest)**
1. Open **Reminders**, add a reminder called "Take creatine".
2. Tap the **i**, turn on **Date** and **Time**, pick your time, set **Repeat** to **Daily**.

**Option 2, Shortcuts (alert at a set time every day)**
1. Open **Shortcuts** > **Automation** > **+** > **Time of Day**.
2. Pick your time, set **Repeat** to **Daily**, choose **Run Immediately**.
3. Add the action **Show Notification** with the text "Take creatine", then tap **Done**.

After you take it, open the app and tap **Mark taken today** to keep your streak.

## Files

- `index.html` – the app (built, don't edit by hand)
- `sw.js`, `manifest.webmanifest`, `icons/` – what makes it installable and work offline
- `src/template.html` – the app's source
- `src/cards.json` – drawings, tips and muscles from the form cards
- `src/build_app.py` – rebuilds `index.html` from the source: `python3 src/build_app.py`

Muscle groups are a general guide, not from the original videos.

## 3D form views

The 3D exercise views come from [TalktoFit 3D Exercises](https://github.com/cihataykas/talktofit-3d-exercises) by Mustafa Cihat Aykaş (MIT), with gym machines from [gym3d](https://github.com/devteamdrew/gym3d) (MIT) and [three.js](https://threejs.org) (MIT). Licence texts are in `3d/LICENSES.txt`. The whole library of 680 exercises is in `3d/data`, copied by `src/build_lib.py` from a checkout of that repository. The script also tags each exercise with its equipment for the Exercises tab and makes the list thumbnails in `3d/thumbs`. `src/map3d.json` says which library exercise goes with each move in your plan. The player in `3d/player.js` is the project's web player bundled with three.js. Each clip downloads the first time you open it and is then kept for offline use.

The exercise pictures on the cards (`3d/stills`) are still frames rendered from the same TalktoFit clips, at the midpoint of each rep.

## Garmin workouts

`garmin/` has the 8 workouts as Garmin workout files (.FIT) plus `garmin-workouts.zip` and `HOW-TO.txt`. They're made by `src/build_garmin.js` from the plan in `src/template.html`, using Garmin's FIT SDK (`@garmin/fitsdk`).


## Exercises tab

Search all 680 exercises by name or muscle, filter by equipment, and open any of them in 3D with its common mistakes. Moves from your plan are listed first. The tab is in the GitHub Pages app only; the Claude version doesn't carry the full library.
