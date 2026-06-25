const cloudinary = require('../cloudinary/cloudinary.config');
const UploadStrategy = require('./UploadStrategy');

class CloudinaryUploadStrategy extends UploadStrategy {
  async upload(file, options = {}) {
    const folder = options.subfolder || 'general';
    return new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { folder: `social-app/${folder}`, resource_type: 'auto' },
        (error, result) => {
          if (error) return reject(error);
          resolve({
            filename: result.public_id,
            originalName: file.originalname,
            mimetype: file.mimetype,
            size: file.size,
            path: result.secure_url,
            storage: 'cloudinary',
          });
        }
      ).end(file.buffer);
    });
  }

  async delete(filePath) {
    const publicId = filePath.split('/').slice(-2).join('/').replace(/\.[^.]+$/, '');
    await cloudinary.uploader.destroy(publicId);
  }
}

module.exports = CloudinaryUploadStrategy;
