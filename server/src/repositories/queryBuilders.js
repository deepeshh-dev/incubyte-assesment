/**
 * Escapes user input for safe use inside RegExp constructors.
 * @param {string} value
 */
export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Builds a MongoDB filter for roster listing with optional wildcard search.
 * @param {{
 *   search?: string;
 *   country?: string;
 *   department?: string;
 *   jobTitle?: string;
 * }} params
 */
export function buildEmployeeListFilter({ search, country, department, jobTitle } = {}) {
  const filter = {};

  if (country) filter.country = country;
  if (department) filter.department = department;
  if (jobTitle) filter.jobTitle = jobTitle;

  if (search?.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [
      { fullName: pattern },
      { jobTitle: pattern },
      { country: pattern },
      { department: pattern },
    ];
  }

  return filter;
}
