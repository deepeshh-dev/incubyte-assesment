import { Employee } from '../models/Employee.js';
import {
  countrySalaryMetricsPipeline,
  jobTitleAveragesPipeline,
  salaryBucketAutoPipeline,
  salaryBucketPipeline,
} from './aggregationPipelines.js';

/** @param {number} value */
function roundCurrency(value) {
  return Math.round(value * 100) / 100;
}

/** @param {import('mongoose').Model} model @param {object[]} pipeline */
async function runAggregate(model, pipeline) {
  return model.aggregate(pipeline).allowDiskUse(true).exec();
}

/**
 * @param {Array<{ _id: number; count: number; avgSalary: number; minSalary: number; maxSalary: number }>} buckets
 * @param {number[]} boundaries
 */
function mapFixedBuckets(buckets, boundaries) {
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
        avgSalary: roundCurrency(bucket.avgSalary),
        minSalary: bucket.minSalary,
        maxSalary: bucket.maxSalary,
      };
    })
    .sort((a, b) => a.min - b.min);
}

/** @param {Array<Record<string, number>>} rows */
function roundAvgRows(rows) {
  return rows.map((row) => ({
    ...row,
    avgSalary: roundCurrency(row.avgSalary),
  }));
}

/**
 * @param {import('mongoose').Model} model
 */
export function createInsightsRepository({ model = Employee } = {}) {
  return {
    async getCountrySalaryMetrics() {
      return runAggregate(model, countrySalaryMetricsPipeline()).then(roundAvgRows);
    },

    /** @param {string} country */
    async getAverageSalaryByJobTitle(country) {
      return runAggregate(model, jobTitleAveragesPipeline(country)).then(roundAvgRows);
    },

    /**
     * @param {{ country: string; boundaries: number[] }} params
     */
    async getSalaryDistribution({ country, boundaries }) {
      if (!Array.isArray(boundaries) || boundaries.length < 2) {
        throw new Error('boundaries must contain at least two numeric edges');
      }

      const buckets = await runAggregate(
        model,
        salaryBucketPipeline({ country, boundaries }),
      );

      return mapFixedBuckets(buckets, boundaries);
    },

    /**
     * @param {{ country: string; bucketCount: number }} params
     */
    async getAutoSalaryDistribution({ country, bucketCount }) {
      const rows = await runAggregate(
        model,
        salaryBucketAutoPipeline({ country, bucketCount }),
      );

      return rows.map((row) => ({
        ...row,
        avgSalary: roundCurrency(row.avgSalary),
      }));
    },
  };
}

export const insightsRepository = createInsightsRepository();
