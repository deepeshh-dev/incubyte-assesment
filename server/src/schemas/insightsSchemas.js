import { z } from 'zod';

export const countryParamSchema = z.object({
  country: z.string().trim().min(1, 'Country is required').max(80),
});

const boundariesInput = z.union([
  z.array(z.coerce.number()),
  z.string().transform((value) => value.split(',').map((part) => Number(part.trim()))),
]);

export const salaryHistogramQuerySchema = z
  .object({
    country: z.string().trim().min(1, 'Country is required').max(80),
    boundaries: boundariesInput.optional(),
    bucketCount: z.coerce.number().int().min(2).max(50).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.boundaries && value.bucketCount) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Provide either boundaries or bucketCount, not both',
        path: ['bucketCount'],
      });
    }
  })
  .transform((value) => {
    if (value.boundaries) {
      return { mode: 'fixed', country: value.country, boundaries: value.boundaries };
    }
    return {
      mode: 'auto',
      country: value.country,
      bucketCount: value.bucketCount ?? 6,
    };
  })
  .superRefine((value, ctx) => {
    if (value.mode !== 'fixed') return;

    const { boundaries } = value;
    if (boundaries.length < 2 || boundaries.some((edge) => !Number.isFinite(edge))) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'boundaries must be numeric with at least two edges',
        path: ['boundaries'],
      });
      return;
    }

    if (!boundaries.every((edge, index) => index === 0 || edge > boundaries[index - 1])) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'boundaries must be sorted in ascending order',
        path: ['boundaries'],
      });
    }
  });
