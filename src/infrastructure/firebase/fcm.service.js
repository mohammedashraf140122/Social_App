const { getMessaging, getDatabase, isFirebaseConfigured } = require('./firebase.config');

class FcmService {
  async sendToTokens(tokens, { title, body, data = {} }) {
    if (!isFirebaseConfigured() || !tokens?.length) return { sent: false, reason: 'firebase_disabled_or_no_tokens' };

    const messaging = getMessaging();
    if (!messaging) return { sent: false, reason: 'firebase_not_initialized' };

    const stringData = Object.fromEntries(
      Object.entries(data).map(([k, v]) => [k, String(v)])
    );

    try {
      const result = await messaging.sendEachForMulticast({
        tokens,
        notification: { title, body },
        data: stringData,
      });
      return { sent: true, successCount: result.successCount, failureCount: result.failureCount };
    } catch (err) {
      console.error('FCM send error:', err.message);
      return { sent: false, reason: err.message };
    }
  }

  async syncToRealtimeDB(path, data) {
    if (!isFirebaseConfigured()) return;
    const db = getDatabase();
    if (!db) return;
    try {
      await db.ref(path).set(data);
    } catch (err) {
      console.error('Firebase RTDB sync error:', err.message);
    }
  }
}

module.exports = new FcmService();
