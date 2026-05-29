/** @param {string} country */
export function matchCountryStage(country) {
  return { $match: { country } };
}

export function countrySalaryMetricsPipeline() {
  return [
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
  ];
}

/** @param {string} country */
export function jobTitleAveragesPipeline(country) {
  return [
    matchCountryStage(country),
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
  ];
}

/**
 * @param {{ country: string; boundaries: number[] }}
 */
export function salaryBucketPipeline({ country, boundaries }) {
  return [
    matchCountryStage(country),
    {
      $bucket: {
        groupBy: '$salary',
        boundaries,
        default: 'overflow',
        output: {
          count: { $sum: 1 },
          avgSalary: { $avg: '$salary' },
          minSalary: { $min: '$salary' },
          maxSalary: { $max: '$salary' },
        },
      },
    },
  ];
}

/**
 * @param {{ country: string; bucketCount: number }}
 */
export function salaryBucketAutoPipeline({ country, bucketCount }) {
  return [
    matchCountryStage(country),
    {
      $bucketAuto: {
        groupBy: '$salary',
        buckets: bucketCount,
        output: {
          count: { $sum: 1 },
          avgSalary: { $avg: '$salary' },
          minSalary: { $min: '$salary' },
          maxSalary: { $max: '$salary' },
        },
      },
    },
    {
      $project: {
        _id: 0,
        min: '$_id.min',
        max: '$_id.max',
        count: 1,
        avgSalary: 1,
        minSalary: 1,
        maxSalary: 1,
      },
    },
    { $sort: { min: 1 } },
  ];
}
