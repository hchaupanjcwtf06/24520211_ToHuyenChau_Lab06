import { z } from 'zod/v4';
export const FindingSchema = z.strictObject({ path: z.string(), line: z.number().int().positive(),
  category: z.enum(['secret_literal', 'legacy_endpoint', 'env_tracked', 'env_unignored', 'clickable_div', 'button_name', 'toggle_state']) });
export const InspectionSchema = z.strictObject({ findings: z.array(FindingSchema).max(500),
  scannedFiles: z.number().int().nonnegative(), limitations: z.array(z.string()) });
export type Finding = z.infer<typeof FindingSchema>;
