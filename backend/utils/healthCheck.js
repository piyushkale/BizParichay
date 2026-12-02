const env = require('../config/env');
const { sequelize } = require('../models');

async function getHealthStatus() {
  let dbStatus = 'disconnected';
  try {
    await sequelize.authenticate();
    dbStatus = 'connected';
  } catch {
    dbStatus = 'error';
  }

  const healthy = dbStatus === 'connected';
  return {
    httpStatus: healthy ? 200 : 503,
    body: {
      status: healthy ? 'ok' : 'degraded',
      service: env.appName,
      database: dbStatus,
      timestamp: new Date().toISOString(),
    },
  };
}

module.exports = { getHealthStatus };
