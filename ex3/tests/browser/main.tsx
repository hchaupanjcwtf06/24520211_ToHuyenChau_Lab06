import { createRoot } from 'react-dom/client';
import { App } from '../../../ex0/src/App';
import { createFeedApi } from '../../../ex0/src/feed/api';
import type { AuthService, SessionUser } from '../../../ex0/src/auth/service';
import type { FeedServices } from '../../../ex0/src/feed/useSocialFeed';
import { createUploadAction } from '../../../ex1/src/media/pipeline';
import { MediaUpload } from '../../../ex1/src/media/MediaUpload';

let user: SessionUser | null = null;
let subscriptionStarts = 0;
const listeners = new Set<(user: SessionUser | null) => void>();
let delta: (post: unknown) => void = () => undefined;
function signedIn(displayName = 'Chau') {
  user = { uid: 'fixture-user', displayName, email: 'student@example.test' };
  for (const listener of listeners) listener(user);
}
const auth: AuthService = {
  subscribe(listener) { subscriptionStarts++; listeners.add(listener); listener(user); return () => { listeners.delete(listener); }; },
  async login(input) { if (input.password === 'reject-me') throw new Error('Controlled rejected login.'); signedIn(); },
  async register(input) { signedIn(input.username); },
  async signInGoogle() { signedIn(); },
  async logout() { user = null; for (const listener of listeners) listener(null); },
  async getToken() { if (!user) throw new Error('Unsigned fixture.'); return 'fixture-bearer'; },
};
const feed: FeedServices = { load: createFeedApi(), subscribe(receive) { delta = receive; return () => { delta = () => undefined; }; } };
declare global { interface Window { labFixture: { emit: (post: unknown) => void; subscriptions: () => number; subscriptionStarts: () => number } } }
window.labFixture = { emit: post => delta(post), subscriptions: () => listeners.size, subscriptionStarts: () => subscriptionStarts };
const root = document.getElementById('root');
if (!root) throw new Error('Missing fixture root.');
createRoot(root).render(<App auth={auth} feed={feed} renderComposer={({ auth, insert }) => <MediaUpload upload={createUploadAction(auth.getToken, insert)} />} />);
