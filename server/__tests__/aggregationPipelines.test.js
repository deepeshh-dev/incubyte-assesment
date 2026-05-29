import {
  countrySalaryMetricsPipeline,
  salaryBucketAutoPipeline,
  salaryBucketPipeline,
} from '../src/repositories/aggregationPipelines.js';

describe('aggregationPipelines', () => {
  it('builds country metrics pipeline with $group', () => {
    const pipeline = countrySalaryMetricsPipeline();
    expect(pipeline[0].$group).toMatchObject({
      _id: '$country',
      minSalary: { $min: '$salary' },
      maxSalary: { $max: '$salary' },
      avgSalary: { $avg: '$salary' },
    });
  });

  it('builds $bucket pipeline with statistical output', () => {
    const pipeline = salaryBucketPipeline({ country: 'US', boundaries: [0, 50_000, 100_000] });
    expect(pipeline[0].$match).toEqual({ country: 'US' });
    expect(pipeline[1].$bucket.output).toMatchObject({
      count: { $sum: 1 },
      avgSalary: { $avg: '$salary' },
    });
  });

  it('builds $bucketAuto pipeline for dynamic histograms', () => {
    const pipeline = salaryBucketAutoPipeline({ country: 'UK', bucketCount: 5 });
    expect(pipeline[1].$bucketAuto).toMatchObject({
      groupBy: '$salary',
      buckets: 5,
    });
  });
});
