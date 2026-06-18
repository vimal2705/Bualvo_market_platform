const BaseRepository = require('./base.repository');
const Portfolio = require('../models/Portfolio');

class PortfolioRepository extends BaseRepository {
  constructor() {
    super(Portfolio);
  }

  async findByTechnicianId(technicianId, type = null) {
    const filter = { technicianId, isActive: true };
    if (type) filter.type = type;
    return this.model.find(filter).sort({ order: 1, createdAt: -1 });
  }

  async countByTechnician(technicianId) {
    return this.model.aggregate([
      { $match: { technicianId, isActive: true } },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          totalSize: { $sum: '$size' },
        },
      },
    ]);
  }

  async reorder(technicianId, orderedIds) {
    const ops = orderedIds.map((id, index) => ({
      updateOne: {
        filter: { _id: id, technicianId },
        update: { $set: { order: index } },
      },
    }));
    return this.model.bulkWrite(ops);
  }

  async softDelete(itemId, technicianId) {
    return this.updateOne({ _id: itemId, technicianId }, { isActive: false });
  }
}

module.exports = new PortfolioRepository();
