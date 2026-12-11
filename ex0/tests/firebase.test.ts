import { beforeEach, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({
  apps: [] as { name: string }[], token: vi.fn(async () => 'synthetic-token'),
  subscribe: vi.fn(() => vi.fn()), login: vi.fn(), register: vi.fn(),
  profile: vi.fn(), google: vi.fn(), logout: vi.fn(),
}));
vi.mock('firebase/app', () => ({
  getApps: () => mocks.apps,
  initializeApp: (_config: unknown, name: string) => { const app = { name }; mocks.apps.push(app); return app; },
}));
vi.mock('firebase/auth', () => ({
  getAuth: () => ({ currentUser: null }), onAuthStateChanged: mocks.subscribe,
  signInWithEmailAndPassword: mocks.login, createUserWithEmailAndPassword: mocks.register,
  updateProfile: mocks.profile, signInWithPopup: mocks.google, signOut: mocks.logout,
  GoogleAuthProvider: class {},
}));
import { createFirebaseAuth } from '../src/auth/firebase';

const config = { ...import.meta.env, VITE_FIREBASE_API_KEY: 'synthetic-public-key',
  VITE_FIREBASE_AUTH_DOMAIN: 'example.test', VITE_FIREBASE_PROJECT_ID: 'fixture', VITE_FIREBASE_APP_ID: 'fixture-app' };
beforeEach(() => { mocks.apps.length = 0; vi.clearAllMocks(); });

it('reuses one Firebase app and refuses missing config without echoing values', () => {
  createFirebaseAuth(config); createFirebaseAuth(config);
  expect(mocks.apps).toHaveLength(1);
  expect(() => createFirebaseAuth({ ...config, VITE_FIREBASE_APP_ID: '' })).toThrow('Cần cấu hình');
});
it('rejects invalid credentials before calling Firebase and guards unsigned token access', async () => {
  const auth = createFirebaseAuth(config);
  await expect(auth.login({ email: 'invalid', password: '123456' })).rejects.toThrow();
  expect(mocks.login).not.toHaveBeenCalled();
  await expect(auth.getToken()).rejects.toThrow('Cần đăng nhập');
});
it('registers validated fields and sets display name separately', async () => {
  const user = { uid: 'synthetic-user' };
  mocks.register.mockResolvedValue({ user });
  const auth = createFirebaseAuth(config);
  await auth.register({ email: 'student@example.test', password: ' 123456 ', username: ' Chau ' });
  expect(mocks.register).toHaveBeenCalledWith(expect.anything(), 'student@example.test', ' 123456 ');
  expect(mocks.profile).toHaveBeenCalledWith(user, { displayName: 'Chau' });
});
