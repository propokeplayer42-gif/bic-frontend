import { api } from './api.js';

/** RF-01: devuelve { token (JWT), user: { numero, nombre, apellido, turno, rol } } */
export const login = (numero, password) => api.post('/auth/login', { numero, password });

export const me = () => api.get('/auth/me');
