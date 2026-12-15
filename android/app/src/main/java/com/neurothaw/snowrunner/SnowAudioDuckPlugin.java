package com.neurothaw.snowrunner;

import android.content.Context;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.os.Build;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * 原生 Android 导航级语音播报与外部音乐自动压低/恢复插件：
 * - 彻底绕开 Chromium WebView HTML5 <audio> 私自抢占 AUDIOFOCUS_GAIN 导致 QQ音乐/网易云暂停的问题！
 * - 使用原生 MediaPlayer + USAGE_ASSISTANCE_NAVIGATION_GUIDANCE + AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK
 * - 播报时只压低外部音乐音量（不暂停），播完毫秒级 abandonAudioFocusRequest() 自动恢复 100% 音量。
 */
@CapacitorPlugin(name = "SnowAudioDuck")
public class SnowAudioDuckPlugin extends Plugin {
    private AudioManager audioManager;
    private AudioFocusRequest focusRequest;
    private MediaPlayer mediaPlayer;
    private final AudioManager.OnAudioFocusChangeListener focusChangeListener = focusChange -> {
        // 瞬时导航语音通道，无需额外处理
    };

    private AudioManager getAudioManager() {
        if (audioManager == null) {
            audioManager = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        }
        return audioManager;
    }

    private AudioAttributes buildNavSpeechAttributes() {
        return new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
            .build();
    }

    private boolean acquireTransientDuckFocus() {
        AudioManager am = getAudioManager();
        if (am == null) return false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            if (focusRequest != null) {
                am.abandonAudioFocusRequest(focusRequest);
            }
            focusRequest = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
                .setAudioAttributes(buildNavSpeechAttributes())
                .setAcceptsDelayedFocusGain(false)
                .setWillPauseWhenDucked(false)
                .setOnAudioFocusChangeListener(focusChangeListener)
                .build();
            return am.requestAudioFocus(focusRequest) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
        } else {
            @SuppressWarnings("deprecation")
            int res = am.requestAudioFocus(
                focusChangeListener,
                AudioManager.STREAM_MUSIC,
                AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK
            );
            return res == AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
        }
    }

    private void abandonTransientDuckFocus() {
        AudioManager am = getAudioManager();
        if (am == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            if (focusRequest != null) {
                am.abandonAudioFocusRequest(focusRequest);
                focusRequest = null;
            }
        } else {
            @SuppressWarnings("deprecation")
            int ignored = am.abandonAudioFocus(focusChangeListener);
        }
    }

    private synchronized void cleanupPlayerAndFocus() {
        if (mediaPlayer != null) {
            try {
                if (mediaPlayer.isPlaying()) mediaPlayer.stop();
            } catch (Exception ignored) {}
            try {
                mediaPlayer.release();
            } catch (Exception ignored) {}
            mediaPlayer = null;
        }
        abandonTransientDuckFocus();
    }

    /**
     * 原生导航通道播放打包在 public/ 下的本地 MP3，播完自动释放焦点恢复 QQ 音乐
     */
    @PluginMethod
    public void playVoice(PluginCall call) {
        String relPath = call.getString("path", "");
        if (relPath == null || relPath.isEmpty()) {
            call.reject("Missing audio path");
            return;
        }
        if (relPath.startsWith("./")) relPath = relPath.substring(2);
        if (relPath.startsWith("/")) relPath = relPath.substring(1);
        final String assetPath = "public/" + relPath;

        cleanupPlayerAndFocus();

        try {
            AssetFileDescriptor afd = getContext().getAssets().openFd(assetPath);
            MediaPlayer mp = new MediaPlayer();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                mp.setAudioAttributes(buildNavSpeechAttributes());
            }
            mp.setDataSource(afd.getFileDescriptor(), afd.getStartOffset(), afd.getLength());
            afd.close();

            mp.setOnCompletionListener(player -> {
                cleanupPlayerAndFocus();
                JSObject evt = new JSObject();
                evt.put("ended", true);
                notifyListeners("voiceEnded", evt);
            });
            mp.setOnErrorListener((player, what, extra) -> {
                cleanupPlayerAndFocus();
                JSObject evt = new JSObject();
                evt.put("error", true);
                notifyListeners("voiceEnded", evt);
                return true;
            });

            mp.prepare();
            acquireTransientDuckFocus();
            synchronized (this) {
                mediaPlayer = mp;
            }
            mp.start();

            JSObject ret = new JSObject();
            ret.put("playing", true);
            call.resolve(ret);
        } catch (Exception e) {
            cleanupPlayerAndFocus();
            call.reject("Native playVoice failed: " + e.getMessage());
        }
    }

    @PluginMethod
    public void stopVoice(PluginCall call) {
        cleanupPlayerAndFocus();
        JSObject ret = new JSObject();
        ret.put("stopped", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void requestDuck(PluginCall call) {
        boolean granted = acquireTransientDuckFocus();
        JSObject ret = new JSObject();
        ret.put("granted", granted);
        call.resolve(ret);
    }

    @PluginMethod
    public void releaseDuck(PluginCall call) {
        abandonTransientDuckFocus();
        JSObject ret = new JSObject();
        ret.put("released", true);
        call.resolve(ret);
    }

    @Override
    protected void handleOnDestroy() {
        cleanupPlayerAndFocus();
        super.handleOnDestroy();
    }
}
