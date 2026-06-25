const { connectDatabase } = require('../config/database');
const { createApp, setupGraphQL } = require('./createApp');
const { initializeFirebase } = require('../infrastructure/firebase/firebase.config');
const env = require('../config/env');

async function buildApp() {
  await connectDatabase();
  initializeFirebase();
  const { app, httpServer } = createApp();
  await setupGraphQL(app);
  return { app, httpServer };
}

async function bootstrap() {
  const { httpServer } = await buildApp();

  httpServer.listen(env.port, () => {
    console.log(`🚀 Server ready at http://localhost:${env.port}`);
    console.log(`📊 GraphQL (Comments): http://localhost:${env.port}/graphql`);
    console.log(`📡 REST (Posts + All): http://localhost:${env.port}/api`);
    console.log(`🔌 Socket.io (Messenger chat): port ${env.port}`);
    console.log(`🔥 Firebase notifications: ${env.firebase.enabled ? 'enabled' : 'disabled'}`);
    console.log(`📧 Email OTP: ${env.email.enabled ? 'enabled' : 'disabled (devOtp in development)'}`);
    console.log(`🔒 Require email verified: ${env.requireEmailVerified}`);
  });
}

module.exports = { bootstrap, buildApp };
