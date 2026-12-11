import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { PostList } from '../src/feed/PostList';

const first = { _id: 'first', authorUid: 'user', username: 'Chau', caption: 'Hello',
  mediaUrl: 'https://cdn.example.test/photo.png', createdAt: '2026-12-11T00:00:00Z' };
it('preserves card toggle state after reorder with no key warnings', async () => {
  const consoleError = vi.spyOn(console, 'error');
  const second = { ...first, _id: 'second' };
  const view = render(<PostList posts={[first, second]} />);
  await userEvent.setup().click(screen.getByRole('button', { name: 'Thích bài first' }));
  view.rerender(<PostList posts={[second, first]} />);
  expect(screen.getByRole('button', { name: 'Thích bài first' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: 'Thích bài second' })).toHaveAttribute('aria-pressed', 'false');
  expect(consoleError).not.toHaveBeenCalled();
  consoleError.mockRestore();
});
