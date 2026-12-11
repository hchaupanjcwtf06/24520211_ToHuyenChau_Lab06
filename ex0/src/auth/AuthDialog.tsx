import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { AuthService } from './service';
import { validateAuth } from './schemas';
import type { FieldErrors } from './schemas';

export function AuthDialog({ open, mode, onClose, auth }: {
  open: boolean; mode: 'login' | 'register'; onClose: () => void; auth?: AuthService;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const title = mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản';
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const lock = useRef(false);
  async function run(action: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true; setPending(true); setError(null);
    try { await action(); onClose(); }
    catch (reason) {
      setError(reason instanceof Error && reason.message.startsWith('Tài khoản đã tạo')
        ? reason.message : 'Không thể xác thực. Kiểm tra thông tin và thử lại.');
    } finally { lock.current = false; setPending(false); }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!auth || lock.current) return;
    const form = new FormData(event.currentTarget);
    const result = validateAuth(mode, {
      email: String(form.get('email') ?? ''), password: String(form.get('password') ?? ''),
      username: String(form.get('username') ?? ''),
    });
    if (!result.success) { setErrors(result.errors); return; }
    setErrors({});
    const data = result.data;
    await run(() => 'username' in data && typeof data.username === 'string'
      ? auth.register({ ...data, username: data.username }) : auth.login(data));
  }
  useEffect(() => {
    const element = dialog.current;
    if (!element || !open) return;
    const previous = document.activeElement;
    if (!element.open) element.showModal();
    return () => {
      if (element.open) element.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [open]);
  return <dialog ref={dialog} aria-labelledby={`${id}-title`}
    onCancel={event => { event.preventDefault(); if (!lock.current) onClose(); }}
    onClose={() => { if (!dialog.current?.open) onClose(); }}>
    <header className="dialog-heading"><h2 id={`${id}-title`}>{title}</h2>
      <button type="button" disabled={pending} onClick={onClose} aria-label="Đóng hộp thoại">×</button></header>
    <form onSubmit={submit} noValidate aria-busy={pending}>
      {mode === 'register' && <><label htmlFor={`${id}-username`}>Tên hiển thị</label>
        <input id={`${id}-username`} name="username" autoComplete="nickname" required maxLength={80}
          aria-invalid={!!errors.username} aria-describedby={errors.username ? `${id}-username-error` : undefined} />
        {errors.username && <p className="field-error" id={`${id}-username-error`}>{errors.username}</p>}</>}
      <label htmlFor={`${id}-email`}>Email</label>
      <input id={`${id}-email`} name="email" type="email" autoComplete="email" required
        aria-invalid={!!errors.email} aria-describedby={errors.email ? `${id}-email-error` : undefined} />
      {errors.email && <p className="field-error" id={`${id}-email-error`}>{errors.email}</p>}
      <label htmlFor={`${id}-password`}>Mật khẩu</label>
      <input id={`${id}-password`} name="password" type="password" minLength={6} maxLength={128}
        autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required
        aria-invalid={!!errors.password} aria-describedby={errors.password ? `${id}-password-error` : undefined} />
      {errors.password && <p className="field-error" id={`${id}-password-error`}>{errors.password}</p>}
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={pending || !auth}>{pending ? 'Đang xử lý…' : title}</button>
      <button type="button" disabled={pending || !auth} onClick={() => { if (auth) void run(auth.signInGoogle); }}>Tiếp tục với Google</button>
    </form>
  </dialog>;
}
