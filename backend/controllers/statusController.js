const { Op } = require('sequelize');
const { Status, User } = require('../models');
const { getPlanLimits } = require('../config/plans');
const AppError = require('../utils/AppError');
const {
  processStatusImage,
  generateBrandedStatusImage,
} = require('../services/image/imageService');
const { getStorageAdapter } = require('../services/storage');

async function listMyStatuses(req, res, next) {
  try {
    const limits = getPlanLimits(req.user.plan);
    const statuses = await Status.findAll({
      where: {
        userId: req.user.id,
        expiresAt: { [Op.gt]: new Date() },
      },
      order: [['created_at', 'DESC']],
    });

    return res.json({
      success: true,
      statuses,
      limits: {
        maxActiveStatuses: limits.maxActiveStatuses,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function createStatus(req, res, next) {
  try {
    if (!req.file) {
      return next(new AppError('Please select a status image to upload.', 400, 'MISSING_IMAGE'));
    }

    const caption = req.body.caption ? String(req.body.caption).trim() : null;
    if (caption && caption.length > 150) {
      return next(
        new AppError('Caption cannot exceed 150 characters.', 400, 'CAPTION_TOO_LONG')
      );
    }

    const limits = getPlanLimits(req.user.plan);
    const activeCount = await Status.count({
      where: {
        userId: req.user.id,
        expiresAt: { [Op.gt]: new Date() },
      },
    });

    if (activeCount >= limits.maxActiveStatuses) {
      return next(
        new AppError(
          `You can have at most ${limits.maxActiveStatuses} active statuses at a time.`,
          400,
          'STATUS_LIMIT_REACHED'
        )
      );
    }

    const processedBuffer = await processStatusImage(req.file.buffer);
    const storage = getStorageAdapter();
    const uploaded = await storage.uploadBuffer(processedBuffer, { folder: 'statuses' });

    const ttlMs = limits.statusTtlHours * 60 * 60 * 1000;
    const expiresAt = new Date(Date.now() + ttlMs);

    const status = await Status.create({
      userId: req.user.id,
      imageUrl: uploaded.url,
      imagePublicId: uploaded.publicId,
      caption: caption || null,
      expiresAt,
    });

    return res.status(201).json({
      success: true,
      status,
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteStatus(req, res, next) {
  try {
    const status = await Status.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!status) {
      return next(new AppError('Status not found.', 404, 'NOT_FOUND'));
    }

    const storage = getStorageAdapter();
    await Promise.all([
      storage.deleteAsset(status.imagePublicId),
      storage.deleteAsset(status.brandedImagePublicId),
    ]);

    await status.destroy();

    return res.json({
      success: true,
      message: 'Status deleted.',
    });
  } catch (err) {
    return next(err);
  }
}

async function generateBrandedImage(req, res, next) {
  try {
    const status = await Status.findOne({
      where: {
        id: req.params.id,
        expiresAt: { [Op.gt]: new Date() },
      },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'trade', 'slug', 'status', 'emailVerifiedAt'],
        },
      ],
    });

    if (
      !status ||
      !status.user ||
      status.user.status !== 'active' ||
      !status.user.emailVerifiedAt
    ) {
      return next(new AppError('Active status not found.', 404, 'NOT_FOUND'));
    }

    if (status.brandedImageUrl) {
      return res.json({
        success: true,
        brandedImageUrl: status.brandedImageUrl,
        cached: true,
      });
    }

    const brandedBuffer = await generateBrandedStatusImage(status.imageUrl, {
      name: status.user.name,
      trade: status.user.trade,
      slug: status.user.slug,
    });

    const storage = getStorageAdapter();
    const uploaded = await storage.uploadBuffer(brandedBuffer, { folder: 'branded' });

    status.brandedImageUrl = uploaded.url;
    status.brandedImagePublicId = uploaded.publicId;
    await status.save({ fields: ['brandedImageUrl', 'brandedImagePublicId'] });

    return res.json({
      success: true,
      brandedImageUrl: status.brandedImageUrl,
      cached: false,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listMyStatuses,
  createStatus,
  deleteStatus,
  generateBrandedImage,
};
