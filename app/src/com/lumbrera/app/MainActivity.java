package com.lumbrera.app;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.view.inputmethod.InputMethodManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Contenedor de la app. No pide permiso de Internet: todo está dentro del APK. */
public class MainActivity extends Activity {
    private WebView web;
    private NeuralVoice neural;
    private android.webkit.ValueCallback<android.net.Uri[]> chooser;

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == 7 && chooser != null) {
            chooser.onReceiveValue(android.webkit.WebChromeClient.FileChooserParams.parseResult(res, data));
            chooser = null;
        }
    }
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
        web = new WebView(this);
        web.setBackgroundColor(0xFF14191D);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        web.setWebViewClient(new WebViewClient());
        web.setWebChromeClient(new android.webkit.WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView w, android.webkit.ValueCallback<android.net.Uri[]> cb, FileChooserParams p) {
                if (chooser != null) chooser.onReceiveValue(null);
                chooser = cb;
                try {
                    startActivityForResult(p.createIntent(), 7);
                } catch (Exception e) {
                    chooser = null;
                    return false;
                }
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(), "Android");
        setContentView(web);
        web.setFocusable(true);
        web.requestFocus();
        neural = new NeuralVoice(getApplicationContext(), new NeuralVoice.Listener() {
            @Override public void done(String id) { js("window.onSpeechDone&&onSpeechDone('" + id + "')"); }
            @Override public void failed(String id, String why) {
                js("window.onNeuralFailed&&onNeuralFailed('" + id + "'," + org.json.JSONObject.quote(why) + ")");
            }
            @Override public void mouth(float level, int who) { js("window.onMouth&&onMouth(" + level + "," + who + ")"); }
        });
        web.loadUrl("file:///android_asset/index.html");
    }

    private void js(final String code) {
        runOnUiThread(new Runnable() {
            @Override public void run() { if (web != null) web.evaluateJavascript(code, null); }
        });
    }

    /** Funciones que la interfaz (JavaScript) puede llamar. */
    public class Bridge {
        @JavascriptInterface
        public boolean say(String segments, String lang, float rate, String id) {
            if (neural == null || !hasVoices(lang)) return false;
            neural.say(segments, lang, rate, id);
            return true;
        }

        @JavascriptInterface
        public boolean hasVoices(String lang) {
            return NeuralVoice.has(MainActivity.this, lang);
        }

        @JavascriptInterface
        public void setMaleVoice(boolean on) { if (neural != null) neural.setMale(on); }

        @JavascriptInterface
        public void prefetch(String segments, String lang, float rate) {
            if (neural != null) neural.prefetch(segments, lang, rate);
        }

        @JavascriptInterface
        public void stop() {
            if (neural != null) neural.stop();
        }

        @JavascriptInterface
        public void keepOn(final boolean on) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
            });
        }

        @JavascriptInterface
        public void keyboard() {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    web.requestFocus();
                    ((InputMethodManager) getSystemService(INPUT_METHOD_SERVICE)).showSoftInput(web, InputMethodManager.SHOW_FORCED);
                }
            });
        }

        @JavascriptInterface
        public void share(final String text) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
                    startActivity(Intent.createChooser(i, "Compartir versículo"));
                }
            });
        }

        @JavascriptInterface
        public void exit() {
            runOnUiThread(new Runnable() {
                @Override public void run() { finish(); }
            });
        }
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        String k = null;
        switch (e.getKeyCode()) {
            case KeyEvent.KEYCODE_BACK: k = "Back"; break;
            case KeyEvent.KEYCODE_DPAD_CENTER:
            case KeyEvent.KEYCODE_NUMPAD_ENTER:
            case KeyEvent.KEYCODE_BUTTON_A: k = "Enter"; break;
            case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE:
            case KeyEvent.KEYCODE_MEDIA_PLAY:
            case KeyEvent.KEYCODE_MEDIA_PAUSE: k = "PlayPause"; break;
            case KeyEvent.KEYCODE_MEDIA_NEXT: k = "NextShort"; break;
            case KeyEvent.KEYCODE_MEDIA_PREVIOUS: k = "PrevShort"; break;
            default: break;
        }
        if (k == null) return super.dispatchKeyEvent(e);
        if (e.getAction() == KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0) js("window.onKey&&onKey('" + k + "')");
        return true;
    }

    @Override
    public void onWindowFocusChanged(boolean has) {
        super.onWindowFocusChanged(has);
        if (has) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION);
    }

    @Override
    protected void onPause() {
        js("window.onAppPause&&onAppPause()");
        if (neural != null) neural.stop();
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        if (neural != null) neural.release();
        web.destroy();
        web = null;
        super.onDestroy();
    }
}
