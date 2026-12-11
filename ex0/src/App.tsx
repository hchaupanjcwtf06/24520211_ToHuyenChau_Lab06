import type { AuthService } from './auth/service';
import { useSession } from './auth/useSession';

export function App({ auth }: { auth: AuthService }) {
  const session = useSession(auth);
  return <main><h1>Lab06 · Social feed</h1><p>Nơi chia sẻ những góc nhìn mới.</p>
    {session.loading ? <p role="status">Đang kiểm tra phiên đăng nhập…</p>
      : <p>{session.user ? `Xin chào, ${session.user.displayName ?? session.user.email ?? 'bạn'}` : 'Bạn chưa đăng nhập.'}</p>}
    {session.error && <p role="alert">{session.error}</p>}
  </main>;
}
