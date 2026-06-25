const admin = require('firebase-admin');
const env = require('../../config/env');

let app = null;
let messaging = null;
let database = null;

function isFirebaseConfigured() {
  return (
    env.firebase.enabled &&
    env.firebase.projectId &&
    env.firebase.clientEmail &&
    env.firebase.privateKey
  );
}

function initializeFirebase() {
  if (!isFirebaseConfigured()) {
    console.log('ℹ️  Firebase disabled — set FIREBASE_ENABLED=true in .env to activate');
    return null;
  }

  if (app) return app;

  try {
    app = admin.initializeApp({
      credential: admin.credential.cert({
        projectId: env.firebase.projectId,
        clientEmail: env.firebase.clientEmail,
        privateKey: env.firebase.privateKey,
      }),
      databaseURL: env.firebase.databaseURL || undefined,
    });

    messaging = admin.messaging();
    if (env.firebase.databaseURL) {
      database = admin.database();
      console.log('✅ Firebase initialized (FCM + Realtime Database)');
    } else {
      console.log('✅ Firebase initialized (FCM notifications)');
    }
  } catch (err) {
    console.error('❌ Firebase init failed:', err.message);
    app = null;
  }

  return app;
}

function getMessaging() {
  if (!messaging && isFirebaseConfigured()) initializeFirebase();
  return messaging;
}

function getDatabase() {
  if (!database && isFirebaseConfigured() && env.firebase.databaseURL) initializeFirebase();
  return database;
}

module.exports = { initializeFirebase, getMessaging, getDatabase, isFirebaseConfigured };
