const express = require('express');
const { z } = require('zod');
const profileController = require('../controllers/profileController');
const statusController = require('../controllers/statusController');
const { requireAuth } = require('../middleware/auth');
const { singleImageUpload } = require('../middleware/upload');
const { validateBody } = require('../middleware/validate');

const router = express.Router();

const serviceSchema = z.object({
  title: z.string().trim().min(1, 'Service title is required.').max(120),
  description: z.string().trim().max(1000).optional().nullable(),
  price: z.string().trim().max(60).optional().nullable(),
});

const reorderSchema = z.object({
  serviceIds: z.array(z.number().int().positive()).min(1),
});

router.use(requireAuth);

router.get('/profile', profileController.getProfile);
router.put('/profile', singleImageUpload('profilePhoto'), profileController.updateProfile);

router.get('/services', profileController.listServices);
router.post('/services', validateBody(serviceSchema), profileController.createService);
router.put('/services/reorder', validateBody(reorderSchema), profileController.reorderServices);
router.put('/services/:id', validateBody(serviceSchema), profileController.updateService);
router.delete('/services/:id', profileController.deleteService);

router.get('/statuses', statusController.listMyStatuses);

module.exports = router;
