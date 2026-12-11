import { z } from 'zod/v4';

export const QAProfile = z.enum(['evaluated', 'exercise']);
export type QAProfile = z.infer<typeof QAProfile>;
export function qaLimits(profile: QAProfile = 'evaluated', timeoutMs = 30_000) {
  const checked = QAProfile.parse(profile);
  return { steps: checked === 'exercise' ? 20 : 15,
    timeoutMs: z.number().int().min(100).max(120_000).parse(timeoutMs) };
}
