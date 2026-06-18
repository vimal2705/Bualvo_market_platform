const DEFAULT_LIMIT = parseInt(process.env.DEFAULT_PAGE_LIMIT || '20');
const MAX_LIMIT = parseInt(process.env.MAX_PAGE_LIMIT || '100');

const getPaginationParams = (query) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const requestedLimit = parseInt(query.limit) || DEFAULT_LIMIT;
  const limit = Math.min(Math.max(1, requestedLimit), MAX_LIMIT);
  return { page, limit };
};

const buildSortObject = (sortQuery, allowedFields, defaultSort = { createdAt: -1 }) => {
  if (!sortQuery) return defaultSort;

  const sort = {};
  const fields = sortQuery.split(',');

  for (const field of fields) {
    const trimmed = field.trim();
    const direction = trimmed.startsWith('-') ? -1 : 1;
    const fieldName = trimmed.replace(/^-/, '');

    if (allowedFields.includes(fieldName)) {
      sort[fieldName] = direction;
    }
  }

  return Object.keys(sort).length ? sort : defaultSort;
};

const buildPaginationMeta = (total, page, limit) => {
  const totalPages = Math.ceil(total / limit);
  return {
    total,
    page,
    limit,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
};

module.exports = { getPaginationParams, buildSortObject, buildPaginationMeta };
