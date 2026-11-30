import { create } from 'zustand';
import { api, ApiError, getToken, setToken } from '@/lib/api';

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  color: string;
  share_mode: 'off' | 'plans' | 'always';
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  /** Load the profile for a stored token (called once on app start). */
  restore: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuth = create<AuthState>((set, get) => {
  const signIn = async (path: string, body: object) => {
    const { access_token } = await api<{ access_token: string }>(path, { body });
    setToken(access_token);
    set({ token: access_token });
    set({ user: await api<AuthUser>('/me') });
  };

  return {
    token: getToken(),
    user: null,
    restore: async () => {
      if (!get().token || get().user) return;
      try {
        set({ user: await api<AuthUser>('/me') });
      } catch (e) {
        // Expired/invalid token -> sign out. A network error keeps the token so a reload can retry.
        if (e instanceof ApiError && e.status === 401) get().logout();
      }
    },
    login: (email, password) => signIn('/auth/login', { email, password }),
    register: (name, email, password) => signIn('/auth/register', { name, email, password }),
    logout: () => {
      setToken(null);
      set({ token: null, user: null });
    },
  };
});

/** Initial for avatars, e.g. "Maria Cruz" -> "M". */
export const initialOf = (name: string) => (name.trim()[0] ?? '?').toUpperCase();
