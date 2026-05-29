import { asyncHandler } from '../middleware/asyncHandler.js';
import { insightsService } from '../services/insightsService.js';

/** @param {string} type @param {unknown} data @param {Record<string, unknown>} [meta] */
export function formatTelemetry(type, data, meta = {}) {
  return {
    telemetry: {
      type,
      generatedAt: new Date().toISOString(),
      ...meta,
    },
    data,
  };
}

/** @param {{ service?: typeof insightsService }} [deps] */
export function createInsightsController({ service = insightsService } = {}) {
  return {
    countryMetrics: asyncHandler(async (_req, res) => {
      const metrics = await service.getCountryMetrics();
      res.json(
        formatTelemetry('country_salary_metrics', metrics, {
          countries: metrics.length,
        }),
      );
    }),

    jobTitleAverages: asyncHandler(async (req, res) => {
      const rows = await service.getJobTitleAverages(req.params.country);
      res.json(
        formatTelemetry('job_title_averages', rows, {
          country: req.params.country,
          groups: rows.length,
        }),
      );
    }),

    salaryHistogram: asyncHandler(async (req, res) => {
      const buckets = await service.getSalaryHistogram({
        country: req.params.country,
        ...req.query,
      });
      res.json(
        formatTelemetry('salary_histogram', buckets, {
          country: req.params.country,
          buckets: buckets.length,
          mode: req.query.boundaries ? 'fixed' : 'auto',
        }),
      );
    }),
  };
}

export const insightsController = createInsightsController();
