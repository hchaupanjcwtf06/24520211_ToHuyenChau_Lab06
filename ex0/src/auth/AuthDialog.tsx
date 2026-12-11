import { useEffect, useId, useRef } from 'react';

export function AuthDialog({ open, mode, onClose }: {
  open: boolean; mode: 'login' | 'register'; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const title = mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản';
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
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClose={() => { if (!dialog.current?.open) onClose(); }}>
    <header className="dialog-heading"><h2 id={`${id}-title`}>{title}</h2>
      <button type="button" onClick={onClose} aria-label="Đóng hộp thoại">×</button></header>
    <form onSubmit={event => event.preventDefault()}>
      {mode === 'register' && <><label htmlFor={`${id}-username`}>Tên hiển thị</label>
        <input id={`${id}-username`} name="username" autoComplete="nickname" required maxLength={80} /></>}
      <label htmlFor={`${id}-email`}>Email</label>
      <input id={`${id}-email`} name="email" type="email" autoComplete="email" required />
      <label htmlFor={`${id}-password`}>Mật khẩu</label>
      <input id={`${id}-password`} name="password" type="password" minLength={6} maxLength={128}
        autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required />
      <button type="submit" disabled>{title}</button>
    </form>
  </dialog>;
}
