/**
 * Base storage adapter interface so cloud storage providers (Cloudinary, S3, etc.)
 * can be swapped without changing controller or business logic.
 */
class StorageAdapter {
  async uploadBuffer(_buffer, _options = {}) {
    throw new Error('StorageAdapter.uploadBuffer() must be implemented');
  }

  async deleteAsset(_publicId) {
    throw new Error('StorageAdapter.deleteAsset() must be implemented');
  }
}

module.exports = StorageAdapter;
