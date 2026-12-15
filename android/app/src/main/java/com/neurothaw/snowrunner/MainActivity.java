package com.neurothaw.snowrunner;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SnowAudioDuckPlugin.class);
        registerPlugin(SnowPedometerPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
