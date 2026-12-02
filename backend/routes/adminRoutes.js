const express = require('express');
const { z } = require('zod');
const adminController = require('../controllers/adminController');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');

const router = express.Router();

const suspendSchema = z.object({
  reason: z.string().trim().max(500).optional(),
});

const unsuspendSchema = z.object({
  note: z.string().trim().max(500).optional(),
});

const resetSlugSchema = z.object({
  slug: z.string().trim().min(3).max(40),
  note: z.string().trim().max(500).optional(),
});

router.use(requireAuth, requireAdmin);

router.get('/stats', adminController.getStats);
router.get('/users', adminController.listUsers);
router.get('/users/:id', adminController.getUserDetail);
router.post('/users/:id/suspend', validateBody(suspendSchema), adminController.suspendUser);
router.post('/users/:id/unsuspend', validateBody(unsuspendSchema), adminController.unsuspendUser);
router.delete('/users/:id', adminController.deleteUser);
router.delete('/statuses/:id', adminController.deleteStatusByAdmin);
router.put('/users/:id/slug', validateBody(resetSlugSchema), adminController.resetUserSlug);
router.get('/actions', adminController.listActions);

module.exports = router;
