package com.lumbrera.app;

import android.content.Context;
import android.content.res.AssetManager;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioTrack;
import com.k2fsa.sherpa.onnx.GeneratedAudio;
import com.k2fsa.sherpa.onnx.OfflineTts;
import com.k2fsa.sherpa.onnx.OfflineTtsConfig;
import com.k2fsa.sherpa.onnx.OfflineTtsModelConfig;
import com.k2fsa.sherpa.onnx.OfflineTtsVitsModelConfig;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;

/** Voces neuronales dentro del teléfono (Piper + sherpa-onnx). Sin Internet. */
class NeuralVoice {
    interface Listener {
        void done(String id);
        void failed(String id, String why);
        void mouth(float level, int speaker);
    }

    private final Context ctx;
    private final Listener listener;
    private final ExecutorService synth = Executors.newSingleThreadExecutor();
    private final ExecutorService player = Executors.newSingleThreadExecutor();
    private final Map<String, OfflineTts> models = new LinkedHashMap<String, OfflineTts>(4, .75f, true);
    private final Map<String, GeneratedAudio> cache = new LinkedHashMap<String, GeneratedAudio>(16, .75f, true);
    private volatile int turn;
    private volatile boolean male;

    NeuralVoice(Context c, Listener l) { ctx = c; listener = l; }

    void setMale(boolean on) { male = on; }

    void stop() { turn++; }

    /** segments = [[hablante, "texto"], ...]; hablante 0 = narrador, 1 = personaje. */
    void say(final String segments, final String lang, final float speed, final String id) {
        final int mine = ++turn;
        synth.execute(new Runnable() {
            @Override public void run() {
                try {
                    final List<Object[]> parts = split(segments);
                    for (int i = 0; i < parts.size(); i++) {
                        if (mine != turn) return;
                        final int who = (Integer) parts.get(i)[0];
                        final String txt = (String) parts.get(i)[1];
                        final GeneratedAudio audio = make(txt, who, lang, speed);
                        final boolean last = i == parts.size() - 1;
                        player.execute(new Runnable() {
                            @Override public void run() {
                                try {
                                    play(audio, who, lang, mine, pausa(txt, last));
                                    if (last && mine == turn) listener.done(id);
                                } catch (Throwable e) {
                                    if (mine == turn) listener.failed(id, String.valueOf(e));
                                }
                            }
                        });
                    }
                } catch (Throwable e) {
                    models.clear();
                    cache.clear();
                    if (mine == turn) listener.failed(id, String.valueOf(e));
                }
            }
        });
    }

    /** Prepara por adelantado el siguiente versículo para que no haya pausas. */
    void prefetch(final String segments, final String lang, final float speed) {
        final int mine = turn;
        synth.execute(new Runnable() {
            @Override public void run() {
                try {
                    List<Object[]> parts = split(segments);
                    for (int i = 0; i < parts.size() && i < 3 && mine == turn; i++)
                        make((String) parts.get(i)[1], (Integer) parts.get(i)[0], lang, speed);
                } catch (Throwable ignored) { }
            }
        });
    }

    private static List<Object[]> split(String segments) throws org.json.JSONException {
        JSONArray a = new JSONArray(segments);
        List<Object[]> out = new ArrayList<Object[]>();
        for (int i = 0; i < a.length(); i++)
            for (String f : Frases.cortar(a.getJSONArray(i).getString(1)))
                out.add(new Object[] { a.getJSONArray(i).getInt(0), f });
        return out;
    }

    /** Las dos voces (mujer y hombre) vienen dentro de la app. */
    static boolean has(Context c, String lang) { return "es".equals(lang); }

    private String modelFor() { return male ? "es-personaje" : "es-narradora"; }

    private GeneratedAudio make(String text, int who, String lang, float speed) throws Exception {
        String name = modelFor();
        int sid = 0;
        String key = name + "|" + sid + "|" + speed + "|" + text;
        GeneratedAudio g = cache.get(key);
        if (g != null) return g;
        OfflineTts tts = models.get(name);
        if (tts == null) {
            if (models.size() >= 1) {
                String old = models.keySet().iterator().next();
                models.remove(old).release();
            }
            tts = load(name);
            models.put(name, tts);
        }
        g = tts.generate(text, sid, speed * 0.94f);
        cache.put(key, g);
        while (cache.size() > 16) cache.remove(cache.keySet().iterator().next());
        return g;
    }

