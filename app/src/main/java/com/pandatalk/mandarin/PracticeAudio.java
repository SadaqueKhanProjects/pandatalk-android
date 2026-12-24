package com.pandatalk.mandarin;

import android.content.Context;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.media.MediaRecorder;
import android.media.PlaybackParams;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.ParcelFileDescriptor;

import java.io.File;
import java.io.IOException;
import java.util.function.Consumer;
import java.util.regex.Pattern;

/** Main-thread playback of one model voice or one temporary learner recording. */
final class PracticeAudio {
    private static final Pattern VOICE_ID = Pattern.compile("[0-9]{3}|hsk[1-7]-[0-9]{4}");
    private static final int RECORD_LIMIT_MS = 15_000;

    private final Context context;
    private final Consumer<String> evaluate;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final Runnable timeout = this::stopRecording;
    private MediaPlayer player;
    private MediaRecorder recorder;
    private ParcelFileDescriptor clip;

    PracticeAudio(Context context, Consumer<String> evaluate) {
        this.context = context;
        this.evaluate = evaluate;
    }

    void say(String id, boolean slow) {
        if (VOICE_ID.matcher(id).matches()) {
            play("audio/" + id + ".mp3", slow);
        } else {
            evaluate.accept("noVoice()");
        }
    }

    void replay() {
        if (clip != null && recorder == null) play(null, false);
    }

    private void play(String asset, boolean slow) {
        if (recorder != null) return;
        stopPlayer();
        String error = asset == null ? "micStatus('error')" : "noVoice()";
        try {
            player = new MediaPlayer();
            player.setAudioAttributes(new AudioAttributes.Builder()
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                    .setUsage(AudioAttributes.USAGE_MEDIA).build());
            if (asset == null) {
                player.setDataSource(clip.getFileDescriptor());
            } else {
                try (AssetFileDescriptor fd = context.getAssets().openFd(asset)) {
                    player.setDataSource(fd.getFileDescriptor(), fd.getStartOffset(), fd.getLength());
                }
            }
            player.setOnErrorListener((source, what, extra) -> {
                if (source == player) {
                    stopPlayer();
                    evaluate.accept(error);
                }
                return true;
            });
            player.setOnCompletionListener(source -> {
                if (source == player) stopPlayer();
            });
            player.setOnPreparedListener(source -> {
                if (source != player) return;
                try {
                    if (slow) {
                        source.setPlaybackParams(new PlaybackParams().setPitch(1f).setSpeed(.72f));
                    }
                    source.start();
                } catch (RuntimeException failure) {
                    stopPlayer();
                    evaluate.accept(slow ? "notify('Slow playback unavailable on this device.')" : error);
                }
            });
            player.prepareAsync();
        } catch (IOException | RuntimeException failure) {
            stopPlayer();
            evaluate.accept(error);
        }
    }

    private void stopPlayer() {
        if (player == null) return;
        player.release();
        player = null;
    }

    @SuppressWarnings("deprecation") // The context constructor was introduced in API 31.
    void record() {
        clear();
        try {
            // Unlink before recording. Only this open descriptor keeps the clip alive,
            // even if the process is killed without receiving lifecycle callbacks.
            File file = File.createTempFile("comparison-", ".m4a", context.getCacheDir());
            clip = ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_WRITE);
            if (!file.delete()) throw new IOException("Cannot unlink temporary clip");

            recorder = Build.VERSION.SDK_INT >= 31 ? new MediaRecorder(context) : new MediaRecorder();
            recorder.setAudioSource(MediaRecorder.AudioSource.MIC);
            recorder.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4);
            recorder.setAudioEncoder(MediaRecorder.AudioEncoder.AAC);
            recorder.setAudioSamplingRate(44100);
            recorder.setAudioEncodingBitRate(96000);
            recorder.setOutputFile(clip.getFileDescriptor());
            recorder.setOnErrorListener((source, what, extra) -> {
                if (source == recorder) recordingFailed();
            });
            recorder.prepare();
            recorder.start();
            main.postDelayed(timeout, RECORD_LIMIT_MS);
            evaluate.accept("micStatus('live')");
        } catch (IOException | RuntimeException failure) {
            recordingFailed();
        }
    }

    void stopRecording() {
        if (recorder == null) return;
        main.removeCallbacks(timeout);
        try {
            recorder.stop();
            recorder.release();
            recorder = null;
            evaluate.accept("micStatus('ready')");
        } catch (RuntimeException failure) {
            // A tap shorter than the first audio frame cannot produce a valid file.
            recordingFailed();
        }
    }

    private void recordingFailed() {
        clear();
        evaluate.accept("micStatus('error')");
    }

    void clear() {
        main.removeCallbacks(timeout);
        stopPlayer();
        if (recorder != null) {
            recorder.release();
            recorder = null;
        }
        if (clip != null) {
            try {
                clip.close();
            } catch (IOException ignored) {
                // There is no named file to recover or remove.
            }
            clip = null;
        }
    }
}
