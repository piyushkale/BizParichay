const { Op, fn, col } = require('sequelize');
const { User, Service, Status, AdminAction, sequelize } = require('../models');
const AppError = require('../utils/AppError');
const { sanitizeUser } = require('../utils/userPresenter');
const { checkSlugAvailability } = require('../utils/slug');
const { getStorageAdapter } = require('../services/storage');

const SORTABLE_COLUMNS = {
  created_at: 'created_at',
  name: 'name',
  last_login_at: 'last_login_at',
};

async function getStats(_req, res, next) {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 29 * 24 * 60 * 60 * 1000);
    thirtyDaysAgo.setUTCHours(0, 0, 0, 0);

    const [totalUsers, activeStatuses, suspendedUsers, rawDaily] = await Promise.all([
      User.count(),
      Status.count({ where: { expiresAt: { [Op.gt]: now } } }),
      User.count({ where: { status: 'suspended' } }),
      User.findAll({
        attributes: [
          [fn('DATE', col('created_at')), 'date'],
          [fn('COUNT', col('id')), 'count'],
        ],
        where: {
          createdAt: { [Op.gte]: thirtyDaysAgo },
        },
        group: [fn('DATE', col('created_at'))],
        order: [[fn('DATE', col('created_at')), 'ASC']],
        raw: true,
      }),
    ]);

    const countsByDate = new Map(
      rawDaily.map((row) => [String(row.date).slice(0, 10), Number(row.count) || 0])
    );
    const signupsPerDay = [];
    for (let i = 0; i < 30; i += 1) {
      const d = new Date(thirtyDaysAgo.getTime() + i * 24 * 60 * 60 * 1000);
      const iso = d.toISOString().slice(0, 10);
      signupsPerDay.push({ date: iso, count: countsByDate.get(iso) || 0 });
    }

    return res.json({
      success: true,
      stats: {
        totalUsers,
        activeStatuses,
        suspendedUsers,
        signupsPerDay,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function listUsers(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page || '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || '15', 10) || 15));
    const offset = (page - 1) * limit;

    const where = {};

    const search = String(req.query.search || '').trim();
    if (search) {
      const pattern = `%${search}%`;
      where[Op.or] = [
        { name: { [Op.like]: pattern } },
        { email: { [Op.like]: pattern } },
        { slug: { [Op.like]: pattern } },
        { trade: { [Op.like]: pattern } },
        { city: { [Op.like]: pattern } },
      ];
    }

    if (req.query.status === 'active' || req.query.status === 'suspended') {
      where.status = req.query.status;
    }

    if (req.query.verified === 'true') {
      where.emailVerifiedAt = { [Op.ne]: null };
    } else if (req.query.verified === 'false') {
      where.emailVerifiedAt = null;
    }

    if (req.query.joinedAfter) {
      const dt = new Date(req.query.joinedAfter);
      if (!Number.isNaN(dt.getTime())) {
        where.createdAt = { [Op.gte]: dt };
      }
    }

    const sortColumn = SORTABLE_COLUMNS[req.query.sortBy] || 'created_at';
    const sortDir = String(req.query.sortOrder || 'desc').toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const { rows, count } = await User.findAndCountAll({
      where,
      order: [[sortColumn, sortDir]],
      limit,
      offset,
    });

    return res.json({
      success: true,
      users: rows.map(sanitizeUser),
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.max(1, Math.ceil(count / limit)),
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function getUserDetail(req, res, next) {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return next(new AppError('User not found.', 404, 'NOT_FOUND'));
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

    return res.json({
      success: true,
      user: sanitizeUser(user),
      services,
      statuses,
    });
  } catch (err) {
    return next(err);
  }
}

async function suspendUser(req, res, next) {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return next(new AppError('User not found.', 404, 'NOT_FOUND'));
    }
    if (user.id === req.user.id) {
      return next(new AppError('You cannot suspend your own account.', 400, 'SELF_ACTION_BLOCKED'));
    }

    const reason = req.validatedBody.reason || 'Suspended by administrator';
    user.status = 'suspended';
    user.suspendedReason = reason;
    user.suspendedAt = new Date();
    await user.save();

    await AdminAction.create({
      adminId: req.user.id,
      action: 'suspend_user',
      targetUserId: user.id,
      note: reason,
    });

    return res.json({
      success: true,
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
}

async function unsuspendUser(req, res, next) {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return next(new AppError('User not found.', 404, 'NOT_FOUND'));
    }

    user.status = 'active';
    user.suspendedReason = null;
    user.suspendedAt = null;
    await user.save();

    await AdminAction.create({
      adminId: req.user.id,
      action: 'unsuspend_user',
      targetUserId: user.id,
      note: req.validatedBody?.note || 'Account restored',
    });

    return res.json({
      success: true,
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteUser(req, res, next) {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return next(new AppError('User not found.', 404, 'NOT_FOUND'));
    }
    if (user.id === req.user.id) {
      return next(new AppError('You cannot delete your own account.', 400, 'SELF_ACTION_BLOCKED'));
    }

    const statuses = await Status.findAll({ where: { userId: user.id } });
    const storage = getStorageAdapter();

    const assetDeletions = [];
    if (user.profilePhotoPublicId) {
      assetDeletions.push(storage.deleteAsset(user.profilePhotoPublicId));
    }
    for (const st of statuses) {
      if (st.imagePublicId) assetDeletions.push(storage.deleteAsset(st.imagePublicId));
      if (st.brandedImagePublicId) assetDeletions.push(storage.deleteAsset(st.brandedImagePublicId));
    }
    await Promise.all(assetDeletions);

    const snapshotNote = `Deleted user ${user.email} (/${user.slug})`;
    await sequelize.transaction(async (transaction) => {
      await user.destroy({ transaction });
      await AdminAction.create(
        {
          adminId: req.user.id,
          action: 'delete_user',
          targetUserId: null,
          note: snapshotNote,
        },
        { transaction }
      );
    });

    return res.json({
      success: true,
      message: 'User deleted.',
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteStatusByAdmin(req, res, next) {
  try {
    const status = await Status.findByPk(req.params.id);
    if (!status) {
      return next(new AppError('Status not found.', 404, 'NOT_FOUND'));
    }

    const storage = getStorageAdapter();
    await Promise.all([
      storage.deleteAsset(status.imagePublicId),
      storage.deleteAsset(status.brandedImagePublicId),
    ]);

    const targetUserId = status.userId;
    const statusId = status.id;
    await status.destroy();

    await AdminAction.create({
      adminId: req.user.id,
      action: 'remove_status',
      targetUserId,
      note: req.body?.note || `Removed status #${statusId}`,
    });

    return res.json({
      success: true,
      message: 'Status removed.',
    });
  } catch (err) {
    return next(err);
  }
}

async function resetUserSlug(req, res, next) {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return next(new AppError('User not found.', 404, 'NOT_FOUND'));
    }

    const { slug, note } = req.validatedBody;
    const check = await checkSlugAvailability(slug, user.id);
    if (!check.available) {
      return next(new AppError(check.reason, 409, 'SLUG_UNAVAILABLE'));
    }

    const oldSlug = user.slug;
    user.slug = check.slug;
    await user.save({ fields: ['slug'] });

    await AdminAction.create({
      adminId: req.user.id,
      action: 'reset_slug',
      targetUserId: user.id,
      note: note || `Reset slug from /${oldSlug} to /${check.slug}`,
    });

    return res.json({
      success: true,
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
}

async function listActions(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page || '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || '20', 10) || 20));
    const offset = (page - 1) * limit;

    const { rows, count } = await AdminAction.findAndCountAll({
      include: [
        { model: User, as: 'admin', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'targetUser', attributes: ['id', 'name', 'slug', 'email'] },
      ],
      order: [['created_at', 'DESC']],
      limit,
      offset,
    });

    return res.json({
      success: true,
      actions: rows,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.max(1, Math.ceil(count / limit)),
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getStats,
  listUsers,
  getUserDetail,
  suspendUser,
  unsuspendUser,
  deleteUser,
  deleteStatusByAdmin,
  resetUserSlug,
  listActions,
};
