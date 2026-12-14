// Authentication state shared across the app.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, refreshSession, setAccessToken, setAuthLostHandler } from '../api/client.js';
import { useToast } from './ToastContext.jsx';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // 'loading' while we check for an existing session, then 'authenticated' or 'anonymous'
  const [status, setStatus] = useState('loading');
  const notify = useToast();

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    setStatus('anonymous');
  }, []);

  useEffect(() => {
    // If the session can't be renewed mid-use, log out and show a message.
    setAuthLostHandler(() => {
      clearSession();
      notify.error('Your session has expired. Please log in again.');
    });

    // On page load, restore the session from the HttpOnly refresh cookie (if any).
    refreshSession()
      .then((u) => {
        if (u) {
          setUser(u);
          setStatus('authenticated');
        } else {
          setStatus('anonymous');
        }
      })
      .catch(() => setStatus('anonymous'));
  }, [clearSession, notify]);

  const startSession = useCallback((data) => {
    setAccessToken(data.accessToken);
    setUser(data.user);
    setStatus('authenticated');
  }, []);

  const login = useCallback(
    async (email, password) => {
      startSession(await api('/auth/login', { method: 'POST', body: { email, password }, auth: false }));
    },
    [startSession]
  );

  const register = useCallback(
    async (name, email, password) => {
      startSession(await api('/auth/register', { method: 'POST', body: { name, email, password }, auth: false }));
    },
    [startSession]
  );

  const logout = useCallback(async () => {
    try {
      await api('/auth/logout', { method: 'POST', auth: false });
    } catch {
      // Even if the server can't be reached, forget the session locally.
    }
    clearSession();
  }, [clearSession]);

  const value = useMemo(() => ({ user, status, login, register, logout }), [user, status, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
