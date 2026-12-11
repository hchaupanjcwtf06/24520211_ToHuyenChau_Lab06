// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { FilePicker, validateMedia } from '../src/media/FilePicker';
import { MAX_MEDIA_BYTES } from '../src/media/contracts';
afterEach(cleanup);

it('accepts the exact agreed 5 MiB boundary and rejects zero, oversized and unsupported media', () => {
  expect(validateMedia({ size: MAX_MEDIA_BYTES, type: 'image/png' }).size).toBe(MAX_MEDIA_BYTES);
  for (const file of [{ size: 0, type: 'image/png' }, { size: MAX_MEDIA_BYTES + 1, type: 'image/png' },
    { size: 10, type: 'image/svg+xml' }]) expect(() => validateMedia(file)).toThrow();
});
it('labels selection, clears invalid files and supports disabled upload state', () => {
  const onFile = vi.fn();
  const view = render(<FilePicker onFile={onFile} />);
  const input = screen.getByLabelText('Chọn ảnh');
  fireEvent.change(input, { target: { files: [new File(['fake'], 'fake.exe', { type: 'application/octet-stream' })] } });
  expect(onFile).toHaveBeenLastCalledWith(null);
  expect(screen.getByRole('alert').textContent).toContain('JPEG');
  view.rerender(<FilePicker onFile={onFile} disabled />);
  expect(input).toHaveProperty('disabled', true);
});
