package com.ti.connectivity.simplelinkconnect;

import android.content.pm.PackageManager;
import android.os.Build;
import android.util.Log;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;

/**
 * CSModuleBase - base Channel Sounding module, loaded on all devices.
 *
 * isChannelSoundingSupported() answers only "can this phone do CS at all?" — it gates
 * on OS version and hardware feature flag only. Runtime issues (RANGING permission,
 * CS disabled by user/regulatory, session open failure) are surfaced on the CS screen
 * via the existing onOpenFailed / onScanError event listeners.
 *
 * startChannelSounding / stopChannelSounding are no-ops here; the full implementation
 * lives in CSModule (API 36+ only).
 */
public class CSModuleBase extends ReactContextBaseJavaModule {

    private static final String TAG = "CSModuleBase";

    public CSModuleBase(ReactApplicationContext context) {
        super(context);
    }

    @NonNull
    @Override
    public String getName() {
        return "CSModuleBase";
    }

    @ReactMethod
    public void isChannelSoundingSupported(Promise promise) {
        // a. Channel Sounding / Ranging APIs require Android 16 (API 36)
        if (Build.VERSION.SDK_INT < 36) {
            Log.i(TAG, "CS check: SDK=" + Build.VERSION.SDK_INT + " < 36 -> false");
            promise.resolve(false);
            return;
        }

        // b. Hardware feature flag.
        //    FEATURE_BLUETOOTH_LE_CHANNEL_SOUNDING = "android.hardware.bluetooth_le.channel_sounding"
        //    is a compile-time String constant (inlined by javac), safe on older runtimes.
        ReactApplicationContext context = getReactApplicationContext();
        boolean featureFlag = context != null && context.getPackageManager() != null
                && context.getPackageManager()
                        .hasSystemFeature(PackageManager.FEATURE_BLUETOOTH_LE_CHANNEL_SOUNDING);

        Log.i(TAG, "CS check: SDK=" + Build.VERSION.SDK_INT
                + ", " + Build.MANUFACTURER + "/" + Build.MODEL
                + ", featureFlag=" + featureFlag);

        promise.resolve(featureFlag);
    }

    @ReactMethod
    public void startChannelSounding(String deviceAddress, int updateRate) {
        // No-op on unsupported devices
    }

    @ReactMethod
    public void stopChannelSounding(Promise promise) {
        promise.resolve(true);
    }
}
