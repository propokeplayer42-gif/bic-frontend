import { createContext, useContext, useEffect, useState } from 'react';
import { setUnauthorizedHandler } from '../services/api.js';
import * as authService from '../services/authService.js';
import { SESSION_KEY } from '../services/constants.js';

const AuthContext = createContext(null);

const leerSesion = () => {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [session, setSession] = useState(leerSesion);

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
  };

  const login = async (numero, password) => {
    const s = await authService.login(numero, password);
    localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    setSession(s);
    return s.user;
  };

  // Si el token expira o el usuario fue eliminado, el servidor responde 401 y se cierra la sesión.
  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, []);

  // Al abrir la app con una sesión guardada, se valida el token y se refresca el usuario.
  useEffect(() => {
    if (!session) return;
    authService
      .me()
      .then(({ user }) => {
        const nueva = { ...session, user };
        localStorage.setItem(SESSION_KEY, JSON.stringify(nueva));
        setSession(nueva);
      })
      .catch(() => {}); // si fue 401, setUnauthorizedHandler ya cerró la sesión
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AuthContext.Provider value={{ user: session?.user ?? null, token: session?.token ?? null, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
