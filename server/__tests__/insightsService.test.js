import { jest } from '@jest/globals';
import {
  createInsightsService,
  insightsService,
  ValidationError,
} from '../src/services/insightsService.js';

describe('insightsService', () => {
  it('exports a default singleton', () => {
    expect(insightsService).toBeDefined();
    expect(typeof insightsService.getCountryMetrics).toBe('function');
  });

  describe('with mocked repository', () => {
    const repository = {
      getCountrySalaryMetrics: jest.fn(),
      getAverageSalaryByJobTitle: jest.fn(),
      getSalaryDistribution: jest.fn(),
      getAutoSalaryDistribution: jest.fn(),
    };
    const service = createInsightsService({ repository });

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('returns country salary metrics', async () => {
      repository.getCountrySalaryMetrics.mockResolvedValue([{ country: 'US', avgSalary: 80_000 }]);

      const metrics = await service.getCountryMetrics();

      expect(metrics).toHaveLength(1);
      expect(repository.getCountrySalaryMetrics).toHaveBeenCalled();
    });

    it('returns job title averages for a validated country', async () => {
      repository.getAverageSalaryByJobTitle.mockResolvedValue([]);

      await service.getJobTitleAverages('US');

      expect(repository.getAverageSalaryByJobTitle).toHaveBeenCalledWith('US');
    });

    it('rejects empty country for job title averages', () => {
      expect(() => service.getJobTitleAverages('')).toThrow(ValidationError);
    });

    it('builds fixed-boundary histogram', async () => {
      repository.getSalaryDistribution.mockResolvedValue([{ min: 0, max: 59_999, count: 2 }]);

      await service.getSalaryHistogram({
        country: 'US',
        boundaries: [0, 60_000, 120_000],
      });

      expect(repository.getSalaryDistribution).toHaveBeenCalledWith({
        country: 'US',
        boundaries: [0, 60_000, 120_000],
      });
    });

    it('uses auto buckets when boundaries omitted', async () => {
      repository.getAutoSalaryDistribution.mockResolvedValue([]);

      await service.getSalaryHistogram({ country: 'US' });

      expect(repository.getAutoSalaryDistribution).toHaveBeenCalledWith({
        country: 'US',
        bucketCount: 6,
      });
    });

    it('rejects invalid histogram boundaries', () => {
      expect(() =>
        service.getSalaryHistogram({ country: 'US', boundaries: [120_000, 60_000] }),
      ).toThrow(ValidationError);
    });
  });
});
