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
        const [p, e] = await Promise.all([api.get('/pedidos'), api.get('/etiquetas')]);
        setPedidos(p);
        setEtiquetas(e);
        if (rol === 'Administrador') {
          const [emp, aud] = await Promise.all([api.get('/empleados'), api.get('/etiquetas/auditoria')]);
          setEmpleados(emp);
          setAuditoria(aud);
        }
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

  /** Siguiente caja y piezas de un pedido (las calcula el backend), o null si ya está completo. */
  const siguiente = (pedidoId) => {
    const p = pedidosView.find((x) => x.id === pedidoId);
    return p && p.siguienteCaja ? { caja: p.siguienteCaja, piezas: p.siguientePiezas } : null;
  };

  /* ---------- Etiquetas ---------- */
  const addEtiqueta = async (pedidoId) => {
    const nueva = await api.post('/etiquetas', { pedidoId });
    await refresh({ silent: true });
    return nueva;
  };
  const updateEtiqueta = async (id, pedidoId) => {
    await api.put(`/etiquetas/${id}`, { pedidoId });
    await refresh({ silent: true });
  };
  const deleteEtiqueta = async (id) => {
    await api.delete(`/etiquetas/${id}`);
    await refresh({ silent: true });
  };
  const registrarReimpresion = async (id) => {
    await api.post(`/etiquetas/${id}/reimpresion`);
    if (rol === 'Administrador') await refresh({ silent: true });
  };

  /* ---------- Pedidos ---------- */
  const importPedidos = async (rows) => {
    const resultado = await api.post('/pedidos/import', { rows });
    await refresh({ silent: true });
    return resultado;
  };
  const deletePedido = async (id) => {
    await api.delete(`/pedidos/${id}`);
    await refresh({ silent: true });
  };

  /* ---------- Empleados ---------- */
  const addEmpleado = async (emp) => {
    await api.post('/empleados', emp);
    await refresh({ silent: true });
  };
  const updateEmpleado = async (numeroEmp, cambios) => {
    await api.put(`/empleados/${encodeURIComponent(numeroEmp)}`, cambios);
    await refresh({ silent: true });
  };
  const deleteEmpleado = async (numeroEmp) => {
    await api.delete(`/empleados/${encodeURIComponent(numeroEmp)}`);
    await refresh({ silent: true });
  };

  const value = {
    empleados,
    pedidosView,
    etiquetasView,
    auditoria,
    cargando,
    loadError,
    refresh,
    siguiente,
    addEtiqueta,
    updateEtiqueta,
    deleteEtiqueta,
    registrarReimpresion,
    importPedidos,
    deletePedido,
    addEmpleado,
    updateEmpleado,
    deleteEmpleado,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export const useData = () => useContext(DataContext);
