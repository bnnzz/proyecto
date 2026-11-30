import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  clearStoredAuth,
  getStoredToken,
  getStoredUser,
  loginAdmin,
  setStoredAuth,
  subscribeUnauthorized,
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [usuario, setUsuario] = useState(() => getStoredUser());

  const logout = useCallback(() => {
    clearStoredAuth();
    setToken(null);
    setUsuario(null);
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const res = await loginAdmin({ email, password });
    setStoredAuth(res.token, res.usuario);
    setToken(res.token);
    setUsuario(res.usuario);
    return res;
  }, []);

  // Si cualquier petición protegida recibe 401, limpiamos la sesión automáticamente
  useEffect(() => {
    const unsubscribe = subscribeUnauthorized(() => {
      logout();
    });
    return unsubscribe;
  }, [logout]);

  return (
    <AuthContext.Provider
      value={{
        token,
        usuario,
        isAuthenticated: Boolean(token),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return ctx;
}
