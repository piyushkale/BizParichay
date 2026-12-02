const { Op } = require('sequelize');
const { User, Service, Status, ProfileView } = require('../models');
const AppError = require('../utils/AppError');

function presentPublicProfile(user) {
  return {
    id: user.id,
    name: user.name,
    slug: user.slug,
    trade: user.trade,
    tagline: user.tagline || null,
    about: user.about || null,
    mobile: user.mobile,
    whatsapp: user.whatsapp || null,
    publicEmail: user.publicEmail || null,
    city: user.city,
    address: user.address || null,
    workingHours: user.workingHours || null,
    profilePhotoUrl: user.profilePhotoUrl || null,
  };
}

async function findActiveVerifiedUserBySlug(slug) {
  return User.findOne({
    where: {
      slug: String(slug || '').trim().toLowerCase(),
      status: 'active',
      emailVerifiedAt: { [Op.ne]: null },
    },
  });
}

async function getPublicProfile(req, res, next) {
  try {
    const user = await findActiveVerifiedUserBySlug(req.params.slug);
    if (!user) {
      return next(new AppError('Visiting card not found.', 404, 'NOT_FOUND'));
    }

    const [services, statuses] = await Promise.all([
      Service.findAll({
        where: { userId: user.id },
        order: [
          ['sortOrder', 'ASC'],
          ['id', 'ASC'],
        ],
      }),
      Status.findAll({
        where: {
          userId: user.id,
          expiresAt: { [Op.gt]: new Date() },
        },
        order: [['created_at', 'DESC']],
      }),
    ]);

    ProfileView.create({ userId: user.id, viewedAt: new Date() }).catch(() => {});

    return res.json({
      success: true,
      profile: presentPublicProfile(user),
      services,
      statuses,
    });
  } catch (err) {
    return next(err);
  }
}

async function getPublicStatus(req, res, next) {
  try {
    const user = await findActiveVerifiedUserBySlug(req.params.slug);
    if (!user) {
      return next(new AppError('Visiting card not found.', 404, 'NOT_FOUND'));
    }

    const status = await Status.findOne({
      where: {
        id: req.params.statusId,
        userId: user.id,
        expiresAt: { [Op.gt]: new Date() },
      },
    });

    if (!status) {
      return next(new AppError('This status has expired or does not exist.', 404, 'STATUS_EXPIRED'));
    }

    return res.json({
      success: true,
      profile: presentPublicProfile(user),
      status,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getPublicProfile,
  getPublicStatus,
  findActiveVerifiedUserBySlug,
};
