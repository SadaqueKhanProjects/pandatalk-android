plugins {
    id("com.android.application")
}

android {
    namespace = "com.pandatalk.mandarin"
    compileSdk = 37
    buildToolsVersion = "36.0.0"

    defaultConfig {
        applicationId = "com.sadaquekhan.pandatalk"
        minSdk = 30
        targetSdk = 37
        versionCode = 3
        versionName = "2.1"
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    // Local playback uses AssetManager.openFd, which needs seekable, uncompressed files.
    androidResources.noCompress += "mp3"
}
