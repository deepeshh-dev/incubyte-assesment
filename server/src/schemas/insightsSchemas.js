import { z } from 'zod';

export const countryParamSchema = z.object({
  country: z.string().trim().min(1, 'Country is required').max(80),
});

export const salaryHistogramQuerySchema = z
  .object({
    country: z.string().trim().min(1, 'Country is required').max(80),
    boundaries: z
      .union([
        z.array(z.coerce.number()),
        z
          .string()
          .transform((value) => value.split(',').map((part) => Number(part.trim()))),
      ])
      .optional(),
  })
  .transform((value) => ({
    country: value.country,
    boundaries: value.boundaries ?? [0, 50_000, 75_000, 100_000, 150_000, 200_000],
  }))
  .refine(
    ({ boundaries }) =>
      boundaries.length >= 2 && boundaries.every((edge) => Number.isFinite(edge)),
    { message: 'boundaries must be numeric with at least two edges', path: ['boundaries'] },
  )
  .refine(
    ({ boundaries }) => boundaries.every((edge, index) => index === 0 || edge > boundaries[index - 1]),
    { message: 'boundaries must be sorted in ascending order', path: ['boundaries'] },
  );
