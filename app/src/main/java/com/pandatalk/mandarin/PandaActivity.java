package com.pandatalk.mandarin;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;

import java.nio.charset.StandardCharsets;

/** Owns a single packaged study page. The bridge is never exposed to external pages. */
public final class PandaActivity extends Activity {
    private static final int ASK_MIC = 1;
    private static final String BRIDGE = "PandaAndroid";

    private WebView browser;
    private PracticeAudio audio;
    private boolean foreground;
    private boolean pendingRecording;

    @Override
    @SuppressWarnings("deprecation") // API 30–34 need an explicit edge-to-edge opt-in.
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        if (Build.VERSION.SDK_INT < 35) getWindow().setDecorFitsSystemWindows(false);
        FrameLayout root = new FrameLayout(this);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            Insets safe = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
            return WindowInsets.CONSUMED;
        });

        audio = new PracticeAudio(this, this::evaluate);
        browser = new WebView(this);
        root.addView(browser);
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }
        loadStudyPage();
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void loadStudyPage() {
        WebSettings settings = browser.getSettings();
        settings.setBlockNetworkLoads(true);
        settings.setAllowContentAccess(false);
        // Android still serves bundled file:///android_asset/ resources.
        settings.setAllowFileAccess(false);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        browser.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }
        });
        browser.addJavascriptInterface(new StudyBridge(), BRIDGE);
        browser.loadUrl("file:///android_asset/index.html");
    }

    private void evaluate(String script) {
        if (browser != null) browser.evaluateJavascript(script, null);
    }

    private final class StudyBridge {
        private final SharedPreferences study = getSharedPreferences("panda.v1", MODE_PRIVATE);

        /** WebView dispatches these calls on a worker. Only media and UI need the main thread. */
        @JavascriptInterface
        public void post(String operation, String value, boolean slow) {
            if (operation == null || value == null) return;
            switch (operation) {
                case "load":
                    String json = study.getString("progress", "{}");
                    String encoded = Base64.encodeToString(
                            json.getBytes(StandardCharsets.UTF_8), Base64.NO_WRAP);
                    runOnUiThread(() -> evaluate("restoreNative('" + encoded + "')"));
                    break;
                case "save":
                    study.edit().putString("progress", value).apply();
                    break;
                default:
                    runOnUiThread(() -> handleAudio(operation, value, slow));
            }
        }
    }

    private void handleAudio(String operation, String value, boolean slow) {
        if (!foreground) return;
        switch (operation) {
            case "say":
                audio.say(value, slow);
                break;
            case "record":
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO)
                        == PackageManager.PERMISSION_GRANTED) {
                    audio.record();
                } else if (!pendingRecording) {
                    pendingRecording = true;
                    requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, ASK_MIC);
                }
                break;
            case "end":
                audio.stopRecording();
                break;
            case "play":
                audio.replay();
                break;
            case "clear":
                pendingRecording = false;
                audio.clear();
                break;
        }
    }

    @Override
    public void onRequestPermissionsResult(int request, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(request, permissions, results);
        if (request != ASK_MIC || !pendingRecording) return;
        if (results.length == 0 || results[0] != PackageManager.PERMISSION_GRANTED) {
            pendingRecording = false;
            evaluate("micStatus('denied')");
        } else if (foreground) {
            pendingRecording = false;
            audio.record();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        foreground = true;
        browser.onResume();
        // Permission results may arrive while the system dialog still has focus.
        if (pendingRecording && checkSelfPermission(Manifest.permission.RECORD_AUDIO)
                == PackageManager.PERMISSION_GRANTED) {
            pendingRecording = false;
            audio.record();
        }
    }

    @Override
    protected void onPause() {
        foreground = false;
        audio.clear();
        if (!pendingRecording) evaluate("if (typeof micStatus === 'function') micStatus('off')");
        browser.onPause();
        super.onPause();
    }

    @Override
    protected void onStop() {
        // Bringing the app back from the background must never begin recording.
        if (pendingRecording) {
            pendingRecording = false;
            evaluate("micStatus('off')");
        }
        super.onStop();
    }

    @Override
    protected void onDestroy() {
        audio.clear();
        browser.removeJavascriptInterface(BRIDGE);
        ((FrameLayout) browser.getParent()).removeView(browser);
        browser.destroy();
        browser = null;
        super.onDestroy();
    }

    @Override
    // Only API 30–32 dispatch Back this way. Newer devices register the platform
    // OnBackInvokedDispatcher callback in onCreate, including gesture navigation.
    @SuppressLint("GestureBackNavigation")
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        handleBack();
    }

    private void handleBack() {
        browser.evaluateJavascript("typeof phoneBack === 'function' && phoneBack()", handled -> {
            if (foreground && !"true".equals(handled)) moveTaskToBack(true);
        });
    }
}
