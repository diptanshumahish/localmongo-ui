import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type AuthMethod = 'token' | 'basic' | 'connectionString' | 'none';

interface AuthState {
  isAuthenticated: boolean;
  method: AuthMethod;
  accessToken: string;
  refreshToken: string;
  username: string;
  password: string;
  connectionString: string;
  login: (accessToken: string, refreshToken: string, username: string, connectionString?: string) => void;
  logout: () => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setMethod: (method: AuthMethod) => void;
  setCredentials: (username: string, password: string) => void;
  setConnectionString: (connectionString: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      method: 'none',
      accessToken: '',
      refreshToken: '',
      username: '',
      password: '',
      connectionString: '',
      login: (accessToken, refreshToken, username, connectionString) => {
        set({
          isAuthenticated: true,
          method: 'token',
          accessToken,
          refreshToken,
          username,
          connectionString: connectionString || '',
        });
      },
      logout: () => {
        set({
          isAuthenticated: false,
          method: 'none',
          accessToken: '',
          refreshToken: '',
          username: '',
          password: '',
          connectionString: '',
        });
      },
      setTokens: (accessToken, refreshToken) => {
        set({ accessToken, refreshToken });
      },
      setMethod: (method) => {
        set({ method });
      },
      setCredentials: (username, password) => {
        set({ username, password });
      },
      setConnectionString: (connectionString) => {
        set({ connectionString });
      },
    }),
    {
      name: 'localmongo-auth-storage',
    }
  )
);
