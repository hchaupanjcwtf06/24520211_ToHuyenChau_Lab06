import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { AuthDialog } from '../src/auth/AuthDialog';
import type { AuthService } from '../src/auth/service';

function fixture() {
  return { subscribe: vi.fn(() => vi.fn()), login: vi.fn< AuthService['login'] >(), register: vi.fn(),
    logout: vi.fn(), signInGoogle: vi.fn(), getToken: vi.fn() } satisfies AuthService;
}

it('rejects invalid fields without auth side effects', () => {
  const auth = fixture();
  render(<AuthDialog auth={auth} open mode="login" onClose={vi.fn()} />);
  fireEvent.submit(screen.getByRole('button', { name: 'Đăng nhập' }).closest('form')!);
  expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
  expect(auth.login).not.toHaveBeenCalled();
});

it('Enter submits once, guards repeated submit, and resets loading after failure', async () => {
  const auth = fixture();
  let rejectRequest: (reason: Error) => void = () => {};
  auth.login.mockImplementation(() => new Promise<void>((_resolve, reject) => { rejectRequest = reject; }));
  render(<AuthDialog auth={auth} open mode="login" onClose={vi.fn()} />);
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Email'), 'student@example.test');
  await user.type(screen.getByLabelText('Mật khẩu'), ' 123456 {Enter}');
  const form = screen.getByLabelText('Email').closest('form')!;
  fireEvent.submit(form);
  expect(auth.login).toHaveBeenCalledTimes(1);
  expect(auth.login).toHaveBeenCalledWith({ email: 'student@example.test', password: ' 123456 ' });
  rejectRequest(new Error('synthetic failure'));
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Không thể xác thực'));
  expect(screen.getByRole('button', { name: 'Đăng nhập' })).toBeEnabled();
});
