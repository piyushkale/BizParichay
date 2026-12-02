const fs = require('fs');
const path = require('path');
const { Op } = require('sequelize');
const env = require('../config/env');
const RESERVED_SLUGS = require('../config/reservedSlugs');
const { Status } = require('../models');
const { findActiveVerifiedUserBySlug } = require('./publicController');

const frontendIndexPath = path.resolve(__dirname, '..', '..', 'frontend', 'dist', 'index.html');

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getShellHtml() {
  if (fs.existsSync(frontendIndexPath)) {
    return fs.readFileSync(frontendIndexPath, 'utf8');
  }
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>BizParichay</title>
  </head>
  <body><div id="root"></div></body>
</html>`;
}

function injectOgMeta(html, { title, description, image, url }) {
  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(description);
  const safeUrl = escapeHtml(url);
  const safeImage = image ? escapeHtml(image) : '';

  const ogTags = [
    `<meta property="og:site_name" content="${escapeHtml(env.appName)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${safeTitle}" />`,
    `<meta property="og:description" content="${safeDescription}" />`,
    `<meta property="og:url" content="${safeUrl}" />`,
    safeImage ? `<meta property="og:image" content="${safeImage}" />` : '',
    `<meta name="twitter:card" content="${safeImage ? 'summary_large_image' : 'summary'}" />`,
    `<meta name="twitter:title" content="${safeTitle}" />`,
    `<meta name="twitter:description" content="${safeDescription}" />`,
    safeImage ? `<meta name="twitter:image" content="${safeImage}" />` : '',
  ]
    .filter(Boolean)
    .join('\n    ');

  let updated = html.replace(/<title>.*?<\/title>/i, `<title>${safeTitle}</title>`);
  updated = updated.replace('</head>', `    ${ogTags}\n  </head>`);
  return updated;
}

async function renderPublicProfileOg(req, res, next) {
  try {
    const slug = String(req.params.slug || '').toLowerCase();
    if (RESERVED_SLUGS.has(slug) || slug.includes('.')) {
      return next();
    }

    const user = await findActiveVerifiedUserBySlug(slug);
    const shell = getShellHtml();

    if (!user) {
      const html = injectOgMeta(shell, {
        title: `Card Not Found – ${env.appName}`,
        description: 'This digital visiting card does not exist or is unavailable.',
        url: `${env.baseUrl}/${slug}`,
      });
      return res.status(404).type('html').send(html);
    }

    let ogImage = user.profilePhotoUrl || '';
    if (!ogImage) {
      const latestStatus = await Status.findOne({
        where: { userId: user.id, expiresAt: { [Op.gt]: new Date() } },
        order: [['created_at', 'DESC']],
      });
      ogImage = latestStatus?.brandedImageUrl || latestStatus?.imageUrl || '';
    }

    const description =
      user.tagline || `${user.trade} in ${user.city} – View services & contact details on ${env.appName}.`;

    const html = injectOgMeta(shell, {
      title: `${user.name} – ${user.trade} | ${env.appName}`,
      description,
      image: ogImage,
      url: `${env.baseUrl}/${user.slug}`,
    });

    return res.status(200).type('html').send(html);
  } catch (err) {
    return next(err);
  }
}

async function renderPublicStatusOg(req, res, next) {
  try {
    const slug = String(req.params.slug || '').toLowerCase();
    const statusId = req.params.statusId;
    if (RESERVED_SLUGS.has(slug) || slug.includes('.')) {
      return next();
    }

    const user = await findActiveVerifiedUserBySlug(slug);
    const shell = getShellHtml();

    if (!user) {
      const html = injectOgMeta(shell, {
        title: `Card Not Found – ${env.appName}`,
        description: 'This visiting card does not exist or is unavailable.',
        url: `${env.baseUrl}/${slug}`,
      });
      return res.status(404).type('html').send(html);
    }

    const status = await Status.findOne({
      where: {
        id: statusId,
        userId: user.id,
        expiresAt: { [Op.gt]: new Date() },
      },
    });

    if (!status) {
      const html = injectOgMeta(shell, {
        title: `Status Expired – ${user.name} | ${env.appName}`,
        description: `This 72-hour status has expired. Visit ${user.name}'s digital visiting card.`,
        image: user.profilePhotoUrl || '',
        url: `${env.baseUrl}/${user.slug}`,
      });
      return res.status(404).type('html').send(html);
    }

    const html = injectOgMeta(shell, {
      title: `${user.name} – ${user.trade}`,
      description: status.caption || `View ${user.name}'s latest update on ${env.appName}.`,
      image: status.brandedImageUrl || status.imageUrl,
      url: `${env.baseUrl}/${user.slug}/s/${status.id}`,
    });

    return res.status(200).type('html').send(html);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  renderPublicProfileOg,
  renderPublicStatusOg,
};
