const env = require('./env');

const PLANS = {
  free: {
    name: 'Free',
    maxActiveStatuses: env.statuses.maxActivePerWorker,
    maxServices: 50,
    statusTtlHours: env.statuses.ttlHours,
    brandedSharing: true,
    qrCode: true,
  },
};

function getPlanLimits(planName = 'free') {
  return PLANS[planName] || PLANS.free;
}

module.exports = {
  PLANS,
  getPlanLimits,
};
