const env = require('./config/env');
const { sequelize } = require('./models');
const app = require('./app');
const { startStatusCleanupJob } = require('./jobs/statusCleanupJob');

async function start() {
  try {
    await sequelize.authenticate();
    console.log('Database connection established.');
  } catch (err) {
    console.error('Unable to connect to the database:', err.message);
    process.exit(1);
  }

  const cleanupTask = startStatusCleanupJob();

  const server = app.listen(env.port, () => {
    console.log(`${env.appName} server listening on port ${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal) => {
    console.log(`Received ${signal}, shutting down gracefully...`);
    cleanupTask?.stop?.();
    server.close(async () => {
      await sequelize.close();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start();
