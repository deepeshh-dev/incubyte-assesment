import { Employee } from '../models/Employee.js';

/** @param {number} value */
function roundCurrency(value) {
  return Math.round(value * 100) / 100;
}

/**
 * @param {import('mongoose').Model} model
 */
export function createInsightsRepository({ model = Employee } = {}) {
  return {
    /** @returns {Promise<Array<{ country: string; minSalary: number; maxSalary: number; avgSalary: number; count: number }>>} */
    async getCountrySalaryMetrics() {
      const rows = await model.aggregate([
        {
          $group: {
            _id: '$country',
            minSalary: { $min: '$salary' },
            maxSalary: { $max: '$salary' },
            avgSalary: { $avg: '$salary' },
            count: { $sum: 1 },
          },
        },
        {
          $project: {
            _id: 0,
            country: '$_id',
            minSalary: 1,
            maxSalary: 1,
            avgSalary: 1,
            count: 1,
          },
        },
        { $sort: { country: 1 } },
      ]);

      return rows.map((row) => ({
        ...row,
        avgSalary: roundCurrency(row.avgSalary),
      }));
    },

    /**
     * @param {string} country
     * @returns {Promise<Array<{ jobTitle: string; avgSalary: number; count: number }>>}
     */
    async getAverageSalaryByJobTitle(country) {
      const rows = await model.aggregate([
        { $match: { country } },
        {
          $group: {
            _id: '$jobTitle',
            avgSalary: { $avg: '$salary' },
            count: { $sum: 1 },
          },
        },
        {
          $project: {
            _id: 0,
            jobTitle: '$_id',
            avgSalary: 1,
            count: 1,
          },
        },
        { $sort: { jobTitle: 1 } },
      ]);

      return rows.map((row) => ({
        ...row,
        avgSalary: roundCurrency(row.avgSalary),
      }));
    },

    /**
     * @param {{ country: string; boundaries: number[] }} params
     * @returns {Promise<Array<{ min: number; max: number; count: number }>>}
     */
    async getSalaryDistribution({ country, boundaries }) {
      if (!Array.isArray(boundaries) || boundaries.length < 2) {
        throw new Error('boundaries must contain at least two numeric edges');
      }

      const buckets = await model.aggregate([
        { $match: { country } },
        {
          $bucket: {
            groupBy: '$salary',
            boundaries,
            default: 'overflow',
            output: { count: { $sum: 1 } },
          },
        },
      ]);

      return buckets
        .filter((bucket) => bucket._id !== 'overflow')
        .map((bucket) => {
          const min = bucket._id;
          const boundaryIndex = boundaries.indexOf(min);
          const max =
            boundaryIndex >= 0 && boundaryIndex < boundaries.length - 1
              ? boundaries[boundaryIndex + 1] - 1
              : boundaries[boundaries.length - 1];

          return {
            min,
            max,
            count: bucket.count,
          };
        })
        .sort((a, b) => a.min - b.min);
    },
  };
}

export const insightsRepository = createInsightsRepository();
