import type { Credentials, Registration } from './schemas';

export interface SessionUser {
  uid: string;
  displayName: string | null;
  email: string | null;
}

export interface AuthService {
  subscribe: (listener: (user: SessionUser | null) => void, onError: () => void) => () => void;
  login: (credentials: Credentials) => Promise<void>;
  register: (registration: Registration) => Promise<void>;
  signInGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  getToken: () => Promise<string>;
}
