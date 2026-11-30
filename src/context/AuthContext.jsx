import { createContext, useContext, useEffect, useState } from 'react';
import { api, setUnauthorizedHandler } from '../services/api.js';
import { borrarSesion, guardarSesion, leerSesion } from '../services/session.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(leerSesion);

  const iniciar = (s) => {
    guardarSesion(s);
    setSession(s);
  };

  const logout = () => {
    borrarSesion();
    setSession(null);
  };

  /** RF-01: número de empleado y contraseña -> { token (JWT), user }. */
  const login = async (numero, password) => {
    const s = await api.post('/auth/login', { numero, password });
    iniciar(s);
    return s.user;
  };

  // Si el token expira o el usuario fue eliminado, el servidor responde 401 y se cierra la sesión.
  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, []);

  // Al abrir la app con una sesión guardada, se valida el token y se refresca el usuario.
  useEffect(() => {
    if (!session) return;
    api
      .get('/auth/me')
      .then(({ user }) => iniciar({ ...session, user }))
      .catch(() => {}); // un 401 ya cerró la sesión por setUnauthorizedHandler
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <AuthContext.Provider value={{ user: session?.user ?? null, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
