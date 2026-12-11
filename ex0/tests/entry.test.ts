import { expect, it } from 'vitest';

it('fails explicitly before mounting when #root is missing', async () => {
  await expect(import('../src/main')).rejects.toThrow('Application root #root is missing.');
});
