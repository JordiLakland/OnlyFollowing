# OnlyFollowing

**Instagram, only the people you follow.**

OnlyFollowing is an Android app that opens Instagram straight into the feed of accounts you follow, and removes everything built to keep you scrolling: Reels, Explore, and the suggested posts mixed in between your friends' posts.

Instagram started as a way to stay close to the people you care about. Today every post from a friend comes wrapped in algorithm-picked videos, and it's easy to open the app to see what someone shared and close it half an hour later. OnlyFollowing tries to give you the first version back.

## What it does

| Stays | Goes |
|---|---|
| Posts and reels from people you follow | The Reels tab |
| Stories | The Explore grid, hashtags and places |
| Direct messages | Suggested posts in the feed |
| Profiles and searching for people | "Suggested for you" carousels |
| Posting your own photos and videos | The back arrow to the algorithmic feed |
| Your phone's light or dark mode | |

## Download and install

1. On your phone, download `OnlyFollowing-x.y.z.apk` from the [latest release](../../releases/latest).
2. Open it. Android will ask permission to install apps from your browser or Files app: allow it.
3. If Play Protect warns about an unknown app, choose "Install anyway". This happens with any app that doesn't come from Google Play.
4. Open OnlyFollowing and log in on Instagram's page.
5. Optional: uninstall or disable the official Instagram app, so links you receive open in OnlyFollowing.

Requires Android 8 or newer.

## Privacy

- The app loads the official Instagram website (`instagram.com`) and **only changes what is shown on screen**.
- You log in on Instagram's own page: your password goes straight to Instagram. The app **never sees or stores it**.
- No server of its own, no analytics, no ads. The only permission it asks for is internet access.
- Links to other websites open in your browser.

## How it works

The app is a minimal browser (a `WebView`) that opens `instagram.com/?variant=following` and injects a small JavaScript filter, [`userscript/onlyfollowing.user.js`](userscript/onlyfollowing.user.js). The filter:

- sends Home to the **Following** feed, and Reels and Explore links to search;
- hides the Reels button;
- hides posts and blocks labelled as suggested (it recognises the labels in English, Spanish and Catalan).

The same file also works as a **userscript** in browsers with Violentmonkey or Tampermonkey (Firefox for Android, or Chrome and Firefox on desktop). Install it from [`userscript/onlyfollowing.user.js`](userscript/onlyfollowing.user.js); it updates itself.

## Limitations

- Instagram changes its website often. When it does, something suggested may slip through until the filter is updated.
- Instagram's website has a few features fewer than the official app.
- Not on Google Play: install it from the APK in Releases.
- Your Instagram in another language? Suggested labels in that language may not be recognised yet. [Tell us](../../issues/new/choose) and we'll add it.
- An independent project, **not affiliated with Instagram or Meta**.

## Feedback

This is an early version and it gets better with what you see while using it. If suggested content slips through or something breaks, [open an issue](../../issues/new/choose) describing what you see (a screenshot helps a lot; cover anything private).

## Building it yourself

You need JDK 17 and the Android SDK (platform 35).

```bash
./gradlew assembleDebug
```

The APK ends up in `app/build/outputs/apk/debug/`. The debug build installs as **OnlyFollowing Dev**, next to the release build, and lets you inspect the page from `chrome://inspect` or with `node scripts/inspect.mjs "JS expression"`.

To iterate with an emulator (an AVD named `onlyfollowing`, or set `AVD`):

```bash
scripts/emulator.sh   # opens the emulator
scripts/run.sh        # builds, installs and opens the dev app
```

To sign a release, create `keystore.properties` in the project root (never committed) with `storeFile`, `storePassword`, `keyAlias` and `keyPassword`, then run `./gradlew assembleRelease`.

## License

[MIT](LICENSE)
