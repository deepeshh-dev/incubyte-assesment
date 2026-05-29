import { insightsRepository } from '../repositories/insightsRepository.js';
import { countryParamSchema, salaryHistogramQuerySchema } from '../schemas/insightsSchemas.js';
import { parseOrThrow } from '../validation/parse.js';

export { ValidationError } from '../errors/AppError.js';

/**
 * @param {{ repository?: ReturnType<import('../repositories/insightsRepository.js').createInsightsRepository> }} [deps]
 */
export function createInsightsService({ repository = insightsRepository } = {}) {
  return {
    getCountryMetrics() {
      return repository.getCountrySalaryMetrics();
    },

    /** @param {string} country */
    getJobTitleAverages(country) {
      const { country: validatedCountry } = parseOrThrow(countryParamSchema, { country });
      return repository.getAverageSalaryByJobTitle(validatedCountry);
    },

    /** @param {Record<string, unknown>} query */
    getSalaryHistogram(query) {
      const params = parseOrThrow(salaryHistogramQuerySchema, query);

      if (params.mode === 'auto') {
        return repository.getAutoSalaryDistribution({
          country: params.country,
          bucketCount: params.bucketCount,
        });
      }

      return repository.getSalaryDistribution({
        country: params.country,
        boundaries: params.boundaries,
      });
    },
  };
}

export const insightsService = createInsightsService();
