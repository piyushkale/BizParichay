const cron = require('node-cron');
const { Op } = require('sequelize');
const env = require('../config/env');
const { Status } = require('../models');
const { getStorageAdapter } = require('../services/storage');

let isRunning = false;

async function cleanupExpiredStatuses() {
  if (isRunning) return { deletedCount: 0, skipped: true };
  isRunning = true;

  let deletedCount = 0;
  try {
    const storage = getStorageAdapter();
    const expired = await Status.findAll({
      where: {
        expiresAt: { [Op.lte]: new Date() },
      },
      limit: 200,
    });

    for (const status of expired) {
      await Promise.all([
        storage.deleteAsset(status.imagePublicId),
        storage.deleteAsset(status.brandedImagePublicId),
      ]);
      await status.destroy();
      deletedCount += 1;
    }

    if (deletedCount > 0 && env.nodeEnv !== 'test') {
      console.log(`[Cron] Cleaned up ${deletedCount} expired status(es).`);
    }
    return { deletedCount };
  } catch (err) {
    if (env.nodeEnv !== 'test') {
      console.error('[Cron] Status cleanup failed:', err.message);
    }
    return { deletedCount, error: err.message };
  } finally {
    isRunning = false;
  }
}

function startStatusCleanupJob() {
  const schedule = env.statuses.cleanupCron || '0 2 * * *';
  const task = cron.schedule(schedule, () => {
    cleanupExpiredStatuses();
  });

  // Safe catch-up run shortly after startup in case the process slept or restarted
  const startupTimer = setTimeout(() => {
    cleanupExpiredStatuses();
  }, 15000);
  startupTimer.unref();

  return task;
}

module.exports = {
  cleanupExpiredStatuses,
  startStatusCleanupJob,
};
