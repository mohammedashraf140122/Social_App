const BaseRepository = require('../../../shared/base/BaseRepository');
const File = require('../models/File.model');

class FileRepository extends BaseRepository {
  constructor() {
    super(File);
  }

  findByUser(userId) {
    return this.model.find({ user: userId }).sort({ createdAt: -1 });
  }

  findProfileByUser(userId) {
    return this.model.findOne({ user: userId, type: 'profile' });
  }

  findByUserAndId(userId, fileId) {
    return this.model.findOne({ _id: fileId, user: userId });
  }
}

module.exports = new FileRepository();
