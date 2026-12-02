const express = require('express');
const { getHealthStatus } = require('../utils/healthCheck');
const authRoutes = require('./authRoutes');
const slugRoutes = require('./slugRoutes');
const profileRoutes = require('./profileRoutes');
const statusRoutes = require('./statusRoutes');
const publicRoutes = require('./publicRoutes');
const adminRoutes = require('./adminRoutes');

const router = express.Router();

router.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'BizParichay API v1',
  });
});

router.get('/health', async (_req, res) => {
  const { httpStatus, body } = await getHealthStatus();
  res.status(httpStatus).json({
    success: httpStatus === 200,
    ...body,
  });
});

router.use('/auth', authRoutes);
router.use('/slug', slugRoutes);
router.use('/me', profileRoutes);
router.use('/statuses', statusRoutes);
router.use('/public', publicRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
