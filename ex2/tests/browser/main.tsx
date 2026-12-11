import { createRoot } from 'react-dom/client';
import { App } from '../../../ex0/src/App';
import type { AuthService } from '../../../ex0/src/auth/service';
const auth: AuthService = { subscribe: listener => { listener(null); return () => undefined; },
  login: async () => undefined, register: async () => undefined, logout: async () => undefined,
  signInGoogle: async () => undefined, getToken: async () => 'controlled-fixture-token' };
const feed = { load: async () => [] };
const root = document.getElementById('root');
if (!root) throw new Error('Missing fixture root.');
createRoot(root).render(<><App auth={auth} feed={feed} />{location.pathname === '/defect' && <button type="button" onClick={() => undefined} />}</>);