    private OfflineTts load(String name) throws Exception {
        File dir = new File(ctx.getFilesDir(), "voces-2");
        unpack(ctx.getAssets(), "voces/espeak-ng-data", new File(dir, "espeak-ng-data"));
        unpack(ctx.getAssets(), "voces/" + name, new File(dir, name));
        OfflineTtsVitsModelConfig vits = OfflineTtsVitsModelConfig.builder()
                .setModel(new File(dir, name + "/voz.onnx").getPath())
                .setTokens(new File(dir, name + "/tokens.txt").getPath())
                .setDataDir(new File(dir, "espeak-ng-data").getPath())
                .setNoiseScale(0.72f).setNoiseScaleW(0.9f).build();
        int threads = Math.max(1, Math.min(2, Runtime.getRuntime().availableProcessors() - 1));
        OfflineTtsModelConfig model = OfflineTtsModelConfig.builder().setVits(vits).setNumThreads(threads).build();
        return new OfflineTts(OfflineTtsConfig.builder().setModel(model).build());
    }

    /** Copia del APK a la memoria de la app (solo la primera vez). */
    private void unpack(AssetManager am, String from, File to) throws Exception {
        File mark = new File(to.getPath() + ".ok");
        if (mark.exists()) return;
        copy(am, from, to);
        mark.createNewFile();
    }

    private void copy(AssetManager am, String from, File to) throws Exception {
        String[] kids = am.list(from);
        if (kids != null && kids.length > 0) {
            to.mkdirs();
            for (String k : kids) copy(am, from + "/" + k, new File(to, k));
            return;
        }
        to.getParentFile().mkdirs();
        InputStream in = am.open(from);
        OutputStream out = new FileOutputStream(to);
        byte[] buf = new byte[65536];
        for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
        out.close();
        in.close();
    }

    /** Silencio al final de cada frase: más largo tras un punto que tras una coma. */
    private static int pausa(String t, boolean last) {
        String x = t.trim();
        if (x.length() == 0) return 80;
        char c = x.charAt(x.length() - 1);
        if (last) return 300;
        if (c == '.' || c == '!' || c == '?') return 200;
        if (c == ',' || c == ';' || c == ':') return 90;
        return 40;
    }

    private void play(GeneratedAudio audio, int who, String lang, int mine, int pausaMs) {
        if (mine != turn) return;
        float[] s = audio.getSamples();
        int rate = audio.getSampleRate();
        short[] pcm = new short[s.length + rate * pausaMs / 1000];
        for (int i = 0; i < s.length; i++) pcm[i] = (short) (Math.max(-1f, Math.min(1f, s[i])) * 32767);
        int min = AudioTrack.getMinBufferSize(rate, AudioFormat.CHANNEL_OUT_MONO, AudioFormat.ENCODING_PCM_16BIT);
        AudioTrack track = new AudioTrack(AudioManager.STREAM_MUSIC, rate, AudioFormat.CHANNEL_OUT_MONO,
                AudioFormat.ENCODING_PCM_16BIT, Math.max(min, rate / 5), AudioTrack.MODE_STREAM);
        try {
            track.play();
            int step = rate / 16;
            for (int at = 0; at < pcm.length && mine == turn; at += step) {
                int n = Math.min(step, pcm.length - at);
                double sum = 0;
                for (int i = at; i < at + n; i++) sum += (double) pcm[i] * pcm[i];
                listener.mouth((float) Math.min(1, Math.sqrt(sum / n) / 5000), who);
                track.write(pcm, at, n);
            }
            if (mine == turn) {
                int guard = 0;
                track.stop();
                while (mine == turn && track.getPlaybackHeadPosition() < pcm.length - rate / 8 && guard++ < 40) Thread.sleep(25);
            }
        } catch (Exception ignored) {
        } finally {
            track.release();
            listener.mouth(0, who);
        }
    }

    void release() {
        turn++;
        synth.shutdownNow();
        player.shutdownNow();
    }
}
