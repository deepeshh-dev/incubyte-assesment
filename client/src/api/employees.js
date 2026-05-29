import { buildEmployeeQuery } from './employeeQuery.js';

const API_BASE = import.meta.env?.VITE_API_BASE_URL ?? '';

export { buildEmployeeQuery };

/** @param {Record<string, string | number | undefined>} params */
export async function fetchEmployees(params = {}) {
  const qs = buildEmployeeQuery(params);
  const response = await fetch(`${API_BASE}/api/employees${qs ? `?${qs}` : ''}`);

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || 'Failed to load employees');
  }

  return response.json();
}
