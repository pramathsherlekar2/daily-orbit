// Sends due reminders as web push notifications, then deletes them.
import admin from 'firebase-admin';
import webpush from 'web-push';

admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
webpush.setVapidDetails(process.env.VAPID_SUBJECT, process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
const db = admin.firestore();

const now = Date.now();
const snap = await db.collection('reminders')
  .where('fireAt', '<=', admin.firestore.Timestamp.fromMillis(now))
  .limit(300).get();

let sent = 0, dropped = 0, gone = 0;
for (const doc of snap.docs) {
  const r = doc.data();
  const late = now - r.fireAt.toMillis();
  if (late <= 2 * 3600e3) {            // reminders missed by over 2 hours are dropped, not sent late
    const dev = await db.collection('devices').doc(r.uid).get();
    if (dev.exists) {
      try {
        await webpush.sendNotification(JSON.parse(dev.data().sub), JSON.stringify({ title: r.title, body: r.body }));
        sent++;
      } catch (e) {
        if (e.statusCode === 404 || e.statusCode === 410) { await dev.ref.delete(); gone++; }
      }
    }
  } else dropped++;
  await doc.ref.delete();
}
console.log(JSON.stringify({ due: snap.size, sent, dropped, removedDevices: gone }));
