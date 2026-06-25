class UploadStrategy {
  async upload(_file, _options = {}) {
    throw new Error('upload() must be implemented');
  }
  async delete(_filePath) {
    throw new Error('delete() must be implemented');
  }
}

module.exports = UploadStrategy;
