import { useEffect, useState } from 'react';
import type { AuthService, SessionUser } from './service';

export function useSession(auth: AuthService) {
  const [session, setSession] = useState<{
    loading: boolean; user: SessionUser | null; error: string | null;
  }>({ loading: true, user: null, error: null });

  useEffect(() => {
    let active = true;
    const unsubscribe = auth.subscribe(
      user => { if (active) setSession({ loading: false, user, error: null }); },
      () => { if (active) setSession({ loading: false, user: null, error: 'Không thể kiểm tra phiên đăng nhập.' }); },
    );
    return () => { active = false; unsubscribe(); };
  }, [auth]);
  return session;
}
