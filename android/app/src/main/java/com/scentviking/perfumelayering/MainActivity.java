package com.scentviking.perfumelayering;

import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.Plugin;

public class MainActivity extends BridgeActivity {
    private OcrBridge ocrBridge;

    @Override
    public void onCreate(android.os.Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        initOcrBridge();
    }

    private void initOcrBridge() {
        try {
            WebView webView = bridge.getWebView();
            if (webView != null) {
                ocrBridge = new OcrBridge(webView);
                webView.addJavascriptInterface(ocrBridge, "ScentVikingOcr");
                android.util.Log.i("ScentVikingOcr", "ML Kit OCR bridge initialized");
            }
        } catch (Exception e) {
            android.util.Log.e("ScentVikingOcr", "Failed to init OCR bridge: " + e.getMessage(), e);
        }
    }

    @Override
    public void onBackPressed() {
        WebView webView = bridge.getWebView();
        if (webView != null) {
            webView.evaluateJavascript("(function(){ try { if(typeof window.svNavGoBack==='function') return window.svNavGoBack()?'true':'false'; return 'false'; }catch(e){ return 'false'; } })()", null);
        } else {
            super.onBackPressed();
        }
    }
}
