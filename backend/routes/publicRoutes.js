const express = require('express');
const publicController = require('../controllers/publicController');

const router = express.Router();

router.get('/:slug', publicController.getPublicProfile);
router.get('/:slug/statuses/:statusId', publicController.getPublicStatus);

module.exports = router;
