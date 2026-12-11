import type { AuthService } from './auth/service';
import { useSession } from './auth/useSession';
import { useState } from 'react';
import { AuthDialog } from './auth/AuthDialog';
import './styles.css';

export function App({ auth }: { auth: AuthService }) {
  const session = useSession(auth);
  const [mode, setMode] = useState<'login' | 'register' | null>(null);
  return <><a className="skip-link" href="#content">Đến nội dung</a><main id="content">
    <header className="page-heading"><div><p className="eyebrow">Lab06 / Common ground</p>
      <h1>Góc nhìn chung.</h1><p>Nơi chia sẻ những góc nhìn mới.</p></div>
      {!session.loading && !session.user && <nav aria-label="Tài khoản">
        <button onClick={() => setMode('login')}>Đăng nhập</button>
        <button onClick={() => setMode('register')}>Tạo tài khoản</button>
      </nav>}</header>
    {session.loading ? <p role="status">Đang kiểm tra phiên đăng nhập…</p>
      : <p>{session.user ? `Xin chào, ${session.user.displayName ?? session.user.email ?? 'bạn'}` : 'Bạn chưa đăng nhập.'}</p>}
    {session.error && <p role="alert">{session.error}</p>}
    <AuthDialog open={mode !== null} mode={mode ?? 'login'} onClose={() => setMode(null)} />
  </main></>;
}
