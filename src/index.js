const { bootstrap } = require('./app/bootstrap');

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
