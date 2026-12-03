import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { api, setUnauthorizedHandler } from '../services/api.js';
import { borrarSesion, guardarSesion, leerSesion } from '../services/session.js';

const AuthContext = createContext(null);

/** Cierre de sesión por inactividad (minutos). Se puede cambiar con VITE_INACTIVITY_MINUTES al compilar. */
const MINUTOS_INACTIVIDAD = Number(import.meta.env.VITE_INACTIVITY_MINUTES) || 5;
const EVENTOS_ACTIVIDAD = ['mousedown', 'mousemove', 'keydown', 'touchstart', 'scroll', 'click'];
export const CLAVE_INACTIVO = 'bic.sesionInactiva';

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

  // Inactividad: sin mouse, teclado ni toque durante MINUTOS_INACTIVIDAD se cierra la sesión.
  const logoutRef = useRef(logout);
  logoutRef.current = logout;
  const haySesion = Boolean(session);
  useEffect(() => {
    if (!haySesion) return undefined;
    let timer;
    const reiniciar = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        try { sessionStorage.setItem(CLAVE_INACTIVO, '1'); } catch { /* sin almacenamiento */ }
        logoutRef.current();
      }, MINUTOS_INACTIVIDAD * 60 * 1000);
    };
    reiniciar();
    EVENTOS_ACTIVIDAD.forEach((e) => window.addEventListener(e, reiniciar, { passive: true }));
    return () => {
      clearTimeout(timer);
      EVENTOS_ACTIVIDAD.forEach((e) => window.removeEventListener(e, reiniciar));
    };
  }, [haySesion]);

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
