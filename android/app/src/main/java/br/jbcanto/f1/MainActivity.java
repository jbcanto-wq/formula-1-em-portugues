package br.jbcanto.f1;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.IOException;
import org.json.JSONException;
import org.json.JSONTokener;

public class MainActivity extends Activity {
    // Endereço interno: os arquivos vêm de dentro do APK, com origem https.
    private static final String HOST = "app.invalid";

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        WebView web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.setBackgroundColor(0xFF101418);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                if (!HOST.equals(r.getUrl().getHost())) return null;
                String file = r.getUrl().getLastPathSegment();
                if (file == null) return null;
                String type = file.endsWith(".js") ? "text/javascript"
                        : file.endsWith(".css") ? "text/css" : "text/html";
                try {
                    return new WebResourceResponse(type, "UTF-8", getAssets().open(file));
                } catch (IOException e) {
                    return null;
                }
            }
            @Override public void onPageFinished(WebView v, String url) {
                v.evaluateJavascript("JSON.stringify(CALENDARIO_2027)", json -> {
                    try {
                        Object cal = new JSONTokener(json).nextValue();
                        if (cal instanceof String) Avisos.salvar(MainActivity.this, (String) cal);
                    } catch (JSONException ignored) { }
                });
            }
            // Links externos abrem no navegador.
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (HOST.equals(r.getUrl().getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); }
                catch (ActivityNotFoundException ignored) { }
                return true;
            }
        });
        setContentView(web);
        web.loadUrl("https://" + HOST + "/index.html");
        if (Build.VERSION.SDK_INT >= 33
                && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
    }
}
