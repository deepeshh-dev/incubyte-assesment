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
      return repository.getSalaryDistribution(params);
    },
  };
}

export const insightsService = createInsightsService();
