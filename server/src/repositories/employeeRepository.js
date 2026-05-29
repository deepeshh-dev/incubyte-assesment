import { Employee } from '../models/Employee.js';
import { buildEmployeeListFilter } from './queryBuilders.js';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

/**
 * @param {import('mongoose').Model} model
 */
export function createEmployeeRepository({ model = Employee } = {}) {
  return {
    /**
     * @param {{
     *   search?: string;
     *   country?: string;
     *   department?: string;
     *   jobTitle?: string;
     *   page?: number;
     *   limit?: number;
     *   sortBy?: string;
     *   sortOrder?: 'asc' | 'desc';
     * }} params
     */
    async findMany({
      search,
      country,
      department,
      jobTitle,
      page = 1,
      limit = DEFAULT_LIMIT,
      sortBy = 'fullName',
      sortOrder = 'asc',
    } = {}) {
      const filter = buildEmployeeListFilter({ search, country, department, jobTitle });
      const safeLimit = Math.min(Math.max(Number(limit) || DEFAULT_LIMIT, 1), MAX_LIMIT);
      const safePage = Math.max(Number(page) || 1, 1);
      const skip = (safePage - 1) * safeLimit;
      const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

      const query = model.find(filter).sort(sort).skip(skip).limit(safeLimit);

      if (sortBy === 'fullName') {
        query.collation({ locale: 'en', strength: 2 });
      }

      const [items, total] = await Promise.all([query.lean(), model.countDocuments(filter)]);

      return {
        items,
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: total === 0 ? 0 : Math.ceil(total / safeLimit),
      };
    },

    /** @param {string} id */
    findById(id) {
      return model.findById(id).lean();
    },

    /** @param {Record<string, unknown>} data */
    async create(data) {
      const document = await model.create(data);
      return document.toObject();
    },

    /**
     * @param {string} id
     * @param {Record<string, unknown>} data
     */
    async updateById(id, data) {
      return model.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
    },

    /** @param {string} id */
    async deleteById(id) {
      return model.findByIdAndDelete(id).lean();
    },
  };
}

export const employeeRepository = createEmployeeRepository();
