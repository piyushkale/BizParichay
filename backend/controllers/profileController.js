const { z } = require('zod');
const { Service, sequelize } = require('../models');
const { getPlanLimits } = require('../config/plans');
const AppError = require('../utils/AppError');
const { sanitizeUser } = require('../utils/userPresenter');
const { processProfilePhoto } = require('../services/image/imageService');
const { getStorageAdapter } = require('../services/storage');

const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  trade: z.string().trim().min(2).max(120),
  tagline: z.string().trim().max(160).optional().nullable(),
  about: z.string().trim().max(2000).optional().nullable(),
  mobile: z.string().trim().min(7).max(20),
  whatsapp: z.string().trim().max(20).optional().nullable(),
  publicEmail: z
    .union([z.string().trim().email('Invalid public email.'), z.literal(''), z.null()])
    .optional(),
  city: z.string().trim().min(2).max(120),
  address: z.string().trim().max(500).optional().nullable(),
  workingHours: z.any().optional().nullable(),
});

async function getProfile(req, res) {
  return res.json({
    success: true,
    profile: sanitizeUser(req.user),
  });
}

async function updateProfile(req, res, next) {
  try {
    const rawBody = { ...req.body };
    if (typeof rawBody.workingHours === 'string') {
      try {
        rawBody.workingHours = JSON.parse(rawBody.workingHours);
      } catch {
        return next(new AppError('Invalid working hours JSON.', 400, 'INVALID_WORKING_HOURS'));
      }
    }

    const parsed = profileUpdateSchema.safeParse(rawBody);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return next(new AppError(issue?.message || 'Invalid profile data.', 400, 'VALIDATION_ERROR'));
    }

    const data = parsed.data;
    const user = req.user;

    if (req.file) {
      const processedBuffer = await processProfilePhoto(req.file.buffer);
      const storage = getStorageAdapter();
      const uploaded = await storage.uploadBuffer(processedBuffer, { folder: 'profiles' });

      if (user.profilePhotoPublicId) {
        await storage.deleteAsset(user.profilePhotoPublicId);
      }
      user.profilePhotoUrl = uploaded.url;
      user.profilePhotoPublicId = uploaded.publicId;
    }

    user.name = data.name;
    user.trade = data.trade;
    user.tagline = data.tagline || null;
    user.about = data.about || null;
    user.mobile = data.mobile;
    user.whatsapp = data.whatsapp || null;
    user.publicEmail = data.publicEmail ? data.publicEmail.toLowerCase() : null;
    user.city = data.city;
    user.address = data.address || null;
    if (data.workingHours !== undefined) {
      user.workingHours = data.workingHours;
    }

    await user.save();

    return res.json({
      success: true,
      profile: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
}

async function listServices(req, res, next) {
  try {
    const services = await Service.findAll({
      where: { userId: req.user.id },
      order: [
        ['sortOrder', 'ASC'],
        ['id', 'ASC'],
      ],
    });
    return res.json({
      success: true,
      services,
    });
  } catch (err) {
    return next(err);
  }
}

async function createService(req, res, next) {
  try {
    const { title, description, price } = req.validatedBody;
    const limits = getPlanLimits(req.user.plan);
    const existingCount = await Service.count({ where: { userId: req.user.id } });
    if (existingCount >= limits.maxServices) {
      return next(
        new AppError(
          `Maximum of ${limits.maxServices} services reached.`,
          400,
          'SERVICE_LIMIT_REACHED'
        )
      );
    }

    const maxSort = await Service.max('sortOrder', { where: { userId: req.user.id } });
    const nextSort = Number.isFinite(maxSort) ? maxSort + 1 : 0;

    const service = await Service.create({
      userId: req.user.id,
      title,
      description: description || null,
      price: price || null,
      sortOrder: nextSort,
    });

    return res.status(201).json({
      success: true,
      service,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateService(req, res, next) {
  try {
    const service = await Service.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!service) {
      return next(new AppError('Service not found.', 404, 'NOT_FOUND'));
    }

    const { title, description, price } = req.validatedBody;
    service.title = title;
    service.description = description || null;
    service.price = price || null;
    await service.save();

    return res.json({
      success: true,
      service,
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteService(req, res, next) {
  try {
    const deleted = await Service.destroy({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!deleted) {
      return next(new AppError('Service not found.', 404, 'NOT_FOUND'));
    }
    return res.json({
      success: true,
      message: 'Service deleted.',
    });
  } catch (err) {
    return next(err);
  }
}

async function reorderServices(req, res, next) {
  try {
    const { serviceIds } = req.validatedBody;

    await sequelize.transaction(async (transaction) => {
      for (let i = 0; i < serviceIds.length; i += 1) {
        await Service.update(
          { sortOrder: i },
          {
            where: { id: serviceIds[i], userId: req.user.id },
            transaction,
          }
        );
      }
    });

    const services = await Service.findAll({
      where: { userId: req.user.id },
      order: [
        ['sortOrder', 'ASC'],
        ['id', 'ASC'],
      ],
    });

    return res.json({
      success: true,
      services,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  listServices,
  createService,
  updateService,
  deleteService,
  reorderServices,
};
