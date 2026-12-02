const RESERVED_SLUGS = require('../config/reservedSlugs');
const { User } = require('../models');

const SLUG_REGEX = /^[a-z0-9-]{3,40}$/;

function normalizeSlug(raw = '') {
  return String(raw).trim().toLowerCase();
}

function validateSlugFormat(slug) {
  if (!slug || !SLUG_REGEX.test(slug)) {
    return {
      valid: false,
      reason: 'Slug must be 3–40 characters using lowercase letters, numbers, and hyphens only.',
    };
  }

  if (slug.startsWith('-') || slug.endsWith('-') || slug.includes('--')) {
    return {
      valid: false,
      reason: 'Slug cannot start or end with a hyphen or contain consecutive hyphens.',
    };
  }

  if (RESERVED_SLUGS.has(slug)) {
    return {
      valid: false,
      reason: 'This link name is reserved. Please choose another one.',
    };
  }

  return { valid: true, reason: '' };
}

async function checkSlugAvailability(rawSlug, excludeUserId = null) {
  const slug = normalizeSlug(rawSlug);
  const formatCheck = validateSlugFormat(slug);
  if (!formatCheck.valid) {
    return {
      slug,
      available: false,
      reason: formatCheck.reason,
    };
  }

  const existing = await User.findOne({
    where: { slug },
    attributes: ['id'],
  });

  if (existing && existing.id !== excludeUserId) {
    return {
      slug,
      available: false,
      reason: 'This profile link is already taken.',
    };
  }

  return {
    slug,
    available: true,
    reason: 'Great! This link is available.',
  };
}

module.exports = {
  SLUG_REGEX,
  normalizeSlug,
  validateSlugFormat,
  checkSlugAvailability,
};
