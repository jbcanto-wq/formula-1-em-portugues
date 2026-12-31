package br.jbcanto.f1;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import java.time.OffsetDateTime;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Avisa 1 hora antes de cada corrida e corrida sprint. */
public class Avisos extends BroadcastReceiver {
    private static final long ANTES = 60 * 60 * 1000L;

    /** Guarda o calendário que veio do app.js e agenda os avisos. */
    static void salvar(Context c, String calendario) {
        c.getSharedPreferences("f1", Context.MODE_PRIVATE).edit().putString("cal", calendario).apply();
        agendar(c);
    }

    static void agendar(Context c) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        try {
            JSONArray cal = new JSONArray(c.getSharedPreferences("f1", Context.MODE_PRIVATE).getString("cal", "[]"));
            int id = 0;
            for (int i = 0; i < cal.length(); i++) {
                JSONObject gp = cal.getJSONObject(i);
                JSONArray sessoes = gp.getJSONArray("sessoes");
                for (int k = 0; k < sessoes.length(); k++) {
                    String nome = sessoes.getJSONObject(k).getString("nome");
                    if (!nome.startsWith("Corrida")) continue;
                    id++;
                    String quando = sessoes.getJSONObject(k).getString("quando");
                    long aviso = OffsetDateTime.parse(quando).toInstant().toEpochMilli() - ANTES;
                    if (aviso < System.currentTimeMillis()) continue;
                    Intent in = new Intent(c, Avisos.class)
                            .putExtra("id", id)
                            .putExtra("titulo", gp.getString("gp") + ": " + nome)
                            .putExtra("texto", "Largada às " + quando.substring(11, 16) + " (Brasília).");
                    // Mesmo id substitui o aviso anterior, sem duplicar.
                    am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, aviso, PendingIntent.getBroadcast(
                            c, id, in, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
                }
            }
        } catch (JSONException ignored) { }
    }

    @Override public void onReceive(Context c, Intent i) {
        // Reiniciar o celular ou atualizar o app apaga os alarmes.
        if (!i.hasExtra("titulo")) { agendar(c); return; }
        NotificationManager m = c.getSystemService(NotificationManager.class);
        m.createNotificationChannel(new NotificationChannel("corridas", "Corridas",
                NotificationManager.IMPORTANCE_HIGH));
        m.notify(i.getIntExtra("id", 0), new Notification.Builder(c, "corridas")
                .setSmallIcon(android.R.drawable.ic_popup_reminder)
                .setContentTitle(i.getStringExtra("titulo"))
                .setContentText(i.getStringExtra("texto"))
                .setContentIntent(PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class),
                        PendingIntent.FLAG_IMMUTABLE))
                .setAutoCancel(true).build());
    }
}
