import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { useAuth } from './AuthContext.jsx';

/**
 * Capa de datos del frontend: carga todo desde la API y expone acciones.
 * Las reglas de negocio (caja/piezas automáticas, estatus, límite de etiquetas, permisos)
 * viven en el backend; aquí solo se pide y se muestra.
 */
const DataContext = createContext(null);

const POLL_MS = 15000; // refresco automático para ver lo que hacen otros usuarios

export function DataProvider({ children }) {
  const { user } = useAuth();
  const numero = user?.numero;
  const rol = user?.rol;

  const [pedidosView, setPedidos] = useState([]);
  const [etiquetasView, setEtiquetas] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [auditoria, setAuditoria] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [loadError, setLoadError] = useState('');

  /** Carga todo desde la API (los datos de administración solo para el administrador). */
  const refresh = useCallback(
    async ({ silent = false } = {}) => {
      if (!numero) {
        setPedidos([]);
        setEtiquetas([]);
        setEmpleados([]);
        setAuditoria([]);
        return;
      }
      if (!silent) setCargando(true);
      try {
        const esAdmin = rol === 'Administrador';
        const [p, e, emp, aud] = await Promise.all([
          api.get('/pedidos'),
          api.get('/etiquetas'),
          esAdmin ? api.get('/empleados') : [],
          esAdmin ? api.get('/etiquetas/auditoria') : [],
        ]);
        setPedidos(p);
        setEtiquetas(e);
        setEmpleados(emp);
        setAuditoria(aud);
        setLoadError('');
      } catch (err) {
        if (!silent) setLoadError(err.message);
      } finally {
        if (!silent) setCargando(false);
      }
    },
    [numero, rol]
  );

  useEffect(() => {
    refresh();
    if (!numero) return undefined;
    // Solo se refresca con la pestaña visible; al volver a ella se actualiza de inmediato.
    const tick = () => document.visibilityState === 'visible' && refresh({ silent: true });
    const t = setInterval(tick, POLL_MS);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [refresh, numero]);

  /** Cada acción llama a la API y después recarga los datos, para que todas las pantallas vean el cambio. */
  const accion = (llamada) => async (...args) => {
    const resultado = await llamada(...args);
    await refresh({ silent: true });
    return resultado;
  };

  const enc = encodeURIComponent;
  const acciones = {
    addEtiqueta: accion((pedidoId) => api.post('/etiquetas', { pedidoId })),
    updateEtiqueta: accion((id, pedidoId) => api.put(`/etiquetas/${id}`, { pedidoId })),
    deleteEtiqueta: accion((id) => api.delete(`/etiquetas/${id}`)),
    registrarReimpresion: accion((id) => api.post(`/etiquetas/${id}/reimpresion`)),
    importPedidos: accion((rows) => api.post('/pedidos/import', { rows })),
    deletePedido: accion((id) => api.delete(`/pedidos/${id}`)),
    addEmpleado: accion((emp) => api.post('/empleados', emp)),
    updateEmpleado: accion((num, cambios) => api.put(`/empleados/${enc(num)}`, cambios)),
    deleteEmpleado: accion((num) => api.delete(`/empleados/${enc(num)}`)),
  };

  const value = { empleados, pedidosView, etiquetasView, auditoria, cargando, loadError, refresh, ...acciones };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export const useData = () => useContext(DataContext);
