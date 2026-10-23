'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { apiRequest, getErrorMessage } from '@/lib/api';

export type AuthUser = {
  id: string; full_name: string; email: string; role: string;
  employee_id?: string | null; avatar_url?: string | null; tenant_id?: string | null;
  tenant?: { id: string; name: string; domain?: string | null; timezone?: string } | null;
  entitlements?: string[];
};
export type LoginInput = { email: string; password: string; role?: string };
export type LoginResult = { access_token: string; token_type: 'bearer'; expires_in: number; user: AuthUser };
type AuthState = { status: 'loading' | 'ready'; token: string | null; user: AuthUser | null };
type AuthContextValue = AuthState & {
  isAuthenticated: boolean; sessionMessage: string;
  login: (input: LoginInput, options?: { remember?: boolean }) => Promise<LoginResult>;
  logout: () => void; updateUser: (user: Partial<AuthUser>) => void; refreshUser: () => Promise<void>;
};
const STORAGE_KEY = 'hrms_auth_session';
const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const signedOut: AuthState = { status: 'ready', token: null, user: null };

function readStoredSession(): { token: string; user: AuthUser; remember: boolean } | null {
  try {
    const local = window.localStorage.getItem(STORAGE_KEY);
    const raw = local ?? window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { token?: string; user?: AuthUser };
    return parsed.token && parsed.user?.id ? { token: parsed.token, user: parsed.user, remember: Boolean(local) } : null;
  } catch { return null; }
}
function clearSession() {
  try { window.localStorage.removeItem(STORAGE_KEY); window.sessionStorage.removeItem(STORAGE_KEY); } catch { /* Storage can be unavailable in private browsing. */ }
}
function saveSession(token: string, user: AuthUser, remember: boolean) {
  try {
    clearSession();
    (remember ? window.localStorage : window.sessionStorage).setItem(STORAGE_KEY, JSON.stringify({ token, user }));
  } catch { /* The authenticated session remains usable in memory. */ }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [state, setState] = useState<AuthState>({ status: 'loading', token: null, user: null });
  const [sessionMessage, setSessionMessage] = useState('');
  const rememberRef = useRef(false);
  const expire = useCallback((message: string, clearStored = true) => {
    if (clearStored) clearSession();
    void queryClient.cancelQueries();
    queryClient.clear();
    setState(signedOut);
    setSessionMessage(message);
  }, [queryClient]);
  const logout = useCallback(() => { const token=state.token; if(token) void apiRequest('/auth/logout',token,{method:'POST'}).catch(()=>undefined); expire(''); }, [expire,state.token]);

  useEffect(() => {
    const controller = new AbortController();
    const stored = readStoredSession();
    if (!stored) { setState(signedOut); return; }
    rememberRef.current = stored.remember;
    // Never render a protected page until the backend validates the stored token.
    void apiRequest<AuthUser>('/auth/me', stored.token, { signal: controller.signal })
      .then(user => { if (!controller.signal.aborted) setState({ status: 'ready', token: stored.token, user }); })
      .catch(error => {
        if (!controller.signal.aborted) {
          setState(signedOut);
          setSessionMessage(getErrorMessage(error));
        }
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const onExpired = () => expire('Your session has expired. Please sign in again.');
    const onStorage = (event: StorageEvent) => { if (event.key === STORAGE_KEY) expire('Your account session changed in another tab. Please sign in again.', false); };
    window.addEventListener('kriyohr:session-expired', onExpired);
    window.addEventListener('storage', onStorage);
    return () => { window.removeEventListener('kriyohr:session-expired', onExpired); window.removeEventListener('storage', onStorage); };
  }, [expire]);

  useEffect(() => {
    if (!state.token) return;
    try {
      const payload = JSON.parse(atob(state.token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))) as { exp?: number };
      if (!payload.exp) return;
      const remaining = payload.exp * 1000 - Date.now();
      if (remaining <= 0) { expire('Your session has expired. Please sign in again.'); return; }
      const timer = window.setTimeout(() => expire('Your session has expired. Please sign in again.'), Math.min(remaining, 2147483647));
      return () => window.clearTimeout(timer);
    } catch { expire('Please sign in again to verify your session.'); }
  }, [state.token, expire]);

  const login = useCallback(async (input: LoginInput, options?: { remember?: boolean }) => {
    const payload = await apiRequest<LoginResult>('/auth/login', null, { method: 'POST', body: JSON.stringify(input) });
    void queryClient.cancelQueries();
    queryClient.clear();
    rememberRef.current = options?.remember ?? false;
    saveSession(payload.access_token, payload.user, rememberRef.current);
    setSessionMessage('');
    setState({ status: 'ready', token: payload.access_token, user: payload.user });
    return payload;
  }, [queryClient]);
  const updateUser = useCallback((patch: Partial<AuthUser>) => {
    setState(previous => {
      if (!previous.user || !previous.token) return previous;
      const user = { ...previous.user, ...patch };
      saveSession(previous.token, user, rememberRef.current);
      return { ...previous, user };
    });
  }, []);
  const refreshUser = useCallback(async () => {
    if (!state.token) return;
    try { updateUser(await apiRequest<AuthUser>('/auth/me', state.token)); }
    catch (error) { setSessionMessage(getErrorMessage(error)); }
  }, [state.token, updateUser]);

  const value = useMemo(() => ({ ...state, sessionMessage, isAuthenticated: Boolean(state.token && state.user), login, logout, updateUser, refreshUser }), [state, sessionMessage, login, logout, updateUser, refreshUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
