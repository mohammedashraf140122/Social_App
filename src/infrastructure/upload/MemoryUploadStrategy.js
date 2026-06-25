const UploadStrategy = require('./UploadStrategy');

class MemoryUploadStrategy extends UploadStrategy {
  constructor() {
    super();
    this.files = new Map();
  }

  async upload(file) {
    const id = `${Date.now()}-${file.originalname}`;
    this.files.set(id, { buffer: file.buffer, mimetype: file.mimetype, originalName: file.originalname, size: file.size });
    return { filename: id, originalName: file.originalname, mimetype: file.mimetype, size: file.size, path: `/memory/${id}`, storage: 'memory' };
  }

  async delete(filePath) {
    this.files.delete(filePath.replace('/memory/', ''));
  }
}

module.exports = MemoryUploadStrategy;
