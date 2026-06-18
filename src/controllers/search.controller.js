const searchService = require('../services/search.service');
const { sendSuccess, sendPaginated } = require('../utils/response.util');

const search = async (req, res, next) => {
  try {
    const result = await searchService.searchTechnicians(req.query);
    return sendPaginated(res, 'Search results', result.data, result.pagination);
  } catch (error) {
    next(error);
  }
};

const getTopTechnicians = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const technicians = await searchService.getTopTechnicians(limit);
    return sendSuccess(res, 'Top technicians fetched', technicians);
  } catch (error) {
    next(error);
  }
};

module.exports = { search, getTopTechnicians };
