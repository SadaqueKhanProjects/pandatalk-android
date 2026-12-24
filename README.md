# PandaTalk for Android

Learn Mandarin offline with short lessons, listening practice and spoken responses.
This project continues PandaTalk Offline 2.0 from the Android package supplied by its owner.

Work starts from `main`. Use a branch such as `feature/01-offline-course` for each
numbered work item, focused Conventional Commits and a tested pull request back to `main`.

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
