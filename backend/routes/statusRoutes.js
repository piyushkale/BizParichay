const express = require('express');
const statusController = require('../controllers/statusController');
const { requireAuth } = require('../middleware/auth');
const { singleImageUpload } = require('../middleware/upload');

const router = express.Router();

router.post('/', requireAuth, singleImageUpload('image'), statusController.createStatus);
router.delete('/:id', requireAuth, statusController.deleteStatus);
router.post('/:id/branded', statusController.generateBrandedImage);

module.exports = router;
