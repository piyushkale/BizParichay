const { v2: cloudinary } = require('cloudinary');
const env = require('../../config/env');
const StorageAdapter = require('./storageAdapter');
const AppError = require('../../utils/AppError');

class CloudinaryStorageAdapter extends StorageAdapter {
  constructor() {
    super();
    this.configured = Boolean(
      env.storage.cloudinaryCloudName &&
        env.storage.cloudinaryApiKey &&
        env.storage.cloudinaryApiSecret
    );

    if (this.configured) {
      cloudinary.config({
        cloud_name: env.storage.cloudinaryCloudName,
        api_key: env.storage.cloudinaryApiKey,
        api_secret: env.storage.cloudinaryApiSecret,
        secure: true,
      });
    }
  }

  ensureConfigured() {
    if (!this.configured) {
      throw new AppError(
        'Image upload requires Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) in backend/.env.',
        503,
        'CLOUDINARY_NOT_CONFIGURED'
      );
    }
  }

  async uploadBuffer(buffer, options = {}) {
    this.ensureConfigured();

    const baseFolder = env.storage.cloudinaryFolder || 'bizparichay';
    const subFolder = options.folder ? `${baseFolder}/${options.folder}` : baseFolder;

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: subFolder,
          resource_type: 'image',
          format: options.format || 'jpg',
        },
        (error, result) => {
          if (error) {
            if (env.nodeEnv !== 'test') {
              console.error('[Cloudinary Upload Error]', {
                httpCode: error.http_code,
                message: error.message,
              });
            }
            const reason = error.message ? ` (${error.message})` : '';
            return reject(
              new AppError(
                `Failed to upload image to cloud storage${reason}.`,
                502,
                'STORAGE_UPLOAD_ERROR'
              )
            );
          }
          return resolve({
            url: result.secure_url,
            publicId: result.public_id,
          });
        }
      );

      uploadStream.end(buffer);
    });
  }

  async deleteAsset(publicId) {
    if (!publicId || !this.configured) return;
    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
    } catch (err) {
      if (env.nodeEnv !== 'test') {
        console.warn(`[Storage] Failed to delete asset ${publicId}:`, err.message);
      }
    }
  }
}

module.exports = CloudinaryStorageAdapter;
