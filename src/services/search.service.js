const technicianRepository = require('../repositories/technician.repository');
const { buildSortObject } = require('../utils/pagination.util');

const SORT_FIELDS = ['trustScore', 'averageRating', 'experienceYears', 'createdAt'];

const searchTechnicians = async (filters) => {
  const {
    lat,
    lng,
    distance = 20,
    category,
    city,
    minRating,
    minTrustScore,
    isAvailable,
    page = 1,
    limit = 20,
    sort = '-trustScore',
  } = filters;

  const sortObject = buildSortObject(sort, SORT_FIELDS, { trustScore: -1 });

  const searchFilters = {
    lat: lat ? parseFloat(lat) : null,
    lng: lng ? parseFloat(lng) : null,
    maxDistance: distance * 1000,
    serviceCategory: category || null,
    city: city || null,
    minRating: minRating ? parseFloat(minRating) : null,
    minTrustScore: minTrustScore ? parseFloat(minTrustScore) : null,
    isAvailable: typeof isAvailable === 'boolean' ? isAvailable : undefined,
    page: parseInt(page),
    limit: parseInt(limit),
    sort: sortObject,
  };

  const results = await technicianRepository.searchNearby(searchFilters);

  if (Array.isArray(results) && !results.pagination) {
    return {
      data: results,
      pagination: {
        total: results.length,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(results.length / limit),
        hasNext: false,
        hasPrev: page > 1,
      },
    };
  }

  return results;
};

const getTopTechnicians = async (limit = 10) => {
  const { data } = await technicianRepository.findWithPagination(
    { verificationStatus: 'approved' },
    { page: 1, limit, sort: { trustScore: -1 } }
  );
  return data;
};

module.exports = { searchTechnicians, getTopTechnicians };
