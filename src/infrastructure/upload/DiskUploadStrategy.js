const fs = require('fs');
const path = require('path');
const UploadStrategy = require('./UploadStrategy');
const env = require('../../config/env');

class DiskUploadStrategy extends UploadStrategy {
  constructor() {
    super();
    this.uploadDir = path.resolve(process.cwd(), env.uploadDir);
    if (!fs.existsSync(this.uploadDir)) fs.mkdirSync(this.uploadDir, { recursive: true });
  }

  async upload(file, options = {}) {
    const subfolder = options.subfolder || 'general';
    const targetDir = path.join(this.uploadDir, subfolder);
    if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });
    const filename = `${Date.now()}-${file.originalname}`;
    const filePath = path.join(targetDir, filename);
    if (file.buffer) fs.writeFileSync(filePath, file.buffer);
    else if (file.path) fs.renameSync(file.path, filePath);
    return {
      filename,
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      path: `/uploads/${subfolder}/${filename}`,
      storage: 'local',
    };
  }

  async delete(filePath) {
    const fullPath = path.join(process.cwd(), filePath.replace(/^\//, ''));
    if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
  }
}

module.exports = DiskUploadStrategy;
