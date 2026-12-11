import type { AuthService } from './auth/service';
import { useSession } from './auth/useSession';
import { useState } from 'react';
import { AuthDialog } from './auth/AuthDialog';
import './styles.css';
import { PostList } from './feed/PostList';
import { createFeedApi } from './feed/api';
import { useSocialFeed } from './feed/useSocialFeed';
import type { FeedServices } from './feed/useSocialFeed';
import type { ReactNode } from 'react';

const initialFeed: FeedServices = { load: createFeedApi() };

export function App({ auth, feed = initialFeed, renderComposer }: { auth: AuthService; feed?: FeedServices;
  renderComposer?: (context: { auth: AuthService; insert: (post: unknown) => void }) => ReactNode }) {
  const session = useSession(auth);
  const timeline = useSocialFeed(feed);
  const [mode, setMode] = useState<'login' | 'register' | null>(null);
  const [accountError, setAccountError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  async function logout() {
    if (signingOut) return;
    setSigningOut(true); setAccountError(null);
    try { await auth.logout(); } catch { setAccountError('Không thể đăng xuất. Hãy thử lại.'); }
    finally { setSigningOut(false); }
  }
  return <><a className="skip-link" href="#content">Đến nội dung</a><main id="content">
    <header className="page-heading"><div><p className="eyebrow">Lab06 / Common ground</p>
      <h1>Góc nhìn chung.</h1><p>Nơi chia sẻ những góc nhìn mới.</p></div>
      {!session.loading && !session.user && <nav aria-label="Tài khoản">
        <button onClick={() => setMode('login')}>Đăng nhập</button>
        <button onClick={() => setMode('register')}>Tạo tài khoản</button>
      </nav>}</header>
    {session.user && <button onClick={() => void logout()} disabled={signingOut}>Đăng xuất</button>}
    {session.loading ? <p role="status">Đang kiểm tra phiên đăng nhập…</p>
      : <p>{session.user ? `Xin chào, ${session.user.displayName ?? session.user.email ?? 'bạn'}` : 'Bạn chưa đăng nhập.'}</p>}
    {session.error && <p role="alert">{session.error}</p>}
    {accountError && <p role="alert">{accountError}</p>}
    {session.user && renderComposer?.({ auth, insert: timeline.insert })}
    {timeline.loading && <p role="status">Đang tải bảng tin…</p>}
    {timeline.error && <p role="alert">{timeline.error}</p>}
    {!feed.subscribe && <p>Chưa cấu hình cập nhật trực tiếp.</p>}
    <PostList posts={timeline.posts} />
    <AuthDialog key={mode ?? 'closed'} auth={auth} open={mode !== null} mode={mode ?? 'login'} onClose={() => setMode(null)} />
  </main></>;
}
