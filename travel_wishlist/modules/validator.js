const SEASONS = ['spring', 'summer', 'autumn', 'winter'];

/**
 * Validates the body of POST /api/destinations.
 * Returns { error } with a clear message, or { value } with a clean object.
 */
export function validateDestination(body) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Request body must be a JSON object' };
  }

  const { city, country, bestSeason, budgetKzt, visited, tags } = body;

  if (typeof city !== 'string' || city.trim() === '') {
    return { error: 'Field "city" is required and must be a non-empty string' };
  }
  if (typeof country !== 'string' || country.trim() === '') {
    return { error: 'Field "country" is required and must be a non-empty string' };
  }
  if (typeof bestSeason !== 'string' || !SEASONS.includes(bestSeason.toLowerCase())) {
    return { error: `Field "bestSeason" is required and must be one of: ${SEASONS.join(', ')}` };
  }
  if (typeof budgetKzt !== 'number' || !Number.isFinite(budgetKzt)) {
    return { error: 'Field "budgetKzt" is required and must be a number' };
  }
  if (budgetKzt < 0) {
    return { error: 'Field "budgetKzt" cannot be negative' };
  }
  if (typeof visited !== 'boolean') {
    return { error: 'Field "visited" is required and must be a boolean (true or false)' };
  }
  if (tags !== undefined) {
    if (!Array.isArray(tags) || !tags.every((t) => typeof t === 'string')) {
      return { error: 'Field "tags" must be an array of strings' };
    }
  }

  return {
    value: {
      city: city.trim(),
      country: country.trim(),
      bestSeason: bestSeason.toLowerCase(),
      budgetKzt,
      visited,
      tags: (tags ?? []).map((t) => t.trim()).filter(Boolean),
    },
  };
}