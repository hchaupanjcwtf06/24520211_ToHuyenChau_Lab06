import { getApps, initializeApp } from 'firebase/app';
import { z } from 'zod/v4';
import {
  createUserWithEmailAndPassword, getAuth, GoogleAuthProvider, onAuthStateChanged,
  signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile,
} from 'firebase/auth';
import type { AuthService } from './service';
import { CredentialsSchema, RegistrationSchema } from './schemas';

export function createFirebaseAuth(env: ImportMetaEnv = import.meta.env): AuthService {
  const parsed = z.strictObject({
    apiKey: z.string().trim().min(1), authDomain: z.string().trim().min(1),
    projectId: z.string().trim().min(1), appId: z.string().trim().min(1),
  }).safeParse({
    apiKey: env.VITE_FIREBASE_API_KEY,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env.VITE_FIREBASE_PROJECT_ID,
    appId: env.VITE_FIREBASE_APP_ID,
  });
  if (!parsed.success) {
    throw new Error('Cần cấu hình VITE_FIREBASE_API_KEY, AUTH_DOMAIN, PROJECT_ID và APP_ID trong ex0/.env.');
  }
  const app = getApps().find(item => item.name === 'lab06') ?? initializeApp(parsed.data, 'lab06');
  const auth = getAuth(app);
  return {
    subscribe: (listener, onError) => onAuthStateChanged(auth, listener, onError),
    async login(input) {
      const { email, password } = CredentialsSchema.parse(input);
      await signInWithEmailAndPassword(auth, email, password);
    },
    async register(input) {
      const { email, password, username } = RegistrationSchema.parse(input);
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      try { await updateProfile(user, { displayName: username }); }
      catch { throw new Error('Tài khoản đã tạo nhưng chưa cập nhật được tên. Không đăng ký lại; hãy đăng nhập.'); }
    },
    async signInGoogle() { await signInWithPopup(auth, new GoogleAuthProvider()); },
    async logout() { await signOut(auth); },
    async getToken() {
      if (!auth.currentUser) throw new Error('Cần đăng nhập trước khi tiếp tục.');
      return auth.currentUser.getIdToken();
    },
  };
}
