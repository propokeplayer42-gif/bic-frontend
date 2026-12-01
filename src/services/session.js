/** Sesión guardada en el navegador ({ token, user }). Es el único módulo que toca localStorage. */
const KEY = 'bic_session';

export function leerSesion() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export const guardarSesion = (sesion) => localStorage.setItem(KEY, JSON.stringify(sesion));

export const borrarSesion = () => localStorage.removeItem(KEY);
