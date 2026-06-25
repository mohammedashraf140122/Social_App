const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@as-integrations/express4');
const { Server } = require('socket.io');

const env = require('../config/env');
const typeDefs = require('../presentation/graphql/schema');
const resolvers = require('../presentation/graphql/resolvers');
const { createContext } = require('../presentation/graphql/context');
const uploadRoutes = require('../presentation/rest');
const { setupSocket } = require('../presentation/socket');
const { apiLimiter, authLimiter } = require('../shared/middleware/rateLimit.middleware');

function createApp({ enableSocket = true } = {}) {
  const app = express();
  const httpServer = require('http').createServer(app);

  let io = null;
  if (enableSocket) {
    io = new Server(httpServer, {
      cors: { origin: env.corsOrigin === '*' ? '*' : env.corsOrigin, methods: ['GET', 'POST'] },
    });
    setupSocket(io);
  }

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(compression());
  app.use(cors({ origin: env.corsOrigin }));
  app.use(express.json());
  app.use(apiLimiter);
  app.use('/uploads', express.static(path.join(process.cwd(), env.uploadDir)));
  app.use('/api/auth', authLimiter);
  app.use('/api', uploadRoutes);

  app.get('/health', (_req, res) => {
    const { getDbStatus } = require('../config/database');
    const db = getDbStatus();
    res.json({
      status: db.status === 'connected' ? 'ok' : 'degraded',
      database: db,
      pattern: 'Action Design Pattern',
      architecture: {
        posts: 'REST /api/posts — create, feed, react, edit, delete',
        comments: 'GraphQL /graphql — write | REST /api/posts/:id/comments — read',
        rest: 'REST /api/* — auth, users, friends, groups, chats, notifications, upload',
        chat: 'Socket.io + REST POST /api/chats/:chatId/messages (sendMessage)',
        notifications: 'Firebase FCM — set FIREBASE_ENABLED=true',
        cache: 'socketIds:{userId}',
        auth: 'OTP on register | REQUIRE_EMAIL_VERIFIED=true blocks login',
      },
    });
  });

  return { app, httpServer, io };
}

async function setupGraphQL(app) {
  const apolloServer = new ApolloServer({ typeDefs, resolvers });
  await apolloServer.start();
  app.use('/graphql', expressMiddleware(apolloServer, { context: createContext }));
}

module.exports = { createApp, setupGraphQL };
