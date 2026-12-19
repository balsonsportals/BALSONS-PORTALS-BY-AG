import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { callApi } from '../services/apiClient';
import type { ConnectivityState, SafeUser, SessionRecord } from '../types/eos';

interface AuthContextValue {
  user: SafeUser | null;
  session: SessionRecord | null;
  loading: boolean;
  connectivity: ConnectivityState;
  setConnectivity: (c: ConnectivityState) => void;
  login: (loginId: string, pin: string) => Promise<{ ok: boolean; message: string }>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [session, setSession] = useState<SessionRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [connectivity, setConnectivity] = useState<ConnectivityState>(
    navigator.onLine ? 'CONNECTED' : 'CONNECTION_LOST',
  );

  const refreshSession = useCallback(async () => {
    const res = await callApi<{ user: SafeUser; session: SessionRecord }>('AUTH_ME', '00');
    if (res.ok && res.data) {
      setUser(res.data.user);
      setSession(res.data.session);
      setConnectivity('CONNECTED');
    } else {
      setUser(null);
      setSession(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  useEffect(() => {
    const onOnline = () => setConnectivity('CONNECTED');
    const onOffline = () => setConnectivity('CONNECTION_LOST');
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const login = useCallback(async (loginId: string, pin: string) => {
    setConnectivity('SYNCING');
    const res = await callApi<{ user: SafeUser; session: SessionRecord }>('AUTH_LOGIN', '00', {
      loginId,
      pin,
    });
    if (res.ok && res.data) {
      setUser(res.data.user);
      setSession(res.data.session);
      setConnectivity('CONNECTED');
      return { ok: true, message: res.message };
    }
    setConnectivity('CONNECTED');
    return { ok: false, message: res.message };
  }, []);

  const logout = useCallback(async () => {
    await callApi('AUTH_LOGOUT', '00');
    setUser(null);
    setSession(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, session, loading, connectivity, setConnectivity, login, logout, refreshSession }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
