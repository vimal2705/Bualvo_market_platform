/**
 * Base Repository — provides generic CRUD operations for all Mongoose models.
 */
class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  async findById(id, projection = null, options = {}) {
    return this.model.findById(id, projection, options);
  }

  async findOne(filter, projection = null, options = {}) {
    return this.model.findOne(filter, projection, options);
  }

  async find(filter = {}, projection = null, options = {}) {
    return this.model.find(filter, projection, options);
  }

  async findWithPagination(filter = {}, options = {}) {
    const {
      page = 1,
      limit = 20,
      sort = { createdAt: -1 },
      populate = null,
      projection = null,
    } = options;

    const skip = (page - 1) * limit;

    let query = this.model.find(filter, projection).sort(sort).skip(skip).limit(limit);

    if (populate) {
      if (Array.isArray(populate)) {
        populate.forEach((p) => { query = query.populate(p); });
      } else {
        query = query.populate(populate);
      }
    }

    const [data, total] = await Promise.all([query.exec(), this.model.countDocuments(filter)]);

    return {
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    };
  }

  async create(data) {
    return this.model.create(data);
  }

  async createMany(dataArray) {
    return this.model.insertMany(dataArray, { ordered: false });
  }

  async updateById(id, update, options = { new: true, runValidators: true }) {
    return this.model.findByIdAndUpdate(id, update, options);
  }

  async updateOne(filter, update, options = { new: true, runValidators: true }) {
    return this.model.findOneAndUpdate(filter, update, options);
  }

  async updateMany(filter, update) {
    return this.model.updateMany(filter, update);
  }

  async deleteById(id) {
    return this.model.findByIdAndDelete(id);
  }

  async deleteOne(filter) {
    return this.model.findOneAndDelete(filter);
  }

  async deleteMany(filter) {
    return this.model.deleteMany(filter);
  }

  async count(filter = {}) {
    return this.model.countDocuments(filter);
  }

  async exists(filter) {
    return this.model.exists(filter);
  }

  async aggregate(pipeline) {
    return this.model.aggregate(pipeline);
  }

  async distinct(field, filter = {}) {
    return this.model.distinct(field, filter);
  }
}

module.exports = BaseRepository;
