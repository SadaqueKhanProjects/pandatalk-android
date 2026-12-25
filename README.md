# PandaTalk for Android

Learn Mandarin without a connection, account or extra downloads. PandaTalk includes
9,926 graded sentences, 25 three-turn conversations, 300 beginner words, 48 reading
cards and 10,589 synthetic voice clips. This Android project continues PandaTalk
Offline 2.0 using its bundled course and a rebuilt Android host.

<p>
  <img src="docs/screens/conversation.png" width="30%" alt="Order coffee in a Mandarin conversation">
  <img src="docs/screens/level-check.png" width="30%" alt="Start an HSK 1 level check">
  <img src="docs/screens/results.png" width="30%" alt="Sample check result with a listening practice recommendation">
</p>

## Start studying

1. Open **Course** and choose HSK 1, 2, 3, 4, 5, 6 or the combined 7–9 band.
   Start with **Guided** for reading, listening, word gaps, word order, dictation
   and speaking. Switch off pinyin when you want to read characters unaided.
2. Use **Scenes** to practise a conversation. Try **Speak** before revealing the
   model reply. Compare recordings, then give a different answer in your own words.
3. Use **Review** for due cards. A miss in one skill stays scheduled when you
   answer the same sentence correctly in another skill.
4. For a quick assessment, select **Course → Level check**. Finish all ten
   questions and tap **See results**. Each of the five scored skills has two
   questions. Using a hint counts as a miss. In dictation you can type characters
   or pinyin, with tone marks or numbers. Omitted tones are not scored.
5. Retry mistakes or take the five-card drill for a weaker skill. These leave your
   check score and unfinished guided round intact. Record a response to the speaking
   challenge separately. Tap **XP** to see your progress and recent results.

The course bands are approximate. The advanced material shares one band.
These short checks are practice aids and do not certify readiness or cover
every task in an official HSK exam. Synthetic audio and translations may contain errors.

## Build on Android

Open the repository in Android Studio or use the Gradle wrapper with JDK 21,
Android SDK Platform 37 and Build Tools 36.0.0. Set `ANDROID_HOME` to the SDK
directory or let Android Studio create `local.properties`. The first build
downloads Gradle and the Android build tools. Studying requires no connection.

```sh
node --test tests/*.test.mjs
./gradlew assembleDebug lintDebug
python3 tests/verify_apk.py app/build/outputs/apk/debug/app-debug.apk "$ANDROID_HOME/build-tools/36.0.0"
```

The content tests use Node.js 22 or later. The APK check uses Python 3 and the SDK.
Run `./gradlew installDebug` with an Android 11 or newer emulator or phone connected.
Use a separate test device for debug builds if you already have a release install
signed with another key.

## How it works

- `app/src/main/assets/` contains the study UI, curriculum, illustrations, MP3s and
  [course credits](app/src/main/assets/CREDITS.txt). The adapted dataset and audio
  retain their CC BY-SA 4.0 terms. See [attribution](app/src/main/assets/ATTRIBUTION.md)
  and [data notices](app/src/main/assets/DATA-LICENSE.txt).
- `PandaActivity` opens a single packaged page and stores progress in app-private
  preferences. It does not request internet access. Keep Android System WebView current.
- `PracticeAudio` plays normal and slow models. Only tapping **Record** requests
  microphone access. The comparison recording lasts up to 15 seconds and is discarded
  when you change cards or leave the app. Speaking is self-assessed.
- The app ID is `com.sadaquekhan.pandatalk`. You can keep the original
  `com.pandatalk.offline` installation. Its private progress stays separate.

## Contributing

Start each work item on the latest `main` using a branch such as
`feature/03-hsk-level-checks`. Use focused Conventional Commits. Run the content tests,
Android build, lint and APK check, then review the diff and open a pull request to
`main`. Check its status before merging. Keep signing keys and generated builds local.

### GitHub Actions

[PandaTalk checks](.github/workflows/checks.yml) runs on pull requests into
`main` and pushes to `main`. Changes limited to this README and `docs/` skip
the checks. One standard Ubuntu runner tests the course, local audio inventory,
progress and offline manifest settings. Revisions with the npm tooling also
run `npm run check`. Java storage and walking tests run when present.

For Android lint and an APK check, select **Actions → PandaTalk checks →
Run workflow**. This also builds a debug APK and verifies its signature,
permissions and bundled files. The runner discards the APK when it finishes.

The job runs only in public repositories and cancels superseded runs of the
same event on the same ref. It has read-only repository access and uses no
paid runners, saved caches, uploaded artifacts or release credentials.
