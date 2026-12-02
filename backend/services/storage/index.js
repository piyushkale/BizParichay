const env = require('../../config/env');
const CloudinaryStorageAdapter = require('./cloudinaryStorage');

let adapterInstance = null;

function getStorageAdapter() {
  if (adapterInstance) return adapterInstance;

  if (env.storage.provider === 'cloudinary') {
    adapterInstance = new CloudinaryStorageAdapter();
    return adapterInstance;
  }

  throw new Error(`Unsupported STORAGE_PROVIDER: ${env.storage.provider}`);
}

module.exports = {
  getStorageAdapter,
};
