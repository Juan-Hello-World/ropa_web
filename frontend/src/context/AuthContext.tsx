import { createContext, useContext, useState, type ReactNode } from 'react';
import { apiFetch } from '../api/client';
import type { AuthResponse } from '../types/api';

interface AuthContextValue {
  session: AuthResponse | null;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<AuthResponse>;
  logout: () => void;
  register: (payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<AuthResponse>;
  loginWithGoogle: (idToken: string)
    => Promise<AuthResponse> 
}

const STORAGE_KEY = 'cloth_shop_auth';
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthResponse | null>(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthResponse;
    } catch {
      return null;
    }
  });

  async function login(email: string, password: string): Promise<AuthResponse> {
    const data = await apiFetch<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: email.trim(), password }),
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setSession(data);
    return data;
  }

  async function register(payload:{
    fullName: string;
    email: string;
    password: string;
    phone ?: string;
  }): Promise<AuthResponse> {
    const data = await apiFetch<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setSession(data);
    return data;
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
  }

  async function loginWithGoogle(idToken:string): Promise<AuthResponse> {
    const data = await apiFetch<AuthResponse>('/auth/google', {
      method: 'POST',
      body: JSON.stringify({idToken}),
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setSession(data);
    return data;    
  }

  const isAdmin = session?.role === 'ROLE_ADMIN';

  return (
    <AuthContext.Provider value={{ session, isAdmin, login, loginWithGoogle ,logout, register,  }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}