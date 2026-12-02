const express = require('express');
const { checkSlug } = require('../controllers/slugController');
const { slugCheckLimiter } = require('../middleware/rateLimiters');

const router = express.Router();

router.get('/check', slugCheckLimiter, checkSlug);

module.exports = router;
