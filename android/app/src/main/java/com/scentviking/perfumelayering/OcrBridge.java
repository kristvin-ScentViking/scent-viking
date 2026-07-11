package com.scentviking.perfumelayering;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.util.Base64;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.TextRecognizer;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.concurrent.atomic.AtomicBoolean;

public class OcrBridge {
    private static final String TAG = "ScentVikingOcr";
    private final WebView webView;
    private final TextRecognizer recognizer;
    private final AtomicBoolean processing = new AtomicBoolean(false);

    public OcrBridge(WebView webView) {
        this.webView = webView;
        this.recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS);
    }

    @JavascriptInterface
    public void processImage(String base64, String callbackId) {
        if (base64 == null || callbackId == null || processing.getAndSet(true)) {
            callCallback(callbackId, "{\"text\":\"\",\"error\":\"busy\"}");
            return;
        }
        try {
            String cleanBase64 = base64;
            if (cleanBase64.contains(",")) {
                cleanBase64 = cleanBase64.substring(cleanBase64.indexOf(',') + 1);
            }
            byte[] imageBytes = Base64.decode(cleanBase64, Base64.DEFAULT);
            if (imageBytes == null || imageBytes.length < 100) {
                processing.set(false);
                callCallback(callbackId, "{\"text\":\"\",\"error\":\"image too small\"}");
                return;
            }
            Bitmap bitmap = BitmapFactory.decodeByteArray(imageBytes, 0, imageBytes.length);
            if (bitmap == null) {
                processing.set(false);
                callCallback(callbackId, "{\"text\":\"\",\"error\":\"bitmap decode failed\"}");
                return;
            }
            InputImage image = InputImage.fromBitmap(bitmap, 0);
            recognizer.process(image)
                    .addOnSuccessListener(visionText -> {
                        processing.set(false);
                        String fullText = visionText.getText();
                        if (fullText == null) fullText = "";
                        try {
                            JSONObject result = new JSONObject();
                            result.put("text", fullText);
                            result.put("confidence", 90);
                            JSONArray lines = new JSONArray();
                            for (com.google.mlkit.vision.text.Text.TextBlock block : visionText.getTextBlocks()) {
                                for (com.google.mlkit.vision.text.Text.Line line : block.getLines()) {
                                    JSONObject lineObj = new JSONObject();
                                    lineObj.put("text", line.getText());
                                    float lineConf = line.getConfidence();
                                    lineObj.put("confidence", lineConf >= 0 ? Math.round(lineConf * 100) : 85);
                                    lines.put(lineObj);
                                }
                            }
                            result.put("lines", lines);
                            result.put("engine", "mlkit");
                            callCallback(callbackId, result.toString());
                        } catch (Exception e) {
                            JSONObject fallback = new JSONObject();
                            try {
                                fallback.put("text", fullText);
                                fallback.put("confidence", 90);
                                fallback.put("engine", "mlkit");
                            } catch (Exception ignored) {}
                            callCallback(callbackId, fallback.toString());
                        }
                    })
                    .addOnFailureListener(e -> {
                        processing.set(false);
                        Log.w(TAG, "ML Kit OCR failed: " + e.getMessage());
                        callCallback(callbackId, "{\"text\":\"\",\"error\":\"" + escapeJson(e.getMessage()) + "\",\"engine\":\"mlkit\"}");
                    });
        } catch (Exception e) {
            processing.set(false);
            Log.e(TAG, "ML Kit OCR error: " + e.getMessage(), e);
            callCallback(callbackId, "{\"text\":\"\",\"error\":\"" + escapeJson(e.getMessage()) + "\",\"engine\":\"mlkit\"}");
        }
    }

    @JavascriptInterface
    public boolean isAvailable() {
        return true;
    }

    @JavascriptInterface
    public String getEngine() {
        return "mlkit";
    }

    private void callCallback(String callbackId, String json) {
        if (webView == null || callbackId == null) return;
        try {
            final String script = "window.__svOcrCallbacks && window.__svOcrCallbacks['" + callbackId + "'] && window.__svOcrCallbacks['" + callbackId + "'](" + json + ");";
            webView.post(() -> {
                try {
                    webView.evaluateJavascript(script, null);
                } catch (Exception e) {
                    Log.w(TAG, "evaluateJavascript failed: " + e.getMessage());
                }
            });
        } catch (Exception e) {
            Log.w(TAG, "callCallback error: " + e.getMessage());
        }
    }

    private static String escapeJson(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");
    }
}
