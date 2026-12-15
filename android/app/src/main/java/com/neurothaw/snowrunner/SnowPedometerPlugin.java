package com.neurothaw.snowrunner;

import android.Manifest;
import android.content.Context;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Build;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/**
 * 原生 Android 硬件计步芯片插件（Sensor.TYPE_STEP_COUNTER / TYPE_STEP_DETECTOR）：
 * 与微信步数、系统运动健康同源，精准防抖、绝不会因手晃把 1 步算成 2-3 步。
 */
@CapacitorPlugin(
    name = "SnowPedometer",
    permissions = {
        @Permission(
            alias = "activity",
            strings = { Manifest.permission.ACTIVITY_RECOGNITION }
        )
    }
)
public class SnowPedometerPlugin extends Plugin implements SensorEventListener {
    private SensorManager sensorManager;
    private Sensor stepCounterSensor;
    private Sensor stepDetectorSensor;
    private boolean isTracking = false;
    private float baseCounterValue = -1f;
    private int sessionSteps = 0;

    private void ensureSensors() {
        if (sensorManager == null) {
            sensorManager = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
        }
        if (sensorManager != null) {
            stepCounterSensor = sensorManager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
            stepDetectorSensor = sensorManager.getDefaultSensor(Sensor.TYPE_STEP_DETECTOR);
        }
    }

    @PluginMethod
    public void start(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && getPermissionState("activity") != PermissionState.GRANTED) {
            requestPermissionForAlias("activity", call, "activityPermsCallback");
            return;
        }
        beginListening(call);
    }

    @PermissionCallback
    private void activityPermsCallback(PluginCall call) {
        if (getPermissionState("activity") == PermissionState.GRANTED) {
            beginListening(call);
        } else {
            JSObject ret = new JSObject();
            ret.put("available", false);
            ret.put("reason", "permission_denied");
            call.resolve(ret);
        }
    }

    private void beginListening(PluginCall call) {
        ensureSensors();
        stopListeningInternal();
        baseCounterValue = -1f;
        sessionSteps = 0;

        boolean registered = false;
        String source = "none";
        if (sensorManager != null) {
            if (stepCounterSensor != null) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
                    registered = sensorManager.registerListener(this, stepCounterSensor, SensorManager.SENSOR_DELAY_NORMAL, 0);
                } else {
                    registered = sensorManager.registerListener(this, stepCounterSensor, SensorManager.SENSOR_DELAY_UI);
                }
                source = "TYPE_STEP_COUNTER";
            } else if (stepDetectorSensor != null) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
                    registered = sensorManager.registerListener(this, stepDetectorSensor, SensorManager.SENSOR_DELAY_NORMAL, 0);
                } else {
                    registered = sensorManager.registerListener(this, stepDetectorSensor, SensorManager.SENSOR_DELAY_UI);
                }
                source = "TYPE_STEP_DETECTOR";
            }
        }
        isTracking = registered;
        JSObject ret = new JSObject();
        ret.put("available", registered);
        ret.put("source", source);
        call.resolve(ret);
    }

    private void stopListeningInternal() {
        if (sensorManager != null && isTracking) {
            sensorManager.unregisterListener(this);
        }
        isTracking = false;
    }

    @PluginMethod
    public void stop(PluginCall call) {
        stopListeningInternal();
        JSObject ret = new JSObject();
        ret.put("steps", sessionSteps);
        call.resolve(ret);
    }

    @PluginMethod
    public void getSteps(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("steps", sessionSteps);
        ret.put("active", isTracking);
        call.resolve(ret);
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        if (!isTracking || event == null || event.values == null || event.values.length == 0) return;
        if (event.sensor.getType() == Sensor.TYPE_STEP_COUNTER) {
            float total = event.values[0];
            if (baseCounterValue < 0f) {
                baseCounterValue = total;
            }
            int delta = Math.max(0, Math.round(total - baseCounterValue));
            if (delta != sessionSteps) {
                sessionSteps = delta;
                emitStepUpdate();
            }
        } else if (event.sensor.getType() == Sensor.TYPE_STEP_DETECTOR) {
            sessionSteps += Math.max(1, Math.round(event.values[0]));
            emitStepUpdate();
        }
    }

    private void emitStepUpdate() {
        JSObject evt = new JSObject();
        evt.put("steps", sessionSteps);
        evt.put("source", "hardware");
        notifyListeners("stepUpdate", evt);
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) {}

    @Override
    protected void handleOnDestroy() {
        stopListeningInternal();
        super.handleOnDestroy();
    }
}
