class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  findById(id, options = {}) {
    const query = this.model.findById(id);
    if (options.populate) query.populate(options.populate);
    if (options.select) query.select(options.select);
    return query.exec();
  }

  findOne(filter, options = {}) {
    const query = this.model.findOne(filter);
    if (options.populate) query.populate(options.populate);
    return query.exec();
  }

  find(filter = {}, options = {}) {
    const query = this.model.find(filter);
    if (options.populate) query.populate(options.populate);
    if (options.sort) query.sort(options.sort);
    if (options.limit) query.limit(options.limit);
    return query.exec();
  }

  create(data) {
    return this.model.create(data);
  }

  updateById(id, data) {
    return this.model.findByIdAndUpdate(id, data, { new: true });
  }

  deleteById(id) {
    return this.model.findByIdAndDelete(id);
  }

  deleteMany(filter) {
    return this.model.deleteMany(filter);
  }

  updateMany(filter, data) {
    return this.model.updateMany(filter, data);
  }
}

module.exports = BaseRepository;
