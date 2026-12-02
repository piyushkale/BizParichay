const { checkSlugAvailability } = require('../utils/slug');

async function checkSlug(req, res, next) {
  try {
    const rawSlug = req.query.slug || '';
    const result = await checkSlugAvailability(rawSlug);
    return res.json({
      success: true,
      ...result,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { checkSlug };
