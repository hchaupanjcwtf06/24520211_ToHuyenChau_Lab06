import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { AuthDialog } from '../src/auth/AuthDialog';

it('labels fields and restores opener focus on close', () => {
  const onClose = vi.fn();
  const opener = document.createElement('button');
  document.body.append(opener); opener.focus();
  const view = render(<AuthDialog open mode="register" onClose={onClose} />);
  expect(screen.getByRole('dialog', { name: 'Tạo tài khoản' })).toBeInTheDocument();
  for (const name of ['Tên hiển thị', 'Email', 'Mật khẩu']) expect(screen.getByLabelText(name)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Đóng hộp thoại' }));
  expect(onClose).toHaveBeenCalled();
  view.rerender(<AuthDialog open={false} mode="register" onClose={onClose} />);
  expect(opener).toHaveFocus();
  opener.remove();
});

it('handles native Escape cancellation through the controlled close callback', () => {
  const onClose = vi.fn();
  render(<AuthDialog open mode="login" onClose={onClose} />);
  fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
  expect(onClose).toHaveBeenCalledOnce();
});
